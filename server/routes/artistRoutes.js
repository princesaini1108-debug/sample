const router = require('express').Router();
const c = require('../controllers/artistController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', c.list);
// fixed paths must come BEFORE "/:spotifyArtistId"
router.get('/following/me', protect, c.myFollowed);
router.get('/recommendations/me', protect, c.recommendations);
router.get('/albums/:albumId/tracks', c.albumTracks);

router.get('/:spotifyArtistId', optionalAuth, c.getOne);
router.get('/:spotifyArtistId/songs', c.songs);
router.get('/:spotifyArtistId/albums', c.albums);
router.get('/:spotifyArtistId/playlists', c.playlists);
router.post('/:spotifyArtistId/follow', protect, c.follow);
router.delete('/:spotifyArtistId/follow', protect, c.unfollow);

module.exports = router;
