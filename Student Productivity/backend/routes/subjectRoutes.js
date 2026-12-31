const express = require('express');
const { body, param } = require('express-validator');
const {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const idValidation = [param('id').isMongoId().withMessage('Invalid subject ID')];
const hexRegex = /^#([0-9A-Fa-f]{6})$/;

const createSubjectValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Subject name is required')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('code')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Subject code cannot exceed 20 characters'),
  body('instructor')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Instructor name cannot exceed 80 characters'),
  body('color').optional().matches(hexRegex).withMessage('Color must be a valid hex code'),
  body('targetHoursPerWeek')
    .optional()
    .isInt({ min: 1, max: 40 })
    .withMessage('Weekly target must be between 1 and 40 hours'),
  body('credits')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Credits must be between 1 and 10'),
];

const updateSubjectValidation = [
  ...idValidation,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject name cannot be empty')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('code')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Subject code cannot exceed 20 characters'),
  body('instructor')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Instructor name cannot exceed 80 characters'),
  body('color').optional().matches(hexRegex).withMessage('Color must be a valid hex code'),
  body('targetHoursPerWeek')
    .optional()
    .isInt({ min: 1, max: 40 })
    .withMessage('Weekly target must be between 1 and 40 hours'),
  body('credits')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Credits must be between 1 and 10'),
];

router.use(protect);

router
  .route('/')
  .get(getSubjects)
  .post(createSubjectValidation, handleValidationErrors, createSubject);

router
  .route('/:id')
  .put(updateSubjectValidation, handleValidationErrors, updateSubject)
  .delete(idValidation, handleValidationErrors, deleteSubject);

module.exports = router;
