import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function PartnerBrandManagement({ partners, onRefresh, onToast }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [status, setStatus] = useState('active');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [draggedId, setDraggedId] = useState(null);
  const [previewBrand, setPreviewBrand] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setWebsiteUrl('');
    setDisplayOrder(partners.length + 1);
    setStatus('active');
    setLogoFile(null);
    setLogoPreview('');
    setFormError('');
  };

  const handleEditClick = (brand) => {
    setEditing(brand);
    setName(brand.name || '');
    setWebsiteUrl(brand.websiteUrl || '');
    setDisplayOrder(brand.displayOrder || 1);
    setStatus(brand.status || 'active');
    setLogoFile(null);
    setLogoPreview(brand.logo?.url || brand.logoUrl || '');
    setFormError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError('Invalid image format. Only JPG, JPEG, PNG, and WebP logos are allowed.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('Logo file size must be under 8MB.');
      return;
    }
    setFormError('');
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Brand Name is required.');
      return;
    }
    if (!editing && !logoFile) {
      setFormError('Brand Logo upload is required.');
      return;
    }

    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('websiteUrl', websiteUrl.trim());
    fd.append('displayOrder', String(displayOrder || 1));
    fd.append('status', status);
    if (logoFile) fd.append('logo', logoFile);

    setSubmitting(true);
    try {
      if (editing) {
        await apiRequest(`/partner-brands/${editing._id}`, {
          method: 'PUT',
          body: fd,
        });
        onToast('Partner brand updated successfully');
      } else {
        await apiRequest('/partner-brands', {
          method: 'POST',
          body: fd,
        });
        onToast('Partner brand added successfully');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setFormError(err.message || 'Failed to save partner brand');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (brand) => {
    const nextStatus = brand.status === 'active' ? 'inactive' : 'active';
    try {
      await apiRequest(`/partner-brands/${brand._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      onToast(`Partner brand ${nextStatus === 'active' ? 'activated' : 'deactivated'}`);
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/partner-brands/${deleteTarget._id}`, { method: 'DELETE' });
      onToast('Partner brand deleted');
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const ids = partners.map((p) => p._id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...ids];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setDraggedId(null);

    try {
      await apiRequest('/partner-brands/reorder', {
        method: 'PATCH',
        body: JSON.stringify({ orderedIds: reordered }),
      });
      onToast('Partner display order updated');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#E9F5E9] text-[#063D20] flex items-center justify-center">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20]">Partner Brands</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Add, edit, reorder, and manage partner brand logos displayed on the homepage
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4 h-fit"
        >
          <h3 className="text-base font-extrabold text-[#063D20] flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>{editing ? 'Edit Partner Brand' : 'Add Partner Brand'}</span>
          </h3>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
              Brand Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 3M Safety"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-[#063D20]">
              Brand Logo * (JPG, PNG, WebP)
            </label>
            {logoPreview ? (
              <div className="h-24 rounded-xl border border-slate-200 bg-[#F0F8F0]/50 p-3 flex items-center justify-center">
                <img
                  src={logoPreview}
                  alt="Partner logo preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="h-24 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                No logo selected
              </div>
            )}
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>{logoPreview ? 'Replace Logo' : 'Upload Logo from Device'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
              Website URL (optional)
            </label>
            <input
              type="url"
              placeholder="https://partner-website.com"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#063D20] mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-[#063D20] hover:bg-[#0B5D32] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {submitting ? 'Saving...' : editing ? 'Update Brand' : 'Add Brand'}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Right List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#063D20]">
              Partner Brands ({partners.length})
            </h3>
            <span className="text-xs text-slate-500">Drag rows to reorder</span>
          </div>

          {partners.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-[#063D20]">No Partner Brands Added Yet</div>
              <p className="text-xs text-slate-500">
                Use the form on the left to upload your first partner brand logo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E9F5E9] text-[#063D20] text-xs font-bold">
                    <th className="py-3 px-3">#</th>
                    <th className="py-3 px-3">Logo</th>
                    <th className="py-3 px-3">Brand Name</th>
                    <th className="py-3 px-3">Order</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {partners.map((brand, idx) => {
                    const logoSrc = brand.logo?.url || brand.logoUrl || '';
                    return (
                      <tr
                        key={brand._id}
                        draggable
                        onDragStart={() => setDraggedId(brand._id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropReorder(brand._id)}
                        className={`hover:bg-[#F0F8F0]/40 cursor-grab ${
                          draggedId === brand._id ? 'opacity-50' : ''
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1 text-slate-500">
                            <GripVertical className="w-4 h-4 text-slate-400" />
                            <span>{idx + 1}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="w-20 h-11 rounded-lg border border-slate-200 bg-white p-1 flex items-center justify-center">
                            {logoSrc ? (
                              <img
                                src={logoSrc}
                                alt={brand.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-xs font-bold text-[#063D20]">
                                {brand.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-[#063D20]">{brand.name}</div>
                          {brand.websiteUrl && (
                            <a
                              href={brand.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#0B5D32] hover:underline"
                            >
                              <span className="truncate max-w-[160px]">{brand.websiteUrl}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-700">
                          #{brand.displayOrder || idx + 1}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                              brand.status === 'active'
                                ? 'bg-emerald-50 text-[#179642] border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {brand.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewBrand(brand)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              title="Preview"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditClick(brand)}
                              className="p-1.5 rounded-lg bg-[#179642] hover:bg-[#063D20] text-white"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(brand)}
                              className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-900 text-white"
                              title={brand.status === 'active' ? 'Deactivate' : 'Activate'}
                            >
                              {brand.status === 'active' ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(brand)}
                              className="p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewBrand && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewBrand(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-[#063D20]">Brand Preview</h3>
              <button type="button" onClick={() => setPreviewBrand(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="h-28 rounded-2xl bg-[#F0F8F0] p-4 flex items-center justify-center border border-[#063D20]/10">
              <img
                src={previewBrand.logo?.url || previewBrand.logoUrl}
                alt={previewBrand.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="font-bold text-[#063D20]">{previewBrand.name}</div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-[#063D20]">Confirm Brand Deletion</h3>
            <p className="text-sm text-slate-600">
              Delete <span className="font-bold text-[#063D20]">{deleteTarget.name}</span>? This
              will also remove its uploaded logo.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Delete Brand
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
