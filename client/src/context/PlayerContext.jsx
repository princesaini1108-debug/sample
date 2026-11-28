import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { getAccessToken, loadTokens, spotifyConfigured, startSpotifyLogin, disconnectSpotify } from '../utils/spotifyAuth';
// import { addRecent } from '../utils/recent'
import { addRecent } from '../utils/recent';
const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

export function PlayerProvider({ children }) {
  const playerRef = useRef(null);
  const deviceRef = useRef(null);
  const queueRef = useRef({ list: [], index: -1 });
  const modeRef = useRef({ shuffle: false, repeat: 'off' });
  const advancing = useRef(false);

  const [status, setStatus] = useState(loadTokens() ? 'connecting' : 'disconnected'); // disconnected | connecting | ready | error
  const [notice, setNotice] = useState('');
  const [track, setTrack] = useState(null);
  const [embed, setEmbed] = useState(null); // Spotify connect na ho to embed player (30 sec preview)
  const [playing, setPlaying] = useState(false); // ONLY set from real SDK state
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.6);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // off | all | one

  const flash = (m) => { setNotice(m); setTimeout(() => setNotice((n) => (n === m ? '' : n)), 6000); };

  // ---- load SDK once the user has connected Spotify ----
  useEffect(() => {
    if (!loadTokens() || playerRef.current) return;
    const init = () => {
      const player = new window.Spotify.Player({
        name: 'BeatBox Web Player',
        getOAuthToken: async (cb) => cb(await getAccessToken()),
        volume: 0.6,
      });
      player.addListener('ready', ({ device_id }) => { deviceRef.current = device_id; setStatus('ready'); });
      player.addListener('not_ready', () => { deviceRef.current = null; setStatus('connecting'); });
      player.addListener('initialization_error', () => { setStatus('error'); flash('This browser cannot play Spotify audio.'); });
      player.addListener('authentication_error', () => { disconnectSpotify(); setStatus('disconnected'); flash('Spotify sign-in expired. Connect Spotify again.'); });
      player.addListener('account_error', () => { setStatus('error'); flash('Spotify Premium is required for full playback in BeatBox.'); });
      player.addListener('playback_error', ({ message }) => flash(`Playback problem: ${message}`));
      player.addListener('player_state_changed', (s) => {
        if (!s) { setPlaying(false); return; }
        setPlaying(!s.paused);
        setPosition(s.position);
        setDuration(s.duration);
        // Track finished naturally: paused at 0 and the same track is in "previous"
        const cur = s.track_window.current_track;
        const finished = s.paused && s.position === 0 && s.track_window.previous_tracks.some((t) => t.id === cur.id);
        if (finished && !advancing.current) { advancing.current = true; next(true).finally(() => { advancing.current = false; }); }
      });
      player.connect();
      playerRef.current = player;
    };
    if (window.Spotify) init();
    else {
      window.onSpotifyWebPlaybackSDKReady = init;
      if (!document.getElementById('spotify-sdk')) {
        const s = document.createElement('script');
        s.id = 'spotify-sdk'; s.src = 'https://sdk.scdn.co/spotify-player.js'; s.async = true;
        document.body.appendChild(s);
      }
    }
    // eslint-disable-next-line
  }, [status === 'connecting']);

  // progress ticker while really playing
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setPosition((p) => Math.min(p + 500, duration || p + 500)), 500);
    return () => clearInterval(t);
  }, [playing, duration]);

  const connect = () => {
    if (!spotifyConfigured()) { flash('Spotify is not configured. Add VITE_SPOTIFY_CLIENT_ID to client/.env'); return; }
    startSpotifyLogin();
  };
  const disconnect = () => {
    playerRef.current?.disconnect();
    playerRef.current = null;
    disconnectSpotify();
    setStatus('disconnected');
    setTrack(null);
    setPlaying(false);
  };

  const startTrack = async (t) => {
    const token = await getAccessToken();
    if (!token || !deviceRef.current) {
      if (!loadTokens()) flash('Connect Spotify to play full songs (Spotify Premium required).');
      else flash('Spotify player is still starting. Try again in a few seconds.');
      return false;
    }
    const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceRef.current}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ uris: [t.uri] }),
    });
    if (res.status === 204 || res.ok) { setTrack(t); addRecent(t); setPosition(0); setDuration(t.durationMs || 0); return true; }
    if (res.status === 403) flash('Playback was refused. Spotify Premium is required.');
    else if (res.status === 404) flash('Spotify player is not ready yet. Try again.');
    else flash(`Could not play this song (Spotify error ${res.status}).`);
    return false;
  };

  // play(track, list) - list = the queue (e.g. the artist's songs)
  const play = useCallback(async (t, list = [t]) => {
    // Spotify connect nahi hai: bina login ke embed player (30 sec preview) khol do
    if (status !== 'ready') { setEmbed(t); addRecent(t); return; }
    setEmbed(null);
    const idx = Math.max(0, list.findIndex((x) => x.id === t.id));
    queueRef.current = { list, index: idx };
    await startTrack(t);
  // eslint-disable-next-line
  }, [status]);

  const toggle = async () => {
    if (status !== 'ready' || !track) return;
    await playerRef.current?.togglePlay();
  };

  async function next(auto = false) {
    const { list, index } = queueRef.current;
    if (!list.length) return;
    if (auto && modeRef.current.repeat === 'one') return startTrack(list[index]);
    let i;
    if (modeRef.current.shuffle && list.length > 1) { do { i = Math.floor(Math.random() * list.length); } while (i === index); }
    else i = index + 1;
    if (i >= list.length) {
      if (modeRef.current.repeat === 'all' || !auto) i = 0;
      else return;
    }
    queueRef.current.index = i;
    await startTrack(list[i]);
  }
  const prev = async () => {
    const { list, index } = queueRef.current;
    if (!list.length) return;
    if (position > 3000) { await playerRef.current?.seek(0); return; }
    const i = index > 0 ? index - 1 : list.length - 1;
    queueRef.current.index = i;
    await startTrack(list[i]);
  };
  const seek = async (ms) => { await playerRef.current?.seek(ms); setPosition(ms); };
  const setVolume = async (v) => { setVolumeState(v); await playerRef.current?.setVolume(v); };
  const toggleShuffle = () => setShuffle((s) => { modeRef.current.shuffle = !s; return !s; });
  const cycleRepeat = () => setRepeat((r) => { const n = r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'; modeRef.current.repeat = n; return n; });

  return (
    <PlayerContext.Provider
      value={{
        status, notice, track, embed, playing, position, duration, volume, shuffle, repeat,
        connect, disconnect, play, toggle, next: () => next(false), prev, seek, setVolume,
        toggleShuffle, cycleRepeat,
        closeEmbed: () => setEmbed(null),
        dismissNotice: () => setNotice(''),
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}