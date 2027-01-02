import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  Hand,
  HardHat,
  Headphones,
  Layers,
  Search,
  ShieldCheck,
  Shirt,
  Wind,
  X,
  ZoomIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { buildWhatsAppUrl, DEFAULT_CATALOGUE_CONTENT } from '../config/siteConfig';
import { WhatsAppIcon } from '../components/SocialIcons';
import PageBannerSlider from '../components/PageBannerSlider';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function getPolishedImage(url = '') {
  if (!url || typeof url !== 'string') return url;
  if (url.includes('res.cloudinary.com/') && url.includes('/image/upload/') && !url.includes('e_sharpen')) {
    return url.replace('/image/upload/', '/image/upload/w_600,q_auto:best,f_auto,e_sharpen:50/');
  }
  return url;
}

function getCategoryIcon(slug = '') {
  const s = slug.toLowerCase();
  if (s.includes('head')) return HardHat;
  if (s.includes('eye') || s.includes('face')) return Eye;
  if (s.includes('respir')) return Wind;
  if (s.includes('hear')) return Headphones;
  if (s.includes('hand') || s.includes('glove')) return Hand;
  if (s.includes('visib') || s.includes('vest') || s.includes('wear')) return Shirt;
  return ShieldCheck;
}

function useInViewOnce(threshold = 0.1, dep = null) {
  const ref = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const target = ref.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [threshold, dep]);

  return [ref, hasEntered];
}

