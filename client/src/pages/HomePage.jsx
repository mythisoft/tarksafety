import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  HeartHandshake,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, DEFAULT_HOME_CONTENT, INDUSTRIES_LIST } from '../config/siteConfig';
import { getIconComponent } from '../config/iconRegistry';
import { WhatsAppIcon } from '../components/SocialIcons';
import PageBannerSlider from '../components/PageBannerSlider';
import WhyChooseSection from '../components/WhyChooseSection';
import AboutSection from '../components/AboutSection';
import PartnerBrandsSection from '../components/PartnerBrandsSection';
import FeaturedProductsSection from '../components/FeaturedProductsSection';
import IndustryDetailModal from '../components/IndustryDetailModal';
import HomeMetricsSection from '../components/HomeMetricsSection';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function getPolishedCategoryImage(url = '') {
  if (!url || typeof url !== 'string') return url;
  if (url.includes('res.cloudinary.com/') && url.includes('/image/upload/') && !url.includes('e_sharpen')) {
    return url.replace('/image/upload/', '/image/upload/w_600,q_auto:best,f_auto,e_sharpen:50/');
  }
  return url;
}

function useInViewOnce(threshold = 0.12, dep = null) {
  const ref = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    if (typeof IntersectionObserver === 'undefined') {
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

export default function HomePage() {
  const { categories, featuredProducts, partners, testimonials, industries, settings } = useApp();
  const prefersReduced = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [categoryMarqueePaused, setCategoryMarqueePaused] = useState(false);
  const [isDraggingCategories, setIsDraggingCategories] = useState(false);
  const categoriesRowRef = useRef(null);
  const categoriesExactScrollRef = useRef(0);
  const categoriesDragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });
  const categoriesSuppressClickRef = useRef(false);
  const categoriesArrowPauseTimerRef = useRef(null);
  const [categoriesArrowPaused, setCategoriesArrowPaused] = useState(false);
  const industriesRowRef = useRef(null);

  const industryList = Array.isArray(industries) ? industries : [];

  const [testimonialsRef, testimonialsEntered] = useInViewOnce(0.1);
  const [ctaRef, ctaEntered] = useInViewOnce(0.1);

  const scrollRow = (ref, direction) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: direction * 260,
      behavior: 'smooth',
    });
  };

  const scrollCategories = (direction) => {
    const el = categoriesRowRef.current;
    if (!el) return;

    const halfWidth = el.scrollWidth / 2;
    if (halfWidth > 0) {
      if (direction < 0 && el.scrollLeft < 280) {
        el.scrollLeft += halfWidth;
      } else if (direction > 0 && el.scrollLeft > halfWidth - 280) {
        el.scrollLeft -= halfWidth;
      }
    }
    categoriesExactScrollRef.current = el.scrollLeft;

    setCategoriesArrowPaused(true);
    if (categoriesArrowPauseTimerRef.current) {
      clearTimeout(categoriesArrowPauseTimerRef.current);
    }
    categoriesArrowPauseTimerRef.current = setTimeout(() => {
      setCategoriesArrowPaused(false);
      if (categoriesRowRef.current) {
        categoriesExactScrollRef.current = categoriesRowRef.current.scrollLeft;
      }
    }, 650);

    el.scrollBy({
      left: direction * 260,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    return () => {
      if (categoriesArrowPauseTimerRef.current) {
        clearTimeout(categoriesArrowPauseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (prefersReduced || categories.length === 0) return;
    const el = categoriesRowRef.current;
    if (!el) return;

    const halfWidth = el.scrollWidth / 2;
    if (halfWidth > 0 && el.scrollLeft === 0) {
      el.scrollLeft = halfWidth;
      categoriesExactScrollRef.current = halfWidth;
    } else {
      categoriesExactScrollRef.current = el.scrollLeft;
    }
  }, [prefersReduced, categories.length]);

  useEffect(() => {
    if (
      prefersReduced ||
      categories.length === 0 ||
      categoryMarqueePaused ||
      isDraggingCategories ||
      categoriesArrowPaused
    ) {
      return;
    }

    const el = categoriesRowRef.current;
    if (!el) return;

    categoriesExactScrollRef.current = el.scrollLeft;
    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        let next = categoriesExactScrollRef.current - speedPxPerSec * dt;
        if (next <= 0) {
          next += halfWidth;
        } else if (next >= halfWidth) {
          next -= halfWidth;
        }
        categoriesExactScrollRef.current = next;
        el.scrollLeft = next;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    prefersReduced,
    categories.length,
    categoryMarqueePaused,
    isDraggingCategories,
    categoriesArrowPaused,
  ]);

  useEffect(() => {
    if (!isDraggingCategories) return;

    const handleMouseMove = (e) => {
      const el = categoriesRowRef.current;
      if (!el || !categoriesDragRef.current.isDown) return;

      const dx = e.clientX - categoriesDragRef.current.startX;
      if (Math.abs(dx) > 5) {
        categoriesDragRef.current.didDrag = true;
      }

      let next = categoriesDragRef.current.startScrollLeft - dx;
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        while (next < 0) next += halfWidth;
        while (next >= halfWidth) next -= halfWidth;
      }

      el.scrollLeft = next;
      categoriesExactScrollRef.current = next;
    };

    const handleMouseUp = () => {
      if (!categoriesDragRef.current.isDown) return;
      categoriesDragRef.current.isDown = false;
      if (categoriesDragRef.current.didDrag) {
        categoriesSuppressClickRef.current = true;
        setTimeout(() => {
          categoriesSuppressClickRef.current = false;
        }, 0);
      }
      setIsDraggingCategories(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingCategories]);

  const handleCategoriesMouseDown = (e) => {
    if (e.button !== 0) return;
    const el = categoriesRowRef.current;
    if (!el) return;

    categoriesDragRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };
    categoriesSuppressClickRef.current = false;
    setIsDraggingCategories(true);
  };

  const handleCategoriesScroll = () => {
    if (isDraggingCategories || categoriesArrowPaused) return;
    const el = categoriesRowRef.current;
    if (!el) return;
    if (categoryMarqueePaused) {
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        if (el.scrollLeft <= 2) {
          el.scrollLeft += halfWidth;
        } else if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      categoriesExactScrollRef.current = el.scrollLeft;
    }
  };

  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);
  const hc = { ...DEFAULT_HOME_CONTENT, ...(settings?.homeContent || {}) };

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setSlideDirection(1);
      setActiveSlide((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const currentTestimonial = testimonials[activeSlide] || testimonials[0];

  const handlePrev = () => {
    setSlideDirection(-1);
    setActiveSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setSlideDirection(1);
    setActiveSlide((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <div className="bg-white overflow-x-hidden">
      {/* 1. HERO BANNER — Dynamic multi-banner slider fetched from /api/banners?page=home */}
      <PageBannerSlider page="home" variant="hero" showSecondaryContact />

      {/* 1B. FLOATING METRICS BAR (Overlapping bottom edge of Hero Banner) */}
      <HomeMetricsSection />

      {/* 2. PRODUCT CATEGORIES — Continuous left-to-right marquee */}
      <section className="py-7 sm:py-10 lg:py-12 bg-gradient-to-b from-[#F4F8F5] via-white to-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
                {hc.categoriesHeading}
              </h2>
              <div className="mt-1.5 h-1 w-14 rounded-full bg-[#FFD500]" />
            </div>
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {!prefersReduced && categories.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCategories(-1)}
                    aria-label="Scroll safety categories left"
                    className="w-8 h-8 rounded-full border border-[#063D20]/20 bg-white hover:bg-[#063D20] text-[#063D20] hover:text-white flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCategories(1)}
                    aria-label="Scroll safety categories right"
                    className="w-8 h-8 rounded-full border border-[#063D20]/20 bg-white hover:bg-[#063D20] text-[#063D20] hover:text-white flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              <Link
                to="/catalogue"
                className="group text-xs sm:text-sm font-bold text-[#0B5D32] hover:text-[#063D20] inline-flex items-center gap-1.5 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {prefersReduced ? (
            <div className="flex flex-wrap items-stretch justify-center gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  to={`/catalogue/${cat.slug}`}
                  className="group w-[165px] sm:w-[185px] lg:w-[196px] bg-white rounded-2xl border border-slate-200/90 hover:border-[#063D20]/35 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[5/4] w-full bg-white overflow-hidden ring-1 ring-inset ring-black/10">
                    {cat.image ? (
                      <img
                        src={getPolishedCategoryImage(cat.image)}
                        alt={cat.name}
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShieldCheck className="w-12 h-12 text-[#063D20]/40" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="bg-[#F1F5F3] group-hover:bg-[#E5EFE9] px-3 py-2.5 text-center border-t border-slate-200/70 transition-colors">
                    <h3 className="text-xs sm:text-sm font-bold text-[#063D20] truncate">
                      {cat.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div
              className="relative py-3"
              onMouseEnter={() => setCategoryMarqueePaused(true)}
              onMouseLeave={() => setCategoryMarqueePaused(false)}
              onTouchStart={() => setCategoryMarqueePaused(true)}
              onTouchEnd={() => setCategoryMarqueePaused(false)}
              onTouchCancel={() => setCategoryMarqueePaused(false)}
              onFocus={() => setCategoryMarqueePaused(true)}
              onBlur={() => setCategoryMarqueePaused(false)}
            >
              <div
                className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10"
                aria-hidden="true"
              />
              <div
                className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10"
                aria-hidden="true"
              />
              <div
                ref={categoriesRowRef}
                onMouseDown={handleCategoriesMouseDown}
                onScroll={handleCategoriesScroll}
                onClickCapture={(e) => {
                  if (categoriesSuppressClickRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    categoriesSuppressClickRef.current = false;
                  }
                }}
                className={`flex flex-nowrap items-stretch overflow-x-auto no-scrollbar select-none py-2 ${
                  isDraggingCategories ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {(() => {
                  const unitCopies = Math.max(1, Math.ceil(8 / Math.max(1, categories.length)));
                  const halfTrack = Array.from({ length: unitCopies }, () => categories).flat();
                  return [...halfTrack, ...halfTrack].map((cat, idx) => (
                    <div key={`${cat._id || cat.slug}-${idx}`} className="flex-shrink-0 pr-3 sm:pr-4">
                      <Link
                        to={`/catalogue/${cat.slug}`}
                        draggable={false}
                        className="category-3d-card group w-[148px] sm:w-[185px] lg:w-[196px] bg-white rounded-2xl border border-[#063D20]/15 hover:border-[#063D20] active:border-[#063D20] focus-visible:border-[#063D20] hover:ring-2 active:ring-2 focus-visible:ring-2 hover:ring-[#FFD500]/75 active:ring-[#FFD500]/75 focus-visible:ring-[#FFD500]/75 shadow-[0_10px_24px_rgba(6,61,32,0.14)] hover:shadow-[0_22px_40px_rgba(6,61,32,0.26)] active:shadow-[0_22px_40px_rgba(6,61,32,0.26)] overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[5/4] w-full bg-white overflow-hidden ring-1 ring-inset ring-black/10">
                          {cat.image ? (
                            <img
                              src={getPolishedCategoryImage(cat.image)}
                              alt={cat.name}
                              decoding="async"
                              draggable={false}
                              className="w-full h-full object-cover object-center"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#F4F9F6]">
                              <ShieldCheck className="w-12 h-12 text-[#063D20]/40" aria-hidden="true" />
                            </div>
                          )}
                          <span className="pointer-events-none absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#063D20] text-[#FFD500] text-[10px] font-bold opacity-0 group-hover:opacity-100 group-active:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 shadow-xs">
                            View →
                          </span>
                        </div>
                        <div className="bg-[#F1F5F3] group-hover:bg-[#063D20] group-active:bg-[#063D20] group-focus-visible:bg-[#063D20] px-3 py-2.5 text-center border-t border-slate-200/70 transition-colors duration-200">
                          <h3 className="text-xs sm:text-sm font-bold text-[#063D20] group-hover:text-[#FFD500] group-active:text-[#FFD500] group-focus-visible:text-[#FFD500] truncate transition-colors duration-200">
                            {cat.name}
                          </h3>
                        </div>
                      </Link>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 & 4. WHY CHOOSE TARK SAFETY + ABOUT TARK SAFETY (Side-by-Side 3D Spread) */}
      <section className="py-4 lg:py-6 bg-white overflow-x-clip">
        <div
          className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8"
          style={{ perspective: '1400px' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch">
            <WhyChooseSection />
            <AboutSection />
          </div>
        </div>
      </section>

      {/* 5. INDUSTRIES WE SERVE — Single horizontal scrollable row */}
      <section className="py-7 sm:py-10 lg:py-12 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
                {hc.industriesHeading}
              </h2>
              <div className="mt-1.5 h-1 w-14 rounded-full bg-[#FFD500]" />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => scrollRow(industriesRowRef, -1)}
                aria-label="Scroll industries left"
                className="w-8 h-8 rounded-full border border-[#063D20]/20 bg-white hover:bg-[#063D20] text-[#063D20] hover:text-white flex items-center justify-center shadow-2xs transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow(industriesRowRef, 1)}
                aria-label="Scroll industries right"
                className="w-8 h-8 rounded-full border border-[#063D20]/20 bg-white hover:bg-[#063D20] text-[#063D20] hover:text-white flex items-center justify-center shadow-2xs transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={industriesRowRef}
            className="flex flex-nowrap gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1"
          >
            {industryList.map((ind, idx) => (
              <div
                key={`${ind.name}-${idx}`}
                className="min-w-[148px] sm:min-w-[180px] lg:min-w-[192px] flex-shrink-0 snap-start"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndustry(ind)}
                  aria-label={`View ${ind.name} safety information`}
                  className="w-full text-left cursor-pointer group relative rounded-xl overflow-hidden shadow-2xs hover:shadow-md border border-[#063D20]/15 hover:border-[#FFD500] transition-all duration-200 bg-[#063D20] focus:outline-none focus:ring-2 focus:ring-[#FFD500]"
                >
                  <div className="h-28 sm:h-32 overflow-hidden relative">
                    {ind.image && (
                      <img
                        src={ind.image}
                        alt={`${ind.name} industry safety solutions`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="bg-[#063D20] px-3 py-2 text-center border-t border-[#FFD500]/40">
                    <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#FFD500] transition-colors truncate">
                      {ind.name}
                    </h3>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5B. PARTNER BRANDS (Admin Managed) */}
      <PartnerBrandsSection partners={partners} />

      {/* 6. OUR COMMITMENT — Sleek horizontal banner bar */}
      <section className="py-6 sm:py-7 lg:py-8 bg-[#063D20] text-white">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
            <div className="lg:pr-8 lg:border-r lg:border-white/20 flex-shrink-0">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {hc.commitmentHeading || 'Our Commitment'}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#FFD500] mt-0.5">
                {hc.commitmentEyebrow || 'Your Safety. Our Priority.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 flex-1">
              {(Array.isArray(hc.commitmentCards) && hc.commitmentCards.length > 0
                ? hc.commitmentCards
                : DEFAULT_HOME_CONTENT.commitmentCards
              ).map((item, idx) => {
                const fallbackIcons = ['CheckCircle2', 'ShieldCheck', 'Wrench', 'HeartHandshake'];
                const Icon = getIconComponent(
                  item.icon || fallbackIcons[idx % fallbackIcons.length],
                  CheckCircle2
                );
                return (
                  <div key={`${item.title}-${idx}`} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FFD500] text-[#063D20] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[13px] sm:text-sm font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-emerald-100/85 leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6B. FEATURED SAFETY PRODUCTS + EXPERT ASSISTANCE (Side-by-Side 3D Spread) */}
      <section className="py-7 sm:py-10 lg:py-12 bg-[#F7FAF8] border-y border-slate-200/70 overflow-x-clip">
        <div
          className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8"
          style={{ perspective: '1400px' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: -36, rotateY: 10, scale: 0.97 }
              }
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.7, ease: EASE_SMOOTH }}
              style={{ transformStyle: 'preserve-3d' }}
              className="lg:col-span-8 flex flex-col justify-between"
            >
              <FeaturedProductsSection
                featuredProducts={featuredProducts}
                settings={settings}
                embedded
              />
            </motion.div>

            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: 44, rotateY: -12, rotateX: 4, scale: 0.96 }
              }
              whileInView={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.72, delay: 0.1, ease: EASE_SMOOTH }}
              style={{ transformStyle: 'preserve-3d' }}
              className="lg:col-span-4 flex flex-col"
            >
              <div className="mb-5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
                  {hc.expertHeading || DEFAULT_HOME_CONTENT.expertHeading}
                </h2>
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: EASE_SMOOTH }}
                  className="mt-1.5 h-1 w-14 origin-left rounded-full bg-[#FFD500]"
                />
              </div>

              <motion.div
                whileHover={prefersReduced ? undefined : { y: -4 }}
                transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                className="flex-1 rounded-2xl bg-gradient-to-br from-[#F1F8F3] via-white to-[#E4F3E8] border border-[#063D20]/15 shadow-sm hover:shadow-[0_22px_45px_-16px_rgba(6,61,32,0.22)] transition-shadow duration-300 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3">
                    {(() => {
                      const ExpertIcon = getIconComponent(hc.expertIcon, Headphones);
                      return (
                        <div className="relative w-11 h-11 rounded-xl bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0 shadow-xs">
                          <ExpertIcon className="w-5 h-5" />
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#FFD500] text-[#063D20] flex items-center justify-center border-2 border-white">
                            <ShieldCheck className="w-3 h-3" />
                          </span>
                        </div>
                      );
                    })()}
                    <div>
                      <h3 className="text-base font-extrabold text-[#063D20] leading-snug">
                        {hc.expertHeading || DEFAULT_HOME_CONTENT.expertHeading}
                      </h3>
                      <p className="text-[13px] sm:text-xs text-slate-600 leading-relaxed mt-0.5">
                        {hc.expertDescription || DEFAULT_HOME_CONTENT.expertDescription}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {(Array.isArray(hc.expertHighlights) && hc.expertHighlights.length > 0
                      ? hc.expertHighlights
                      : DEFAULT_HOME_CONTENT.expertHighlights
                    ).map((item, idx) => {
                      const fallbackIcons = [
                        'PackageCheck',
                        'Building2',
                        'ShieldCheck',
                        'HeartHandshake',
                      ];
                      const Icon = getIconComponent(
                        item.icon || fallbackIcons[idx % fallbackIcons.length],
                        ShieldCheck
                      );
                      return (
                        <motion.div
                          key={`${item.title}-${idx}`}
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: false, amount: 0.2 }}
                          transition={{
                            duration: 0.42,
                            delay: prefersReduced ? 0 : 0.16 + idx * 0.07,
                            ease: EASE_SMOOTH,
                          }}
                          className="flex items-start gap-2.5 p-1.5 -mx-1.5 rounded-xl hover:bg-white/75 transition-colors"
                        >
                          <div className="w-6 h-6 rounded-lg bg-[#063D20]/10 text-[#063D20] flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[13px] sm:text-xs font-bold text-[#063D20] leading-snug">
                              {item.title}
                            </span>
                            <span className="block text-xs sm:text-[11px] text-slate-600 leading-relaxed">
                              {item.desc}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <Link
                  to={hc.expertButtonUrl || '/contact'}
                  className="group inline-flex items-center justify-center gap-2 w-full bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xs hover:shadow-md transition-all"
                >
                  <span>{hc.expertButtonText || DEFAULT_HOME_CONTENT.expertButtonText}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section ref={testimonialsRef} className="py-8 sm:py-12 lg:py-16 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={testimonialsEntered ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
            className="text-center mb-6 sm:mb-8"
          >
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#063D20] tracking-tight">
              {hc.testimonialsHeading}
            </h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={testimonialsEntered ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: EASE_SMOOTH }}
              className="mx-auto mt-2.5 h-1 w-16 origin-center rounded-full bg-[#FFD500]"
            />
          </motion.div>

          {currentTestimonial && (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.98 }}
              animate={testimonialsEntered ? { opacity: 1, y: 0, scale: 1 } : undefined}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_SMOOTH }}
              className="relative bg-[#E9F5E9] rounded-2xl sm:rounded-3xl px-4 sm:px-12 py-6 sm:py-8 border border-[#063D20]/10 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="hidden sm:flex w-10 h-10 rounded-full bg-[#063D20] hover:bg-[#0B5D32] text-white items-center justify-center shadow-md transition-colors flex-shrink-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>

                <div className="flex-1 min-w-0 overflow-hidden">
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={currentTestimonial._id || activeSlide}
                      custom={slideDirection}
                      initial={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideDirection > 0 ? 32 : -32 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideDirection > 0 ? -32 : 32 }
                      }
                      transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                      className="grid grid-cols-1 md:grid-cols-12 items-center gap-5 sm:gap-6 px-1 sm:px-2"
                    >
                      <div className="md:col-span-8 text-center md:text-left space-y-3">
                        <blockquote className="text-[15px] sm:text-lg font-medium italic text-[#063D20] leading-relaxed">
                          &ldquo;{currentTestimonial.quote}&rdquo;
                        </blockquote>
                        <div className="flex items-center justify-center md:justify-start gap-1">
                          {Array.from({ length: currentTestimonial.rating || 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-[#FFD500] text-[#FFD500]"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="md:col-span-4 md:border-l md:border-[#063D20]/15 md:pl-6 flex flex-col items-center text-center">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-[#063D20]/20 flex items-center justify-center text-[#063D20] mb-2 shadow-xs">
                          <UserCheck className="w-6 h-6 sm:w-7 sm:h-7" />
                        </div>
                        <div className="text-sm font-bold text-[#063D20]">
                          {currentTestimonial.authorName}
                        </div>
                        <div className="text-xs text-slate-600">{currentTestimonial.authorRole}</div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="hidden sm:flex w-10 h-10 rounded-full bg-[#063D20] hover:bg-[#0B5D32] text-white items-center justify-center shadow-md transition-colors flex-shrink-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>

              {testimonials.length > 1 && (
                <div className="flex items-center justify-center gap-3 mt-5 sm:mt-6">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="sm:hidden w-8 h-8 rounded-full bg-[#063D20] text-white flex items-center justify-center shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center justify-center gap-2">
                    {testimonials.map((t, idx) => (
                      <button
                        key={t._id || idx}
                        type="button"
                        onClick={() => {
                          setSlideDirection(idx >= activeSlide ? 1 : -1);
                          setActiveSlide(idx);
                        }}
                        aria-label={`View testimonial ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === activeSlide ? 'w-7 bg-[#063D20]' : 'w-2.5 bg-[#063D20]/25 hover:bg-[#063D20]/45'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="sm:hidden w-8 h-8 rounded-full bg-[#063D20] text-white flex items-center justify-center shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* 8. CONTACT CTA SECTION */}
      <section ref={ctaRef} className="py-8 sm:py-10 bg-gradient-to-r from-[#063D20] via-[#0B5D32] to-[#063D20] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={ctaEntered ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6 text-center lg:text-left"
          >
            <div className="flex flex-col sm:flex-row items-center lg:items-start gap-3.5 max-w-2xl">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#FFD500]/40 text-[#FFD500] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight leading-snug">
                  {hc.ctaHeading}
                </h2>
                <p className="text-emerald-100/90 text-[13px] sm:text-sm leading-relaxed">
                  {hc.ctaDescription}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 w-full lg:w-auto flex-shrink-0">
              <Link
                to="/contact"
                className="group inline-flex items-center justify-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-colors"
              >
                <span>{hc.ctaButtonText}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/45 font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Industry Detail Modal */}
      <IndustryDetailModal
        industry={selectedIndustry}
        onClose={() => setSelectedIndustry(null)}
        settings={settings}
      />
    </div>
  );
}
