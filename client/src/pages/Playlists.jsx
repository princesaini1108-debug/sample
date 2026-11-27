import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { PlaylistCard, Section, Row, Loading, ErrorBox } from '../components/Cards';

export default function Playlists() {
  const [mine, setMine] = useState(null);
  const [pub, setPub] = useState([]);
  const [f, setF] = useState({ name: '', description: '', visibility: 'private' });
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');

  const load = () => {
    api.get('/playlists?scope=mine').then((r) => setMine(r.data.playlists));
    api.get('/playlists?scope=public').then((r) => setPub(r.data.playlists));
  };
  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault(); setErr('');
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);
    try { await api.post('/playlists', fd); setF({ name: '', description: '', visibility: 'private' }); setFile(null); e.target.reset(); load(); }
    catch (e2) { setErr(errMsg(e2)); }
  };

  if (!mine) return <Loading />;
  return (
    <>
      <h1 className="page-title">Playlists</h1>
      <form className="panel" onSubmit={create}>
        <h3>Create a playlist</h3>
        <ErrorBox message={err} />
        <div className="form-grid">
          <input placeholder="Playlist name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} required aria-label="Playlist name" />
          <select value={f.visibility} onChange={(e) => setF({ ...f, visibility: e.target.value })} aria-label="Visibility"><option value="private">Private</option><option value="public">Public</option></select>
          <input placeholder="Description (optional)" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} maxLength={300} aria-label="Description" />
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0])} aria-label="Cover image" />
        </div>
        <button className="btn btn-green">Create playlist</button>
      </form>
      <Section title="Your playlists">{mine.length ? <Row>{mine.map((p) => <PlaylistCard key={p._id} playlist={p} />)}</Row> : <p className="muted">You have not created a playlist yet.</p>}</Section>
      <Section title="Discover public playlists">{pub.length ? <Row>{pub.map((p) => <PlaylistCard key={p._id} playlist={p} />)}</Row> : <p className="muted">No public playlists yet. Make one of yours public to share it.</p>}</Section>
    </>
  );
}