export default function CataloguePage() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const { categories, settings } = useApp();
  const prefersReduced = useReducedMotion();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [fullImageOpen, setFullImageOpen] = useState(false);

  useEffect(() => {
    setFullImageOpen(false);
  }, [selectedProduct]);

  useEffect(() => {
    if (!fullImageOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFullImageOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullImageOpen]);

  const activeCategory = categorySlug || 'all';
  const showCategoryShowcase = activeCategory === 'all' && !search.trim();
  const cc = { ...DEFAULT_CATALOGUE_CONTENT, ...(settings?.catalogueContent || {}) };

  const promoRef = useRef(null);
  const { scrollYProgress: promoScroll } = useScroll({
    target: promoRef,
    offset: ['start end', 'end start'],
  });
  const promoParallaxY = useTransform(promoScroll, [0, 0.5, 1], [16, 0, -14]);

  useEffect(() => {
    document.title = 'Product Catalogue | TARK SAFETY';
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory !== 'all') params.set('category', activeCategory);
    if (search.trim()) params.set('search', search.trim());

    apiRequest(`/products?${params.toString()}`)
      .then((data) => {
        if (!ignore && Array.isArray(data)) setProducts(data);
      })
      .catch(() => {
        if (!ignore) setProducts([]);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [activeCategory, search]);

  const currentCatObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="bg-white min-h-screen">
      {/* 1. HERO BANNER — Dynamic from /api/banners?page=catalogue */}
      <PageBannerSlider
        page="catalogue"
        variant="compact"
        overrideHeading={currentCatObj ? currentCatObj.name : ''}
        overrideSubtitle={currentCatObj ? currentCatObj.description : ''}
        fallbackBanner={{
          heading: 'Product',
          highlightedHeading: 'Catalogue',
          subtitle: 'Premium Safety Solutions for a Safer Tomorrow',
          description:
            'Explore our certified range of personal protective equipment engineered for workplace safety across industries.',
          desktopImage: { url: '' },
          buttonEnabled: false,
        }}
      />

      {/* 2. MAIN CATALOGUE LAYOUT: Left Categories Sidebar + Right Showcase & Products */}
      <section className="py-6 sm:py-10 lg:py-14 bg-gradient-to-b from-[#F4FAF4]/60 via-white to-[#F9FCF9] overflow-x-clip">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8" style={{ perspective: '1200px' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start">
            {/* LEFT SIDEBAR — Categories */}
            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -24, rotateY: 10 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-3 lg:sticky lg:top-24 space-y-5 min-w-0"
            >
              <div className="rounded-2xl bg-white border border-[#063D20]/12 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-[#063D20] to-[#0B5D32] px-4 py-3 sm:px-5 sm:py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFD500]" aria-hidden="true" />
                    <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                      {cc.sidebarTitle}
                    </h2>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-[#FFD500]">
                    {categories.length}
                  </span>
                </div>

                <div className="p-2.5 lg:p-3 flex lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    type="button"
                    onClick={() => navigate('/catalogue')}
                    className={`flex-shrink-0 lg:w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                      activeCategory === 'all'
                        ? 'bg-[#FFD500] text-[#063D20] shadow-sm'
                        : 'text-[#063D20] bg-[#F4FAF4] lg:bg-transparent hover:bg-[#F0F8F0]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Layers className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">All Categories</span>
                    </span>
                    <ChevronRight
                      className={`hidden lg:block w-4 h-4 flex-shrink-0 transition-transform ${
                        activeCategory === 'all' ? 'translate-x-0.5' : 'opacity-40'
                      }`}
                    />
                  </button>

                  {categories.map((cat) => {
                    const Icon = getCategoryIcon(cat.slug);
                    const isActive = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat._id || cat.slug}
                        type="button"
                        onClick={() => navigate(`/catalogue/${cat.slug}`)}
                        className={`flex-shrink-0 lg:w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                          isActive
                            ? 'bg-[#FFD500] text-[#063D20] shadow-sm'
                            : 'text-[#063D20]/85 bg-[#F4FAF4] lg:bg-transparent hover:bg-[#F0F8F0] hover:text-[#063D20]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <ChevronRight
                          className={`hidden lg:block w-4 h-4 flex-shrink-0 transition-transform ${
                            isActive ? 'translate-x-0.5' : 'opacity-30'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Bulk Quote Card (Desktop Sidebar) */}
              <div className="hidden lg:block rounded-2xl bg-[#063D20] text-white p-5 shadow-md relative overflow-hidden">
                <div
                  className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#FFD500]/15 pointer-events-none"
                  aria-hidden="true"
                />
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FFD500] mb-1.5">
                  Bulk &amp; Enterprise Orders
                </span>
                <h3 className="text-base font-extrabold leading-snug">
                  Need Custom PPE Sizing or Quote?
                </h3>
                <p className="text-xs text-emerald-100/85 mt-1.5 leading-relaxed">
                  Get tailored pricing and certified safety gear recommendations for your team.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-xs py-2.5 px-4 rounded-xl transition-colors"
                >
                  <span>Request Quote</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.aside>

            {/* RIGHT CONTENT — Search Bar + Category Cards + Products Grid */}
            <div className="lg:col-span-9 space-y-6 sm:space-y-8 min-w-0">
              {/* Top Bar: Breadcrumb + Active Heading + Search */}
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, rotateX: 8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 bg-white border border-[#063D20]/12 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0B5D32] mb-1">
                    <Link to="/" className="hover:underline">
                      Home
                    </Link>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => navigate('/catalogue')}
                      className="hover:underline"
                    >
                      Catalogue
                    </button>
                    {currentCatObj && (
                      <>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                        <span className="text-[#063D20] truncate max-w-[180px] sm:max-w-none">
                          {currentCatObj.name}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-2xl font-extrabold text-[#063D20] tracking-tight leading-snug">
                    {currentCatObj ? currentCatObj.name : cc.showcaseHeading}
                  </h2>
                  <p className="text-[13px] sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    {currentCatObj ? currentCatObj.description : cc.showcaseSubtitle}
                  </p>
                </div>

                <div className="relative w-full sm:w-72 flex-shrink-0">
                  <Search className="w-4 h-4 text-[#063D20]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search safety gear..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F8FBF8] border border-[#063D20]/15 text-sm text-[#063D20] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFD500] focus:border-[#063D20] transition-all"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-[#063D20] hover:bg-slate-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>

              {/* 3-Column Category Showcase Grid (when viewing All Categories without search) */}
              {showCategoryShowcase && categories.length > 0 && (
                <div
                  style={{ perspective: '1100px' }}
                  className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5"
                >
                  {categories.map((cat, idx) => {
                    const CatIcon = getCategoryIcon(cat.slug);
                    return (
                      <motion.div
                        key={cat._id || cat.slug}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                x: idx % 2 === 0 ? -24 : 24,
                                y: 48,
                                rotateX: 16,
                                rotateY: idx % 2 === 0 ? 10 : -10,
                                scale: 0.9,
                              }
                        }
                        whileInView={
                          prefersReduced
                            ? { opacity: 1 }
                            : { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }
                        }
                        viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                        transition={{
                          type: 'spring',
                          stiffness: 130,
                          damping: 18,
                          delay: prefersReduced ? 0 : Math.min(idx % 3, 2) * 0.08,
                        }}
                      >
                        <Link
                          to={`/catalogue/${cat.slug}`}
                          className="group relative h-full bg-white rounded-xl sm:rounded-2xl border border-[#063D20]/12 shadow-xs hover:shadow-2xl hover:border-[#FFD500] transition-all duration-300 overflow-hidden flex flex-col md:hover:[transform:perspective(850px)_rotateX(4deg)_rotateY(-4deg)_translateY(-6px)]"
                        >
                          <motion.span
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: false, amount: 'some' }}
                            transition={{
                              duration: 0.5,
                              delay: prefersReduced ? 0 : 0.18 + Math.min(idx, 6) * 0.06,
                              ease: EASE_SMOOTH,
                            }}
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left z-10"
                            aria-hidden="true"
                          />
                          <div className="relative aspect-[5/4] w-full flex items-center justify-center overflow-hidden bg-white border-b border-[#063D20]/8 ring-1 ring-inset ring-black/10">
                            <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/95 border border-[#063D20]/12 text-[#063D20] flex items-center justify-center shadow-xs z-10">
                              <CatIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </span>
                            {cat.image && (
                              <img
                                src={getPolishedImage(cat.image)}
                                alt={cat.name}
                                decoding="async"
                                className="w-full h-full object-cover object-center"
                              />
                            )}
                          </div>
                          <div className="p-2.5 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between text-center bg-white">
                            <div>
                              <h3 className="text-[13px] sm:text-base lg:text-[17px] font-extrabold text-[#063D20] group-hover:text-[#0B5D32] leading-snug tracking-tight transition-colors">
                                {cat.name}
                              </h3>
                              <p className="mt-1 sm:mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                                {cat.description}
                              </p>
                            </div>
                            <div className="mt-3 sm:mt-4 py-1.5 px-2.5 sm:py-2 sm:px-3 rounded-lg sm:rounded-xl bg-[#F0F8F0] group-hover:bg-[#FFD500] inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-extrabold text-[#063D20] transition-colors">
                              <span>Explore</span>
                              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Products Section */}
              <div style={{ perspective: '1100px' }} className="space-y-5">
                <div className="flex items-center justify-between border-t border-[#063D20]/10 pt-6">
                  <div className="flex items-center gap-2.5">
                    <motion.span
                      initial={prefersReduced ? undefined : { scaleY: 0 }}
                      whileInView={prefersReduced ? undefined : { scaleY: 1 }}
                      viewport={{ once: false, amount: 0.3 }}
                      transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                      className="w-1.5 h-6 rounded-full bg-[#FFD500] origin-bottom"
                      aria-hidden="true"
                    />
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#063D20]">
                      {showCategoryShowcase ? 'All Safety Products' : currentCatObj?.name || 'Safety Products'}
                    </h3>
                  </div>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#F0F8F0] text-[#063D20] border border-[#063D20]/12">
                    {products.length} {products.length === 1 ? 'Product' : 'Products'}
                  </span>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div key={n} className="h-80 rounded-2xl bg-slate-100 animate-pulse border border-slate-200/60" />
                    ))}
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-14 px-6 bg-[#F0F8F0]/70 rounded-3xl border border-[#063D20]/10">
                    <ShieldCheck className="w-12 h-12 text-[#063D20] mx-auto mb-3" />
                    <h3 className="text-xl font-extrabold text-[#063D20]">
                      No matching safety products found
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 mb-5 max-w-md mx-auto">
                      Try clearing your search or contact our team for custom PPE requirements.
                    </p>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold px-6 py-2.5 rounded-full text-sm transition-colors"
                    >
                      Request Custom Quote
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                    {products.map((product, idx) => (
                      <motion.div
                        key={product._id || product.slug}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: 56, scaleY: 0.8, rotateX: 16, scale: 0.92 }
                        }
                        whileInView={
                          prefersReduced
                            ? { opacity: 1 }
                            : { opacity: 1, y: 0, scaleY: 1, rotateX: 0, scale: 1 }
                        }
                        viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                        transition={{
                          type: 'spring',
                          stiffness: 125,
                          damping: 18,
                          delay: prefersReduced ? 0 : Math.min(idx % 3, 2) * 0.08,
                        }}
                        style={{ transformOrigin: 'bottom center' }}
                      >
                        <div className="group relative h-full bg-white rounded-2xl border border-[#063D20]/12 shadow-xs hover:shadow-2xl hover:border-[#FFD500] transition-all duration-300 overflow-hidden flex flex-col md:hover:[transform:perspective(850px)_rotateX(4deg)_rotateY(-4deg)_translateY(-6px)]">
                          <motion.span
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: false, amount: 'some' }}
                            transition={{
                              duration: 0.55,
                              delay: prefersReduced ? 0 : 0.2 + Math.min(idx, 8) * 0.06,
                              ease: EASE_SMOOTH,
                            }}
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left z-10"
                            aria-hidden="true"
                          />
                          <div
                            onClick={() => setSelectedProduct(product)}
                            className="aspect-[5/4] w-full bg-white flex items-center justify-center border-b border-[#063D20]/8 relative overflow-hidden cursor-pointer"
                          >
                            {product.image && (
                              <img
                                src={getPolishedImage(product.image)}
                                alt={product.name}
                                decoding="async"
                                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />
                            )}
                          </div>

                          <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between bg-white">
                            <h3
                              onClick={() => setSelectedProduct(product)}
                              className="text-sm sm:text-base font-extrabold text-[#063D20] group-hover:text-[#0B5D32] leading-snug tracking-tight transition-colors cursor-pointer text-center"
                            >
                              {product.name}
                            </h3>

                            <div className="mt-3.5 pt-3 border-t border-[#063D20]/8 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="flex-1 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-xs sm:text-sm py-2.5 px-3.5 rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Specs</span>
                              </button>
                              <a
                                href={buildWhatsAppUrl(
                                  settings.whatsappNumber,
                                  `Hello TARK SAFETY! I would like to enquire about: ${product.name}`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Enquire about ${product.name} on WhatsApp`}
                                className="p-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white transition-colors shadow-xs"
                              >
                                <WhatsAppIcon className="w-5 h-5" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BOTTOM PROMO STRIP — "Work Safe. Live Better." */}
      <section ref={promoRef} className="pb-10 sm:pb-12 bg-white overflow-hidden">
        <motion.div
          style={prefersReduced ? undefined : { y: promoParallaxY, perspective: '1100px' }}
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 36, rotateX: 12, scale: 0.94 }
            }
            whileInView={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
            }
            viewport={{ once: false, amount: 0.25 }}
            transition={
              prefersReduced
                ? { duration: 0.3 }
                : { type: 'spring', stiffness: 120, damping: 18, mass: 0.8 }
            }
            style={{ transformOrigin: 'bottom center' }}
            className="group relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#042915] via-[#063D20] to-[#0B5D32] border border-[#FFD500]/30 shadow-[0_16px_40px_-14px_rgba(6,61,32,0.4)] grid grid-cols-1 md:grid-cols-12 items-center"
          >
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_SMOOTH }}
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFD500] via-[#179642] to-[#FFD500] origin-left z-20"
              aria-hidden="true"
            />
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -24, scale: 1.06 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_SMOOTH }}
              className="md:col-span-5 overflow-hidden"
            >
              <img
                src="https://res.cloudinary.com/wddrzm8l/image/upload/v1798614028/tark-safety/assets/z9r0f03rx8e6oyr6xub8.jpg"
                alt="Industrial safety across facilities"
                loading="lazy"
                className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </motion.div>

            <div className="md:col-span-7 relative px-5 sm:px-8 py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left overflow-hidden">
              <div
                className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#FFD500]/12 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-1.5">
                <motion.span
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: 0.16, ease: EASE_SMOOTH }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-[#FFD500]/35 text-[#FFD500] text-[10px] font-extrabold uppercase tracking-[0.15em]"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>Certified PPE Partner</span>
                </motion.span>
                <motion.h2
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: 0.22, ease: EASE_SMOOTH }}
                  className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight"
                >
                  {cc.promoTitleLine1}{' '}
                  <span className="block sm:inline text-[#FFD500]">{cc.promoTitleLine2}</span>
                </motion.h2>
              </div>
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, x: 14 }}
                whileInView={{ opacity: 1, scale: 1, x: 0 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.28, ease: EASE_SMOOTH }}
                className="relative z-10 flex-shrink-0"
              >
                <Link
                  to="/contact"
                  className="group/cta inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-[0_6px_18px_rgba(255,213,0,0.3)] hover:shadow-[0_10px_24px_rgba(255,213,0,0.45)] transition-all hover:-translate-y-0.5"
                >
                  <span>{cc.promoButtonText}</span>
                  <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Product Specifications Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#063D20]/65 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[94vh] overflow-hidden shadow-2xl border border-[#063D20]/15 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Branded Modal Header */}
              <div className="bg-gradient-to-r from-[#063D20] to-[#0B5D32] px-4 py-3.5 sm:px-7 sm:py-5 flex items-start justify-between gap-3 sm:gap-4 border-b-4 border-[#FFD500]">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFD500] text-[#063D20]">
                    <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    {selectedProduct.categoryName || selectedProduct.categorySlug}
                  </span>
                  <h3 className="text-base sm:text-2xl font-extrabold text-white mt-1.5 sm:mt-2 leading-snug">
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="p-1.5 sm:p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors flex-shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="p-4 sm:p-7 space-y-4 sm:space-y-6 overflow-y-auto">
                {/* 2-Column Overview: Image + Description & Standards */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                    onClick={() => selectedProduct.image && setFullImageOpen(true)}
                    role={selectedProduct.image ? 'button' : undefined}
                    tabIndex={selectedProduct.image ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (selectedProduct.image && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setFullImageOpen(true);
                      }
                    }}
                    aria-label={selectedProduct.image ? `View full image of ${selectedProduct.name}` : undefined}
                    className={`group relative md:col-span-5 h-44 sm:h-52 md:h-60 bg-gradient-to-br from-[#F6FAF6] to-white rounded-xl sm:rounded-2xl border border-[#063D20]/12 ring-1 ring-[#063D20]/5 shadow-xs flex items-center justify-center p-2.5 sm:p-3.5 overflow-hidden ${
                      selectedProduct.image ? 'cursor-zoom-in hover:border-[#FFD500]' : ''
                    }`}
                  >
                    {selectedProduct.image && (
                      <>
                        <img
                          src={getPolishedImage(selectedProduct.image)}
                          alt={selectedProduct.name}
                          decoding="async"
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#063D20]/85 text-white text-[10px] font-bold shadow-sm opacity-90 group-hover:opacity-100 group-hover:bg-[#063D20] transition-all">
                          <ZoomIn className="w-3 h-3 text-[#FFD500]" />
                          <span>Full View</span>
                        </span>
                      </>
                    )}
                  </motion.div>

                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.06, ease: EASE_SMOOTH }}
                    className="md:col-span-7 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed">
                        {selectedProduct.description || selectedProduct.shortDescription}
                      </p>
                    </div>

                    {Array.isArray(selectedProduct.standards) &&
                      selectedProduct.standards.length > 0 && (
                        <div className="rounded-2xl bg-[#F4FAF4] border border-[#063D20]/12 p-3.5 sm:p-4">
                          <div className="flex items-center gap-2 mb-2.5">
                            <span className="w-1.5 h-4 rounded-full bg-[#179642]" aria-hidden="true" />
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                              Safety Certifications &amp; Standards
                            </h4>
                          </div>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {selectedProduct.standards.map((s, idx) => (
                              <motion.li
                                key={`${s}-${idx}`}
                                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: prefersReduced ? 0 : 0.1 + idx * 0.04,
                                  ease: EASE_SMOOTH,
                                }}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white text-[#063D20] text-xs font-bold border border-[#063D20]/10 shadow-2xs hover:border-[#179642]/45 hover:-translate-y-0.5 transition-all duration-200"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#179642] flex-shrink-0" />
                                <span className="leading-snug">{s}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </motion.div>
                </div>

                {/* Specifications Point-wise */}
                {Array.isArray(selectedProduct.specs) && selectedProduct.specs.length > 0 && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.12, ease: EASE_SMOOTH }}
                    className="relative rounded-2xl border border-[#063D20]/15 bg-gradient-to-br from-[#F4FAF6] via-white to-[#F9FCF9] p-4 sm:p-5 shadow-sm overflow-hidden"
                  >
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.55, delay: 0.18, ease: EASE_SMOOTH }}
                      className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left"
                      aria-hidden="true"
                    />
                    <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-[#063D20]/10">
                      <span className="w-1.5 h-4 rounded-full bg-[#FFD500]" aria-hidden="true" />
                      <h4 className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#063D20]">
                        Specifications
                      </h4>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      {selectedProduct.specs.map((spec, idx) => (
                        <motion.li
                          key={idx}
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.32,
                            delay: prefersReduced ? 0 : 0.15 + Math.min(idx, 14) * 0.035,
                            ease: EASE_SMOOTH,
                          }}
                          className="flex items-start gap-2.5 rounded-xl bg-white/95 border border-[#063D20]/10 px-3.5 py-2.5 shadow-2xs hover:border-[#FFD500] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-[13px] sm:text-sm leading-relaxed"
                        >
                          <span
                            className="w-2 h-2 rounded-full bg-[#179642] ring-4 ring-[#179642]/15 mt-2 flex-shrink-0"
                            aria-hidden="true"
                          />
                          <div className="text-slate-700 min-w-0">
                            {spec.label && spec.value ? (
                              <>
                                <span className="font-extrabold text-[#063D20]">{spec.label}:</span>{' '}
                                <span className="font-medium text-slate-700">{spec.value}</span>
                              </>
                            ) : (
                              <span className="font-medium text-slate-700">
                                {spec.label || spec.value}
                              </span>
                            )}
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </div>

              {/* Sticky Action Footer */}
              <div className="px-4 sm:px-7 py-3.5 sm:py-4 bg-[#F8FBF8] border-t border-[#063D20]/10 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Hello TARK SAFETY! Please share more details about ${selectedProduct.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fb858] text-white font-extrabold text-sm py-3 px-5 rounded-xl shadow-xs transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <Link
                  to="/contact"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-sm py-3 px-5 rounded-xl shadow-xs transition-colors"
                >
                  <span>Request Product Sheet</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Size Product Image Lightbox */}
      <AnimatePresence>
        {fullImageOpen && selectedProduct?.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFullImageOpen(false)}
            className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 cursor-zoom-out"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[94vw] max-h-[90vh] bg-white rounded-2xl p-2 sm:p-4 shadow-2xl border border-white/20 cursor-default flex flex-col items-center"
            >
              <button
                type="button"
                onClick={() => setFullImageOpen(false)}
                aria-label="Close full image"
                className="absolute -top-3 -right-3 sm:top-3 sm:right-3 z-10 w-9 h-9 rounded-full bg-[#063D20] hover:bg-[#FFD500] text-white hover:text-[#063D20] border-2 border-white shadow-lg flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={getPolishedImage(selectedProduct.image)}
                alt={selectedProduct.name}
                className="max-w-[88vw] max-h-[78vh] w-auto h-auto object-contain rounded-xl"
              />
              <div className="mt-2.5 px-3 py-1 text-xs sm:text-sm font-extrabold text-[#063D20] text-center">
                {selectedProduct.name}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
