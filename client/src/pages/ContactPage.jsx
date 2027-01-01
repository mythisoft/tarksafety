import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../components/SocialIcons';
import PageBannerSlider from '../components/PageBannerSlider';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function buildEnquiryWhatsAppMessage(form) {
  const lines = [
    '*New Enquiry - TARK SAFETY*',
    '',
    `*Name:* ${form.name.trim()}`,
    `*Email:* ${form.email.trim()}`,
    `*Phone:* ${form.phone.trim()}`,
  ];
  if (form.companyName?.trim()) lines.push(`*Company:* ${form.companyName.trim()}`);
  if (form.category?.trim()) lines.push(`*Category:* ${form.category.trim()}`);
  if (form.productName?.trim()) lines.push(`*Product:* ${form.productName.trim()}`);
  if (form.subject?.trim()) lines.push(`*Subject:* ${form.subject.trim()}`);
  lines.push(`*Message:* ${form.message.trim()}`);
  return lines.join('\n');
}

function extractIframeSrc(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/<iframe/i.test(trimmed)) {
    const match = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    return match ? match[1].trim() : '';
  }
  return trimmed;
}

function buildAddressEmbedUrl(address) {
  const query = (address || 'Industrial Safety Park, Sector 18').trim();
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

function resolveGoogleMapsEmbedUrl(rawEmbed, fallbackAddress) {
  const candidate = extractIframeSrc(rawEmbed);
  if (!candidate) {
    return buildAddressEmbedUrl(fallbackAddress);
  }

  if (/google\.[^/]+\/maps\/embed/i.test(candidate) || /[?&]output=embed\b/i.test(candidate)) {
    return candidate;
  }

  try {
    const parsed = new URL(candidate);
    if (/maps\.app\.goo\.gl|goo\.gl/i.test(parsed.hostname)) {
      return buildAddressEmbedUrl(fallbackAddress);
    }

    if (/bing\.com/i.test(parsed.hostname)) {
      if (parsed.pathname.includes('/maps/embed')) {
        return candidate;
      }
      const bingQuery =
        parsed.searchParams.get('q') ||
        parsed.searchParams.get('where1') ||
        parsed.searchParams.get('cp');
      return buildAddressEmbedUrl(bingQuery ? bingQuery.replace(/~/g, ',') : fallbackAddress);
    }

    if (/google\./i.test(parsed.hostname) && parsed.pathname.includes('/maps')) {
      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (qParam) {
        return buildAddressEmbedUrl(qParam);
      }
      const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
      if (placeMatch && placeMatch[1]) {
        return buildAddressEmbedUrl(decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')));
      }
      const coordMatch = parsed.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (coordMatch) {
        return buildAddressEmbedUrl(`${coordMatch[1]},${coordMatch[2]}`);
      }
      return buildAddressEmbedUrl(fallbackAddress);
    }

    if (/embed/i.test(parsed.pathname)) {
      return candidate;
    }

    return buildAddressEmbedUrl(fallbackAddress);
  } catch {
    return buildAddressEmbedUrl(fallbackAddress);
  }
}

function useInViewOnce(threshold = 0.1) {
  const ref = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const target = ref.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, hasEntered];
}

export default function ContactPage() {
  const { categories, settings } = useApp();
  const prefersReduced = useReducedMotion();
  const [gridRef, gridEntered] = useInViewOnce(0.1);
  const [socialRef, socialEntered] = useInViewOnce(0.12);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    category: 'General Safety Enquiry',
    productName: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittingChannel, setSubmittingChannel] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState('');
  const [lastMailtoUrl, setLastMailtoUrl] = useState('');

  useEffect(() => {
    document.title = 'Contact TARK SAFETY | Workplace Safety & PPE Enquiries';
  }, []);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = 'Please enter a valid email address';
    }
    if (!form.phone.trim() || form.phone.replace(/[^\d]/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please describe your safety requirements (at least 10 characters)';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitEnquiry = async (channel = 'whatsapp') => {
    if (submittingChannel) return;
    setServerError('');
    if (!validate()) return;

    const messageText = buildEnquiryWhatsAppMessage(form);
    const waUrl = buildWhatsAppUrl(settings.whatsappNumber, messageText);
    const emailTarget = settings.companyEmail || 'info@tarksafety.com';
    const mailSubject = encodeURIComponent(
      `Contact Enquiry: ${form.subject?.trim() || form.category || form.name}`
    );
    const mailBody = encodeURIComponent(
      messageText.replace(/\*/g, '').replace(/\n/g, '\r\n')
    );
    const mailUrl = `mailto:${emailTarget}?subject=${mailSubject}&body=${mailBody}`;

    setLastWhatsappUrl(waUrl);
    setLastMailtoUrl(mailUrl);

    setSubmittingChannel(channel);
    try {
      const response = await apiRequest('/inquiries', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmitted(true);
      setForm({
        name: '',
        email: '',
        phone: '',
        companyName: '',
        category: 'General Safety Enquiry',
        productName: '',
        subject: '',
        message: '',
      });

      if (channel === 'whatsapp' && !response?.notifications?.whatsapp?.sent) {
        const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
        if (!popup) {
          window.location.assign(waUrl);
        }
      } else if (channel === 'email' && !response?.notifications?.email?.sent) {
        window.location.assign(mailUrl);
      }
    } catch (err) {
      setServerError(
        err.message ||
          'Could not save enquiry to server right now. Please try again or use WhatsApp / Email directly.'
      );
    } finally {
      setSubmittingChannel('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitEnquiry('whatsapp');
  };

  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);
  const cleanTel = String(settings.companyPhone || '').replace(/[^\d+]/g, '');
  const ct = settings?.contactContent || {};

  return (
    <div className="bg-white min-h-screen">
      {/* 1. CONTACT HERO BANNER — Dynamic from /api/banners?page=contact */}
      <PageBannerSlider
        page="contact"
        variant="compact"
        showFloatingIcons
        fallbackBanner={{
          heading: 'Contact',
          highlightedHeading: 'Us',
          subtitle: "We're Here to Help You",
          description: 'Have any questions or need assistance? Feel free to reach out to us.',
          desktopImage: { url: '/images/ind-engineering.jpg' },
          buttonEnabled: false,
        }}
      />

      {/* 2. THREE-COLUMN CONTACT SECTION */}
      <section ref={gridRef} className="py-6 sm:py-10 lg:py-14 overflow-x-clip">
        <div
          style={{ perspective: '1200px' }}
          className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch"
        >
          {/* Left 4 Contact Information Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-3.5">
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20, rotateY: 12, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
              transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.05, ease: EASE_SMOOTH }}
            >
              <a
                href={cleanTel ? `tel:${cleanTel}` : '#'}
                className="group bg-[#E9F5E9] hover:bg-[#dceddc] rounded-2xl p-4 border border-[#063D20]/10 hover:border-[#FFD500] hover:shadow-lg flex items-start gap-3 transition-all duration-300 md:hover:[transform:perspective(850px)_rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]"
              >
                <div className="w-10 h-10 rounded-full bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#063D20]">{ct.callTitle || 'Call Us'}</div>
                  <div className="text-xs font-bold text-[#0B5D32] mt-0.5">
                    {settings.companyPhone}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {settings.businessHours}
                  </div>
                </div>
              </a>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20, rotateY: 12, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
              transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.12, ease: EASE_SMOOTH }}
            >
              <a
                href={settings.companyEmail ? `mailto:${settings.companyEmail}` : undefined}
                className="group bg-[#E9F5E9] hover:bg-[#dceddc] rounded-2xl p-4 border border-[#063D20]/10 hover:border-[#FFD500] hover:shadow-lg flex items-start gap-3 transition-all duration-300 md:hover:[transform:perspective(850px)_rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]"
              >
                <div className="w-10 h-10 rounded-full bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#063D20]">{ct.emailTitle || 'Email Us'}</div>
                  <div className="text-xs font-bold text-[#0B5D32] mt-0.5 break-all sm:break-normal">
                    {settings.companyEmail}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{ct.emailSubtitle}</div>
                </div>
              </a>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20, rotateY: 12, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
              transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.19, ease: EASE_SMOOTH }}
            >
              <div className="group bg-[#E9F5E9] rounded-2xl p-4 border border-[#063D20]/10 hover:border-[#FFD500] hover:shadow-lg flex items-start gap-3 transition-all duration-300 md:hover:[transform:perspective(850px)_rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]">
                <div className="w-10 h-10 rounded-full bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#063D20]">{ct.officeTitle || 'Visit Us'}</div>
                  <div className="text-xs text-slate-700 mt-0.5 leading-snug">
                    {settings.companyAddress}
                  </div>
                  {settings.googleMapsDirectionsUrl && (
                    <a
                      href={settings.googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[11px] font-bold text-[#0B5D32] hover:underline mt-1"
                    >
                      Get Directions →
                    </a>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20, rotateY: 12, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
              transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.26, ease: EASE_SMOOTH }}
            >
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#E9F5E9] hover:bg-[#d8edd8] rounded-2xl p-4 border border-[#063D20]/15 hover:border-[#FFD500] hover:shadow-lg flex items-center justify-between gap-3 transition-all duration-300 group md:hover:[transform:perspective(850px)_rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
                    <WhatsAppIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#063D20]">{ct.whatsappTitle}</div>
                    <div className="text-[11px] text-slate-600">{ct.whatsappSubtitle}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#063D20] group-hover:translate-x-1 transition-transform" />
              </a>
            </motion.div>
          </div>

          {/* Center Send Us a Message Form */}
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 10, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ duration: 0.6, delay: prefersReduced ? 0 : 0.14, ease: EASE_SMOOTH }}
            className="lg:col-span-5"
          >
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden h-full flex flex-col">
              <div className="bg-gradient-to-r from-[#063D20] via-[#0B5D32] to-[#063D20] text-white px-4 py-3 sm:px-6 sm:py-3.5 border-b-2 border-[#FFD500]">
                <h2 className="text-base sm:text-lg font-extrabold">{ct.formHeading || 'Send Us a Message'}</h2>
              </div>

              <div className="p-4 sm:p-6 flex-1">
                {submitted ? (
                  <div className="text-center py-10 space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#E9F5E9] text-[#063D20] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#063D20]">
                      Enquiry Submitted Successfully
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm">
                      Thank you for contacting TARK SAFETY. Your enquiry has been sent.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      {lastWhatsappUrl && (
                        <a
                          href={lastWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-4 py-2 rounded-full text-xs shadow transition-colors"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                          <span>Open WhatsApp</span>
                        </a>
                      )}
                      {lastMailtoUrl && (
                        <a
                          href={lastMailtoUrl}
                          className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-[#063D20] font-bold px-4 py-2 rounded-full text-xs shadow-xs transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Open Email</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="bg-[#063D20] text-white font-bold px-5 py-2 rounded-full text-xs"
                      >
                        Send Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-3">
                    {serverError && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                        {serverError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                          placeholder="Full Name *"
                        />
                        {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                          placeholder="Email Address *"
                        />
                        {errors.email && (
                          <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                          placeholder="Phone Number *"
                        />
                        {errors.phone && (
                          <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          value={form.companyName}
                          onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                          placeholder="Company Name (optional)"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                      >
                        <option value="General Safety Enquiry">Product Category</option>
                        {categories.map((cat) => (
                          <option key={cat._id || cat.slug} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={form.productName}
                        onChange={(e) => setForm({ ...form, productName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                        placeholder="Product Name (optional)"
                      />
                    </div>

                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                      placeholder="Subject"
                    />

                    <div>
                      <textarea
                        rows={3}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
                        placeholder="Your Message *"
                      />
                      {errors.message && (
                        <p className="text-xs text-red-600 mt-1">{errors.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <motion.button
                        whileHover={prefersReduced ? undefined : { scale: 1.01, y: -1 }}
                        whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                        type="button"
                        onClick={() => submitEnquiry('whatsapp')}
                        disabled={Boolean(submittingChannel)}
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow transition-colors text-sm"
                      >
                        <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                        <span>
                          {submittingChannel === 'whatsapp' ? 'Sending...' : 'Send via WhatsApp'}
                        </span>
                      </motion.button>

                      <motion.button
                        whileHover={prefersReduced ? undefined : { scale: 1.01, y: -1 }}
                        whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                        type="button"
                        onClick={() => submitEnquiry('email')}
                        disabled={Boolean(submittingChannel)}
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD500] hover:bg-[#f0c800] disabled:opacity-60 text-[#063D20] font-bold py-3 rounded-xl shadow transition-colors text-sm"
                      >
                        <Mail className="w-4 h-4" />
                        <span>
                          {submittingChannel === 'email' ? 'Sending...' : 'Send via Email'}
                        </span>
                      </motion.button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right Google Maps / Office Location Card */}
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 20, rotateY: -12, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ duration: 0.6, delay: prefersReduced ? 0 : 0.2, ease: EASE_SMOOTH }}
            className="lg:col-span-4"
          >
            {(() => {
              const companyAddress = settings.companyAddress || 'Industrial Safety Park, Sector 18';
              const embedUrl = resolveGoogleMapsEmbedUrl(settings.googleMapsEmbedUrl, companyAddress);
              const directionsUrl =
                (settings.googleMapsDirectionsUrl || '').trim() ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(companyAddress)}`;

              return (
                <div className="h-full min-h-[280px] sm:min-h-[320px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
                  <div className="relative flex-1 min-h-[220px] sm:min-h-[260px] bg-[#E9F5E9]/40">
                    <iframe
                      title="TARK SAFETY Office Location"
                      src={embedUrl}
                      className="w-full h-full min-h-[220px] sm:min-h-[260px] border-0"
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  <div className="px-4 py-3 bg-[#F8FBF8] border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#063D20] truncate">TARK SAFETY</div>
                      <div className="text-[11px] text-slate-600 truncate">{companyAddress}</div>
                    </div>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#063D20] text-white text-[11px] font-bold hover:bg-[#0B5D32] transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Open Map</span>
                    </a>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        </div>
      </section>

      {/* 3. SOCIAL MEDIA & CATALOGUE CTA BAR */}
      <section ref={socialRef} className="pb-10 sm:pb-12 overflow-hidden">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8" style={{ perspective: '1100px' }}>
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 22, rotateX: 10, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.15, margin: '0px 0px -25px 0px' }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
            className="bg-[#E9F5E9] rounded-2xl px-4 py-4 sm:px-6 sm:py-5 border border-[#063D20]/10 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left"
          >
            <div>
              <h3 className="text-base font-extrabold text-[#063D20]">
                {ct.socialHeading}
              </h3>
              <p className="text-xs text-slate-600">
                {ct.socialSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <motion.a
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.04 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                href={settings.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm font-bold text-[#063D20] hover:text-[#0B5D32]"
              >
                <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-sm group-hover:brightness-110 transition-all duration-200">
                  <InstagramIcon className="w-4 h-4" />
                </span>
                <span>Instagram</span>
              </motion.a>

              <motion.a
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.04 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                href={settings.facebookUrl || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#063D20] hover:text-[#0B5D32]"
              >
                <span className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shadow-xs">
                  <FacebookIcon className="w-4 h-4" />
                </span>
                <span>Facebook</span>
              </motion.a>
            </div>

            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              className="w-full md:w-auto"
            >
              <Link
                to="/catalogue"
                className="group w-full md:w-auto inline-flex items-center justify-center gap-2 bg-[#FFD500] hover:bg-[#ffe033] text-[#063D20] font-extrabold text-sm px-6 py-2.5 rounded-full shadow-xs transition-colors"
              >
                <span>{ct.catalogueCtaText || 'Browse Catalogue'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
