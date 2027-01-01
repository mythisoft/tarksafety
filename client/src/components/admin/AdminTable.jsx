import { Pencil, Trash2 } from 'lucide-react';

export default function AdminTable({ columns, rows, onEdit, onDelete, loading = false }) {
  return (
    <div className="table-wrap">
      {loading ? (
        <div className="loading">
          <span></span>
          <span></span>
          <span></span>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty admin-empty">No records yet. Use the button above to add the first one.</div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              {(onEdit || onDelete) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row._id}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : row[c.key] || '—'}</td>
                ))}
                {(onEdit || onDelete) && (
                  <td>
                    <div className="table-actions">
                      {onEdit && (
                        <button type="button" onClick={() => onEdit(row)} aria-label="Edit">
                          <Pencil size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button type="button" className="danger" onClick={() => onDelete(row)} aria-label="Delete">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
