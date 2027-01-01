import { useEffect, useState } from 'react';
import { Mail, Phone, Building, Calendar, Trash2, CheckCircle, Archive, RotateCcw, Eye, X } from 'lucide-react';
import { getContacts, updateContact, deleteContact } from '../../services/contactService';

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getContacts();
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        'Failed to load messages. ' +
          (err?.response?.data?.message || err.message || 'Please check the server.')
      );
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    setActionLoading(id);
    try {
      await updateContact(id, { status: newStatus });
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status: newStatus } : m))
      );
      if (selectedMessage && selectedMessage._id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      alert('Failed to update status. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete the message from ${name || 'this sender'}?`)) {
      return;
    }
    setActionLoading(id);
    try {
      await deleteContact(id);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      if (selectedMessage && selectedMessage._id === id) {
        setSelectedMessage(null);
      }
    } catch (err) {
      alert('Failed to delete message.');
    } finally {
      setActionLoading(null);
    }
  };

  const openModal = async (msg) => {
    setSelectedMessage(msg);
    if (msg.status === 'new') {
      // Auto-mark as read when opened
      handleStatusChange(msg._id, 'read');
    }
  };

  const filtered = messages.filter((m) => {
    if (activeTab === 'all') return true;
    return m.status === activeTab;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'new':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              background: '#e6f7ef',
              color: '#0d7d4f',
              textTransform: 'uppercase',
            }}
          >
            New
          </span>
        );
      case 'read':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 600,
              background: '#f1f5f3',
              color: '#495b54',
              textTransform: 'capitalize',
            }}
          >
            Read
          </span>
        );
      case 'archived':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 600,
              background: '#fff4e5',
              color: '#b26b00',
              textTransform: 'capitalize',
            }}
          >
            Archived
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  const tabCount = (status) => {
    if (status === 'all') return messages.length;
    return messages.filter((m) => m.status === status).length;
  };

  return (
    <div>
      {/* Title */}
      <div className="admin-title">
        <div>
          <span className="eyebrow green">INBOX</span>
          <h1>Contact Messages</h1>
          <p className="admin-lead">Enquiries sent from the public contact form.</p>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={load}>
            Retry
          </button>
        </div>
      )}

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
          {/* Status Tabs */}
          <div className="admin-tabs">
            {['all', 'new', 'read', 'archived'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`admin-tab${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                <span>{tab}</span>
                <span className="admin-tab-count">{tabCount(tab)}</span>
              </button>
            ))}
          </div>

          {/* Messages Table */}
          {filtered.length === 0 ? (
            <div className="empty">
              <p>No messages in {activeTab === 'all' ? 'the inbox' : `${activeTab} status`}.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Sender</th>
                    <th>Contact Info</th>
                    <th>Message</th>
                    <th>Received</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((msg) => (
                    <tr
                      key={msg._id}
                      style={{
                        background: msg.status === 'new' ? '#fafffd' : 'transparent',
                        fontWeight: msg.status === 'new' ? 600 : 400,
                      }}
                    >
                      <td>{getStatusBadge(msg.status)}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{msg.name}</div>
                        {msg.company && (
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--muted)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Building size={12} /> {msg.company}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: '13px' }}>
                          <a
                            href={`mailto:${msg.email}`}
                            style={{ color: 'inherit', textDecoration: 'underline' }}
                          >
                            {msg.email}
                          </a>
                        </div>
                        {msg.phone && (
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--muted)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Phone size={12} /> {msg.phone}
                          </div>
                        )}
                      </td>
                      <td style={{ maxWidth: 300 }}>
                        <div
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 280,
                            cursor: 'pointer',
                            color: '#1a332a',
                          }}
                          onClick={() => openModal(msg)}
                          title="Click to view full message"
                        >
                          {msg.message}
                        </div>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        <div
                          className="table-actions"
                          style={{ justifyContent: 'flex-end', gap: 6 }}
                        >
                          <button
                            type="button"
                            title="View Message"
                            onClick={() => openModal(msg)}
                            aria-label="View"
                          >
                            <Eye size={15} />
                          </button>

                          {msg.status === 'new' ? (
                            <button
                              type="button"
                              title="Mark as Read"
                              onClick={() => handleStatusChange(msg._id, 'read')}
                              disabled={actionLoading === msg._id}
                              aria-label="Mark Read"
                            >
                              <CheckCircle size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title="Mark as New"
                              onClick={() => handleStatusChange(msg._id, 'new')}
                              disabled={actionLoading === msg._id}
                              aria-label="Mark New"
                            >
                              <RotateCcw size={15} />
                            </button>
                          )}

                          {msg.status !== 'archived' && (
                            <button
                              type="button"
                              title="Archive"
                              onClick={() => handleStatusChange(msg._id, 'archived')}
                              disabled={actionLoading === msg._id}
                              aria-label="Archive"
                            >
                              <Archive size={15} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="danger"
                            title="Delete"
                            onClick={() => handleDelete(msg._id, msg.name)}
                            disabled={actionLoading === msg._id}
                            aria-label="Delete"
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

          {/* Modal / Detail Drawer */}
          {selectedMessage && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                padding: 16,
              }}
              onClick={() => setSelectedMessage(null)}
            >
              <div
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  maxWidth: 580,
                  width: '100%',
                  padding: 24,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                  position: 'relative',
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
                    marginBottom: 16,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h2 style={{ margin: 0, fontSize: 20 }}>{selectedMessage.name}</h2>
                      {getStatusBadge(selectedMessage.status)}
                    </div>
                    {selectedMessage.company && (
                      <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                        {selectedMessage.company}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedMessage(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--muted)',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Sender Details */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: 12,
                    background: '#f8faf9',
                    padding: 12,
                    borderRadius: 8,
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>
                      Email
                    </span>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      style={{ color: 'var(--green, #0b6848)', fontWeight: 600 }}
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                  {selectedMessage.phone && (
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>
                        Phone
                      </span>
                      <a
                        href={`tel:${selectedMessage.phone}`}
                        style={{ color: 'inherit', fontWeight: 600 }}
                      >
                        {selectedMessage.phone}
                      </a>
                    </div>
                  )}
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>
                      Received At
                    </span>
                    <strong>
                      {selectedMessage.createdAt
                        ? new Date(selectedMessage.createdAt).toLocaleString()
                        : '—'}
                    </strong>
                  </div>
                </div>

                {/* Message Body */}
                <div style={{ marginBottom: 20 }}>
                  <label
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'var(--muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      display: 'block',
                      marginBottom: 6,
                    }}
                  >
                    Message
                  </label>
                  <div
                    style={{
                      padding: 16,
                      background: '#f3f6f5',
                      borderRadius: 8,
                      fontSize: 14,
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                      maxHeight: 250,
                      overflowY: 'auto',
                    }}
                  >
                    {selectedMessage.message}
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--line)',
                    paddingTop: 16,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    {selectedMessage.status !== 'archived' ? (
                      <button
                        className="btn btn-ghost"
                        onClick={() => handleStatusChange(selectedMessage._id, 'archived')}
                        disabled={actionLoading === selectedMessage._id}
                      >
                        <Archive size={14} /> Archive
                      </button>
                    ) : (
                      <button
                        className="btn btn-ghost"
                        onClick={() => handleStatusChange(selectedMessage._id, 'read')}
                        disabled={actionLoading === selectedMessage._id}
                      >
                        Unarchive
                      </button>
                    )}
                    <button
                      className="btn danger-btn"
                      onClick={() => handleDelete(selectedMessage._id, selectedMessage.name)}
                      disabled={actionLoading === selectedMessage._id}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>

                  <a
                    className="btn btn-primary"
                    href={`mailto:${selectedMessage.email}?subject=RE: TARK Safety Enquiry`}
                  >
                    <Mail size={14} /> Reply via Email
                  </a>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
