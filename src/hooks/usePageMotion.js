import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {framePath} from '../utils/frames';

gsap.registerPlugin(ScrollTrigger);

export function usePageMotion({app, canvas, hero, rail, scrollController}) {
  useEffect(() => {
    const lenis = new Lenis({duration:1.15,smoothWheel:true});
    scrollController.current = lenis;
    let raf;
    const tick = time => { lenis.raf(time); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    lenis.on('scroll', ScrollTrigger.update);

    let resizeCanvas = () => {};
    const context = gsap.context(() => {
      const cvs = canvas.current;
      const drawing = cvs.getContext('2d');
      const mobile = matchMedia('(max-width: 799px)').matches;
      const total = mobile ? 96 : 240;
      const sourceEnd = 240;
      const state = {frame:1};
      const images = [];
      const draw = () => {
        const image = images[Math.round(state.frame)-1];
        if (!image?.complete) return;
        const viewportWidth = cvs.clientWidth || innerWidth;
        const viewportHeight = cvs.clientHeight || innerHeight;
        drawing.clearRect(0,0,viewportWidth,viewportHeight);
        if (mobile) {
          const ambient=drawing.createRadialGradient(viewportWidth*.5,viewportHeight*.45,20,viewportWidth*.5,viewportHeight*.45,viewportHeight*.72);
          ambient.addColorStop(0,'#183d26'); ambient.addColorStop(.48,'#0a1e13'); ambient.addColorStop(1,'#020906');
          drawing.fillStyle=ambient; drawing.fillRect(0,0,viewportWidth,viewportHeight);
        }
        const scale = Math.max(viewportWidth/image.width,viewportHeight/image.height);
        const width = image.width*scale, height = image.height*scale;
        drawing.drawImage(image,(viewportWidth-width)/2,(viewportHeight-height)/2,width,height);
      };
      resizeCanvas = () => {
        const bounds = cvs.parentElement.getBoundingClientRect();
        const viewportWidth = Math.max(1,bounds.width);
        const viewportHeight = Math.max(1,bounds.height);
        const density = Math.min(devicePixelRatio,2);
        cvs.width=viewportWidth*density; cvs.height=viewportHeight*density;
        cvs.style.width=`${viewportWidth}px`; cvs.style.height=`${viewportHeight}px`;
        drawing.setTransform(density,0,0,density,0,0); draw();
      };
      for(let index=1; index<=total; index++) {
        const image = new Image();
        image.src = framePath(Math.round(1+(index-1)*(sourceEnd-1)/(total-1)));
        image.onload = () => { if(index===1) draw(); };
        images.push(image);
      }
      resizeCanvas();
      addEventListener('resize',resizeCanvas);
      gsap.to(state,{frame:total,ease:'none',onUpdate:draw,scrollTrigger:{
        trigger:hero.current,
        start:'top top',
        end:mobile?()=>`+=${Math.max(innerHeight,hero.current.offsetHeight-innerHeight*2.15)}`:'bottom bottom',
        scrub:mobile?.18:.35,
        invalidateOnRefresh:true
      }});
      gsap.to('.hero-copy',{opacity:0,y:-80,scrollTrigger:{
        trigger:hero.current,
        start:mobile?'12% top':'top top',
        end:mobile?'42% top':'35% top',
        scrub:true
      }});
      const heroExit = gsap.timeline({scrollTrigger:{
        trigger:mobile?'.manifesto':hero.current,
        start:mobile?'top bottom':'82% top',
        end:mobile?'top top':'bottom top',
        scrub:mobile?.5:1
      }});
      heroExit.to('.hero canvas',{scale:1.035,ease:'none'},0)
        .to('.hero-index',{opacity:0,ease:'none'},0);
      gsap.fromTo('.manifesto',
        {borderRadius:mobile?'26px 26px 0 0':'34px 34px 0 0',scale:.965},
        {borderRadius:'0px',scale:1,ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top bottom',end:'top top',scrub:mobile?.55:.8}}
      );
      gsap.from('.manifesto .section-label',{y:22,opacity:0,scrollTrigger:{trigger:'.manifesto',start:'top 98%',end:'top 72%',scrub:.65}});
      gsap.from('.manifesto .word',{yPercent:105,opacity:0,stagger:.025,scrollTrigger:{trigger:'.manifesto',start:'top 96%',end:'top 38%',scrub:.72}});
      gsap.utils.toArray('.process-step').forEach(panel => gsap.to(panel,{opacity:1,duration:.4,scrollTrigger:{trigger:panel,start:'top 55%',end:'bottom 45%',toggleActions:'play reverse play reverse'}}));
      if(!mobile){
        const available = innerWidth-rail.current.getBoundingClientRect().left;
        const amount = Math.max(0,rail.current.scrollWidth-available+innerWidth*.06);
        gsap.from('.product',{y:90,opacity:0,stagger:.08,ease:'none',scrollTrigger:{trigger:'.products-pin',start:'top 82%',end:'top 12%',scrub:.7}});
        const horizontal = gsap.timeline({scrollTrigger:{trigger:'.products-pin',start:'top top',end:`+=${amount+innerWidth*.85}`,pin:true,scrub:.85,invalidateOnRefresh:true}});
        horizontal.to('.products-head',{x:-innerWidth*.045,opacity:.72,ease:'none'},0)
          .to(rail.current,{x:-amount,ease:'none'},0)
          .fromTo('.products-progress span',{scaleX:0},{scaleX:1,ease:'none'},0);
      } else {
        gsap.from('.products-head > *',{y:34,opacity:0,stagger:.08,duration:.85,ease:'power3.out',scrollTrigger:{trigger:'.products-pin',start:'top 82%'}});
        gsap.from('.product:first-child',{y:58,opacity:0,duration:.95,ease:'power3.out',scrollTrigger:{trigger:'.product-rail',start:'top 88%'}});
      }
      gsap.utils.toArray('[data-reveal]').forEach(element => gsap.from(element,{y:55,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 86%'}}));
      gsap.to('.quality-system',{rotate:32,scrollTrigger:{trigger:'.quality',start:'top bottom',end:'bottom top',scrub:1.2}});
      gsap.to('.quality-orb',{xPercent:-18,yPercent:22,scale:1.25,scrollTrigger:{trigger:'.quality',start:'top bottom',end:'bottom top',scrub:1.2}});
      gsap.from('.form-panel',{y:90,rotateX:6,opacity:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'.contact',start:'top 72%'}});
      gsap.to('.contact-glow',{xPercent:-24,yPercent:18,scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom top',scrub:1.1}});
      if(mobile){
        const header = app.current.querySelector('header');
        gsap.utils.toArray('.manifesto,.products-pin,.faq').forEach(section => {
          ScrollTrigger.create({
            trigger:section,
            start:'top 66px',
            end:'bottom 66px',
            onEnter:()=>header.classList.add('header-light'),
            onEnterBack:()=>header.classList.add('header-light'),
            onLeave:()=>header.classList.remove('header-light'),
            onLeaveBack:()=>header.classList.remove('header-light')
          });
        });
      }
    },app);

    return () => {
      removeEventListener('resize',resizeCanvas);
      cancelAnimationFrame(raf);
      lenis.destroy();
      scrollController.current = null;
      context.revert();
    };
  }, [app,canvas,hero,rail,scrollController]);
}
