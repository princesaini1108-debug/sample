import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, ListMusic, Compass, Mic2, UserPlus, Play } from 'lucide-react';
import api from '../api';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { artistNames } from '../utils/format';

const about = [
  [Compass, 'Discover by mood', 'Pick how you feel and get songs that match it.'],
  [Mic2, 'Explore real singers', 'Real artist pages with songs, albums and singles.'],
  [Heart, 'Follow favourite artists', 'Keep the voices you love close and get recommendations.'],
  [Users, 'Follow music lovers', 'See what other listeners are playing and sharing.'],
  [ListMusic, 'Create playlists', 'Build public or private playlists with your own cover.'],
  [UserPlus, 'Save favourite songs', 'Like a song once and find it again in Liked Songs.'],
];

function ArtistRow({ list }) {
  return (
    <div className="lp-artists">
      {list.map((a) => (
        <Link key={a.id} to={`/artist/${a.id}`} className="lp-artist">
          {a.image ? <img src={a.image} alt={a.name} loading="lazy" /> : <div className="ph" />}
          <strong>{a.name}</strong>
        </Link>
      ))}
    </div>
  );
}

export default function Landing() {
  const { user, dashboardFor } = useAuth();
  const player = usePlayer();
  const [artists, setArtists] = useState([]);
  const [moods, setMoods] = useState([]);
  const [songs, setSongs] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/artists').then((r) => setArtists(r.data.artists)).catch((e) => setErr(e.response?.data?.message || 'Could not load artists'));
    api.get('/moods').then((r) => setMoods(r.data.moods)).catch(() => {});
    api.get('/songs/popular').then((r) => setSongs(r.data.tracks)).catch(() => {});
  }, []);

  const hindi = artists.filter((a) => a.group === 'hindi').slice(0, 6);
  const english = artists.filter((a) => a.group === 'english').slice(0, 6);
  const faces = artists.filter((a) => a.image).slice(0, 6);

  return (
    <div className="lp">
      <header className="lp-nav">
        <Logo />
        <nav>
          <a href="#moods" className="lp-link">Moods</a>
          <a href="#artists" className="lp-link">Artists</a>
          <a href="#songs" className="lp-link">Songs</a>
          {user
            ? <Link to={dashboardFor(user)} className="btn btn-green">Open BeatBox</Link>
            : <><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/register" className="btn btn-green">Register</Link></>}
        </nav>
      </header>

      <section className="lp-hero">
        <div className="lp-aurora" aria-hidden="true" />
        <div className="lp-copy">
          <h1>Music for Every Mood</h1>
          <p>Pick a feeling, find real songs from real Hindi and English singers, follow the artists and listeners you like, and keep it all in playlists.</p>
          <div className="lp-cta">
            <Link to="/home" className="btn btn-green btn-lg">Explore Music</Link>
            {!user && <Link to="/register" className="btn btn-outline btn-lg">Create account</Link>}
            {!user && <Link to="/login" className="btn btn-ghost btn-lg">Log in</Link>}
          </div>
          {faces.length > 0 && (
            <div className="lp-proof">
              <div className="lp-faces">{faces.map((a) => <img key={a.id} src={a.image} alt="" />)}</div>
              <span>{artists.length} real artists, Hindi and English</span>
            </div>
          )}
        </div>

        <aside className="lp-panel" aria-label="Pick a mood">
          <h2>How are you feeling today?</h2>
          <p>Choose a mood and we will open a playlist for it.</p>
          <div className="lp-pills">
            {moods.map((m, i) => (
              <Link key={m.id} to={`/mood/${m.id}`} className="lp-pill" style={{ '--c': m.color, '--i': i }}><i />{m.name}</Link>
            ))}
          </div>
        </aside>
      </section>

      {artists.length > 0 && (
        <div className="lp-strip">
          <div><strong>{artists.length}</strong><span>Real artists</span></div>
          <div><strong>{moods.length}</strong><span>Moods to explore</span></div>
          <div><strong>2</strong><span>Languages: Hindi and English</span></div>
        </div>
      )}

      <section className="lp-section">
        <h2>What you can do on BeatBox</h2>
        <p className="lp-sub">Everything a music lover needs, in one place.</p>
        <div className="lp-about">
          {about.map(([I, t, d]) => (
            <div key={t}><span className="ico"><I size={22} /></span><strong>{t}</strong><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="lp-section" id="artists">
        <h2>Featured artists</h2>
        <p className="lp-sub">Real singers with their real songs and albums.</p>
        {err && <div className="error-box">{err}</div>}
        <div className="lp-label">Hindi</div>
        <ArtistRow list={hindi} />
        <div className="lp-label">English</div>
        <ArtistRow list={english} />
        <Link to="/home" className="btn btn-outline" style={{ marginTop: 20 }}>See all artists</Link>
      </section>

      <section className="lp-section" id="songs">
        <h2>Popular right now</h2>
        <p className="lp-sub">Press play, or connect Spotify for full songs.</p>
        <div className="lp-songs">
          {songs.map((t) => (
            <div key={t.id} className="lp-song">
              <img src={t.album?.image} alt="" loading="lazy" />
              <div className="info"><strong>{t.name}</strong><span className="muted small">{artistNames(t)}</span></div>
              <button className="btn btn-green btn-sm" onClick={() => player.play(t, songs)}><Play size={14} fill="currentColor" /> Play</button>
            </div>
          ))}
        </div>
        {!songs.length && <p className="muted">Songs appear here once the server is connected to Spotify.</p>}
      </section>

      {!user && (
        <section className="lp-banner">
          <div><h2>Ready when you are</h2><p>Create a free account to follow artists and build your playlists.</p></div>
          <Link to="/register" className="btn btn-green btn-lg">Register</Link>
        </section>
      )}
      <Footer />
    </div>
  );
}