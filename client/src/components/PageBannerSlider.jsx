import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useApp } from '../context/AppContext';

export const getSlideVariants = (style, reduced) => {
  if (reduced) {
    return {
      enter: { opacity: 0 },
      center: { opacity: 1, transition: { duration: 0.35 } },
      exit: { opacity: 0, transition: { duration: 0.25 } },
    };
  }

  switch (style) {
    case 'zoom':
      return {
        enter: {
          transformPerspective: 1200,
          opacity: 0,
          scale: 1.18,
          rotateX: 6,
          z: -120,
        },
        center: {
          transformPerspective: 1200,
          opacity: 1,
          scale: 1,
          rotateX: 0,
          z: 0,
          transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
        },
        exit: {
          transformPerspective: 1200,
          opacity: 0,
          scale: 0.86,
          rotateX: -6,
          z: -160,
          transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        },
      };
    case 'parallax':
      return {
        enter: (dir) => ({
          transformPerspective: 1200,
          opacity: 0.15,
          x: dir > 0 ? '85%' : '-85%',
          rotateY: dir > 0 ? -16 : 16,
          scale: 1.16,
          z: -100,
        }),
        center: {
          transformPerspective: 1200,
          opacity: 1,
          x: '0%',
          rotateY: 0,
          scale: 1,
          z: 0,
          transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          transformPerspective: 1200,
          opacity: 0,
          x: dir > 0 ? '-24%' : '24%',
          rotateY: dir > 0 ? 10 : -10,
          scale: 0.88,
          z: -180,
          transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
        }),
      };
    case 'layered':
      return {
        enter: (dir) => ({
          transformPerspective: 1200,
          opacity: 0,
          x: dir > 0 ? '45%' : '-45%',
          rotateY: dir > 0 ? -24 : 24,
          scale: 0.92,
          z: -100,
        }),
        center: {
          transformPerspective: 1200,
          opacity: 1,
          x: '0%',
          rotateY: 0,
          scale: 1,
          z: 0,
          transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          transformPerspective: 1200,
          opacity: 0,
          x: dir > 0 ? '-25%' : '25%',
          rotateY: dir > 0 ? 18 : -18,
          scale: 0.88,
          z: -150,
          transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        }),
      };
    case 'cuboid':
      return {
        enter: (dir) => ({
          transformPerspective: 1100,
          opacity: 0.15,
          rotateY: dir > 0 ? 88 : -88,
          rotateX: 4,
          x: dir > 0 ? '48%' : '-48%',
          z: -240,
          scale: 0.9,
        }),
        center: {
          transformPerspective: 1100,
          opacity: 1,
          rotateY: 0,
          rotateX: 0,
          x: '0%',
          z: 0,
          scale: 1,
          transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          transformPerspective: 1100,
          opacity: 0.1,
          rotateY: dir > 0 ? -88 : 88,
          rotateX: -4,
          x: dir > 0 ? '-48%' : '48%',
          z: -240,
          scale: 0.9,
          transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
        }),
      };
    case 'cuboid-parallax':
    case 'cuboid-parallax-mouse':
      return {
        enter: (dir) => ({
          transformPerspective: 1150,
          opacity: 0.1,
          rotateY: dir > 0 ? 80 : -80,
          x: dir > 0 ? '52%' : '-52%',
          z: -220,
          scale: 1.12,
        }),
        center: {
          transformPerspective: 1150,
          opacity: 1,
          rotateY: 0,
          x: '0%',
          z: 0,
          scale: 1,
          transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          transformPerspective: 1150,
          opacity: 0.1,
          rotateY: dir > 0 ? -80 : 80,
          x: dir > 0 ? '-40%' : '40%',
          z: -260,
          scale: 0.86,
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
        }),
      };
    case 'cube':
    default:
      return {
        enter: (dir) => ({
          transformPerspective: 1200,
          opacity: 0.25,
          rotateY: dir > 0 ? 65 : -65,
          x: dir > 0 ? '58%' : '-58%',
          z: -160,
        }),
        center: {
          transformPerspective: 1200,
          opacity: 1,
          rotateY: 0,
          x: '0%',
          z: 0,
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          transformPerspective: 1200,
          opacity: 0.2,
          rotateY: dir > 0 ? -65 : 65,
          x: dir > 0 ? '-58%' : '58%',
          z: -160,
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
        }),
      };
  }
};

