import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import api, { errMsg } from '../api';
import TrackList from '../components/TrackList';
import { Loading, ErrorBox } from '../components/Cards';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';

export default function Liked() {
  const { user } = useAuth();
  const player = usePlayer();
  const [tracks, setTracks] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/songs/liked').then((r) => setTracks(r.data.tracks)).catch((e) => { setErr(errMsg(e)); setTracks([]); }); }, []);
  if (!tracks) return <Loading />;
  const shown = tracks.filter((t) => user.likedSongs.includes(t.id)); // reflects un-likes instantly
  return (
    <>
      <div className="hero-banner" style={{ background: 'linear-gradient(160deg,#4a2fbd,#121212 95%)' }}>
        <span className="muted">Playlist</span><h1>Liked Songs</h1><p>{shown.length} songs</p>
        <button className="btn btn-green" disabled={!shown.length} onClick={() => player.play(shown[0], shown)}><Play size={16} fill="#000" /> Play</button>
      </div>
      <ErrorBox message={err} />
      <TrackList tracks={shown} empty="Songs you like will show up here. Tap the heart on any song." />
    </>
  );
}
