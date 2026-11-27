import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import api, { errMsg } from '../api';
import TrackList from '../components/TrackList';
import { Loading, ErrorBox } from '../components/Cards';
import { usePlayer } from '../context/PlayerContext';

export default function Album() {
  const { id } = useParams();
  const player = usePlayer();
  const [tracks, setTracks] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get(`/artists/albums/${id}/tracks`).then((r) => setTracks(r.data.tracks)).catch((e) => { setErr(errMsg(e)); setTracks([]); }); }, [id]);
  if (!tracks) return <Loading />;
  const first = tracks[0];
  return (
    <>
      <div className="artist-hero">
        {first?.album?.image && <img src={first.album.image} alt="" />}
        <div><span className="muted">Album</span><h1>{first?.album?.name || 'Album'}</h1>
          <p className="muted">{tracks.length} songs</p>
          <button className="btn btn-green" disabled={!first} onClick={() => player.play(first, tracks)}><Play size={16} fill="#000" /> Play album</button></div>
      </div>
      <ErrorBox message={err} />
      <TrackList tracks={tracks} showAlbum={false} />
    </>
  );
}
