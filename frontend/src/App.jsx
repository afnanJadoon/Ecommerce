import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import OrdersPanel from './components/OrdersPanel';
import ReviewsPanel from './components/ReviewsPanel';
import AdminPanel from './components/AdminPanel';
import { apiRequest } from './services/api';

export default function App() {
  // Shared application state lives here. Child components receive data and
  // callbacks through props instead of maintaining duplicate copies.
  const [activeTab, setActiveTab] = useState('shop');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + Number(item.quantity || 0), 0),
    [cart],
  );

  const loadData = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) setLoading(true);
    setError('');
    try {
      const [productData, cartData, orderData, reviewData] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/cart'),
        apiRequest('/orders'),
        apiRequest('/reviews'),
      ]);
      setProducts(Array.isArray(productData) ? productData : []);
      setCart(Array.isArray(cartData) ? cartData : []);
      setOrders(Array.isArray(orderData) ? orderData : []);
      setReviews(Array.isArray(reviewData) ? reviewData : []);
      return true;
    } catch (err) {
      setError(`${err.message}. Make sure NestJS and PostgreSQL are running and the database is configured.`);
      return false;
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData({ showLoader: true });
  }, [loadData]);

  // All server mutations share one loading/error/refresh flow.
  const run = async (task, successMessage) => {
    if (busy) return false;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
      const refreshed = await loadData();
      if (!refreshed) return false;
      setNotice(successMessage);
      return true;
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const addToCart = (product) =>
    run(
      () => apiRequest('/cart', {
        method: 'POST',
        body: { productId: product.id, quantity: 1 },
      }),
      `${product.name} added to your bag.`,
    );

  const removeFromCart = (id) =>
    run(() => apiRequest(`/cart/${id}`, { method: 'DELETE' }), 'Item removed from your bag.');

  const checkout = () =>
    run(
      () => apiRequest('/orders', {
        method: 'POST',
        body: { customer: 'Demo Customer' },
      }),
      'Your order has been placed.',
    );

  const createProduct = (data) =>
    run(() => apiRequest('/products', { method: 'POST', body: data, role: 'admin' }), 'Product created.');

  const updateProduct = (id, data) =>
    run(() => apiRequest(`/products/${id}`, { method: 'PUT', body: data, role: 'admin' }), 'Product updated.');

  const deleteProduct = (id) => {
    if (window.confirm('Delete this product?')) {
      return run(
        () => apiRequest(`/products/${id}`, { method: 'DELETE', role: 'admin' }),
        'Product deleted.',
      );
    }
    return Promise.resolve(false);
  };

  const addReview = (data) =>
    run(() => apiRequest('/reviews', { method: 'POST', body: data }), 'Thanks for sharing your review.');

  return (
    <div className="app-shell">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} cartCount={cartCount} />
      <main className="main-content">
        {(error || notice) && (
          <div className={`toast ${error ? 'error' : 'success'}`} role="status" aria-live="polite">
            <span>{error ? <AlertCircle size={17} /> : '✓'}</span>
            <p>{error || notice}</p>
            <button aria-label="Dismiss message" onClick={() => { setError(''); setNotice(''); }}>×</button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <RefreshCw className="spin" size={25} />
            <p>Getting the good stuff ready…</p>
          </div>
        ) : (
          <>
            {activeTab === 'shop' && (
              <ProductGrid products={products} onAdd={addToCart} busy={busy} search={search} setSearch={setSearch} />
            )}
            {activeTab === 'cart' && (
              <CartPanel cart={cart} onRemove={removeFromCart} onCheckout={checkout} busy={busy} />
            )}
            {activeTab === 'orders' && <OrdersPanel orders={orders} />}
            {activeTab === 'reviews' && (
              <ReviewsPanel reviews={reviews} products={products} onSubmit={addReview} busy={busy} />
            )}
            {activeTab === 'admin' && (
              <AdminPanel products={products} onCreate={createProduct} onUpdate={updateProduct} onDelete={deleteProduct} busy={busy} />
            )}
          </>
        )}

        <footer className="footer">
          <span>northstar<span className="brand-dot">.</span></span>
          <span>Considered goods for everyday living.</span>
          <span>© 2026 Northstar</span>
        </footer>
      </main>
    </div>
  );
}