export default function PageBannerSlider({
  page = 'home',
  variant = 'compact',
  fallbackBanner,
  showSecondaryContact = false,
  showFloatingIcons = false,
  overrideHeading = '',
  overrideSubtitle = '',
}) {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22, mass: 0.6 });
  const mouseBgX = useTransform(smoothX, [-1, 1], [24, -24]);
  const mouseBgY = useTransform(smoothY, [-1, 1], [16, -16]);
  const mouseRotateY = useTransform(smoothX, [-1, 1], [-10, 10]);
  const mouseRotateX = useTransform(smoothY, [-1, 1], [7, -7]);

  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, banners.length]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    apiRequest(`/banners?page=${page}`)
      .then((data) => {
        if (!ignore && Array.isArray(data)) {
          setBanners(data);
          setActiveIndex(0);
        }
      })
      .catch(() => {
        if (!ignore) setBanners([]);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page]);

  const effectiveBanners = banners;
  const current = effectiveBanners[activeIndex % Math.max(effectiveBanners.length, 1)];

  useEffect(() => {
    if (typeof window === 'undefined' || effectiveBanners.length <= 1) return;
    effectiveBanners.forEach((b) => {
      const desktopUrl = b?.desktopImage?.url;
      const mobileUrl = b?.mobileImage?.url;
      if (desktopUrl) {
        const img = new window.Image();
        img.src = desktopUrl;
      }
      if (mobileUrl && mobileUrl !== desktopUrl) {
        const imgM = new window.Image();
        imgM.src = mobileUrl;
      }
    });
  }, [effectiveBanners]);
  const activeSeconds = Math.min(
    60,
    Math.max(1, Number(current?.slideDurationSeconds) || Number(settings?.bannerIntervalSeconds) || 5)
  );

  useEffect(() => {
    if (effectiveBanners.length <= 1 || paused || !isVisible) return;
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % effectiveBanners.length);
    }, activeSeconds * 1000);
    return () => clearInterval(timer);
  }, [effectiveBanners.length, paused, isVisible, activeSeconds]);

  if (loading) {
    return (
      <section
        className={`relative overflow-hidden bg-[#063D20] ${
          variant === 'hero'
            ? 'min-h-[380px] sm:min-h-[440px] lg:min-h-[475px]'
            : 'min-h-[300px] sm:min-h-[310px]'
        }`}
        aria-busy="true"
      />
    );
  }

  if (!current) return null;

  const isHero = variant === 'hero';
  const transitionStyle = settings?.bannerTransition || 'cube';
  const slideVariants = getSlideVariants(transitionStyle, prefersReduced);

  const align = current.textAlignment || 'left';
  const alignClasses =
    align === 'center'
      ? 'mx-auto text-center items-center'
      : align === 'right'
        ? 'ml-auto text-left items-start'
        : 'text-left items-start';

  const overlayAlpha =
    Math.min(95, Math.max(0, Number(current.overlayOpacity ?? 25))) / 100;

  const ctaButtonClass =
    current.buttonStyle === 'green'
      ? 'bg-[#063D20] hover:bg-[#0B5D32] text-white border border-[#FFD500]/40'
      : current.buttonStyle === 'outline'
        ? 'bg-white/10 hover:bg-white/25 text-white border border-white/60'
        : 'bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20]';

  const headingText = overrideHeading || current.heading || current.title || 'TARK SAFETY';
  const highlightedText = overrideHeading
    ? ''
    : current.highlightedHeading || current.highlightTitle || '';
  const subtitleText = overrideSubtitle || current.subtitle || '';

  // Detect if Admin/auto-contrast set a dark font color (e.g. #063D20 on low-opacity bright images)
  const hex = (current.textColor || '#FFFFFF').replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16) || 255;
  const g = parseInt(hex.slice(2, 4), 16) || 255;
  const b = parseInt(hex.slice(4, 6), 16) || 255;
  const isDarkText = 0.299 * r + 0.587 * g + 0.114 * b < 135;

  const isInteractive3D = !prefersReduced && transitionStyle === 'cuboid-parallax-mouse';

  const updatePointerCoords = (clientX, clientY) => {
    if (!isInteractive3D || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'touch') setPaused(true);
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handleMouseMove = (e) => {
    setPaused(true);
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handleTouchStart = (e) => {
    setPaused(true);
    const touch = e.touches?.[0];
    if (touch) updatePointerCoords(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e) => {
    setPaused(true);
    const touch = e.touches?.[0];
    if (touch) updatePointerCoords(touch.clientX, touch.clientY);
  };

  const handlePointerReset = () => {
    setPaused(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onPointerEnter={() => setPaused(true)}
      onMouseMove={handleMouseMove}
      onPointerMove={handlePointerMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handlePointerReset}
      onTouchCancel={handlePointerReset}
      onPointerLeave={handlePointerReset}
      onMouseLeave={handlePointerReset}
      className={`relative overflow-hidden bg-[#063D20] text-white isolate flex flex-col md:flex-row md:items-center ${
        isHero
          ? 'md:min-h-[500px] lg:min-h-[550px]'
          : 'md:min-h-[380px] lg:min-h-[430px] xl:min-h-[470px] border-b-2 border-[#FFD500]/45'
      }`}
    >
      {/* MOBILE: Complete uncropped banner image */}
      {(current.mobileImage?.url || current.desktopImage?.url) && (
        <div className="md:hidden relative w-full overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.img
              key={`${current._id || activeIndex}-mobile-img`}
              src={current.mobileImage?.url || current.desktopImage?.url}
              alt={`${headingText} ${highlightedText}`}
              loading="eager"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.35 }}
              className="w-full h-auto block select-none"
            />
          </AnimatePresence>
        </div>
      )}

      {/* DESKTOP BACKGROUND SLIDER */}
      <div
        className="hidden md:block absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            key={current._id || activeIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 will-change-transform"
          >
            <motion.div
              style={
                isInteractive3D
                  ? {
                      x: mouseBgX,
                      y: mouseBgY,
                      rotateX: mouseRotateX,
                      rotateY: mouseRotateY,
                      transformPerspective: 1100,
                      scale: 1.1,
                    }
                  : !prefersReduced &&
                      (transitionStyle === 'parallax' || transitionStyle === 'cuboid-parallax')
                    ? { y: scrollBgY, scale: 1.08 }
                    : undefined
              }
              className="absolute inset-0 will-change-transform"
            >
              {current.mobileImage?.url && (
                <img
                  src={current.mobileImage.url}
                  alt={`${headingText} ${highlightedText}`}
                  loading="eager"
                  style={{ objectPosition: current.mobilePosition || 'center center' }}
                  className="md:hidden w-full h-full object-cover object-center select-none"
                />
              )}
              {current.desktopImage?.url && (
                <img
                  src={current.desktopImage.url}
                  alt={`${headingText} ${highlightedText}`}
                  loading="eager"
                  style={{
                    objectPosition:
                      current.desktopPosition || (align === 'right' ? 'center left' : 'center center'),
                  }}
                  className={`${
                    current.mobileImage?.url ? 'hidden md:block' : 'block'
                  } w-full h-full object-cover select-none`}
                />
              )}
            </motion.div>

            {overlayAlpha > 0 && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isDarkText
                    ? align === 'center'
                      ? `linear-gradient(to right, rgba(255, 255, 255, ${overlayAlpha * 0.15}) 0%, rgba(255, 255, 255, ${overlayAlpha}) 35%, rgba(255, 255, 255, ${overlayAlpha}) 65%, rgba(255, 255, 255, ${overlayAlpha * 0.15}) 100%)`
                      : `linear-gradient(to ${align === 'right' ? 'left' : 'right'}, rgba(255, 255, 255, ${overlayAlpha}) 0%, rgba(255, 255, 255, ${overlayAlpha * 0.65}) 32%, rgba(255, 255, 255, 0) 58%)`
                    : align === 'center'
                      ? `linear-gradient(to right, rgba(6, 61, 32, ${overlayAlpha * 0.1}) 0%, rgba(6, 61, 32, ${overlayAlpha * 0.9}) 32%, rgba(6, 61, 32, ${overlayAlpha * 0.9}) 68%, rgba(6, 61, 32, ${overlayAlpha * 0.1}) 100%)`
                      : `linear-gradient(to ${align === 'right' ? 'left' : 'right'}, rgba(6, 61, 32, ${overlayAlpha}) 0%, rgba(6, 61, 32, ${overlayAlpha * 0.65}) 32%, rgba(6, 61, 32, 0) 58%)`,
                }}
                aria-hidden="true"
              />
            )}
            <div
              className={`absolute inset-0 pointer-events-none ${
                !isHero && isDarkText
                  ? 'bg-gradient-to-r from-white/90 via-white/65 to-white/15'
                  : 'bg-gradient-to-r from-[#042915]/85 via-[#042915]/55 to-[#042915]/15'
              }`}
              aria-hidden="true"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-8 ${
          isHero
            ? 'pt-4 pb-10 sm:pt-5 sm:pb-12 md:pt-28 md:pb-20 lg:pt-30 lg:pb-24'
            : 'pt-4 pb-8 sm:pt-5 sm:pb-9 md:pt-24 md:pb-10'
        } relative z-20 w-full`}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`${current._id || activeIndex}-text`}
            custom={direction}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: direction > 0 ? 36 : -36,
                  }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: direction > 0 ? -28 : 28,
                    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`max-w-full md:max-w-xl flex flex-col space-y-1.5 sm:space-y-2.5 md:space-y-3 ${alignClasses}`}
          >
            {isHero && (
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="h-0.5 sm:h-1 w-7 sm:w-12 origin-left rounded-full bg-[#FFD500]"
                aria-hidden="true"
              />
            )}

            <motion.h1
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ color: isHero ? '#FFFFFF' : current.textColor || '#FFFFFF' }}
              className={`${
                isHero
                  ? 'text-[22px] sm:text-3xl md:text-4xl lg:text-[46px]'
                  : 'text-[20px] sm:text-2xl md:text-3xl lg:text-4xl'
              } font-extrabold tracking-tight leading-[1.15] [text-shadow:0_2px_12px_rgba(0,0,0,0.85)]`}
            >
              <span className={isHero ? 'block' : 'inline'}>{headingText} </span>
              {highlightedText && (
                <motion.span
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className={`${
                    !isHero && isDarkText
                      ? 'text-[#0B5D32] underline decoration-[#FFD500] decoration-4 underline-offset-4'
                      : 'text-[#FFD500]'
                  } ${isHero ? 'block' : 'inline'}`}
                >
                  {highlightedText}
                </motion.span>
              )}
            </motion.h1>

            {subtitleText && (
              <motion.p
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.38, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className={`text-[13px] sm:text-base md:text-xl font-bold tracking-tight leading-snug ${
                  !isHero && isDarkText
                    ? 'text-[#063D20]'
                    : 'text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]'
                }`}
              >
                {subtitleText}
              </motion.p>
            )}

            {current.description && (
              <motion.p
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className={`text-[12px] sm:text-sm md:text-[15px] max-w-md leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none ${
                  !isHero && isDarkText
                    ? 'text-slate-900 font-semibold'
                    : 'text-white/95 [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]'
                }`}
              >
                {current.description}
              </motion.p>
            )}

            {(current.buttonEnabled !== false && current.buttonText) || showSecondaryContact ? (
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-1.5 sm:gap-3 pt-1"
              >
                {current.buttonEnabled !== false &&
                  current.buttonText &&
                  (/^https?:\/\//i.test(current.buttonUrl || '') ? (
                    <a
                      href={current.buttonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group inline-flex items-center gap-1 sm:gap-2 font-extrabold text-[10px] sm:text-sm px-3 py-1 sm:px-6 sm:py-2.5 rounded-full shadow-lg transition-all hover:-translate-y-0.5 ${ctaButtonClass}`}
                    >
                      <span>{current.buttonText}</span>
                      <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </a>
                  ) : (
                    <Link
                      to={current.buttonUrl || '/catalogue'}
                      className={`group inline-flex items-center gap-1 sm:gap-2 font-extrabold text-[10px] sm:text-sm px-3 py-1 sm:px-6 sm:py-2.5 rounded-full shadow-lg transition-all hover:-translate-y-0.5 ${ctaButtonClass}`}
                    >
                      <span>{current.buttonText}</span>
                      <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  ))}

                {showSecondaryContact && (
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1 sm:gap-2 bg-[#063D20]/65 hover:bg-[#063D20]/85 text-white border border-white/50 font-semibold text-[10px] sm:text-sm px-2.5 py-1 sm:px-5 sm:py-2.5 rounded-full transition-all"
                  >
                    <span>Contact Us</span>
                  </Link>
                )}
              </motion.div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {effectiveBanners.length > 1 && settings?.bannerShowArrows !== false && (
        <>
          <button
            type="button"
            onClick={() => {
              setDirection(-1);
              setActiveIndex(
                (prev) => (prev - 1 + effectiveBanners.length) % effectiveBanners.length
              );
            }}
            aria-label="Previous banner"
            className="flex absolute left-2 sm:left-4 top-14 sm:top-20 md:top-1/2 md:-translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-[#063D20] text-white items-center justify-center border border-white/25 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDirection(1);
              setActiveIndex((prev) => (prev + 1) % effectiveBanners.length);
            }}
            aria-label="Next banner"
            className="flex absolute right-2 sm:right-4 top-14 sm:top-20 md:top-1/2 md:-translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-[#063D20] text-white items-center justify-center border border-white/25 transition-colors"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </>
      )}

      {effectiveBanners.length > 1 && settings?.bannerShowDots !== false && (
        <div
          className={`flex absolute left-1/2 -translate-x-1/2 z-30 items-center gap-2 ${
            isHero ? 'bottom-10 sm:bottom-14 md:bottom-16' : 'bottom-3 sm:bottom-4'
          }`}
        >
          {effectiveBanners.map((b, idx) => (
            <button
              key={b._id || idx}
              type="button"
              onClick={() => {
                setDirection(idx >= activeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              aria-label={`Go to banner ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                idx === activeIndex ? 'w-8 bg-[#FFD500]' : 'w-2.5 bg-white/50 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
