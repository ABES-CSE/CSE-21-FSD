const express = require('express');
const { body } = require('express-validator');
const {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('course')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Course name cannot exceed 100 characters'),
  body('semester')
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Semester cannot exceed 40 characters'),
  body('dailyGoalMinutes')
    .optional()
    .isInt({ min: 30, max: 720 })
    .withMessage('Daily goal must be between 30 and 720 minutes'),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('course')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Course name cannot exceed 100 characters'),
  body('semester')
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Semester cannot exceed 40 characters'),
  body('dailyGoalMinutes')
    .optional()
    .isInt({ min: 30, max: 720 })
    .withMessage('Daily goal must be between 30 and 720 minutes'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

router.post('/register', registerValidation, handleValidationErrors, registerUser);
router.post('/login', loginValidation, handleValidationErrors, loginUser);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfileValidation, handleValidationErrors, updateProfile);
router.put(
  '/change-password',
  protect,
  changePasswordValidation,
  handleValidationErrors,
  changePassword
);

module.exports = router;
