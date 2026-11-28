import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Smile } from 'lucide-react';
import api, { errMsg } from '../api';
import { ArtistCard, MoodCard, Section, Row, Loading, ErrorBox } from '../components/Cards';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { getRecent } from '../utils/recent';

function Tile({ to, image, title, children }) {
  return (
    <Link to={to} className="tile">
      {image ? <img src={image} alt="" className="round" loading="lazy" /> : <span className="tile-ph">{children}</span>}
      <strong>{title}</strong>
    </Link>
  );
}

function BigCard({ t, list }) {
  const player = usePlayer();
  return (
    <button className="big-card" onClick={() => player.play(t, list)} aria-label={`Play ${t.name}`}>
      <img src={t.album?.image} alt="" loading="lazy" />
      <strong className="clamp">{t.name}</strong>
      <span className="muted small clamp">{(t.artists || []).map((a) => a.name).join(', ')}</span>
    </button>
  );
}

const FILTERS = [['all', 'All'], ['hindi', 'Hindi'], ['english', 'English'], ['moods', 'Moods']];

export default function Home() {
  const { user } = useAuth();
  const [artists, setArtists] = useState(null);
  const [moods, setMoods] = useState([]);
  const [recs, setRecs] = useState([]);
  const [followed, setFollowed] = useState([]);
  const [filter, setFilter] = useState('all');
  const [err, setErr] = useState('');
  const recent = getRecent();

  useEffect(() => {
    api.get('/artists').then((r) => setArtists(r.data.artists)).catch((e) => { setErr(errMsg(e)); setArtists([]); });
    api.get('/moods').then((r) => setMoods(r.data.moods)).catch(() => { });
  }, []);
  useEffect(() => {
    if (!user) return;
    api.get('/artists/recommendations/me').then((r) => setRecs(r.data.tracks)).catch(() => { });
    api.get('/artists/following/me').then((r) => setFollowed(r.data.artists)).catch(() => { });
  }, [user]);

  if (!artists) return <Loading />;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  const hindi = artists.filter((a) => a.group === 'hindi');
  const english = artists.filter((a) => a.group === 'english');
  const popular = [...artists].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const recentArtists = artists.slice(-6).reverse();

  // quick tiles: followed artists first, then popular ones
  const seen = new Set();
  const quick = [...followed, ...popular].filter((a) => !seen.has(a.id) && seen.add(a.id)).slice(0, 7);

  const jump = recent.length ? recent : recs;
  const jumpTitle = recent.length ? 'Jump back in' : 'Recommended for you';

  return (
    <>
      <div className="chips-bar" role="tablist" aria-label="Filter">
        {user && (
          <Link to={`/user/${user._id}`} className="me-chip" aria-label="Your profile">
            {user.profileImage ? <img src={user.profileImage} alt="" /> : user.name[0]}
          </Link>
        )}
        {FILTERS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={filter === id} className={`fchip ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      <ErrorBox message={err} />
      {user && filter === 'all' && (
        <div className="welcome">
          <div>
            <h1>Good {greet}, {user.name.split(' ')[0]}</h1>
            <p>Pick up where you left off, or start with a mood.</p>
            <div className="row gap wrap">
              <Link to="/moods" className="btn btn-green">Pick a mood</Link>
              <Link to="/library" className="btn btn-outline">Your Library</Link>
            </div>
          </div>
          <div className="welcome-stats">
            <div><strong>{user.likedSongs.length}</strong><span>Liked songs</span></div>
            <div><strong>{followed.length}</strong><span>Artists followed</span></div>
          </div>
        </div>
      )}

      {filter === 'all' && (
        <>
          <div className="quick">
            {user
              ? <Tile to="/liked" title="Liked Songs"><Heart size={22} fill="#fff" color="#fff" /></Tile>
              : <Tile to="/moods" title="Pick a mood"><Smile size={22} color="#fff" /></Tile>}
            {quick.map((a) => <Tile key={a.id} to={`/artist/${a.id}`} image={a.image} title={a.name} />)}
          </div>

          {jump.length > 0 && (
            <Section title={jumpTitle}><Row>{jump.map((t) => <BigCard key={t.id} t={t} list={jump} />)}</Row></Section>
          )}
          <Section title="Pick a mood" action={<Link to="/moods">Show all</Link>}>
            <div className="mood-grid">{moods.map((m) => <MoodCard key={m.id} mood={m} />)}</div>
          </Section>
          <Section title="Hindi artists"><Row>{hindi.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
          <Section title="English artists"><Row>{english.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
          <Section title="Popular artists"><Row>{popular.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
          <Section title="Recently added artists"><Row>{recentArtists.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
        </>
      )}

      {filter === 'hindi' && <Section title="Hindi artists"><div className="artist-grid">{hindi.map((a) => <ArtistCard key={a.id} artist={a} />)}</div></Section>}
      {filter === 'english' && <Section title="English artists"><div className="artist-grid">{english.map((a) => <ArtistCard key={a.id} artist={a} />)}</div></Section>}
      {filter === 'moods' && <Section title="Pick a mood"><div className="mood-grid big">{moods.map((m) => <MoodCard key={m.id} mood={m} />)}</div></Section>}
    </>
  );
}