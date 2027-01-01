import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { WhatsAppIcon } from './SocialIcons';
import BrandLogoLockup from './BrandLogoLockup';

export default function Navbar() {
  const { categories, settings } = useApp();
  const prefersReduced = useReducedMotion();
  const navItems = [...(Array.isArray(settings.navLinks) ? settings.navLinks : [])]
    .filter((item) => item.isActive !== false && item.showInNavbar !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const hasBanner =
    ['/', '/about', '/contact'].includes(location.pathname) ||
    location.pathname.startsWith('/catalogue');

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);

  const navLinkClass = ({ isActive }) =>
    `relative px-4 xl:px-5 py-1.5 rounded-full text-xs xl:text-sm font-bold tracking-wide transition-all duration-200 ${
      hasBanner
        ? isActive
          ? 'bg-[#FFD500] text-[#063D20] shadow-[0_4px_14px_rgba(255,213,0,0.35)]'
          : 'text-white/90 hover:text-white hover:bg-white/15'
        : isActive
          ? 'bg-gradient-to-r from-[#063D20] to-[#0B5D32] text-[#FFD500] shadow-[0_4px_14px_rgba(6,61,32,0.28)] ring-1 ring-[#FFD500]/40'
          : 'text-[#063D20]/85 hover:text-[#063D20] hover:bg-white/95 hover:shadow-2xs'
    }`;

  return (
    <header
      className={`${
        hasBanner ? 'sticky top-0 md:fixed md:top-0 inset-x-0' : 'sticky top-0'
      } z-50 transition-all duration-300 ${
        hasBanner
          ? scrolled
            ? 'bg-[#063D20]/95 md:bg-[#063D20]/90 backdrop-blur-xl border-b border-[#FFD500]/25 shadow-[0_10px_35px_rgba(0,0,0,0.22)]'
            : 'bg-[#063D20] md:bg-gradient-to-b md:from-black/55 md:via-black/25 md:to-transparent border-b border-[#FFD500]/25 md:border-white/10'
          : scrolled
            ? 'bg-white/92 backdrop-blur-xl border-b border-[#063D20]/15 shadow-[0_10px_35px_rgba(6,61,32,0.10)]'
            : 'bg-white/96 backdrop-blur-lg border-b border-[#063D20]/10 shadow-[0_4px_20px_rgba(6,61,32,0.05)]'
      }`}
    >
      {/* Subtle Luxury Gold Accent Line */}
      <div
        className="h-[2.5px] w-full bg-gradient-to-r from-[#063D20] via-[#FFD500] to-[#063D20]"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[74px] gap-3">
          {/* Left Brand */}
          <BrandLogoLockup
            brandSettings={settings?.brandSettings}
            variant="navbar"
            lightText={hasBanner}
          />

          {/* Center Luxury Pill Navigation Dock (Desktop) */}
          <nav
            className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full transition-all ${
              hasBanner
                ? 'bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.18)]'
                : 'bg-[#F3F7F4]/90 border border-[#063D20]/10 shadow-inner'
            }`}
            aria-label="Main Navigation"
          >
            {navItems.map((item) => {
              const isExternal = /^https?:\/\//i.test(item.path);
              if (item.isDropdown) {
                const isCatActive = location.pathname.startsWith(item.path);
                return (
                  <div
                    key={item.id || item.path}
                    className="relative"
                    ref={dropdownRef}
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      className={`relative flex items-center gap-1.5 px-4 xl:px-5 py-1.5 rounded-full text-xs xl:text-sm font-bold tracking-wide transition-all duration-200 ${
                        hasBanner
                          ? isCatActive
                            ? 'bg-[#FFD500] text-[#063D20] shadow-[0_4px_14px_rgba(255,213,0,0.35)]'
                            : 'text-white/90 hover:text-white hover:bg-white/15'
                          : isCatActive
                            ? 'bg-gradient-to-r from-[#063D20] to-[#0B5D32] text-[#FFD500] shadow-[0_4px_14px_rgba(6,61,32,0.28)] ring-1 ring-[#FFD500]/40'
                            : 'text-[#063D20]/85 hover:text-[#063D20] hover:bg-white/95 hover:shadow-2xs'
                      }`}
                      aria-expanded={dropdownOpen}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          dropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-0 top-full pt-2.5 w-76 z-50"
                        >
                          <div className="bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_22px_50px_rgba(6,61,32,0.18)] border border-[#063D20]/12 overflow-hidden">
                            <Link
                              to={item.path}
                              className="flex items-center justify-between px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FFD500] bg-gradient-to-r from-[#063D20] to-[#0B5D32] hover:brightness-110 transition-all"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                All Safety Categories
                              </span>
                              <span>→</span>
                            </Link>
                            <div className="py-1.5 max-h-80 overflow-y-auto divide-y divide-slate-100/80">
                              {categories.map((cat) => (
                                <Link
                                  key={cat._id || cat.slug}
                                  to={`/catalogue/${cat.slug}`}
                                  className="group flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-[#F3F8F4] hover:text-[#063D20] transition-colors"
                                >
                                  <span className="inline-flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFD500] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                                      {cat.name}
                                    </span>
                                  </span>
                                  <span className="text-xs text-[#0B5D32] font-bold opacity-60 group-hover:opacity-100 transition-opacity">
                                    →
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              if (isExternal) {
                return (
                  <a
                    key={item.id || item.path}
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`relative px-4 xl:px-5 py-1.5 rounded-full text-xs xl:text-sm font-bold tracking-wide transition-all duration-200 ${
                      hasBanner
                        ? 'text-white/90 hover:text-white hover:bg-white/15'
                        : 'text-[#063D20]/85 hover:text-[#063D20] hover:bg-white/95 hover:shadow-2xs'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <NavLink
                  key={item.id || item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={navLinkClass}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Luxury WhatsApp CTA */}
          <div className="flex items-center gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`group inline-flex items-center gap-2 font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full transition-all duration-200 hover:-translate-y-0.5 ${
                hasBanner
                  ? 'bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/35 shadow-[0_6px_18px_rgba(0,0,0,0.2)]'
                  : 'bg-gradient-to-r from-[#063D20] via-[#0B5D32] to-[#063D20] hover:brightness-110 text-white border border-[#FFD500]/45 shadow-[0_6px_18px_rgba(6,61,32,0.22)] hover:shadow-[0_10px_26px_rgba(6,61,32,0.32)]'
              }`}
            >
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#25D366] flex items-center justify-center flex-shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-110">
                <WhatsAppIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
              </span>
              <span className="hidden sm:inline tracking-wide">Chat on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Visible Luxury Navigation Strip (Names directly visible, no 3-line menu) */}
      <nav
        className={`lg:hidden px-3 py-2 flex items-center gap-1.5 overflow-x-auto ${
          hasBanner
            ? 'border-t border-white/15 bg-black/20 backdrop-blur-md'
            : 'border-t border-[#063D20]/10 bg-[#F4F8F5]/95'
        }`}
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const isExternal = /^https?:\/\//i.test(item.path);
          if (isExternal) {
            return (
              <a
                key={item.id || item.path}
                href={item.path}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all flex-shrink-0 ${
                  hasBanner
                    ? 'text-white bg-white/12 border border-white/25 hover:bg-white/25'
                    : 'text-[#063D20] bg-white border border-[#063D20]/12 shadow-2xs hover:bg-[#E9F5E9]'
                }`}
              >
                {item.label}
              </a>
            );
          }

          return (
            <NavLink
              key={item.id || item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all flex-shrink-0 ${
                  hasBanner
                    ? isActive
                      ? 'bg-[#FFD500] text-[#063D20] shadow-sm'
                      : 'text-white bg-white/12 border border-white/25 hover:bg-white/25'
                    : isActive
                      ? 'bg-gradient-to-r from-[#063D20] to-[#0B5D32] text-[#FFD500] shadow-sm ring-1 ring-[#FFD500]/40'
                      : 'text-[#063D20] bg-white border border-[#063D20]/12 shadow-2xs hover:bg-[#E9F5E9]'
                }`
              }
            >
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
}
