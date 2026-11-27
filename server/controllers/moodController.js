const { MOODS } = require('../config/constants');
const spotify = require('../services/spotifyService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = (req, res) => res.json({ success: true, moods: MOODS.map(({ queries, ...m }) => m) });

exports.songs = asyncHandler(async (req, res) => {
  const mood = MOODS.find((m) => m.id === req.params.moodId);
  if (!mood) throw new ApiError(404, 'Mood not found');
  const results = await Promise.all(mood.queries.map((q) => spotify.searchTracks(q, 10).catch(() => [])));
  const seen = new Set();
  const tracks = results.flat().filter((t) => !seen.has(t.id) && seen.add(t.id));
  const { queries, ...info } = mood;
  res.json({ success: true, mood: info, tracks });
});
