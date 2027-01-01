import { useEffect, useState } from 'react';
import { getCategories } from '../../services/categoryService';
import { getIndustries } from '../../services/industryService';

const getImageSrc = (img) => {
  if (!img) return '';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function ProductForm({ initial, onSubmit, onCancel }) {
  const [cats, setCats] = useState([]);
  const [inds, setInds] = useState([]);
  const [f, setF] = useState({
    name: '',
    sku: '',
    category: '',
    industries: [],
    shortDescription: '',
    description: '',
    features: '',
    applications: '',
    standards: '',
    featured: false,
    active: true,
    image: null,
    gallery: [],
    existingGallery: [],
    existingImage: '',
  });

  useEffect(() => {
    Promise.all([getCategories(), getIndustries()]).then(([c, i]) => {
      setCats(Array.isArray(c.data) ? c.data : []);
      setInds(Array.isArray(i.data) ? i.data : []);
    });

    if (initial) {
      setF({
        ...initial,
        category: initial.category?._id || initial.category || '',
        industries: (initial.industries || []).map((x) => x._id || x),
        features: (initial.features || []).join('\n'),
        applications: (initial.applications || []).join('\n'),
        standards: (initial.standards || []).join('\n'),
        image: null,
        gallery: [],
        existingImage: initial.image || '',
        existingGallery: initial.gallery || [],
      });
    }
  }, [initial]);

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const removeExistingGalleryItem = (index) => {
    setF((x) => ({
      ...x,
      existingGallery: x.existingGallery.filter((_, i) => i !== index),
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData();

    ['name', 'sku', 'category', 'shortDescription', 'description'].forEach((k) => {
      fd.append(k, f[k] || '');
    });

    ['features', 'applications', 'standards'].forEach((k) => {
      const items = (f[k] || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
      fd.append(k, JSON.stringify(items));
    });

    fd.append('industries', JSON.stringify(f.industries));
    fd.append('featured', f.featured);
    fd.append('active', f.active);

    // Keep existing gallery URLs that weren't deleted
    if (f.existingGallery && f.existingGallery.length > 0) {
      fd.append('gallery', JSON.stringify(f.existingGallery));
    }

    if (f.image) {
      fd.append('image', f.image);
    }

    if (f.gallery && f.gallery.length > 0) {
      Array.from(f.gallery).forEach((file) => {
        fd.append('gallery', file);
      });
    }

    onSubmit(fd);
  };

  return (
    <form className="admin-form" onSubmit={submit}>
      <div className="form-row">
        <div>
          <label className="admin-field-label">Product name *</label>
          <input
            required
            placeholder="e.g. Welding Safety Helmet"
            value={f.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
        <div>
          <label className="admin-field-label">SKU / model number</label>
          <input
            placeholder="e.g. TARK-WELD-001"
            value={f.sku}
            onChange={(e) => set('sku', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div>
          <label className="admin-field-label">Category *</label>
          <select
            required
            value={f.category}
            onChange={(e) => set('category', e.target.value)}
          >
            <option value="">Select category...</option>
            {cats.map((x) => (
              <option key={x._id} value={x._id}>
                {x.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="admin-field-label">Industries (Ctrl / Cmd for multiple)</label>
          <select
            multiple
            value={f.industries}
            onChange={(e) =>
              set('industries', [...e.target.selectedOptions].map((o) => o.value))
            }
            style={{ minHeight: 90 }}
          >
            {inds.map((x) => (
              <option key={x._id} value={x._id}>
                {x.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="admin-field-label">Short description</label>
        <input
          placeholder="Brief 1-line product summary..."
          value={f.shortDescription}
          onChange={(e) => set('shortDescription', e.target.value)}
        />
      </div>

      <div>
        <label className="admin-field-label">Full description</label>
        <textarea
          rows="4"
          placeholder="Detailed product explanation for the 'About this product' section..."
          value={f.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </div>

      <div className="form-row">
        <div>
          <label className="admin-field-label">Key features (one per line)</label>
          <textarea
            rows="5"
            placeholder="Welding protection&#10;Eye and face protection&#10;Suitable for metalworking&#10;Comfortable headgear"
            value={f.features}
            onChange={(e) => set('features', e.target.value)}
          />
        </div>
        <div>
          <label className="admin-field-label">Applications (one per line)</label>
          <textarea
            rows="5"
            placeholder="Welding&#10;Metal fabrication&#10;Grinding&#10;Manufacturing"
            value={f.applications}
            onChange={(e) => set('applications', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="admin-field-label">Standards (one per line)</label>
        <textarea
          rows="3"
          placeholder="EN 175&#10;EN 379"
          value={f.standards}
          onChange={(e) => set('standards', e.target.value)}
        />
      </div>

      <div className="form-row">
        <div>
          <label className="file-input">
            <strong>Main Product Image</strong>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => set('image', e.target.files[0])}
            />
          </label>
          {f.existingImage && !f.image && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <img
                src={getImageSrc(f.existingImage)}
                alt="Current main"
                style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }}
              />
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Current main image</span>
            </div>
          )}
        </div>

        <div>
          <label className="file-input">
            <strong>Gallery Images (Multiple angles)</strong>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => set('gallery', e.target.files)}
            />
          </label>

          {f.existingGallery.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                Existing gallery images (click to remove):
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {f.existingGallery.map((src, i) => (
                  <div
                    key={i}
                    style={{ position: 'relative', cursor: 'pointer' }}
                    onClick={() => removeExistingGalleryItem(i)}
                    title="Click to remove from gallery"
                  >
                    <img
                      src={getImageSrc(src)}
                      alt=""
                      style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--line)' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        background: '#e11d48',
                        color: '#fff',
                        borderRadius: '50%',
                        width: 16,
                        height: 16,
                        fontSize: 10,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      &times;
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="checks">
        <label>
          <input
            type="checkbox"
            checked={f.featured}
            onChange={(e) => set('featured', e.target.checked)}
          />{' '}
          <strong>Featured product</strong> (Shows on homepage)
        </label>
        <label>
          <input
            type="checkbox"
            checked={f.active}
            onChange={(e) => set('active', e.target.checked)}
          />{' '}
          <strong>Active</strong> (Visible to customers)
        </label>
      </div>

      <div className="form-actions">
        <button className="btn btn-primary">Save product</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

