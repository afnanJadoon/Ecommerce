import { PackageCheck } from 'lucide-react';
export default function OrdersPanel({ orders }) {
  return <section className="page-section"><div className="section-heading"><div><span className="eyebrow">PAST PURCHASES</span><h2>Order <em>history.</em></h2></div></div>
    {orders.length ? <div className="orders-list">{orders.map(order => <article className="order-card" key={order.id}><div className="order-top"><div><span className="eyebrow">ORDER #{String(order.id).padStart(4, '0')}</span><h3>{order.customer}</h3></div><span className="status-pill"><span className="online-dot"/> Placed</span></div><div className="order-items">{(order.items || []).map((item, i) => <div key={item.id || i}><span>{item.name} × {item.quantity}</span><strong>${(Number(item.price) * item.quantity).toFixed(2)}</strong></div>)}</div><div className="order-bottom"><span>{order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Recently placed'}</span><strong>Total · ${Number(order.total).toFixed(2)}</strong></div></article>)}</div> : <div className="empty-state"><PackageCheck size={34}/><h3>No orders yet</h3><p>Your placed orders will show up here.</p></div>}
  </section>;
}
