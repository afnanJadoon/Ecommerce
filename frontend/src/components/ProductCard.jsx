import { ShoppingCart, Plus } from 'lucide-react';

const accents = ['lavender', 'peach', 'mint', 'blue'];
const symbols = ['✳', '◈', '✦', '◉'];
export default function ProductCard({ product, index, onAdd, busy }) {
  return <article className="product-card"><div className={`product-art ${accents[index % accents.length]}`}><span className="art-symbol">{symbols[index % symbols.length]}</span><span className="art-index">0{index + 1}</span></div>
    <div className="product-info"><div className="product-meta"><span>ESSENTIALS</span><span className="rating">★ 4.9</span></div><h3>{product.name}</h3><div className="product-bottom"><strong>${Number(product.price).toFixed(2)}</strong><button className="icon-button add-button" aria-label={`Add ${product.name} to cart`} disabled={busy} onClick={() => onAdd(product)}><Plus size={19}/></button></div></div>
  </article>;
}
