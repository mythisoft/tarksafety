import { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle,
  Trash2,
} from 'lucide-react';
import { getContent, saveContent, deleteContent } from '../../services/contentService';

const DEFAULT_CONTACT = {
  key: 'contact',
  eyebrow: 'TALK TO US',
  title: 'Let’s talk about workplace protection.',
  subtitle: 'Tell us what you need and the TARK Safety team can help with general product information.',
  lead: 'Tell us what you need and the TARK Safety team can help with general product information.',
  body: 'Contact TARK Safety for product information, technical guidance, bulk enquiries, and workplace equipment recommendations.',
  email: 'hello@tarksafety.com',
  secondaryEmail: 'support@tarksafety.com',
  phone: '+91 00000 00000',
  secondaryPhone: '+91 99999 99999',
  address: 'India',
  hours: 'Monday - Friday: 9:00 AM - 6:00 PM IST',
  mapUrl: 'https://maps.google.com',
  items: [
    'Product information',
    'Application guidance',
    'Technical information',
    'General enquiries',
  ],
};

export default function ContactInfoAdmin() {
  const [form, setForm] = useState(DEFAULT_CONTACT);
  const [itemsText, setItemsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getContent('contact');
      const data = res.data || {};
      const merged = {
        ...DEFAULT_CONTACT,
        ...data,
        items: Array.isArray(data.items) ? data.items : DEFAULT_CONTACT.items,
      };
      setForm(merged);
      setItemsText((merged.items || []).join('\n'));
    } catch (err) {
      if (err.response?.status === 404) {
        setForm(DEFAULT_CONTACT);
        setItemsText(DEFAULT_CONTACT.items.join('\n'));
      } else {
        setError('Could not load contact information. ' + (err.response?.data?.message || err.message || ''));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setStatus('');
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

      await saveContent({
        ...form,
        key: 'contact',
        items: parsedItems,
      });
      setStatus('Contact page saved.');
    } catch (err) {
      setError('Could not save. ' + (err.response?.data?.message || err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (!confirm('Reset contact information to the recommended defaults?')) return;
    setForm(DEFAULT_CONTACT);
    setItemsText(DEFAULT_CONTACT.items.join('\n'));
    setStatus('');
  };

  const handleDelete = async () => {
    if (!confirm('Clear custom contact information? The public page will use defaults.')) return;
    setSaving(true);
    try {
      await deleteContent('contact');
      setForm(DEFAULT_CONTACT);
      setItemsText(DEFAULT_CONTACT.items.join('\n'));
      setStatus('Custom content cleared. Defaults restored.');
    } catch (err) {
      setError('Could not clear. ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const topics = itemsText.split('\n').filter(Boolean);

  return (
    <div className="admin-contact">
      <div className="admin-title">
        <div>
          <span className="eyebrow green">WEBSITE</span>
          <h1>Contact page</h1>
          <p className="admin-lead">
            Email, phone, hours and headings used on Contact, header and footer.
          </p>
        </div>
        <div className="admin-title-actions">
          <a href="/contact" target="_blank" rel="noreferrer" className="btn btn-ghost">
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
                <div>
                  <h2>Hero copy</h2>
                  <p>Headline and intro on the public Contact page.</p>
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label className="admin-field-label">Eyebrow</label>
                  <input
                    placeholder="TALK TO US"
                    value={form.eyebrow}
                    onChange={(e) => handleChange('eyebrow', e.target.value)}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Headline</label>
                  <input
                    required
                    placeholder="Let’s talk about workplace protection."
                    value={form.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Lead paragraph</label>
                <textarea
                  rows={3}
                  placeholder="Tell us what you need..."
                  value={form.lead || form.subtitle}
                  onChange={(e) => {
                    handleChange('lead', e.target.value);
                    handleChange('subtitle', e.target.value);
                  }}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Extra body (optional)</label>
                <textarea
                  rows={3}
                  placeholder="Extra detail under the lead..."
                  value={form.body}
                  onChange={(e) => handleChange('body', e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Help topics (one per line)</label>
                <textarea
                  rows={4}
                  placeholder={'Product information\nApplication guidance'}
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                />
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-section-head">
                <div>
                  <h2>Contact channels</h2>
                  <p>Shown on Contact, and email/phone/address in the footer.</p>
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label className="admin-field-label">Primary email</label>
                  <input
                    required
                    type="email"
                    placeholder="hello@tarksafety.com"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Second email</label>
                  <input
                    type="email"
                    placeholder="support@tarksafety.com"
                    value={form.secondaryEmail}
                    onChange={(e) => handleChange('secondaryEmail', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label className="admin-field-label">Primary phone</label>
                  <input
                    required
                    placeholder="+91 00000 00000"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Second phone</label>
                  <input
                    placeholder="+91 99999 99999"
                    value={form.secondaryPhone}
                    onChange={(e) => handleChange('secondaryPhone', e.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-section-head">
                <div>
                  <h2>Location and hours</h2>
                  <p>Address, working hours and optional map link.</p>
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-field-label">Address</label>
                <input
                  placeholder="TARK Safety, Mumbai, India"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </div>

              <div className="form-row">
                <div>
                  <label className="admin-field-label">Working hours</label>
                  <input
                    placeholder="Monday - Friday: 9:00 AM - 6:00 PM IST"
                    value={form.hours}
                    onChange={(e) => handleChange('hours', e.target.value)}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Map URL</label>
                  <input
                    placeholder="https://maps.google.com/?q=..."
                    value={form.mapUrl}
                    onChange={(e) => handleChange('mapUrl', e.target.value)}
                  />
                </div>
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
                <Save size={16} /> {saving ? 'Saving…' : 'Save contact page'}
              </button>
            </div>
          </div>

          <aside className="admin-about-preview">
            <div className="admin-preview-card">
              <div className="admin-preview-label">Live preview</div>
              <span className="eyebrow green">{form.eyebrow || 'TALK TO US'}</span>
              <h3 className="admin-preview-title">{form.title}</h3>
              <p className="admin-preview-body">{form.lead || form.subtitle}</p>
              {form.body && <p className="admin-preview-body">{form.body}</p>}

              <div className="admin-preview-rows">
                <div>
                  <Mail size={14} />
                  <span>{form.email}</span>
                </div>
                {form.secondaryEmail && (
                  <div>
                    <Mail size={14} />
                    <span>{form.secondaryEmail}</span>
                  </div>
                )}
                <div>
                  <Phone size={14} />
                  <span>{form.phone}</span>
                </div>
                {form.secondaryPhone && (
                  <div>
                    <Phone size={14} />
                    <span>{form.secondaryPhone}</span>
                  </div>
                )}
                <div>
                  <MapPin size={14} />
                  <span>{form.address}</span>
                </div>
                {form.hours && (
                  <div>
                    <Clock size={14} />
                    <span>{form.hours}</span>
                  </div>
                )}
                {form.mapUrl && (
                  <div>
                    <Globe size={14} />
                    <span>{form.mapUrl}</span>
                  </div>
                )}
              </div>

              {topics.length > 0 && (
                <ul className="admin-preview-topics">
                  {topics.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              <div className="admin-preview-footer-dark">
                <strong>Footer</strong>
                <span>{form.email}</span>
                <span>{form.phone}</span>
                <span>{form.address}</span>
              </div>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
