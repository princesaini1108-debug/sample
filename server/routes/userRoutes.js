const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../utils/validate');
const c = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', c.search);
router.put(
  '/profile',
  protect,
  uploadImage,
  [
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters').escape(),
    body('username').optional().trim().matches(/^[a-zA-Z0-9_]{3,20}$/).withMessage('Username: 3-20 letters, numbers or underscores'),
    body('bio').optional().trim().isLength({ max: 200 }).withMessage('Bio can be up to 200 characters').escape(),
  ],
  validate,
  c.updateProfile
);
router.get('/:id', optionalAuth, c.getProfile);
router.post('/:id/follow', protect, c.follow);
router.delete('/:id/follow', protect, c.unfollow);
router.get('/:id/followers', c.followers);
router.get('/:id/following', c.following);

module.exports = router;
