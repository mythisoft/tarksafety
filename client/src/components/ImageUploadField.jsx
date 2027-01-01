import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function ImageUploadField({
  label = 'Image',
  value,
  onChange,
  folder = 'assets',
  placeholder = 'https://res.cloudinary.com/...',
}) {
  const fileInputRef = useRef(null);
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);
      const res = await apiRequest('/upload', {
        method: 'POST',
        body: formData,
      });
      if (res?.url) {
        onChange(res.url);
      }
    } catch (err) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-[#063D20]">{label}</span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E9F5E9] hover:bg-[#FFD500] text-[#063D20] text-xs font-bold border border-[#063D20]/15 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{processing ? 'Uploading to Cloudinary...' : 'Upload Image'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt="Preview"
            className="w-14 h-12 rounded-xl object-cover border border-slate-200 bg-[#F0F8F0] flex-shrink-0"
          />
        )}
        <input
          type="text"
          placeholder={placeholder}
          value={value?.startsWith('data:') ? 'Device image selected' : value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
        />
      </div>
    </div>
  );
}
