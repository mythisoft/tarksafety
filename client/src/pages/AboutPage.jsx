import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Gem,
  HardHat,
  Leaf,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { ICON_MAP } from '../config/iconRegistry';
import { WhatsAppIcon } from '../components/SocialIcons';
import PageBannerSlider from '../components/PageBannerSlider';
import IndustryDetailModal from '../components/IndustryDetailModal';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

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

export default function AboutPage() {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const [about, setAbout] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const storyRef = useRef(null);
  const ctaRef = useRef(null);

  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const storyParallaxY = useTransform(storyScroll, [0, 1], [-12, 12]);

  const { scrollYProgress: ctaScroll } = useScroll({
    target: ctaRef,
    offset: ['start end', 'end start'],
  });
  const ctaParallaxY = useTransform(ctaScroll, [0, 1], [-18, 18]);

  const loadAbout = () => {
    setLoading(true);
    setError('');
    apiRequest('/about')
      .then((data) => {
        if (data) setAbout((prev) => ({ ...prev, ...data }));
      })
      .catch((err) => {
        setError(err.message || 'Unable to load latest About Us content.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    document.title = 'About TARK SAFETY | Industrial Safety & Workplace Protection';
    loadAbout();
  }, []);

  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);
  const verifiedCerts = Array.isArray(about.certifications) ? about.certifications : [];
  const industries = Array.isArray(about.industries) ? about.industries : [];
  const whyCards = Array.isArray(about.whyChooseCards) ? about.whyChooseCards : [];

  return (
    <div className="bg-white">
      {/* 1. ABOUT HERO BANNER — Dynamic from /api/banners?page=about */}
      <PageBannerSlider
        page="about"
        variant="compact"
        showFloatingIcons
        fallbackBanner={{
          heading: 'About',
          highlightedHeading: 'TARK SAFETY',
          subtitle: about.heroSubtitle,
          desktopImage: { url: about.heroImage || '' },
          buttonEnabled: true,
          buttonText: 'Browse Catalogue',
          buttonUrl: '/catalogue',
          buttonStyle: 'yellow',
        }}
      />

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-amber-800">
            <span>{error} Showing standard company profile.</span>
            <button
              type="button"
              onClick={loadAbout}
              className="font-bold underline hover:text-amber-950"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
        </div>
      ) : (
        <>
          {/* 2. OUR STORY + MISSION / VISION / VALUES */}
          <section ref={storyRef} className="py-8 sm:py-12 lg:py-16 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8" style={{ perspective: '1100px' }}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                {/* Left PPE Photo with Mask Reveal + 3D Zoom + Parallax */}
                <div className="lg:col-span-4 relative">
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -12, y: 12 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.6, ease: EASE_SMOOTH }}
                    className="hidden sm:block absolute -inset-2 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[#FFD500]/75 pointer-events-none"
                    aria-hidden="true"
                  />
                  <motion.div
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.94, rotateY: -5, clipPath: 'inset(0 100% 0 0 round 16px)' }
                    }
                    whileInView={{ opacity: 1, scale: 1, rotateY: 0, clipPath: 'inset(0 0% 0 0 round 16px)' }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.8, ease: EASE_SMOOTH }}
                    className="group relative rounded-2xl overflow-hidden shadow-lg border border-[#063D20]/15 bg-[#063D20]"
                  >
                    {about.storyImage && (
                      <motion.img
                        initial={prefersReduced ? { opacity: 0 } : { scale: 1.1 }}
                        whileInView={{ scale: 1.03 }}
                        viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                        style={prefersReduced ? undefined : { y: storyParallaxY }}
                        transition={{ duration: 0.9, ease: EASE_SMOOTH }}
                        src={about.storyImage}
                        alt="TARK SAFETY personal protective equipment"
                        className="w-full h-56 sm:h-72 object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#063D20]/30 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                  </motion.div>
                </div>

                {/* Middle Our Story with Staggered Paragraph Reveal */}
                <div className="lg:col-span-4 space-y-4">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.6, ease: EASE_SMOOTH }}
                    className="w-12 h-1 origin-left bg-[#FFD500] rounded-full"
                  />
                  <motion.h2
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                    className="text-xl sm:text-3xl font-extrabold text-[#063D20] tracking-tight"
                  >
                    {about.storyTitle || 'Our Story'}
                  </motion.h2>
                  <motion.p
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.55, delay: 0.16, ease: EASE_SMOOTH }}
                    className="text-[13px] sm:text-sm text-slate-600 leading-relaxed"
                  >
                    {about.storyParagraph1}
                  </motion.p>
                  {about.storyParagraph2 && (
                    <motion.p
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                      transition={{ duration: 0.55, delay: 0.24, ease: EASE_SMOOTH }}
                      className="text-[13px] sm:text-sm text-slate-600 leading-relaxed"
                    >
                      {about.storyParagraph2}
                    </motion.p>
                  )}
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{ duration: 0.55, delay: 0.32, ease: EASE_SMOOTH }}
                    className="pt-1"
                  >
                    <Link
                      to="/catalogue"
                      className="group inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-sm hover:shadow-md transition-all"
                    >
                      <span>Know More</span>
                      <ArrowRight className="w-4 h-4 text-[#FFD500] transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                </div>

                {/* Right Mission, Vision, Values Cards */}
                <div className="lg:col-span-4 space-y-3.5">
                  {[
                    {
                      icon: Target,
                      title: about.missionTitle || 'Our Mission',
                      body: (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                          {about.mission}
                        </p>
                      ),
                    },
                    {
                      icon: Eye,
                      title: about.visionTitle || 'Our Vision',
                      body: (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                          {about.vision}
                        </p>
                      ),
                    },
                    {
                      icon: Gem,
                      title: about.valuesTitle || 'Our Values',
                      body: (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {(about.values || []).map((val) => (
                            <span
                              key={val}
                              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#063D20] border border-[#063D20]/15"
                            >
                              <CheckCircle2 className="w-3 h-3 text-[#0B5D32]" />
                              {val}
                            </span>
                          ))}
                        </div>
                      ),
                    },
                  ].map((card, idx) => {
                    const Icon = card.icon;
                    return (
                      <motion.div
                        key={card.title}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: 24, rotateX: 14, rotateY: 6, scale: 0.96 }
                        }
                        whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                        viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                        transition={{
                          duration: 0.58,
                          delay: prefersReduced ? 0 : 0.12 + idx * 0.1,
                          ease: EASE_SMOOTH,
                        }}
                      >
                        <div className="group relative overflow-hidden rounded-2xl bg-[#F0F8F0]/65 border border-[#063D20]/12 hover:border-[#FFD500] hover:bg-white hover:shadow-xl p-3.5 sm:p-4 flex items-start gap-3 sm:gap-3.5 transition-all duration-300 md:hover:[transform:perspective(850px)_rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]">
                          <motion.span
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                            transition={{ duration: 0.5, delay: 0.15 + idx * 0.08, ease: EASE_SMOOTH }}
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left"
                            aria-hidden="true"
                          />
                          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#E9F5E9] border-2 border-[#063D20]/20 group-hover:bg-[#FFD500] group-hover:border-[#FFD500] text-[#063D20] flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6">
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[15px] sm:text-base font-extrabold text-[#063D20]">{card.title}</h3>
                            {card.body}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 3. WHY CHOOSE TARK SAFETY? */}
          {(about.whyChooseTitle || about.whyChooseDescription || whyCards.length > 0) && (
            <section className="py-4 bg-white overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ perspective: '1100px' }}>
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                  transition={{ duration: 0.6, ease: EASE_SMOOTH }}
                  className="bg-[#E9F5E9] rounded-2xl sm:rounded-3xl p-5 sm:p-9 lg:p-10 border border-[#063D20]/10 shadow-xs"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                    <motion.div
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                      transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                      className="lg:col-span-4 space-y-3"
                    >
                      {about.whyChooseTitle && (
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#063D20] leading-tight">
                          {about.whyChooseTitle}
                        </h2>
                      )}
                      {about.whyChooseDescription && (
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {about.whyChooseDescription}
                        </p>
                      )}
                      {about.whyChooseButtonText && (
                        <div className="pt-1">
                          <Link
                            to={about.whyChooseButtonLink || '/catalogue'}
                            className="group inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-bold text-xs sm:text-sm px-5 py-2 rounded-full shadow-xs hover:shadow-md transition-all"
                          >
                            <span>{about.whyChooseButtonText}</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      )}
                    </motion.div>

                    <div className="lg:col-span-8 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {whyCards.map((item, idx) => {
                        const Icon = ICON_MAP[item.icon] || ShieldCheck;
                        return (
                          <motion.div
                            key={`${item.title}-${idx}`}
                            initial={
                              prefersReduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 26, rotateX: 14, rotateY: -6, scale: 0.94 }
                            }
                            whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                            transition={{
                              duration: 0.58,
                              delay: prefersReduced ? 0 : 0.12 + idx * 0.09,
                              ease: EASE_SMOOTH,
                            }}
                          >
                            <div className="group h-full rounded-2xl bg-white/75 hover:bg-white border border-[#063D20]/10 hover:border-[#FFD500] hover:shadow-xl px-3.5 py-4 text-center flex flex-col items-center transition-all duration-300 md:hover:[transform:perspective(800px)_rotateX(5deg)_rotateY(-5deg)_translateY(-6px)_scale(1.03)]">
                              <div className="relative w-12 h-12 rounded-2xl bg-[#F0F8F0] text-[#063D20] flex items-center justify-center mb-2.5 border border-[#063D20]/15 group-hover:bg-[#FFD500]/25 transition-colors duration-300">
                                <svg
                                  viewBox="0 0 48 48"
                                  className="absolute inset-0 w-full h-full pointer-events-none"
                                  aria-hidden="true"
                                >
                                  <motion.rect
                                    x="2"
                                    y="2"
                                    width="44"
                                    height="44"
                                    rx="14"
                                    fill="none"
                                    stroke="#FFD500"
                                    strokeWidth="2"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    whileInView={{ pathLength: 1, opacity: 0.9 }}
                                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                                    transition={{
                                      duration: 0.9,
                                      delay: prefersReduced ? 0 : 0.2 + idx * 0.1,
                                      ease: EASE_SMOOTH,
                                    }}
                                  />
                                </svg>
                                <Icon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
                              </div>
                              <h3 className="text-sm font-extrabold text-[#063D20] leading-snug whitespace-pre-line">
                                {item.title}
                              </h3>
                              <p className="text-[11px] text-slate-600 mt-1 leading-snug">{item.sub}</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            </section>
          )}

          {/* 4. OUR INDUSTRIES */}
          <section className="py-12 lg:py-14 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="flex items-center justify-center gap-4 mb-8"
              >
                <div className="hidden sm:block h-px flex-1 max-w-28 bg-[#063D20]/20" />
                <h2 className="text-xl sm:text-3xl font-extrabold text-[#063D20] text-center">
                  {about.industriesTitle || 'Our Industries'}
                </h2>
                <div className="hidden sm:block h-px flex-1 max-w-28 bg-[#063D20]/20" />
              </motion.div>

              <div style={{ perspective: '1100px' }} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                {industries.map((ind, idx) => (
                  <motion.div
                    key={`${ind.name}-${idx}`}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 26, rotateX: 14, scale: 0.94 }
                    }
                    whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                    transition={{
                      duration: 0.55,
                      delay: prefersReduced ? 0 : 0.08 + idx * 0.06,
                      ease: EASE_SMOOTH,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndustry(ind)}
                      aria-label={`View ${ind.name} safety information`}
                      className="w-full text-left cursor-pointer group rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl border border-[#063D20]/15 hover:border-[#FFD500]/80 transition-all duration-300 bg-[#063D20] md:hover:[transform:perspective(850px)_rotateX(5deg)_rotateY(-5deg)_translateY(-8px)_scale(1.03)] focus:outline-none focus:ring-2 focus:ring-[#FFD500]"
                    >
                      <div className="h-28 sm:h-32 overflow-hidden relative">
                        {ind.image && (
                          <img
                            src={ind.image}
                            alt={ind.name}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        )}
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#063D20]/75 via-[#063D20]/20 to-transparent opacity-45 group-hover:opacity-95 transition-opacity duration-300"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="bg-[#063D20] px-3 py-2.5 text-center border-t-2 border-[#FFD500]/40 group-hover:border-[#FFD500] transition-colors">
                        <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#FFD500] transition-colors truncate">
                          {ind.name}
                        </h3>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. QUALITY & SAFETY STANDARDS (Only verified certifications managed by Admin) */}
          <section
            className="py-10 lg:py-12 bg-[#F0F8F0]/60 border-t border-[#063D20]/8 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="flex items-center justify-center gap-4 mb-6"
              >
                <div className="hidden sm:block h-px flex-1 max-w-28 bg-[#063D20]/20" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] text-center">
                  {about.standardsTitle || 'Quality & Safety Standards'}
                </h2>
                <div className="hidden sm:block h-px flex-1 max-w-28 bg-[#063D20]/20" />
              </motion.div>

              {verifiedCerts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {verifiedCerts.map((cert, idx) => (
                    <motion.div
                      key={cert._id || idx}
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                      whileHover={prefersReduced ? undefined : { y: -4 }}
                      transition={{
                        duration: 0.5,
                        delay: prefersReduced ? 0 : 0.08 + idx * 0.07,
                        ease: EASE_SMOOTH,
                      }}
                      className="group bg-white rounded-2xl p-5 border border-[#063D20]/10 hover:border-[#FFD500] shadow-2xs hover:shadow-md flex items-start gap-4 transition-all duration-300"
                    >
                      {cert.logoUrl ? (
                        <img
                          src={cert.logoUrl}
                          alt={cert.name}
                          loading="lazy"
                          className="w-14 h-14 object-contain rounded-xl bg-[#F0F8F0] p-1.5 flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#E9F5E9] text-[#063D20] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                          <Award className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-extrabold text-[#063D20]">{cert.name}</h3>
                        {cert.description && (
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {cert.description}
                          </p>
                        )}
                        {cert.reference && (
                          <span className="inline-block mt-2 text-[11px] font-bold text-[#0B5D32] bg-[#E9F5E9] px-2.5 py-0.5 rounded-full">
                            {cert.reference}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
                  transition={{ duration: 0.55, delay: 0.1, ease: EASE_SMOOTH }}
                  className="text-center max-w-xl mx-auto bg-white rounded-2xl p-6 border border-[#063D20]/10 shadow-xs"
                >
                  <ShieldCheck className="w-9 h-9 text-[#063D20] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#063D20]">
                    {about.standardsEmptyTitle}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {about.standardsEmptyDescription}
                  </p>
                </motion.div>
              )}
            </div>
          </section>
        </>
      )}

      {/* 6. FINAL CTA */}
      {(about.ctaTitle || about.ctaSubtitle) && (
      <section
        ref={ctaRef}
        className="py-10 bg-gradient-to-r from-[#063D20] via-[#0B5D32] to-[#063D20] text-white relative overflow-hidden border-t-4 border-[#FFD500]"
      >
        <motion.div
          style={prefersReduced ? undefined : { y: ctaParallaxY }}
          animate={
            prefersReduced
              ? undefined
              : { x: ['-6%', '6%', '-6%'], opacity: [0.16, 0.28, 0.16] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-20 left-1/4 w-[420px] h-[220px] rounded-full bg-[#FFD500]/20 blur-3xl"
          aria-hidden="true"
        />

        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <motion.div
              whileHover={prefersReduced ? undefined : { rotate: -6, scale: 1.06 }}
              className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/10 border border-[#FFD500]/40 text-[#FFD500] items-center justify-center flex-shrink-0"
            >
              <HardHat className="w-8 h-8" />
            </motion.div>
            <div>
              {about.ctaTitle && (
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {about.ctaTitle}
                </h2>
              )}
              {about.ctaSubtitle && (
                <p className="text-xs sm:text-sm text-emerald-100/85 mt-0.5">
                  {about.ctaSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 flex-shrink-0">
            {about.ctaPrimaryText && (
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              >
                <Link
                  to={about.ctaPrimaryLink || '/contact'}
                  className="group inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-sm px-6 py-2.5 rounded-full shadow transition-colors"
                >
                  <span>{about.ctaPrimaryText}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            )}
            {about.ctaSecondaryText && (
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              >
                <Link
                  to={about.ctaSecondaryLink || '/catalogue'}
                  className="group inline-flex items-center gap-2 bg-white/12 hover:bg-white/22 text-white font-bold text-sm px-6 py-2.5 rounded-full border border-white/30 shadow transition-colors"
                >
                  <span>{about.ctaSecondaryText}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
            )}
            <motion.a
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#138A36] hover:bg-[#25D366] text-white font-bold text-sm px-6 py-2.5 rounded-full border border-white/25 shadow transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </motion.a>
          </div>
        </motion.div>
      </section>
      )}
      {/* Industry Detail Modal */}
      <IndustryDetailModal
        industry={selectedIndustry}
        onClose={() => setSelectedIndustry(null)}
        settings={settings}
      />
    </div>
  );
}
