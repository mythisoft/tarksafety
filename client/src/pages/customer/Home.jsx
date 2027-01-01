import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Factory,
  Headphones,
  Layers,
  Search,
  Shield,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import api from '../../services/api';
import HeroBanner from '../../components/customer/HeroBanner';
import ProductCard from '../../components/customer/ProductCard';
import CategoryCard from '../../components/customer/CategoryCard';
import IndustryCard from '../../components/customer/IndustryCard';
import Loading from '../../components/customer/Loading';

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: 'Certified protection', copy: 'Standards-led PPE for real workplace risk.' },
  { icon: Layers, title: 'Clear categories', copy: 'Find respiratory, head, eye and face solutions fast.' },
  { icon: Factory, title: 'Industry matched', copy: 'Built for construction, manufacturing, welding and more.' },
  { icon: Headphones, title: 'Specialist support', copy: 'Tell us the job. We help you choose the right kit.' },
];

const PATH_STEPS = [
  {
    icon: Search,
    step: '01',
    title: 'Browse by need',
    copy: 'Start with a product, category or industry so the catalogue stays relevant to the work.',
  },
  {
    icon: Shield,
    step: '02',
    title: 'Compare protection',
    copy: 'Review features, applications and details without hunting through a generic listing.',
  },
  {
    icon: Headphones,
    step: '03',
    title: 'Confirm the fit',
    copy: 'Contact TARK Safety with your environment and we will help you lock in a practical solution.',
  },
];

function useInView(enabled, options = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      {
        threshold: options.threshold ?? 0.16,
        rootMargin: options.rootMargin ?? '0px 0px -8% 0px',
      }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, options.threshold, options.rootMargin]);

  return [ref, visible];
}

