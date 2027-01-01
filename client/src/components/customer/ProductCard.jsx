import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Star } from 'lucide-react';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.slug || product._id}`} className="product-image">
        <img
          src={getImageSrc(product.image)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = '/images/catalog/respirators-page.png';
          }}
        />
        <div className="product-badge">
          <Shield size={16} />
        </div>
      </Link>
      <div className="product-copy">
        <div className="product-meta">
          <span className="tag">{product.category?.name || 'Protection'}</span>
          {product.featured && (
            <span className="featured-badge">
              <Star size={12} fill="currentColor" /> Featured
            </span>
          )}
        </div>
        <h3>
          <Link to={`/products/${product.slug || product._id}`}>{product.name}</Link>
        </h3>
        <p>{product.shortDescription}</p>
        <div className="product-footer">
          <Link className="text-link" to={`/products/${product.slug || product._id}`}>
            View details <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
