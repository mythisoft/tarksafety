import { useEffect, useState } from 'react';
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productService';
import AdminTable from '../../components/admin/AdminTable';
import ProductForm from '../../components/admin/ProductForm';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function Products() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const load = () => {
    setLoading(true);
    return getAdminProducts()
      .then((r) => setRows(Array.isArray(r.data) ? r.data : []))
      .catch(() => setError('Unable to load products. Check that the API is running on port 5000.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (form) => {
    setError('');
    try {
      if (editing) await updateProduct(editing._id, form);
      else await createProduct(form);
      setOpen(false);
      setEditing(null);
      await load();
    } catch {
      setError('Could not save this product. Check the required fields.');
    }
  };

  const del = async (row) => {
    if (!confirm(`Delete ${row.name}?`)) return;
    try {
      await deleteProduct(row._id);
      await load();
    } catch {
      setError('Could not delete this product.');
    }
  };

  const visible = rows.filter((row) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${row.name || ''} ${row.sku || ''} ${row.category?.name || ''}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="admin-title">
        <div>
          <span className="eyebrow green">CATALOGUE</span>
          <h1>Products</h1>
          <p className="admin-lead">Add, edit and hide products shown on the public catalogue.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          Add product
        </button>
      </div>
      {error && <div className="error-box">{error}</div>}
      {open ? (
        <div className="admin-panel">
          <h2 className="admin-panel-title">{editing ? 'Edit product' : 'Add product'}</h2>
          <ProductForm
            initial={editing}
            onSubmit={save}
            onCancel={() => {
              setOpen(false);
              setEditing(null);
            }}
          />
        </div>
      ) : (
        <>
          <div className="admin-toolbar">
            <input
              className="admin-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
            />
            <span className="admin-count">
              {visible.length} {visible.length === 1 ? 'product' : 'products'}
            </span>
          </div>
          <AdminTable
            loading={loading}
            rows={visible}
            columns={[
              {
                key: 'image',
                label: 'Image',
                render: (r) => (
                  <img
                    className="admin-thumb"
                    src={getImageSrc(r.image)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = '/images/catalog/respirators-page.png';
                    }}
                  />
                ),
              },
              { key: 'name', label: 'Product' },
              { key: 'category', label: 'Category', render: (r) => r.category?.name || '—' },
              {
                key: 'featured',
                label: 'Featured',
                render: (r) => (r.featured ? <span className="admin-badge yes">Yes</span> : 'No'),
              },
              {
                key: 'active',
                label: 'Status',
                render: (r) =>
                  r.active ? (
                    <span className="admin-badge yes">Active</span>
                  ) : (
                    <span className="admin-badge no">Hidden</span>
                  ),
              },
            ]}
            onEdit={(r) => {
              setEditing(r);
              setOpen(true);
            }}
            onDelete={del}
          />
        </>
      )}
    </div>
  );
}
