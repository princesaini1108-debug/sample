import { Link } from 'react-router-dom';
import { Play, Pause, Heart, Trash2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import AddToPlaylist from './AddToPlaylist';
import { fmtTime, fmtDate } from '../utils/format';

export function TrackRow({ track, list, index, onRemove, showAlbum = true }) {
  const { play, toggle, track: cur, playing } = usePlayer();
  const { user, isLiked, toggleLike } = useAuth();
  const active = cur?.id === track.id;
  const liked = isLiked(track.id);

  return (
    <div className={`track ${active ? 'active' : ''}`}>
      <span className="track-idx">{index + 1}</span>
      <button className="track-art" onClick={() => (active ? toggle() : play(track, list))} aria-label={active && playing ? `Pause ${track.name}` : `Play ${track.name}`}>
        {track.album?.image ? <img src={track.album.image} alt="" loading="lazy" /> : <div className="ph" />}
        <span className="track-play">{active && playing ? <Pause size={18} fill="#fff" /> : <Play size={18} fill="#fff" />}</span>
      </button>
      <div className="track-main">
        <div className="track-title">{track.name}{track.explicit && <span className="tag">E</span>}</div>
        <div className="track-sub">
          {(track.artists || []).map((a, i) => (<span key={a.id || i}>{i > 0 && ', '}{a.id ? <Link to={`/artist/${a.id}`}>{a.name}</Link> : a.name}</span>))}
        </div>
      </div>
      {showAlbum && <div className="track-album hide-sm">{track.album?.name}<span className="muted small">{fmtDate(track.album?.releaseDate)}</span></div>}
      <div className="track-actions">
        {user && (
          <button className={`icon-btn ${liked ? 'on' : ''}`} onClick={() => toggleLike(track.id)} aria-label={liked ? 'Unlike' : 'Like'} aria-pressed={liked}>
            <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
          </button>
        )}
        <AddToPlaylist track={track} />
        {onRemove && <button className="icon-btn" onClick={() => onRemove(track)} aria-label="Remove from playlist"><Trash2 size={18} /></button>}
      </div>
      <span className="track-time">{fmtTime(track.durationMs)}</span>
    </div>
  );
}

export default function TrackList({ tracks, onRemove, showAlbum = true, empty = 'No songs to show.' }) {
  if (!tracks?.length) return <p className="muted pad">{empty}</p>;
  return <div className="tracks">{tracks.map((t, i) => <TrackRow key={t.id + i} track={t} list={tracks} index={i} onRemove={onRemove} showAlbum={showAlbum} />)}</div>;
}
