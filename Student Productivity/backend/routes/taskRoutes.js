const express = require('express');
const { body, param } = require('express-validator');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const idValidation = [param('id').isMongoId().withMessage('Invalid task ID')];

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject name is required')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .notEmpty()
    .withMessage('Deadline date is required')
    .isISO8601()
    .withMessage('Please provide a valid deadline date'),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 1440 })
    .withMessage('Estimated time must be between 5 and 1440 minutes'),
];

const updateTaskValidation = [
  ...idValidation,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),
  body('subject')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject name cannot be empty')
    .isLength({ max: 80 })
    .withMessage('Subject name cannot exceed 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(['pending', 'completed'])
    .withMessage('Status must be pending or completed'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid deadline date'),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 1440 })
    .withMessage('Estimated time must be between 5 and 1440 minutes'),
];

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(createTaskValidation, handleValidationErrors, createTask);

router
  .route('/:id')
  .get(idValidation, handleValidationErrors, getTaskById)
  .put(updateTaskValidation, handleValidationErrors, updateTask)
  .delete(idValidation, handleValidationErrors, deleteTask);

router.patch('/:id/toggle', idValidation, handleValidationErrors, toggleTaskStatus);

module.exports = router;
