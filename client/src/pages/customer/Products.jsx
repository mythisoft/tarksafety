import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, ChevronDown, ChevronUp, Package, Search, Shield, X } from 'lucide-react';
import { getProducts } from '../../services/productService';
import { getContent } from '../../services/contentService';
import { getCategories } from '../../services/categoryService';
import ProductCard from '../../components/customer/ProductCard';
import Loading from '../../components/customer/Loading';

const VISIBLE_CATEGORY_COUNT = 6;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showAllCats, setShowAllCats] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pageCopy, setPageCopy] = useState(null);

  useEffect(() => {
    getCategories()
      .then((r) => setCats(Array.isArray(r.data) ? r.data : []))
      .catch(() => setCats([]));
    getContent('products')
      .then((r) => setPageCopy(r.data || null))
      .catch(() => setPageCopy(null));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadProducts = () => {
    setLoading(true);
    setError('');
    getProducts({ search, category: category || undefined })
      .then((r) => setProducts(Array.isArray(r.data) ? r.data : []))
      .catch(() => {
        setError('Unable to load products right now.');
        setProducts([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [search, category]);

  const selectedCategory = cats.find((c) => c._id === category);
  const hasFilters = Boolean(search || category);
  const extraCategoryCount = Math.max(0, cats.length - VISIBLE_CATEGORY_COUNT);
  const visibleCats = (() => {
    if (showAllCats || extraCategoryCount === 0) return cats;
    const first = cats.slice(0, VISIBLE_CATEGORY_COUNT);
    if (category && !first.some((c) => c._id === category) && selectedCategory) {
      return [...first.slice(0, VISIBLE_CATEGORY_COUNT - 1), selectedCategory];
    }
    return first;
  })();

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('');
  };

  const eyebrow = pageCopy?.eyebrow || 'CATALOGUE';
  const title = pageCopy?.title || 'Protection for the work ahead.';
  const lead =
    pageCopy?.lead ||
    pageCopy?.subtitle ||
    'Browse TARK Safety products by protection type and find a practical solution for the workplace, not a generic listing.';

  return (
    <div className="products-page">
      <section className="products-hero">
        <div className="products-hero-glow" aria-hidden="true" />
        <div className="container products-hero-inner">
          <div className="products-hero-copy">
            <span className="eyebrow green">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{lead}</p>
            {pageCopy?.body ? <p>{pageCopy.body}</p> : null}
          </div>
          <div className="products-hero-stats" aria-label="Catalogue overview">
            <div>
              <Package size={18} />
              <strong>{loading ? '—' : products.length}</strong>
              <span>{hasFilters ? 'Matching now' : 'In this view'}</span>
            </div>
            <div>
              <Shield size={18} />
              <strong>{cats.length || '—'}</strong>
              <span>Categories</span>
            </div>
            <div>
              <BadgeCheck size={18} />
              <strong>Specs</strong>
              <span>On every product page</span>
            </div>
          </div>
        </div>
      </section>

      <section className="products-body">
        <div className="container">
          <div className="products-toolbar">
            <label className="products-search">
              <Search size={18} />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, protection types..."
                aria-label="Search products"
              />
              {searchInput && (
                <button
                  type="button"
                  className="products-search-clear"
                  onClick={() => {
                    setSearchInput('');
                    setSearch('');
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>

            <div className="products-chips" role="tablist" aria-label="Filter by category">
              <button
                type="button"
                className={`products-chip${!category ? ' is-active' : ''}`}
                onClick={() => setCategory('')}
              >
                All products
              </button>
              {visibleCats.map((c) => (
                <button
                  type="button"
                  key={c._id}
                  className={`products-chip${category === c._id ? ' is-active' : ''}`}
                  onClick={() => setCategory(c._id)}
                >
                  {c.name}
                </button>
              ))}
              {extraCategoryCount > 0 && (
                <button
                  type="button"
                  className={`products-chip products-chip-more${showAllCats ? ' is-open' : ''}`}
                  onClick={() => setShowAllCats((open) => !open)}
                  aria-expanded={showAllCats}
                >
                  {showAllCats ? (
                    <>
                      Show less <ChevronUp size={15} />
                    </>
                  ) : (
                    <>
                      +{extraCategoryCount} more <ChevronDown size={15} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="products-error">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={loadProducts}>
                Try again
              </button>
            </div>
          )}

          {loading && <Loading />}

          {!loading && !error && (
            <div className="catalogue-results-bar">
              <span>
                <strong>{products.length}</strong>{' '}
                {products.length === 1 ? 'product' : 'products'}
                {selectedCategory ? ` in ${selectedCategory.name}` : ' found'}
                {search ? ` for "${search}"` : ''}
              </span>
              <span className="catalogue-results-rule" />
              {hasFilters ? (
                <button type="button" className="clear-filters" onClick={clearFilters}>
                  <X size={15} /> Clear filters
                </button>
              ) : (
                <span>Showing catalogue items</span>
              )}
            </div>
          )}

          {!loading && products.length > 0 && (
            <div className="product-grid products-grid">
              {products.map((x) => (
                <ProductCard key={x._id} product={x} />
              ))}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="products-empty">
              <Shield size={28} />
              <h2>No products matched</h2>
              <p>
                {hasFilters
                  ? 'Try another category or a shorter search term.'
                  : 'Products will appear here once they are published.'}
              </p>
              {hasFilters && (
                <button type="button" className="btn btn-primary" onClick={clearFilters}>
                  View all products
                </button>
              )}
            </div>
          )}

          <div className="products-cta">
            <div>
              <span className="eyebrow">NEED A HAND?</span>
              <h2>Not sure which protection to specify?</h2>
              <p>Tell us the environment and we will help you narrow the catalogue.</p>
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
