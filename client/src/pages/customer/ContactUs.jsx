import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Globe,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import api from '../../services/api';

const DEFAULT_CONTACT = {
  eyebrow: 'TALK TO US',
  title: 'Let’s talk about workplace protection.',
  lead: 'Tell us what you need and the TARK Safety team can help with general product information.',
  email: 'hello@tarksafety.com',
  secondaryEmail: '',
  phone: '+91 00000 00000',
  secondaryPhone: '',
  address: 'India',
  hours: 'Mon–Fri, 9:00–18:00 IST',
  mapUrl: '',
  items: [
    'Product selection',
    'Respiratory protection',
    'Industry applications',
    'Catalogues and documents',
  ],
};

const DEFAULT_HELP = [
  'Product selection',
  'Respiratory protection',
  'Industry applications',
  'Catalogues and documents',
];

export default function ContactUs() {
  const [contactData, setContactData] = useState(DEFAULT_CONTACT);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/content/contact')
      .then((res) => {
        if (res.data) {
          setContactData({
            ...DEFAULT_CONTACT,
            ...res.data,
          });
        }
      })
      .catch(() => {
        setContactData(DEFAULT_CONTACT);
      });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('Sending...');
    try {
      await api.post('/contact', form);
      setStatus('Thanks — your message has been sent. Our team will get back to you shortly.');
      setForm({ name: '', email: '', phone: '', company: '', message: '' });
    } catch (err) {
      setStatus(err.response?.data?.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const eyebrow = contactData.eyebrow || DEFAULT_CONTACT.eyebrow;
  const title = contactData.title || DEFAULT_CONTACT.title;
  const lead = contactData.lead || contactData.subtitle || DEFAULT_CONTACT.lead;
  const email = contactData.email || DEFAULT_CONTACT.email;
  const phone = contactData.phone || DEFAULT_CONTACT.phone;
  const address = contactData.address || DEFAULT_CONTACT.address;
  const hours = contactData.hours || DEFAULT_CONTACT.hours;
  const items =
    Array.isArray(contactData.items) && contactData.items.length > 0
      ? contactData.items
      : DEFAULT_HELP;
  const isSuccess = status.startsWith('Thanks');
  const isSending = status === 'Sending...';

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-glow" aria-hidden="true" />
        <div className="container contact-hero-inner">
          <div className="contact-hero-copy">
            <span className="eyebrow green">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{lead}</p>
            {contactData.body && <p className="contact-hero-body">{contactData.body}</p>}
          </div>
          <div className="contact-hero-stats">
            <a href={`mailto:${email}`}>
              <Mail size={18} />
              <strong>Email</strong>
              <span>{email}</span>
            </a>
            <a href={`tel:${phone.replace(/\s+/g, '')}`}>
              <Phone size={18} />
              <strong>Call</strong>
              <span>{phone}</span>
            </a>
            <div>
              <Clock size={18} />
              <strong>Hours</strong>
              <span>{hours}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-body">
        <div className="container contact-layout">
          <aside className="contact-aside">
            <h2>Contact details</h2>
            <p>Share the environment, the hazard and the product you are considering. We will help you narrow the options.</p>

            <div className="contact-detail-list">
              <a className="contact-detail-card" href={`mailto:${email}`}>
                <span className="contact-detail-icon"><Mail size={18} /></span>
                <span>
                  <strong>Email</strong>
                  <em>{email}</em>
                </span>
              </a>
              {contactData.secondaryEmail && (
                <a className="contact-detail-card" href={`mailto:${contactData.secondaryEmail}`}>
                  <span className="contact-detail-icon"><Mail size={18} /></span>
                  <span>
                    <strong>Second email</strong>
                    <em>{contactData.secondaryEmail}</em>
                  </span>
                </a>
              )}
              <a className="contact-detail-card" href={`tel:${phone.replace(/\s+/g, '')}`}>
                <span className="contact-detail-icon"><Phone size={18} /></span>
                <span>
                  <strong>Phone</strong>
                  <em>{phone}</em>
                </span>
              </a>
              {contactData.secondaryPhone && (
                <a className="contact-detail-card" href={`tel:${contactData.secondaryPhone.replace(/\s+/g, '')}`}>
                  <span className="contact-detail-icon"><Phone size={18} /></span>
                  <span>
                    <strong>Second phone</strong>
                    <em>{contactData.secondaryPhone}</em>
                  </span>
                </a>
              )}
              <div className="contact-detail-card">
                <span className="contact-detail-icon"><MapPin size={18} /></span>
                <span>
                  <strong>Address</strong>
                  <em>{address}</em>
                </span>
              </div>
              {hours && (
                <div className="contact-detail-card">
                  <span className="contact-detail-icon"><Clock size={18} /></span>
                  <span>
                    <strong>Hours</strong>
                    <em>{hours}</em>
                  </span>
                </div>
              )}
              {contactData.mapUrl && (
                <a
                  className="contact-detail-card"
                  href={contactData.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-detail-icon"><Globe size={18} /></span>
                  <span>
                    <strong>Map</strong>
                    <em>View location <ArrowRight size={13} /></em>
                  </span>
                </a>
              )}
            </div>

            <div className="contact-help">
              <strong>We can help with</strong>
              <div className="contact-help-chips">
                {items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </aside>

          <form className="form-card contact-form" onSubmit={submit}>
            <div className="contact-form-head">
              <Headphones size={20} />
              <div>
                <h3>Send a message</h3>
                <p className="form-lead">Share a few details and the TARK Safety team will follow up.</p>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="contact-name">Name</label>
                <input
                  id="contact-name"
                  required
                  placeholder="Your name"
                  value={form.name}
                  onChange={update('name')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  required
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={update('email')}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="contact-phone">Phone</label>
                <input
                  id="contact-phone"
                  placeholder="Optional"
                  value={form.phone}
                  onChange={update('phone')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  placeholder="Optional"
                  value={form.company}
                  onChange={update('company')}
                />
              </div>
            </div>

            <div className="form-field contact-message-field">
              <label htmlFor="contact-message">How can we help?</label>
              <textarea
                id="contact-message"
                required
                rows={6}
                placeholder="Tell us about the workplace, product, or application."
                value={form.message}
                onChange={update('message')}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={submitting}>
              <Send size={17} /> {submitting ? 'Sending…' : 'Send message'}
            </button>

            {status && (
              <p className={`form-status${isSuccess || isSending ? '' : ' is-error'}${isSuccess ? ' is-success' : ''}`}>
                {status}
              </p>
            )}
          </form>
        </div>
      </section>

      <section className="contact-bottom">
        <div className="container contact-bottom-row">
          <div>
            <span className="eyebrow">PREFER TO BROWSE FIRST?</span>
            <h2>Start with products, categories or industries.</h2>
          </div>
          <div className="contact-bottom-links">
            <Link to="/products" className="btn btn-light">
              Products <ArrowRight size={16} />
            </Link>
            <Link to="/categories" className="btn contact-ghost">
              Categories <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
