import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderTree,
  Home,
  Image as ImageIcon,
  Info,
  Layout,
  List,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import ImageUploadField from '../components/ImageUploadField';
import BannerManagement from '../components/admin/BannerManagement';
import AboutManagement from '../components/admin/AboutManagement';
import EnquiryManagement from '../components/admin/EnquiryManagement';
import PartnerBrandManagement from '../components/admin/PartnerBrandManagement';
import SiteContentManagement from '../components/admin/SiteContentManagement';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: Home },
  { id: 'site-content', label: 'Site Content & Nav', icon: Layout },
  { id: 'banners', label: 'Banner Management', icon: ImageIcon },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'partners', label: 'Partner Brands', icon: Building2 },
  { id: 'about', label: 'About Us', icon: FileText },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'inquiries', label: 'Inquiries', icon: MessageSquare },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const isSuperAdmin = user?.role === 'superadmin';
  const { refreshPublicData } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(() => {
    try {
      return window.sessionStorage?.getItem('tark_admin_tab') || 'banners';
    } catch {
      return 'banners';
    }
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      window.sessionStorage?.setItem('tark_admin_tab', activeTab);
    } catch {
      // Ignore storage errors
    }
  }, [activeTab]);

  const [banners, setBanners] = useState([]);
  const [bannerStats, setBannerStats] = useState({ total: 0, active: 0, inactive: 0, scheduled: 0 });
  const [serverTime, setServerTime] = useState('');
  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [aboutData, setAboutData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [siteSettings, setSiteSettings] = useState({
    whatsappNumber: '',
    callmebotApiKey: '',
    whatsappGreeting: '',
    instagramUrl: '',
    facebookUrl: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    bannerIntervalSeconds: 5,
    bannerTransition: 'cube',
    bannerShowArrows: true,
    bannerShowDots: true,
  });

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [previewIdx, setPreviewIdx] = useState(0);

  // Banner Modal
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    highlightTitle: '',
    subtitle: 'Work Safe. Live Better.',
    description: '',
    image: '',
    primaryCtaText: 'Browse Catalogue',
    primaryCtaLink: '/catalogue',
    secondaryCtaText: 'Contact Us',
    secondaryCtaLink: '/contact',
    order: 1,
    isActive: true,
  });

  // Product Form
  const [editingProduct, setEditingProduct] = useState(null);
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [prodForm, setProdForm] = useState({
    name: '',
    categorySlug: '',
    shortDescription: '',
    description: '',
    standards: [],
    specs: [],
    image: '',
    order: 0,
    isFeatured: true,
    isActive: true,
  });
  const [newStandard, setNewStandard] = useState('');
  const [newSpec, setNewSpec] = useState({ label: '', value: '' });
  const [bulkSpecsText, setBulkSpecsText] = useState('');

  const parseBulkSpecs = (raw = '') =>
    String(raw)
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '').trim())
      .filter(Boolean)
      .map((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0) {
          return {
            label: line.slice(0, colonIdx).trim(),
            value: line.slice(colonIdx + 1).trim(),
          };
        }
        return { label: line, value: '' };
      });

  const parseBulkStandards = (raw = '') =>
    String(raw)
      .split(/\r?\n|,/)
      .map((line) => line.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '').trim())
      .filter(Boolean);

  // Partner Form
  const [editingPartner, setEditingPartner] = useState(null);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    logoUrl: '',
    websiteUrl: '',
    displayOrder: 1,
    isActive: true,
  });

  // Category Form
  const [editingCategory, setEditingCategory] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    image: '',
    order: 1,
    isActive: true,
  });

  // Testimonial Form
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [testForm, setTestForm] = useState({
    quote: '',
    authorName: '',
    authorRole: '',
    rating: 5,
    isActive: true,
  });

  // User Form
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    department: 'Customer Support',
    isActive: true,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [banRes, prods, parts, aboutRes, cats, tests, inqs, usrs, sets] = await Promise.all([
        apiRequest('/banners/admin'),
        apiRequest('/products?all=true'),
        apiRequest('/partner-brands/admin'),
        apiRequest('/about'),
        apiRequest('/categories?all=true'),
        apiRequest('/testimonials?all=true'),
        apiRequest('/inquiries'),
        isSuperAdmin ? apiRequest('/users') : Promise.resolve([]),
        apiRequest('/settings'),
      ]);
      const banList = Array.isArray(banRes) ? banRes : banRes.banners || [];
      setBanners(banList);
      if (banRes?.stats) setBannerStats(banRes.stats);
      if (banRes?.serverTime) setServerTime(banRes.serverTime);
      setProducts(prods);
      setPartners(parts);
      setAboutData(aboutRes);
      setCategories(cats);
      setProdForm((prev) =>
        !prev.categorySlug || !cats.some((c) => c.slug === prev.categorySlug)
          ? { ...prev, categorySlug: cats[0]?.slug || '' }
          : prev
      );
      setTestimonials(tests);
      setInquiries(inqs);
      setUsers(usrs);
      setSiteSettings((prev) => ({ ...prev, ...sets }));
    } catch (err) {
      showToast(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeBanners = banners.filter((b) => b.isActive);
  const previewBanner = activeBanners[previewIdx % Math.max(activeBanners.length, 1)] || banners[0];

  // --- BANNERS CRUD ---
  const openNewBannerModal = () => {
    setEditingBanner(null);
    setBannerForm({
      title: '',
      highlightTitle: '',
      subtitle: 'Work Safe. Live Better.',
      description: 'Reliable safety solutions designed to protect people and create safer workplaces.',
      image: '',
      primaryCtaText: 'Browse Catalogue',
      primaryCtaLink: '/catalogue',
      secondaryCtaText: 'Contact Us',
      secondaryCtaLink: '/contact',
      order: banners.length + 1,
      isActive: true,
    });
    setBannerModalOpen(true);
  };

  const openEditBannerModal = (b) => {
    setEditingBanner(b);
    setBannerForm({
      title: b.title || '',
      highlightTitle: b.highlightTitle || '',
      subtitle: b.subtitle || '',
      description: b.description || '',
      image: b.image || '',
      primaryCtaText: b.primaryCtaText || 'Browse Catalogue',
      primaryCtaLink: b.primaryCtaLink || '/catalogue',
      secondaryCtaText: b.secondaryCtaText || 'Contact Us',
      secondaryCtaLink: b.secondaryCtaLink || '/contact',
      order: b.order || 1,
      isActive: Boolean(b.isActive),
    });
    setBannerModalOpen(true);
  };

  const handleBannerSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        await apiRequest(`/banners/${editingBanner._id}`, {
          method: 'PUT',
          body: JSON.stringify(bannerForm),
        });
        showToast('Banner updated');
      } else {
        await apiRequest('/banners', {
          method: 'POST',
          body: JSON.stringify(bannerForm),
        });
        showToast('New banner added');
      }
      setBannerModalOpen(false);
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleBannerInlineUpdate = async (id, patch, message = 'Banner updated') => {
    try {
      await apiRequest(`/banners/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      showToast(message);
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await apiRequest(`/banners/${id}`, { method: 'DELETE' });
    showToast('Banner deleted');
    await loadAll();
    refreshPublicData();
  };

  const updateBannerSetting = async (patch) => {
    const next = { ...siteSettings, ...patch };
    setSiteSettings(next);
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(next),
      });
      showToast('Banner settings saved');
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // --- PRODUCTS CRUD ---
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const resolvedCategorySlug = prodForm.categorySlug || categories[0]?.slug || '';
    if (!resolvedCategorySlug) {
      showToast('Please create a category first in the Categories tab');
      return;
    }
    const payload = {
      name: prodForm.name,
      categorySlug: resolvedCategorySlug,
      shortDescription: prodForm.shortDescription,
      description: prodForm.description || prodForm.shortDescription,
      standards: (prodForm.standards || []).map((s) => s.trim()).filter(Boolean),
      specs: (prodForm.specs || [])
        .map((sp) => ({
          label: (sp.label || '').trim(),
          value: (sp.value || '').trim(),
        }))
        .filter((sp) => sp.label || sp.value),
      image: prodForm.image,
      order: Number(prodForm.order) || 0,
      isFeatured: prodForm.isFeatured,
      isActive: prodForm.isActive,
    };

    try {
      if (editingProduct) {
        await apiRequest(`/products/${editingProduct._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product created');
      }
      setEditingProduct(null);
      setProdForm({
        name: '',
        categorySlug: categories[0]?.slug || '',
        shortDescription: '',
        description: '',
        standards: [],
        specs: [],
        image: '',
        order: 0,
        isFeatured: false,
        isActive: true,
      });
      setNewStandard('');
      setNewSpec({ label: '', value: '' });
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await apiRequest(`/products/${id}`, { method: 'DELETE' });
    showToast('Product deleted');
    await loadAll();
    refreshPublicData();
  };

  const handleMoveProduct = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= products.length) return;
    const reordered = [...products];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    try {
      await Promise.all(
        reordered.map((item, i) =>
          apiRequest(`/products/${item._id}`, {
            method: 'PUT',
            body: JSON.stringify({ order: i + 1 }),
          })
        )
      );
      showToast('Product order updated');
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleMoveCategory = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    try {
      await Promise.all(
        reordered.map((item, i) =>
          apiRequest(`/categories/${item._id}`, {
            method: 'PUT',
            body: JSON.stringify({ order: i + 1 }),
          })
        )
      );
      showToast('Category order updated');
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleToggleProductFeatured = async (product) => {
    try {
      await apiRequest(`/products/${product._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isFeatured: !product.isFeatured }),
      });
      showToast(
        !product.isFeatured
          ? 'Added to Homepage Featured Products'
          : 'Removed from Featured Products'
      );
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // --- PARTNERS CRUD ---
  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPartner) {
        await apiRequest(`/partners/${editingPartner._id}`, {
          method: 'PUT',
          body: JSON.stringify(partnerForm),
        });
        showToast('Partner brand updated');
      } else {
        await apiRequest('/partners', {
          method: 'POST',
          body: JSON.stringify(partnerForm),
        });
        showToast('Partner brand added');
      }
      setEditingPartner(null);
      setPartnerForm({
        name: '',
        logoUrl: '',
        websiteUrl: '',
        displayOrder: partners.length + 1,
        isActive: true,
      });
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeletePartner = async (id) => {
    if (!window.confirm('Delete this partner brand?')) return;
    await apiRequest(`/partners/${id}`, { method: 'DELETE' });
    showToast('Partner brand deleted');
    await loadAll();
    refreshPublicData();
  };

  // --- CATEGORIES CRUD ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await apiRequest(`/categories/${editingCategory._id}`, {
          method: 'PUT',
          body: JSON.stringify(catForm),
        });
        showToast('Category updated');
      } else {
        await apiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify(catForm),
        });
        showToast('Category created');
      }
      setEditingCategory(null);
      setCatForm({ name: '', description: '', image: '', order: 1, isActive: true });
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await apiRequest(`/categories/${id}`, { method: 'DELETE' });
    showToast('Category deleted');
    await loadAll();
    refreshPublicData();
  };

  // --- TESTIMONIALS CRUD ---
  const handleTestimonialSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTestimonial) {
        await apiRequest(`/testimonials/${editingTestimonial._id}`, {
          method: 'PUT',
          body: JSON.stringify(testForm),
        });
        showToast('Testimonial updated');
      } else {
        await apiRequest('/testimonials', {
          method: 'POST',
          body: JSON.stringify(testForm),
        });
        showToast('Testimonial created');
      }
      setEditingTestimonial(null);
      setTestForm({ quote: '', authorName: '', authorRole: '', rating: 5, isActive: true });
      await loadAll();
      refreshPublicData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteTestimonial = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    await apiRequest(`/testimonials/${id}`, { method: 'DELETE' });
    showToast('Testimonial deleted');
    await loadAll();
    refreshPublicData();
  };

  // --- INQUIRIES ---
  const handleInquiryStatus = async (id, status) => {
    await apiRequest(`/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    showToast('Inquiry status updated');
    loadAll();
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    await apiRequest(`/inquiries/${id}`, { method: 'DELETE' });
    showToast('Inquiry deleted');
    loadAll();
  };

  // --- USERS CRUD ---
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await apiRequest(`/users/${editingUser._id}`, {
          method: 'PUT',
          body: JSON.stringify(userForm),
        });
        showToast('User updated');
      } else {
        await apiRequest('/users', {
          method: 'POST',
          body: JSON.stringify(userForm),
        });
        showToast('User created');
      }
      setEditingUser(null);
      setUserForm({
        name: '',
        email: '',
        password: '',
        role: 'staff',
        department: 'Customer Support',
        isActive: true,
      });
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await apiRequest(`/users/${id}`, { method: 'DELETE' });
      showToast('User deleted');
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  // --- SETTINGS ---
  const handleSettingsSave = async (e) => {
    e.preventDefault();
    await apiRequest('/settings', {
      method: 'PUT',
      body: JSON.stringify(siteSettings),
    });
    showToast('Site settings saved');
    refreshPublicData();
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7F5]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* LEFT DARK FOREST GREEN SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#063D20] text-white flex flex-col justify-between flex-shrink-0 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="px-5 py-6 flex flex-col items-center text-center border-b border-white/10">
            <div
              style={{
                backgroundColor: siteSettings?.brandSettings?.logoBgColor || '#042915',
                padding: `${Number(siteSettings?.brandSettings?.logoPadding ?? 3)}px`,
              }}
              className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FFD500] shadow-md mb-2.5"
            >
              <img
                src={siteSettings?.brandSettings?.logoUrl || ''}
                alt={siteSettings?.brandSettings?.brandName || 'TARK SAFETY'}
                className={`w-full h-full rounded-full ${
                  siteSettings?.brandSettings?.logoFit === 'cover' ? 'object-cover' : 'object-contain'
                }`}
              />
            </div>
            <div className="text-lg font-extrabold tracking-wide">
              {siteSettings?.brandSettings?.brandName || 'TARK SAFETY'}
            </div>
            <div className="text-[10px] font-bold tracking-[0.2em] text-[#FFD500] uppercase mt-0.5">
              {siteSettings?.brandSettings?.brandTagline || 'SAFETY COMES FIRST'}
            </div>
          </div>

          {/* Sidebar Nav */}
          <nav className="py-4 px-3 space-y-1">
            {SIDEBAR_ITEMS.filter((item) => item.id !== 'users' || isSuperAdmin).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#179642] text-white shadow-md'
                      : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/admin-login');
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-emerald-100/85 hover:bg-red-500/20 hover:text-white transition-all mt-2"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <span>Logout</span>
            </button>
          </nav>
        </div>

        {/* Bottom Subtle Accent */}
        <div className="px-5 py-4 border-t border-white/10 text-[11px] text-emerald-200/70">
          MERN Admin Console v1.0
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#063D20] hover:bg-[#F0F8F0]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#063D20]">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F0F8F0] hover:bg-[#FFD500]/30 text-[#063D20] text-xs font-bold border border-[#063D20]/10 transition-colors"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={loadAll}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#063D20] text-[#FFD500] flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-[#063D20] hidden sm:inline">
                {user?.name || 'Admin'}
              </span>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {toast && (
            <div className="bg-[#063D20] text-[#FFD500] px-5 py-3 rounded-xl text-sm font-bold shadow-md flex items-center justify-between">
              <span>{toast}</span>
              <button type="button" onClick={() => setToast('')}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-500 border border-slate-200">
              Loading Admin Dashboard...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#063D20]">Dashboard Overview</h2>
                    <p className="text-sm text-slate-500">
                      Quick summary of TARK SAFETY website content and customer inquiries
                    </p>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Hero Banners', value: banners.length, tab: 'banners' },
                      { label: 'Safety Categories', value: categories.length, tab: 'categories' },
                      { label: 'PPE Products', value: products.length, tab: 'products' },
                      { label: 'Customer Inquiries', value: inquiries.length, tab: 'inquiries' },
                    ].map((stat) => (
                      <button
                        key={stat.label}
                        type="button"
                        onClick={() => setActiveTab(stat.tab)}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-md text-left transition-all"
                      >
                        <div className="text-xs font-bold uppercase text-slate-500">
                          {stat.label}
                        </div>
                        <div className="text-3xl font-extrabold text-[#063D20] mt-2">
                          {stat.value}
                        </div>
                        <div className="text-xs font-semibold text-[#179642] mt-2">
                          Manage →
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* BANNER MANAGEMENT TAB */}
              {activeTab === 'banners' && (
                <BannerManagement
                  banners={banners}
                  stats={bannerStats}
                  serverTime={serverTime}
                  siteSettings={siteSettings}
                  onUpdateSetting={updateBannerSetting}
                  onRefresh={async () => {
                    await loadAll();
                    refreshPublicData();
                  }}
                  onToast={showToast}
                />
              )}

              {/* PRODUCTS CRUD */}
              {activeTab === 'products' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleProductSubmit}
                    className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-extrabold text-[#063D20] flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      {editingProduct ? 'Edit Product' : 'Add Safety Product'}
                    </h2>

                    <input
                      type="text"
                      required
                      placeholder="Product Name"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />

                    <select
                      required
                      value={prodForm.categorySlug}
                      onChange={(e) => setProdForm({ ...prodForm, categorySlug: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {categories.length === 0 ? (
                        <option value="">No categories yet — create one first</option>
                      ) : (
                        categories.map((c) => (
                          <option key={c._id} value={c.slug}>
                            {c.name}
                          </option>
                        ))
                      )}
                    </select>

                    <textarea
                      required
                      rows={2}
                      placeholder="Short Description"
                      value={prodForm.shortDescription}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, shortDescription: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Description"
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    {/* Point-wise Safety Standards */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                          Safety Standards (Point-wise)
                        </label>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {prodForm.standards.length} added
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add or paste standards (e.g. EN 397)"
                          value={newStandard}
                          onChange={(e) => setNewStandard(e.target.value)}
                          onPaste={(e) => {
                            const pasted = e.clipboardData?.getData('text') || '';
                            if (pasted.includes('\n') || pasted.includes(',')) {
                              e.preventDefault();
                              const items = parseBulkStandards(pasted);
                              if (items.length > 0) {
                                setProdForm((prev) => ({
                                  ...prev,
                                  standards: [...prev.standards, ...items],
                                }));
                                setNewStandard('');
                                showToast(`Added ${items.length} standard points`);
                              }
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const val = newStandard.trim();
                              if (!val) return;
                              setProdForm({
                                ...prodForm,
                                standards: [...prodForm.standards, val],
                              });
                              setNewStandard('');
                            }
                          }}
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = newStandard.trim();
                            if (!val) return;
                            setProdForm({
                              ...prodForm,
                              standards: [...prodForm.standards, val],
                            });
                            setNewStandard('');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                      {prodForm.standards.length > 0 && (
                        <div className="space-y-1.5">
                          {prodForm.standards.map((std, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 px-2.5 py-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#179642] flex-shrink-0" />
                              <input
                                type="text"
                                value={std}
                                onChange={(e) => {
                                  const next = [...prodForm.standards];
                                  next[idx] = e.target.value;
                                  setProdForm({ ...prodForm, standards: next });
                                }}
                                className="flex-1 text-xs font-semibold text-[#063D20] bg-transparent focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setProdForm({
                                    ...prodForm,
                                    standards: prodForm.standards.filter((_, i) => i !== idx),
                                  })
                                }
                                aria-label="Remove standard"
                                className="p-1 text-slate-400 hover:text-red-600"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Point-wise Technical Specifications */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-extrabold uppercase tracking-wider text-[#063D20]">
                          Product Specifications (Point-wise)
                        </label>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {prodForm.specs.length} added
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Spec Name (or paste bullet list)"
                          value={newSpec.label}
                          onChange={(e) => setNewSpec({ ...newSpec, label: e.target.value })}
                          onPaste={(e) => {
                            const pasted = e.clipboardData?.getData('text') || '';
                            if (pasted.includes('\n')) {
                              e.preventDefault();
                              const parsed = parseBulkSpecs(pasted);
                              if (parsed.length > 0) {
                                setProdForm((prev) => ({
                                  ...prev,
                                  specs: [...prev.specs, ...parsed],
                                }));
                                setNewSpec({ label: '', value: '' });
                                showToast(`Auto-added ${parsed.length} specification points`);
                              }
                            }
                          }}
                          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Value / Point (e.g. HDPE)"
                            value={newSpec.value}
                            onChange={(e) => setNewSpec({ ...newSpec, value: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (!newSpec.label.trim() && !newSpec.value.trim()) return;
                                setProdForm({
                                  ...prodForm,
                                  specs: [
                                    ...prodForm.specs,
                                    { label: newSpec.label.trim(), value: newSpec.value.trim() },
                                  ],
                                });
                                setNewSpec({ label: '', value: '' });
                              }
                            }}
                            className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newSpec.label.trim() && !newSpec.value.trim()) return;
                              setProdForm({
                                ...prodForm,
                                specs: [
                                  ...prodForm.specs,
                                  { label: newSpec.label.trim(), value: newSpec.value.trim() },
                                ],
                              });
                              setNewSpec({ label: '', value: '' });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold flex-shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Bulk Paste Auto-Point Box */}
                      <div className="space-y-1.5 pt-1">
                        <textarea
                          rows={2}
                          placeholder={"Paste bullet points here (e.g.\n- Brand: GVS\n- Model: FFM223K)"}
                          value={bulkSpecsText}
                          onChange={(e) => setBulkSpecsText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500">
                            Auto-splits <code>- Label: Value</code> lines into points
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const parsed = parseBulkSpecs(bulkSpecsText);
                              if (parsed.length === 0) return;
                              setProdForm((prev) => ({
                                ...prev,
                                specs: [...prev.specs, ...parsed],
                              }));
                              setBulkSpecsText('');
                              showToast(`Auto-added ${parsed.length} specification points`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E9F5E9] hover:bg-[#FFD500] text-[#063D20] text-xs font-bold transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Auto Add Points
                          </button>
                        </div>
                      </div>
                      {prodForm.specs.length > 0 && (
                        <div className="space-y-1.5">
                          {prodForm.specs.map((sp, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 px-2.5 py-1.5"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#179642] flex-shrink-0" />
                              <input
                                type="text"
                                placeholder="Label"
                                value={sp.label}
                                onChange={(e) => {
                                  const next = [...prodForm.specs];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  setProdForm({ ...prodForm, specs: next });
                                }}
                                className="w-2/5 text-xs font-semibold text-slate-600 bg-transparent border-r border-slate-200 pr-2 focus:outline-none"
                              />
                              <input
                                type="text"
                                placeholder="Value"
                                value={sp.value}
                                onChange={(e) => {
                                  const next = [...prodForm.specs];
                                  next[idx] = { ...next[idx], value: e.target.value };
                                  setProdForm({ ...prodForm, specs: next });
                                }}
                                className="flex-1 min-w-0 text-xs font-bold text-[#063D20] bg-transparent focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setProdForm({
                                    ...prodForm,
                                    specs: prodForm.specs.filter((_, i) => i !== idx),
                                  })
                                }
                                aria-label="Remove specification"
                                className="p-1 text-slate-400 hover:text-red-600 flex-shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <ImageUploadField
                      label="Product Image (Separate from Category Image)"
                      value={prodForm.image}
                      maxWidth={900}
                      placeholder="Upload product photo"
                      onChange={(img) => setProdForm({ ...prodForm, image: img })}
                    />

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Display Order
                      </label>
                      <input
                        type="number"
                        placeholder="Display Order"
                        value={prodForm.order}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, order: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <label className="flex items-center gap-2 font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={prodForm.isFeatured}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, isFeatured: e.target.checked })
                          }
                        />
                        Featured
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={prodForm.isActive}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, isActive: e.target.checked })
                          }
                        />
                        Active
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold py-2.5 rounded-xl text-sm"
                      >
                        {editingProduct ? 'Save Changes' : 'Create Product'}
                      </button>
                      {editingProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(null);
                            setProdForm({
                              name: '',
                              categorySlug: 'head-protection',
                              shortDescription: '',
                              description: '',
                              standards: [],
                              specs: [],
                              image: '',
                              order: 0,
                              isFeatured: false,
                              isActive: true,
                            });
                            setNewStandard('');
                            setNewSpec({ label: '', value: '' });
                          }}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
                    {(() => {
                      const filteredProducts =
                        productCategoryFilter === 'all'
                          ? products
                          : products.filter((p) => p.categorySlug === productCategoryFilter);
                      return (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-extrabold text-[#063D20]">
                              Catalogue Products ({filteredProducts.length}
                              {productCategoryFilter !== 'all' ? ` / ${products.length}` : ''})
                            </h2>
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                aria-label="Filter products by category"
                                value={productCategoryFilter}
                                onChange={(e) => setProductCategoryFilter(e.target.value)}
                                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-[#F8FBF8] text-xs font-bold text-[#063D20]"
                              >
                                <option value="all">All Categories ({products.length})</option>
                                {categories.map((cat) => {
                                  const count = products.filter(
                                    (p) => p.categorySlug === cat.slug
                                  ).length;
                                  return (
                                    <option key={cat._id || cat.slug} value={cat.slug}>
                                      {cat.name} ({count})
                                    </option>
                                  );
                                })}
                              </select>
                              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E9F5E9] text-[#063D20]">
                                Featured: {products.filter((p) => p.isFeatured).length}
                              </span>
                            </div>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {filteredProducts.length === 0 ? (
                              <div className="py-8 text-center text-sm text-slate-500">
                                No products found in this category.
                              </div>
                            ) : (
                              filteredProducts.map((p, idx) => {
                                const realIdx = products.findIndex((item) => item._id === p._id);
                                return (
                                  <div key={p._id} className="py-3.5 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3.5">
                                      <img
                                        src={p.image || ''}
                                        alt={p.name}
                                        className="w-14 h-14 object-contain rounded-xl bg-[#F0F8F0] p-1.5"
                                      />
                                      <div>
                                        <div className="font-bold text-[#063D20] text-sm flex items-center gap-2">
                                          <span>{p.name}</span>
                                          {p.isFeatured && (
                                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FFD500] text-[#063D20]">
                                              Featured
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                          {p.categoryName || p.categorySlug} • Order: {p.order ?? idx + 1} •{' '}
                                          {p.isActive ? 'Active' : 'Hidden'}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      {productCategoryFilter === 'all' && (
                                        <>
                                          <button
                                            type="button"
                                            disabled={realIdx === 0}
                                            onClick={() => handleMoveProduct(realIdx, -1)}
                                            title="Move Up"
                                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-35"
                                          >
                                            <ArrowUp className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={realIdx === products.length - 1}
                                            onClick={() => handleMoveProduct(realIdx, 1)}
                                            title="Move Down"
                                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-35"
                                          >
                                            <ArrowDown className="w-3.5 h-3.5" />
                                          </button>
                                        </>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleToggleProductFeatured(p)}
                                        title={
                                          p.isFeatured
                                            ? 'Remove from Homepage Featured'
                                            : 'Feature on Homepage'
                                        }
                                        className={`p-2 rounded-lg transition-colors ${
                                          p.isFeatured
                                            ? 'bg-[#FFD500] text-[#063D20]'
                                            : 'bg-slate-100 text-slate-500 hover:bg-[#FFD500]/40'
                                        }`}
                                      >
                                        <Star className={`w-4 h-4 ${p.isFeatured ? 'fill-[#063D20]' : ''}`} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProduct(p);
                                          setProdForm({
                                            name: p.name,
                                            categorySlug: p.categorySlug,
                                            shortDescription: p.shortDescription,
                                            description: p.description || '',
                                            standards: Array.isArray(p.standards) ? [...p.standards] : [],
                                            specs: Array.isArray(p.specs)
                                              ? p.specs.map((s) => ({
                                                  label: s.label || '',
                                                  value: s.value || '',
                                                }))
                                              : [],
                                            image: p.image || '',
                                            order: p.order || 0,
                                            isFeatured: Boolean(p.isFeatured),
                                            isActive: Boolean(p.isActive),
                                          });
                                          setNewStandard('');
                                          setNewSpec({ label: '', value: '' });
                                        }}
                                        className="p-2 rounded-lg bg-[#E9F5E9] text-[#063D20] hover:bg-[#FFD500]"
                                      >
                                        <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProduct(p._id)}
                                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* SITE CONTENT, NAVBAR & FOOTER */}
              {activeTab === 'site-content' && (
                <SiteContentManagement
                  siteSettings={siteSettings}
                  onSaved={async () => {
                    await loadAll();
                    refreshPublicData();
                  }}
                  notify={showToast}
                />
              )}

              {/* PARTNER BRANDS CRUD */}
              {activeTab === 'partners' && (
                <PartnerBrandManagement
                  partners={partners}
                  onRefresh={async () => {
                    await loadAll();
                    refreshPublicData();
                  }}
                  onToast={showToast}
                />
              )}

              {/* ABOUT US CMS TAB */}
              {activeTab === 'about' && (
                <AboutManagement
                  aboutData={aboutData}
                  onRefresh={async () => {
                    await loadAll();
                    refreshPublicData();
                  }}
                  onToast={showToast}
                />
              )}

              {/* CATEGORIES CRUD */}
              {activeTab === 'categories' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleCategorySubmit}
                    className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-extrabold text-[#063D20]">
                      {editingCategory ? 'Edit Category' : 'Add Category'}
                    </h2>
                    <input
                      type="text"
                      required
                      placeholder="Category Name"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Description"
                      value={catForm.description}
                      onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <ImageUploadField
                      label="Category Image (Shown in Explore Our Safety Categories)"
                      value={catForm.image}
                      maxWidth={800}
                      placeholder="Upload category photo"
                      onChange={(img) => setCatForm({ ...catForm, image: img })}
                    />
                    <input
                      type="number"
                      placeholder="Display Order"
                      value={catForm.order}
                      onChange={(e) => setCatForm({ ...catForm, order: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#063D20] text-white font-bold py-2.5 rounded-xl text-sm"
                      >
                        {editingCategory ? 'Update Category' : 'Create Category'}
                      </button>
                      {editingCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(null);
                            setCatForm({
                              name: '',
                              description: '',
                              image: '',
                              order: 1,
                              isActive: true,
                            });
                          }}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs divide-y divide-slate-100">
                    {categories.map((c, idx) => (
                      <div key={c._id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={c.image || ''}
                            alt={c.name}
                            className="w-12 h-12 object-contain rounded-xl bg-[#F0F8F0] p-1"
                          />
                          <div>
                            <div className="font-bold text-[#063D20] text-sm">
                              {c.name}{' '}
                              <span className="text-[11px] font-semibold text-slate-400">
                                (Order: {c.order ?? idx + 1})
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 line-clamp-1">
                              {c.description}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveCategory(idx, -1)}
                            title="Move Up"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-35"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === categories.length - 1}
                            onClick={() => handleMoveCategory(idx, 1)}
                            title="Move Down"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F0F8F0] disabled:opacity-35"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(c);
                              setCatForm({
                                name: c.name,
                                description: c.description,
                                image: c.image,
                                order: c.order || 1,
                                isActive: Boolean(c.isActive),
                              });
                            }}
                            className="p-2 rounded-lg bg-[#E9F5E9] text-[#063D20] hover:bg-[#FFD500]"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(c._id)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TESTIMONIALS CRUD */}
              {activeTab === 'testimonials' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleTestimonialSubmit}
                    className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-extrabold text-[#063D20]">
                      {editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
                    </h2>
                    <textarea
                      required
                      rows={3}
                      placeholder="Customer Feedback Quote"
                      value={testForm.quote}
                      onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Customer Name"
                      value={testForm.authorName}
                      onChange={(e) => setTestForm({ ...testForm, authorName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Role / Designation"
                      value={testForm.authorRole}
                      onChange={(e) => setTestForm({ ...testForm, authorRole: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <select
                      value={testForm.rating}
                      onChange={(e) => setTestForm({ ...testForm, rating: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#063D20] text-white font-bold py-2.5 rounded-xl text-sm"
                      >
                        {editingTestimonial ? 'Update' : 'Create'}
                      </button>
                      {editingTestimonial && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTestimonial(null);
                            setTestForm({
                              quote: '',
                              authorName: '',
                              authorRole: '',
                              rating: 5,
                              isActive: true,
                            });
                          }}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs divide-y divide-slate-100">
                    {testimonials.map((t) => (
                      <div key={t._id} className="py-4 flex items-start justify-between gap-4">
                        <div>
                          <div className="font-bold text-[#063D20] text-sm">
                            {t.authorName}{' '}
                            <span className="font-normal text-slate-500">({t.authorRole})</span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1 italic">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTestimonial(t);
                              setTestForm({
                                quote: t.quote,
                                authorName: t.authorName,
                                authorRole: t.authorRole,
                                rating: t.rating || 5,
                                isActive: Boolean(t.isActive),
                              });
                            }}
                            className="p-2 rounded-lg bg-[#E9F5E9] text-[#063D20] hover:bg-[#FFD500]"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTestimonial(t._id)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INQUIRIES */}
              {activeTab === 'inquiries' && (
                <EnquiryManagement
                  inquiries={inquiries}
                  onRefresh={loadAll}
                  onToast={showToast}
                />
              )}

              {/* USERS CRUD (Super Admin only) */}
              {activeTab === 'users' && isSuperAdmin && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleUserSubmit}
                    className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-extrabold text-[#063D20]">
                      {editingUser ? 'Edit Account' : 'Create Staff / Admin'}
                    </h2>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="email"
                      required
                      disabled={Boolean(editingUser)}
                      placeholder="Email Address"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100"
                    />
                    <input
                      type="password"
                      required={!editingUser}
                      placeholder={
                        editingUser ? 'New Password (optional)' : 'Password (min 6 chars)'
                      }
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                      <option value="superadmin">Super Admin</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Department"
                      value={userForm.department}
                      onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#063D20] text-white font-bold py-2.5 rounded-xl text-sm"
                      >
                        {editingUser ? 'Update User' : 'Create User'}
                      </button>
                      {editingUser && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUser(null);
                            setUserForm({
                              name: '',
                              email: '',
                              password: '',
                              role: 'staff',
                              department: 'Customer Support',
                              isActive: true,
                            });
                          }}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs divide-y divide-slate-100">
                    {users.map((u) => (
                      <div key={u._id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="font-bold text-[#063D20] text-sm">
                            {u.name}{' '}
                            <span className="ml-1.5 text-[11px] uppercase px-2 py-0.5 rounded-full bg-[#E9F5E9] text-[#0B5D32]">
                              {u.role}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">
                            {u.email} • {u.department || 'Operations'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(u);
                              setUserForm({
                                name: u.name,
                                email: u.email,
                                password: '',
                                role: u.role,
                                department: u.department || '',
                                isActive: Boolean(u.isActive),
                              });
                            }}
                            className="p-2 rounded-lg bg-[#E9F5E9] text-[#063D20] hover:bg-[#FFD500]"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SETTINGS */}
              {activeTab === 'settings' && (
                <form
                  onSubmit={handleSettingsSave}
                  className="bg-white rounded-2xl p-8 border border-slate-200 shadow-2xs max-w-2xl space-y-4"
                >
                  <h2 className="text-lg font-extrabold text-[#063D20]">
                    WhatsApp &amp; Corporate Contact Configuration
                  </h2>

                  <div>
                    <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                      WhatsApp Business Number (with country code, digits only)
                    </label>
                    <input
                      type="text"
                      value={siteSettings.whatsappNumber || ''}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, whatsappNumber: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                      CallMeBot API Key (for Auto WhatsApp Alerts Without Visitor Login)
                    </label>
                    <input
                      type="text"
                      placeholder="Enter CallMeBot API key for the WhatsApp number above"
                      value={siteSettings.callmebotApiKey || ''}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, callmebotApiKey: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      To activate a new number: save +34 644 51 95 23 in WhatsApp on that phone, send{' '}
                      <strong>I allow callmebot to send me messages</strong>, then paste the returned API key here.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                      Predefined WhatsApp Greeting Message
                    </label>
                    <textarea
                      rows={2}
                      value={siteSettings.whatsappGreeting || ''}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, whatsappGreeting: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Company Phone
                      </label>
                      <input
                        type="text"
                        value={siteSettings.companyPhone || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, companyPhone: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Business Hours
                      </label>
                      <input
                        type="text"
                        value={siteSettings.businessHours || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, businessHours: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Official Company Email
                      </label>
                      <input
                        type="email"
                        value={siteSettings.companyEmail || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, companyEmail: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Office Address
                      </label>
                      <input
                        type="text"
                        value={siteSettings.companyAddress || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, companyAddress: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                      Google Maps Embed URL or &lt;iframe&gt; Code (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="https://www.google.com/maps/embed?... or paste <iframe> code"
                      value={siteSettings.googleMapsEmbedUrl || ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const match = raw.match(/src\s*=\s*["']([^"']+)["']/i);
                        setSiteSettings({
                          ...siteSettings,
                          googleMapsEmbedUrl: match ? match[1].trim() : raw,
                        });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Leave blank to auto-generate the map from Company Address, or paste a Google Maps Embed URL / &lt;iframe&gt; snippet.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                      Google Maps Directions URL (optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://maps.google.com/?q=..."
                      value={siteSettings.googleMapsDirectionsUrl || ''}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          googleMapsDirectionsUrl: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        3D Banner Transition Style
                      </label>
                      <select
                        value={siteSettings.bannerTransition || 'cube'}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, bannerTransition: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="cube">3D Cube Rotation</option>
                        <option value="cuboid">3D Cuboid</option>
                        <option value="cuboid-parallax">3D Cuboid + 3D Parallax</option>
                        <option value="cuboid-parallax-mouse">3D Cuboid + 3D Parallax + Mouse 3D</option>
                        <option value="layered">3D Layered Slide</option>
                        <option value="parallax">3D Parallax Transition</option>
                        <option value="zoom">3D Zoom Transition</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Auto Slide Interval (Seconds)
                      </label>
                      <select
                        value={siteSettings.bannerIntervalSeconds || 5}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            bannerIntervalSeconds: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value={3}>3 Seconds</option>
                        <option value={5}>5 Seconds</option>
                        <option value={8}>8 Seconds</option>
                        <option value={10}>10 Seconds</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={siteSettings.instagramUrl || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, instagramUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#063D20] uppercase mb-1">
                        Facebook URL
                      </label>
                      <input
                        type="url"
                        value={siteSettings.facebookUrl || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, facebookUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold px-6 py-3 rounded-xl text-sm"
                  >
                    Save Settings
                  </button>
                </form>
              )}
            </>
          )}
        </main>

        {/* Bottom Dark Green Strip */}
        <footer className="bg-[#063D20] text-white px-6 py-3.5 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 border-t-2 border-[#FFD500]">
          <span>&copy; 2026 TARK SAFETY. All Rights Reserved.</span>
          <span className="italic font-semibold text-[#FFD500]">Safety Comes First.</span>
        </footer>
      </div>
    </div>
  );
}
