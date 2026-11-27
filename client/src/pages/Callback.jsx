import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { finishSpotifyLogin } from '../utils/spotifyAuth';

// Spotify redirects here after the user approves access (PKCE)
export default function Callback() {
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; ran.current = true;
    const p = new URLSearchParams(window.location.search);
    if (p.get('error')) { setErr('Spotify access was not granted.'); return; }
    finishSpotifyLogin(p.get('code'), p.get('state'))
      .then((back) => { window.location.replace(back); })
      .catch((e) => setErr(e.message));
  }, [nav]);

  return (
    <div className="auth-page"><div className="auth-card center">
      {err ? <><h1>Spotify connection failed</h1><p className="muted">{err}</p><Link to="/home" className="btn btn-green">Back to BeatBox</Link></> : <p role="status">Connecting your Spotify account…</p>}
    </div></div>
  );
}
