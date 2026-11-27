import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import api, { errMsg } from '../api';
import { MoodCard, Loading, ErrorBox } from '../components/Cards';
import TrackList from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import AddToPlaylist from '../components/AddToPlaylist';

export function Moods() {
  const [moods, setMoods] = useState(null);
  useEffect(() => { api.get('/moods').then((r) => setMoods(r.data.moods)); }, []);
  if (!moods) return <Loading />;
  return (<><h1 className="page-title">Moods</h1><div className="mood-grid big">{moods.map((m) => <MoodCard key={m.id} mood={m} />)}</div></>);
}

export function Mood() {
  const { moodId } = useParams();
  const player = usePlayer();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setData(null); setErr('');
    api.get(`/moods/${moodId}/songs`).then((r) => setData(r.data)).catch((e) => { setErr(errMsg(e)); setData({ mood: null, tracks: [] }); });
  }, [moodId]);

  if (!data) return <Loading />;
  const { mood, tracks } = data;
  return (
    <>
      {mood && (
        <div className="hero-banner" style={{ background: `linear-gradient(160deg, ${mood.color}, #121212 95%)` }}>
          <span className="muted">Mood playlist</span>
          <h1>{mood.name}</h1>
          <p>{mood.description}</p>
          <button className="btn btn-green" disabled={!tracks.length} onClick={() => player.play(tracks[0], tracks)}><Play size={16} fill="#000" /> Play all</button>
        </div>
      )}
      <ErrorBox message={err} />
      <TrackList tracks={tracks} empty="No songs found for this mood right now." />
      <p className="muted small pad">Songs come from Spotify's catalog, matched to this mood by BeatBox's curated searches.</p>
    </>
  );
}
