const Song = require('../models/Song');
const spotify = require('./spotifyService');

// Turn a list of Spotify IDs into full track objects (cache -> Spotify), keeping order
exports.hydrate = async (ids) => {
  if (!ids.length) return [];
  const cached = await Song.find({ spotifyId: { $in: ids } }).lean();
  const map = new Map(cached.map((s) => [s.spotifyId, { id: s.spotifyId, uri: s.uri, name: s.name, artists: s.artists, album: s.album, durationMs: s.durationMs, explicit: s.explicit }]));
  const missing = ids.filter((id) => !map.has(id));
  if (missing.length) {
    try {
      const fresh = await spotify.getTracks(missing);
      await exports.remember(fresh);
      fresh.forEach((t) => map.set(t.id, t));
    } catch (e) {
      if (!map.size) throw e;
    }
  }
  return ids.map((id) => map.get(id)).filter(Boolean);
};

// Save metadata only (never audio)
exports.remember = async (tracks) => {
  const ops = tracks.filter(Boolean).map((t) => ({
    updateOne: {
      filter: { spotifyId: t.id },
      update: { $set: { spotifyId: t.id, uri: t.uri, name: t.name, artists: t.artists, album: t.album, durationMs: t.durationMs, explicit: t.explicit } },
      upsert: true,
    },
  }));
  if (ops.length) await Song.bulkWrite(ops);
};
