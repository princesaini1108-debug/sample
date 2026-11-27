const router = require('express').Router();
const c = require('../controllers/moodController');

router.get('/', c.list);
router.get('/:moodId/songs', c.songs);

module.exports = router;
