import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { DEFAULT_HOME_CONTENT } from '../config/siteConfig';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function PartnerLogoCard({ partner }) {
  const logoSrc = partner.logo?.url || partner.logoUrl || '';
  const inner = (
    <div className="group h-12 sm:h-16 w-28 sm:w-36 bg-white rounded-xl border border-slate-200/80 hover:border-[#FFD500] shadow-2xs hover:shadow-lg transition-all duration-200 hover:-translate-y-1 px-3 sm:px-3.5 py-2 flex items-center justify-center">
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={partner.name}
          decoding="async"
          className="max-h-9 sm:max-h-10 max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
        />
      ) : (
        <span className="text-xs sm:text-sm font-extrabold text-[#063D20] tracking-tight truncate">
          {partner.name}
        </span>
      )}
    </div>
  );

  return partner.websiteUrl ? (
    <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={partner.name}>
      {inner}
    </a>
  ) : (
    inner
  );
}

export default function PartnerBrandsSection({ partners = [] }) {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const hc = { ...DEFAULT_HOME_CONTENT, ...(settings?.homeContent || {}) };
  const hasPartners = Array.isArray(partners) && partners.length > 0;

  const unitCopies = hasPartners ? Math.max(1, Math.ceil(8 / partners.length)) : 1;
  const halfTrack = hasPartners
    ? Array.from({ length: unitCopies }, () => partners).flat()
    : [];

  return (
    <section className="py-5 sm:py-7 lg:py-8 bg-white border-t border-slate-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8" style={{ perspective: '1100px' }}>
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
          transition={{ duration: 0.55, ease: EASE_SMOOTH }}
          className="mb-4"
        >
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
            {hc.partnersHeading || 'Our Trusted Partners'}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_SMOOTH }}
            className="mt-1.5 h-1 w-14 origin-left rounded-full bg-[#FFD500]"
          />
        </motion.div>

        {!hasPartners ? (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 28, rotateX: 10, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ type: 'spring', stiffness: 125, damping: 18 }}
            className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-center text-sm text-slate-600"
          >
            No active partner brands added yet. Add partner logos in{' '}
            <span className="font-bold text-[#063D20]">Admin Dashboard → Partner Brands</span> to
            display them here.
          </motion.div>
        ) : prefersReduced ? (
          <div className="flex flex-wrap items-center gap-3">
            {partners.map((partner) => (
              <PartnerLogoCard key={partner._id || partner.name} partner={partner} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 36, rotateX: 12, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ type: 'spring', stiffness: 125, damping: 18 }}
            className="marquee-3d-stage relative overflow-hidden py-3"
          >
            <div
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10"
              aria-hidden="true"
            />
            <div
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10"
              aria-hidden="true"
            />
            <div className="tark-marquee-track">
              {[...halfTrack, ...halfTrack].map((partner, idx) => (
                <div key={`${partner._id || partner.name}-${idx}`} className="flex-shrink-0 pr-3">
                  <PartnerLogoCard partner={partner} />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
