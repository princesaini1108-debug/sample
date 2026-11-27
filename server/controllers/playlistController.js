const Playlist = require('../models/Playlist');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { hydrate } = require('../services/trackService');
const { ROLES } = require('../config/constants');

const isStaff = (u) => u && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(u.role);
const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;

const present = (p, user) => ({
  ...p.toObject(),
  songCount: p.songs.length,
  followerCount: p.followers.length,
  isOwner: !!user && String(p.owner._id || p.owner) === String(user._id),
  isFollowing: !!user && p.followers.some((f) => String(f) === String(user._id)),
});

async function ownedOrStaff(req, { staffAllowed = false } = {}) {
  const p = await Playlist.findById(req.params.id);
  if (!p) throw new ApiError(404, 'Playlist not found');
  const owner = String(p.owner) === String(req.user._id);
  if (!owner && !(staffAllowed && isStaff(req.user))) throw new ApiError(403, 'You can only change your own playlists');
  return p;
}

exports.create = asyncHandler(async (req, res) => {
  const p = await Playlist.create({
    name: req.body.name,
    description: req.body.description || '',
    visibility: req.body.visibility === 'public' ? 'public' : 'private',
    coverImage: req.file ? `/uploads/${req.file.filename}` : '',
    owner: req.user._id,
  });
  res.status(201).json({ success: true, playlist: present(p, req.user) });
});

// GET /api/playlists?scope=mine|followed|public&q=
exports.list = asyncHandler(async (req, res) => {
  const { scope = 'public', q } = req.query;
  let filter;
  if (scope === 'mine' || scope === 'followed') {
    if (!req.user) throw new ApiError(401, 'Please log in to continue');
    filter = scope === 'mine' ? { owner: req.user._id } : { followers: req.user._id, visibility: 'public' };
  } else {
    filter = { visibility: 'public' };
    if (req.query.owner) filter.owner = req.query.owner;
  }
  if (q) filter.name = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const playlists = await Playlist.find(filter).sort({ createdAt: -1 }).limit(50).populate('owner', 'name username profileImage');
  res.json({ success: true, playlists: playlists.map((p) => present(p, req.user)) });
});

exports.getOne = asyncHandler(async (req, res) => {
  const p = await Playlist.findById(req.params.id).populate('owner', 'name username profileImage');
  if (!p) throw new ApiError(404, 'Playlist not found');
  const owner = req.user && String(p.owner._id) === String(req.user._id);
  if (p.visibility === 'private' && !owner && !isStaff(req.user)) throw new ApiError(403, 'This playlist is private');
  res.json({ success: true, playlist: present(p, req.user), tracks: await hydrate(p.songs) });
});

exports.update = asyncHandler(async (req, res) => {
  const p = await ownedOrStaff(req, { staffAllowed: false });
  ['name', 'description'].forEach((k) => req.body[k] !== undefined && (p[k] = req.body[k]));
  if (req.body.visibility) p.visibility = req.body.visibility === 'public' ? 'public' : 'private';
  if (req.file) p.coverImage = `/uploads/${req.file.filename}`;
  await p.save();
  res.json({ success: true, playlist: present(p, req.user) });
});

// Owner OR admin/superadmin (moderation)
exports.remove = asyncHandler(async (req, res) => {
  const p = await ownedOrStaff(req, { staffAllowed: true });
  await p.deleteOne();
  res.json({ success: true });
});

exports.addSong = asyncHandler(async (req, res) => {
  const { spotifyId } = req.body;
  if (!SPOTIFY_ID.test(spotifyId || '')) throw new ApiError(400, 'Invalid Spotify song ID');
  const p = await ownedOrStaff(req);
  if (p.songs.includes(spotifyId)) throw new ApiError(409, 'Song is already in this playlist');
  p.songs.push(spotifyId);
  await p.save();
  await hydrate([spotifyId]).catch(() => []);
  res.json({ success: true, songCount: p.songs.length });
});

exports.removeSong = asyncHandler(async (req, res) => {
  const p = await ownedOrStaff(req);
  p.songs = p.songs.filter((s) => s !== req.params.spotifyId);
  await p.save();
  res.json({ success: true });
});

exports.follow = asyncHandler(async (req, res) => {
  const p = await Playlist.findById(req.params.id);
  if (!p || p.visibility !== 'public') throw new ApiError(404, 'Public playlist not found');
  if (String(p.owner) === String(req.user._id)) throw new ApiError(400, 'This is your own playlist');
  await Playlist.updateOne({ _id: p._id }, { $addToSet: { followers: req.user._id } });
  res.json({ success: true, following: true });
});

exports.unfollow = asyncHandler(async (req, res) => {
  await Playlist.updateOne({ _id: req.params.id }, { $pull: { followers: req.user._id } });
  res.json({ success: true, following: false });
});
