import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_BRAND_SETTINGS, DEFAULT_HOME_CONTENT } from '../config/siteConfig';
import { getIconComponent } from '../config/iconRegistry';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function WhyChooseSection() {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24, mass: 0.6 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
      setIsFinePointer(mq.matches);
      const onChange = (e) => setIsFinePointer(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
  }, []);

  const handleMouseMove = (e) => {
    if (!isFinePointer || prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const hc = { ...DEFAULT_HOME_CONTENT, ...(settings?.homeContent || {}) };
  const brand = { ...DEFAULT_BRAND_SETTINGS, ...(settings?.brandSettings || {}) };

  const features =
    Array.isArray(hc.whyCards) && hc.whyCards.length > 0
      ? hc.whyCards
      : DEFAULT_HOME_CONTENT.whyCards;

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, x: -48, rotateY: 14, rotateX: 4, scale: 0.96 }
      }
      whileInView={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.72, ease: EASE_SMOOTH }}
      style={{ transformStyle: 'preserve-3d' }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          isFinePointer && !prefersReduced
            ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
            : undefined
        }
        className="h-full rounded-2xl border border-[#063D20]/12 bg-gradient-to-br from-white via-[#F7FBF8] to-[#E3F3E7] shadow-sm hover:shadow-[0_22px_45px_-16px_rgba(6,61,32,0.22)] transition-shadow duration-300 p-4 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6 overflow-hidden relative"
      >
        {/* Subtle decorative corner glow */}
        <div
          className="pointer-events-none -right-12 -bottom-12 w-48 h-48 rounded-full bg-[#179642]/10 blur-2xl absolute"
          aria-hidden="true"
        />

        {/* Left Content */}
        <div className="flex-1 space-y-4 z-10 w-full">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
              {hc.whyHeading || DEFAULT_HOME_CONTENT.whyHeading}
            </h2>
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_SMOOTH }}
              className="mt-1.5 h-1 w-12 origin-left rounded-full bg-[#FFD500]"
            />
          </div>

          <div className="space-y-2.5">
            {features.map((item, idx) => {
              const fallbackIcons = ['ShieldCheck', 'HeartHandshake', 'Zap', 'Award'];
              const Icon = getIconComponent(item.icon || fallbackIcons[idx % fallbackIcons.length]);
              return (
                <motion.div
                  key={`${item.title}-${idx}`}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReduced ? 0 : 0.12 + idx * 0.08,
                    ease: EASE_SMOOTH,
                  }}
                  className="flex items-start gap-3 p-2 -mx-2 rounded-xl hover:bg-white/75 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#063D20] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-snug">{item.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="pt-1">
            <Link
              to="/about"
              className="group inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xs hover:shadow-md transition-all"
            >
              <span>{hc.whyButtonText || DEFAULT_HOME_CONTENT.whyButtonText}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Right Clean Brand Showcase (No Shield) */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.16, ease: EASE_SMOOTH }}
          className="relative z-10 flex items-center justify-center flex-shrink-0 w-44 sm:w-48 lg:w-52 py-2"
        >
          <div className="group relative flex flex-col items-center justify-center text-center">
            <div className="relative p-2.5 rounded-full bg-white/70 ring-1 ring-[#063D20]/10 shadow-sm">
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#179642]/20 via-[#FFD500]/25 to-emerald-400/15 blur-xl group-hover:blur-2xl transition-all duration-300"
                aria-hidden="true"
              />
              <div
                style={{ backgroundColor: brand.logoBgColor || '#042915' }}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 border-2 border-[#FFD500] shadow-[0_12px_28px_rgba(6,61,32,0.22)] overflow-hidden transition-transform duration-300 group-hover:scale-105 bg-[#042915]"
              >
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.brandName || 'TARK SAFETY'}
                    className={`w-full h-full rounded-full ${
                      brand.logoFit === 'cover' ? 'object-cover' : 'object-contain'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full rounded-full flex items-center justify-center text-[#FFD500] font-black text-2xl">
                    TS
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#063D20]/15 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0B5D32]" />
              <span className="text-[11px] font-extrabold tracking-wide text-[#063D20]">
                {hc.whyBadgeText || DEFAULT_HOME_CONTENT.whyBadgeText}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
