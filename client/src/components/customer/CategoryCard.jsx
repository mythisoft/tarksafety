import { Link } from 'react-router-dom';
import {
  ArrowRight,
  HardHat,
  Glasses,
  Wind,
  Flame,
  Shield,
  Ear,
  Hand,
  Footprints,
  Shirt,
  Package,
} from 'lucide-react';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

const categoryIcons = {
  'powered-air-respirators': Wind,
  'welding-grinding': Flame,
  'head-protection': HardHat,
  'eye-face-protection': Glasses,
  'eye-protection': Glasses,
  'face-protection': Shield,
  'respiratory-protection': Wind,
  'hearing-protection': Ear,
  'hand-protection': Hand,
  'foot-protection': Footprints,
  'body-protection': Shirt,
  'fall-protection': Shield,
};

const getCategoryIcon = (slug, name) => {
  if (slug && categoryIcons[slug]) return categoryIcons[slug];
  const s = String(name || '').toLowerCase();
  if (s.includes('powered') || s.includes('papr')) return Wind;
  if (s.includes('weld') || s.includes('grind')) return Flame;
  if (s.includes('head') || s.includes('helmet')) return HardHat;
  if (s.includes('eye') || s.includes('face')) return Glasses;
  if (s.includes('respirat')) return Wind;
  return Shield;
};

export default function CategoryCard({ item }) {
  const Icon = getCategoryIcon(item.slug, item.name);
  const count = typeof item.productCount === 'number' ? item.productCount : 0;
  const countText = `${count} ${count === 1 ? 'Product' : 'Products'}`;

  return (
    <Link
      className="modern-category-card"
      to={`/categories/${item.slug || item._id}`}
      aria-label={`View category ${item.name}`}
    >
      <div className="category-card-media">
        <img
          src={getImageSrc(item.image)}
          alt={item.name || 'Category'}
          className="category-card-img"
          onError={(e) => {
            e.currentTarget.src = '/images/catalog/respirators-page.png';
          }}
        />
        <div className="category-card-overlay" />
        <div className="category-floating-badge" aria-hidden="true">
          <Icon size={20} className="category-badge-icon" />
        </div>
      </div>

      <div className="category-card-footer">
        <div className="category-card-text">
          <h3 className="category-card-title">{item.name}</h3>
          <span className="category-card-count">{countText}</span>
        </div>
        <div className="category-card-arrow-btn" aria-hidden="true">
          <ArrowRight size={18} />
        </div>
      </div>
    </Link>
  );
}

