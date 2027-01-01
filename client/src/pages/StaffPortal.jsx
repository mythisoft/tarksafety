import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, MessageSquare, PackageCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function StaffPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [inqData, prodData] = await Promise.all([
        apiRequest('/inquiries'),
        apiRequest('/products'),
      ]);
      setInquiries(inqData);
      setProducts(prodData);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateInquiryStatus = async (id, status, notes) => {
    setSavingId(id);
    try {
      const updated = await apiRequest(`/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, notes }),
      });
      setInquiries((prev) => prev.map((item) => (item._id === id ? updated : item)));
    } finally {
      setSavingId('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F8F0]/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="bg-[#063D20] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FFD500]">
              TARK SAFETY Staff Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Welcome, {user?.name || 'Staff Member'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
              {user?.email} • {user?.department || 'Customer Support'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/staff-login');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFD500] text-[#063D20] text-sm font-bold"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-emerald-900/10 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Total Inquiries</div>
            <div className="text-3xl font-extrabold text-[#063D20] mt-1">{inquiries.length}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-emerald-900/10 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Pending / New</div>
            <div className="text-3xl font-extrabold text-amber-600 mt-1">
              {inquiries.filter((i) => i.status !== 'Closed' && i.status !== 'Responded').length}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-emerald-900/10 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Active Catalogue Products</div>
            <div className="text-3xl font-extrabold text-[#0B5D32] mt-1">{products.length}</div>
          </div>
        </div>

        {/* Inquiries Management */}
        <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-emerald-900/10 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#063D20]" />
            <h2 className="text-lg font-extrabold text-[#063D20]">Customer Safety Inquiries</h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Loading inquiries...</div>
          ) : inquiries.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">No inquiries received yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {inquiries.map((inq) => (
                <div key={inq._id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#063D20]">{inq.name}</span>
                      {inq.company && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F0F8F0] text-[#0B5D32] font-semibold">
                          {inq.company}
                        </span>
                      )}
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {inq.categoryInterest}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {inq.email} • {inq.phone}
                    </div>
                    <p className="text-sm text-slate-700 mt-1">{inq.message}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={inq.status || 'New'}
                      disabled={savingId === inq._id}
                      onChange={(e) => updateInquiryStatus(inq._id, e.target.value, inq.notes)}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#063D20] bg-white"
                    >
                      <option value="New">New</option>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Responded">Responded</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Product Reference */}
        <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <PackageCheck className="w-5 h-5 text-[#063D20]" />
            <h2 className="text-lg font-extrabold text-[#063D20]">Active PPE Catalogue Reference</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p._id} className="p-4 rounded-2xl border border-slate-200 flex items-center gap-3">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-14 h-14 object-contain rounded-lg bg-[#F0F8F0] p-1"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-[#F0F8F0]" />
                )}
                <div>
                  <div className="text-sm font-bold text-[#063D20] line-clamp-1">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.categoryName || p.categorySlug}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
