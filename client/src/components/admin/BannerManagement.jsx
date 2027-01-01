import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit2,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Info,
  List,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { getSlideVariants } from '../PageBannerSlider';

const PAGE_TABS = [
  { id: 'home', label: 'Home Banners', rec: '1920 × 650 px' },
  { id: 'catalogue', label: 'Catalogue Banners', rec: '1920 × 500 px' },
  { id: 'about', label: 'About Banners', rec: '1920 × 500 px' },
  { id: 'contact', label: 'Contact Banners', rec: '1920 × 500 px' },
];

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const toDateTimeLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
};

const getScheduleBadge = (banner, serverTime) => {
  const now = serverTime ? new Date(serverTime) : new Date();
  if (banner.status !== 'active') {
    return { label: 'Inactive', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
  if (banner.startDate && new Date(banner.startDate) > now) {
    return { label: 'Scheduled', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  if (banner.endDate && new Date(banner.endDate) < now) {
    return { label: 'Expired', cls: 'bg-red-50 text-red-600 border-red-200' };
  }
  return { label: 'Active', cls: 'bg-emerald-50 text-[#179642] border-emerald-200' };
};

export default function BannerManagement({
  banners,
  serverTime,
  siteSettings,
  onUpdateSetting,
  onRefresh,
  onToast,
}) {
  const [pageTab, setPageTab] = useState('home');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewDir, setPreviewDir] = useState(1);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const prefersReduced = useReducedMotion();
  const [draggedId, setDraggedId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    name: '',
    page: 'home',
    heading: '',
    highlightedHeading: '',
    subtitle: '',
    description: '',
    buttonEnabled: true,
    buttonText: 'Browse Catalogue',
    buttonUrl: '/catalogue',
    buttonStyle: 'yellow',
    textAlignment: 'left',
    textColor: '#FFFFFF',
    overlayOpacity: 20,
    desktopPosition: 'center center',
    mobilePosition: 'center center',
    displayOrder: 1,
    slideDurationSeconds: 5,
    status: 'active',
    startDate: '',
    endDate: '',
    desktopImageUrl: '',
    mobileImageUrl: '',
  });
  const [desktopFile, setDesktopFile] = useState(null);
  const [desktopPreview, setDesktopPreview] = useState('');
  const [mobileFile, setMobileFile] = useState(null);
  const [mobilePreview, setMobilePreview] = useState('');

  const [detailsBanner, setDetailsBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageBanners = banners
    .filter((b) => (b.page || 'home') === pageTab)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const pageStats = (() => {
    let active = 0;
    let inactive = 0;
    let scheduled = 0;
    for (const b of pageBanners) {
      const lbl = getScheduleBadge(b, serverTime).label;
      if (lbl === 'Active') active += 1;
      else if (lbl === 'Scheduled') scheduled += 1;
      else inactive += 1;
    }
    return { total: pageBanners.length, active, inactive, scheduled };
  })();

  const filteredBanners = pageBanners.filter((b) => {
    const lbl = getScheduleBadge(b, serverTime).label.toLowerCase();
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'inactive' ? lbl === 'inactive' || lbl === 'expired' : lbl === statusFilter);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (b.name || '').toLowerCase().includes(q) ||
      (b.heading || '').toLowerCase().includes(q) ||
      (b.subtitle || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const activeNowForTab = pageBanners.filter(
    (b) => getScheduleBadge(b, serverTime).label === 'Active'
  );
  const previewBanner =
    activeNowForTab[previewIdx % Math.max(activeNowForTab.length, 1)] || pageBanners[0];

  const currentTabMeta = PAGE_TABS.find((t) => t.id === pageTab) || PAGE_TABS[0];

  const openCreateModal = () => {
    setEditingBanner(null);
    setFormError('');
    setDesktopFile(null);
    setMobileFile(null);
    setDesktopPreview('');
    setMobilePreview('');
    setForm({
      name: '',
      page: pageTab,
      heading: '',
      highlightedHeading: '',
      subtitle: '',
      description: '',
      buttonEnabled: pageTab === 'home' || pageTab === 'catalogue',
      buttonText: 'Browse Catalogue',
      buttonUrl: '/catalogue',
      buttonStyle: 'yellow',
      textAlignment: 'left',
      textColor: '#FFFFFF',
      overlayOpacity: 25,
      desktopPosition: 'center right',
      mobilePosition: 'center center',
      displayOrder: pageBanners.length + 1,
      slideDurationSeconds: Number(siteSettings?.bannerIntervalSeconds) || 5,
      status: 'active',
      startDate: '',
      endDate: '',
      desktopImageUrl: '',
      mobileImageUrl: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBanner(b);
    setFormError('');
    setDesktopFile(null);
    setMobileFile(null);
    setDesktopPreview(b.desktopImage?.url || '');
    setMobilePreview(b.mobileImage?.url || '');
    setForm({
      name: b.name || b.heading || '',
      page: b.page || pageTab,
      heading: b.heading || b.title || '',
      highlightedHeading: b.highlightedHeading || b.highlightTitle || '',
      subtitle: b.subtitle || '',
      description: b.description || '',
      buttonEnabled: b.buttonEnabled !== false,
      buttonText: b.buttonText || 'Browse Catalogue',
      buttonUrl: b.buttonUrl || '/catalogue',
      buttonStyle: b.buttonStyle || 'yellow',
      textAlignment: b.textAlignment || 'left',
      textColor: b.textColor || '#FFFFFF',
      overlayOpacity: b.overlayOpacity ?? 80,
      desktopPosition: b.desktopPosition || 'center right',
      mobilePosition: b.mobilePosition || 'center center',
      displayOrder: b.displayOrder || 1,
      slideDurationSeconds: b.slideDurationSeconds || Number(siteSettings?.bannerIntervalSeconds) || 5,
      status: b.status || 'active',
      startDate: toDateTimeLocal(b.startDate),
      endDate: toDateTimeLocal(b.endDate),
      desktopImageUrl: b.desktopImage?.url || '',
      mobileImageUrl: b.mobileImage?.url || '',
    });
    setModalOpen(true);
  };

  const handleFileSelect = (e, variant) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError('Invalid file format. Only JPG, JPEG, PNG, and WebP images are supported.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('File size must be under 8MB.');
      return;
    }
    setFormError('');
    const objectUrl = URL.createObjectURL(file);
    if (variant === 'desktop') {
      setDesktopFile(file);
      setDesktopPreview(objectUrl);
    } else {
      setMobileFile(file);
      setMobilePreview(objectUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.heading.trim()) {
      setFormError('Main heading is required.');
      return;
    }
    if (!desktopFile && !form.desktopImageUrl.trim()) {
      setFormError('Please upload a desktop banner image to Cloudinary or provide a Cloudinary image URL.');
      return;
    }
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
      setFormError('End date must be after start date.');
      return;
    }

    const fd = new FormData();
    Object.entries({
      name: form.name || form.heading,
      page: form.page,
      heading: form.heading,
      highlightedHeading: form.highlightedHeading,
      subtitle: form.subtitle,
      description: form.description,
      buttonEnabled: String(form.buttonEnabled),
      buttonText: form.buttonText,
      buttonUrl: form.buttonUrl,
      buttonStyle: form.buttonStyle,
      textAlignment: form.textAlignment,
      textColor: form.textColor,
      overlayOpacity: String(form.overlayOpacity),
      desktopPosition: form.desktopPosition,
      mobilePosition: form.mobilePosition,
      displayOrder: String(form.displayOrder),
      slideDurationSeconds: String(form.slideDurationSeconds || 5),
      status: form.status,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : '',
      endDate: form.endDate ? new Date(form.endDate).toISOString() : '',
      desktopImageUrl: form.desktopImageUrl,
      mobileImageUrl: form.mobileImageUrl,
    }).forEach(([k, v]) => fd.append(k, v));

    if (desktopFile) fd.append('desktopImage', desktopFile);
    if (mobileFile) fd.append('mobileImage', mobileFile);

    setSubmitting(true);
    try {
      if (editingBanner) {
        await apiRequest(`/banners/${editingBanner._id}`, { method: 'PUT', body: fd });
        onToast('Banner updated successfully');
      } else {
        await apiRequest('/banners', { method: 'POST', body: fd });
        onToast('Banner created successfully');
      }
      setModalOpen(false);
      setPageTab(form.page);
      await onRefresh();
    } catch (err) {
      setFormError(err.message || 'Failed to save banner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusToggle = async (banner) => {
    const nextStatus = banner.status === 'active' ? 'inactive' : 'active';
    try {
      await apiRequest(`/banners/${banner._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      onToast(`Banner ${nextStatus === 'active' ? 'activated' : 'deactivated'}`);
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDuplicate = async (banner) => {
    try {
      await apiRequest(`/banners/${banner._id}/duplicate`, { method: 'POST' });
      onToast('Banner duplicated (saved as Inactive)');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/banners/${deleteTarget._id}`, { method: 'DELETE' });
      onToast('Banner deleted');
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const ids = pageBanners.map((b) => b._id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const reordered = [...ids];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setDraggedId(null);

    try {
      await apiRequest('/banners/reorder', {
        method: 'PATCH',
        body: JSON.stringify({ orderedIds: reordered }),
      });
      onToast('Banner display order updated');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleStepReorder = async (bannerId, dir) => {
    const ids = pageBanners.map((b) => b._id);
    const idx = ids.indexOf(bannerId);
    const targetIdx = idx + dir;
    if (idx === -1 || targetIdx < 0 || targetIdx >= ids.length) return;
    const reordered = [...ids];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    try {
      await apiRequest('/banners/reorder', {
        method: 'PATCH',
        body: JSON.stringify({ orderedIds: reordered }),
      });
      onToast('Banner display order updated');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E9F5E9] text-[#063D20] flex items-center justify-center flex-shrink-0 mt-0.5">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20]">Banner Management</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage independent banners for Home, Catalogue, About Us, and Contact Us pages
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#FFD500]" />
          <span>Add New Banner</span>
        </button>
      </div>

      {/* 4 Page Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {PAGE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setPageTab(tab.id);
              setPreviewIdx(0);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              pageTab === tab.id
                ? 'bg-[#063D20] text-white shadow'
                : 'bg-white text-[#063D20] border border-slate-200 hover:bg-[#E9F5E9]'
            }`}
          >
            {tab.label} ({banners.filter((b) => (b.page || 'home') === tab.id).length})
          </button>
        ))}
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Banners', value: pageStats.total, cls: 'text-[#063D20]' },
          { label: 'Active Banners', value: pageStats.active, cls: 'text-[#179642]' },
          { label: 'Inactive Banners', value: pageStats.inactive, cls: 'text-slate-600' },
          { label: 'Scheduled Banners', value: pageStats.scheduled, cls: 'text-amber-600' },
        ].map((st) => (
          <div key={st.label} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
            <div className="text-xs font-bold uppercase text-slate-500">{st.label}</div>
            <div className={`text-3xl font-extrabold mt-1 ${st.cls}`}>{st.value}</div>
          </div>
        ))}
      </div>

      {/* Live Preview Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#063D20]">
            <Eye className="w-4 h-4 text-[#179642]" />
            <span>{currentTabMeta.label} Preview</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] text-slate-500">
              Rec: {previewDevice === 'mobile' ? '1080 × 720 px (Mobile)' : `${currentTabMeta.rec} (Desktop)`}
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  previewDevice === 'desktop'
                    ? 'bg-[#063D20] text-[#FFD500] shadow-2xs'
                    : 'text-slate-600 hover:text-[#063D20]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  previewDevice === 'mobile'
                    ? 'bg-[#063D20] text-[#FFD500] shadow-2xs'
                    : 'text-slate-600 hover:text-[#063D20]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>
        </div>

        {previewBanner ? (
          <div
            className={`relative rounded-2xl overflow-hidden bg-[#063D20] text-white flex items-center mx-auto transition-all ${
              previewDevice === 'mobile'
                ? 'max-w-[360px] h-56 border-4 border-slate-800 shadow-lg'
                : 'w-full h-48 sm:h-56'
            }`}
          >
            <AnimatePresence initial={false} custom={previewDir} mode="sync">
              <motion.div
                key={previewBanner._id || previewIdx}
                custom={previewDir}
                variants={getSlideVariants(siteSettings?.bannerTransition || 'cube', prefersReduced)}
                initial="enter"
                animate="center"
                exit="exit"
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 will-change-transform"
              >
                {(previewDevice === 'mobile'
                  ? previewBanner.mobileImage?.url || previewBanner.desktopImage?.url
                  : previewBanner.desktopImage?.url) && (
                  <img
                    src={
                      previewDevice === 'mobile'
                        ? previewBanner.mobileImage?.url || previewBanner.desktopImage?.url
                        : previewBanner.desktopImage?.url
                    }
                    alt={previewBanner.heading}
                    style={{
                      objectPosition:
                        previewDevice === 'mobile'
                          ? previewBanner.mobilePosition || 'center center'
                          : previewBanner.desktopPosition || 'center center',
                    }}
                    className="w-full h-full object-cover"
                  />
                )}
                {(previewBanner.overlayOpacity ?? 25) > 0 && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(to ${previewBanner.textAlignment === 'right' ? 'left' : 'right'}, rgba(6, 61, 32, ${(previewBanner.overlayOpacity ?? 25) / 100}) 0%, rgba(6, 61, 32, ${((previewBanner.overlayOpacity ?? 25) / 100) * 0.65}) 32%, rgba(6, 61, 32, 0) 58%)`,
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#042915]/85 via-[#042915]/55 to-[#042915]/15" />
              </motion.div>
            </AnimatePresence>
            <div
              className={`relative z-10 w-full flex flex-col space-y-1.5 ${
                previewDevice === 'mobile' ? 'px-9 max-w-[280px]' : 'px-12 max-w-xl'
              } ${
                previewBanner.textAlignment === 'center'
                  ? 'mx-auto text-center items-center'
                  : previewBanner.textAlignment === 'right'
                    ? 'ml-auto text-left items-start'
                    : 'text-left items-start'
              }`}
            >
              <div
                style={{ color: previewBanner.textColor || '#FFFFFF' }}
                className={`font-extrabold leading-[1.12] [text-shadow:0_2px_12px_rgba(0,0,0,0.85)] ${
                  previewDevice === 'mobile' ? 'text-[20px]' : 'text-2xl sm:text-3xl'
                }`}
              >
                {previewBanner.heading}{' '}
                <span className="text-[#FFD500]">{previewBanner.highlightedHeading}</span>
              </div>
              {previewBanner.subtitle && (
                <div
                  className={`font-semibold sm:font-bold text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.8)] ${
                    previewDevice === 'mobile' ? 'text-[12px]' : 'text-sm sm:text-base'
                  }`}
                >
                  {previewBanner.subtitle}
                </div>
              )}
              {(previewDevice !== 'mobile' || pageTab !== 'home') && previewBanner.description && (
                <div className="text-[11px] sm:text-sm text-white/95 line-clamp-2 [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]">
                  {previewBanner.description}
                </div>
              )}
              {previewBanner.buttonEnabled !== false && previewBanner.buttonText && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-4 py-1.5 rounded-full mt-1 ${
                    previewBanner.buttonStyle === 'green'
                      ? 'bg-[#063D20] text-white border border-[#FFD500]/40'
                      : previewBanner.buttonStyle === 'outline'
                        ? 'bg-white/10 text-white border border-white/60'
                        : 'bg-[#FFD500] text-[#063D20]'
                  }`}
                >
                  {previewBanner.buttonText} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            {activeNowForTab.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewDir(-1);
                    setPreviewIdx((p) => (p - 1 + activeNowForTab.length) % activeNowForTab.length);
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/40 text-white flex items-center justify-center ${
                    previewDevice === 'mobile' ? 'left-1.5 w-7 h-7' : 'left-3 w-8 h-8'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewDir(1);
                    setPreviewIdx((p) => (p + 1) % activeNowForTab.length);
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/40 text-white flex items-center justify-center ${
                    previewDevice === 'mobile' ? 'right-1.5 w-7 h-7' : 'right-3 w-8 h-8'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div
                  className={`flex absolute left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 ${
                    previewDevice === 'mobile'
                      ? 'bottom-2.5 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-xs'
                      : 'bottom-3'
                  }`}
                >
                  {activeNowForTab.map((b, idx) => (
                    <span
                      key={b._id || idx}
                      className={`h-2 rounded-full transition-all ${
                        idx === previewIdx % activeNowForTab.length
                          ? 'w-6 bg-[#FFD500]'
                          : 'w-2 bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#F0F8F0] p-8 text-center text-sm text-slate-600">
            No banners assigned to {currentTabMeta.label} yet.
          </div>
        )}
      </div>

      {/* Search, Filter & Global 3D Slider Seconds */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search banners by name, heading, or subtitle..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#063D20] bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="inactive">Inactive / Expired</option>
          </select>
        </div>

        {siteSettings && onUpdateSetting && (
          <div className="flex flex-wrap items-center gap-2.5 pt-2 lg:pt-0 lg:border-l lg:border-slate-200 lg:pl-4">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#063D20]">
              <span>Default Slide Seconds:</span>
              <input
                type="number"
                min={1}
                max={60}
                value={siteSettings.bannerIntervalSeconds || 5}
                onChange={(e) =>
                  onUpdateSetting({
                    bannerIntervalSeconds: Math.min(60, Math.max(1, Number(e.target.value) || 5)),
                  })
                }
                className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-300 text-sm font-bold text-center"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#063D20]">
              <span>3D Transition:</span>
              <select
                value={siteSettings.bannerTransition || 'cube'}
                onChange={(e) => onUpdateSetting({ bannerTransition: e.target.value })}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-[#063D20] bg-white"
              >
                <option value="cube">3D Cube Rotation</option>
                <option value="cuboid">3D Cuboid</option>
                <option value="cuboid-parallax">3D Cuboid + 3D Parallax</option>
                <option value="cuboid-parallax-mouse">3D Cuboid + 3D Parallax + Mouse 3D</option>
                <option value="layered">3D Layered Slide</option>
                <option value="parallax">3D Parallax</option>
                <option value="zoom">3D Zoom</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {/* Banner List (Mobile Cards + Desktop Table) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <List className="w-4 h-4 text-[#063D20]" />
            <h3 className="text-sm sm:text-base font-extrabold text-[#063D20]">{currentTabMeta.label}</h3>
          </div>
          <span className="hidden md:inline text-xs text-slate-500">Drag rows to reorder</span>
          <span className="md:hidden text-[11px] text-slate-500">Tap arrows to reorder</span>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredBanners.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              No banners match the current filter.
            </div>
          ) : (
            filteredBanners.map((b, idx) => {
              const badge = getScheduleBadge(b, serverTime);
              const pageIdx = pageBanners.findIndex((pb) => pb._id === b._id);
              return (
                <div key={b._id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    {(b.mobileImage?.url || b.desktopImage?.url) ? (
                      <img
                        src={b.mobileImage?.url || b.desktopImage?.url}
                        alt={b.heading}
                        className="w-20 h-14 object-cover rounded-xl border border-slate-200 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-xl border border-slate-200 bg-slate-100 flex-shrink-0" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-extrabold text-[#063D20] leading-snug truncate">
                          {b.heading} {b.highlightedHeading}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">{b.name || b.subtitle}</div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                        <span className="font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-[#063D20]">
                          {b.page || 'home'}
                        </span>
                        <span>• Order #{b.displayOrder || idx + 1}</span>
                        <span>
                          • {b.slideDurationSeconds || siteSettings?.bannerIntervalSeconds || 5}s
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={pageIdx <= 0}
                        onClick={() => handleStepReorder(b._id, -1)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-35"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={pageIdx === -1 || pageIdx >= pageBanners.length - 1}
                        onClick={() => handleStepReorder(b._id, 1)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-35"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailsBanner(b)}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                        title="View Details"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(b)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#179642] text-white text-xs font-bold"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(b)}
                        className="p-2 rounded-lg bg-amber-500 text-white"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(b)}
                        className="p-2 rounded-lg bg-slate-700 text-white"
                        title={b.status === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        {b.status === 'active' ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        className="p-2 rounded-lg bg-red-500 text-white"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#E9F5E9] text-[#063D20] text-xs font-bold">
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Preview</th>
                <th className="py-3 px-3">Name &amp; Heading</th>
                <th className="py-3 px-3">Page</th>
                <th className="py-3 px-3">Order</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Created</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredBanners.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500 text-sm">
                    No banners match the current filter.
                  </td>
                </tr>
              ) : (
                filteredBanners.map((b, idx) => {
                  const badge = getScheduleBadge(b, serverTime);
                  return (
                    <tr
                      key={b._id}
                      draggable
                      onDragStart={() => setDraggedId(b._id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropReorder(b._id)}
                      className={`hover:bg-[#F0F8F0]/40 cursor-grab ${
                        draggedId === b._id ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 text-slate-500">
                          <GripVertical className="w-4 h-4 text-slate-400" />
                          <span>{idx + 1}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {b.desktopImage?.url ? (
                          <img
                            src={b.desktopImage.url}
                            alt={b.heading}
                            className="w-20 h-11 object-cover rounded-lg border border-slate-200"
                          />
                        ) : (
                          <div className="w-20 h-11 rounded-lg border border-slate-200 bg-slate-100" />
                        )}
                      </td>
                      <td className="py-3 px-3 max-w-[210px]">
                        <div className="font-bold text-[#063D20] truncate">
                          {b.heading} {b.highlightedHeading}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {b.name || b.subtitle}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-[#063D20]">
                          {b.page || 'home'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-700">
                        #{b.displayOrder || idx + 1} •{' '}
                        <span className="text-xs font-semibold text-[#0B5D32]">
                          {b.slideDurationSeconds || siteSettings?.bannerIntervalSeconds || 5}s
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${badge.cls}`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailsBanner(b)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                            title="View Details"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(b)}
                            className="p-1.5 rounded-lg bg-[#179642] hover:bg-[#063D20] text-white"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(b)}
                            className="p-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusToggle(b)}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-900 text-white"
                            title={b.status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            {b.status === 'active' ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(b)}
                            className="p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT BANNER MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#063D20] text-white flex items-center justify-between rounded-t-2xl sm:rounded-t-3xl sticky top-0 z-10">
              <h3 className="text-base sm:text-lg font-extrabold">
                {editingBanner ? 'Edit Banner' : 'Add New Banner'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {formError}
                </div>
              )}

              {/* Basic Info */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32]">
                  1. Basic Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Banner Name (internal label)"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={form.page}
                    onChange={(e) => setForm({ ...form, page: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold"
                  >
                    <option value="home">Home Page</option>
                    <option value="catalogue">Catalogue Page</option>
                    <option value="about">About Us Page</option>
                    <option value="contact">Contact Us Page</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Main Heading *"
                    value={form.heading}
                    onChange={(e) => setForm({ ...form, heading: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Highlighted Heading Text (Yellow)"
                    value={form.highlightedHeading}
                    onChange={(e) => setForm({ ...form, highlightedHeading: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Subtitle"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <div className="space-y-1">
                  <textarea
                    rows={2}
                    placeholder="Description (shown on tablet, laptop & desktop)"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <p className="text-[11px] text-slate-500">
                    For Home page banners, description is shown on tablet, laptop, and desktop. For Catalogue, About, and Contact banners, description is shown on all devices including mobile.
                  </p>
                </div>
              </div>

              {/* Images */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32]">
                  2. Banner Images
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-[#F0F8F0]/40 space-y-2">
                    <div className="text-xs font-bold text-[#063D20]">
                      Desktop Image (Rec: {form.page === 'home' ? '1920 × 650' : '1920 × 500'})
                    </div>
                    {desktopPreview && (
                      <img
                        src={desktopPreview}
                        alt="Desktop preview"
                        className="w-full h-24 object-cover rounded-xl"
                      />
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#063D20] text-white text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#FFD500]" />
                      <span>{desktopPreview ? 'Replace Desktop Image' : 'Upload Desktop'}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => handleFileSelect(e, 'desktop')}
                        className="hidden"
                      />
                    </label>
                    <label className="block text-[11px] font-semibold text-slate-600 pt-1">
                      Desktop Focal Position
                      <select
                        value={form.desktopPosition}
                        onChange={(e) => setForm({ ...form, desktopPosition: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="center right">Center Right (Recommended)</option>
                        <option value="center center">Center</option>
                        <option value="center left">Center Left</option>
                        <option value="top center">Top Center</option>
                        <option value="bottom center">Bottom Center</option>
                      </select>
                    </label>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-[#F0F8F0]/40 space-y-2">
                    <div className="text-xs font-bold text-[#063D20]">
                      Mobile Image (Rec: 1080 × 720 px)
                    </div>
                    {mobilePreview ? (
                      <img
                        src={mobilePreview}
                        alt="Mobile preview"
                        className="w-full h-24 object-cover rounded-xl"
                      />
                    ) : (
                      <div className="w-full h-24 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                        Uses desktop image if empty
                      </div>
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#063D20] text-white text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#FFD500]" />
                      <span>{mobilePreview ? 'Replace Mobile Image' : 'Upload Mobile'}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => handleFileSelect(e, 'mobile')}
                        className="hidden"
                      />
                    </label>
                    <label className="block text-[11px] font-semibold text-slate-600 pt-1">
                      Mobile Focal Position
                      <select
                        value={form.mobilePosition}
                        onChange={(e) => setForm({ ...form, mobilePosition: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="center right">Center Right (Recommended)</option>
                        <option value="center center">Center</option>
                        <option value="center left">Center Left</option>
                        <option value="top center">Top Center</option>
                        <option value="bottom center">Bottom Center</option>
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32]">
                    3. Banner Button
                  </h4>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#063D20]">
                    <input
                      type="checkbox"
                      checked={form.buttonEnabled}
                      onChange={(e) => setForm({ ...form, buttonEnabled: e.target.checked })}
                    />
                    Enable CTA Button
                  </label>
                </div>
                {form.buttonEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Button Text"
                      value={form.buttonText}
                      onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Destination URL (/catalogue)"
                      value={form.buttonUrl}
                      onChange={(e) => setForm({ ...form, buttonUrl: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <select
                      value={form.buttonStyle}
                      onChange={(e) => setForm({ ...form, buttonStyle: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="yellow">Safety Yellow</option>
                      <option value="green">Dark Green</option>
                      <option value="outline">White Outline</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Appearance & Display Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32]">
                    4. Appearance
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={form.textAlignment}
                      onChange={(e) => setForm({ ...form, textAlignment: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="left">Position: Left</option>
                      <option value="center">Position: Center</option>
                      <option value="right">Position: Right (Left-Aligned)</option>
                    </select>
                    <input
                      type="color"
                      value={form.textColor}
                      onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                      title="Text Colour"
                      className="w-full h-9 rounded-xl border border-slate-300 p-1"
                    />
                  </div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Overlay Opacity: {form.overlayOpacity}%
                    <input
                      type="range"
                      min={0}
                      max={95}
                      value={form.overlayOpacity}
                      onChange={(e) =>
                        setForm({ ...form, overlayOpacity: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                    <span className="block text-[10px] text-slate-500 mt-0.5">
                      Recommended: 15–30% for crisp image + readable text (0% = no overlay)
                    </span>
                  </label>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5D32]">
                    5. Display &amp; Schedule
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Order
                      <input
                        type="number"
                        min={1}
                        value={form.displayOrder}
                        onChange={(e) =>
                          setForm({ ...form, displayOrder: Number(e.target.value) })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-600">
                      Slide Sec (1-60)
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={form.slideDurationSeconds}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            slideDurationSeconds: Math.min(60, Math.max(1, Number(e.target.value) || 5)),
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </label>
                    <label className="block text-[11px] font-bold text-slate-600">
                      Status
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="datetime-local"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="px-2 py-1.5 rounded-xl border border-slate-300 text-[11px]"
                    />
                    <input
                      type="datetime-local"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="px-2 py-1.5 rounded-xl border border-slate-300 text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[#063D20] hover:bg-[#0B5D32] disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm"
                >
                  {submitting
                    ? 'Saving & Uploading...'
                    : editingBanner
                      ? 'Save Banner Changes'
                      : 'Publish Banner'}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {detailsBanner && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailsBanner(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#063D20]">Banner Details</h3>
              <button type="button" onClick={() => setDetailsBanner(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            {detailsBanner.desktopImage?.url && (
              <img
                src={detailsBanner.desktopImage.url}
                alt={detailsBanner.heading}
                className="w-full h-36 object-cover rounded-2xl border border-slate-200"
              />
            )}
            <div className="space-y-1.5 text-sm">
              <div>
                <span className="font-bold text-[#063D20]">Page:</span>{' '}
                <span className="uppercase">{detailsBanner.page}</span>
              </div>
              <div>
                <span className="font-bold text-[#063D20]">Heading:</span> {detailsBanner.heading}{' '}
                {detailsBanner.highlightedHeading}
              </div>
              <div>
                <span className="font-bold text-[#063D20]">Subtitle:</span>{' '}
                {detailsBanner.subtitle || '—'}
              </div>
              <div>
                <span className="font-bold text-[#063D20]">Button:</span>{' '}
                {detailsBanner.buttonEnabled !== false
                  ? `${detailsBanner.buttonText} → ${detailsBanner.buttonUrl}`
                  : 'Disabled'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-[#063D20]">Confirm Banner Deletion</h3>
            <p className="text-sm text-slate-600">
              Delete{' '}
              <span className="font-bold text-[#063D20]">
                {deleteTarget.name || deleteTarget.heading}
              </span>
              ? This will also remove its uploaded images.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Delete Banner
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 border border-slate-300 font-semibold py-2.5 rounded-xl text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
