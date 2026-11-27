import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { fmtNum } from '../utils/format';

export function ArtistCard({ artist }) {
  return (
    <Link to={`/artist/${artist.id}`} className="card artist-card">
      {artist.image ? <img className="round" src={artist.image} alt={artist.name} loading="lazy" /> : <div className="round ph" />}
      <strong>{artist.name}</strong>
      <span className="muted small">{artist.group === 'hindi' ? 'Hindi / Indian' : artist.group === 'english' ? 'English / International' : 'Artist'}</span>
    </Link>
  );
}

export function MoodCard({ mood }) {
  return (
    <Link to={`/mood/${mood.id}`} className="mood-card" style={{ background: `linear-gradient(145deg, ${mood.color}, #181818 140%)` }}>
      <strong>{mood.name}</strong>
      <span>{mood.description}</span>
    </Link>
  );
}

export function AlbumCard({ album }) {
  return (
    <Link to={`/album/${album.id}`} className="card">
      {album.image ? <img src={album.image} alt="" loading="lazy" /> : <div className="ph sq" />}
      <strong className="clamp">{album.name}</strong>
      <span className="muted small">{album.releaseDate?.slice(0, 4)} · {album.totalTracks} tracks</span>
    </Link>
  );
}

export function PlaylistCard({ playlist }) {
  return (
    <Link to={`/playlist/${playlist._id}`} className="card">
      {playlist.coverImage ? <img src={playlist.coverImage} alt="" loading="lazy" /> : <div className="ph sq"><Play size={28} /></div>}
      <strong className="clamp">{playlist.name}</strong>
      <span className="muted small">{playlist.owner?.username ? `by ${playlist.owner.username} · ` : ''}{playlist.songCount} songs{playlist.visibility === 'private' ? ' · Private' : ''}</span>
    </Link>
  );
}

export function Section({ title, action, children }) {
  return (
    <section className="section">
      <div className="section-head"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export const Row = ({ children }) => <div className="row-scroll">{children}</div>;
export const Loading = ({ text = 'Loading…' }) => <p className="muted pad" role="status">{text}</p>;
export const ErrorBox = ({ message }) => message ? <div className="error-box" role="alert">{message}</div> : null;
export { fmtNum };
