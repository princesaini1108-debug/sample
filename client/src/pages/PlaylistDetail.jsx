import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Play, Trash2, Pencil, Heart } from 'lucide-react';
import api, { errMsg } from '../api';
import TrackList from '../components/TrackList';
import { Loading, ErrorBox } from '../components/Cards';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';

export default function PlaylistDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const player = usePlayer();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({});
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api.get(`/playlists/${id}`).then((r) => { setD(r.data); setF({ name: r.data.playlist.name, description: r.data.playlist.description, visibility: r.data.playlist.visibility }); }).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, [id]);

  if (err && !d) return <ErrorBox message={err} />;
  if (!d) return <Loading />;
  const { playlist: p, tracks } = d;
  const staff = user && ['admin', 'superadmin'].includes(user.role);

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData(); Object.entries(f).forEach(([k, v]) => fd.append(k, v)); if (file) fd.append('image', file);
    try { await api.put(`/playlists/${id}`, fd); setEdit(false); setFile(null); load(); } catch (e2) { setErr(errMsg(e2)); }
  };
  const del = async () => { if (confirm('Delete this playlist?')) { try { await api.delete(`/playlists/${id}`); nav('/playlists'); } catch (e) { setErr(errMsg(e)); } } };
  const removeSong = async (t) => { await api.delete(`/playlists/${id}/songs/${t.id}`); load(); };
  const follow = async () => { if (!user) return nav('/login'); await (p.isFollowing ? api.delete(`/playlists/${id}/follow`) : api.post(`/playlists/${id}/follow`)); load(); };

  return (
    <>
      <div className="artist-hero">
        {p.coverImage ? <img src={p.coverImage} alt="" /> : <div className="ph sq big" />}
        <div>
          <span className="muted">{p.visibility === 'public' ? 'Public playlist' : 'Private playlist'}</span>
          <h1>{p.name}</h1>
          {p.description && <p>{p.description}</p>}
          <p className="muted">By <Link to={`/user/${p.owner._id}`}>{p.owner.username}</Link> · {p.songCount} songs · {p.followerCount} followers</p>
          <div className="row gap wrap">
            <button className="btn btn-green" disabled={!tracks.length} onClick={() => player.play(tracks[0], tracks)}><Play size={16} fill="#000" /> Play</button>
            {p.isOwner && <button className="btn btn-outline" onClick={() => setEdit(!edit)}><Pencil size={16} /> Edit</button>}
            {(p.isOwner || staff) && <button className="btn btn-outline danger" onClick={del}><Trash2 size={16} /> Delete</button>}
            {!p.isOwner && p.visibility === 'public' && <button className="btn btn-outline" onClick={follow}><Heart size={16} fill={p.isFollowing ? 'currentColor' : 'none'} /> {p.isFollowing ? 'Saved' : 'Save'}</button>}
          </div>
        </div>
      </div>
      <ErrorBox message={err} />
      {edit && (
        <form className="panel" onSubmit={save}>
          <div className="form-grid">
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} required aria-label="Name" />
            <select value={f.visibility} onChange={(e) => setF({ ...f, visibility: e.target.value })} aria-label="Visibility"><option value="private">Private</option><option value="public">Public</option></select>
            <input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} maxLength={300} placeholder="Description" aria-label="Description" />
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0])} aria-label="Cover" />
          </div>
          <button className="btn btn-green">Save changes</button>
        </form>
      )}
      <TrackList tracks={tracks} onRemove={p.isOwner ? removeSong : undefined} empty="This playlist is empty. Use the add-to-playlist button on any song." />
    </>
  );
}
