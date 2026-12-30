const express = require('express');
const { body, param } = require('express-validator');
const {
  getSessions,
  getSessionById,
  createSession,
  updateSession,
  toggleSessionStatus,
  deleteSession,
} = require('../controllers/studySessionController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const idValidation = [param('id').isMongoId().withMessage('Invalid study session ID')];

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const hexRegex = /^#([0-9A-Fa-f]{6})$/;

const createSessionValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Session title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be between 2 and 120 characters'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject name is required')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('date')
    .notEmpty()
    .withMessage('Session date is required')
    .matches(dateRegex)
    .withMessage('Date must use YYYY-MM-DD format'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(timeRegex)
    .withMessage('Start time must use HH:mm format'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .matches(timeRegex)
    .withMessage('End time must use HH:mm format'),
  body('sessionType')
    .optional()
    .isIn(['deep-work', 'revision', 'lecture-prep', 'practice', 'group-study'])
    .withMessage('Invalid session type'),
  body('color')
    .optional()
    .matches(hexRegex)
    .withMessage('Color must be a valid hex code'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
];

const updateSessionValidation = [
  ...idValidation,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be between 2 and 120 characters'),
  body('subject')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject name cannot be empty')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('date')
    .optional()
    .matches(dateRegex)
    .withMessage('Date must use YYYY-MM-DD format'),
  body('startTime')
    .optional()
    .matches(timeRegex)
    .withMessage('Start time must use HH:mm format'),
  body('endTime')
    .optional()
    .matches(timeRegex)
    .withMessage('End time must use HH:mm format'),
  body('sessionType')
    .optional()
    .isIn(['deep-work', 'revision', 'lecture-prep', 'practice', 'group-study'])
    .withMessage('Invalid session type'),
  body('color')
    .optional()
    .matches(hexRegex)
    .withMessage('Color must be a valid hex code'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  body('completed').optional().isBoolean().withMessage('Completed must be a boolean'),
];

router.use(protect);

router
  .route('/')
  .get(getSessions)
  .post(createSessionValidation, handleValidationErrors, createSession);

router
  .route('/:id')
  .get(idValidation, handleValidationErrors, getSessionById)
  .put(updateSessionValidation, handleValidationErrors, updateSession)
  .delete(idValidation, handleValidationErrors, deleteSession);

router.patch('/:id/toggle', idValidation, handleValidationErrors, toggleSessionStatus);

module.exports = router;
