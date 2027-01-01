import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, FileText, Search, X } from 'lucide-react';
import { getResources } from '../../services/resourceService';
import { getContent } from '../../services/contentService';
import Loading from '../../components/customer/Loading';

const TYPE_LABELS = {
  catalogue: 'Catalogue',
  brochure: 'Brochure',
  certificate: 'Certificate',
  guide: 'Guide',
  other: 'Document',
};

const getAssetSrc = (src, fallback = '/images/catalog/product-range.png') => {
  if (!src || src === '#') return fallback;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  if (src.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + src;
  }
  return src;
};

export default function Resources() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [pageCopy, setPageCopy] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    getResources()
      .then((r) => {
        setItems(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => {
        setError('Unable to load resources right now.');
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getContent('resources')
      .then((r) => setPageCopy(r.data || null))
      .catch(() => setPageCopy(null));
  }, []);

  const types = useMemo(() => {
    const unique = [...new Set(items.map((item) => item.type).filter(Boolean))];
    return unique;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = !type || item.type === type;
      const hay = `${item.title || ''} ${item.description || ''} ${item.type || ''}`.toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, query, type]);

  const hasFilters = Boolean(query || type);

  const eyebrow = pageCopy?.eyebrow || 'RESOURCES';
  const title = pageCopy?.title || 'Catalogues and reference material.';
  const lead =
    pageCopy?.lead ||
    pageCopy?.subtitle ||
    'Download TARK Safety catalogues, guides and supporting documents to specify protection with clearer product information.';

  return (
    <div className="resources-page">
      <section className="resources-hero">
        <div className="resources-hero-glow" aria-hidden="true" />
        <div className="container resources-hero-inner">
          <div className="resources-hero-copy">
            <span className="eyebrow green">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{lead}</p>
            {pageCopy?.body ? <p>{pageCopy.body}</p> : null}
          </div>
          <div className="resources-hero-stats" aria-label="Resources overview">
            <div>
              <BookOpen size={18} />
              <strong>{loading ? '—' : items.length}</strong>
              <span>Available files</span>
            </div>
            <div>
              <FileText size={18} />
              <strong>{loading ? '—' : types.length || '—'}</strong>
              <span>Document types</span>
            </div>
            <div>
              <ArrowUpRight size={18} />
              <strong>Open</strong>
              <span>In a new tab</span>
            </div>
          </div>
        </div>
      </section>

      <section className="resources-body">
        <div className="container">
          <div className="resources-toolbar">
            <label className="resources-search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search catalogues, guides, certificates..."
                aria-label="Search resources"
              />
              {query && (
                <button
                  type="button"
                  className="resources-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>

            {types.length > 0 && (
              <div className="resources-chips" role="tablist" aria-label="Filter by type">
                <button
                  type="button"
                  className={`resources-chip${!type ? ' is-active' : ''}`}
                  onClick={() => setType('')}
                >
                  All files
                </button>
                {types.map((itemType) => (
                  <button
                    type="button"
                    key={itemType}
                    className={`resources-chip${type === itemType ? ' is-active' : ''}`}
                    onClick={() => setType(itemType)}
                  >
                    {TYPE_LABELS[itemType] || itemType}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="resources-error">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={load}>
                Try again
              </button>
            </div>
          )}

          {loading && <Loading />}

          {!loading && !error && (
            <div className="resources-results-bar">
              <span>
                <strong>{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'resource' : 'resources'}
                {type ? ` in ${TYPE_LABELS[type] || type}` : ''}
                {query ? ` matching "${query.trim()}"` : ''}
              </span>
              <span className="catalogue-results-rule" />
              {hasFilters ? (
                <button
                  type="button"
                  className="resources-clear"
                  onClick={() => {
                    setQuery('');
                    setType('');
                  }}
                >
                  <X size={15} /> Clear filters
                </button>
              ) : (
                <span>Open a file to view or download</span>
              )}
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="resource-grid resources-page-grid">
              {filtered.map((x) => {
                const fileHref = getAssetSrc(x.fileUrl, '');
                const canOpen = Boolean(fileHref);
                return (
                  <article className="resource" key={x._id}>
                    <div className="resource-media">
                      <img
                        src={getAssetSrc(x.image)}
                        alt={x.title || 'Resource'}
                        onError={(e) => {
                          e.currentTarget.src = '/images/catalog/product-range.png';
                        }}
                      />
                    </div>
                    <div className="resource-copy">
                      <span className="tag">{TYPE_LABELS[x.type] || x.type || 'Document'}</span>
                      <h3>{x.title}</h3>
                      <p>{x.description || 'Reference material for TARK Safety products.'}</p>
                      {canOpen ? (
                        <a
                          href={fileHref}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link"
                        >
                          Open resource <ArrowUpRight size={15} />
                        </a>
                      ) : (
                        <span className="resource-unavailable">File not attached yet</span>
                      )}
                      <FileText className="resource-icon" />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="resources-empty">
              <BookOpen size={28} />
              <h2>No resources matched</h2>
              <p>
                {hasFilters
                  ? 'Try another type or a shorter search term.'
                  : 'Resources will appear here once they are published.'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setQuery('');
                    setType('');
                  }}
                >
                  Show all resources
                </button>
              )}
            </div>
          )}

          <div className="resources-cta">
            <div>
              <span className="eyebrow">NEED A SPECIFIC FILE?</span>
              <h2>Ask TARK Safety for the document you need.</h2>
              <p>If a catalogue or certificate is missing, contact us with the product or application.</p>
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
