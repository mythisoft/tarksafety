import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminNavbar() {
  const { admin } = useAuth();
  const name = admin?.name || 'Administrator';
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <div className="admin-navbar">
      <div>
        <span className="eyebrow green">ADMIN PORTAL</span>
        <strong>TARK Safety catalogue</strong>
      </div>
      <div className="admin-navbar-actions">
        <Link className="admin-view-link" to="/" target="_blank" rel="noreferrer">
          <ExternalLink size={15} /> View site
        </Link>
        <div className="admin-user">
          <span className="admin-user-avatar" aria-hidden="true">
            {initial}
          </span>
          <span>{name}</span>
        </div>
      </div>
    </div>
  );
}
