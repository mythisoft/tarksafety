import { useEffect, useState } from 'react';
import SimpleManager from '../../components/admin/SimpleManager';
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../../services/bannerService';
import { getCategories } from '../../services/categoryService';
import { getIndustries } from '../../services/industryService';

const DEFAULT_MAIN_PAGES = [
  { value: '/products', label: 'All Products (/products)' },
  { value: '/categories', label: 'All Categories (/categories)' },
  { value: '/industries', label: 'All Industries (/industries)' },
  { value: '/resources', label: 'Resources & Downloads (/resources)' },
  { value: '/about', label: 'About Us (/about)' },
  { value: '/contact', label: 'Contact Us / Talk to Us (/contact)' },
];

export default function Banners() {
  const [categories, setCategories] = useState([]);
  const [industries, setIndustries] = useState([]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
    getIndustries()
      .then((res) => setIndustries(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  const resolveThumb = (img) => {
    if (!img) return null;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    if (img.startsWith('/uploads/')) {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const serverBase = apiBase.replace(/\/api\/?$/, '');
      return `${serverBase}${img}`;
    }
    return img;
  };

  const linkOptions = [
    {
      group: 'Main Pages',
      options: DEFAULT_MAIN_PAGES,
    },
    {
      group: 'Product Categories',
      options:
        categories.length > 0
          ? categories.map((c) => ({
              value: `/categories/${c.slug}`,
              label: `${c.name} (/categories/${c.slug})`,
            }))
          : [
              {
                value: '/categories/respiratory-protection',
                label: 'Respiratory Protection (/categories/respiratory-protection)',
              },
              {
                value: '/categories/eye-face-protection',
                label: 'Eye & Face Protection (/categories/eye-face-protection)',
              },
              {
                value: '/categories/head-protection',
                label: 'Head Protection (/categories/head-protection)',
              },
              {
                value: '/categories/welding-grinding',
                label: 'Welding & Grinding (/categories/welding-grinding)',
              },
              {
                value: '/categories/powered-air-respirators',
                label: 'Powered Air Respirators (/categories/powered-air-respirators)',
              },
            ],
    },
    {
      group: 'Target Industries',
      options:
        industries.length > 0
          ? industries.map((ind) => ({
              value: `/industries/${ind.slug}`,
              label: `${ind.name} (/industries/${ind.slug})`,
            }))
          : [
              {
                value: '/industries/construction',
                label: 'Construction (/industries/construction)',
              },
              {
                value: '/industries/chemical-pharmaceutical',
                label: 'Chemical & Pharmaceutical (/industries/chemical-pharmaceutical)',
              },
              {
                value: '/industries/manufacturing',
                label: 'Manufacturing (/industries/manufacturing)',
              },
              {
                value: '/industries/welding-metalworking',
                label: 'Welding & Metalworking (/industries/welding-metalworking)',
              },
              {
                value: '/industries/painting-coating',
                label: 'Painting & Coating (/industries/painting-coating)',
              },
              {
                value: '/industries/mining-blasting',
                label: 'Mining & Blasting (/industries/mining-blasting)',
              },
              {
                value: '/industries/healthcare-life-sciences',
                label: 'Healthcare & Life Sciences (/industries/healthcare-life-sciences)',
              },
            ],
    },
  ];

  return (
    <SimpleManager
      title="Banners"
      label="banner"
      eyebrow="MEDIA"
      description="Homepage hero slides, button text and destinations."
      load={() => getBanners({ all: true })}
      create={createBanner}
      update={updateBanner}
      remove={deleteBanner}
      fields={[
        { key: 'title', label: 'Banner Title', required: true },
        { key: 'subtitle', label: 'Subtitle / Description' },
        { key: 'buttonText', label: 'Button text (e.g. Explore products)' },
        {
          key: 'buttonLink',
          label: 'Button link (Select destination or custom URL)',
          type: 'select',
          placeholder: '-- Select Button Destination Link --',
          options: linkOptions,
          allowCustom: true,
        },
        {
          key: 'order',
          label: 'Step / Display Order (e.g. 1, 2, 3)',
          type: 'number',
          default: 0,
        },
        {
          key: 'active',
          label: 'Active (Visible to customers)',
          type: 'checkbox',
          default: true,
        },
        { key: 'image', label: 'Banner Image', type: 'file' },
        { key: 'video', label: 'Banner Video (optional)', type: 'file', accept: 'video/mp4,video/webm,video/ogg' },
      ]}
      customColumns={[
        {
          key: 'image',
          label: 'Preview',
          render: (row) => {
            const src = resolveThumb(row.image);
            const videoSrc = resolveThumb(row.video);
            return videoSrc ? (
              <video src={videoSrc} muted className="admin-thumb" style={{ width: 72, height: 48 }} />
            ) : src ? (
              <img className="admin-thumb" src={src} alt={row.title} style={{ width: 72, height: 48 }} />
            ) : (
              <span style={{ fontSize: '11px', color: '#888' }}>No image</span>
            );
          },
        },
        { key: 'title', label: 'Title' },
        {
          key: 'buttonLink',
          label: 'Button Action',
          render: (row) => (
            <div>
              {row.buttonText && <div style={{ fontWeight: 600 }}>{row.buttonText}</div>}
              {row.buttonLink ? (
                <span
                  style={{
                    fontSize: '12px',
                    color: 'var(--green)',
                    fontFamily: 'monospace',
                  }}
                >
                  {row.buttonLink}
                </span>
              ) : (
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>No link</span>
              )}
            </div>
          ),
        },
        { key: 'order', label: 'Step Order', render: (row) => row.order ?? 0 },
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


