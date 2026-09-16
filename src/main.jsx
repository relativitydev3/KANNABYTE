import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { animate, stagger } from 'animejs';
import { ArrowDown, ArrowUpRight, ChevronDown, Mail } from 'lucide-react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { Footer } from './components/Footer';
import { faqs, processSteps, products, qualityItems } from './data/content';
import { usePageMotion } from './hooks/usePageMotion';
import './style.css';

function App() {
  const app = useRef(null);
  const canvas = useRef(null);
  const hero = useRef(null);
  const rail = useRef(null);
  const scrollController = useRef(null);

  const [menu, setMenu] = useState(false);
  const [faq, setFaq] = useState(-1);
  const [discovering, setDiscovering] = useState(false);
  const discoveringTimeout = useRef(null);

  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingDisplayProgress, setLoadingDisplayProgress] = useState(0);
  const loadingDisplayProgressRef = useRef(0);
  const loadingProgressRef = useRef(0);
  loadingProgressRef.current = loadingProgress;

  const loadingStages = [
    { title: 'Semilla', caption: 'Sembrando la semilla' },
    { title: 'Crecimiento', caption: 'Comienza el crecimiento' },
    { title: 'Floración', caption: 'Entrando en floración' },
    { title: 'Cosecha', caption: 'Preparando la cosecha' }
  ];
  const loadingStageIndex = Math.min(
    3,
    Math.floor(loadingProgress / 25)
  );
  const loadingStage = loadingStages[loadingStageIndex];

  useEffect(() => {
    const targetProgress = Math.max(
      0,
      Math.min(100, loadingProgressRef.current)
    );
    let frameId;

    if (loadingDisplayProgressRef.current > targetProgress) {
      loadingDisplayProgressRef.current = targetProgress;
      setLoadingDisplayProgress(targetProgress);
    }

    if (targetProgress >= 100) {
      loadingDisplayProgressRef.current = 100;
      setLoadingDisplayProgress(100);
      return undefined;
    }

    const updateDisplayProgress = () => {
      const currentProgress = loadingDisplayProgressRef.current;
      const nextProgress = Math.min(
        targetProgress,
        currentProgress + Math.max(.2, (targetProgress - currentProgress) * .16)
      );

      loadingDisplayProgressRef.current = nextProgress;
      setLoadingDisplayProgress(nextProgress);

      if (nextProgress < targetProgress) {
        frameId = requestAnimationFrame(updateDisplayProgress);
      }
    };

    if (loadingDisplayProgressRef.current < targetProgress) {
      frameId = requestAnimationFrame(updateDisplayProgress);
    }

    return () => cancelAnimationFrame(frameId);
  }, [loadingProgress]);

  const loadingRevealRadius = Math.max(
    2,
    Math.min(190, loadingDisplayProgress * 1.9)
  );

  usePageMotion({
    app,
    canvas,
    hero,
    rail,
    scrollController,
    setLoading,
    setLoadingProgress
  });
  useEffect(() => {
    document.body.classList.toggle('menu-open', menu);
    const closeOnEscape = event => { if (event.key === 'Escape') setMenu(false); };
    addEventListener('keydown', closeOnEscape);
    if (menu) {
      animate('nav.open', { opacity: [0, 1], duration: 350, ease: 'out(3)' });
      animate('nav.open a', { opacity: [0, 1], translateY: [28, 0], delay: stagger(55), duration: 520, ease: 'out(4)' });
    }
    return () => {
      document.body.classList.remove('menu-open');
      removeEventListener('keydown', closeOnEscape);
    };
  }, [menu]);
  useEffect(() => () => {
    if (discoveringTimeout.current) clearTimeout(discoveringTimeout.current);
  }, []);
  const toggleFaq = i => {
    setFaq(faq === i ? -1 : i);
    requestAnimationFrame(() => animate(`.faq article:nth-child(${i + 1}) button svg`, { rotate: faq === i ? 0 : 180, duration: 380, ease: 'out(3)' }));
  };
  const discover = e => {
    e.preventDefault();
    if (discovering) return;
    setDiscovering(true);
    animate(e.currentTarget, { scale: [1, .88, 1.06, 1], duration: 650, ease: 'out(4)' });
    const mobileJourney = matchMedia('(max-width: 799px)').matches;
    const releaseButton = () => {
      if (discoveringTimeout.current) clearTimeout(discoveringTimeout.current);
      discoveringTimeout.current = null;
      setDiscovering(false);
    };
    discoveringTimeout.current = setTimeout(releaseButton, mobileJourney ? 4200 : 6500);
    scrollController.current?.scrollTo('#company', {
      duration: mobileJourney ? 2.7 : 4.4,
      easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
      onComplete: releaseButton
    }) ?? releaseButton();
  };
  const words = 'Cultivamos confianza desde el origen hasta cada mercado.'.split(' ');
  return (
    <main ref={app}>
  
      {loading && (
        <div className="page-loader">
          <div className="page-loader-inner">

            <div className="loader-brand">
              KANNABYTE
            </div>

            <div className="loader-story">
              <div className="loader-growth" aria-hidden="true">
                <svg
                  className="loader-growth-svg"
                  version="1.1"
                  id="Layer_1"
                  xmlns="http://www.w3.org/2000/svg"
                  x="0px"
                  viewBox="0 0 200 200"
                  enableBackground="new 0 0 200 200"
                  xmlSpace="preserve"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    <clipPath id="loader-growth-reveal" clipPathUnits="userSpaceOnUse">
                      <circle cx="100" cy="145" r={loadingRevealRadius} />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#loader-growth-reveal)">
                    <path fill="#39B54A" stroke="#000000" strokeWidth="5" strokeMiterlimit="10" d="M100.365,13.211c0,0,26.308,20.723,22.166,80.918
	              c0,0,29.697-30.787,59.122-29.697c0,0,1.09,35.419-32.694,60.756c0,0,30.825,1.362,44.682,15.53c0,0-15.677,20.363-45.499,20.161
	              c0,0,9.263,14.439,9.536,19.616c0.06,1.146-25.739-2.229-28.146-2.878c-12.518-3.38-21.422-10.949-29.601-20.59
	              c-4.761,7.974-15.485,14.9-23.28,19.538c-10.249,6.097-23.68,10.901-34.764,4.012c0,0,7.063-16.831,12.593-20.1
	              c0,0-41.331-3.269-48.959-20.706c0,0,22.415-19.146,44.409-14.985c0,0-33.239-29.97-31.604-61.301c0,0,30.847-0.977,58.577,29.697
	              C76.901,93.181,70.155,37.861,100.365,13.211z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M100.365,25.748c0,0,31.891,45.287,0,106.63
	              C100.365,132.378,68.663,81.31,100.365,25.748z" />
                    <path fill="#9BD146" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M171.299,71.539c0,0-10.898,48.769-63.481,64.026
	              C107.819,135.565,121.986,82.709,171.299,71.539z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M28.714,71.646c0,0,48.711,11.151,63.696,63.812
	              C92.41,135.458,39.629,121.016,28.714,71.646z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M110.816,142.648c0,0,32.694-20.979,68.385-3.814
	              C179.201,138.834,150.321,161.447,110.816,142.648z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M89.387,142.919c0,0-34.597,17.665-68.429-2.923
	              C20.959,139.996,51.92,120.329,89.387,142.919z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M145.008,170.983
	              c-13.624-21.492-37.189-20.866-37.189-20.866S154.68,186.24,145.008,170.983z" />
                    <path fill="#8CC63F" stroke="#006837" strokeWidth="3" strokeMiterlimit="10" d="M56.469,170.983
	              c13.624-21.492,37.189-20.866,37.189-20.866S46.797,186.24,56.469,170.983z" />
                  </g>
                </svg>
              </div>

              <div
                className="loader-stage"
                key={loadingStageIndex}
                aria-live="polite"
              >
                <small>0{loadingStageIndex + 1} / 04</small>
                <span>{loadingStage.caption}</span>
                <strong>{loadingStage.title}</strong>
              </div>
            </div>

            <div className="loader-progress">
              <div
                className="loader-progress-bar"
                style={{
                  transform: `scaleX(${loadingProgress / 100})`
                }}
              />
            </div>

            <div className="loader-footer">
              <span>LOADING</span>

              <strong>
                {String(loadingProgress).padStart(2, '0')}%
              </strong>
            </div>
  
          </div>
        </div>
      )}
  
      <Header menu={menu} setMenu={setMenu} />
    {/* <Header menu={menu} setMenu={setMenu} /> */}
    <section className="hero" id="top" ref={hero}><div className="hero-sticky"><canvas ref={canvas} /><div className="veil" /><div className="hero-copy"><p className="eyebrow">Cannabis medicinal · Colombia · Operación licenciada</p><h1>Del origen<br />al mundo.</h1><p className="intro">Flor medicinal con trazabilidad, consistencia por lote y calidad de estándar internacional.</p></div><div className="hero-cta-wrap"><a className={`circle-cta${discovering ? ' is-discovering' : ''}`} href="#company" onClick={discover} aria-label="Ver más sobre Kannabyte"><ArrowDown /><span>{discovering ? 'Explorando' : 'Ver más'}</span></a></div><div className="hero-index"><span>EXP / 001</span><span>Desliza para explorar</span></div></div></section>
    <section className="manifesto" id="company"><p className="section-label">01 — Compañía</p><h2>{words.map((w, i) => <span className="clip" key={i}><span className="word">{w}&nbsp;</span></span>)}</h2><div className="manifesto-foot" data-reveal><p>Operación medicinal orientada a mercados internacionales.</p><div className="metrics"><div><b>End-to-end</b><span>Trazabilidad</span></div><div><b>Por lote</b><span>COA + soporte</span></div><div><b>B2B</b><span>Escala exportadora</span></div></div></div></section>
    <section className="process" id="export"><div className="process-sticky"><p className="section-label">02 — Cómo exportamos</p><h2>Una cadena.<br /><i>Tres movimientos.</i></h2><p>Diseñada para importadores, distribuidores, farmacéuticas y laboratorios.</p></div><div className="process-list">{processSteps.map(x => <article className="process-step" key={x[0]}><span>{x[0]}</span><div><h3>{x[1]}</h3><p>{x[2]}</p></div><ArrowUpRight /></article>)}</div></section>
    <section className="products-pin" id="products"><div className="products-head"><p className="section-label">03 — Portafolio</p><h2>Materia con<br />propósito.</h2><p className="products-hint">Explora la colección <ArrowUpRight size={14} /></p></div><div className="product-rail" ref={rail}>{products.map(product => <ProductCard product={product} key={product.name} />)}</div><div className="products-progress" aria-hidden="true"><span /></div></section>
    <section className="quality" id="quality"><div className="quality-orb" /><p className="section-label">04 — Calidad & cumplimiento</p><div className="quality-hero"><h2 data-reveal>La confianza<br />también se <i>documenta.</i></h2><div className="quality-system" data-reveal aria-label="Sistema de trazabilidad por lote"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="system-core"><span>KB</span><small>LOTE</small></div><span className="system-tag tag-a">ORIGEN</span><span className="system-tag tag-b">ANÁLISIS</span><span className="system-tag tag-c">EXPORTACIÓN</span></div></div><div className="quality-grid">{qualityItems.map((x, i) => <article data-reveal key={x[0]}><div className="quality-number"><span>0{i + 1}</span><b>↗</b></div><h3>{x[0]}</h3><p>{x[1]}</p><div className="quality-line" /></article>)}</div><p className="legal-note">La información analítica y documental se entrega según el producto, lote y requerimientos del cliente o mercado.</p></section>
    <section className="faq"><div className="faq-heading"><p className="section-label">05 — Preguntas frecuentes</p><h2>Respuestas<br /><i>claras.</i></h2><p className="faq-intro">Información rápida para clientes internacionales y operaciones B2B.</p><div className="faq-index"><span>{faq >= 0 ? `0${faq + 1}` : '—'}</span><small>/ 04</small></div></div><div className="faq-list">{faqs.map((f, i) => <article className={faq === i ? 'active' : ''} key={f[0]}><button onClick={() => toggleFaq(i)} aria-expanded={faq === i}><span>0{i + 1}</span><b>{f[0]}</b><ChevronDown /></button><div className="answer"><p>{f[1]}</p></div></article>)}</div></section>
    <section className="contact" id="contact"><div className="contact-glow" /><div className="contact-copy"><p className="section-label">06 — Conversemos</p><h2>Tu mercado.<br />Nuestro <i>origen.</i></h2><p>Cuéntanos el destino, el producto y el volumen estimado. Respondemos con disponibilidad, especificaciones y requisitos.</p><div className="contact-status"><span /><div><small>CANAL COMERCIAL</small><b>Exportaciones B2B</b></div></div><a href="mailto:info@kannabyte.com"><Mail />info@kannabyte.com</a></div><div className="form-panel"><div className="form-head"><div><span>SOLICITUD / 001</span><h3>Iniciar conversación</h3></div><span className="form-badge">NDA DISPONIBLE</span></div><form onSubmit={e => e.preventDefault()}><label data-field="01">Nombre<input required placeholder="Tu nombre" /></label><label data-field="02">Empresa<input required placeholder="Nombre de la empresa" /></label><label data-field="03">Correo<input required type="email" placeholder="correo@empresa.com" /></label><label data-field="04">País destino<input placeholder="País o mercado" /></label><label className="full" data-field="05">Solicitud<select defaultValue=""><option value="" disabled>Selecciona una opción</option><option>Flor seca</option><option>Kief</option><option>Aceite</option><option>Esquejes</option><option>Documentación / COA</option></select></label><label className="full" data-field="06">Mensaje<textarea rows="3" placeholder="Volumen, especificaciones o requisitos" /></label><button className="submit"><span>Solicitar portafolio</span><span className="submit-icon"><ArrowUpRight /></span></button></form><p className="form-privacy">Al enviar aceptas ser contactado. No compartimos tus datos con terceros.</p></div></section>
    <Footer />
  </main>
);
}




createRoot(document.getElementById('root')).render(<App />);
