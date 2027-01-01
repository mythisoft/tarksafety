import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/customer/ProductCard';
import Loading from '../../components/customer/Loading';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/catalog-cover.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function TaxonomyDetails({ kind }) {
  const { slug } = useParams();
  const isIndustryDetail = kind === 'industry';
  const [item, setItem] = useState(undefined);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const endpoint = kind === 'category' ? 'categories' : 'industries';
    Promise.all([api.get(`/${endpoint}`), api.get('/products')])
      .then(([a, p]) => {
        const list = Array.isArray(a.data) ? a.data : [];
        const prodList = Array.isArray(p.data) ? p.data : [];
        const x = list.find((item) => item.slug === slug);
        setItem(x || null);
        if (x) {
          setProducts(
            prodList.filter((pr) =>
              kind === 'category'
                ? pr.category?._id === x._id || pr.category === x._id
                : pr.industries?.some((i) => (i._id || i) === x._id)
            )
          );
        }
      })
      .catch((err) => {
        setError('Failed to load details.');
        setItem(null);
      })
      .finally(() => setLoading(false));
  }, [slug, kind]);

  if (loading) return <Loading />;

  if (!item) {
    return (
      <section className="section page">
        <div className="container">
          <Link to={kind === 'category' ? '/categories' : '/industries'} className="back">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="empty" style={{ marginTop: 24 }}>
            {kind === 'category' ? 'Category' : 'Industry'} not found.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`section page ${isIndustryDetail ? 'healthcare-industry-page' : ''}`}>
      <div className="container">
        {isIndustryDetail ? (
          <div className="healthcare-industry-hero" style={{ backgroundImage: `url(${getImageSrc(item.image)})` }}>
            <Link to="/industries" className="healthcare-back"><ArrowLeft size={14} /> Back</Link>
            <div className="healthcare-hero-card">
              <div className="healthcare-hero-image">
                <img src={getImageSrc(item.image)} alt={item.name} onError={(e) => {
                  e.currentTarget.src = '/images/catalog/product-range.png';
                }} />
              </div>
              <div className="healthcare-hero-copy">
                <span className="eyebrow green">INDUSTRY</span>
                <h1>{item.name}</h1>
                <p>{item.description || 'TARK Safety protection solutions for healthcare and life sciences.'}</p>
                <strong>{products.length} {products.length === 1 ? 'product' : 'products'} in this collection</strong>
              </div>
            </div>
          </div>
        ) : (
          <Link to={kind === 'category' ? '/categories' : '/industries'} className="back">
            <ArrowLeft size={16} /> Back
          </Link>
        )}
        {!isIndustryDetail && <div className="taxonomy-head category-detail-hero">
          <img
            src={getImageSrc(item.image)}
            alt={item.name}
            onError={(e) => {
              e.currentTarget.src = '/images/catalog/catalog-cover.png';
            }}
          />
          <div>
            <span className="eyebrow green">{kind === 'category' ? 'CATEGORY' : 'INDUSTRY'}</span>
            <h1>{item.name}</h1>
            <p>{item.description || `Explore ${item.name.toLowerCase()} solutions for demanding workplace applications.`}</p>
            <span className="category-product-count">{products.length} {products.length === 1 ? 'product' : 'products'} in this collection</span>
          </div>
        </div>}
        <div className="category-results-heading">
          <div>
            <span className="eyebrow green">CATALOGUE</span>
            <h2>Related products</h2>
          </div>
          <span>Browse the solutions in this collection</span>
        </div>
        {products.length ? (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">No products are currently mapped to this {kind}.</div>
        )}
      </div>
    </section>
  );
}
