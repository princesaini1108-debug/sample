import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Clock, X } from 'lucide-react';
import api, { errMsg } from '../api';
import TrackList from '../components/TrackList';
import { Section, Row, Loading, ErrorBox, ArtistCard } from '../components/Cards';
import { useAuth } from '../context/AuthContext';
import { getHistory, addHistory, removeHistory, clearHistory } from '../utils/searchHistory';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const { user } = useAuth();
  const uid = user?._id;
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState('');
  const [history, setHistory] = useState(() => getHistory(uid));

  useEffect(() => { setHistory(getHistory(uid)); }, [uid]);

  // Search karo
  useEffect(() => {
    if (!q) { setData(null); return; }
    setData(null); setErr('');
    api.get('/songs/search', { params: { q } }).then((r) => setData(r.data)).catch((e) => { setErr(errMsg(e)); setData({ tracks: [], artists: [] }); });
    api.get('/users', { params: { q } }).then((r) => setUsers(r.data.users)).catch(() => setUsers([]));
  }, [q]);

  // History me tab save karo jab user 1.5 second isi search par ruka ho
  // (taaki type karte waqt "s", "sh", "shr" jaisi adhoori cheezein save na hon)
  useEffect(() => {
    if (!q.trim()) return;
    const t = setTimeout(() => setHistory(addHistory(uid, q)), 1500);
    return () => clearTimeout(t);
  }, [q, uid]);

  if (!q) {
    return (
      <>
        <h1 className="page-title">Search</h1>
        {history.length === 0 ? (
          <p className="muted">Type a song, artist or listener name in the search bar above. Your recent searches will show up here.</p>
        ) : (
          <Section
            title="Recent searches"
            action={<button className="link-btn" onClick={() => setHistory(clearHistory(uid))}>Clear all</button>}
          >
            <div className="history-list">
              {history.map((term) => (
                <div key={term} className="history-item">
                  <Link to={`/search?q=${encodeURIComponent(term)}`}><Clock size={16} /> {term}</Link>
                  <button className="icon-btn" onClick={() => setHistory(removeHistory(uid, term))} aria-label={`Remove ${term} from history`}><X size={16} /></button>
                </div>
              ))}
            </div>
          </Section>
        )}
      </>
    );
  }

  if (!data) return <Loading text={`Searching for "${q}"…`} />;

  return (
    <>
      <h1 className="page-title">Results for “{q}”</h1>
      <ErrorBox message={err} />
      {data.artists.length > 0 && <Section title="Artists"><Row>{data.artists.map((a) => <ArtistCard key={a.id} artist={a} />)}</Row></Section>}
      <Section title="Songs"><TrackList tracks={data.tracks} empty="No songs found." /></Section>
      {users.length > 0 && (
        <Section title="Listeners">
          <div className="user-list">
            {users.map((u) => (
              <Link key={u._id} to={`/user/${u._id}`} className="user-chip">
                {u.profileImage ? <img src={u.profileImage} alt="" /> : <span className="avatar">{u.name[0]}</span>}
                <span><strong>{u.name}</strong><br /><span className="muted small">@{u.username}</span></span>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}