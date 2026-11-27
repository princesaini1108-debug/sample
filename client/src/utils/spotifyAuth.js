// Spotify Authorization Code flow with PKCE (no client secret in the browser)
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || `${window.location.origin}/callback`;
const SCOPES = ['streaming', 'user-read-email', 'user-read-private', 'user-read-playback-state', 'user-modify-playback-state'].join(' ');
const KEY = 'beatbox_spotify';

export const spotifyConfigured = () => !!CLIENT_ID;

const rand = (n) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => chars[x % chars.length]).join('');
};
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function startSpotifyLogin() {
  const verifier = rand(64);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const state = rand(16);
  sessionStorage.setItem('pkce_verifier', verifier);
  sessionStorage.setItem('pkce_state', state);
  sessionStorage.setItem('pkce_return', window.location.pathname + window.location.search);
  const url = new URL('https://accounts.spotify.com/authorize');
  url.search = new URLSearchParams({
    response_type: 'code', client_id: CLIENT_ID, scope: SCOPES, redirect_uri: REDIRECT,
    code_challenge_method: 'S256', code_challenge: challenge, state,
  });
  window.location.href = url.toString();
}

async function tokenRequest(params) {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...params }),
  });
  if (!res.ok) throw new Error('Spotify sign-in failed');
  const d = await res.json();
  const prev = loadTokens();
  const tokens = {
    access: d.access_token,
    refresh: d.refresh_token || prev?.refresh,
    expires: Date.now() + (d.expires_in - 60) * 1000,
  };
  localStorage.setItem(KEY, JSON.stringify(tokens));
  return tokens;
}

export async function finishSpotifyLogin(code, state) {
  if (state !== sessionStorage.getItem('pkce_state')) throw new Error('Spotify sign-in could not be verified. Try again');
  await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT, code_verifier: sessionStorage.getItem('pkce_verifier') });
  const back = sessionStorage.getItem('pkce_return') || '/home';
  ['pkce_verifier', 'pkce_state', 'pkce_return'].forEach((k) => sessionStorage.removeItem(k));
  return back;
}

export const loadTokens = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
export const disconnectSpotify = () => localStorage.removeItem(KEY);

export async function getAccessToken() {
  const t = loadTokens();
  if (!t) return null;
  if (Date.now() < t.expires) return t.access;
  if (!t.refresh) return null;
  try {
    return (await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh })).access;
  } catch {
    disconnectSpotify();
    return null;
  }
}
