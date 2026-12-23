import { ShoppingBag, Package, MessageSquare, LayoutDashboard } from 'lucide-react';

const tabs = [
  { id: 'shop', label: 'Shop', icon: ShoppingBag },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'admin', label: 'Manage', icon: LayoutDashboard },
];

export default function Navbar({ activeTab, setActiveTab, cartCount }) {
  return <header className="topbar"><a className="brand" href="#shop" onClick={() => setActiveTab('shop')}><span className="brand-mark">N</span><span>northstar<span className="brand-dot">.</span></span></a>
    <nav className="nav-links">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}><Icon size={17}/>{label}{id === 'cart' && cartCount > 0 && <span className="cart-badge">{cartCount}</span>}</button>)}</nav>
    <div className="topbar-note"><span className="online-dot"/> Shop with confidence</div>
  </header>;
}
