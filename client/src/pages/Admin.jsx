import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldCheck, Crown, ListMusic, Heart, UserPlus, Search, Trash2, RefreshCw } from 'lucide-react';
import api, { errMsg } from '../api';
import { Loading, ErrorBox } from '../components/Cards';
import { useAuth } from '../context/AuthContext';

const ADMIN_CAN = [
  'View all users and search them',
  'Delete normal user accounts',
  'Remove public playlists that break the rules',
  'View reports and most followed artists',
];
const SUPER_CAN = [
  'Everything an admin can do',
  'Promote users to admin, or make admins normal users again',
  'Delete admin accounts',
  'Full control of the administration panel',
];

function Stat({ icon: I, value, label, color }) {
  return (
    <div className="ad-stat" style={color ? { '--c': color } : undefined}>
      <span className="ico"><I size={22} /></span>
      <div><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const isSuper = user.role === 'superadmin';
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [tab, setTab] = useState('users');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadUsers = (term = '') => api.get('/admin/users', { params: { q: term } }).then((r) => setUsers(r.data.users)).catch((e) => setErr(errMsg(e)));
  const loadAll = () => {
    api.get('/admin/stats').then((r) => setStats(r.data.stats)).catch((e) => setErr(errMsg(e)));
    api.get('/admin/playlists').then((r) => setPlaylists(r.data.playlists)).catch(() => {});
    loadUsers(q);
  };
  useEffect(loadAll, []);

  const act = async (fn, ok) => {
    setErr(''); setMsg('');
    try { await fn(); setMsg(ok); loadAll(); } catch (e) { setErr(errMsg(e)); }
  };
  const setRole = (u, role) => act(() => api.put(`/admin/users/${u._id}/role`, { role }), `${u.username} is now ${role}`);
  const delUser = (u) => confirm(`Delete ${u.username} and all their data?`) && act(() => api.delete(`/admin/users/${u._id}`), `${u.username} deleted`);
  const delPlaylist = (p) => confirm(`Remove playlist "${p.name}"?`) && act(() => api.delete(`/playlists/${p._id}`), 'Playlist removed');

  if (!stats || !users) return <Loading />;
  const canDelete = (u) => u._id !== user._id && (isSuper ? u.role !== 'superadmin' : u.role === 'user');
  const maxFollow = Math.max(1, ...stats.topArtists.map((a) => a.followers));
  const Icon = isSuper ? Crown : ShieldCheck;

  return (
    <>
      <div className={`ad-hero ${isSuper ? 'super' : ''}`}>
        <div>
          <span className="ad-badge"><Icon size={15} /> {isSuper ? 'Super Admin' : 'Admin'}</span>
          <h1>Welcome back, {user.name.split(' ')[0]}</h1>
          <p>{isSuper ? 'Manage admins, assign roles and keep the whole BeatBox community healthy.' : 'Review users, moderate public playlists and keep BeatBox friendly.'}</p>
        </div>
        <button className="btn btn-outline" onClick={loadAll}><RefreshCw size={16} /> Refresh</button>
      </div>

      <ErrorBox message={err} />
      {msg && <div className="notice" role="status">{msg}</div>}

      <div className="ad-stats">
        <Stat icon={Users} value={stats.users} label="Total users" color="#7c5cff" />
        <Stat icon={ShieldCheck} value={stats.admins} label="Admins" color="#ffb454" />
        <Stat icon={ListMusic} value={stats.playlists} label="Playlists" color="#ff5a7a" />
        <Stat icon={ListMusic} value={stats.publicPlaylists} label="Public playlists" color="#38bdf8" />
        <Stat icon={Heart} value={stats.artistFollows} label="Artist follows" color="#ff5a7a" />
        <Stat icon={UserPlus} value={stats.userFollows} label="User follows" color="#4ade80" />
      </div>

      <div className="ad-grid">
        <div className="ad-card">
          <h3>Most followed artists</h3>
          {stats.topArtists.length ? (
            <div className="ad-bars">
              {stats.topArtists.map((a) => (
                <div key={a._id} className="ad-bar">
                  <Link to={`/artist/${a._id}`}><span>{a.name}</span><span className="muted">{a.followers}</span></Link>
                  <div className="ad-bar-track"><i style={{ width: `${(a.followers / maxFollow) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : <p className="muted">No artist has been followed yet.</p>}
        </div>
        <div className="ad-card">
          <h3>Your permissions</h3>
          <ul className="ad-can">{(isSuper ? SUPER_CAN : ADMIN_CAN).map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>

      <div className="ad-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'users'} className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}>{isSuper ? 'Users and roles' : 'Users'}</button>
        <button role="tab" aria-selected={tab === 'playlists'} className={tab === 'playlists' ? 'on' : ''} onClick={() => setTab('playlists')}>Public playlists</button>
      </div>

      {tab === 'users' && (
        <>
          <form className="ad-toolbar" onSubmit={(e) => { e.preventDefault(); loadUsers(q); }}>
            <div className="ad-search">
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, username or email" aria-label="Search users" />
            </div>
            <button className="btn btn-outline">Search</button>
          </form>
          <div className="ad-table">
            <table>
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th /></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="ad-user">
                        {u.profileImage ? <img src={u.profileImage} alt="" /> : <span className="avatar">{u.name[0]}</span>}
                        <span><Link to={`/user/${u._id}`}><strong>{u.name}</strong></Link><br /><span className="muted small">@{u.username}</span></span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      {isSuper && u.role !== 'superadmin' && u._id !== user._id
                        ? <select value={u.role} onChange={(e) => setRole(u, e.target.value)} aria-label={`Role for ${u.username}`}><option value="user">user</option><option value="admin">admin</option></select>
                        : <span className={`ad-role ${u.role}`}>{u.role}</span>}
                    </td>
                    <td className="muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>{canDelete(u) && <button className="btn btn-outline danger btn-sm" onClick={() => delUser(u)}><Trash2 size={14} /> Delete</button>}</td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan="5" className="muted">No users found.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'playlists' && (
        <div className="ad-table">
          <table>
            <thead><tr><th>Playlist</th><th>Owner</th><th>Songs</th><th /></tr></thead>
            <tbody>
              {playlists.map((p) => (
                <tr key={p._id}>
                  <td><Link to={`/playlist/${p._id}`}><strong>{p.name}</strong></Link></td>
                  <td className="muted">@{p.owner?.username}</td>
                  <td>{p.songCount}</td>
                  <td><button className="btn btn-outline danger btn-sm" onClick={() => delPlaylist(p)}><Trash2 size={14} /> Remove</button></td>
                </tr>
              ))}
              {!playlists.length && <tr><td colSpan="4" className="muted">No public playlists to review.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}