import { useEffect, useState } from 'react';
import { getAdminProducts } from '../../services/productService';
import api from '../../services/api';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, featRes] = await Promise.all([
        getAdminProducts(),
        api.get('/featured'),
      ]);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setFeatured(Array.isArray(featRes.data) ? featRes.data : []);
    } catch (e) {
      setError('Failed to load data. ' + (e?.response?.data?.message || e.message || ''));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    const productId = e.target.value;
    if (!productId) return;
    e.target.value = '';
    setSaving(true);
    try {
      await api.post('/featured', { product: productId, order: featured.length + 1 });
      await load();
    } catch (e) {
      setError('Failed to add product. ' + (e?.response?.data?.message || e.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id) => {
    setSaving(true);
    try {
      await api.delete('/featured/' + id);
      await load();
    } catch (e) {
      setError('Failed to remove product. ' + (e?.response?.data?.message || e.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const featuredIds = new Set(featured.map((x) => x.product?._id).filter(Boolean));
  const availableProducts = products.filter((p) => !featuredIds.has(p._id));

  const getImageSrc = (img) => {
    if (!img) return '/images/catalog/respirators-page.png';
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    if (img.startsWith('/uploads/')) {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      return apiBase.replace(/\/api\/?$/, '') + img;
    }
    return img;
  };

  return (
    <div>
      {/* Page header */}
      <div className="admin-title">
        <div>
          <span className="eyebrow green">HOMEPAGE</span>
          <h1>Featured Products</h1>
          <p className="admin-lead">Choose which products appear in Featured protection on the homepage.</p>
        </div>
        <select
          className="select-button"
          onChange={handleAdd}
          disabled={saving || loading}
        >
          <option value="">
            {saving ? 'Saving…' : 'Add featured product…'}
          </option>
          {availableProducts.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading">
          <span /><span /><span />
        </div>
      )}

      {/* Empty state */}
      {!loading && featured.length === 0 && !error && (
        <div className="empty">
          <p style={{ margin: 0 }}>No featured products yet. Use the dropdown above to add one.</p>
        </div>
      )}

      {/* Featured list */}
      {!loading && featured.length > 0 && (
        <div className="feature-list">
          {featured.map((item, idx) => {
            const prod = item.product;
            if (!prod) return null;
            return (
              <div className="feature-row" key={item._id}>
                <img
                  src={getImageSrc(prod.image)}
                  alt={prod.name}
                  onError={(e) => { e.currentTarget.src = '/images/catalog/respirators-page.png'; }}
                />
                <div>
                  <strong>#{idx + 1} — {prod.name}</strong>
                  <span>{prod.category?.name || '—'}</span>
                  <span style={{ fontSize: 11, color: '#aaa' }}>{prod.sku}</span>
                </div>
                <button
                  className="danger-btn"
                  onClick={() => handleRemove(item._id)}
                  disabled={saving}
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
