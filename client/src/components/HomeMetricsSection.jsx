import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Factory,
  Flame,
  Globe,
  Hand,
  HardHat,
  Headphones,
  HeartHandshake,
  Layers,
  Lock,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_HOME_CONTENT } from '../config/siteConfig';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const ICON_MAP = {
  Layers,
  ShieldCheck,
  Factory,
  Building2,
  Award,
  BadgeCheck,
  CheckCircle2,
  HardHat,
  Eye,
  Hand,
  Headphones,
  Wind,
  Flame,
  Zap,
  Wrench,
  Truck,
  PackageCheck,
  HeartHandshake,
  Users,
  Star,
  Globe,
  Clock,
  Sparkles,
  Lock,
  Compass,
};

export default function HomeMetricsSection() {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const rowTranslateY = useTransform(scrollYProgress, [0, 0.5, 1], [16, 0, -12]);

  const configured = settings?.homeContent?.metrics;
  const metrics =
    Array.isArray(configured) && configured.length > 0
      ? configured
      : DEFAULT_HOME_CONTENT.metrics;

  if (!metrics || metrics.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative z-30 -mt-8 sm:-mt-12 md:-mt-14 pb-6 sm:pb-8 bg-transparent overflow-visible"
    >
      <motion.div
        style={prefersReduced ? undefined : { y: rowTranslateY, perspective: '1100px' }}
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {metrics.map((item, idx) => {
            const Icon =
              typeof item.icon === 'string'
                ? ICON_MAP[item.icon] || ShieldCheck
                : item.icon || ShieldCheck;
            const slideX = idx % 2 === 0 ? -18 : 18;
            return (
              <motion.div
                key={item.id || `${item.label}-${idx}`}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: slideX, y: 28, rotateX: 14, rotateY: idx < 2 ? 8 : -8, scale: 0.94 }
                }
                whileInView={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }
                }
                viewport={{ once: false, amount: 0.25 }}
                transition={{
                  duration: 0.6,
                  delay: prefersReduced ? 0 : idx * 0.09,
                  ease: EASE_SMOOTH,
                }}
              >
                <Link
                  to="/about"
                  className="group relative h-full rounded-2xl bg-white/95 backdrop-blur-md border border-[#063D20]/15 hover:border-[#FFD500] shadow-[0_14px_34px_rgba(6,61,32,0.12)] hover:shadow-[0_22px_45px_rgba(6,61,32,0.22)] p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4 transition-all duration-300 overflow-hidden md:hover:[transform:perspective(900px)_rotateX(5deg)_rotateY(-5deg)_translateY(-7px)_scale(1.02)] cursor-pointer"
                >
                  {/* Top gold-emerald accent bar */}
                  <span
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#FFD500] to-[#0B5D32] opacity-85 group-hover:opacity-100 transition-opacity duration-300"
                    aria-hidden="true"
                  />
                  {/* Subtle hover sheen */}
                  <span
                    className="pointer-events-none absolute inset-0 -translate-x-[130%] group-hover:translate-x-[130%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#FFD500]/15 to-transparent skew-x-[-20deg]"
                    aria-hidden="true"
                  />

                  {/* Icon badge with animated gold ring */}
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#E9F5E9] to-[#d5ecd5] group-hover:from-[#063D20] group-hover:to-[#0B5D32] text-[#063D20] group-hover:text-[#FFD500] flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 shadow-xs">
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
                        rx="12"
                        fill="none"
                        stroke="#FFD500"
                        strokeWidth="2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={prefersReduced ? undefined : { pathLength: 1, opacity: 0.85 }}
                        viewport={{ once: false, amount: 0.25 }}
                        transition={{ duration: 0.85, delay: idx * 0.1, ease: EASE_SMOOTH }}
                      />
                    </svg>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <div className="text-[13px] sm:text-base font-extrabold text-[#063D20] leading-snug truncate">
                        {item.label}
                      </div>
                      <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#0B5D32]/50 group-hover:text-[#063D20] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
                    </div>
                    {item.sub && (
                      <div className="mt-0.5 text-[11px] sm:text-xs text-slate-600 line-clamp-2 leading-snug">
                        {item.sub}
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
