import SimpleManager from '../../components/admin/SimpleManager';
import {
  getIndustries,
  createIndustry,
  updateIndustry,
  deleteIndustry,
} from '../../services/industryService';

const getImageSrc = (img) => {
  if (!img) return '/images/catalog/catalog-cover.png';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + img;
  }
  return img;
};

export default function Industries() {
  return (
    <SimpleManager
      title="Industries"
      label="industry"
      eyebrow="CATALOGUE"
      description="Manage workplace environments shown on the industries page."
      load={getIndustries}
      create={createIndustry}
      update={updateIndustry}
      remove={deleteIndustry}
      fields={[
        { key: 'name', label: 'Industry name', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image', label: 'Image', type: 'file' },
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
                e.currentTarget.src = '/images/catalog/catalog-cover.png';
              }}
            />
          ),
        },
        { key: 'name', label: 'Industry' },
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
