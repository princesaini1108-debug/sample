import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, UserPlus, UserCheck } from 'lucide-react';
import api, { errMsg } from '../api';
import { ArtistCard, AlbumCard, Section, Row, Loading, ErrorBox } from '../components/Cards';
import TrackList from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { fmtNum } from '../utils/format';

export default function Artist() {
  const { id } = useParams();
  const { user } = useAuth();
  const player = usePlayer();
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [singles, setSingles] = useState([]);
  const [pl, setPl] = useState(null);
  const [following, setFollowing] = useState(false);
  const [count, setCount] = useState(0);
  const [err, setErr] = useState('');

  useEffect(() => {
    setInfo(null); setTracks([]); setAlbums([]); setSingles([]); setPl(null); setErr('');
    window.scrollTo(0, 0);
    api.get(`/artists/${id}`).then((r) => { setInfo(r.data); setFollowing(r.data.isFollowing); setCount(r.data.followersInApp); }).catch((e) => setErr(errMsg(e)));
    api.get(`/artists/${id}/songs`).then((r) => setTracks(r.data.tracks)).catch(() => {});
    api.get(`/artists/${id}/albums?type=album`).then((r) => setAlbums(r.data.albums)).catch(() => {});
    api.get(`/artists/${id}/albums?type=single`).then((r) => setSingles(r.data.albums)).catch(() => {});
    api.get(`/artists/${id}/playlists`).then((r) => setPl(r.data)).catch(() => setPl({ spotifyPlaylists: [], curated: null }));
  }, [id]);

  const toggleFollow = async () => {
    if (!user) return nav('/login');
    try {
      await (following ? api.delete(`/artists/${id}/follow`) : api.post(`/artists/${id}/follow`));
      setCount((c) => c + (following ? -1 : 1)); setFollowing(!following);
    } catch (e) { setErr(errMsg(e)); }
  };

  if (err && !info) return <ErrorBox message={err} />;
  if (!info) return <Loading />;
  const { artist, biography, related } = info;

  return (
    <>
      <div className="artist-hero">
        {artist.image && <img src={artist.image} alt={artist.name} />}
        <div>
          <span className="muted">Artist</span>
          <h1>{artist.name}</h1>
          <p className="muted">
            {artist.followers != null && `${fmtNum(artist.followers)} Spotify followers · `}{count} on BeatBox
            {artist.genres.length > 0 && ` · ${artist.genres.slice(0, 3).join(', ')}`}
          </p>
          <div className="row gap">
            <button className="btn btn-green" disabled={!tracks.length} onClick={() => player.play(tracks[0], tracks)}><Play size={16} fill="#000" /> Play</button>
            <button className={`btn ${following ? 'btn-outline' : 'btn-ghost-border'}`} onClick={toggleFollow}>{following ? <><UserCheck size={16} /> Following</> : <><UserPlus size={16} /> Follow</>}</button>
          </div>
        </div>
      </div>
      <ErrorBox message={err} />
      {biography && <Section title="About"><p className="bio">{biography}</p><p className="muted small">Biography from Wikipedia.</p></Section>}
      <Section title="Popular songs"><TrackList tracks={tracks} empty="No songs are available for this artist in your region." /></Section>
      {albums.length > 0 && <Section title="Albums"><Row>{albums.map((a) => <AlbumCard key={a.id} album={a} />)}</Row></Section>}
      {singles.length > 0 && <Section title="Singles"><Row>{singles.map((a) => <AlbumCard key={a.id} album={a} />)}</Row></Section>}
      {pl && (
        <Section title="Playlists">
          {pl.curated?.tracks?.length > 0 && (
            <div className="curated">
              <div><strong>{pl.curated.name}</strong><p className="muted small">A BeatBox playlist built from {artist.name}'s real Spotify songs.</p></div>
              <button className="btn btn-green btn-sm" onClick={() => player.play(pl.curated.tracks[0], pl.curated.tracks)}><Play size={14} fill="#000" /> Play</button>
            </div>
          )}
          <Row>
            {pl.spotifyPlaylists.map((p) => (
              <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="card">
                {p.image ? <img src={p.image} alt="" loading="lazy" /> : <div className="ph sq" />}
                <strong className="clamp">{p.name}</strong><span className="muted small">Spotify · {p.owner}</span>
              </a>
            ))}
          </Row>
        </Section>
      )}
      {related.length > 0 && <Section title="Related artists"><Row>{related.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>}
    </>
  );
}
