import {Check} from 'lucide-react';
import {framePath} from '../utils/frames';

export function ProductCard({product}) {
  return <article className="product">
    <div className="product-top"><span>{product.n}</span><span>{product.tag}</span></div>
    <div className="product-visual"><img src={framePath(product.frame)} loading="lazy" alt="Referencia visual botánica"/></div>
    <h3>{product.name}</h3><p>{product.text}</p>
    <ul>{product.details.map(detail => <li key={detail}><Check size={14}/>{detail}</li>)}</ul>
  </article>;
}

