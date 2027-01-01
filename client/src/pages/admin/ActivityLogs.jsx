import { useEffect, useState } from 'react';
import { 
  Activity, 
  Filter, 
  Search, 
  RefreshCw, 
  Trash2, 
  Eye, 
  Edit, 
  Calendar,
  User,
  Server,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  BarChart3,
  Plus
} from 'lucide-react';
import { 
  getLogs, 
  getLogById, 
  createLog, 
  updateLog, 
  deleteLog, 
  deleteLogsBulk, 
  getLogStats 
} from '../../services/activityLogService';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLog, setNewLog] = useState({
    action: 'create',
    entity: 'product',
    description: '',
    status: 'success'
  });
  
  // Filter states
  const [filters, setFilters] = useState({
    action: '',
    entity: '',
    status: '',
    search: '',
    startDate: '',
    endDate: ''
  });
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });

  const loadLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...filters,
        page: pagination.page,
        limit: pagination.limit
    };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const res = await getLogs(params);
      setLogs(res.data.logs || []);
      setPagination(prev => ({
        ...prev,
        total: res.data.pagination.total,
        pages: res.data.pagination.pages
      }));
    } catch (err) {
      setError('Failed to load activity logs. ' + (err?.response?.data?.message || err.message));
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await getLogStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  useEffect(() => {
    loadLogs();
    loadStats();
  }, [pagination.page]);

  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
    loadLogs();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSelectLog = (logId) => {
    setSelectedLogs(prev => 
      prev.includes(logId) 
        ? prev.filter(id => id !== logId)
        : [...prev, logId]
    );
  };

  const handleSelectAll = () => {
    if (selectedLogs.length === logs.length) {
      setSelectedLogs([]);
    } else {
      setSelectedLogs(logs.map(log => log._id));
    }
  };

  const handleViewLog = async (logId) => {
    setActionLoading(logId);
    try {
      const res = await getLogById(logId);
      setSelectedLog(res.data);
    } catch (err) {
      alert('Failed to load log details.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateLog = async (logId, data) => {
    setActionLoading(logId);
    try {
      const res = await updateLog(logId, data);
      setLogs(prev => prev.map(log => 
        log._id === logId ? { ...log, ...res.data } : log
      ));
      if (selectedLog && selectedLog._id === logId) {
        setSelectedLog(prev => ({ ...prev, ...res.data }));
      }
      alert('Log updated successfully.');
    } catch (err) {
      alert('Failed to update log.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateLog = async () => {
    if (!newLog.description.trim()) {
      alert('Please enter a description for the log.');
      return;
    }
    
    setActionLoading('create');
    try {
      const res = await createLog(newLog);
      setLogs(prev => [res.data, ...prev]);
      setShowCreateModal(false);
      setNewLog({
        action: 'create',
        entity: 'product',
        description: '',
        status: 'success'
      });
      await loadStats();
      alert('Log created successfully.');
    } catch (err) {
      alert('Failed to create log.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!confirm('Are you sure you want to delete this log entry?')) return;
    
    setActionLoading(logId);
    try {
      await deleteLog(logId);
      setLogs(prev => prev.filter(log => log._id !== logId));
      setSelectedLogs(prev => prev.filter(id => id !== logId));
      if (selectedLog && selectedLog._id === logId) {
        setSelectedLog(null);
      }
      await loadStats();
    } catch (err) {
      alert('Failed to delete log.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLogs.length === 0) {
      alert('Please select logs to delete.');
      return;
    }
    
    if (!confirm(`Are you sure you want to delete ${selectedLogs.length} log entries?`)) return;
    
    setActionLoading('bulk');
    try {
      await deleteLogsBulk(selectedLogs);
      setLogs(prev => prev.filter(log => !selectedLogs.includes(log._id)));
      setSelectedLogs([]);
      await loadStats();
      alert(`${selectedLogs.length} log entries deleted successfully.`);
    } catch (err) {
      alert('Failed to delete logs.');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      success: { bg: '#dcfce7', color: '#166534', icon: CheckCircle },
      failed: { bg: '#fee2e2', color: '#991b1b', icon: XCircle },
      pending: { bg: '#fef3c7', color: '#92400e', icon: Clock }
    };
    
    const style = styles[status] || styles.pending;
    const Icon = style.icon;
    
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
          background: style.bg,
          color: style.color,
          textTransform: 'capitalize'
        }}
      >
        <Icon size={12} />
        {status}
      </span>
    );
  };

  const getActionBadge = (action) => {
    const colors = {
      create: '#0b6848',
      update: '#2563eb',
      delete: '#dc2626',
      login: '#7c3aed',
      logout: '#6b7280',
      view: '#0891b2',
      export: '#ea580c',
      import: '#16a34a',
      archive: '#9333ea',
      restore: '#059669'
    };
    
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 8px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 700,
          background: colors[action] || '#6b7280',
          color: '#fff',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}
      >
        {action}
      </span>
    );
  };

  const getEntityBadge = (entity) => {
    const icons = {
      product: '📦',
      category: '🏷️',
      industry: '🏭',
      banner: '🖼️',
      contact: '📧',
      content: '📝',
      resource: '📚',
      admin: '👤',
      log: '📋'
    };
    
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 8px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: 600,
          background: '#f3f4f6',
          color: '#374151'
        }}
      >
        <span>{icons[entity] || '📄'}</span>
        {entity}
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="admin-title">
        <div>
          <span className="eyebrow green">WEBSITE</span>
          <h1>Activity logs</h1>
          <p className="admin-lead">Record of catalogue changes, logins and other admin actions.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className="btn btn-primary" 
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={14} /> Create Log
          </button>
          <button 
            className="btn btn-ghost" 
            onClick={() => { loadLogs(); loadStats(); }} 
            disabled={loading}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          {selectedLogs.length > 0 && (
            <button 
              className="btn danger-btn" 
              onClick={handleBulkDelete}
              disabled={actionLoading === 'bulk'}
            >
              <Trash2 size={14} /> Delete Selected ({selectedLogs.length})
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: 16, 
          marginBottom: 24 
        }}>
          <div className="metric">
            <Activity />
            <span>Total Actions</span>
            <strong>{stats.actionStats?.reduce((sum, stat) => sum + stat.count, 0) || 0}</strong>
          </div>
          <div className="metric">
            <Server />
            <span>Entities Modified</span>
            <strong>{stats.entityStats?.length || 0}</strong>
          </div>
          <div className="metric">
            <CheckCircle />
            <span>Success Rate</span>
            <strong>
              {(() => {
                const successCount = stats.actionStats?.find(s => s._id === 'success')?.count || 0;
                const total = stats.actionStats?.reduce((sum, stat) => sum + stat.count, 0) || 1;
                return Math.round((successCount / total) * 100) + '%';
              })()}
            </strong>
          </div>
          <div className="metric">
            <BarChart3 />
            <span>Most Common</span>
            <strong>{stats.actionStats?.[0]?._id || 'N/A'}</strong>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={loadLogs}>
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Filter size={16} style={{ color: 'var(--green)' }} />
          <strong>Filters</strong>
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: 12 
        }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              Search
            </label>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ 
                position: 'absolute', 
                left: 10, 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#9ca3af' 
              }} />
              <input
                type="text"
                placeholder="Search logs..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  border: '1px solid var(--line)',
                  borderRadius: 8,
                  fontSize: 13
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              Action
            </label>
            <select
              value={filters.action}
              onChange={(e) => handleFilterChange('action', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                fontSize: 13
              }}
            >
              <option value="">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="view">View</option>
              <option value="export">Export</option>
              <option value="import">Import</option>
              <option value="archive">Archive</option>
              <option value="restore">Restore</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              Entity
            </label>
            <select
              value={filters.entity}
              onChange={(e) => handleFilterChange('entity', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                fontSize: 13
              }}
            >
              <option value="">All Entities</option>
              <option value="product">Product</option>
              <option value="category">Category</option>
              <option value="industry">Industry</option>
              <option value="banner">Banner</option>
              <option value="contact">Contact</option>
              <option value="content">Content</option>
              <option value="resource">Resource</option>
              <option value="admin">Admin</option>
              <option value="log">Log</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                fontSize: 13
              }}
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                fontSize: 13
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' }}>
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                fontSize: 13
              }}
            />
          </div>
        </div>

        {(Object.values(filters).some(v => v !== '')) && (
          <button
            className="btn btn-ghost"
            onClick={() => setFilters({ action: '', entity: '', status: '', search: '', startDate: '', endDate: '' })}
            style={{ marginTop: 12, fontSize: 12 }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading">
          <span />
          <span />
          <span />
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Logs Table */}
          {logs.length === 0 ? (
            <div className="empty">
              <Activity size={48} style={{ color: '#d1d5db', marginBottom: 16 }} />
              <p>No activity logs found.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={selectedLogs.length === logs.length && logs.length > 0}
                        onChange={handleSelectAll}
                        style={{ cursor: 'pointer' }}
                      />
                    </th>
                    <th>Status</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Description</th>
                    <th>Admin</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedLogs.includes(log._id)}
                          onChange={() => handleSelectLog(log._id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td>{getStatusBadge(log.status)}</td>
                      <td>{getActionBadge(log.action)}</td>
                      <td>{getEntityBadge(log.entity)}</td>
                      <td style={{ maxWidth: 250 }}>
                        <div
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: 13,
                            fontWeight: 500
                          }}
                        >
                          {log.description}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>
                          {log.admin?.name || 'Unknown'}
                        </div>
                        {log.admin?.email && (
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {log.admin.email}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end', gap: 6 }}>
                          <button
                            type="button"
                            title="View Details"
                            onClick={() => handleViewLog(log._id)}
                            disabled={actionLoading === log._id}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            title="Edit Log"
                            onClick={() => handleUpdateLog(log._id, { 
                              description: prompt('Edit description:', log.description) || log.description 
                            })}
                            disabled={actionLoading === log._id}
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            type="button"
                            className="danger"
                            title="Delete Log"
                            onClick={() => handleDeleteLog(log._id)}
                            disabled={actionLoading === log._id}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: 8, 
              marginTop: 24 
            }}>
              <button
                className="btn btn-ghost"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
              >
                Previous
              </button>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn btn-ghost"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Log Detail Modal */}
      {selectedLog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 16
          }}
          onClick={() => setSelectedLog(null)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              maxWidth: 700,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                borderBottom: '1px solid var(--line)',
                paddingBottom: 16,
                marginBottom: 16
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  {getStatusBadge(selectedLog.status)}
                  {getActionBadge(selectedLog.action)}
                  {getEntityBadge(selectedLog.entity)}
                </div>
                <h2 style={{ margin: 0, fontSize: 20 }}>{selectedLog.description}</h2>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--muted)'
                }}
              >
                <XCircle size={20} />
              </button>
            </div>

            {/* Log Details */}
            <div style={{ display: 'grid', gap: 16 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 12,
                  background: '#f8faf9',
                  padding: 16,
                  borderRadius: 8
                }}
              >
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    ADMIN
                  </span>
                  <div style={{ fontWeight: 600 }}>
                    {selectedLog.admin?.name || 'Unknown'}
                  </div>
                  {selectedLog.admin?.email && (
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {selectedLog.admin.email}
                    </div>
                  )}
                </div>

                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    TIMESTAMP
                  </span>
                  <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={14} />
                    {selectedLog.createdAt ? new Date(selectedLog.createdAt).toLocaleString() : '—'}
                  </div>
                </div>

                {selectedLog.ipAddress && (
                  <div>
                    <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      IP ADDRESS
                    </span>
                    <div style={{ fontWeight: 600, fontFamily: 'monospace' }}>
                      {selectedLog.ipAddress}
                    </div>
                  </div>
                )}

                {selectedLog.entityId && (
                  <div>
                    <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      ENTITY ID
                    </span>
                    <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>
                      {selectedLog.entityId}
                    </div>
                  </div>
                )}
              </div>

              {selectedLog.userAgent && (
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    USER AGENT
                  </span>
                  <div style={{ 
                    padding: 12, 
                    background: '#f3f4f6', 
                    borderRadius: 6, 
                    fontSize: 12, 
                    fontFamily: 'monospace',
                    wordBreak: 'break-all'
                  }}>
                    {selectedLog.userAgent}
                  </div>
                </div>
              )}

              {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    ADDITIONAL DETAILS
                  </span>
                  <div style={{ 
                    padding: 12, 
                    background: '#f3f4f6', 
                    borderRadius: 6, 
                    fontSize: 13,
                    whiteSpace: 'pre-wrap',
                    maxHeight: 200,
                    overflowY: 'auto'
                  }}>
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                borderTop: '1px solid var(--line)',
                paddingTop: 16,
                marginTop: 16
              }}
            >
              <button
                className="btn btn-ghost"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </button>
              <button
                className="btn danger-btn"
                onClick={() => {
                  handleDeleteLog(selectedLog._id);
                  setSelectedLog(null);
                }}
                disabled={actionLoading === selectedLog._id}
              >
                <Trash2 size={14} /> Delete Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Log Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 16
          }}
          onClick={() => setShowCreateModal(false)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              maxWidth: 500,
              width: '100%',
              padding: 24,
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ margin: '0 0 20px', fontSize: 20 }}>Create New Log Entry</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block' }}>
                  Action Type
                </label>
                <select
                  value={newLog.action}
                  onChange={(e) => setNewLog(prev => ({ ...prev, action: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--line)',
                    borderRadius: 8,
                    fontSize: 14
                  }}
                >
                  <option value="create">Create</option>
                  <option value="update">Update</option>
                  <option value="delete">Delete</option>
                  <option value="view">View</option>
                  <option value="login">Login</option>
                  <option value="logout">Logout</option>
                  <option value="export">Export</option>
                  <option value="import">Import</option>
                  <option value="archive">Archive</option>
                  <option value="restore">Restore</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block' }}>
                  Entity Type
                </label>
                <select
                  value={newLog.entity}
                  onChange={(e) => setNewLog(prev => ({ ...prev, entity: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--line)',
                    borderRadius: 8,
                    fontSize: 14
                  }}
                >
                  <option value="product">Product</option>
                  <option value="category">Category</option>
                  <option value="industry">Industry</option>
                  <option value="banner">Banner</option>
                  <option value="contact">Contact</option>
                  <option value="content">Content</option>
                  <option value="resource">Resource</option>
                  <option value="admin">Admin</option>
                  <option value="log">Log</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block' }}>
                  Description *
                </label>
                <textarea
                  value={newLog.description}
                  onChange={(e) => setNewLog(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter a description for this log entry..."
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--line)',
                    borderRadius: 8,
                    fontSize: 14,
                    minHeight: 80,
                    resize: 'vertical'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block' }}>
                  Status
                </label>
                <select
                  value={newLog.status}
                  onChange={(e) => setNewLog(prev => ({ ...prev, status: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--line)',
                    borderRadius: 8,
                    fontSize: 14
                  }}
                >
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 24
              }}
            >
              <button
                className="btn btn-ghost"
                onClick={() => setShowCreateModal(false)}
                disabled={actionLoading === 'create'}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreateLog}
                disabled={actionLoading === 'create'}
              >
                {actionLoading === 'create' ? 'Creating...' : 'Create Log'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}