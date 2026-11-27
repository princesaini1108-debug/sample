const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 300 },
    coverImage: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    songs: [{ type: String }], // Spotify track IDs (metadata is fetched from Spotify)
    visibility: { type: String, enum: ['public', 'private'], default: 'private' },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

playlistSchema.index({ visibility: 1, createdAt: -1 });

module.exports = mongoose.model('Playlist', playlistSchema);
