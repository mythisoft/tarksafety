import { useEffect, useState } from 'react';
import {
  getContents,
  saveContent,
  deleteContent,
} from '../../services/contentService';
import { Trash2, Save, CheckCircle, ExternalLink, RotateCcw } from 'lucide-react';

const PAGES = [
  {
    key: 'home',
    label: 'Home',
    path: '/',
    hint: 'Intro copy under the homepage banners.',
  },
  {
    key: 'products',
    label: 'Products',
    path: '/products',
    hint: 'Hero copy on the products catalogue.',
  },
  {
    key: 'categories',
    label: 'Categories',
    path: '/categories',
    hint: 'Hero copy on the categories page.',
  },
  {
    key: 'industries',
    label: 'Industries',
    path: '/industries',
    hint: 'Hero copy on the industries page.',
  },
  {
    key: 'resources',
    label: 'Resources',
    path: '/resources',
    hint: 'Hero copy on the resources page.',
  },
];

const DEFAULTS = {
  home: {
    key: 'home',
    eyebrow: 'TARK SAFETY',
    title: 'Protection designed around real work.',
    lead: '',
    body: 'From respiratory protection to head, eye and face protection, TARK Safety brings focused solutions for demanding environments.',
    items: '',
  },
  products: {
    key: 'products',
    eyebrow: 'CATALOGUE',
    title: 'Protection for the work ahead.',
    lead: 'Browse TARK Safety products by protection type and find a practical solution for the workplace, not a generic listing.',
    body: '',
    items: '',
  },
  categories: {
    key: 'categories',
    eyebrow: 'PRODUCT CATEGORIES',
    title: 'Find the right protection.',
    lead: 'Browse TARK Safety by protection type and move from workplace risk to the right equipment faster.',
    body: '',
    items: '',
  },
  industries: {
    key: 'industries',
    eyebrow: 'INDUSTRIES',
    title: 'Built for demanding environments.',
    lead: 'Explore application areas and the protection matched to the work — not a generic catalogue dump.',
    body: '',
    items: '',
  },
  resources: {
    key: 'resources',
    eyebrow: 'RESOURCES',
    title: 'Catalogues and reference material.',
    lead: 'Download TARK Safety catalogues, guides and supporting documents to specify protection with clearer product information.',
    body: '',
    items: '',
  },
};

function toForm(key, doc) {
  const fallback = DEFAULTS[key] || { key, eyebrow: '', title: '', lead: '', body: '', items: '' };
  if (!doc) return { ...fallback };
  return {
    key,
    eyebrow: doc.eyebrow || '',
    title: doc.title || '',
    lead: doc.lead || doc.subtitle || '',
    body: doc.body || '',
    items: Array.isArray(doc.items) ? doc.items.join('\n') : doc.items || '',
  };
}

