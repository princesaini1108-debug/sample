const mongoose = require('mongoose');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const UserFollow = require('../models/UserFollow');
const ArtistFollow = require('../models/ArtistFollow');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES } = require('../config/constants');

const rank = { [ROLES.USER]: 1, [ROLES.ADMIN]: 2, [ROLES.SUPER_ADMIN]: 3 };

exports.listUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = q ? { $or: [{ username: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }, { name: new RegExp(q, 'i') }] } : {};
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, users });
});

// PUT /api/admin/users/:id/role  -> SUPER ADMIN ONLY (route-level check) 
exports.setRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!Object.values(ROLES).includes(role)) throw new ApiError(400, 'Invalid role');
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'User not found');
  if (String(req.params.id) === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (role === ROLES.SUPER_ADMIN || user.role === ROLES.SUPER_ADMIN) throw new ApiError(403, 'Super admin roles cannot be changed here');
  user.role = role;
  await user.save();
  res.json({ success: true, user });
});

// DELETE /api/admin/users/:id  -> admin may delete normal users only; super admin may delete users and admins
exports.deleteUser = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'User not found');
  if (String(req.params.id) === String(req.user._id)) throw new ApiError(400, 'You cannot delete your own account here');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (rank[user.role] >= rank[req.user.role]) throw new ApiError(403, 'You cannot delete a user with an equal or higher role');
  await Promise.all([
    Playlist.deleteMany({ owner: user._id }),
    UserFollow.deleteMany({ $or: [{ follower: user._id }, { following: user._id }] }),
    ArtistFollow.deleteMany({ user: user._id }),
    user.deleteOne(),
  ]);
  res.json({ success: true });
});

// Moderation: list public playlists (delete uses DELETE /api/playlists/:id)
exports.listPlaylists = asyncHandler(async (req, res) => {
  const playlists = await Playlist.find({ visibility: 'public' }).sort({ createdAt: -1 }).limit(100).populate('owner', 'username name');
  res.json({ success: true, playlists: playlists.map((p) => ({ ...p.toObject(), songCount: p.songs.length })) });
});

exports.stats = asyncHandler(async (req, res) => {
  const [users, admins, playlists, publicPlaylists, artistFollows, userFollows, topArtists] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: { $in: [ROLES.ADMIN, ROLES.SUPER_ADMIN] } }),
    Playlist.countDocuments(),
    Playlist.countDocuments({ visibility: 'public' }),
    ArtistFollow.countDocuments(),
    UserFollow.countDocuments(),
    ArtistFollow.aggregate([{ $group: { _id: '$spotifyArtistId', name: { $first: '$artistName' }, followers: { $sum: 1 } } }, { $sort: { followers: -1 } }, { $limit: 5 }]),
  ]);
  res.json({ success: true, stats: { users, admins, playlists, publicPlaylists, artistFollows, userFollows, topArtists } });
});
