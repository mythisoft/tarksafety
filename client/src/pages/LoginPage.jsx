import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Shield, UserCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { DEFAULT_BRAND_SETTINGS } from '../config/siteConfig';

export default function LoginPage({ portal = 'admin' }) {
  const isAdmin = portal === 'admin';
  const { login, loading } = useAuth();
  const { settings } = useApp();
  const brand = { ...DEFAULT_BRAND_SETTINGS, ...(settings?.brandSettings || {}) };
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const loggedIn = await login(email, password, portal);
      navigate(loggedIn.role === 'admin' || loggedIn.role === 'superadmin' ? '/admin' : '/staff');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F0F8F0] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-[#063D20]/10 overflow-hidden">
        <div className="bg-[#063D20] text-white p-6 sm:p-8 text-center space-y-3">
          <div
            style={{
              backgroundColor: brand.logoBgColor || '#042915',
              padding: `${Number(brand.logoPadding ?? 3)}px`,
            }}
            className="w-16 h-16 rounded-full mx-auto overflow-hidden border-2 border-[#FFD500]"
          >
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt={brand.brandName}
                className={`w-full h-full rounded-full ${
                  brand.logoFit === 'cover' ? 'object-cover' : 'object-contain'
                }`}
              />
            ) : (
              <div className="w-full h-full rounded-full flex items-center justify-center text-[#FFD500] font-black text-lg">
                TS
              </div>
            )}
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FFD500] text-xs font-bold uppercase tracking-wider">
            {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
            <span>{isAdmin ? 'Administrator Portal' : 'Staff Operations Portal'}</span>
          </div>
          <h1 className="text-2xl font-extrabold">
            {isAdmin ? 'Admin Login' : 'Staff Login'}
          </h1>
          <p className="text-xs text-emerald-100/80">
            {isAdmin
              ? 'Sign in to manage products, categories, testimonials, staff, and inquiries.'
              : 'Sign in to review and respond to customer safety inquiries.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#063D20] uppercase mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAdmin ? 'Enter admin email' : 'Enter staff email'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063D20] uppercase mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold py-3 rounded-xl shadow-md transition-all disabled:opacity-60"
          >
            {loading ? 'Signing in...' : `Sign In as ${isAdmin ? 'Admin' : 'Staff'}`}
          </button>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="inline-flex items-center gap-1 text-[#063D20] font-semibold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </Link>
            <Link
              to={isAdmin ? '/staff-login' : '/admin-login'}
              className="text-[#0B5D32] font-semibold hover:underline"
            >
              {isAdmin ? 'Staff Login →' : 'Admin Login →'}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
