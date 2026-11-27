import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, ListMusic, Compass, Mic2, UserPlus, Play } from 'lucide-react';
import api from '../api';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { ArtistCard, MoodCard } from '../components/Cards';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { artistNames } from '../utils/format';

const about = [
  [Compass, 'Discover by mood', 'Pick how you feel and get songs that match.'],
  [Mic2, 'Explore real singers', 'Real artist pages with songs, albums and singles.'],
  [Heart, 'Follow favourite artists', 'Keep the voices you love close and get recommendations.'],
  [Users, 'Follow music lovers', 'See what other listeners are playing and sharing.'],
  [ListMusic, 'Create playlists', 'Build public or private playlists with your own cover.'],
  [UserPlus, 'Save favourite songs', 'Like a song once and find it again in Liked Songs.'],
];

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

  return (
    <div className="landing">
      <header className="land-nav">
        <Logo />
        <nav>
          <Link to="/home" className="btn btn-ghost">Explore</Link>
          {user ? <Link to={dashboardFor(user)} className="btn btn-green">Open BeatBox</Link> : <><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/register" className="btn btn-green">Register</Link></>}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-bars" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 8) * 0.12}s`, height: `${30 + ((i * 37) % 60)}%` }} />)}</div>
        <div className="hero-copy">
          <h1>Music for Every Mood</h1>
          <p>BeatBox is a music streaming app where you pick a feeling, find real songs from real singers, follow the artists and listeners you like, and keep it all in playlists.</p>
          <div className="row gap wrap">
            <Link to="/home" className="btn btn-green btn-lg">Explore Music</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Log in</Link>
            <Link to="/register" className="btn btn-outline btn-lg">Register</Link>
          </div>
        </div>
      </section>

      <section className="land-section">
        <h2>What you can do on BeatBox</h2>
        <div className="about-grid">
          {about.map(([I, t, d]) => (<div key={t} className="about-item"><I size={24} /><strong>{t}</strong><p className="muted">{d}</p></div>))}
        </div>
      </section>

      <section className="land-section">
        <h2>Start with a mood</h2>
        <div className="mood-grid">{moods.map((m) => <MoodCard key={m.id} mood={m} />)}</div>
      </section>

      <section className="land-section">
        <h2>Featured artists</h2>
        {err && <div className="error-box">{err}</div>}
        <h3 className="sub">Hindi</h3>
        <div className="artist-grid">{hindi.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>
        <h3 className="sub">English</h3>
        <div className="artist-grid">{english.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>
        <Link to="/home" className="btn btn-outline mt">See all 24 artists</Link>
      </section>

      <section className="land-section">
        <h2>Popular right now</h2>
        <div className="song-grid">
          {songs.map((t) => (
            <div key={t.id} className="song-card">
              <img src={t.album?.image} alt="" loading="lazy" />
              <div className="song-info"><strong>{t.name}</strong><span className="muted small">{artistNames(t)}</span></div>
              <button className="btn btn-green btn-sm" onClick={() => player.play(t, songs)}><Play size={14} fill="#000" /> {player.status === 'ready' ? 'Play' : 'Connect Spotify'}</button>
            </div>
          ))}
        </div>
        {!songs.length && <p className="muted">Songs appear here once the server is connected to Spotify.</p>}
      </section>
      <Footer />
    </div>
  );
}
