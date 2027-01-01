import { Link, NavLink } from 'react-router-dom';
import { Headphones, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getLogos } from '../../services/logoService';

const NAV_ITEMS = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/categories', 'Categories'],
  ['/industries', 'Industries'],
  ['/resources', 'Resources'],
  ['/about', 'About'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logo, setLogo] = useState('/images/logo.svg');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    getLogos()
      .then((res) => {
        const activeLogo = Array.isArray(res.data) ? res.data[0] : null;
        if (!activeLogo?.image) return;
        if (/^https?:\/\//.test(activeLogo.image)) {
          setLogo(activeLogo.image);
          return;
        }
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        setLogo(
          activeLogo.image.startsWith('/uploads/')
            ? `${apiBase.replace(/\/api\/?$/, '')}${activeLogo.image}`
            : activeLogo.image
        );
      })
      .catch(() => {});
  }, []);

  return (
    <header className={scrolled ? 'nav scrolled' : 'nav'}>
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark logo-mark">
            <img src={logo} alt="TARK Safety" />
          </span>
          <span className="brand-text">
            TARK <b>SAFETY</b>
          </span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main">
          {NAV_ITEMS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
          <Link className="nav-cta nav-cta-mobile" to="/contact" onClick={() => setOpen(false)}>
            <Headphones size={15} />
            <span>Talk to us</span>
          </Link>
        </nav>

        <Link className="nav-cta nav-cta-desktop" to="/contact">
          <Headphones size={16} />
          <span>Talk to us</span>
        </Link>
      </div>
    </header>
  );
}
