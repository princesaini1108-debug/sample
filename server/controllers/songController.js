const spotify = require('../services/spotifyService');
const { hydrate, remember } = require('../services/trackService');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ID = /^[A-Za-z0-9]{22}$/;

// GET /api/songs/search?q=&type=track|artist|all
exports.search = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').toString().trim().slice(0, 100);
  if (!q) throw new ApiError(400, 'Type something to search');
  const type = req.query.type || 'all';
  const [tracks, artists] = await Promise.all([
    type === 'artist' ? [] : spotify.searchTracks(q, 10),
    type === 'track' ? [] : spotify.searchArtists(q, 6),
  ]);
  res.json({ success: true, tracks, artists });
});

// GET /api/songs/popular  (public landing preview: top tracks of some real artists)
exports.popular = asyncHandler(async (req, res) => {
  const catalog = await spotify.getCatalogArtists();
  const picks = catalog.filter((a) => ['Arijit Singh', 'Taylor Swift', 'The Weeknd', 'Shreya Ghoshal', 'Ed Sheeran', 'Atif Aslam'].includes(a.name));
  const lists = await Promise.all(picks.map((a) => spotify.getArtistTopTracks(a.id, a.name).catch(() => [])));
  const tracks = lists.flatMap((l) => l.slice(0, 2));
  res.json({ success: true, tracks });
});

// GET /api/songs/liked
exports.liked = asyncHandler(async (req, res) => {
  const ids = [...req.user.likedSongs].reverse();
  res.json({ success: true, tracks: await hydrate(ids) });
});

exports.like = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!ID.test(id)) throw new ApiError(400, 'Invalid Spotify song ID');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { likedSongs: id } });
  await hydrate([id]).catch(() => []); // cache metadata
  res.json({ success: true });
});

exports.unlike = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { likedSongs: req.params.id } });
  res.json({ success: true });
});
