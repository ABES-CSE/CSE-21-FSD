const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      minlength: [1, 'Subject name cannot be empty'],
      maxlength: [80, 'Subject name cannot exceed 80 characters'],
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Subject code cannot exceed 20 characters'],
      default: '',
    },
    instructor: {
      type: String,
      trim: true,
      maxlength: [80, 'Instructor name cannot exceed 80 characters'],
      default: '',
    },
    color: {
      type: String,
      trim: true,
      match: [/^#([0-9A-Fa-f]{6})$/, 'Color must be a valid hex code'],
      default: '#4F46E5',
    },
    targetHoursPerWeek: {
      type: Number,
      min: [1, 'Weekly target must be at least 1 hour'],
      max: [40, 'Weekly target cannot exceed 40 hours'],
      default: 4,
    },
    credits: {
      type: Number,
      min: [1, 'Credits must be at least 1'],
      max: [10, 'Credits cannot exceed 10'],
      default: 3,
    },
  },
  {
    timestamps: true,
  }
);

subjectSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Subject', subjectSchema);
