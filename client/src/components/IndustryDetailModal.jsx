import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { WhatsAppIcon } from './SocialIcons';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function IndustryDetailModal({ industry, onClose, settings = {} }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!industry) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [industry, onClose]);

  if (typeof document === 'undefined') return null;

  const tagline = industry?.tagline || industry?.tag || 'Industrial Workplace Safety';
  const recommendedGear = Array.isArray(industry?.recommendedGear)
    ? industry.recommendedGear.filter(Boolean)
    : [];
  const keyRisks = Array.isArray(industry?.keyRisks)
    ? industry.keyRisks.filter(Boolean)
    : [];

  return createPortal(
    <AnimatePresence>
      {industry && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${industry.name} safety information`}
        >
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: 20, rotateX: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 12 }
            }
            transition={{ duration: 0.3, ease: EASE_SMOOTH }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#063D20]/15 shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close industry details"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-[#FFD500] text-[#063D20] shadow-md flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Hero Image Header */}
            <div className="relative h-52 sm:h-60 bg-[#063D20] overflow-hidden">
              {industry.image && (
                <img
                  src={industry.image}
                  alt={`${industry.name} safety solutions`}
                  className="w-full h-full object-cover"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#063D20] via-[#063D20]/45 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-6 right-6 text-white space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD500] text-[#063D20] text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{tagline}</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {industry.name}
                </h2>
              </div>
            </div>

            {/* Body Content */}
            <div className="p-6 sm:p-7 space-y-6">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32] mb-2">
                  Industry Safety Overview
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {industry.description?.trim()
                    ? industry.description
                    : `TARK SAFETY supplies dependable personal protective equipment and workplace protection gear tailored for ${industry.name} teams.`}
                </p>
              </div>

              {keyRisks.length > 0 && (
                <div className="rounded-2xl bg-[#F0F8F0]/75 border border-[#063D20]/10 p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#063D20] mb-2.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-[#0B5D32]" />
                    <span>Key Workplace Focus Areas</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {keyRisks.map((risk) => (
                      <span
                        key={risk}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white text-[#063D20] border border-[#063D20]/15 shadow-2xs"
                      >
                        {risk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {recommendedGear.length > 0 && (
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#063D20] mb-2.5">
                    Recommended Safety Equipment
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {recommendedGear.map((gear) => (
                      <div
                        key={gear}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F0F8F0] border border-[#063D20]/10 text-xs sm:text-sm font-bold text-[#063D20]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#0B5D32] flex-shrink-0" />
                        <span>{gear}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-3">
                <Link
                  to="/catalogue"
                  onClick={onClose}
                  className="group flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm py-3 px-5 rounded-xl shadow transition-colors"
                >
                  <span>Browse Safety Catalogue</span>
                  <ArrowRight className="w-4 h-4 text-[#FFD500] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Hello TARK SAFETY! We need safety equipment recommendations for the ${industry.name} industry.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fb858] text-white font-bold text-sm py-3 px-5 rounded-xl shadow transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
