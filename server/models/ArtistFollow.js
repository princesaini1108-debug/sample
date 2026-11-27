const mongoose = require('mongoose');

const artistFollowSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    spotifyArtistId: { type: String, required: true },
    artistName: { type: String, required: true },
  },
  { versionKey: false, timestamps: true }
);

artistFollowSchema.index({ user: 1, spotifyArtistId: 1 }, { unique: true });
artistFollowSchema.index({ spotifyArtistId: 1 });

module.exports = mongoose.model('ArtistFollow', artistFollowSchema);
