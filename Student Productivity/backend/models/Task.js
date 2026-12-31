const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters'],
      maxlength: [120, 'Task title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    subject: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [80, 'Subject name cannot exceed 80 characters'],
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed'],
        message: 'Status must be pending or completed',
      },
      default: 'pending',
      index: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Deadline date is required'],
      index: true,
    },
    estimatedMinutes: {
      type: Number,
      min: [5, 'Estimated time must be at least 5 minutes'],
      max: [1440, 'Estimated time cannot exceed 24 hours'],
      default: 60,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

taskSchema.virtual('isOverdue').get(function isOverdue() {
  if (this.status === 'completed' || !this.dueDate) return false;
  return new Date(this.dueDate).getTime() < Date.now();
});

taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, subject: 1 });

module.exports = mongoose.model('Task', taskSchema);
