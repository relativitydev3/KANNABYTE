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

  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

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
    scrollController.current?.scrollTo('#company', { duration: mobileJourney ? 2.7 : 4.4, easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, onComplete: () => setDiscovering(false) });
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
