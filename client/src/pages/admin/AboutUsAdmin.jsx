import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Target,
  Users,
  Award,
  Zap,
  CheckCircle,
  Shield,
  Layers,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { getContent, saveAboutContent, deleteContent } from '../../services/contentService';

const ICON_OPTIONS = [
  { id: 'ShieldCheck', label: 'Shield', component: ShieldCheck },
  { id: 'Target', label: 'Target', component: Target },
  { id: 'Users', label: 'People', component: Users },
  { id: 'Shield', label: 'Guard', component: Shield },
  { id: 'Award', label: 'Award', component: Award },
  { id: 'Zap', label: 'Energy', component: Zap },
  { id: 'CheckCircle', label: 'Check', component: CheckCircle },
  { id: 'Layers', label: 'Layers', component: Layers },
];

const DEFAULT_ABOUT = {
  key: 'about',
  eyebrow: 'ABOUT TARK SAFETY',
  title: 'Protection with a practical point of view.',
  subtitle: 'Practical protection for demanding workplaces.',
  lead: 'TARK Safety is a focused safety-equipment catalogue for workplaces that need dependable personal protection and clear product information.',
  body: 'TARK Safety focuses on personal protective equipment and respiratory protection solutions designed for industrial, commercial and specialist work environments.',
  image: '/images/catalog/product-range.png',
  focusTitle: 'Our focus areas',
  focusBody:
    'Respiratory protection, head protection, eye and face protection, welding and grinding solutions, powered air respirators and related accessories.',
  items: [
    'Respiratory protection',
    'Head protection',
    'Eye and face protection',
    'Welding and grinding protection',
    'Powered-air respiratory solutions',
  ],
  pillars: [
    {
      title: 'Protection first',
      description: 'We organize safety solutions around the risks people face at work.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Application focused',
      description: 'Products are grouped by category and industry to make selection easier.',
      icon: 'Target',
    },
    {
      title: 'People centered',
      description: 'Comfort, usability and practical workplace fit matter alongside protection.',
      icon: 'Users',
    },
  ],
};

