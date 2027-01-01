import { useEffect, useState } from 'react';
import AdminTable from './AdminTable';

const getImageSrc = (image) => {
  if (!image) return '';
  if (/^https?:\/\//.test(image)) return image;
  if (image.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '') + image;
  }
  return image;
};

export default function SimpleManager({
  title,
  label,
  load,
  create,
  update,
  remove,
  fields,
  customColumns,
  eyebrow = 'MANAGEMENT',
  description,
}) {
  const getInitialForm = () => {
    const obj = {};
    fields.forEach((f) => {
      if (f.type === 'checkbox') obj[f.key] = f.default !== undefined ? f.default : true;
      else if (f.type === 'number') obj[f.key] = f.default !== undefined ? f.default : 0;
      else obj[f.key] = '';
    });
    return obj;
  };

  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const refresh = () => {
    setLoading(true);
    return load()
      .then((r) => setRows(Array.isArray(r.data) ? r.data : []))
      .catch(() => setError(`Unable to load ${title.toLowerCase()} right now.`))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  const begin = (row) => {
    setEditing(row);
    const formVals = {};
    fields.forEach((f) => {
      if (f.type === 'checkbox') {
        formVals[f.key] = row[f.key] !== false;
      } else if (f.type === 'file') {
        formVals[f.key] = null;
      } else {
        formVals[f.key] = row[f.key] !== undefined && row[f.key] !== null ? row[f.key] : '';
      }
    });
    setForm(formVals);
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const fd = new FormData();
      fields.forEach((f) => {
        if (f.type === 'file') {
          if (form[f.key] instanceof File) {
            fd.append(f.key, form[f.key]);
          }
        } else if (f.type === 'checkbox') {
          fd.append(f.key, form[f.key] ? 'true' : 'false');
        } else {
          fd.append(f.key, form[f.key] !== undefined && form[f.key] !== null ? form[f.key] : '');
        }
      });
      if (editing) await update(editing._id, fd);
      else await create(fd);
      setOpen(false);
      setEditing(null);
      setForm(getInitialForm());
      await refresh();
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Could not save this item. Check the fields and try again.');
    }
  };

  const del = async (row) => {
    if (!confirm(`Delete ${row.name || row.title}?`)) return;
    try {
      await remove(row._id);
      await refresh();
    } catch {
      setError('Could not delete this item.');
    }
  };

  const columns =
    customColumns ||
    fields
      .filter((f) => f.type !== 'file')
      .slice(0, 4)
      .map((f) => ({ key: f.key, label: f.label }));

  const visibleRows = rows.filter((row) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const hay = `${row.name || ''} ${row.title || ''} ${row.description || ''} ${row.subtitle || ''}`.toLowerCase();
    return hay.includes(q);
  });

  return (
    <div>
      <div className="admin-title">
        <div>
          <span className="eyebrow green">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p className="admin-lead">{description}</p>}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setForm(getInitialForm());
            setOpen(true);
          }}
        >
          Add {label}
        </button>
      </div>
      {error && <div className="error-box">{error}</div>}
      {!open && (
        <div className="admin-toolbar">
          <input
            className="admin-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
          />
          <span className="admin-count">
            {visibleRows.length} {visibleRows.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      )}
      {open && (
        <div className="admin-panel">
          <h2 className="admin-panel-title">{editing ? `Edit ${label}` : `Add ${label}`}</h2>
          <form className="admin-form" onSubmit={save}>
            {fields.map((field) => (
              <div key={field.key} className="admin-field">
                {field.type !== 'checkbox' && field.type !== 'select' && field.type !== 'file' && (
                  <label className="admin-field-label">{field.label}{field.required ? ' *' : ''}</label>
                )}
                {field.type === 'textarea' ? (
                  <textarea
                    rows="5"
                    required={field.required}
                    placeholder={field.label}
                    value={form[field.key] || ''}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  />
                ) : field.type === 'file' ? (
                  <label className="file-input">
                    <strong>{field.label}</strong>
                    {(editing?.[field.key] || (field.key === 'media' && editing?.image)) && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                        <img
                          src={getImageSrc(editing[field.key] || editing.image)}
                          alt="Current upload"
                          style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--line)' }}
                        />
                        <span style={{ fontSize: '11px', color: '#65736e', wordBreak: 'break-all' }}>
                          Current image
                        </span>
                      </span>
                    )}
                    <input
                      type="file"
                      accept={field.accept || 'image/*'}
                      required={!editing && field.required}
                      onChange={(e) =>
                        setForm({ ...form, [field.key]: e.target.files?.[0] || null })
                      }
                    />
                  </label>
                ) : field.type === 'checkbox' ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={!!form[field.key]}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.checked })}
                      style={{ width: 'auto' }}
                    />
                    <span>{field.label}</span>
                  </label>
                ) : field.type === 'number' ? (
                  <input
                    type="number"
                    required={field.required}
                    placeholder={field.label}
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  />
                ) : field.type === 'select' ? (
                  <div>
                    <label
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '.08em',
                        display: 'block',
                        marginBottom: '6px',
                      }}
                    >
                      {field.label}
                    </label>
                    <select
                      required={field.required && !field.allowCustom}
                      value={
                        (() => {
                          const val = form[field.key] || '';
                          if (!val) return '';
                          const allOptionValues = [];
                          (field.options || []).forEach((opt) => {
                            if (opt && opt.group && Array.isArray(opt.options)) {
                              opt.options.forEach((sub) =>
                                allOptionValues.push(typeof sub === 'object' ? sub.value : sub)
                              );
                            } else if (typeof opt === 'object') {
                              allOptionValues.push(opt.value);
                            } else {
                              allOptionValues.push(opt);
                            }
                          });
                          if (allOptionValues.includes(val)) return val;
                          return field.allowCustom ? '__custom__' : val;
                        })()
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          setForm({ ...form, [field.key]: form[field.key] || '' });
                        } else {
                          setForm({ ...form, [field.key]: val });
                        }
                      }}
                      style={{
                        width: '100%',
                        border: '1px solid #ccd9d3',
                        borderRadius: '9px',
                        padding: '13px 14px',
                        background: '#fff',
                      }}
                    >
                      <option value="">{field.placeholder || '-- Select Link / Destination --'}</option>
                      {(field.options || []).map((opt, optIdx) => {
                        if (opt && opt.group && Array.isArray(opt.options)) {
                          return (
                            <optgroup key={optIdx} label={opt.group}>
                              {opt.options.map((sub, subIdx) => {
                                const val = typeof sub === 'object' ? sub.value : sub;
                                const lbl = typeof sub === 'object' ? sub.label : sub;
                                return (
                                  <option key={subIdx} value={val}>
                                    {lbl}
                                  </option>
                                );
                              })}
                            </optgroup>
                          );
                        }
                        const val = typeof opt === 'object' ? opt.value : opt;
                        const lbl = typeof opt === 'object' ? opt.label : opt;
                        return (
                          <option key={optIdx} value={val}>
                            {lbl}
                          </option>
                        );
                      })}
                      {field.allowCustom && (
                        <option value="__custom__">Custom Link / Other URL…</option>
                      )}
                    </select>
                    {field.allowCustom &&
                      (() => {
                        const val = form[field.key] || '';
                        const allOptionValues = [];
                        (field.options || []).forEach((opt) => {
                          if (opt && opt.group && Array.isArray(opt.options)) {
                            opt.options.forEach((sub) =>
                              allOptionValues.push(typeof sub === 'object' ? sub.value : sub)
                            );
                          } else if (typeof opt === 'object') {
                            allOptionValues.push(opt.value);
                          } else {
                            allOptionValues.push(opt);
                          }
                        });
                        const isCustom =
                          val === '__custom__' || (val && !allOptionValues.includes(val));
                        return isCustom ? (
                          <input
                            style={{ marginTop: '8px' }}
                            required={field.required}
                            placeholder="Enter custom path or URL (e.g. /products/custom-item or https://...)"
                            value={val === '__custom__' ? '' : val}
                            onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                          />
                        ) : null;
                      })()}
                  </div>
                ) : (
                  <input
                    required={field.required}
                    placeholder={field.label}
                    value={form[field.key] || ''}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <div className="form-actions">
              <button className="btn btn-primary">Save</button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {!open && (
        <AdminTable
          rows={visibleRows}
          loading={loading}
          columns={columns}
          onEdit={begin}
          onDelete={del}
        />
      )}
    </div>
  );
}

