import { Link } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, VolumeX, Heart, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import AddToPlaylist from './AddToPlaylist';
import { fmtTime } from '../utils/format';

// Song ke id se ek fixed rang banta hai (mobile mini player ka background)
const tintFor = (id = '') => {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 38% 24%)`;
};

export default function Player() {
  const p = usePlayer();
  const { user, isLiked, toggleLike } = useAuth();
  const t = p.track;
  const liked = t && isLiked(t.id);
  const pct = p.duration ? Math.min(100, (p.position / p.duration) * 100) : 0;

  if (p.embed) {
    return (
      <footer className="player player-embed" aria-label="Music player">
        <iframe
          title={`Play ${p.embed.name}`}
          src={`https://open.spotify.com/embed/track/${p.embed.id}?utm_source=generator&theme=0`}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
        <div className="embed-side">
          <span className="muted small">30-second preview. Connect Spotify for full songs.</span>
          <div className="row gap">
            <button className="btn btn-green btn-sm" onClick={p.connect}>Connect Spotify</button>
            <button className="icon-btn" onClick={p.closeEmbed} aria-label="Close player"><X size={18} /></button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="player" aria-label="Music player" style={{ '--tint': t ? tintFor(t.id) : '#282828' }}>
      {p.notice && (
        <div className="player-notice" role="status">
          {p.notice}
          <button className="icon-btn" onClick={p.dismissNotice} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}
      <div className="player-track">
        {t ? (
          <>
            <img src={t.album?.image} alt="" />
            <div className="player-meta">
              <strong>{t.name}</strong>
              <span>{(t.artists || []).map((a, i) => (<span key={a.id || i}>{i > 0 && ', '}{a.id ? <Link to={`/artist/${a.id}`}>{a.name}</Link> : a.name}</span>))}</span>
            </div>
            {user && <button className={`icon-btn ${liked ? 'on' : ''}`} onClick={() => toggleLike(t.id)} aria-label={liked ? 'Unlike' : 'Like'}><Heart size={18} fill={liked ? 'currentColor' : 'none'} /></button>}
            <AddToPlaylist track={t} className="icon-btn desk-only" />
          </>
        ) : (
          <div className="player-meta">
            {p.status === 'ready' ? <span>Pick a song to start listening</span> : p.status === 'connecting' ? <span>Starting Spotify player…</span> : <span>Pick a song to hear a preview, or connect Spotify for full songs</span>}
          </div>
        )}
      </div>

      <div className="player-center">
        <div className="controls">
          <button className={`icon-btn ${p.shuffle ? 'on' : ''}`} onClick={p.toggleShuffle} aria-label="Shuffle" aria-pressed={p.shuffle}><Shuffle size={18} /></button>
          <button className="icon-btn" onClick={p.prev} disabled={!t} aria-label="Previous"><SkipBack size={20} fill="currentColor" /></button>
          <button className="play-btn" onClick={p.toggle} disabled={!t} aria-label={p.playing ? 'Pause' : 'Play'}>{p.playing ? <Pause size={20} fill="#000" /> : <Play size={20} fill="#000" />}</button>
          <button className="icon-btn" onClick={p.next} disabled={!t} aria-label="Next"><SkipForward size={20} fill="currentColor" /></button>
          <button className={`icon-btn ${p.repeat !== 'off' ? 'on' : ''}`} onClick={p.cycleRepeat} aria-label={`Repeat: ${p.repeat}`}>{p.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}</button>
        </div>
        <div className="progress">
          <span>{fmtTime(p.position)}</span>
          <input type="range" min="0" max={p.duration || 1} value={Math.min(p.position, p.duration || 1)} onChange={(e) => p.seek(Number(e.target.value))} disabled={!t} aria-label="Progress" />
          <span>{fmtTime(p.duration)}</span>
        </div>
      </div>

      <div className="player-right">
        {p.status !== 'ready' && p.status !== 'connecting'
          ? <button className="btn btn-green btn-sm" onClick={p.connect}>Connect Spotify</button>
          : <>
              <button className="icon-btn" onClick={() => p.setVolume(p.volume ? 0 : 0.6)} aria-label="Mute">{p.volume ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
              <input type="range" min="0" max="1" step="0.01" value={p.volume} onChange={(e) => p.setVolume(Number(e.target.value))} aria-label="Volume" className="vol" />
            </>}
      </div>

      <div className="mini-progress" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
    </footer>
  );
}