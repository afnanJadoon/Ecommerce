import { Search } from 'lucide-react';
import ProductCard from './ProductCard';
export default function ProductGrid({ products, onAdd, busy, search, setSearch }) {
  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  return <><section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="online-dot"/> THOUGHTFULLY SELECTED</span><h1>Good things.<br/><em>Everyday.</em></h1><p>Useful pieces, considered design, and little upgrades that make a difference.</p><button className="primary-button" onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}>Explore collection <span>↘</span></button></div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-sun">✳</div><span className="hero-art-caption">THE EVERYDAY EDIT<br/>VOL. 01 — 2026</span></div></section>
    <section className="catalog" id="catalog"><div className="section-heading"><div><span className="eyebrow">THE COLLECTION</span><h2>Find your next <em>favorite.</em></h2></div><label className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products"/></label></div>
      {filtered.length ? <div className="product-grid">{filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} onAdd={onAdd} busy={busy}/>)}</div> : <div className="empty-state"><span>⌕</span><h3>No products found</h3><p>Try another search term.</p></div>}
    </section></>;
}
