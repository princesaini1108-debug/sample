import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Section, Loading, ErrorBox } from '../components/Cards';
import { useAuth } from '../context/AuthContext';

// One dashboard, two modes. Admin: users + moderation + reports. Super admin: also role management.
export default function Admin() {
  const { user } = useAuth();
  const isSuper = user.role === 'superadmin';
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadUsers = (term = '') => api.get('/admin/users', { params: { q: term } }).then((r) => setUsers(r.data.users)).catch((e) => setErr(errMsg(e)));
  const loadAll = () => {
    api.get('/admin/stats').then((r) => setStats(r.data.stats)).catch((e) => setErr(errMsg(e)));
    api.get('/admin/playlists').then((r) => setPlaylists(r.data.playlists));
    loadUsers(q);
  };
  useEffect(loadAll, []);

  const act = async (fn, ok) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok); loadAll(); } catch (e) { setErr(errMsg(e)); } };
  const setRole = (u, role) => act(() => api.put(`/admin/users/${u._id}/role`, { role }), `${u.username} is now ${role}`);
  const delUser = (u) => confirm(`Delete ${u.username} and all their data?`) && act(() => api.delete(`/admin/users/${u._id}`), `${u.username} deleted`);
  const delPlaylist = (p) => confirm(`Remove playlist "${p.name}"?`) && act(() => api.delete(`/playlists/${p._id}`), 'Playlist removed');

  if (!stats || !users) return <Loading />;
  const canDelete = (u) => u._id !== user._id && (isSuper ? u.role !== 'superadmin' : u.role === 'user');

  return (
    <>
      <h1 className="page-title">{isSuper ? 'Super admin dashboard' : 'Admin dashboard'}</h1>
      <ErrorBox message={err} />{msg && <div className="notice">{msg}</div>}
      <div className="stats">
        {[['Users', stats.users], ['Admins', stats.admins], ['Playlists', stats.playlists], ['Public playlists', stats.publicPlaylists], ['Artist follows', stats.artistFollows], ['User follows', stats.userFollows]].map(([l, v]) => <div key={l} className="stat"><strong>{v}</strong><span className="muted">{l}</span></div>)}
      </div>
      {stats.topArtists.length > 0 && <Section title="Most followed artists"><div className="chips">{stats.topArtists.map((a) => <Link key={a._id} to={`/artist/${a._id}`} className="chip">{a.name} · {a.followers}</Link>)}</div></Section>}

      <Section title={isSuper ? 'Users and roles' : 'Users'}>
        <form onSubmit={(e) => { e.preventDefault(); loadUsers(q); }} className="row gap"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, username or email" aria-label="Search users" /><button className="btn btn-outline">Search</button></form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><Link to={`/user/${u._id}`}>{u.name}</Link><br /><span className="muted small">@{u.username}</span></td>
                  <td>{u.email}</td>
                  <td>
                    {isSuper && u.role !== 'superadmin' && u._id !== user._id
                      ? <select value={u.role} onChange={(e) => setRole(u, e.target.value)} aria-label={`Role for ${u.username}`}><option value="user">user</option><option value="admin">admin</option></select>
                      : <span className="tag">{u.role}</span>}
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>{canDelete(u) && <button className="btn btn-outline danger btn-sm" onClick={() => delUser(u)}>Delete</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Moderate public playlists">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Playlist</th><th>Owner</th><th>Songs</th><th /></tr></thead>
            <tbody>
              {playlists.map((p) => (<tr key={p._id}><td><Link to={`/playlist/${p._id}`}>{p.name}</Link></td><td>@{p.owner?.username}</td><td>{p.songCount}</td><td><button className="btn btn-outline danger btn-sm" onClick={() => delPlaylist(p)}>Remove</button></td></tr>))}
              {!playlists.length && <tr><td colSpan="4" className="muted">No public playlists to review.</td></tr>}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
