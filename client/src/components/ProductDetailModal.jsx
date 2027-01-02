import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronRight, ShieldCheck, X, ZoomIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { WhatsAppIcon } from './SocialIcons';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function ProductDetailModal({ product, onClose }) {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const [fullImageOpen, setFullImageOpen] = useState(false);

  useEffect(() => {
    setFullImageOpen(false);
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (fullImageOpen) setFullImageOpen(false);
        else onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, fullImageOpen, onClose]);

  const modalContent = (
    <>
      <AnimatePresence>
        {product && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-white flex flex-col w-screen h-dvh overflow-hidden"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
              className="bg-white w-full h-full overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-[#063D20] px-4 py-3.5 sm:px-8 sm:py-5 border-b-4 border-[#FFD500]">
                <div className="max-w-6xl mx-auto flex items-start justify-between gap-3 sm:gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFD500] text-[#063D20]">
                      <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      {product.categoryName || product.categorySlug}
                    </span>
                    <h3 className="text-base sm:text-2xl font-extrabold text-white mt-1.5 sm:mt-2 leading-snug">
                      {product.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-full bg-white/15 hover:bg-[#FFD500] text-white hover:text-[#063D20] transition-colors flex-shrink-0"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 overflow-y-auto">
                <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-5 sm:space-y-7">
                {/* 2-Column Overview: Image + Description & Standards */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                    onClick={() => product.image && setFullImageOpen(true)}
                    role={product.image ? 'button' : undefined}
                    tabIndex={product.image ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (product.image && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setFullImageOpen(true);
                      }
                    }}
                    aria-label={product.image ? `View full image of ${product.name}` : undefined}
                    className={`group relative md:col-span-5 h-44 sm:h-52 md:h-60 bg-gradient-to-br from-[#F6FAF6] to-white rounded-xl sm:rounded-2xl border border-[#063D20]/12 ring-1 ring-[#063D20]/5 shadow-xs flex items-center justify-center p-2.5 sm:p-3.5 overflow-hidden ${
                      product.image ? 'cursor-zoom-in hover:border-[#FFD500]' : ''
                    }`}
                  >
                    {product.image && (
                      <>
                        <img
                          src={product.image}
                          alt={product.name}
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
                        {product.description || product.shortDescription}
                      </p>
                    </div>

                    {Array.isArray(product.standards) && product.standards.length > 0 && (
                      <div className="rounded-2xl bg-[#F4FAF4] border border-[#063D20]/12 p-3.5 sm:p-4">
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="w-1.5 h-4 rounded-full bg-[#179642]" aria-hidden="true" />
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                            Safety Certifications &amp; Standards
                          </h4>
                        </div>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {product.standards.map((s, idx) => (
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
                {Array.isArray(product.specs) && product.specs.length > 0 && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1, ease: EASE_SMOOTH }}
                    className="relative rounded-2xl border border-[#063D20]/15 bg-white shadow-sm overflow-hidden"
                  >
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.5, delay: 0.15, ease: EASE_SMOOTH }}
                      className="block h-1 w-full bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left"
                      aria-hidden="true"
                    />
                    <div className="px-4 sm:px-5 py-3 bg-[#F6FAF7] border-b border-[#063D20]/10 flex items-center gap-2">
                      <span className="w-1.5 h-4 rounded-full bg-[#FFD500]" aria-hidden="true" />
                      <h4 className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#063D20]">
                        Specifications
                      </h4>
                    </div>
                    <ul className="divide-y divide-[#063D20]/8">
                      {product.specs.map((spec, idx) => (
                        <motion.li
                          key={idx}
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.28,
                            delay: prefersReduced ? 0 : 0.12 + Math.min(idx, 14) * 0.03,
                            ease: EASE_SMOOTH,
                          }}
                          className="flex items-start gap-3 px-4 sm:px-5 py-2.5 sm:py-3 odd:bg-white even:bg-[#F9FCFA] hover:bg-[#F0F8F2] transition-colors text-[13px] sm:text-sm leading-relaxed"
                        >
                          <span
                            className="w-2 h-2 rounded-full bg-[#179642] ring-4 ring-[#179642]/12 mt-2 flex-shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            {spec.label && spec.value ? (
                              <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                                <span className="font-extrabold text-[#063D20] sm:min-w-[175px] flex-shrink-0">
                                  {spec.label}:
                                </span>
                                <span className="font-medium text-slate-700">{spec.value}</span>
                              </div>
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
              </div>

              {/* Sticky Action Footer */}
              <div className="px-4 sm:px-8 py-3.5 sm:py-4 bg-[#F8FBF8] border-t border-[#063D20]/10">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Hello TARK SAFETY! Please share more details about ${product.name}.`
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
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-sm py-3 px-5 rounded-xl shadow-xs transition-colors"
                >
                  <span>Request Product Sheet</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Size Product Image Lightbox */}
      <AnimatePresence>
        {fullImageOpen && product?.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFullImageOpen(false)}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 cursor-zoom-out"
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
                src={product.image}
                alt={product.name}
                className="max-w-[88vw] max-h-[78vh] w-auto h-auto object-contain rounded-xl"
              />
              <div className="mt-2.5 px-3 py-1 text-xs sm:text-sm font-extrabold text-[#063D20] text-center">
                {product.name}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
}
