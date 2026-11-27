import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { ArtistCard, PlaylistCard, Section, Row, Loading } from '../components/Cards';
import { useAuth } from '../context/AuthContext';

export default function Library() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  useEffect(() => {
    Promise.all([
      api.get('/artists/following/me'),
      api.get('/playlists?scope=mine'),
      api.get('/playlists?scope=followed'),
      api.get(`/users/${user._id}/following`),
    ]).then(([a, m, f, u]) => setD({ artists: a.data.artists, mine: m.data.playlists, followed: f.data.playlists, users: u.data.users }));
  }, [user._id]);
  if (!d) return <Loading />;
  return (
    <>
      <h1 className="page-title">Your Library</h1>
      <Section title="Liked songs"><Link to="/liked" className="liked-card">♥ {user.likedSongs.length} liked songs</Link></Section>
      <Section title="Your playlists" action={<Link to="/playlists">Manage</Link>}>
        {d.mine.length ? <Row>{d.mine.map((p) => <PlaylistCard key={p._id} playlist={p} />)}</Row> : <p className="muted">No playlists yet. <Link to="/playlists">Create one</Link>.</p>}
      </Section>
      <Section title="Followed artists">
        {d.artists.length ? <Row>{d.artists.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row> : <p className="muted">You are not following any artists yet. Open an artist page and press Follow.</p>}
      </Section>
      {d.followed.length > 0 && <Section title="Saved public playlists"><Row>{d.followed.map((p) => <PlaylistCard key={p._id} playlist={p} />)}</Row></Section>}
      <Section title="Listeners you follow">
        {d.users.length ? <div className="user-list">{d.users.map((u) => <Link key={u._id} to={`/user/${u._id}`} className="user-chip">{u.profileImage ? <img src={u.profileImage} alt="" /> : <span className="avatar">{u.name[0]}</span>}<span><strong>{u.name}</strong><br /><span className="muted small">@{u.username}</span></span></Link>)}</div> : <p className="muted">You are not following any listeners yet.</p>}
      </Section>
    </>
  );
}
