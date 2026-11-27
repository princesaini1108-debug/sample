const { ARTISTS } = require('../config/constants');
const ApiError = require('../utils/ApiError');

const API = 'https://api.spotify.com/v1';
const MARKET = () => process.env.SPOTIFY_MARKET || 'IN';

let token = { value: null, expires: 0 };
const cache = new Map(); // simple in-memory GET cache
const TTL = 10 * 60 * 1000;

async function getAppToken() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) throw new ApiError(503, 'Spotify is not configured on the server (missing client ID/secret)');
  if (token.value && Date.now() < token.expires) return token.value;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new ApiError(503, 'Could not authenticate with Spotify. Check your client ID and secret');
  const data = await res.json();
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

async function spotifyGet(path, params = {}) {
  const url = new URL(API + path);
  Object.entries(params).forEach(([k, v]) => v !== undefined && url.searchParams.set(k, v));
  const key = url.toString();
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;

  const res = await fetch(key, { headers: { Authorization: `Bearer ${await getAppToken()}` } });
  if (res.status === 429) throw new ApiError(429, 'Spotify is rate limiting requests. Try again in a moment');
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json())?.error?.message || ''; } catch { /* ignore */ }
    console.error(`Spotify ${res.status} on ${path}: ${detail}`);
    throw new ApiError(res.status === 404 ? 404 : 502, `Spotify request failed (${res.status}) ${detail}`.trim());
  }
  const data = await res.json();
  cache.set(key, { data, expires: Date.now() + TTL });
  return data;
}

// ---------- normalizers ----------
const img = (images) => (images && images.length ? images[0].url : '');

const track = (t) =>
  t && t.id
    ? {
        id: t.id,
        uri: t.uri,
        name: t.name,
        artists: (t.artists || []).map((a) => ({ id: a.id, name: a.name })),
        album: {
          id: t.album?.id,
          name: t.album?.name,
          image: img(t.album?.images),
          releaseDate: t.album?.release_date,
        },
        durationMs: t.duration_ms,
        explicit: !!t.explicit,
      }
    : null;

const artist = (a, group) => ({
  id: a.id,
  name: a.name,
  image: img(a.images),
  genres: a.genres || [],
  followers: a.followers?.total ?? null,
  popularity: a.popularity ?? 0,
  group,
});

const album = (a) => ({
  id: a.id,
  name: a.name,
  image: img(a.images),
  releaseDate: a.release_date,
  type: a.album_group || a.album_type,
  totalTracks: a.total_tracks,
  artists: (a.artists || []).map((x) => x.name).join(', '),
});

// ---------- public API ----------
exports.searchTracks = async (q, limit = 10, offset = 0) => {
  const data = await spotifyGet('/search', { q, type: 'track', limit: Math.min(limit, 10), offset, market: MARKET() });
  return (data.tracks?.items || []).map(track).filter(Boolean);
};

exports.searchArtists = async (q, limit = 10) => {
  const data = await spotifyGet('/search', { q, type: 'artist', limit: Math.min(limit, 10) });
  return (data.artists?.items || []).map((a) => artist(a));
};

exports.searchPlaylists = async (q, limit = 6) => {
  const data = await spotifyGet('/search', { q, type: 'playlist', limit: Math.min(limit, 10), market: MARKET() });
  return (data.playlists?.items || []).filter(Boolean).map((p) => ({
    id: p.id,
    name: p.name,
    description: (p.description || '').replace(/<[^>]*>/g, ''),
    image: img(p.images),
    owner: p.owner?.display_name,
    url: p.external_urls?.spotify,
  }));
};

exports.getArtist = async (id, group) => artist(await spotifyGet(`/artists/${id}`), group);

exports.getTracks = async (ids) => {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    try {
      const data = await spotifyGet('/tracks', { ids: chunk.join(','), market: MARKET() });
      out.push(...data.tracks.map(track).filter(Boolean));
    } catch (e) {
      // Fallback: fetch one by one if the batch endpoint is unavailable
      for (const id of chunk) {
        try { out.push(track(await spotifyGet(`/tracks/${id}`, { market: MARKET() }))); } catch { /* skip unavailable */ }
      }
    }
  }
  return out.filter(Boolean);
};

exports.getArtistTopTracks = async (id, name) => {
  try {
    const data = await spotifyGet(`/artists/${id}/top-tracks`, { market: MARKET() });
    const tracks = data.tracks.map(track).filter(Boolean);
    if (tracks.length) return tracks;
  } catch { /* fall through to search */ }
  // Fallback: search tracks by this artist and keep only tracks that list the artist
  const found = await exports.searchTracks(`artist:"${name}"`, 10);
  return found.filter((t) => t.artists.some((a) => a.id === id));
};

// FIX: Spotify limits list size for development-mode apps, so max 10
exports.getArtistAlbums = async (id, groups = 'album', limit = 10) => {
  const data = await spotifyGet(`/artists/${id}/albums`, {
    include_groups: groups,
    market: MARKET(),
    limit: Math.min(limit, 10),
  });
  return (data.items || []).map(album);
};

exports.getAlbumTracks = async (albumId) => {
  const data = await spotifyGet(`/albums/${albumId}`, { market: MARKET() });
  const cover = img(data.images);
  return data.tracks.items.map((t) =>
    track({ ...t, album: { id: data.id, name: data.name, images: [{ url: cover }], release_date: data.release_date } })
  );
};

// ---------- real artist catalog (seed list resolved to Spotify IDs) ----------
let resolved = null;
let resolvedAt = 0;

const same = (a, b) => a.toLowerCase().replace(/[^a-z0-9]/g, '') === b.toLowerCase().replace(/[^a-z0-9]/g, '');

async function resolveOne(seed) {
  if (seed.id) {
    try {
      const a = await exports.getArtist(seed.id, seed.group);
      if (same(a.name, seed.name)) return a; // ID verified against the real name
    } catch { /* fall back to search */ }
  }
  const results = await exports.searchArtists(seed.name, 5);
  const best = results.find((r) => same(r.name, seed.name)) || results[0];
  return best ? { ...best, group: seed.group } : null;
}

exports.getCatalogArtists = async () => {
  if (resolved && Date.now() - resolvedAt < 12 * 3600 * 1000) return resolved;
  const list = await Promise.all(ARTISTS.map((s) => resolveOne(s).catch(() => null)));
  const ok = list.filter(Boolean);
  if (ok.length) { resolved = ok; resolvedAt = Date.now(); }
  return ok;
};

exports.findCatalogArtist = async (id) => (await exports.getCatalogArtists()).find((a) => a.id === id);

exports.getBiography = async (name) => {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name.replace(/ /g, '_'))}`);
    if (!res.ok) return '';
    const data = await res.json();
    return data.type === 'standard' ? data.extract || '' : '';
  } catch {
    return '';
  }
};