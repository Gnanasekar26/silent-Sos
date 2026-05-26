import React, { useState, useEffect } from 'react';
import api from '../services/api';

const RELATIONS = ['Family', 'Friend', 'Colleague', 'Neighbor', 'Other'];
const empty = { name: '', phone: '', relation: 'Family', isPrimary: false };

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);   // null | 'add' | contact-obj
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async () => {
    try {
      const res = await api.get('/contacts/my-contacts');
      setContacts(res.data.data || []);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setError(''); setModal('add'); };
  const openEdit = c => { setForm({ name: c.name, phone: c.phone, relation: c.relation, isPrimary: c.isPrimary }); setError(''); setModal(c); };
  const closeModal = () => setModal(null);

  const handle = e => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(p => ({ ...p, [e.target.name]: val }));
  };

  const save = async e => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      if (modal === 'add') {
        await api.post('/contacts/add', form);
        showToast('Contact added ✓');
      } else {
        await api.put(`/contacts/${modal._id}`, form);
        showToast('Contact updated ✓');
      }
      await load();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setSaving(false); }
  };

  const del = async id => {
    if (!window.confirm('Remove this contact?')) return;
    try {
      await api.delete(`/contacts/${id}`);
      showToast('Contact removed');
      await load();
    } catch (_) {}
  };

  const initials = name => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  if (loading) return <div className="page-loader"><div className="spinner" /><p>Loading contacts…</p></div>;

  return (
    <div className="content-wrapper page-enter">

      {/* ── Toast ── */}
      {toast && (
        <div className="alert alert-success" style={{ position: 'fixed', top: 80, right: 24, zIndex: 300, minWidth: 240, animation: 'fadeSlideUp 0.3s ease' }}>
          ✅ {toast}
        </div>
      )}

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1>Emergency Contacts</h1>
          <p>Added {contacts.length}/5 contacts — they'll be alerted on SOS.</p>
        </div>
        {contacts.length < 5 && (
          <button className="btn btn-primary" onClick={openAdd}>+ Add Contact</button>
        )}
      </div>

      {/* ── List ── */}
      {contacts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3>No contacts yet</h3>
          <p>Add up to 5 emergency contacts who will be alerted when you trigger an SOS.</p>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Your First Contact</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {contacts.map(c => (
            <div key={c._id} className="contact-card">
              <div className="contact-avatar">{initials(c.name)}</div>
              <div className="contact-info">
                <h4>{c.name} {c.isPrimary && <span className="badge badge-danger" style={{ marginLeft: 6 }}>Primary</span>}</h4>
                <p>📱 {c.phone} · {c.relation}</p>
              </div>
              <div className="contact-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>✏️ Edit</button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => del(c._id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h3>{modal === 'add' ? '➕ Add Contact' : '✏️ Edit Contact'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {error && <div className="alert alert-error">⚠️ {error}</div>}
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input name="name" className="form-input" placeholder="Contact name" value={form.name} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input name="phone" type="tel" className="form-input" placeholder="Mobile number" value={form.phone} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Relation</label>
                  <select name="relation" className="form-select" value={form.relation} onChange={handle}>
                    {RELATIONS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                  <input type="checkbox" name="isPrimary" checked={form.isPrimary} onChange={handle} />
                  Set as primary contact
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" />Saving…</> : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}