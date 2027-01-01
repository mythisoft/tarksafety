import { useState } from 'react';
import { Eye, MessageSquare, Search, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/api';

const STATUS_OPTIONS = ['New', 'Pending', 'In Progress', 'Responded', 'Closed'];

const STATUS_COLORS = {
  New: 'bg-emerald-50 text-[#179642] border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Responded: 'bg-purple-50 text-purple-700 border-purple-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function EnquiryManagement({ inquiries, onRefresh, onToast }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('New');
  const [saving, setSaving] = useState(false);

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (inq.name || '').toLowerCase().includes(q) ||
      (inq.email || '').toLowerCase().includes(q) ||
      (inq.phone || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openDetails = (inq) => {
    setSelected(inq);
    setStatusDraft(inq.status || 'New');
    setNotesDraft(inq.notes || '');
  };

  const handleSaveDetails = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiRequest(`/inquiries/${selected._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: statusDraft, notes: notesDraft }),
      });
      onToast('Enquiry updated');
      setSelected(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (id, status) => {
    try {
      await apiRequest(`/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      onToast('Enquiry status updated');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      await apiRequest(`/inquiries/${id}`, { method: 'DELETE' });
      onToast('Enquiry deleted');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#E9F5E9] text-[#063D20] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20]">
              Enquiry Management
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Search, filter, review, add internal notes, and update customer enquiries
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#063D20]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#063D20] bg-white"
        >
          <option value="All">All Statuses ({inquiries.length})</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#E9F5E9] text-[#063D20] text-xs font-bold">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Category / Subject</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 text-sm">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr key={inq._id} className="hover:bg-[#F0F8F0]/40">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#063D20]">{inq.name}</div>
                      <div className="text-xs text-slate-500">
                        {inq.email} • {inq.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs font-bold text-[#0B5D32]">
                        {inq.category || inq.categoryInterest || 'General Enquiry'}
                      </div>
                      <div className="text-xs text-slate-600 truncate max-w-[220px]">
                        {inq.subject || inq.message}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={inq.status || 'New'}
                        onChange={(e) => handleQuickStatus(inq._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                          STATUS_COLORS[inq.status] || STATUS_COLORS.New
                        }`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(inq)}
                          className="p-1.5 rounded-lg bg-[#E9F5E9] hover:bg-[#FFD500] text-[#063D20]"
                          title="View Details & Notes"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(inq._id)}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                          title="Delete Enquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Details & Internal Notes Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#063D20] text-white flex items-center justify-between rounded-t-3xl">
              <h3 className="text-lg font-extrabold">Enquiry Details</h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-[#F0F8F0] p-4 rounded-2xl">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Customer</div>
                  <div className="font-bold text-[#063D20]">{selected.name}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Company</div>
                  <div className="font-semibold text-slate-700">
                    {selected.companyName || selected.company || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Email</div>
                  <div className="text-slate-700">{selected.email}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Phone</div>
                  <div className="text-slate-700">{selected.phone}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Category</div>
                  <div className="text-slate-700">
                    {selected.category || selected.categoryInterest || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Product</div>
                  <div className="text-slate-700">{selected.productName || '—'}</div>
                </div>
              </div>

              {selected.subject && (
                <div>
                  <div className="text-xs font-bold uppercase text-[#063D20]">Subject</div>
                  <div className="text-slate-800 font-semibold mt-0.5">{selected.subject}</div>
                </div>
              )}

              <div>
                <div className="text-xs font-bold uppercase text-[#063D20]">Message</div>
                <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 mt-1">
                  {selected.message}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
                    Enquiry Status
                  </label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Add follow-up notes (internal only)..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveDetails}
                  className="flex-1 bg-[#063D20] hover:bg-[#0B5D32] text-white font-bold py-2.5 rounded-xl text-sm"
                >
                  {saving ? 'Saving...' : 'Save Status & Notes'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
