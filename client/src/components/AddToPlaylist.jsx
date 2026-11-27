import { useState } from 'react';
import { ListPlus, X, Plus } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AddToPlaylist({ track, className = 'icon-btn' }) {
  const { user } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState([]);
  const [msg, setMsg] = useState('');
  const [name, setName] = useState('');

  const openModal = async () => {
    if (!user) return nav('/login');
    setOpen(true); setMsg('');
    try { setLists((await api.get('/playlists?scope=mine')).data.playlists); } catch (e) { setMsg(errMsg(e)); }
  };
  const add = async (p) => {
    try { await api.post(`/playlists/${p._id}/songs`, { spotifyId: track.id }); setMsg(`Added to "${p.name}"`); }
    catch (e) { setMsg(errMsg(e)); }
  };
  const createAndAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const { data } = await api.post('/playlists', { name });
      await api.post(`/playlists/${data.playlist._id}/songs`, { spotifyId: track.id });
      setMsg(`Created "${name}" and added the song`); setName('');
      setLists((await api.get('/playlists?scope=mine')).data.playlists);
    } catch (e2) { setMsg(errMsg(e2)); }
  };

  return (
    <>
      <button className={className} onClick={openModal} title="Add to playlist" aria-label="Add to playlist"><ListPlus size={18} /></button>
      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add to playlist">
            <div className="modal-head"><h3>Add to playlist</h3><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button></div>
            <p className="muted small">{track.name}</p>
            <form onSubmit={createAndAdd} className="row gap">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name" maxLength={80} />
              <button className="btn btn-green" type="submit"><Plus size={16} /> Create</button>
            </form>
            {msg && <p className="notice">{msg}</p>}
            <ul className="pick-list">
              {lists.map((p) => (<li key={p._id}><button onClick={() => add(p)}>{p.name}<span className="muted small">{p.songCount} songs</span></button></li>))}
              {!lists.length && <li className="muted small">You have no playlists yet. Create one above.</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
