import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Factory,
  FileText,
  Globe,
  Image,
  Layers,
  MessageSquare,
  Package,
  PhoneCall,
  RefreshCw,
  Star,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardCharts from '../../components/admin/DashboardCharts';

const emptyDashboard = { p: [], c: [], i: [], m: [], b: [] };

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
};

export default function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.allSettled([
      api.get('/products/admin/all'),
      api.get('/categories'),
      api.get('/industries'),
      api.get('/contact'),
      api.get('/banners', { params: { all: true } }),
    ]).then((results) => {
      const [p, c, i, m, b] = results;
      const failed = results.filter((item) => item.status === 'rejected').length;
      setData({
        p: p.status === 'fulfilled' && Array.isArray(p.value.data) ? p.value.data : [],
        c: c.status === 'fulfilled' && Array.isArray(c.value.data) ? c.value.data : [],
        i: i.status === 'fulfilled' && Array.isArray(i.value.data) ? i.value.data : [],
        m: m.status === 'fulfilled' && Array.isArray(m.value.data) ? m.value.data : [],
        b: b.status === 'fulfilled' && Array.isArray(b.value.data) ? b.value.data : [],
      });
      if (failed) {
        setError('Some live counts could not be loaded. You can still use the catalogue tools.');
      }
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const newMessages = data.m.filter((msg) => msg.status === 'new' || !msg.status).length;
  const featuredCount = data.p.filter((item) => item.featured).length;
  const hiddenCount = data.p.filter((item) => item.active === false).length;
  const firstName = (admin?.name || 'Admin').split(' ')[0];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    []
  );

  const recentMessages = [...data.m]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const recentProducts = [...data.p]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
    .slice(0, 5);

  const metrics = [
    {
      icon: Package,
      label: 'Products',
      count: data.p.length,
      hint: hiddenCount ? `${hiddenCount} hidden` : 'Live catalogue',
      to: '/admin/products',
      alert: hiddenCount > 0,
    },
    {
      icon: Layers,
      label: 'Categories',
      count: data.c.length,
      hint: 'Protection types',
      to: '/admin/categories',
    },
    {
      icon: Factory,
      label: 'Industries',
      count: data.i.length,
      hint: 'Workplace areas',
      to: '/admin/industries',
    },
    {
      icon: Star,
      label: 'Featured',
      count: featuredCount,
      hint: 'Homepage picks',
      to: '/admin/featured',
    },
    {
      icon: MessageSquare,
      label: 'Messages',
      count: data.m.length,
      hint: newMessages ? `${newMessages} new` : 'Inbox clear',
      to: '/admin/messages',
      alert: newMessages > 0,
    },
  ];

  const actions = [
    ['Products', 'Add or edit catalogue items', '/admin/products', Package],
    ['Banners', `${data.b.length || 0} homepage slides`, '/admin/banners', Image],
    ['Website copy', 'Home, products and listing pages', '/admin/content', Globe],
    ['About page', 'Story, pillars and focus', '/admin/about', Users],
    ['Contact details', 'Email, phone and hours', '/admin/contact-info', PhoneCall],
    ['Resources', 'Catalogues and downloads', '/admin/resources', FileText],
  ];

  return (
    <div className="admin-dashboard">
      <div className="dash-hero">
        <div>
          <span className="eyebrow green">OVERVIEW</span>
          <h1>
            {greeting}, {firstName}
          </h1>
          <p className="admin-lead">
            {today}. A live snapshot of the TARK Safety catalogue and inbox.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={15} /> {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="dash-metric-grid">
        {metrics.map((item) => {
          const Icon = item.icon;
          return (
            <Link className={`dash-metric${item.alert ? ' is-alert' : ''}`} key={item.label} to={item.to}>
              <span className="dash-metric-icon">
                <Icon size={18} />
              </span>
              <span className="dash-metric-label">{item.label}</span>
              <strong>{loading ? '—' : item.count}</strong>
              <em>{item.hint}</em>
            </Link>
          );
        })}
      </div>

      <DashboardCharts products={data.p} messages={data.m} loading={loading} />

      <div className="dash-layout">
        <section className="admin-panel dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2>Inbox</h2>
              <p>Latest contact form enquiries.</p>
            </div>
            <Link className="text-link" to="/admin/messages">
              Open messages <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="loading">
              <span />
              <span />
              <span />
            </div>
          ) : recentMessages.length === 0 ? (
            <div className="dash-empty">No messages yet. New enquiries will appear here.</div>
          ) : (
            <div className="dash-rows">
              {recentMessages.map((msg) => (
                <Link key={msg._id} className="dash-row" to="/admin/messages">
                  <span className={`admin-badge ${msg.status === 'new' || !msg.status ? 'yes' : 'no'}`}>
                    {msg.status || 'new'}
                  </span>
                  <div>
                    <strong>{msg.name || 'Unknown'}</strong>
                    <p>{msg.company || msg.email || 'No company'}</p>
                  </div>
                  <span className="dash-row-meta">{formatDate(msg.createdAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2>Quick actions</h2>
              <p>Jump to the work you do most.</p>
            </div>
          </div>
          <div className="dash-action-list">
            {actions.map(([title, copy, to, Icon]) => (
              <Link key={to} className="dash-action" to={to}>
                <span className="admin-shortcut-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{copy}</p>
                </div>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="admin-panel dash-panel">
        <div className="dash-panel-head">
          <div>
            <h2>Recent products</h2>
            <p>Latest catalogue items, including hidden ones.</p>
          </div>
          <Link className="text-link" to="/admin/products">
            Manage products <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="loading">
            <span />
            <span />
            <span />
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="dash-empty">No products yet. Add the first item to start the catalogue.</div>
        ) : (
          <div className="dash-product-grid">
            {recentProducts.map((product) => (
              <Link key={product._id} className="dash-product" to="/admin/products">
                <img
                  src={getImageSrc(product.image)}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.src = '/images/catalog/respirators-page.png';
                  }}
                />
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.category?.name || 'Uncategorised'}</p>
                </div>
                {product.featured ? <span className="admin-badge yes">Featured</span> : null}
                {product.active === false ? <span className="admin-badge no">Hidden</span> : null}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
