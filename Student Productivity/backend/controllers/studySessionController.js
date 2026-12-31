const StudySession = require('../models/StudySession');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getSessions = async (req, res, next) => {
  try {
    const { date, startDate, endDate, subject, completed } = req.query;
    const filter = { user: req.user._id };

    if (date) {
      filter.date = date;
    } else if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    } else if (startDate) {
      filter.date = { $gte: startDate };
    } else if (endDate) {
      filter.date = { $lte: endDate };
    }

    if (subject && subject !== 'all') {
      filter.subject = new RegExp(`^${escapeRegex(subject.trim())}$`, 'i');
    }

    if (completed === 'true') filter.completed = true;
    if (completed === 'false') filter.completed = false;

    const sessions = await StudySession.find(filter).sort({ date: 1, startTime: 1 });
    const subjects = await StudySession.distinct('subject', { user: req.user._id });

    const totalMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const completedMinutes = sessions
      .filter((s) => s.completed)
      .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
        subjects: subjects.sort((a, b) => a.localeCompare(b)),
        summary: {
          totalMinutes,
          completedMinutes,
          completedCount: sessions.filter((s) => s.completed).length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getSessionById = async (req, res, next) => {
  try {
    const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Study session not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

const createSession = async (req, res, next) => {
  try {
    const { title, subject, date, startTime, endTime, sessionType, color, notes, completed } =
      req.body;

    const session = await StudySession.create({
      user: req.user._id,
      title: title.trim(),
      subject: subject.trim(),
      date,
      startTime,
      endTime,
      sessionType: sessionType || 'deep-work',
      color: color || '#4F46E5',
      notes: notes ? notes.trim() : '',
      completed: Boolean(completed),
    });

    res.status(201).json({
      success: true,
      message: 'Study session scheduled.',
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

const updateSession = async (req, res, next) => {
  try {
    const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Study session not found.',
      });
    }

    const { title, subject, date, startTime, endTime, sessionType, color, notes, completed } =
      req.body;

    if (title !== undefined) session.title = title.trim();
    if (subject !== undefined) session.subject = subject.trim();
    if (date !== undefined) session.date = date;
    if (startTime !== undefined) session.startTime = startTime;
    if (endTime !== undefined) session.endTime = endTime;
    if (sessionType !== undefined) session.sessionType = sessionType;
    if (color !== undefined) session.color = color;
    if (notes !== undefined) session.notes = notes.trim();
    if (completed !== undefined) session.completed = Boolean(completed);

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Study session updated.',
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

const toggleSessionStatus = async (req, res, next) => {
  try {
    const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Study session not found.',
      });
    }

    session.completed = !session.completed;
    await session.save();

    res.status(200).json({
      success: true,
      message: session.completed ? 'Study session completed!' : 'Study session reopened.',
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

const deleteSession = async (req, res, next) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Study session not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Study session removed.',
      data: { id: session._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSessions,
  getSessionById,
  createSession,
  updateSession,
  toggleSessionStatus,
  deleteSession,
};