const getImageSrc = (image) => {
  if (!image) return '';
  if (/^https?:\/\//.test(image)) return image;
  if (image.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + image;
  }
  return image;
};

function PillarIcon({ name, size = 20 }) {
  const match = ICON_OPTIONS.find((opt) => opt.id === name);
  const Icon = match?.component || ShieldCheck;
  return <Icon size={size} />;
}

export default function AboutUsAdmin() {
  const [form, setForm] = useState(DEFAULT_ABOUT);
  const [itemsText, setItemsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getContent('about');
      const data = res.data || {};
      const merged = {
        ...DEFAULT_ABOUT,
        ...data,
        pillars: Array.isArray(data.pillars) && data.pillars.length > 0 ? data.pillars : DEFAULT_ABOUT.pillars,
        items: Array.isArray(data.items) ? data.items : DEFAULT_ABOUT.items,
      };
      setForm(merged);
      setImageFile(null);
      setItemsText((merged.items || []).join('\n'));
    } catch (err) {
      if (err.response?.status === 404) {
        setForm(DEFAULT_ABOUT);
        setItemsText(DEFAULT_ABOUT.items.join('\n'));
      } else {
        setError('Could not load About content. ' + (err.response?.data?.message || err.message || ''));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setFilePreview('');
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setStatus('');
  };

  const handlePillarChange = (index, field, value) => {
    const updated = [...(form.pillars || [])];
    updated[index] = { ...updated[index], [field]: value };
    setForm((prev) => ({ ...prev, pillars: updated }));
    setStatus('');
  };

  const addPillar = () => {
    setForm((prev) => ({
      ...prev,
      pillars: [
        ...(prev.pillars || []),
        {
          title: 'New pillar',
          description: 'Explain this principle.',
          icon: 'ShieldCheck',
        },
      ],
    }));
  };

  const removePillar = (index) => {
    setForm((prev) => ({
      ...prev,
      pillars: (prev.pillars || []).filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const parsedItems = itemsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...form,
        key: 'about',
        items: parsedItems,
        image: imageFile || form.image,
      };

      const response = await saveAboutContent(payload);
      if (response.data?.image) {
        setForm((prev) => ({ ...prev, image: response.data.image }));
        setImageFile(null);
      }
      setStatus('About page saved.');
    } catch (err) {
      setError('Could not save. ' + (err.response?.data?.message || err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (!confirm('Reset About content to the recommended defaults?')) return;
    setForm(DEFAULT_ABOUT);
    setItemsText(DEFAULT_ABOUT.items.join('\n'));
    setImageFile(null);
    setStatus('');
  };

  const handleDelete = async () => {
    if (!confirm('Clear custom About content? The public page will use defaults.')) return;
    setSaving(true);
    try {
      await deleteContent('about');
      setForm(DEFAULT_ABOUT);
      setItemsText(DEFAULT_ABOUT.items.join('\n'));
      setImageFile(null);
      setStatus('Custom content cleared. Defaults restored.');
    } catch (err) {
      setError('Could not clear. ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const previewImage = filePreview || getImageSrc(form.image) || '/images/catalog/product-range.png';

  return (
    <div className="admin-about">
      <div className="admin-title">
        <div>
          <span className="eyebrow green">WEBSITE</span>
          <h1>About page</h1>
          <p className="admin-lead">
            Edit the public About page: hero copy, image, value pillars and focus areas.
          </p>
        </div>
        <div className="admin-title-actions">
          <a href="/about" target="_blank" rel="noreferrer" className="btn btn-ghost">
            View live page <ExternalLink size={14} />
          </a>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save'}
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
        <form className="admin-about-layout admin-form" onSubmit={handleSave}>
          <div className="admin-about-editor">
            <section className="admin-panel">
              <div className="admin-section-head">
                <h2>Hero</h2>
                <p>Eyebrow, headline, story and image at the top of the page.</p>
              </div>

              <div className="form-row">
                <div>
                  <label className="admin-field-label">Eyebrow</label>
                  <input
                    placeholder="ABOUT TARK SAFETY"
                    value={form.eyebrow}
                    onChange={(e) => handleChange('eyebrow', e.target.value)}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Hero image</label>
                  <label className="file-input">
                    <strong>Upload image</strong>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setImageFile(e.target.files?.[0] || null);
                        setStatus('');
                      }}
                    />
                    {(imageFile || form.image) && (
                      <span className="admin-file-preview">
                        <img className="admin-thumb" src={previewImage} alt="" />
                        <span>{imageFile ? imageFile.name : 'Current image'}</span>
                      </span>
                    )}
                  </label>
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Headline</label>
                <input
                  required
                  placeholder="Protection with a practical point of view."
                  value={form.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Lead paragraph</label>
                <textarea
                  rows={3}
                  placeholder="Short opening statement..."
                  value={form.lead || form.subtitle}
                  onChange={(e) => {
                    handleChange('lead', e.target.value);
                    handleChange('subtitle', e.target.value);
                  }}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Story / body</label>
                <textarea
                  rows={4}
                  placeholder="Company background and mission..."
                  value={form.body}
                  onChange={(e) => handleChange('body', e.target.value)}
                />
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-section-head">
                <div>
                  <h2>Value pillars</h2>
                  <p>Cards under “What guides us” on the public page.</p>
                </div>
                <button type="button" className="btn btn-ghost" onClick={addPillar}>
                  <Plus size={15} /> Add pillar
                </button>
              </div>

              <div className="admin-pillar-list">
                {(form.pillars || []).map((pillar, idx) => (
                  <div key={idx} className="admin-pillar-edit">
                    <div className="admin-pillar-edit-top">
                      <span>0{idx + 1}</span>
                      <button type="button" className="danger-btn" onClick={() => removePillar(idx)}>
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>

                    <div className="form-row">
                      <div>
                        <label className="admin-field-label">Title</label>
                        <input
                          placeholder="Protection first"
                          value={pillar.title}
                          onChange={(e) => handlePillarChange(idx, 'title', e.target.value)}
                        />
                      </div>
                    </div>

                    <label className="admin-field-label">Icon</label>
                    <div className="admin-icon-pick">
                      {ICON_OPTIONS.map((opt) => {
                        const Icon = opt.component;
                        const active = (pillar.icon || 'ShieldCheck') === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`admin-icon-btn${active ? ' active' : ''}`}
                            title={opt.label}
                            onClick={() => handlePillarChange(idx, 'icon', opt.id)}
                          >
                            <Icon size={16} />
                          </button>
                        );
                      })}
                    </div>

                    <label className="admin-field-label">Description</label>
                    <input
                      placeholder="We organize safety solutions around the risks people face at work."
                      value={pillar.description}
                      onChange={(e) => handlePillarChange(idx, 'description', e.target.value)}
                    />
                  </div>
                ))}

                {(form.pillars || []).length === 0 && (
                  <div className="empty">No pillars yet. Add one to show values on the About page.</div>
                )}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-section-head">
                <h2>Focus areas</h2>
                <p>Heading, summary and highlight list in the “What we cover” section.</p>
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Section heading</label>
                <input
                  placeholder="Our focus areas"
                  value={form.focusTitle || 'Our focus areas'}
                  onChange={(e) => handleChange('focusTitle', e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Summary</label>
                <textarea
                  rows={3}
                  placeholder="Respiratory protection, head protection..."
                  value={form.focusBody}
                  onChange={(e) => handleChange('focusBody', e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Highlights (one per line)</label>
                <textarea
                  rows={5}
                  placeholder={'Respiratory protection\nHead protection\nEye and face protection'}
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                />
              </div>
            </section>

            <div className="admin-panel admin-about-footer">
              <div className="admin-title-actions">
                <button type="button" className="btn btn-ghost" onClick={handleResetDefaults} disabled={saving}>
                  <RotateCcw size={15} /> Restore defaults
                </button>
                <button type="button" className="danger-btn" onClick={handleDelete} disabled={saving}>
                  <Trash2 size={15} /> Clear content
                </button>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving…' : 'Save About page'}
              </button>
            </div>
          </div>

          <aside className="admin-about-preview">
            <div className="admin-preview-card">
              <div className="admin-preview-label">Live preview</div>
              <div className="admin-preview-hero">
                <img src={previewImage} alt="" />
                <div>
                  <span className="eyebrow green">{form.eyebrow || 'ABOUT TARK SAFETY'}</span>
                  <h3>{form.title || 'Headline'}</h3>
                  <p>{form.lead || form.subtitle}</p>
                </div>
              </div>
              {form.body && <p className="admin-preview-body">{form.body}</p>}
              <div className="admin-preview-pillars">
                {(form.pillars || []).map((pillar, idx) => (
                  <article key={idx}>
                    <span>
                      <PillarIcon name={pillar.icon} />
                    </span>
                    <strong>{pillar.title}</strong>
                    <p>{pillar.description}</p>
                  </article>
                ))}
              </div>
              <div className="admin-preview-focus">
                <strong>{form.focusTitle || 'Our focus areas'}</strong>
                <p>{form.focusBody}</p>
                <ul>
                  {itemsText
                    .split('\n')
                    .filter(Boolean)
                    .map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                </ul>
              </div>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
