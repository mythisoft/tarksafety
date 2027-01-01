import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Mail, PhoneCall, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';
import BrandLogoLockup from './BrandLogoLockup';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function Footer() {
  const { settings } = useApp();
  const prefersReduced = useReducedMotion();
  const footerRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);
  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);

  const quickLinks = [...(Array.isArray(settings.navLinks) ? settings.navLinks : [])]
    .filter((item) => item.isActive !== false && item.showInFooter !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const footerContent = settings.footerContent || {};
  const developedByText =
    footerContent.developedByText !== undefined
      ? footerContent.developedByText
      : 'Developed by Mythisoft Innovation Pvt Ltd';
  const developedByUrl =
    footerContent.developedByUrl !== undefined
      ? footerContent.developedByUrl
      : 'https://mythisoft.com';

  useEffect(() => {
    const target = footerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const colAnim = (idx) => ({
    initial: prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 },
    animate: hasEntered ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.55, delay: prefersReduced ? 0 : idx * 0.08, ease: EASE_SMOOTH },
  });

  return (
    <footer
      ref={footerRef}
      className="bg-gradient-to-b from-[#063D20] via-[#042D17] to-[#021C0E] text-white relative overflow-hidden"
    >
      {/* Luxury Gold Top Accent Line */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={hasEntered ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.75, ease: EASE_SMOOTH }}
        className="h-[2.5px] w-full origin-left bg-gradient-to-r from-[#063D20] via-[#FFD500] to-[#063D20]"
      />

      {/* Subtle Ambient Radial Glows */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#179642]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-0 w-96 h-72 rounded-full bg-[#FFD500]/6 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Column 1 - Brand & Direct Contact */}
          <motion.div {...colAnim(0)} className="lg:col-span-4 space-y-4">
            <BrandLogoLockup brandSettings={settings?.brandSettings} variant="footer" />
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-sm">
              {footerContent.description}
            </p>

            {(settings.companyPhone || settings.companyEmail) && (
              <div className="pt-1 flex flex-col gap-1.5 text-xs text-emerald-100/85">
                {settings.companyPhone && (
                  <a
                    href={`tel:${settings.companyPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 hover:text-[#FFD500] transition-colors w-fit"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#FFD500]" />
                    <span>{settings.companyPhone}</span>
                  </a>
                )}
                {settings.companyEmail && (
                  <a
                    href={`mailto:${settings.companyEmail}`}
                    className="inline-flex items-center gap-2 hover:text-[#FFD500] transition-colors w-fit"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#FFD500]" />
                    <span>{settings.companyEmail}</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Column 2 - Quick Links */}
          <motion.div {...colAnim(1)} className="lg:col-span-2 space-y-4">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFD500]">
                Quick Links
              </h3>
              <div className="mt-2 h-0.5 w-8 rounded-full bg-[#FFD500]/70" />
            </div>
            <ul className="space-y-2.5 text-sm text-emerald-100/85">
              {quickLinks.map((item) => {
                const isExternal = /^https?:\/\//i.test(item.path);
                return (
                  <li key={item.id || item.path}>
                    {isExternal ? (
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 hover:text-[#FFD500] transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-[#FFD500]/80 transition-transform duration-200 group-hover:translate-x-1" />
                        <span>{item.label}</span>
                      </a>
                    ) : (
                      <Link
                        to={item.path}
                        className="group inline-flex items-center gap-1.5 hover:text-[#FFD500] transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-[#FFD500]/80 transition-transform duration-200 group-hover:translate-x-1" />
                        <span>{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* Column 3 - Our Commitment */}
          <motion.div {...colAnim(2)} className="lg:col-span-3 space-y-4">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFD500]">
                {footerContent.commitmentTitle}
              </h3>
              <div className="mt-2 h-0.5 w-8 rounded-full bg-[#FFD500]/70" />
            </div>
            <ul className="space-y-2.5 text-sm text-emerald-100/85">
              {(footerContent.commitmentItems || []).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FFD500]/15 text-[#FFD500] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 4 - Social Media Spotlight Card */}
          <motion.div {...colAnim(3)} className="lg:col-span-3">
            <div className="rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.03] border border-[#FFD500]/25 p-5 sm:p-6 backdrop-blur-sm space-y-4 shadow-xl">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFD500] mb-1">
                  Connect With Us
                </h3>
                <p className="text-xs text-emerald-100/75 mb-4">
                  Follow us or chat directly for quick PPE support.
                </p>
                <div className="flex items-center gap-3.5">
                  <motion.a
                    whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    href={settings.instagramUrl || 'https://instagram.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TARK SAFETY on Instagram"
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E1306C]/25 to-[#833AB4]/25 border border-white/25 hover:bg-[#FFD500] hover:from-[#FFD500] hover:to-[#FFD500] hover:border-[#FFD500] text-white hover:text-[#063D20] flex items-center justify-center transition-all duration-200 shadow-md"
                  >
                    <InstagramIcon className="w-5 h-5" />
                  </motion.a>
                  <motion.a
                    whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    href={settings.facebookUrl || 'https://facebook.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TARK SAFETY on Facebook"
                    className="w-12 h-12 rounded-2xl bg-[#1877F2]/25 border border-white/25 hover:bg-[#FFD500] hover:border-[#FFD500] text-white hover:text-[#063D20] flex items-center justify-center transition-all duration-200 shadow-md"
                  >
                    <FacebookIcon className="w-5 h-5" />
                  </motion.a>
                  <motion.a
                    whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat with TARK SAFETY on WhatsApp"
                    className="w-12 h-12 rounded-2xl bg-[#25D366] border border-[#25D366] hover:bg-[#FFD500] hover:border-[#FFD500] text-white hover:text-[#063D20] flex items-center justify-center transition-all duration-200 shadow-lg"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                  </motion.a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Luxury Bottom Bar */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.25, ease: EASE_SMOOTH }}
          className="mt-10 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-emerald-100/75 text-center sm:text-left"
        >
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <p>{footerContent.copyrightText}</p>
            <Link
              to="/admin-login"
              className="text-[11px] text-emerald-100/45 hover:text-emerald-100/80 transition-colors"
            >
              Admin Login
            </Link>
          </div>
          {developedByText && (
            <p className="text-xs sm:text-sm text-emerald-100/85">
              {developedByUrl ? (
                <a
                  href={
                    /^https?:\/\//i.test(developedByUrl)
                      ? developedByUrl
                      : `https://${developedByUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 hover:border-[#FFD500]/50 hover:text-[#FFD500] transition-all"
                >
                  {developedByText}
                </a>
              ) : (
                <span>{developedByText}</span>
              )}
            </p>
          )}
          <p className="font-semibold italic text-[#FFD500] tracking-wide">
            {footerContent.tagline}
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
