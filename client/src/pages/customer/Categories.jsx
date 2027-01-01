import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Package, Search, Shield, X } from 'lucide-react';
import { getCategories } from '../../services/categoryService';
import { getContent } from '../../services/contentService';
import CategoryCard from '../../components/customer/CategoryCard';
import Loading from '../../components/customer/Loading';

export default function Categories() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [pageCopy, setPageCopy] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    getCategories()
      .then((r) => {
        setItems(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => {
        setError('Unable to load categories right now.');
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getContent('categories')
      .then((r) => setPageCopy(r.data || null))
      .catch(() => setPageCopy(null));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => String(item.name || '').toLowerCase().includes(q));
  }, [items, query]);

  const productTotal = items.reduce(
    (sum, item) => sum + (typeof item.productCount === 'number' ? item.productCount : 0),
    0
  );

  const eyebrow = pageCopy?.eyebrow || 'PRODUCT CATEGORIES';
  const title = pageCopy?.title || 'Find the right protection.';
  const lead =
    pageCopy?.lead ||
    pageCopy?.subtitle ||
    'Browse TARK Safety by protection type and move from workplace risk to the right equipment faster.';

  return (
    <div className="categories-page">
      <section className="categories-hero">
        <div className="categories-hero-glow" aria-hidden="true" />
        <div className="container categories-hero-inner">
          <div className="categories-hero-copy">
            <span className="eyebrow green">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{lead}</p>
            {pageCopy?.body ? <p>{pageCopy.body}</p> : null}
          </div>
          <div className="categories-hero-stats" aria-label="Category overview">
            <div>
              <Layers size={18} />
              <strong>{loading ? '—' : items.length}</strong>
              <span>Categories</span>
            </div>
            <div>
              <Package size={18} />
              <strong>{loading ? '—' : productTotal || '—'}</strong>
              <span>Listed products</span>
            </div>
            <div>
              <Shield size={18} />
              <strong>Focused</strong>
              <span>By protection type</span>
            </div>
          </div>
        </div>
      </section>

      <section className="categories-body">
        <div className="container">
          <div className="categories-toolbar">
            <label className="categories-search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
              />
              {query && (
                <button
                  type="button"
                  className="categories-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>
            <Link className="btn btn-primary categories-toolbar-btn" to="/products">
              Browse products <ArrowRight size={16} />
            </Link>
          </div>

          {error && (
            <div className="categories-error">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={load}>
                Try again
              </button>
            </div>
          )}

          {loading && <Loading />}

          {!loading && !error && (
            <div className="categories-results-bar">
              <span>
                <strong>{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'category' : 'categories'}
                {query ? ` matching "${query.trim()}"` : ''}
              </span>
              <span className="catalogue-results-rule" />
              <span>Choose a collection to explore</span>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="modern-category-grid categories-page-grid">
              {filtered.map((x) => (
                <CategoryCard key={x._id} item={x} />
              ))}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="categories-empty">
              <Layers size={28} />
              <h2>No categories matched</h2>
              <p>
                {query
                  ? 'Try a shorter name or clear the search to see every collection.'
                  : 'Categories will appear here once they are published.'}
              </p>
              {query && (
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  Show all categories
                </button>
              )}
            </div>
          )}

          <div className="categories-cta">
            <div>
              <span className="eyebrow">NEED HELP CHOOSING?</span>
              <h2>Tell us the workplace. We will point you to the right set.</h2>
              <p>If you are unsure which protection type fits the job, contact TARK Safety.</p>
            </div>
            <Link className="btn btn-light" to="/contact">
              Contact us <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
