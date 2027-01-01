import SimpleManager from '../../components/admin/SimpleManager';
import { createLogo, deleteLogo, getLogos, updateLogo } from '../../services/logoService';

export default function Logos() {
  const resolveImage = (image) => {
    if (!image) return null;
    if (/^https?:\/\//.test(image)) return image;
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return image.startsWith('/uploads/') ? `${apiBase.replace(/\/api\/?$/, '')}${image}` : image;
  };

  return (
    <SimpleManager
      title="Logos"
      label="logo"
      eyebrow="MEDIA"
      description="Site logo shown in the header and footer."
      load={() => getLogos({ all: true })}
      create={createLogo}
      update={updateLogo}
      remove={deleteLogo}
      fields={[
        { key: 'name', label: 'Logo Name', required: true },
        { key: 'link', label: 'Destination URL (optional)' },
        { key: 'order', label: 'Display Order', type: 'number', default: 0 },
        { key: 'active', label: 'Active (Visible to customers)', type: 'checkbox', default: true },
        { key: 'image', label: 'Logo Image', type: 'file', required: true },
      ]}
      customColumns={[
        {
          key: 'image',
          label: 'Preview',
          render: (row) => (
            <img className="admin-thumb" src={resolveImage(row.image)} alt={row.name} style={{ width: 90, height: 44, objectFit: 'contain' }} />
          ),
        },
        { key: 'name', label: 'Name' },
        { key: 'order', label: 'Order' },
        {
          key: 'active',
          label: 'Status',
          render: (row) =>
            row.active !== false ? (
              <span className="admin-badge yes">Active</span>
            ) : (
              <span className="admin-badge no">Hidden</span>
            ),
        },
      ]}
    />
  );
}