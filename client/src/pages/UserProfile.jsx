import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { UserPlus, UserCheck, Pencil } from 'lucide-react';
import api, { errMsg } from '../api';
import { PlaylistCard, Section, Row, Loading, ErrorBox } from '../components/Cards';
import { useAuth } from '../context/AuthContext';

export default function UserProfile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [tab, setTab] = useState(null); // 'followers' | 'following'
  const [people, setPeople] = useState([]);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({});
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api.get(`/users/${id}`).then((r) => { setD(r.data); setF({ name: r.data.user.name, username: r.data.user.username, bio: r.data.user.bio }); }).catch((e) => setErr(errMsg(e)));
  useEffect(() => { setTab(null); setEdit(false); load(); }, [id]);
  useEffect(() => { if (tab) api.get(`/users/${id}/${tab}`).then((r) => setPeople(r.data.users)); }, [tab, id, d?.followersCount]);

  if (err && !d) return <ErrorBox message={err} />;
  if (!d) return <Loading />;

  const toggle = async () => {
    if (!user) return nav('/login');
    try { await (d.isFollowing ? api.delete(`/users/${id}/follow`) : api.post(`/users/${id}/follow`)); load(); } catch (e) { setErr(errMsg(e)); }
  };
  const save = async (e) => {
    e.preventDefault(); setErr('');
    const fd = new FormData(); Object.entries(f).forEach(([k, v]) => fd.append(k, v)); if (file) fd.append('image', file);
    try { const { data } = await api.put('/users/profile', fd); setUser((u) => ({ ...u, ...data.user })); setEdit(false); load(); } catch (e2) { setErr(errMsg(e2)); }
  };
  const u = d.user;

  return (
    <>
      <div className="artist-hero">
        {u.profileImage ? <img className="round" src={u.profileImage} alt="" /> : <span className="avatar xl">{u.name[0]}</span>}
        <div>
          <span className="muted">Profile</span>
          <h1>{u.name}</h1>
          <p className="muted">@{u.username}</p>
          {u.bio && <p>{u.bio}</p>}
          <p className="muted"><button className="link-btn" onClick={() => setTab('followers')}>{d.followersCount} followers</button> · <button className="link-btn" onClick={() => setTab('following')}>{d.followingCount} following</button></p>
          {d.isSelf ? <button className="btn btn-outline" onClick={() => setEdit(!edit)}><Pencil size={16} /> Edit profile</button>
            : <button className={`btn ${d.isFollowing ? 'btn-outline' : 'btn-green'}`} onClick={toggle}>{d.isFollowing ? <><UserCheck size={16} /> Following</> : <><UserPlus size={16} /> Follow</>}</button>}
        </div>
      </div>
      <ErrorBox message={err} />
      {edit && (
        <form className="panel" onSubmit={save}>
          <div className="form-grid">
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Full name" placeholder="Full name" required />
            <input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} aria-label="Username" placeholder="Username" required />
            <input value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} maxLength={200} aria-label="Bio" placeholder="Bio" />
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0])} aria-label="Profile picture" />
          </div>
          <button className="btn btn-green">Save profile</button>
        </form>
      )}
      {tab && (
        <Section title={tab === 'followers' ? 'Followers' : 'Following'} action={<button className="link-btn" onClick={() => setTab(null)}>Close</button>}>
          {people.length ? <div className="user-list">{people.map((p) => <Link key={p._id} to={`/user/${p._id}`} className="user-chip">{p.profileImage ? <img src={p.profileImage} alt="" /> : <span className="avatar">{p.name[0]}</span>}<span><strong>{p.name}</strong><br /><span className="muted small">@{p.username}</span></span></Link>)}</div> : <p className="muted">Nobody here yet.</p>}
        </Section>
      )}
      <Section title="Favourite singers">
        {d.favouriteArtists.length ? <div className="chips">{d.favouriteArtists.map((a) => <Link key={a.id} to={`/artist/${a.id}`} className="chip">{a.name}</Link>)}</div> : <p className="muted">No followed artists yet.</p>}
      </Section>
      <Section title="Public playlists">{d.playlists.length ? <Row>{d.playlists.map((p) => <PlaylistCard key={p._id} playlist={{ ...p, owner: { username: u.username } }} />)}</Row> : <p className="muted">No public playlists.</p>}</Section>
    </>
  );
}
