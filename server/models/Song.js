const mongoose = require('mongoose');

// Cache of Spotify track METADATA only (no audio is ever stored)
const songSchema = new mongoose.Schema(
  {
    spotifyId: { type: String, required: true, unique: true },
    uri: String,
    name: String,
    artists: [{ id: String, name: String }],
    album: { id: String, name: String, image: String, releaseDate: String },
    durationMs: Number,
    explicit: Boolean,
  },
  { versionKey: false, timestamps: true }
);

module.exports = mongoose.model('Song', songSchema);
