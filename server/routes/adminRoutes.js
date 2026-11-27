const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../config/constants');

router.use(protect, authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN));

router.get('/stats', c.stats);
router.get('/users', c.listUsers);
router.get('/playlists', c.listPlaylists);
router.put('/users/:id/role', authorize(ROLES.SUPER_ADMIN), c.setRole); // only super admin assigns roles
router.delete('/users/:id', c.deleteUser);

module.exports = router;
