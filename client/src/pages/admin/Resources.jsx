import SimpleManager from '../../components/admin/SimpleManager';
import {
  getResources,
  createResource,
  updateResource,
  deleteResource,
} from '../../services/resourceService';

export default function Resources() {
  return (
    <SimpleManager
      title="Resources"
      label="resource"
      eyebrow="MEDIA"
      description="Catalogues, guides and files shown on the public resources page."
      load={getResources}
      create={createResource}
      update={updateResource}
      remove={deleteResource}
      fields={[
        { key: 'title', label: 'Title', required: true },
        {
          key: 'type',
          label: 'Type',
          type: 'select',
          options: [
            { value: 'catalogue', label: 'Catalogue' },
            { value: 'brochure', label: 'Brochure' },
            { value: 'certificate', label: 'Certificate' },
            { value: 'guide', label: 'Guide' },
            { value: 'other', label: 'Other' },
          ],
        },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'fileUrl', label: 'Resource URL' },
        { key: 'image', label: 'Image', type: 'file' },
      ]}
      customColumns={[
        { key: 'title', label: 'Title' },
        {
          key: 'type',
          label: 'Type',
          render: (r) => <span className="admin-badge yes">{r.type || 'other'}</span>,
        },
        { key: 'fileUrl', label: 'File / URL' },
      ]}
    />
  );
}
