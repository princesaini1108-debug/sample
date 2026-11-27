const spotify = require('../services/spotifyService');
const ArtistFollow = require('../models/ArtistFollow');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Real artists only: BeatBox catalog first, otherwise any real Spotify artist ID (validated format)
async function requireArtist(id) {
  if (!/^[A-Za-z0-9]{22}$/.test(id)) throw new ApiError(400, 'Invalid Spotify artist ID');
  const a = await spotify.findCatalogArtist(id);
  if (a) return a;
  try {
    return await spotify.getArtist(id);
  } catch {
    throw new ApiError(404, 'Artist not found on Spotify');
  }
}

// GET /api/artists?group=hindi|english
exports.list = asyncHandler(async (req, res) => {
  let artists = await spotify.getCatalogArtists();
  if (req.query.group) artists = artists.filter((a) => a.group === req.query.group);
  res.json({ success: true, artists });
});

// GET /api/artists/:id
exports.getOne = asyncHandler(async (req, res) => {
  const a = await requireArtist(req.params.spotifyArtistId);
  const [biography, followersInApp, mine, catalog] = await Promise.all([
    spotify.getBiography(a.name),
    ArtistFollow.countDocuments({ spotifyArtistId: a.id }),
    req.user ? ArtistFollow.exists({ user: req.user._id, spotifyArtistId: a.id }) : null,
    spotify.getCatalogArtists(),
  ]);
  // Related artists: same-language catalog artists (Spotify's related-artists endpoint is retired)
  const related = catalog.filter((x) => x.group === a.group && x.id !== a.id).slice(0, 8);
  res.json({ success: true, artist: a, biography, followersInApp, isFollowing: !!mine, related });
});

exports.songs = asyncHandler(async (req, res) => {
  const a = await requireArtist(req.params.spotifyArtistId);
  res.json({ success: true, tracks: await spotify.getArtistTopTracks(a.id, a.name) });
});

// GET /api/artists/:id/albums?type=album|single
exports.albums = asyncHandler(async (req, res) => {
  const a = await requireArtist(req.params.spotifyArtistId);
  const group = req.query.type === 'single' ? 'single' : 'album';
  res.json({ success: true, albums: await spotify.getArtistAlbums(a.id, group) });
});

// GET /api/artists/:id/playlists  -> real Spotify playlists, or a BeatBox curated one
exports.playlists = asyncHandler(async (req, res) => {
  const a = await requireArtist(req.params.spotifyArtistId);
  let spotifyPlaylists = [];
  try { spotifyPlaylists = await spotify.searchPlaylists(`${a.name}`, 6); } catch { /* optional */ }
  const top = await spotify.getArtistTopTracks(a.id, a.name).catch(() => []);
  res.json({
    success: true,
    spotifyPlaylists,
    curated: { name: `BeatBox Essentials: ${a.name}`, tracks: top },
  });
});

// Album tracks (for album pages / play album)
exports.albumTracks = asyncHandler(async (req, res) => {
  if (!/^[A-Za-z0-9]{22}$/.test(req.params.albumId)) throw new ApiError(400, 'Invalid album ID');
  res.json({ success: true, tracks: await spotify.getAlbumTracks(req.params.albumId) });
});

exports.follow = asyncHandler(async (req, res) => {
  const a = await requireArtist(req.params.spotifyArtistId);
  await ArtistFollow.updateOne(
    { user: req.user._id, spotifyArtistId: a.id },
    { $setOnInsert: { artistName: a.name } },
    { upsert: true } // unique index + upsert => no duplicate follows
  );
  res.json({ success: true, following: true });
});

exports.unfollow = asyncHandler(async (req, res) => {
  await ArtistFollow.deleteOne({ user: req.user._id, spotifyArtistId: req.params.spotifyArtistId });
  res.json({ success: true, following: false });
});

// GET /api/artists/following/me
exports.myFollowed = asyncHandler(async (req, res) => {
  const follows = await ArtistFollow.find({ user: req.user._id }).sort({ createdAt: -1 });
  const catalog = await spotify.getCatalogArtists();
  const artists = follows.map((f) => catalog.find((a) => a.id === f.spotifyArtistId) || { id: f.spotifyArtistId, name: f.artistName, image: '' });
  res.json({ success: true, artists });
});

// GET /api/artists/recommendations/me  -> songs from artists you follow
exports.recommendations = asyncHandler(async (req, res) => {
  const follows = await ArtistFollow.find({ user: req.user._id }).limit(6);
  const lists = await Promise.all(follows.map((f) => spotify.getArtistTopTracks(f.spotifyArtistId, f.artistName).catch(() => [])));
  res.json({ success: true, tracks: lists.flatMap((l) => l.slice(0, 3)) });
});