export default function WebsiteContent() {
  const [activeKey, setActiveKey] = useState('home');
  const [forms, setForms] = useState(() =>
    Object.fromEntries(PAGES.map((page) => [page.key, { ...DEFAULTS[page.key] }]))
  );
  const [existing, setExisting] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const loadData = () => {
    setLoading(true);
    setError('');
    getContents()
      .then((r) => {
        const data = Array.isArray(r.data) ? r.data : [];
        const found = {};
        const map = {};
        for (const page of PAGES) {
          const doc = data.find((item) => item.key === page.key);
          found[page.key] = Boolean(doc);
          map[page.key] = toForm(page.key, doc);
        }
        setExisting(found);
        setForms(map);
      })
      .catch((e) => {
        setError('Could not load content. ' + (e?.response?.data?.message || e.message || ''));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (field, value) => {
    setForms((prev) => ({
      ...prev,
      [activeKey]: { ...prev[activeKey], [field]: value },
    }));
    setStatus('');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const current = forms[activeKey];
      await saveContent({
        key: activeKey,
        eyebrow: current.eyebrow,
        title: current.title,
        subtitle: current.lead,
        lead: current.lead,
        body: current.body,
        items: (current.items || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setExisting((prev) => ({ ...prev, [activeKey]: true }));
      setStatus(`Saved ${PAGES.find((p) => p.key === activeKey)?.label || activeKey}.`);
    } catch (e) {
      setError('Could not save. ' + (e?.response?.data?.message || e.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setForms((prev) => ({ ...prev, [activeKey]: { ...DEFAULTS[activeKey] } }));
    setStatus('');
  };

  const handleDeleteContent = async () => {
    const label = PAGES.find((p) => p.key === activeKey)?.label || activeKey;
    if (!confirm(`Clear saved ${label} content? The public page will use the default copy.`)) return;
    setSaving(true);
    setError('');
    try {
      if (existing[activeKey]) {
        await deleteContent(activeKey);
      }
      setForms((prev) => ({ ...prev, [activeKey]: { ...DEFAULTS[activeKey] } }));
      setExisting((prev) => ({ ...prev, [activeKey]: false }));
      setStatus(`${label} cleared. Defaults restored.`);
    } catch (err) {
      if (err?.response?.status === 404) {
        setForms((prev) => ({ ...prev, [activeKey]: { ...DEFAULTS[activeKey] } }));
        setExisting((prev) => ({ ...prev, [activeKey]: false }));
        setStatus(`${label} already using defaults.`);
      } else {
        setError('Could not delete. ' + (err?.response?.data?.message || err.message));
      }
    } finally {
      setSaving(false);
    }
  };

  const page = PAGES.find((p) => p.key === activeKey) || PAGES[0];
  const f = forms[activeKey] || DEFAULTS[activeKey];
  const highlights = (f.items || '').split('\n').filter(Boolean);
  const isHome = activeKey === 'home';

  return (
    <div className="admin-content-page">
      <div className="admin-title">
        <div>
          <span className="eyebrow green">WEBSITE</span>
          <h1>Website content</h1>
          <p className="admin-lead">
            Create, edit and clear page copy for Home, Products, Categories, Industries and Resources.
          </p>
        </div>
        <div className="admin-title-actions">
          <a href={page.path} target="_blank" rel="noreferrer" className="btn btn-ghost">
            View live page <ExternalLink size={14} />
          </a>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || loading}>
            <Save size={16} /> {saving ? 'Saving…' : existing[activeKey] ? 'Update' : 'Create'}
          </button>
        </div>
      </div>

      {status && (
        <div className="admin-status-ok">
          <CheckCircle size={16} /> {status}
        </div>
      )}
      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading">
          <span />
          <span />
          <span />
        </div>
      )}

      {!loading && (
        <>
          <div className="admin-tabs">
            {PAGES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`admin-tab${item.key === activeKey ? ' active' : ''}`}
                onClick={() => {
                  setActiveKey(item.key);
                  setStatus('');
                  setError('');
                }}
              >
                {item.label}
                <span className="admin-tab-count">{existing[item.key] ? 'Saved' : 'Default'}</span>
              </button>
            ))}
          </div>

          <form className="admin-about-layout admin-form" onSubmit={handleSave}>
            <div className="admin-about-editor">
              <section className="admin-panel">
                <div className="admin-section-head">
                  <div>
                    <h2>{page.label}</h2>
                    <p>{page.hint}</p>
                  </div>
                  <span className={`admin-badge ${existing[activeKey] ? 'yes' : 'no'}`}>
                    {existing[activeKey] ? 'Saved in database' : 'Using defaults'}
                  </span>
                </div>

                <div className="admin-field">
                  <label className="admin-field-label">Eyebrow</label>
                  <input
                    placeholder="Short label above the headline"
                    value={f.eyebrow}
                    onChange={(e) => handleChange('eyebrow', e.target.value)}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field-label">Headline</label>
                  <input
                    required
                    placeholder="Page headline"
                    value={f.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field-label">{isHome ? 'Intro paragraph' : 'Lead paragraph'}</label>
                  <textarea
                    rows={4}
                    placeholder="Short supporting copy"
                    value={isHome ? f.body : f.lead}
                    onChange={(e) => handleChange(isHome ? 'body' : 'lead', e.target.value)}
                  />
                </div>

                {!isHome && (
                  <div className="admin-field">
                    <label className="admin-field-label">Extra body (optional)</label>
                    <textarea
                      rows={3}
                      placeholder="Optional extra copy"
                      value={f.body}
                      onChange={(e) => handleChange('body', e.target.value)}
                    />
                  </div>
                )}

                <div className="admin-field">
                  <label className="admin-field-label">Highlights (one per line, optional)</label>
                  <textarea
                    rows={4}
                    placeholder={'Point one\nPoint two'}
                    value={f.items}
                    onChange={(e) => handleChange('items', e.target.value)}
                  />
                </div>
              </section>

              <div className="admin-panel admin-about-footer">
                <div className="admin-title-actions">
                  <button type="button" className="btn btn-ghost" onClick={handleResetDefaults} disabled={saving}>
                    <RotateCcw size={15} /> Restore defaults
                  </button>
                  <button type="button" className="danger-btn" onClick={handleDeleteContent} disabled={saving}>
                    <Trash2 size={15} /> Delete saved copy
                  </button>
                </div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={16} /> {saving ? 'Saving…' : existing[activeKey] ? `Update ${page.label}` : `Create ${page.label}`}
                </button>
              </div>
            </div>

            <aside className="admin-about-preview">
              <div className="admin-preview-card">
                <div className="admin-preview-label">Live preview</div>
                <span className="eyebrow green">{f.eyebrow || page.label}</span>
                <h3 className="admin-preview-title">{f.title || 'Headline'}</h3>
                <p className="admin-preview-body">{isHome ? f.body : f.lead}</p>
                {!isHome && f.body && <p className="admin-preview-body">{f.body}</p>}
                {highlights.length > 0 && (
                  <ul className="admin-preview-topics">
                    {highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </form>
        </>
      )}
    </div>
  );
}
