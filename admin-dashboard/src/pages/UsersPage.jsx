import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';

export default function UsersPage() {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('all');
  const [selected, setSelected] = useState(null);
  const [saving,   setSaving]   = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true); setError(null);
    try {
      // GET /api/users/all → { success, count, data: [...] }
      const params = {};
      if (filter === 'active')   params.isActive = true;
      if (filter === 'blocked')  params.isActive = false;
      if (search) params.search = search;

      const res = await usersAPI.getAll(params);
      setUsers(res?.data || []);
    } catch {
      setError('Cannot load users. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filter changes
  useEffect(() => { if (!loading) fetchUsers(); }, [filter]);

  const blockUser = async (user) => {
    setSaving(true);
    try {
      if (user.isActive) {
        // PUT /api/users/:id/block
        await usersAPI.block(user._id);
      } else {
        // PUT /api/users/:id/unblock
        await usersAPI.unblock(user._id);
      }
      setUsers(prev => prev.map(u => u._id===user._id ? {...u, isActive:!u.isActive} : u));
      if (selected?._id === user._id) setSelected(s=>({...s, isActive:!s.isActive}));
    } catch { alert('Failed to update user.'); }
    finally { setSaving(false); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    setSaving(true);
    try {
      // DELETE /api/users/:id
      await usersAPI.delete(id);
      setUsers(prev => prev.filter(u=>u._id!==id));
      if (selected?._id===id) setSelected(null);
    } catch { alert('Failed to delete user.'); }
    finally { setSaving(false); }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return u.name?.toLowerCase().includes(q) || u.phone?.includes(search) || u.address?.toLowerCase().includes(q);
  });

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—';

  return (
    <div>
      {error && (
        <div style={{ background:'var(--warning-bg)', border:'1px solid rgba(230,81,0,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:18, color:'var(--warning)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>
          ⚠ {error}
          <button onClick={fetchUsers} style={{ marginLeft:'auto', background:'var(--warning)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button>
        </div>
      )}

      <div style={{ display:'flex', gap:12, marginBottom:18, flexWrap:'wrap', alignItems:'center' }}>
        <input className="input" placeholder="Search name / phone…" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&fetchUsers()} style={{ flex:1, minWidth:220, maxWidth:320 }}/>
        <div style={{ display:'flex', gap:6 }}>
          {['all','active','blocked'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className="btn btn-sm" style={{ background:filter===f?'var(--red)':'white', color:filter===f?'white':'var(--text-secondary)', border:filter===f?'none':'1.5px solid var(--border-strong)', textTransform:'capitalize' }}>{f}</button>
          ))}
        </div>
        <div style={{ marginLeft:'auto', fontFamily:'JetBrains Mono', fontSize:12, color:'var(--text-muted)', background:'var(--grey-100)', padding:'6px 12px', borderRadius:8 }}>{filtered.length} users</div>
        <button onClick={fetchUsers} className="btn btn-ghost btn-sm">↻ Refresh</button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding:24, display:'flex', flexDirection:'column', gap:10 }}>
            {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{ height:52, borderRadius:8 }}/>)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'56px 20px', textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
            {users.length===0 ? 'No users in database yet' : 'No users match search'}
          </div>
        ) : (
          <table className="table">
            <thead><tr><th>User</th><th>Phone</th><th>Gender / Age</th><th>Address</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u=>(
                <tr key={u._id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:32, height:32, borderRadius:9, background:u.isActive?'var(--red-muted)':'var(--grey-100)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13, color:u.isActive?'var(--red)':'var(--grey-400)', flexShrink:0 }}>
                        {u.name?.charAt(0)?.toUpperCase()||'?'}
                      </div>
                      <div>
                        <div style={{ fontWeight:700, color:'var(--text-primary)', fontSize:13 }}>{u.name}</div>
                        {u.isVerified && <div style={{ fontSize:10, color:'var(--success)' }}>✓ Verified</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily:'JetBrains Mono', fontSize:12 }}>{u.phone}</td>
                  <td style={{ fontSize:12 }}>{u.gender||'—'}{u.age?` / ${u.age}yrs`:''}</td>
                  <td style={{ fontSize:12, color:'var(--text-muted)' }}>{u.address||'—'}</td>
                  <td style={{ fontSize:12, color:'var(--text-muted)' }}>{fmtDate(u.createdAt)}</td>
                  <td>
                    {u.isActive
                      ? <span className="badge badge-green" style={{ fontSize:10 }}>● Active</span>
                      : <span className="badge badge-red"   style={{ fontSize:10 }}>✗ Blocked</span>
                    }
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={()=>setSelected(u)} className="btn btn-sm btn-ghost" style={{ fontSize:11 }}>View</button>
                      <button onClick={()=>blockUser(u)} disabled={saving} className="btn btn-sm" style={{ fontSize:11, background:u.isActive?'rgba(198,40,40,0.1)':'rgba(46,125,50,0.1)', color:u.isActive?'var(--red)':'var(--success)', border:'none' }}>
                        {u.isActive?'Block':'Unblock'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)' }} onClick={()=>setSelected(null)}>
          <div className="card" style={{ width:420, padding:32, animation:'slide-up 0.22s ease' }} onClick={e=>e.stopPropagation()}>
            <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24 }}>
              <div style={{ width:56, height:56, borderRadius:14, background:'var(--red-muted)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Bebas Neue', fontSize:28, color:'var(--red)' }}>
                {selected.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize:22, margin:0 }}>{selected.name}</h3>
                <div style={{ fontSize:12, color:'var(--text-muted)' }}>{selected.role} · {selected.gender||'—'}</div>
              </div>
            </div>
            {[
              ['Phone',    selected.phone],
              ['Address',  selected.address||'—'],
              ['Age',      selected.age||'—'],
              ['Verified', selected.isVerified?'Yes':'No'],
              ['Status',   selected.isActive?'Active':'Blocked'],
              ['Joined',   fmtDate(selected.createdAt)],
              ['User ID',  selected._id],
            ].map(([l,v])=>(
              <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'9px 0', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-muted)' }}>{l}</span>
                <span style={{ fontSize:l==='User ID'?10:12, fontWeight:600, fontFamily:l==='User ID'?'JetBrains Mono':'inherit', color:'var(--text-primary)', wordBreak:'break-all', maxWidth:220, textAlign:'right' }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button onClick={()=>{ blockUser(selected); setSelected(null); }} disabled={saving} className="btn btn-sm" style={{ flex:1, justifyContent:'center', background:selected.isActive?'var(--red)':'var(--success)', color:'white', border:'none' }}>
                {selected.isActive?'Block User':'Unblock User'}
              </button>
              <button onClick={()=>deleteUser(selected._id)} disabled={saving} className="btn btn-sm btn-ghost" style={{ flex:1, justifyContent:'center', color:'var(--red)' }}>Delete</button>
              <button onClick={()=>setSelected(null)} className="btn btn-sm btn-ghost" style={{ flex:1, justifyContent:'center' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}