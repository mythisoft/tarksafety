import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Factory,
  Grid2X2,
  Headphones,
  Home,
  Maximize2,
  Tag,
  X,
} from 'lucide-react';
import { getProduct } from '../../services/productService';
import Loading from '../../components/customer/Loading';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

const toList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => (typeof item === 'string' ? item.split(/[\n,]+/) : [item]))
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

function ShieldStarIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#087a52"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shield-star-icon"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polygon
        points="12 7.5 13.3 10.3 16.2 10.7 14.1 12.7 14.6 15.5 12 14.2 9.4 15.5 9.9 12.7 7.8 10.7 10.7 10.3 12 7.5"
        strokeWidth="1.2"
        stroke="#087a52"
        fill="none"
      />
    </svg>
  );
}

function getApplicationIcon(name) {
  const lower = String(name).toLowerCase();
  if (lower.includes('weld')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21l6-6" />
        <path d="M7 17l4-4" />
        <path d="M14 6l4-4 3 3-4 4" />
        <path d="M11 9l4 4" />
        <path d="M18 15l3 3" />
        <path d="M15 18l3 3" />
        <circle cx="19" cy="19" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (lower.includes('metal') || lower.includes('fabri')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="14" width="20" height="7" rx="1.5" />
        <path d="M6 14V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7" />
        <line x1="12" y1="5" x2="12" y2="2" />
      </svg>
    );
  }
  if (lower.includes('grind')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="M20 12h2" />
        <path d="M2 12h2" />
      </svg>
    );
  }
  if (lower.includes('manuf') || lower.includes('industr')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 20h20" />
        <path d="M4 20V9l4 3V9l4 3V4h8v16" />
      </svg>
    );
  }
  if (lower.includes('paint') || lower.includes('coat')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z" />
        <path d="M9 8c-2 3-4 3.5-7 4l8 8c.5-3 1-5 4-7" />
        <path d="M14.5 17.5 4.5 7.5" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const loadProduct = () => {
    setLoading(true);
    setError('');
    getProduct(id)
      .then((r) => {
        setProduct(r.data);
        const mainImg = getImageSrc(r.data?.image);
        setActiveImage(mainImg);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('Product not found.');
        } else {
          setError('Failed to load product details.');
        }
        setProduct(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const images = [product.image, ...(product.gallery || [])]
      .filter(Boolean)
      .map(getImageSrc);

    if (
      images.length <= 1 &&
      (product.slug === 'welding-safety-helmet' ||
        product.name?.toLowerCase().includes('welding'))
    ) {
      return [
        '/images/catalog/welding-helmet.jpg',
        '/images/catalog/welding-helmet-2.jpg',
        '/images/catalog/welding-helmet-3.jpg',
        '/images/catalog/welding-helmet-4.jpg',
      ];
    }
    return [...new Set(images)];
  }, [product]);

  useEffect(() => {
    if (gallery.length > 0) {
      setActiveImage((current) => (gallery.includes(current) ? current : gallery[0]));
    }
  }, [gallery]);

  const activeIndex = Math.max(0, gallery.indexOf(activeImage));

  const showPrevImage = () => {
    if (gallery.length < 2) return;
    const next = (activeIndex - 1 + gallery.length) % gallery.length;
    setActiveImage(gallery[next]);
  };

  const showNextImage = () => {
    if (gallery.length < 2) return;
    const next = (activeIndex + 1) % gallery.length;
    setActiveImage(gallery[next]);
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') showPrevImage();
      if (e.key === 'ArrowRight') showNextImage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, gallery, activeIndex]);

  if (loading) return <Loading />;

  if (!product) {
    return (
      <section className="product-details-page-section">
        <div className="container">
          <Link to="/products" className="back">
            <ArrowLeft size={16} /> Back to products
          </Link>
          <div className="empty" style={{ marginTop: 24, textAlign: 'center' }}>
            <p>{error || 'Product not found.'}</p>
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={loadProduct}>
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  const p = product;
  const features = toList(p.features);
  const applications = toList(p.applications);
  const standards = toList(p.standards);
  const industries = Array.isArray(p.industries) ? p.industries : [];
  const categoryName = p.category?.name || 'Welding & Grinding';

  return (
    <section className="product-details-page-section">
      <div className="container">
        <Link to="/products" className="pd-back">
          <ArrowLeft size={16} /> Back to catalogue
        </Link>
        <div className="product-detail-card-wrapper">
          {/* Top Breadcrumb navigation */}
          <nav className="product-breadcrumbs-nav" aria-label="Breadcrumb">
            <Link to="/" aria-label="Home" className="breadcrumb-home">
              <Home size={15} />
            </Link>
            <ChevronRight size={13} className="breadcrumb-arrow" />
            <Link to="/products" className="breadcrumb-item">
              Products
            </Link>
            {p.category?.name && (
              <>
                <ChevronRight size={13} className="breadcrumb-arrow" />
                <Link
                  to={`/categories/${p.category.slug || p.category._id}`}
                  className="breadcrumb-item"
                >
                  {p.category.name}
                </Link>
              </>
            )}
            <ChevronRight size={13} className="breadcrumb-arrow" />
            <span className="breadcrumb-active">{p.name}</span>
          </nav>

          {/* Main 2-column Product Content */}
          <div className="product-detail-layout-grid">
            {/* Left Media Column */}
            <div className="product-media-column">
              <div
                className="product-main-image-container"
                onClick={() => setLightboxOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxOpen(true);
                  }
                }}
              >
                <div className="product-overlay-badges">
                  {categoryName && (
                    <span className="badge-tag-category">
                      {categoryName.toUpperCase()}
                    </span>
                  )}
                  {p.featured && (
                    <span className="badge-tag-featured">
                      FEATURED
                    </span>
                  )}
                </div>

                <img
                  src={activeImage || getImageSrc(p.image)}
                  alt={p.name}
                  className="product-main-visual"
                  onError={(e) => {
                    e.currentTarget.src = '/images/catalog/respirators-page.png';
                  }}
                />

                {gallery.length > 1 && (
                  <span className="pd-image-count">
                    {activeIndex + 1} / {gallery.length}
                  </span>
                )}

                <button
                  className="product-zoom-trigger"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Expand product image"
                >
                  <Maximize2 size={16} />
                </button>
              </div>

              {/* Gallery Thumbnails */}
              {gallery.length > 1 && (
                <div className="product-gallery-row">
                  {gallery.map((src, idx) => {
                    const isSelected = src === activeImage;
                    return (
                      <button
                        type="button"
                        key={idx}
                        className={`product-thumb-btn ${isSelected ? 'is-active' : ''}`}
                        onClick={() => setActiveImage(src)}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <img src={src} alt="" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Information Column */}
            <div className="product-info-column">
              {/* Top Row: Title & About on left, Specs card on right */}
              <div className="product-top-row">
                <div className="product-title-about-group">
                  <span className="eyebrow green">PRODUCT DETAIL</span>
                  <h1 className="product-main-title">{p.name}</h1>
                  {p.shortDescription && (
                    <p className="product-short-summary">{p.shortDescription}</p>
                  )}

                  <div className="product-about-block">
                    <h2 className="product-green-heading">About this product</h2>
                    <p className="product-about-paragraph">
                      {p.description || p.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Specs Card */}
                <div className="product-specs-box">
                  {p.sku && (
                    <div className="product-spec-row">
                      <div className="product-spec-label">
                        <Tag size={18} className="spec-green-icon" />
                        <span>SKU</span>
                      </div>
                      <div className="product-spec-value">{p.sku}</div>
                    </div>
                  )}

                  {categoryName && (
                    <div className="product-spec-row">
                      <div className="product-spec-label">
                        <Grid2X2 size={18} className="spec-green-icon" />
                        <span>Category</span>
                      </div>
                      <div className="product-spec-value">
                        {p.category?.slug ? (
                          <Link to={`/categories/${p.category.slug}`}>{categoryName}</Link>
                        ) : (
                          categoryName
                        )}
                      </div>
                    </div>
                  )}

                  {industries.length > 0 && (
                    <div className="product-spec-row">
                      <div className="product-spec-label">
                        <Factory size={18} className="spec-green-icon" />
                        <span>Industries</span>
                      </div>
                      <div className="product-spec-value pd-industry-links">
                        {industries.map((item, idx) => {
                          const name = item.name || item;
                          const slug = item.slug;
                          return (
                            <span key={slug || name}>
                              {slug ? <Link to={`/industries/${slug}`}>{name}</Link> : name}
                              {idx < industries.length - 1 ? ', ' : ''}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Horizontal Divider Line */}
              <hr className="product-content-divider" />

              {/* 3-Column Features / Applications / Standards Grid */}
              <div className="product-details-three-cols">
                {/* Column 1: Key features */}
                <div className="product-column-section">
                  <h2 className="product-green-heading">Key features</h2>
                  {features.length > 0 ? (
                    <ul className="features-checklist">
                      {features.map((item, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={18} className="feature-check-icon" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="product-muted-text">Industrial grade build.</p>
                  )}
                </div>

                {/* Column 2: Applications */}
                <div className="product-column-section">
                  <h2 className="product-green-heading">Applications</h2>
                  {applications.length > 0 ? (
                    <div className="applications-badge-stack">
                      {applications.map((item, idx) => (
                        <div key={idx} className="app-badge-item">
                          {getApplicationIcon(item)}
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="product-muted-text">Industrial workplaces.</p>
                  )}
                </div>

                {/* Column 3: Standards */}
                <div className="product-column-section">
                  <h2 className="product-green-heading">Standards</h2>
                  {standards.length > 0 ? (
                    <ul className="standards-badge-stack">
                      {standards.map((item, idx) => (
                        <li key={idx}>
                          <ShieldStarIcon size={20} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="product-muted-text">Certified industrial standard.</p>
                  )}
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="product-cta-action-row">
                <Link to="/contact" className="btn-cta-green">
                  <Headphones size={18} />
                  <span>Talk to us about this product</span>
                  <ArrowRight size={18} className="cta-arrow-icon" />
                </Link>

                <Link to="/products" className="btn-cta-outline">
                  <BookOpen size={18} />
                  <span>Browse catalogue</span>
                  <ArrowRight size={18} className="cta-arrow-icon" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox / Zoom Modal */}
      {lightboxOpen && (
        <div
          className="product-lightbox-modal"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="product-lightbox-wrapper"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="product-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full view"
            >
              <X size={22} />
            </button>
            <img
              src={activeImage || getImageSrc(p.image)}
              alt={p.name}
              className="product-lightbox-image"
            />
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  className="pd-lightbox-nav pd-lightbox-prev"
                  onClick={showPrevImage}
                  aria-label="Previous image"
                >
                  <ArrowLeft size={20} />
                </button>
                <button
                  type="button"
                  className="pd-lightbox-nav pd-lightbox-next"
                  onClick={showNextImage}
                  aria-label="Next image"
                >
                  <ArrowRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

