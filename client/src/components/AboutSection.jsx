import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { DEFAULT_HOME_CONTENT } from '../config/siteConfig';
import { getIconComponent } from '../config/iconRegistry';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function AboutSection() {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [aboutFallbackImg, setAboutFallbackImg] = useState('');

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

  useEffect(() => {
    if (hc.aboutImage) return;
    let ignore = false;
    apiRequest('/about')
      .then((data) => {
        if (!ignore && data) {
          setAboutFallbackImg(data.heroImage || data.storyImage || '');
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [hc.aboutImage]);

  const resolvedAboutImage = hc.aboutImage || aboutFallbackImg;
  const headingText = (hc.aboutHeading || DEFAULT_HOME_CONTENT.aboutHeading).trim();
  const summaryText = hc.aboutParagraph1 || DEFAULT_HOME_CONTENT.aboutParagraph1;
  const highlights =
    Array.isArray(hc.aboutHighlights) && hc.aboutHighlights.length > 0
      ? hc.aboutHighlights
      : DEFAULT_HOME_CONTENT.aboutHighlights;

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, x: 48, rotateY: -14, rotateX: 4, scale: 0.96 }
      }
      whileInView={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.72, delay: 0.08, ease: EASE_SMOOTH }}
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
        className="group h-full rounded-2xl border border-[#063D20]/12 bg-white shadow-sm hover:shadow-[0_22px_45px_-16px_rgba(6,61,32,0.22)] transition-shadow duration-300 overflow-hidden grid grid-cols-1 sm:grid-cols-12"
      >
        {/* Left Content */}
        <div className="sm:col-span-6 p-4 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div>
              {(hc.aboutEyebrow || DEFAULT_HOME_CONTENT.aboutEyebrow) && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E9F5E9] text-[#0B5D32] text-[10px] font-extrabold uppercase tracking-wider mb-2">
                  <Award className="w-3 h-3" />
                  <span>{hc.aboutEyebrow || DEFAULT_HOME_CONTENT.aboutEyebrow}</span>
                </div>
              )}
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
                {headingText}
              </h2>
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.2, ease: EASE_SMOOTH }}
                className="mt-1.5 h-1 w-12 origin-left rounded-full bg-[#FFD500]"
              />
            </div>

            <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed line-clamp-5 sm:line-clamp-4">
              {summaryText}
            </p>

            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {highlights.map((item, idx) => {
                  const Icon = getIconComponent(item.icon, CheckCircle2);
                  return (
                    <motion.span
                      key={`${item.label}-${idx}`}
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.2 }}
                      transition={{
                        duration: 0.4,
                        delay: prefersReduced ? 0 : 0.22 + idx * 0.08,
                        ease: EASE_SMOOTH,
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F9F5] border border-[#063D20]/10 text-[11px] font-bold text-[#063D20]"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#179642]" />
                      <span>{item.label}</span>
                    </motion.span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-1">
            <Link
              to="/about"
              className="group/btn inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xs hover:shadow-md transition-all"
            >
              <span>{hc.aboutButtonText || DEFAULT_HOME_CONTENT.aboutButtonText}</span>
              <ArrowRight className="w-4 h-4 text-[#FFD500] transition-transform duration-200 group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Right Image Showcase — Clean, Unobstructed & Properly Proportioned */}
        <div className="sm:col-span-6 p-3 sm:p-4 sm:pl-0 flex flex-col justify-center">
          <div className="relative w-full h-56 sm:h-full min-h-[230px] rounded-xl overflow-hidden bg-[#F4F8F5] border border-[#063D20]/10 shadow-2xs">
            {resolvedAboutImage && (
              <img
                src={resolvedAboutImage}
                alt={headingText}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </div>
          {(hc.aboutImageBadge || DEFAULT_HOME_CONTENT.aboutImageBadge) && (
            <div className="mt-2.5 flex items-center justify-center gap-2 px-2">
              <span className="w-2 h-2 rounded-full bg-[#179642] flex-shrink-0" />
              <span className="text-[11px] font-extrabold text-[#063D20] truncate">
                {hc.aboutImageBadge || DEFAULT_HOME_CONTENT.aboutImageBadge}
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
