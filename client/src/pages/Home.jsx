import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { ArtistCard, MoodCard, Section, Row, Loading, ErrorBox } from '../components/Cards';
import TrackList from '../components/TrackList';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [artists, setArtists] = useState(null);
  const [moods, setMoods] = useState([]);
  const [recs, setRecs] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/artists').then((r) => setArtists(r.data.artists)).catch((e) => { setErr(errMsg(e)); setArtists([]); });
    api.get('/moods').then((r) => setMoods(r.data.moods));
  }, []);
  useEffect(() => {
    if (user) api.get('/artists/recommendations/me').then((r) => setRecs(r.data.tracks)).catch(() => {});
  }, [user]);

  if (!artists) return <Loading />;
  const hindi = artists.filter((a) => a.group === 'hindi');
  const english = artists.filter((a) => a.group === 'english');
  const popular = [...artists].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const recent = artists.slice(-6).reverse();
  const hour = new Date().getHours();

  return (
    <>
      <h1 className="page-title">{user ? `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}` : 'Welcome to BeatBox'}</h1>
      <ErrorBox message={err} />
      <Section title="Pick a mood" action={<Link to="/moods">Show all</Link>}><div className="mood-grid">{moods.map((m) => <MoodCard key={m.id} mood={m} />)}</div></Section>
      {user && recs.length > 0 && <Section title="Because you follow these artists"><TrackList tracks={recs} showAlbum={false} /></Section>}
      <Section title="Hindi artists"><Row>{hindi.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
      <Section title="English artists"><Row>{english.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
      <Section title="Popular artists"><Row>{popular.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
      <Section title="Recently added artists"><Row>{recent.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>
    </>
  );
}
