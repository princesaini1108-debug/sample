const mongoose = require('mongoose');
const User = require('../models/User');
const UserFollow = require('../models/UserFollow');
const ArtistFollow = require('../models/ArtistFollow');
const Playlist = require('../models/Playlist');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const PUBLIC_FIELDS = 'name username profileImage bio createdAt';

async function loadUser(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'User not found');
  const u = await User.findById(id).select(PUBLIC_FIELDS);
  if (!u) throw new ApiError(404, 'User not found');
  return u;
}

exports.search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!q) return res.json({ success: true, users: [] });
  const users = await User.find({ $or: [{ username: new RegExp(q, 'i') }, { name: new RegExp(q, 'i') }] }).select(PUBLIC_FIELDS).limit(20);
  res.json({ success: true, users });
});

exports.getProfile = asyncHandler(async (req, res) => {
  const u = await loadUser(req.params.id);
  const [followers, following, artists, playlists, isFollowing] = await Promise.all([
    UserFollow.countDocuments({ following: u._id }),
    UserFollow.countDocuments({ follower: u._id }),
    ArtistFollow.find({ user: u._id }).sort({ createdAt: -1 }).limit(12),
    Playlist.find({ owner: u._id, visibility: 'public' }).sort({ createdAt: -1 }),
    req.user ? UserFollow.exists({ follower: req.user._id, following: u._id }) : null,
  ]);
  res.json({
    success: true,
    user: u,
    followersCount: followers,
    followingCount: following,
    favouriteArtists: artists.map((a) => ({ id: a.spotifyArtistId, name: a.artistName })),
    playlists: playlists.map((p) => ({ ...p.toObject(), songCount: p.songs.length })),
    isFollowing: !!isFollowing,
    isSelf: !!req.user && String(req.user._id) === String(u._id),
  });
});

// PUT /api/users/profile  (name, username, bio, image) - never touches role/email/password
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, username, bio } = req.body;
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (username !== undefined && username.toLowerCase() !== req.user.username) {
    if (await User.exists({ username: username.toLowerCase() })) throw new ApiError(409, 'That username is already taken');
    req.user.username = username;
  }
  if (req.file) req.user.profileImage = `/uploads/${req.file.filename}`;
  await req.user.save();
  res.json({ success: true, user: req.user });
});

exports.follow = asyncHandler(async (req, res) => {
  const target = await loadUser(req.params.id);
  if (String(target._id) === String(req.user._id)) throw new ApiError(400, 'You cannot follow yourself');
  await UserFollow.updateOne({ follower: req.user._id, following: target._id }, { $setOnInsert: {} }, { upsert: true });
  res.json({ success: true, following: true });
});

exports.unfollow = asyncHandler(async (req, res) => {
  const target = await loadUser(req.params.id);
  await UserFollow.deleteOne({ follower: req.user._id, following: target._id });
  res.json({ success: true, following: false });
});

exports.followers = asyncHandler(async (req, res) => {
  const u = await loadUser(req.params.id);
  const rows = await UserFollow.find({ following: u._id }).populate('follower', PUBLIC_FIELDS);
  res.json({ success: true, users: rows.map((r) => r.follower).filter(Boolean) });
});

exports.following = asyncHandler(async (req, res) => {
  const u = await loadUser(req.params.id);
  const rows = await UserFollow.find({ follower: u._id }).populate('following', PUBLIC_FIELDS);
  res.json({ success: true, users: rows.map((r) => r.following).filter(Boolean) });
});
