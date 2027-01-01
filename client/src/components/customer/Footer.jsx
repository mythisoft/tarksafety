import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import api from '../../services/api';
import { getLogos } from '../../services/logoService';

const DEFAULT_FOOTER_CONTACT = {
  email: 'hello@tarksafety.com',
  phone: '+91 00000 00000',
  address: 'India',
};

export default function Footer() {
  const [contact, setContact] = useState(DEFAULT_FOOTER_CONTACT);
  const [logo, setLogo] = useState('/images/logo.svg');

  useEffect(() => {
    api
      .get('/content/contact')
      .then((res) => {
        if (res.data) {
          setContact({
            email: res.data.email || DEFAULT_FOOTER_CONTACT.email,
            phone: res.data.phone || DEFAULT_FOOTER_CONTACT.phone,
            address: res.data.address || DEFAULT_FOOTER_CONTACT.address,
          });
        }
      })
      .catch(() => {});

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
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark logo-mark">
              <img src={logo} alt="TARK Safety" />
            </span>
            <span>
              TARK <b>SAFETY</b>
            </span>
          </Link>
          <p>
            Practical personal protective equipment and respiratory protection for demanding workplaces.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/products">Products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/industries">Industries</Link>
          <Link to="/resources">Resources</Link>
        </div>

        <div>
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Talk to Us</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
        </div>

        <div className="footer-contact-col">
          <h4>Contact</h4>
          <a href={`mailto:${contact.email}`}>
            <Mail size={15} />
            {contact.email}
          </a>
          <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
            <Phone size={15} />
            {contact.phone}
          </a>
          <span>
            <MapPin size={15} /> {contact.address}
          </span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} TARK Safety. All rights reserved.</span>
        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href="/admin/login">
            Admin <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
