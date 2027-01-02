import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit2,
  Globe,
  Home,
  Layout,
  Menu,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import ImageUploadField from '../ImageUploadField';
import {
  BRAND_FONT_STYLES,
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_CATALOGUE_CONTENT,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_FOOTER_CONTENT,
  DEFAULT_HOME_CONTENT,
  DEFAULT_NAV_LINKS,
  getBrandTextStyle,
  getTaglineTextStyle,
} from '../../config/siteConfig';
import { ICON_OPTIONS, getIconComponent } from '../../config/iconRegistry';

function IconPicker({ value, onChange, label }) {
  const PreviewIcon = getIconComponent(value);
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-[#063D20] text-[#FFD500] flex items-center justify-center flex-shrink-0">
        <PreviewIcon className="w-4 h-4" />
      </div>
      <select
        aria-label={label || 'Select icon'}
        value={value || 'ShieldCheck'}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
      >
        {ICON_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const SUB_TABS = [
  { id: 'brand', label: 'Brand & Logo', icon: Sparkles },
  { id: 'nav-footer', label: 'Navbar & Footer', icon: Menu },
  { id: 'home', label: 'Homepage Info', icon: Home },
  { id: 'catalogue', label: 'Catalogue Info', icon: ShoppingBag },
  { id: 'contact', label: 'Contact Page Info', icon: Phone },
];

export default function SiteContentManagement({ siteSettings, onSaved, notify }) {
  const [subTab, setSubTab] = useState('brand');
  const [saving, setSaving] = useState(false);

  const [brandSettings, setBrandSettings] = useState(DEFAULT_BRAND_SETTINGS);

  const [navLinks, setNavLinks] = useState(DEFAULT_NAV_LINKS);
  const [footerContent, setFooterContent] = useState(DEFAULT_FOOTER_CONTENT);
  const [homeContent, setHomeContent] = useState(DEFAULT_HOME_CONTENT);
  const [catalogueContent, setCatalogueContent] = useState(DEFAULT_CATALOGUE_CONTENT);
  const [contactContent, setContactContent] = useState(DEFAULT_CONTACT_CONTENT);
  const [contactInfo, setContactInfo] = useState({
    companyPhone: '',
    companyEmail: '',
    companyAddress: '',
    businessHours: '',
    googleMapsEmbedUrl: '',
    googleMapsDirectionsUrl: '',
    whatsappNumber: '',
    whatsappGreeting: '',
    instagramUrl: '',
    facebookUrl: '',
  });

  // Nav link form
  const [editingNavId, setEditingNavId] = useState(null);
  const [navForm, setNavForm] = useState({
    label: '',
    path: '',
    isActive: true,
    isDropdown: false,
    showInNavbar: true,
    showInFooter: true,
  });
  const [newCommitment, setNewCommitment] = useState('');
  const [editingMetricIdx, setEditingMetricIdx] = useState(null);
  const [metricForm, setMetricForm] = useState({
    icon: 'ShieldCheck',
    label: '',
    sub: '',
  });

  useEffect(() => {
    if (!siteSettings) return;
    setBrandSettings({ ...DEFAULT_BRAND_SETTINGS, ...(siteSettings.brandSettings || {}) });
    setNavLinks(
      Array.isArray(siteSettings.navLinks) && siteSettings.navLinks.length > 0
        ? [...siteSettings.navLinks].sort((a, b) => (a.order || 0) - (b.order || 0))
        : DEFAULT_NAV_LINKS
    );
    setFooterContent({ ...DEFAULT_FOOTER_CONTENT, ...(siteSettings.footerContent || {}) });
    setHomeContent({ ...DEFAULT_HOME_CONTENT, ...(siteSettings.homeContent || {}) });
    setCatalogueContent({
      ...DEFAULT_CATALOGUE_CONTENT,
      ...(siteSettings.catalogueContent || {}),
    });
    setContactContent({ ...DEFAULT_CONTACT_CONTENT, ...(siteSettings.contactContent || {}) });
    setContactInfo({
      companyPhone: siteSettings.companyPhone || '',
      companyEmail: siteSettings.companyEmail || '',
      companyAddress: siteSettings.companyAddress || '',
      businessHours: siteSettings.businessHours || '',
      googleMapsEmbedUrl: siteSettings.googleMapsEmbedUrl || '',
      googleMapsDirectionsUrl: siteSettings.googleMapsDirectionsUrl || '',
      whatsappNumber: siteSettings.whatsappNumber || '',
      whatsappGreeting: siteSettings.whatsappGreeting || '',
      instagramUrl: siteSettings.instagramUrl || '',
      facebookUrl: siteSettings.facebookUrl || '',
    });
  }, [siteSettings]);

  const persistSettings = async (patch, successMsg = 'Changes saved and published!') => {
    setSaving(true);
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      notify?.(successMsg);
      onSaved?.();
    } catch (err) {
      notify?.(err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // --- Navbar & Footer Handlers ---
  const handleSaveNavLink = async (e) => {
    e.preventDefault();
    if (!navForm.label.trim() || !navForm.path.trim()) {
      notify?.('Link label and path are required');
      return;
    }
    let nextLinks;
    if (editingNavId) {
      nextLinks = navLinks.map((item) =>
        item.id === editingNavId ? { ...item, ...navForm } : item
      );
    } else {
      nextLinks = [
        ...navLinks,
        {
          id: `nav-${Date.now()}`,
          ...navForm,
          order: navLinks.length + 1,
        },
      ];
    }
    const normalized = nextLinks.map((item, idx) => ({ ...item, order: idx + 1 }));
    setNavLinks(normalized);
    setEditingNavId(null);
    setNavForm({
      label: '',
      path: '',
      isActive: true,
      isDropdown: false,
      showInNavbar: true,
      showInFooter: true,
    });
    await persistSettings(
      { navLinks: normalized },
      editingNavId
        ? 'Navigation link updated (Navbar & Footer synced)'
        : 'Navigation link added (Navbar & Footer synced)'
    );
  };

  const handleMoveNav = async (index, dir) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= navLinks.length) return;
    const copy = [...navLinks];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const normalized = copy.map((item, idx) => ({ ...item, order: idx + 1 }));
    setNavLinks(normalized);
    await persistSettings({ navLinks: normalized }, 'Navigation & Footer order updated');
  };

  const handleDeleteNav = async (id) => {
    if (!window.confirm('Delete this navigation link from Navbar and Footer?')) return;
    const normalized = navLinks
      .filter((item) => item.id !== id)
      .map((item, idx) => ({ ...item, order: idx + 1 }));
    setNavLinks(normalized);
    await persistSettings({ navLinks: normalized }, 'Navigation link removed');
  };

  const handleToggleNavField = async (id, field) => {
    const normalized = navLinks.map((item) =>
      item.id === id ? { ...item, [field]: item[field] === false ? true : !item[field] } : item
    );
    setNavLinks(normalized);
    await persistSettings({ navLinks: normalized }, 'Navigation visibility updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#E9F5E9] text-[#063D20] flex items-center justify-center">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#063D20]">
              Site Content, Navbar &amp; Footer Manager
            </h2>
            <p className="text-xs text-slate-600">
              Manage Navbar &amp; Footer links (auto-synced), Homepage sections, Catalogue headings,
              and Contact page info.
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                active
                  ? 'bg-[#063D20] text-[#FFD500] shadow-sm'
                  : 'bg-white text-[#063D20] border border-slate-200 hover:bg-[#F0F8F0]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 0. BRAND & LOGO CRUD */}
      {subTab === 'brand' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#063D20]">
                  Logo Image, Name &amp; Typography
                </h3>
                <p className="text-xs text-slate-500">
                  Updates automatically in Navbar, Footer, About watermark, Login, and Admin sidebar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBrandSettings(DEFAULT_BRAND_SETTINGS)}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>
            </div>

            <ImageUploadField
              label="Brand Logo Image"
              value={brandSettings.logoUrl}
              maxWidth={512}
              placeholder="https://res.cloudinary.com/..."
              onChange={(url) => setBrandSettings({ ...brandSettings, logoUrl: url })}
            />

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-600">
                Logo Background Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="color"
                  value={brandSettings.logoBgColor || '#063D20'}
                  onChange={(e) =>
                    setBrandSettings({ ...brandSettings, logoBgColor: e.target.value })
                  }
                  className="w-10 h-10 rounded-xl border border-slate-300 cursor-pointer p-0.5 bg-white"
                  aria-label="Pick logo background color"
                />
                <input
                  type="text"
                  value={brandSettings.logoBgColor || '#063D20'}
                  onChange={(e) =>
                    setBrandSettings({ ...brandSettings, logoBgColor: e.target.value })
                  }
                  placeholder="#063D20"
                  className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold uppercase"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    '#063D20',
                    '#042915',
                    '#0B5D32',
                    '#FFD500',
                    '#F59E0B',
                    '#FFFFFF',
                    '#F0F8F0',
                    '#0F172A',
                    '#1E293B',
                    '#0F294A',
                    '#B91C1C',
                    '#E0F2FE',
                  ].map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() =>
                        setBrandSettings({ ...brandSettings, logoBgColor: swatch })
                      }
                      title={`Use ${swatch}`}
                      style={{ backgroundColor: swatch }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                        (brandSettings.logoBgColor || '').toLowerCase() === swatch.toLowerCase()
                          ? 'border-[#063D20] ring-2 ring-[#FFD500]'
                          : 'border-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Logo Inner Padding ({Number(brandSettings.logoPadding ?? 3)}px)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={Number(brandSettings.logoPadding ?? 3)}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, logoPadding: Number(e.target.value) })
                    }
                    className="w-full accent-[#063D20]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Logo Image Fit
                  </label>
                  <select
                    value={brandSettings.logoFit || 'contain'}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, logoFit: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="contain">Contain (Show Background)</option>
                    <option value="cover">Cover (Fill Circle)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Logo Name *
                </label>
                <input
                  type="text"
                  value={brandSettings.brandName}
                  onChange={(e) =>
                    setBrandSettings({ ...brandSettings, brandName: e.target.value })
                  }
                  placeholder="TARK SAFETY"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Tagline (optional)
                </label>
                <input
                  type="text"
                  value={brandSettings.brandTagline}
                  onChange={(e) =>
                    setBrandSettings({ ...brandSettings, brandTagline: e.target.value })
                  }
                  placeholder="SAFETY COMES FIRST"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F0F8F0]/60 border border-[#063D20]/10 p-4 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                Logo Name Typography
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Logo Font Size ({brandSettings.fontSize || 22}px)
                  </label>
                  <input
                    type="range"
                    min={14}
                    max={34}
                    step={1}
                    value={Number(brandSettings.fontSize) || 22}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, fontSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#063D20] mt-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Logo Font Style
                  </label>
                  <select
                    value={brandSettings.fontStyle || 'modern'}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, fontStyle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {Object.entries(BRAND_FONT_STYLES).map(([key, preset]) => (
                      <option key={key} value={key}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Logo Font Weight
                  </label>
                  <select
                    value={brandSettings.fontWeight || 'extrabold'}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, fontWeight: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="semibold">Semi Bold (600)</option>
                    <option value="bold">Bold (700)</option>
                    <option value="extrabold">Extra Bold (800)</option>
                    <option value="black">Black (900)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F0F8F0]/60 border border-[#063D20]/10 p-4 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                Tagline Typography
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tagline Font Size ({brandSettings.taglineFontSize || 11}px)
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={20}
                    step={1}
                    value={Number(brandSettings.taglineFontSize) || 11}
                    onChange={(e) =>
                      setBrandSettings({
                        ...brandSettings,
                        taglineFontSize: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#063D20] mt-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tagline Font Style
                  </label>
                  <select
                    value={brandSettings.taglineFontStyle || 'modern'}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, taglineFontStyle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {Object.entries(BRAND_FONT_STYLES).map(([key, preset]) => (
                      <option key={key} value={key}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tagline Font Weight
                  </label>
                  <select
                    value={brandSettings.taglineFontWeight || 'bold'}
                    onChange={(e) =>
                      setBrandSettings({ ...brandSettings, taglineFontWeight: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="medium">Medium (500)</option>
                    <option value="semibold">Semi Bold (600)</option>
                    <option value="bold">Bold (700)</option>
                    <option value="extrabold">Extra Bold (800)</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                persistSettings(
                  { brandSettings },
                  'Brand logo & typography updated across all pages!'
                )
              }
              className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-xs"
            >
              <Save className="w-4 h-4 text-[#FFD500]" />
              <span>Save Brand &amp; Logo</span>
            </button>
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Navbar Live Preview
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
                <div
                  style={{
                    backgroundColor: brandSettings.logoBgColor || '#063D20',
                    padding: `${Number(brandSettings.logoPadding ?? 3)}px`,
                  }}
                  className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#063D20] flex-shrink-0"
                >
                  <img
                    src={brandSettings.logoUrl || ''}
                    alt={brandSettings.brandName}
                    className={`w-full h-full rounded-full ${
                      brandSettings.logoFit === 'cover' ? 'object-cover' : 'object-contain'
                    }`}
                  />
                </div>
                <div className="flex flex-col leading-none">
                  <span style={getBrandTextStyle(brandSettings)} className="text-[#063D20]">
                    {brandSettings.brandName || 'TARK SAFETY'}
                  </span>
                  {brandSettings.brandTagline && (
                    <span
                      style={getTaglineTextStyle(brandSettings)}
                      className="text-[#063D20] uppercase mt-1"
                    >
                      {brandSettings.brandTagline}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#063D20] rounded-2xl p-5 shadow-2xs space-y-3 text-white">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FFD500]">
                Footer Live Preview
              </div>
              <div className="p-4 rounded-xl border border-white/15 bg-[#042915]/50 flex items-center gap-3.5">
                <div
                  style={{
                    backgroundColor: brandSettings.logoBgColor || '#042915',
                    padding: `${Number(brandSettings.logoPadding ?? 3)}px`,
                  }}
                  className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#FFD500] flex-shrink-0"
                >
                  <img
                    src={brandSettings.logoUrl || ''}
                    alt={brandSettings.brandName}
                    className={`w-full h-full rounded-full ${
                      brandSettings.logoFit === 'cover' ? 'object-cover' : 'object-contain'
                    }`}
                  />
                </div>
                <div>
                  <div style={getBrandTextStyle(brandSettings)} className="text-white">
                    {brandSettings.brandName || 'TARK SAFETY'}
                  </div>
                  {brandSettings.brandTagline && (
                    <div
                      style={getTaglineTextStyle(brandSettings)}
                      className="text-[#FFD500] uppercase mt-0.5"
                    >
                      {brandSettings.brandTagline}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. NAVBAR & FOOTER */}
      {subTab === 'nav-footer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add/Edit Nav Link */}
          <form
            onSubmit={handleSaveNavLink}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 shadow-2xs h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#063D20]">
                {editingNavId ? 'Edit Navigation Link' : 'Add Navigation Link'}
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E9F5E9] text-[#063D20]">
                Auto-syncs Footer
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Link Label *</label>
              <input
                type="text"
                value={navForm.label}
                onChange={(e) => setNavForm({ ...navForm, label: e.target.value })}
                placeholder="e.g. Home, Catalogue, About Us"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Route Path or URL *
              </label>
              <input
                type="text"
                value={navForm.path}
                onChange={(e) => setNavForm({ ...navForm, path: e.target.value })}
                placeholder="e.g. /about or https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs font-semibold text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={navForm.isActive}
                  onChange={(e) => setNavForm({ ...navForm, isActive: e.target.checked })}
                />
                <span>Active</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={navForm.isDropdown}
                  onChange={(e) => setNavForm({ ...navForm, isDropdown: e.target.checked })}
                />
                <span>Categories Dropdown</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={navForm.showInNavbar}
                  onChange={(e) => setNavForm({ ...navForm, showInNavbar: e.target.checked })}
                />
                <span>Show in Navbar</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={navForm.showInFooter}
                  onChange={(e) => setNavForm({ ...navForm, showInFooter: e.target.checked })}
                />
                <span>Show in Footer</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm py-2.5 rounded-xl"
              >
                <Plus className="w-4 h-4 text-[#FFD500]" />
                <span>{editingNavId ? 'Update Link' : 'Add Link'}</span>
              </button>
              {editingNavId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNavId(null);
                    setNavForm({
                      label: '',
                      path: '',
                      isActive: true,
                      isDropdown: false,
                      showInNavbar: true,
                      showInFooter: true,
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Nav Links List + Reorder */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
              <h3 className="text-base font-extrabold text-[#063D20]">
                Navbar &amp; Footer Quick Links ({navLinks.length})
              </h3>
              <div className="space-y-2.5">
                {navLinks.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-[#F9FCF9]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-[#063D20] text-[#FFD500]">
                          #{idx + 1}
                        </span>
                        <span className="font-bold text-sm text-[#063D20]">{item.label}</span>
                        <span className="text-xs text-slate-500">{item.path}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleToggleNavField(item.id, 'isActive')}
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            item.isActive !== false
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.isActive !== false ? 'Active' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleNavField(item.id, 'showInNavbar')}
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            item.showInNavbar !== false
                              ? 'bg-blue-50 text-blue-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          Navbar: {item.showInNavbar !== false ? 'Yes' : 'No'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleNavField(item.id, 'showInFooter')}
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            item.showInFooter !== false
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          Footer: {item.showInFooter !== false ? 'Yes' : 'No'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0 || saving}
                        onClick={() => handleMoveNav(idx, -1)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-40"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === navLinks.length - 1 || saving}
                        onClick={() => handleMoveNav(idx, 1)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-40"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNavId(item.id);
                          setNavForm({
                            label: item.label,
                            path: item.path,
                            isActive: item.isActive !== false,
                            isDropdown: Boolean(item.isDropdown),
                            showInNavbar: item.showInNavbar !== false,
                            showInFooter: item.showInFooter !== false,
                          });
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#FFD500]/30 text-[#063D20]"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNav(item.id)}
                        className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Info CRUD */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
              <h3 className="text-base font-extrabold text-[#063D20]">Footer Content</h3>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Footer Brand Description
                </label>
                <textarea
                  rows={2}
                  value={footerContent.description}
                  onChange={(e) =>
                    setFooterContent({ ...footerContent, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Commitment Column Title
                  </label>
                  <input
                    type="text"
                    value={footerContent.commitmentTitle}
                    onChange={(e) =>
                      setFooterContent({ ...footerContent, commitmentTitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Footer Tagline
                  </label>
                  <input
                    type="text"
                    value={footerContent.tagline}
                    onChange={(e) =>
                      setFooterContent({ ...footerContent, tagline: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Copyright Text
                </label>
                <input
                  type="text"
                  value={footerContent.copyrightText}
                  onChange={(e) =>
                    setFooterContent({ ...footerContent, copyrightText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#F0F8F0]/60 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#063D20] uppercase tracking-wider">
                    Developed By Credit (Footer)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFooterContent({
                          ...footerContent,
                          developedByText: DEFAULT_FOOTER_CONTENT.developedByText,
                          developedByUrl: DEFAULT_FOOTER_CONTENT.developedByUrl,
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Default</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFooterContent({
                          ...footerContent,
                          developedByText: '',
                          developedByUrl: '',
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear / Hide</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Developed By Text
                    </label>
                    <input
                      type="text"
                      value={footerContent.developedByText ?? ''}
                      onChange={(e) =>
                        setFooterContent({ ...footerContent, developedByText: e.target.value })
                      }
                      placeholder="Developed by Mythisoft Innovation Pvt Ltd"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Developed By Link (optional)
                    </label>
                    <input
                      type="text"
                      value={footerContent.developedByUrl ?? ''}
                      onChange={(e) =>
                        setFooterContent({ ...footerContent, developedByUrl: e.target.value })
                      }
                      placeholder="https://mythisoft.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Footer Commitment Bullet Points
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {(footerContent.commitmentItems || []).map((ci, idx) => (
                    <span
                      key={`${ci}-${idx}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#F0F8F0] text-[#063D20] border border-[#063D20]/15"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0B5D32]" />
                      {ci}
                      <button
                        type="button"
                        onClick={() =>
                          setFooterContent({
                            ...footerContent,
                            commitmentItems: footerContent.commitmentItems.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-red-500 hover:text-red-700 ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCommitment}
                    onChange={(e) => setNewCommitment(e.target.value)}
                    placeholder="Add commitment bullet..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCommitment.trim()) return;
                      setFooterContent({
                        ...footerContent,
                        commitmentItems: [
                          ...(footerContent.commitmentItems || []),
                          newCommitment.trim(),
                        ],
                      });
                      setNewCommitment('');
                    }}
                    className="px-4 py-1.5 rounded-xl bg-[#063D20] text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => persistSettings({ footerContent }, 'Footer content updated')}
                className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-5 py-2.5 rounded-xl"
              >
                <Save className="w-4 h-4 text-[#FFD500]" />
                <span>Save Footer Content</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. HOMEPAGE INFO */}
      {subTab === 'home' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Product Categories Heading
              </label>
              <input
                type="text"
                value={homeContent.categoriesHeading}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, categoriesHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Industries Section Heading
              </label>
              <input
                type="text"
                value={homeContent.industriesHeading}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, industriesHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Featured Products Eyebrow
              </label>
              <input
                type="text"
                value={homeContent.featuredEyebrow}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, featuredEyebrow: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Featured Products Heading
              </label>
              <input
                type="text"
                value={homeContent.featuredHeading}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, featuredHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Partner Brands Small Heading
              </label>
              <input
                type="text"
                value={homeContent.partnersEyebrow}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, partnersEyebrow: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Partner Brands Main Heading
              </label>
              <input
                type="text"
                value={homeContent.partnersHeading}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, partnersHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {/* Why Choose Section (Full CRUD + Icons) */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#063D20] uppercase tracking-wider">
                  Why Choose TARK SAFETY Section (Text &amp; Icons)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit heading, button, badge, and add/edit/reorder/remove feature items with icons.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setHomeContent({
                      ...homeContent,
                      whyCards: [
                        ...(homeContent.whyCards || []),
                        { icon: 'ShieldCheck', title: 'New Feature', subtitle: 'Short description' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 bg-[#E9F5E9] hover:bg-[#d7eed7] text-[#063D20] text-xs font-bold px-3 py-1.5 rounded-lg border border-[#063D20]/15"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Feature</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => persistSettings({ homeContent }, 'Why Choose section saved!')}
                  className="inline-flex items-center gap-1.5 bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-extrabold px-3.5 py-1.5 rounded-lg shadow-xs disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 text-[#FFD500]" />
                  <span>Save Why Choose</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={homeContent.whyHeading ?? DEFAULT_HOME_CONTENT.whyHeading}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, whyHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Button Text</label>
                <input
                  type="text"
                  value={homeContent.whyButtonText ?? DEFAULT_HOME_CONTENT.whyButtonText}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, whyButtonText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Logo Badge Text
                </label>
                <input
                  type="text"
                  value={homeContent.whyBadgeText ?? DEFAULT_HOME_CONTENT.whyBadgeText}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, whyBadgeText: e.target.value })
                  }
                  placeholder="Trusted PPE Partner"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(homeContent.whyCards || []).map((card, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#F0F8F0]/70 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-[#063D20]">
                      Feature {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...homeContent.whyCards];
                          const [moved] = next.splice(idx, 1);
                          next.splice(idx - 1, 0, moved);
                          setHomeContent({ ...homeContent, whyCards: next });
                        }}
                        className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (homeContent.whyCards || []).length - 1}
                        onClick={() => {
                          const next = [...homeContent.whyCards];
                          const [moved] = next.splice(idx, 1);
                          next.splice(idx + 1, 0, moved);
                          setHomeContent({ ...homeContent, whyCards: next });
                        }}
                        className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHomeContent({
                            ...homeContent,
                            whyCards: homeContent.whyCards.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50"
                        title="Delete Feature"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <IconPicker
                    label={`Why Choose Feature ${idx + 1} Icon`}
                    value={card.icon || 'ShieldCheck'}
                    onChange={(icon) => {
                      const next = [...homeContent.whyCards];
                      next[idx] = { ...next[idx], icon };
                      setHomeContent({ ...homeContent, whyCards: next });
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Title"
                    value={card.title}
                    onChange={(e) => {
                      const next = [...homeContent.whyCards];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setHomeContent({ ...homeContent, whyCards: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle"
                    value={card.subtitle}
                    onChange={(e) => {
                      const next = [...homeContent.whyCards];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setHomeContent({ ...homeContent, whyCards: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* About TARK SAFETY Section (Homepage Who We Are) */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#063D20] uppercase tracking-wider">
                  About TARK SAFETY Section (Homepage &ldquo;Who We Are&rdquo;)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit the badge, heading, paragraphs, button label, and image shown in the homepage About section.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const nextHomeContent = {
                      ...homeContent,
                      aboutEyebrow: DEFAULT_HOME_CONTENT.aboutEyebrow,
                      aboutHeading: DEFAULT_HOME_CONTENT.aboutHeading,
                      aboutParagraph1: DEFAULT_HOME_CONTENT.aboutParagraph1,
                      aboutParagraph2: DEFAULT_HOME_CONTENT.aboutParagraph2,
                      aboutImage: DEFAULT_HOME_CONTENT.aboutImage,
                      aboutButtonText: DEFAULT_HOME_CONTENT.aboutButtonText,
                    };
                    setHomeContent(nextHomeContent);
                    await persistSettings(
                      { homeContent: nextHomeContent },
                      'Homepage About section reset to default!'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    persistSettings({ homeContent }, 'Homepage About section saved!')
                  }
                  className="inline-flex items-center gap-1.5 bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-extrabold px-3.5 py-1.5 rounded-lg shadow-xs disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 text-[#FFD500]" />
                  <span>Save About Section</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Eyebrow Badge
                </label>
                <input
                  type="text"
                  value={homeContent.aboutEyebrow ?? DEFAULT_HOME_CONTENT.aboutEyebrow}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutEyebrow: e.target.value })
                  }
                  placeholder="Who We Are"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={homeContent.aboutHeading ?? DEFAULT_HOME_CONTENT.aboutHeading}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutHeading: e.target.value })
                  }
                  placeholder="About TARK SAFETY"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Button Text
                </label>
                <input
                  type="text"
                  value={homeContent.aboutButtonText ?? DEFAULT_HOME_CONTENT.aboutButtonText}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutButtonText: e.target.value })
                  }
                  placeholder="Learn More"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Paragraph 1
                </label>
                <textarea
                  rows={3}
                  value={homeContent.aboutParagraph1 ?? DEFAULT_HOME_CONTENT.aboutParagraph1}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutParagraph1: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Paragraph 2
                </label>
                <textarea
                  rows={3}
                  value={homeContent.aboutParagraph2 ?? DEFAULT_HOME_CONTENT.aboutParagraph2}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutParagraph2: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageUploadField
                label="About Section Image"
                value={homeContent.aboutImage ?? DEFAULT_HOME_CONTENT.aboutImage}
                maxWidth={1200}
                placeholder="https://res.cloudinary.com/..."
                onChange={(url) => setHomeContent({ ...homeContent, aboutImage: url })}
              />
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Image Floating Badge Text
                </label>
                <input
                  type="text"
                  value={homeContent.aboutImageBadge ?? DEFAULT_HOME_CONTENT.aboutImageBadge}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, aboutImageBadge: e.target.value })
                  }
                  placeholder="Safety Comes First • Built to Protect"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* About Highlight Chips (Icons + Labels) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#063D20]">
                  About Highlight Chips (Icons &amp; Labels)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setHomeContent({
                      ...homeContent,
                      aboutHighlights: [
                        ...(homeContent.aboutHighlights || []),
                        { icon: 'CheckCircle2', label: 'New Highlight' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 bg-[#E9F5E9] hover:bg-[#d7eed7] text-[#063D20] text-xs font-bold px-2.5 py-1 rounded-lg border border-[#063D20]/15"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Chip</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(homeContent.aboutHighlights || []).map((chip, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#F0F8F0]/70 border border-slate-200 flex items-center gap-2"
                  >
                    <div className="flex-1 space-y-2">
                      <IconPicker
                        label={`About Chip ${idx + 1} Icon`}
                        value={chip.icon || 'CheckCircle2'}
                        onChange={(icon) => {
                          const next = [...homeContent.aboutHighlights];
                          next[idx] = { ...next[idx], icon };
                          setHomeContent({ ...homeContent, aboutHighlights: next });
                        }}
                      />
                      <input
                        type="text"
                        value={chip.label}
                        onChange={(e) => {
                          const next = [...homeContent.aboutHighlights];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setHomeContent({ ...homeContent, aboutHighlights: next });
                        }}
                        placeholder="Chip label"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setHomeContent({
                          ...homeContent,
                          aboutHighlights: homeContent.aboutHighlights.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      title="Delete Chip"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Commitment & Testimonials & CTA */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#063D20] uppercase tracking-wider">
              Our Commitment, Testimonials &amp; Consultation CTA
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Commitment Eyebrow
                </label>
                <input
                  type="text"
                  value={homeContent.commitmentEyebrow}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, commitmentEyebrow: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Commitment Heading
                </label>
                <input
                  type="text"
                  value={homeContent.commitmentHeading}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, commitmentHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Testimonials Heading
                </label>
                <input
                  type="text"
                  value={homeContent.testimonialsHeading}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, testimonialsHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#063D20]">
                Commitment Cards (Icons &amp; Text)
              </span>
              <button
                type="button"
                onClick={() =>
                  setHomeContent({
                    ...homeContent,
                    commitmentCards: [
                      ...(homeContent.commitmentCards || []),
                      { icon: 'ShieldCheck', title: 'New Commitment', desc: 'Short tagline' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 bg-[#E9F5E9] hover:bg-[#d7eed7] text-[#063D20] text-xs font-bold px-2.5 py-1 rounded-lg border border-[#063D20]/15"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Commitment</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(homeContent.commitmentCards || []).map((card, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#F0F8F0]/70 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-bold text-[#063D20]">Commitment {idx + 1}</div>
                    <button
                      type="button"
                      onClick={() =>
                        setHomeContent({
                          ...homeContent,
                          commitmentCards: homeContent.commitmentCards.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      title="Delete Commitment"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <IconPicker
                    label={`Commitment ${idx + 1} Icon`}
                    value={card.icon || 'CheckCircle2'}
                    onChange={(icon) => {
                      const next = [...homeContent.commitmentCards];
                      next[idx] = { ...next[idx], icon };
                      setHomeContent({ ...homeContent, commitmentCards: next });
                    }}
                  />
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => {
                      const next = [...homeContent.commitmentCards];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setHomeContent({ ...homeContent, commitmentCards: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  />
                  <textarea
                    rows={2}
                    value={card.desc}
                    onChange={(e) => {
                      const next = [...homeContent.commitmentCards];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setHomeContent({ ...homeContent, commitmentCards: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              ))}
            </div>

            {/* Expert Assistance Card CRUD */}
            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#063D20] uppercase tracking-wider">
                    Expert Assistance Card (Icons &amp; Highlights)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit heading, main icon, description, button, and the 4 key highlight items.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHomeContent({
                        ...homeContent,
                        expertHighlights: [
                          ...(homeContent.expertHighlights || []),
                          {
                            icon: 'ShieldCheck',
                            title: 'New Highlight',
                            desc: 'Short description',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#E9F5E9] hover:bg-[#d7eed7] text-[#063D20] text-xs font-bold px-3 py-1.5 rounded-lg border border-[#063D20]/15"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Highlight</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      persistSettings({ homeContent }, 'Expert Assistance card saved!')
                    }
                    className="inline-flex items-center gap-1.5 bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-extrabold px-3.5 py-1.5 rounded-lg shadow-xs disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 text-[#FFD500]" />
                    <span>Save Expert Card</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Card Heading
                  </label>
                  <input
                    type="text"
                    value={homeContent.expertHeading ?? DEFAULT_HOME_CONTENT.expertHeading}
                    onChange={(e) =>
                      setHomeContent({ ...homeContent, expertHeading: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Main Card Icon
                  </label>
                  <IconPicker
                    label="Expert Assistance Main Icon"
                    value={homeContent.expertIcon ?? DEFAULT_HOME_CONTENT.expertIcon}
                    onChange={(expertIcon) =>
                      setHomeContent({ ...homeContent, expertIcon })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={homeContent.expertButtonText ?? DEFAULT_HOME_CONTENT.expertButtonText}
                    onChange={(e) =>
                      setHomeContent({ ...homeContent, expertButtonText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    CTA Button Link
                  </label>
                  <input
                    type="text"
                    value={homeContent.expertButtonUrl ?? DEFAULT_HOME_CONTENT.expertButtonUrl}
                    onChange={(e) =>
                      setHomeContent({ ...homeContent, expertButtonUrl: e.target.value })
                    }
                    placeholder="/contact"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Description (2 lines)
                </label>
                <textarea
                  rows={2}
                  value={homeContent.expertDescription ?? DEFAULT_HOME_CONTENT.expertDescription}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, expertDescription: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(homeContent.expertHighlights || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#F0F8F0]/70 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#063D20]">
                        Highlight {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setHomeContent({
                            ...homeContent,
                            expertHighlights: homeContent.expertHighlights.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-1 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50"
                        title="Delete Highlight"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <IconPicker
                      label={`Expert Highlight ${idx + 1} Icon`}
                      value={item.icon || 'ShieldCheck'}
                      onChange={(icon) => {
                        const next = [...homeContent.expertHighlights];
                        next[idx] = { ...next[idx], icon };
                        setHomeContent({ ...homeContent, expertHighlights: next });
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Title"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...homeContent.expertHighlights];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setHomeContent({ ...homeContent, expertHighlights: next });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description"
                      value={item.desc}
                      onChange={(e) => {
                        const next = [...homeContent.expertHighlights];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        setHomeContent({ ...homeContent, expertHighlights: next });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">CTA Eyebrow</label>
                <input
                  type="text"
                  value={homeContent.ctaEyebrow}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, ctaEyebrow: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  CTA Button Text
                </label>
                <input
                  type="text"
                  value={homeContent.ctaButtonText}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, ctaButtonText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">CTA Heading</label>
                <input
                  type="text"
                  value={homeContent.ctaHeading}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, ctaHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  CTA Description
                </label>
                <input
                  type="text"
                  value={homeContent.ctaDescription}
                  onChange={(e) =>
                    setHomeContent({ ...homeContent, ctaDescription: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Hero Banner Highlight Cards CRUD (No Numbers/Counts) */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#063D20] uppercase tracking-wider">
                Hero Banner Highlight Cards (Under Banner)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Add, edit, reorder, or remove the highlight cards shown under the homepage banner.
                Click <strong>Save Homepage Content</strong> below to publish.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#F0F8F0]/60 border border-[#063D20]/10 rounded-xl p-3.5">
              <select
                value={metricForm.icon}
                onChange={(e) => setMetricForm({ ...metricForm, icon: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="Layers">Layers (Categories)</option>
                <option value="ShieldCheck">Shield Check (Safety)</option>
                <option value="HardHat">Hard Hat (Head Protection)</option>
                <option value="Eye">Eye (Vision / Goggles)</option>
                <option value="Hand">Hand (Gloves / Grip)</option>
                <option value="Headphones">Headphones (Hearing)</option>
                <option value="Wind">Wind (Respiratory)</option>
                <option value="Flame">Flame (Fire / Heat Safety)</option>
                <option value="Zap">Zap (Electrical Safety)</option>
                <option value="Factory">Factory (Manufacturing)</option>
                <option value="Building2">Building (Enterprise)</option>
                <option value="Wrench">Wrench (Engineering)</option>
                <option value="Truck">Truck (Delivery / Logistics)</option>
                <option value="PackageCheck">Package Check (Stock)</option>
                <option value="Award">Award (Quality)</option>
                <option value="BadgeCheck">Badge Check (Verified)</option>
                <option value="CheckCircle2">Check Circle (Compliance)</option>
                <option value="HeartHandshake">Handshake (Partnership)</option>
                <option value="Users">Users (Workforce)</option>
                <option value="Star">Star (Excellence)</option>
                <option value="Globe">Globe (Nationwide)</option>
                <option value="Clock">Clock (Timely Support)</option>
                <option value="Sparkles">Sparkles (Innovation)</option>
                <option value="Lock">Lock (Workplace Security)</option>
                <option value="Compass">Compass (Guidance)</option>
              </select>
              <input
                type="text"
                placeholder="Card Title *"
                value={metricForm.label}
                onChange={(e) => setMetricForm({ ...metricForm, label: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              />
              <input
                type="text"
                placeholder="Short Subtitle"
                value={metricForm.sub}
                onChange={(e) => setMetricForm({ ...metricForm, sub: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (!metricForm.label.trim()) {
                      notify?.('Card Title is required');
                      return;
                    }
                    const currentMetrics = Array.isArray(homeContent.metrics)
                      ? homeContent.metrics
                      : [];
                    let nextMetrics;
                    if (editingMetricIdx !== null) {
                      nextMetrics = currentMetrics.map((m, i) =>
                        i === editingMetricIdx
                          ? {
                              ...m,
                              id: m.id || `m-${Date.now()}`,
                              icon: metricForm.icon,
                              label: metricForm.label.trim(),
                              sub: metricForm.sub.trim(),
                            }
                          : m
                      );
                      setEditingMetricIdx(null);
                    } else {
                      nextMetrics = [
                        ...currentMetrics,
                        {
                          id: `m-${Date.now()}`,
                          icon: metricForm.icon,
                          label: metricForm.label.trim(),
                          sub: metricForm.sub.trim(),
                        },
                      ];
                    }
                    const nextHomeContent = { ...homeContent, metrics: nextMetrics };
                    setHomeContent(nextHomeContent);
                    setMetricForm({ icon: 'ShieldCheck', label: '', sub: '' });
                    await persistSettings(
                      { homeContent: nextHomeContent },
                      editingMetricIdx !== null
                        ? 'Highlight card updated on Homepage!'
                        : 'Highlight card added to Homepage!'
                    );
                  }}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold disabled:opacity-50"
                >
                  {editingMetricIdx !== null ? 'Update & Save' : '+ Add & Save'}
                </button>
                {editingMetricIdx !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMetricIdx(null);
                      setMetricForm({ icon: 'ShieldCheck', label: '', sub: '' });
                    }}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(homeContent.metrics || []).map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#0B5D32]">{m.icon}</div>
                    <div className="text-xs font-extrabold text-[#063D20] truncate">{m.label}</div>
                    <div className="text-[11px] text-slate-500 truncate">{m.sub}</div>
                  </div>
                  <div className="flex items-center gap-1 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={idx === 0 || saving}
                      onClick={async () => {
                        const copy = [...homeContent.metrics];
                        const [moved] = copy.splice(idx, 1);
                        copy.splice(idx - 1, 0, moved);
                        const nextHomeContent = { ...homeContent, metrics: copy };
                        setHomeContent(nextHomeContent);
                        await persistSettings(
                          { homeContent: nextHomeContent },
                          'Highlight card order updated!'
                        );
                      }}
                      className="p-1 rounded border border-slate-200 disabled:opacity-35"
                      title="Move Left / Up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (homeContent.metrics || []).length - 1 || saving}
                      onClick={async () => {
                        const copy = [...homeContent.metrics];
                        const [moved] = copy.splice(idx, 1);
                        copy.splice(idx + 1, 0, moved);
                        const nextHomeContent = { ...homeContent, metrics: copy };
                        setHomeContent(nextHomeContent);
                        await persistSettings(
                          { homeContent: nextHomeContent },
                          'Highlight card order updated!'
                        );
                      }}
                      className="p-1 rounded border border-slate-200 disabled:opacity-35"
                      title="Move Right / Down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMetricIdx(idx);
                        setMetricForm({
                          icon: m.icon || 'ShieldCheck',
                          label: m.label || '',
                          sub: m.sub || '',
                        });
                      }}
                      className="p-1 rounded border border-slate-200 text-[#063D20] hover:bg-[#FFD500]/30"
                      title="Edit Card"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        const nextHomeContent = {
                          ...homeContent,
                          metrics: homeContent.metrics.filter((_, i) => i !== idx),
                        };
                        setHomeContent(nextHomeContent);
                        await persistSettings(
                          { homeContent: nextHomeContent },
                          'Highlight card deleted!'
                        );
                      }}
                      className="p-1 rounded border border-red-200 text-red-600 hover:bg-red-50"
                      title="Delete Card"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => persistSettings({ homeContent }, 'Homepage content updated!')}
            className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-xs"
          >
            <Save className="w-4 h-4 text-[#FFD500]" />
            <span>Save Homepage Content</span>
          </button>
        </div>
      )}

      {/* 3. CATALOGUE INFO */}
      {subTab === 'catalogue' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F0F8F0] border border-[#063D20]/15 text-xs text-[#063D20]">
            Tip: To change the display order of Categories or Products in the Catalogue, use the{' '}
            <strong>Categories</strong> and <strong>Products</strong> tabs in the Admin sidebar.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Sidebar Title
              </label>
              <input
                type="text"
                value={catalogueContent.sidebarTitle}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, sidebarTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Showcase Heading
              </label>
              <input
                type="text"
                value={catalogueContent.showcaseHeading}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, showcaseHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Showcase Subtitle
              </label>
              <input
                type="text"
                value={catalogueContent.showcaseSubtitle}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, showcaseSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Line 1
              </label>
              <input
                type="text"
                value={catalogueContent.promoTitleLine1}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoTitleLine1: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Line 2 (Yellow)
              </label>
              <input
                type="text"
                value={catalogueContent.promoTitleLine2}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoTitleLine2: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Short Description
              </label>
              <input
                type="text"
                value={catalogueContent.promoSubtitle ?? DEFAULT_CATALOGUE_CONTENT.promoSubtitle}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Button Text
              </label>
              <input
                type="text"
                value={catalogueContent.promoButtonText}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoButtonText: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Badge Text
              </label>
              <input
                type="text"
                value={catalogueContent.promoBadgeText ?? DEFAULT_CATALOGUE_CONTENT.promoBadgeText}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoBadgeText: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Bottom Promo Button Link
              </label>
              <input
                type="text"
                placeholder="/contact"
                value={catalogueContent.promoButtonUrl ?? DEFAULT_CATALOGUE_CONTENT.promoButtonUrl}
                onChange={(e) =>
                  setCatalogueContent({ ...catalogueContent, promoButtonUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField
                label="Bottom Promo Card Image (Recommended: 1200 x 675 px, 16:9)"
                value={catalogueContent.promoImage ?? DEFAULT_CATALOGUE_CONTENT.promoImage}
                maxWidth={1200}
                placeholder="https://res.cloudinary.com/..."
                onChange={(url) => setCatalogueContent({ ...catalogueContent, promoImage: url })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#063D20]">
                <input
                  type="checkbox"
                  checked={catalogueContent.promoEnabled !== false}
                  onChange={(e) =>
                    setCatalogueContent({ ...catalogueContent, promoEnabled: e.target.checked })
                  }
                />
                Show &ldquo;Work Safe. Live Better.&rdquo; Promo Card on Catalogue Page
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => persistSettings({ catalogueContent }, 'Catalogue page info updated!')}
            className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-6 py-2.5 rounded-xl"
          >
            <Save className="w-4 h-4 text-[#FFD500]" />
            <span>Save Catalogue Info</span>
          </button>
        </div>
      )}

      {/* 4. CONTACT PAGE INFO */}
      {subTab === 'contact' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Company Phone</label>
              <input
                type="text"
                value={contactInfo.companyPhone}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, companyPhone: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Company Email</label>
              <input
                type="email"
                value={contactInfo.companyEmail}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, companyEmail: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Business Hours</label>
              <input
                type="text"
                value={contactInfo.businessHours}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, businessHours: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Office Address</label>
              <input
                type="text"
                value={contactInfo.companyAddress}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, companyAddress: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={contactInfo.whatsappNumber}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, whatsappNumber: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                WhatsApp Greeting
              </label>
              <input
                type="text"
                value={contactInfo.whatsappGreeting}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, whatsappGreeting: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Instagram URL</label>
              <input
                type="text"
                value={contactInfo.instagramUrl}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, instagramUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Facebook URL</label>
              <input
                type="text"
                value={contactInfo.facebookUrl}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, facebookUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Google Maps Embed URL
              </label>
              <input
                type="text"
                value={contactInfo.googleMapsEmbedUrl}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, googleMapsEmbedUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Google Maps Directions URL
              </label>
              <input
                type="text"
                value={contactInfo.googleMapsDirectionsUrl}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, googleMapsDirectionsUrl: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Call Card Title</label>
              <input
                type="text"
                value={contactContent.callTitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, callTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email Card Title
              </label>
              <input
                type="text"
                value={contactContent.emailTitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, emailTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email Subtitle
              </label>
              <input
                type="text"
                value={contactContent.emailSubtitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, emailSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Office Card Title
              </label>
              <input
                type="text"
                value={contactContent.officeTitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, officeTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                WhatsApp Card Title
              </label>
              <input
                type="text"
                value={contactContent.whatsappTitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, whatsappTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                WhatsApp Subtitle
              </label>
              <input
                type="text"
                value={contactContent.whatsappSubtitle}
                onChange={(e) =>
                  setContactContent({ ...contactContent, whatsappSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Form Heading</label>
              <input
                type="text"
                value={contactContent.formHeading}
                onChange={(e) =>
                  setContactContent({ ...contactContent, formHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Social Bar Heading
              </label>
              <input
                type="text"
                value={contactContent.socialHeading}
                onChange={(e) =>
                  setContactContent({ ...contactContent, socialHeading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Catalogue CTA Button
              </label>
              <input
                type="text"
                value={contactContent.catalogueCtaText}
                onChange={(e) =>
                  setContactContent({ ...contactContent, catalogueCtaText: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              persistSettings({ ...contactInfo, contactContent }, 'Contact page info updated!')
            }
            className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-6 py-2.5 rounded-xl"
          >
            <Save className="w-4 h-4 text-[#FFD500]" />
            <span>Save Contact Page Info</span>
          </button>
        </div>
      )}
    </div>
  );
}
