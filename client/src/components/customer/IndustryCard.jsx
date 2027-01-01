import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/catalog-cover.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function IndustryCard({ item }) {
  const imgSrc = getImageSrc(item.image);
  return (
    <Link
      to={`/industries/${item.slug}`}
      className="industry-card"
      style={{
        backgroundImage: `url(${imgSrc})`,
      }}
    >
      <span className="industry-card-inner">
        <span className="industry-name">{item.name}</span>
        <ArrowUpRight className="industry-go" size={20} />
      </span>
    </Link>
  );
}
