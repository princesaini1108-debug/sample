const router = require('express').Router();
const c = require('../controllers/songController');
const { protect } = require('../middleware/authMiddleware');

router.get('/search', c.search);
router.get('/popular', c.popular);
router.get('/liked', protect, c.liked);
router.post('/:id/like', protect, c.like);
router.delete('/:id/like', protect, c.unlike);

module.exports = router;
