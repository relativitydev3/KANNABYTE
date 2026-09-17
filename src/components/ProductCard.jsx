import {ArrowUpRight, Check} from 'lucide-react';
import {framePath} from '../utils/frames';

export function ProductCard({product}) {
  return <article className="product">
    <div className="product-top"><span>{product.n}</span><span>{product.tag}</span></div>
    <div className="product-visual"><img src={product.image || framePath(product.frame)} loading="lazy" alt={product.name}/></div>
    <h3>{product.name}</h3><p>{product.text}</p>
    <ul>{product.details.map(detail => <li key={detail}><Check size={14}/>{detail}</li>)}</ul>
    <a className="product-cta" href="#contact">{product.cta || 'Solicitar información'} <ArrowUpRight size={13}/></a>
  </article>;
}
