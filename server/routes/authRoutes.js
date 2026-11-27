const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const validate = require('../utils/validate');
const { register, login, logout, me } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes' },
});

const registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Full name must be 2-60 characters').escape(),
  body('username').trim().matches(/^[a-zA-Z0-9_]{3,20}$/).withMessage('Username: 3-20 letters, numbers or underscores'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters')
    .matches(/[a-z]/).withMessage('Password needs a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/\d/).withMessage('Password needs a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password needs a symbol'),
  body('confirmPassword').custom((v, { req }) => v === req.body.password).withMessage('Passwords do not match'),
];

const loginRules = [
  body('identifier').isString().trim().notEmpty().withMessage('Enter your email or username'),
  body('password').isString().notEmpty().withMessage('Enter your password'),
];

router.post('/register', limiter, registerRules, validate, register);
router.post('/login', limiter, loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, me);

module.exports = router;
