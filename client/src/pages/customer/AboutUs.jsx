import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Target,
  Users,
  Award,
  Zap,
  CheckCircle,
  Shield,
  Layers,
  ArrowRight,
  HardHat,
  Wind,
  Glasses,
  Factory,
  BadgeCheck,
  Headphones,
} from 'lucide-react';
import api from '../../services/api';
import Loading from '../../components/customer/Loading';

const DEFAULT_ABOUT = {
  eyebrow: 'ABOUT TARK SAFETY',
  title: 'Protection with a practical point of view.',
  lead: 'TARK Safety is a focused safety-equipment catalogue for workplaces that need dependable personal protection and clear product information.',
  body: '',
  focusTitle: 'Our focus areas',
  focusBody:
    'Respiratory protection, head protection, eye and face protection, welding and grinding solutions, powered air respirators and related accessories.',
  items: [],
  pillars: [
    {
      title: 'Protection First',
      description: 'We organize safety solutions around the real risks people face at work every day.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Application Focused',
      description: 'Products are grouped by category and industry to make selection simple and clear.',
      icon: 'Target',
    },
    {
      title: 'People Centered',
      description: 'Comfort, usability and practical workplace fit matter alongside certified protection.',
      icon: 'Users',
    },
  ],
};

const getImageSrc = (image) => {
  if (!image) return '';
  if (/^https?:\/\//.test(image)) return image;
  if (image.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + image;
  }
  return image;
};

const STATS = [
  { value: '50+', label: 'Product lines', icon: <Shield size={20} /> },
  { value: '6', label: 'Protection categories', icon: <HardHat size={20} /> },
  { value: '10+', label: 'Industries served', icon: <Factory size={20} /> },
  { value: '100%', label: 'Standards-led', icon: <BadgeCheck size={20} /> },
];

const FOCUS_ITEMS = [
  { icon: <Wind size={22} />, label: 'Powered Air Respirators', to: '/categories/powered-air-respirators' },
  { icon: <Shield size={22} />, label: 'Welding & Grinding', to: '/categories/welding-grinding' },
  { icon: <HardHat size={22} />, label: 'Head Protection', to: '/categories/head-protection' },
  { icon: <Glasses size={22} />, label: 'Eye & Face Protection', to: '/categories/eye-face-protection' },
  { icon: <Wind size={22} />, label: 'Respiratory Protection', to: '/categories/respiratory-protection' },
  { icon: <Layers size={22} />, label: 'Safety Accessories', to: '/products' },
];

const STEPS = [
  { num: '01', title: 'Start with the risk', copy: 'Choose a category or industry so the catalogue stays relevant to the job.' },
  { num: '02', title: 'Compare the kit', copy: 'Review features, applications and standards on each product page.' },
  { num: '03', title: 'Confirm the fit', copy: 'Talk to TARK Safety if you need help specifying the right protection.' },
];

function renderIcon(name, size = 26) {
  switch (name) {
    case 'ShieldCheck': return <ShieldCheck size={size} />;
    case 'Target': return <Target size={size} />;
    case 'Users': return <Users size={size} />;
    case 'Shield': return <Shield size={size} />;
    case 'Award': return <Award size={size} />;
    case 'Zap': return <Zap size={size} />;
    case 'CheckCircle': return <CheckCircle size={size} />;
    case 'Layers': return <Layers size={size} />;
    default: return <ShieldCheck size={size} />;
  }
}

export default function AboutUs() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/content/about')
      .then((res) => setData(res.data))
      .catch(() => setData(DEFAULT_ABOUT))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const content = data || DEFAULT_ABOUT;
  const eyebrow = content.eyebrow || DEFAULT_ABOUT.eyebrow;
  const title = content.title || DEFAULT_ABOUT.title;
  const lead = content.lead || content.subtitle || DEFAULT_ABOUT.lead;
  const body = content.body || '';
  const focusTitle = content.focusTitle || DEFAULT_ABOUT.focusTitle;
  const focusBody = content.focusBody || DEFAULT_ABOUT.focusBody;
  const pillars =
    Array.isArray(content.pillars) && content.pillars.length > 0
      ? content.pillars
      : DEFAULT_ABOUT.pillars;
  const heroImage = getImageSrc(content.image) || '/images/catalog/product-range.png';

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero-dots" aria-hidden="true" />
        <div className="about-hero-glow" aria-hidden="true" />
        <div className="about-hero-inner">
          <div className="about-hero-content">
            <span className="about-eyebrow">{eyebrow}</span>
            <h1 className="about-hero-title">{title}</h1>
            <p className="about-hero-lead">{lead}</p>
            {body && (
              <div className="about-hero-body">
                {body.split('\n').map((p, i) => p.trim() && <p key={i}>{p}</p>)}
              </div>
            )}
            <div className="about-hero-actions">
              <Link to="/products" className="btn btn-primary about-hero-cta">
                Explore products <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="about-hero-secondary">
                Talk to us <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="about-hero-image">
            <img
              src={heroImage}
              alt={title}
              onError={(e) => {
                e.currentTarget.src = '/images/catalog/product-range.png';
              }}
            />
          </div>
        </div>
      </section>

      <section className="about-stats-strip">
        <div className="about-stats-inner">
          {STATS.map((s) => (
            <div key={s.label} className="about-stat-item">
              <span className="about-stat-icon">{s.icon}</span>
              <strong className="about-stat-value">{s.value}</strong>
              <span className="about-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="about-pillars-section">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-eyebrow">OUR VALUES</span>
            <h2 className="about-section-title">What guides us</h2>
            <p className="about-section-desc">
              Every decision at TARK Safety is shaped by these three principles.
            </p>
          </div>
          <div className="about-pillars-grid">
            {pillars.map((pillar, idx) => (
              <article key={pillar.title || idx} className="about-pillar-card">
                <div className="about-pillar-top">
                  <div className="about-pillar-icon">{renderIcon(pillar.icon)}</div>
                  <span className="about-pillar-num">{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="about-pillar-title">{pillar.title}</h3>
                <p className="about-pillar-desc">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-focus-section">
        <div className="about-container">
          <div className="about-focus-inner">
            <div className="about-focus-left">
              <span className="about-eyebrow">WHAT WE COVER</span>
              <h2 className="about-section-title">{focusTitle}</h2>
              <p className="about-focus-body">{focusBody}</p>
              <div className="about-focus-actions">
                <Link to="/categories" className="btn btn-primary">
                  Browse categories <ArrowRight size={16} />
                </Link>
                <Link to="/industries" className="text-link">
                  Explore industries <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <div className="about-focus-right">
              {FOCUS_ITEMS.map((item) => (
                <Link key={item.label} to={item.to} className="about-focus-chip">
                  <span className="about-focus-chip-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  <ArrowRight size={15} className="about-focus-chip-arrow" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="about-steps-section">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-eyebrow">HOW TO USE THE CATALOGUE</span>
            <h2 className="about-section-title">From risk to the right kit</h2>
            <p className="about-section-desc">
              Three clear steps so you spend less time searching and more time specifying protection.
            </p>
          </div>
          <div className="about-steps-grid">
            {STEPS.map((step) => (
              <article key={step.num} className="about-step-card">
                <span className="about-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta-section">
        <div className="about-container">
          <div className="about-cta-box">
            <div className="about-cta-glow" aria-hidden="true" />
            <div className="about-cta-text">
              <span className="about-eyebrow about-cta-eyebrow">GET IN TOUCH</span>
              <h2 className="about-cta-title">Need help choosing the right protection?</h2>
              <p className="about-cta-desc">
                Contact TARK Safety and tell us about your workplace and application.
              </p>
            </div>
            <Link to="/contact" className="btn about-cta-btn">
              <Headphones size={18} />
              Contact us <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