export default function Home() {
  const [data, setData] = useState(null);
  const [introRef, introVisible] = useInView(Boolean(data), {
    threshold: 0.18,
    rootMargin: '0px 0px -12% 0px',
  });
  const [featuredRef, featuredVisible] = useInView(Boolean(data));
  const [categoriesRef, categoriesVisible] = useInView(Boolean(data), {
    threshold: 0.12,
    rootMargin: '0px 0px -18% 0px',
  });
  const [industriesRef, industriesVisible] = useInView(Boolean(data), {
    threshold: 0.12,
    rootMargin: '0px 0px -18% 0px',
  });

  useEffect(() => {
    Promise.all([
      api.get('/banners'),
      api.get('/products', { params: { featured: true } }),
      api.get('/categories'),
      api.get('/industries'),
      api.get('/content/home').catch(() => ({ data: null })),
    ])
      .then(([b, p, c, i, h]) =>
        setData({ b: b.data, p: p.data, c: c.data, i: i.data, h: h.data })
      )
      .catch(() => setData({ b: [], p: [], c: [], i: [], h: null }));
  }, []);

  if (!data) return <Loading />;

  const featured = data.p.slice(0, 4);
  const categories = data.c.slice(0, 6);
  const industries = data.i.slice(0, 6);
  const categoryCount = data.c.length || categories.length;
  const industryCount = data.i.length || industries.length;
  const home = data.h || {};
  const introEyebrow = home.eyebrow || 'TARK SAFETY';
  const introTitle = home.title || 'Protection designed around real work.';
  const introBody =
    home.body ||
    home.lead ||
    home.subtitle ||
    'From respiratory protection to head, eye and face protection, TARK Safety brings focused solutions for demanding environments.';

  return (
    <div className="home-page">
      <HeroBanner banners={data.b} />

      <section className="home-trust" aria-label="Why TARK Safety">
        <div className="container home-trust-grid">
          {TRUST_ITEMS.map(({ icon: Icon, title, copy }) => (
            <article key={title} className="home-trust-item">
              <span className="home-trust-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        ref={introRef}
        className={`section intro${introVisible ? ' is-inview' : ''}`}
      >
        <div className="container split">
          <div className="intro-copy">
            <span className="eyebrow green">{introEyebrow}</span>
            <h2>{introTitle}</h2>
            <p>{introBody}</p>
            <div className="intro-actions">
              <Link className="btn btn-primary" to="/products">
                Browse products <ArrowRight size={16} />
              </Link>
              <Link className="text-link" to="/about">
                Learn about TARK Safety <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          <div className="stats" aria-label="TARK Safety capabilities">
            <div>
              <span className="stat-icon"><Shield /></span>
              <strong>Focused</strong>
              <span>Safety product expertise</span>
            </div>
            <div>
              <span className="stat-icon"><Wind /></span>
              <strong>Breathing</strong>
              <span>Respiratory protection</span>
            </div>
            <div>
              <span className="stat-icon"><Factory /></span>
              <strong>Industrial</strong>
              <span>Workplace applications</span>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={featuredRef}
        className={`section muted home-featured${featuredVisible ? ' is-inview' : ''}`}
      >
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow green">PRODUCTS</span>
              <h2>Featured protection</h2>
              <p className="section-lead">A short list of standout solutions to start with.</p>
            </div>
            <Link to="/products" className="text-link">
              View all products <ArrowRight size={15} />
            </Link>
          </div>
          {featured.length ? (
            <div className="product-grid featured-product-grid">
              {featured.map((x) => (
                <ProductCard key={x._id} product={x} />
              ))}
            </div>
          ) : (
            <div className="home-empty">
              <p>Featured products will appear here once they are published.</p>
              <Link className="text-link" to="/products">
                Browse the catalogue <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section
        ref={categoriesRef}
        className={`home-categories-section${categoriesVisible ? ' is-inview' : ''}`}
      >
        <div className="home-categories-container">
          <div className="home-categories-header">
            <div className="home-categories-header-left">
              <span className="home-categories-badge">CATEGORIES</span>
              <h2 className="home-categories-title">
                Find the right <span className="text-highlight-green">protection</span>
              </h2>
              <p className="home-categories-desc">
                Explore {categoryCount || 'our'} safety categories designed for workplaces that need dependable PPE.
              </p>
            </div>
            <div className="home-categories-header-right">
              <Link to="/categories" className="btn-all-categories">
                <span>All categories</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          {categories.length ? (
            <div className="modern-category-grid">
              {categories.map((x, index) => (
                <div
                  key={x._id}
                  className="category-card-motion"
                  style={{ '--i': index }}
                >
                  <CategoryCard item={x} />
                </div>
              ))}
            </div>
          ) : (
            <div className="home-empty">
              <p>Categories will appear here once they are added.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section home-path">
        <div className="container">
          <div className="home-path-head">
            <span className="eyebrow green">HOW IT WORKS</span>
            <h2>From risk to the right kit</h2>
            <p>Three clear steps so you spend less time searching and more time specifying protection.</p>
          </div>
          <div className="home-path-grid">
            {PATH_STEPS.map(({ icon: Icon, step, title, copy }) => (
              <article key={step} className="home-path-card">
                <div className="home-path-card-top">
                  <span className="home-path-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <span className="home-path-num">{step}</span>
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        ref={industriesRef}
        className={`section dark-section home-industries-section${industriesVisible ? ' is-inview' : ''}`}
      >
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">INDUSTRIES</span>
              <h2>Built for demanding environments</h2>
              <p className="section-lead light">
                {industryCount ? `${industryCount} industries` : 'Industries'} with protection matched to the work, not a generic catalogue dump.
              </p>
            </div>
            <Link to="/industries" className="text-link light">
              Explore industries <ArrowRight size={15} />
            </Link>
          </div>
          {industries.length ? (
            <div className="industry-grid">
              {industries.map((x, index) => (
                <div
                  key={x._id}
                  className="industry-card-motion"
                  style={{ '--i': index }}
                >
                  <IndustryCard item={x} />
                </div>
              ))}
            </div>
          ) : (
            <div className="home-empty dark">
              <p>Industry pages will appear here once they are published.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section home-cta-section">
        <div className="container">
          <div className="home-cta-box">
            <div className="home-cta-glow" aria-hidden="true" />
            <div className="home-cta-copy">
              <span className="eyebrow">HAVE A QUESTION?</span>
              <h2>Need help choosing a protection solution?</h2>
              <p>
                Share the environment, the hazard and the job. TARK Safety will help you narrow the options.
              </p>
              <ul className="home-cta-points">
                <li>
                  <BadgeCheck size={16} /> Application-led product advice
                </li>
                <li>
                  <BadgeCheck size={16} /> Fast response from the catalogue team
                </li>
              </ul>
            </div>
            <Link className="btn btn-light home-cta-btn" to="/contact">
              Contact us <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
