import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Download, Maximize2, Minimize2, Share2, X, ZoomIn } from 'lucide-react';
import {
  DEFAULT_BRAND_SETTINGS,
  getBrandTextStyle,
  getTaglineTextStyle,
} from '../config/siteConfig';

export default function BrandLogoLockup({
  brandSettings,
  variant = 'navbar',
  lightText = false,
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [fullView, setFullView] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const prefersReduced = useReducedMotion();

  const brand = { ...DEFAULT_BRAND_SETTINGS, ...(brandSettings || {}) };
  const brandTextStyle = getBrandTextStyle(brand);
  const taglineTextStyle = getTaglineTextStyle(brand);
  const isFooter = variant === 'footer';
  const useLight = isFooter || lightText;
  const logoSrc = brand.logoUrl || '';

  useEffect(() => {
    if (!previewOpen) {
      setFullView(false);
      setShareStatus('');
      return undefined;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (fullView) setFullView(false);
        else setPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen, fullView]);

  const handleDownload = async () => {
    const safeName = (brand.brandName || 'tark-safety')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    try {
      const response = await fetch(logoSrc);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      const ext = blob.type.includes('png')
        ? 'png'
        : blob.type.includes('webp')
          ? 'webp'
          : blob.type.includes('svg')
            ? 'svg'
            : 'jpg';
      a.download = `${safeName}-logo.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement('a');
      a.href = logoSrc;
      a.download = `${safeName}-logo.jpg`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    const shareData = {
      title: brand.brandName || 'TARK SAFETY',
      text: brand.brandTagline
        ? `${brand.brandName} — ${brand.brandTagline}`
        : brand.brandName || 'TARK SAFETY',
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareStatus('Shared');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          logoSrc.startsWith('http') ? logoSrc : `${shareUrl}${logoSrc}`
        );
        setShareStatus('Copied!');
      }
    } catch {
      // User cancelled share dialog
    } finally {
      setTimeout(() => setShareStatus(''), 2200);
    }
  };

  return (
    <>
      <div className="inline-flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        {/* Clickable Logo Image -> Opens Full Logo Overview Modal */}
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          title={`View ${brand.brandName} logo`}
          aria-label={`View ${brand.brandName} logo`}
          style={{
            backgroundColor: brand.logoBgColor || (isFooter ? '#042915' : '#063D20'),
            padding: `${Number(brand.logoPadding ?? 3)}px`,
          }}
          className={`group relative w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 ${
            useLight ? 'border-[#FFD500] shadow-md' : 'border-[#063D20] shadow-sm'
          } flex-shrink-0 transition-transform duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFD500]`}
        >
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`${brand.brandName} Logo`}
              className={`w-full h-full rounded-full ${
                brand.logoFit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : (
            <span className="w-full h-full rounded-full flex items-center justify-center text-[#FFD500] font-black text-xs sm:text-sm">
              TS
            </span>
          )}
          <span
            className="pointer-events-none absolute inset-0 rounded-full bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-white"
            aria-hidden="true"
          >
            <ZoomIn className="w-4 h-4" />
          </span>
        </button>

        {/* Clickable Logo Name & Tagline -> Navigates to Homepage */}
        <Link
          to="/"
          aria-label={`${brand.brandName} Home`}
          className="flex flex-col leading-none group min-w-0"
        >
          <span
            style={brandTextStyle}
            className={`transition-colors duration-200 truncate max-w-[185px] sm:max-w-none ${
              useLight
                ? 'text-white group-hover:text-[#FFD500] [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]'
                : 'text-[#063D20] group-hover:text-[#0B5D32]'
            }`}
          >
            {brand.brandName}
          </span>
          {brand.brandTagline && (
            <span
              style={taglineTextStyle}
              className={`uppercase mt-1 ${
                useLight ? 'text-[#FFD500] [text-shadow:0_1px_4px_rgba(0,0,0,0.45)]' : 'text-[#063D20]'
              }`}
            >
              {brand.brandTagline}
            </span>
          )}
        </Link>
      </div>

      {/* Logo Overview Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => (fullView ? setFullView(false) : setPreviewOpen(false))}
                className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label={`${brand.brandName} Logo Overview`}
              >
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#063D20]/15 shadow-2xl text-center transition-all duration-300 ${
                    fullView ? 'w-full max-w-2xl' : 'w-full max-w-sm'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    aria-label="Close logo preview"
                    className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-[#FFD500] text-[#063D20] flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="p-5 sm:p-8 bg-gradient-to-b from-[#F0F8F0] to-white flex flex-col items-center">
                    <div
                      style={{
                        backgroundColor: brand.logoBgColor || '#063D20',
                        padding: `${
                          fullView ? 12 : Math.max(8, Number(brand.logoPadding ?? 3) * 2)
                        }px`,
                      }}
                      className={`overflow-hidden border-4 border-[#FFD500] shadow-xl flex items-center justify-center transition-all duration-300 ${
                        fullView ? 'w-60 h-60 sm:w-96 sm:h-96 rounded-3xl' : 'w-40 h-40 sm:w-48 sm:h-48 rounded-full'
                      }`}
                    >
                      {logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={brand.brandName}
                          className={`w-full h-full ${
                            fullView
                              ? 'object-contain rounded-2xl'
                              : `${brand.logoFit === 'cover' ? 'object-cover' : 'object-contain'} rounded-full`
                          }`}
                        />
                      ) : (
                        <span className="text-[#FFD500] font-black text-3xl">TS</span>
                      )}
                    </div>

                    <h3 style={brandTextStyle} className="mt-5 text-[#063D20]">
                      {brand.brandName}
                    </h3>
                    {brand.brandTagline && (
                      <p style={taglineTextStyle} className="mt-1.5 text-[#0B5D32] uppercase">
                        {brand.brandTagline}
                      </p>
                    )}

                    {/* Action Buttons: Full View, Share, Download */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 w-full">
                      <button
                        type="button"
                        onClick={() => setFullView((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F0F8F0] hover:bg-[#FFD500] text-[#063D20] border border-[#063D20]/15 text-xs font-bold transition-colors"
                      >
                        {fullView ? (
                          <>
                            <Minimize2 className="w-3.5 h-3.5" />
                            <span>Standard View</span>
                          </>
                        ) : (
                          <>
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Full View</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F0F8F0] hover:bg-[#FFD500] text-[#063D20] border border-[#063D20]/15 text-xs font-bold transition-colors"
                      >
                        {shareStatus ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#0B5D32]" />
                            <span>{shareStatus}</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#FFD500]" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
