import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { framePath } from '../utils/frames';

gsap.registerPlugin(ScrollTrigger);

export function usePageMotion({
  app,
  canvas,
  hero,
  rail,
  scrollController,
  setLoading,
  setLoadingProgress
}) {
  useEffect(() => {
    /*
     * -----------------------------------------------------
     * LENIS
     * -----------------------------------------------------
     */

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true
    });

    scrollController.current = lenis;

    const lenisTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(lenisTick);

    lenis.on('scroll', ScrollTrigger.update);

    // Evita que GSAP intente compensar frames perdidos.
    gsap.ticker.lagSmoothing(0);

    /*
     * -----------------------------------------------------
     * CANVAS
     * -----------------------------------------------------
     */

    let resizeCanvas = () => {};

    const context = gsap.context(() => {
      const cvs = canvas.current;

      if (!cvs) return;

      const drawing = cvs.getContext('2d', {
        alpha: true
      });

      if (!drawing) return;

      const mobile = window.matchMedia(
        '(max-width: 799px)'
      ).matches;

      /*
       * Desktop = 240
       * Mobile = 96
       */
      const total = mobile ? 96 : 240;
      const sourceEnd = 240;

      const state = {
        frame: 1
      };

      /*
       * -----------------------------------------------------
       * FRAME CACHE
       * -----------------------------------------------------
       */

      const images = new Array(total);

      /*
       * -----------------------------------------------------
       * LOADING
       * -----------------------------------------------------
       */

      let settledFrames = 0;
      let lastProgress = -1;

      const updateLoadingProgress = () => {
        const progress = Math.min(
          100,
          Math.round(
            (settledFrames / total) * 100
          )
        );

        if (progress !== lastProgress) {
          lastProgress = progress;

          setLoadingProgress?.(progress);
        }

        /*
         * Cuando terminaron todos los frames,
         * quitamos el loader.
         */
        if (settledFrames >= total) {
          setLoadingProgress?.(100);

          requestAnimationFrame(() => {
            setLoading?.(false);

            requestAnimationFrame(() => {
              ScrollTrigger.refresh();
            });
          });
        }
      };

      let renderedFrame = -1;
      let requestedFrame = 1;

      let renderRAF = null;

      let viewportWidth = 1;
      let viewportHeight = 1;

      let ambientGradient = null;

      /*
       * -----------------------------------------------------
       * FRAME PATH
       * -----------------------------------------------------
       */

      const getSourceFrame = (index) => {
        if (total === 1) return 1;

        return Math.round(
          1 +
            ((index - 1) * (sourceEnd - 1)) /
              (total - 1)
        );
      };

      /*
       * -----------------------------------------------------
       * LOAD FRAME
       * -----------------------------------------------------
       */

      const loadFrame = (index) => {
        if (index < 1 || index > total) {
          return null;
        }

        const position = index - 1;

        /*
         * Si ya existe en caché, no volver
         * a crear la imagen.
         */
        if (images[position]) {
          return images[position];
        }

        const image = new Image();

        image.decoding = 'async';

        /*
         * Evita contar dos veces una misma imagen.
         */
        let settled = false;

        const settleFrame = () => {
          if (settled) return;

          settled = true;

          settledFrames += 1;

          updateLoadingProgress();
        };

        /*
         * IMPORTANTE:
         * onload se registra ANTES de image.src.
         */
    image.onload = () => {
          settleFrame();

          /*
           * Si justo estamos esperando este frame,
           * solicita render.
           */
          if (
            Math.round(requestedFrame) === index ||
            index === 1
          ) {
            requestDraw();
          }
        };

        /*
         * Si una imagen da error, también cuenta
         * como procesada para que el loader no
         * quede trabado en 99%.
         */
        image.onerror = () => {
          settleFrame();
        };

        /*
         * Guardamos la imagen antes de iniciar
         * la petición.
         */
        images[position] = image;

        image.src = framePath(
          getSourceFrame(index)
        );

        return image;
      };

      /*
       * -----------------------------------------------------
       * PRECARGA INTELIGENTE
       * -----------------------------------------------------
       *
       * 1. Primer frame.
       * 2. Primer grupo inmediato.
       * 3. El resto por grupos.
       */

      loadFrame(1);

      const immediateFrames = mobile
        ? 16
        : 24;

      for (
        let index = 2;
        index <= Math.min(
          immediateFrames,
          total
        );
        index++
      ) {
        loadFrame(index);
      }

      /*
       * Carga progresiva del resto.
       */

      let preloadIndex =
        immediateFrames + 1;

      let preloadTimer = null;

      const preloadBatch = () => {
        /*
         * Más frames por batch mientras
         * aparece el loading.
         */
        const batchSize = mobile
          ? 8
          : 12;

        const end = Math.min(
          preloadIndex + batchSize,
          total + 1
        );

        for (
          ;
          preloadIndex < end;
          preloadIndex++
        ) {
          loadFrame(preloadIndex);
        }

        if (preloadIndex <= total) {
          preloadTimer =
            window.setTimeout(
              preloadBatch,
              25
            );
        }
      };

      preloadTimer =
        window.setTimeout(
          preloadBatch,
          50
        );

      /*
       * -----------------------------------------------------
       * BUSCAR FRAME DISPONIBLE
       * -----------------------------------------------------
       *
       * Si el usuario hace scroll muy rápido
       * y el frame aún no está listo, usamos
       * temporalmente el más cercano.
       */

      const getAvailableImage = (
        targetFrame
      ) => {
        const target = Math.max(
          1,
          Math.min(
            total,
            targetFrame
          )
        );

        let image =
          images[target - 1];

        if (
          image &&
          image.complete &&
          image.naturalWidth
        ) {
          return {
            image,
            frame: target
          };
        }

        /*
         * Buscar alrededor.
         */
        for (
          let distance = 1;
          distance <= 8;
          distance++
        ) {
          const before =
            target - distance;

          const after =
            target + distance;

          if (before >= 1) {
            image =
              images[before - 1];

            if (
              image &&
              image.complete &&
              image.naturalWidth
            ) {
              return {
                image,
                frame: before
              };
            }
          }

          if (after <= total) {
            image =
              images[after - 1];

            if (
              image &&
              image.complete &&
              image.naturalWidth
            ) {
              return {
                image,
                frame: after
              };
            }
          }
        }

        return null;
      };

      /*
       * -----------------------------------------------------
       * DRAW
       * -----------------------------------------------------
       */

      const draw = () => {
        renderRAF = null;

        const targetFrame =
          Math.round(
            requestedFrame
          );

        /*
         * No dibujar dos veces
         * el mismo frame.
         */
        if (
          targetFrame ===
          renderedFrame
        ) {
          return;
        }

        /*
         * Asegura frame actual
         * y frames cercanos.
         */
        loadFrame(targetFrame);

        loadFrame(
          targetFrame + 1
        );

        loadFrame(
          targetFrame + 2
        );

        loadFrame(
          targetFrame + 3
        );

        loadFrame(
          targetFrame - 1
        );

        loadFrame(
          targetFrame - 2
        );

        const available =
          getAvailableImage(
            targetFrame
          );

        if (!available) {
          return;
        }

        const {
          image,
          frame: actualFrame
        } = available;

        /*
         * Evita repetir el mismo
         * frame real.
         */
        if (
          actualFrame ===
          renderedFrame
        ) {
          return;
        }

        renderedFrame =
          actualFrame;

        drawing.clearRect(
          0,
          0,
          viewportWidth,
          viewportHeight
        );

        /*
         * Fondo móvil.
         */
        if (
          mobile &&
          ambientGradient
        ) {
          drawing.fillStyle =
            ambientGradient;

          drawing.fillRect(
            0,
            0,
            viewportWidth,
            viewportHeight
          );
        }

        /*
         * Cover
         */
        const scale = Math.max(
          viewportWidth /
            image.naturalWidth,

          viewportHeight /
            image.naturalHeight
        );

        const width =
          image.naturalWidth *
          scale;

        const height =
          image.naturalHeight *
          scale;

        const x =
          (viewportWidth -
            width) /
          2;

        const y =
          (viewportHeight -
            height) /
          2;

        drawing.drawImage(
          image,
          x,
          y,
          width,
          height
        );
      };

      /*
       * -----------------------------------------------------
       * REQUEST DRAW
       * -----------------------------------------------------
       */

      const requestDraw = () => {
        requestedFrame =
          state.frame;

        if (
          renderRAF !== null
        ) {
          return;
        }

        renderRAF =
          requestAnimationFrame(
            draw
          );
      };

      /*
       * -----------------------------------------------------
       * RESIZE
       * -----------------------------------------------------
       */

      resizeCanvas = () => {
        const bounds =
          cvs.parentElement
            .getBoundingClientRect();

        viewportWidth =
          Math.max(
            1,
            Math.round(
              bounds.width
            )
          );

        viewportHeight =
          Math.max(
            1,
            Math.round(
              bounds.height
            )
          );

        /*
         * Desktop máximo = 1.5
         * Mobile máximo = 1.25
         */
        const maxDensity =
          mobile
            ? 1.25
            : 1.5;

        const density =
          Math.min(
            window.devicePixelRatio ||
              1,

            maxDensity
          );

        cvs.width =
          Math.round(
            viewportWidth *
              density
          );

        cvs.height =
          Math.round(
            viewportHeight *
              density
          );

        cvs.style.width =
          `${viewportWidth}px`;

        cvs.style.height =
          `${viewportHeight}px`;

        drawing.setTransform(
          density,
          0,
          0,
          density,
          0,
          0
        );

        /*
         * Crear gradiente solo
         * en resize.
         */
        if (mobile) {
          ambientGradient =
            drawing
              .createRadialGradient(
                viewportWidth *
                  0.5,

                viewportHeight *
                  0.45,

                20,

                viewportWidth *
                  0.5,

                viewportHeight *
                  0.45,

                viewportHeight *
                  0.72
              );

          ambientGradient
            .addColorStop(
              0,
              '#183d26'
            );

          ambientGradient
            .addColorStop(
              0.48,
              '#0a1e13'
            );

          ambientGradient
            .addColorStop(
              1,
              '#020906'
            );
        }

        /*
         * Fuerza redraw.
         */
        renderedFrame = -1;

        requestDraw();
      };

      resizeCanvas();

      window.addEventListener(
        'resize',
        resizeCanvas,
        {
          passive: true
        }
      );

      /*
       * -----------------------------------------------------
       * HERO FRAME SEQUENCE
       * -----------------------------------------------------
       */

      gsap.to(
        state,
        {
          frame: total,

          ease: 'none',

          onUpdate:
            requestDraw,

          scrollTrigger: {
            trigger:
              hero.current,

            start:
              'top top',

            end: mobile
              ? () =>
                  `+=${Math.max(
                    innerHeight,

                    hero.current
                      .offsetHeight -
                      innerHeight *
                        2.15
                  )}`
              : 'bottom bottom',

            scrub: mobile
              ? 0.18
              : 0.35,

            invalidateOnRefresh:
              true
          }
        }
      );

      /*
       * -----------------------------------------------------
       * HERO COPY
       * -----------------------------------------------------
       */

      gsap.to(
        '.hero-copy,.hero-cta-wrap',
        {
          opacity: 0,

          y: -80,

          scrollTrigger: {
            trigger:
              hero.current,

            start: mobile
              ? '12% top'
              : 'top top',

            end: mobile
              ? '42% top'
              : '35% top',

            scrub: true
          }
        }
      );

      /*
       * -----------------------------------------------------
       * HERO EXIT
       * -----------------------------------------------------
       */

      const heroExit =
        gsap.timeline({
          scrollTrigger: {
            trigger: mobile
              ? '.manifesto'
              : hero.current,

            start: mobile
              ? 'top bottom'
              : '82% top',

            end: mobile
              ? 'top top'
              : 'bottom top',

            scrub: mobile
              ? 0.5
              : 1
          }
        });

      heroExit
        .to(
          '.hero canvas',
          {
            scale: 1.035,

            ease: 'none'
          },
          0
        )

        .to(
          '.hero-index',
          {
            opacity: 0,

            ease: 'none'
          },
          0
        );

      /*
       * -----------------------------------------------------
       * MANIFESTO
       * -----------------------------------------------------
       */

      gsap.fromTo(
        '.manifesto',

        {
          borderRadius:
            mobile
              ? '26px 26px 0 0'
              : '34px 34px 0 0',

          scale: 0.965
        },

        {
          borderRadius:
            '0px',

          scale: 1,

          ease: 'none',

          scrollTrigger: {
            trigger:
              '.manifesto',

            start:
              'top bottom',

            end:
              'top top',

            scrub: mobile
              ? 0.55
              : 0.8
          }
        }
      );

      gsap.from(
        '.manifesto .section-label',
        {
          y: 22,

          opacity: 0,

          scrollTrigger: {
            trigger:
              '.manifesto',

            start:
              'top 98%',

            end:
              'top 72%',

            scrub: 0.65
          }
        }
      );

      gsap.from(
        '.manifesto .word',
        {
          yPercent: 105,

          opacity: 0,

          stagger: 0.025,

          scrollTrigger: {
            trigger:
              '.manifesto',

            start:
              'top 96%',

            end:
              'top 38%',

            scrub: 0.72
          }
        }
      );

      /*
       * -----------------------------------------------------
       * PROCESS
       * -----------------------------------------------------
       */

      gsap.utils
        .toArray(
          '.process-step'
        )
        .forEach(
          (panel) => {
            gsap.to(
              panel,
              {
                opacity: 1,

                duration: 0.4,

                scrollTrigger: {
                  trigger:
                    panel,

                  start:
                    'top 55%',

                  end:
                    'bottom 45%',

                  toggleActions:
                    'play reverse play reverse'
                }
              }
            );
          }
        );

      /*
       * -----------------------------------------------------
       * PRODUCTS
       * -----------------------------------------------------
       */

      if (!mobile) {
        const available =
          innerWidth -
          rail.current
            .getBoundingClientRect()
            .left;

        const amount =
          Math.max(
            0,

            rail.current
              .scrollWidth -
              available +
              innerWidth *
                0.06
          );

        gsap.from(
          '.product',
          {
            y: 90,

            opacity: 0,

            stagger: 0.08,

            ease: 'none',

            scrollTrigger: {
              trigger:
                '.products-pin',

              start:
                'top 82%',

              end:
                'top 12%',

              scrub: 0.7
            }
          }
        );

        const horizontal =
          gsap.timeline({
            scrollTrigger: {
              trigger:
                '.products-pin',

              start:
                'top top',

              end:
                `+=${
                  amount +
                  innerWidth *
                    0.85
                }`,

              pin: true,

              scrub: 0.85,

              invalidateOnRefresh:
                true
            }
          });

        horizontal
          .to(
            '.products-head',
            {
              x:
                -innerWidth *
                0.045,

              opacity: 0.72,

              ease: 'none'
            },
            0
          )

          .to(
            rail.current,
            {
              x: -amount,

              ease: 'none'
            },
            0
          )

          .fromTo(
            '.products-progress span',

            {
              scaleX: 0
            },

            {
              scaleX: 1,

              ease: 'none'
            },

            0
          );
      } else {
        gsap.from(
          '.products-head > *',
          {
            y: 34,

            opacity: 0,

            stagger: 0.08,

            duration: 0.85,

            ease:
              'power3.out',

            scrollTrigger: {
              trigger:
                '.products-pin',

              start:
                'top 82%'
            }
          }
        );

        gsap.from(
          '.product:first-child',
          {
            y: 58,

            opacity: 0,

            duration: 0.95,

            ease:
              'power3.out',

            scrollTrigger: {
              trigger:
                '.product-rail',

              start:
                'top 88%'
            }
          }
        );
      }

      /*
       * -----------------------------------------------------
       * GENERAL REVEALS
       * -----------------------------------------------------
       */

      gsap.utils
        .toArray(
          '[data-reveal]'
        )
        .forEach(
          (element) => {
            gsap.from(
              element,
              {
                y: 55,

                opacity: 0,

                duration: 1.1,

                ease:
                  'power3.out',

                scrollTrigger: {
                  trigger:
                    element,

                  start:
                    'top 86%'
                }
              }
            );
          }
        );

      /*
       * -----------------------------------------------------
       * QUALITY
       * -----------------------------------------------------
       */

      gsap.to(
        '.quality-system',
        {
          rotate: 32,

          scrollTrigger: {
            trigger:
              '.quality',

            start:
              'top bottom',

            end:
              'bottom top',

            scrub: 1.2
          }
        }
      );

      gsap.to(
        '.quality-orb',
        {
          xPercent: -18,

          yPercent: 22,

          scale: 1.25,

          scrollTrigger: {
            trigger:
              '.quality',

            start:
              'top bottom',

            end:
              'bottom top',

            scrub: 1.2
          }
        }
      );

      /*
       * -----------------------------------------------------
       * CONTACT
       * -----------------------------------------------------
       */

      gsap.from(
        '.form-panel',
        {
          y: 90,

          rotateX: 6,

          opacity: 0,

          duration: 1.2,

          ease:
            'power3.out',

          scrollTrigger: {
            trigger:
              '.contact',

            start:
              'top 72%'
          }
        }
      );

      gsap.to(
        '.contact-glow',
        {
          xPercent: -24,

          yPercent: 18,

          scrollTrigger: {
            trigger:
              '.contact',

            start:
              'top bottom',

            end:
              'bottom top',

            scrub: 1.1
          }
        }
      );

      /*
       * -----------------------------------------------------
       * MOBILE HEADER
       * -----------------------------------------------------
       */

      if (mobile) {
        const header =
          app.current
            .querySelector(
              'header'
            );

        gsap.utils
          .toArray(
            '.manifesto,.products-pin,.faq'
          )
          .forEach(
            (section) => {
              ScrollTrigger
                .create({
                  trigger:
                    section,

                  start:
                    'top 66px',

                  end:
                    'bottom 66px',

                  onEnter:
                    () =>
                      header
                        .classList
                        .add(
                          'header-light'
                        ),

                  onEnterBack:
                    () =>
                      header
                        .classList
                        .add(
                          'header-light'
                        ),

                  onLeave:
                    () =>
                      header
                        .classList
                        .remove(
                          'header-light'
                        ),

                  onLeaveBack:
                    () =>
                      header
                        .classList
                        .remove(
                          'header-light'
                        )
                });
            }
          );
      }

      /*
       * -----------------------------------------------------
       * CLEANUP ESPECÍFICO DEL CANVAS
       * -----------------------------------------------------
       */

      cvs.__motionCleanup =
        () => {
          if (
            renderRAF !== null
          ) {
            cancelAnimationFrame(
              renderRAF
            );
          }

          if (
            preloadTimer !==
            null
          ) {
            clearTimeout(
              preloadTimer
            );
          }
        };
    }, app);

    /*
     * -----------------------------------------------------
     * CLEANUP GENERAL
     * -----------------------------------------------------
     */

    return () => {
      window.removeEventListener(
        'resize',
        resizeCanvas
      );

      canvas.current
        ?.__motionCleanup?.();

      gsap.ticker.remove(
        lenisTick
      );

      lenis.destroy();

      scrollController.current =
        null;

      context.revert();
    };
  }, [
    app,
    canvas,
    hero,
    rail,
    scrollController,
    setLoading,
    setLoadingProgress
  ]);
}