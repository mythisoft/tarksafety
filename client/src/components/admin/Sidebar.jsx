import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  Factory,
  Image,
  Badge,
  Star,
  FileText,
  Globe,
  MessageSquare,
  LogOut,
  Users,
  PhoneCall,
  ExternalLink,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getLogos } from '../../services/logoService';

const GROUPS = [
  {
    label: 'Overview',
    links: [['/admin', 'Dashboard', LayoutDashboard]],
  },
  {
    label: 'Catalogue',
    links: [
      ['/admin/products', 'Products', Package],
      ['/admin/categories', 'Categories', Layers],
      ['/admin/industries', 'Industries', Factory],
      ['/admin/featured', 'Featured', Star],
    ],
  },
  {
    label: 'Media',
    links: [
      ['/admin/banners', 'Banners', Image],
      ['/admin/logos', 'Logos', Badge],
      ['/admin/resources', 'Resources', FileText],
    ],
  },
  {
    label: 'Website',
    links: [
      ['/admin/about', 'About Us', Users],
      ['/admin/contact-info', 'Contact Info', PhoneCall],
      ['/admin/content', 'Website Content', Globe],
      ['/admin/messages', 'Messages', MessageSquare],
    ],
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const [logo, setLogo] = useState('/images/logo.svg');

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
    <aside className="admin-side">
      <Link to="/admin" className="admin-brand">
        <span className="brand-mark logo-mark">
          <img src={logo} alt="TARK Safety" />
        </span>
        <span>
          TARK <b>SAFETY</b>
          <small>Admin</small>
        </span>
      </Link>

      <nav>
        {GROUPS.map((group) => (
          <div key={group.label} className="admin-nav-group">
            <span className="admin-nav-label">{group.label}</span>
            {group.links.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end={to === '/admin'}>
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-side-footer">
        <a className="admin-view-site" href="/" target="_blank" rel="noreferrer">
          <ExternalLink size={16} /> View website
        </a>
        <button className="side-logout" type="button" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </div>
    </aside>
  );
}
