import SimpleManager from '../../components/admin/SimpleManager';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/categoryService';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/respirators-page.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function Categories() {
  return (
    <SimpleManager
      title="Categories"
      label="category"
      eyebrow="CATALOGUE"
      description="Organize protection types shown on the public categories page."
      load={getCategories}
      create={createCategory}
      update={updateCategory}
      remove={deleteCategory}
      fields={[
        { key: 'name', label: 'Category name', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image', label: 'Category Image', type: 'file' },
        { key: 'active', label: 'Active (Visible on website)', type: 'checkbox', default: true },
      ]}
      customColumns={[
        {
          key: 'image',
          label: 'Preview',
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
        { key: 'name', label: 'Category Name' },
        {
          key: 'productCount',
          label: 'Products',
          render: (r) => (
            <span className="admin-badge yes">
              {r.productCount || 0} {r.productCount === 1 ? 'product' : 'products'}
            </span>
          ),
        },
        {
          key: 'active',
          label: 'Status',
          render: (r) =>
            r.active !== false ? (
              <span className="admin-badge yes">Active</span>
            ) : (
              <span className="admin-badge no">Hidden</span>
            ),
        },
      ]}
    />
  );
}

