import {ArrowUpRight, Menu, X} from 'lucide-react';
import {navigation} from '../data/content';

export function Header({menu, setMenu}) {
  return <header className={menu ? 'menu-active' : ''}>
    <a className="brand" href="#top" aria-label="Kannabyte inicio"><span>K</span>KANNABYTE</a>
    <nav className={menu ? 'open' : ''}>{navigation.map(([href,label]) =>
      <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>
    )}</nav>
    <a className="nav-cta" href="#contact">Portafolio B2B <ArrowUpRight size={15}/></a>
    <button className="menu" onClick={() => setMenu(!menu)} aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}>{menu ? <X/> : <Menu/>}</button>
  </header>;
}

