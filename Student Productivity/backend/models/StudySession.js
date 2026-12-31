const mongoose = require('mongoose');

const parseTimeToMinutes = (timeStr) => {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const studySessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      minlength: [2, 'Session title must be at least 2 characters'],
      maxlength: [120, 'Session title cannot exceed 120 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [80, 'Subject name cannot exceed 80 characters'],
    },
    date: {
      type: String,
      required: [true, 'Session date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Start time must use HH:mm format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'End time must use HH:mm format'],
    },
    durationMinutes: {
      type: Number,
      min: [10, 'Session duration must be at least 10 minutes'],
      max: [720, 'Session duration cannot exceed 12 hours'],
      default: 60,
    },
    sessionType: {
      type: String,
      enum: {
        values: ['deep-work', 'revision', 'lecture-prep', 'practice', 'group-study'],
        message: 'Invalid session type',
      },
      default: 'deep-work',
    },
    color: {
      type: String,
      trim: true,
      match: [/^#([0-9A-Fa-f]{6})$/, 'Color must be a valid hex code'],
      default: '#4F46E5',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

studySessionSchema.pre('validate', function computeDuration(next) {
  const start = parseTimeToMinutes(this.startTime);
  const end = parseTimeToMinutes(this.endTime);

  if (start === null || end === null) {
    return next();
  }

  if (end <= start) {
    this.invalidate('endTime', 'End time must be after start time');
    return next();
  }

  this.durationMinutes = end - start;
  next();
});

studySessionSchema.index({ user: 1, date: 1, startTime: 1 });
studySessionSchema.index({ user: 1, subject: 1 });

module.exports = mongoose.model('StudySession', studySessionSchema);
