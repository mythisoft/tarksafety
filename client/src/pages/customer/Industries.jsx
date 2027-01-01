import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Factory, Search, Shield, X } from 'lucide-react';
import { getIndustries } from '../../services/industryService';
import { getContent } from '../../services/contentService';
import IndustryCard from '../../components/customer/IndustryCard';
import Loading from '../../components/customer/Loading';

export default function Industries() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [pageCopy, setPageCopy] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    getIndustries()
      .then((r) => {
        setItems(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => {
        setError('Unable to load industries right now.');
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getContent('industries')
      .then((r) => setPageCopy(r.data || null))
      .catch(() => setPageCopy(null));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => String(item.name || '').toLowerCase().includes(q));
  }, [items, query]);

  const eyebrow = pageCopy?.eyebrow || 'INDUSTRIES';
  const title = pageCopy?.title || 'Built for demanding environments.';
  const lead =
    pageCopy?.lead ||
    pageCopy?.subtitle ||
    'Explore application areas and the protection matched to the work — not a generic catalogue dump.';

  return (
    <div className="industries-page">
      <section className="industries-hero">
        <div className="industries-hero-glow" aria-hidden="true" />
        <div className="container industries-hero-inner">
          <div className="industries-hero-copy">
            <span className="eyebrow green">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{lead}</p>
            {pageCopy?.body ? <p>{pageCopy.body}</p> : null}
          </div>
          <div className="industries-hero-stats" aria-label="Industries overview">
            <div>
              <Factory size={18} />
              <strong>{loading ? '—' : items.length}</strong>
              <span>Industries served</span>
            </div>
            <div>
              <Shield size={18} />
              <strong>Matched</strong>
              <span>To real workplace risk</span>
            </div>
            <div>
              <Factory size={18} />
              <strong>Practical</strong>
              <span>From job to product</span>
            </div>
          </div>
        </div>
      </section>

      <section className="industries-body">
        <div className="container">
          <div className="industries-toolbar">
            <label className="industries-search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search industries..."
                aria-label="Search industries"
              />
              {query && (
                <button
                  type="button"
                  className="industries-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>
            <Link className="btn btn-primary industries-toolbar-btn" to="/products">
              Browse products <ArrowRight size={16} />
            </Link>
          </div>

          {error && (
            <div className="industries-error">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={load}>
                Try again
              </button>
            </div>
          )}

          {loading && <Loading />}

          {!loading && !error && (
            <div className="industries-results-bar">
              <span>
                <strong>{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'industry' : 'industries'}
                {query ? ` matching "${query.trim()}"` : ''}
              </span>
              <span className="catalogue-results-rule" />
              <span>Choose an environment to explore</span>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="industry-grid large industries-page-grid">
              {filtered.map((x) => (
                <IndustryCard key={x._id} item={x} />
              ))}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="industries-empty">
              <Factory size={28} />
              <h2>No industries matched</h2>
              <p>
                {query
                  ? 'Try a shorter name or clear the search to see every industry.'
                  : 'Industry pages will appear here once they are published.'}
              </p>
              {query && (
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  Show all industries
                </button>
              )}
            </div>
          )}

          <div className="industries-cta">
            <div>
              <span className="eyebrow">NOT SURE WHERE TO START?</span>
              <h2>Tell us the job site. We will help you specify protection.</h2>
              <p>Share the environment and hazard, and TARK Safety will point you to the right products.</p>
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
