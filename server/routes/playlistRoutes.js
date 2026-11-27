const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../utils/validate');
const c = require('../controllers/playlistController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

const rules = (required) => [
  required ? body('name').trim().notEmpty().withMessage('Playlist name is required').isLength({ max: 80 }).escape() : body('name').optional().trim().notEmpty().isLength({ max: 80 }).escape(),
  body('description').optional().trim().isLength({ max: 300 }).withMessage('Description can be up to 300 characters').escape(),
  body('visibility').optional().isIn(['public', 'private']).withMessage('Visibility must be public or private'),
];

router.get('/', optionalAuth, c.list);
router.post('/', protect, uploadImage, rules(true), validate, c.create);
router.get('/:id', optionalAuth, c.getOne);
router.put('/:id', protect, uploadImage, rules(false), validate, c.update);
router.delete('/:id', protect, c.remove);
router.post('/:id/songs', protect, c.addSong);
router.delete('/:id/songs/:spotifyId', protect, c.removeSong);
router.post('/:id/follow', protect, c.follow);
router.delete('/:id/follow', protect, c.unfollow);

module.exports = router;
