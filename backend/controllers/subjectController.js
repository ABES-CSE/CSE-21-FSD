const Subject = require('../models/Subject');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');

const getSubjects = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [subjects, tasks, sessions] = await Promise.all([
      Subject.find({ user: userId }).sort({ name: 1 }),
      Task.find({ user: userId }).select('subject status dueDate'),
      StudySession.find({ user: userId }).select('subject durationMinutes completed'),
    ]);

    const now = Date.now();
    const taskStatsMap = new Map();
    for (const task of tasks) {
      const key = task.subject.toLowerCase();
      if (!taskStatsMap.has(key)) {
        taskStatsMap.set(key, { total: 0, completed: 0, pending: 0, overdue: 0 });
      }
      const stat = taskStatsMap.get(key);
      stat.total += 1;
      if (task.status === 'completed') {
        stat.completed += 1;
      } else {
        stat.pending += 1;
        if (task.dueDate && new Date(task.dueDate).getTime() < now) {
          stat.overdue += 1;
        }
      }
    }

    const sessionStatsMap = new Map();
    for (const session of sessions) {
      const key = session.subject.toLowerCase();
      if (!sessionStatsMap.has(key)) {
        sessionStatsMap.set(key, { count: 0, totalMinutes: 0, completedMinutes: 0 });
      }
      const stat = sessionStatsMap.get(key);
      stat.count += 1;
      stat.totalMinutes += session.durationMinutes || 0;
      if (session.completed) {
        stat.completedMinutes += session.durationMinutes || 0;
      }
    }

    const enriched = subjects.map((subject) => {
      const key = subject.name.toLowerCase();
      const tStats = taskStatsMap.get(key) || { total: 0, completed: 0, pending: 0, overdue: 0 };
      const sStats = sessionStatsMap.get(key) || {
        count: 0,
        totalMinutes: 0,
        completedMinutes: 0,
      };
      return {
        ...subject.toJSON(),
        taskStats: tStats,
        sessionStats: sStats,
        completionRate: tStats.total ? Math.round((tStats.completed / tStats.total) * 100) : 0,
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: { subjects: enriched },
    });
  } catch (error) {
    next(error);
  }
};

const createSubject = async (req, res, next) => {
  try {
    const { name, code, instructor, color, targetHoursPerWeek, credits } = req.body;

    const subject = await Subject.create({
      user: req.user._id,
      name: name.trim(),
      code: code ? code.trim().toUpperCase() : '',
      instructor: instructor ? instructor.trim() : '',
      color: color || '#4F46E5',
      targetHoursPerWeek: targetHoursPerWeek ? Number(targetHoursPerWeek) : 4,
      credits: credits ? Number(credits) : 3,
    });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully.',
      data: { subject },
    });
  } catch (error) {
    next(error);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const { name, code, instructor, color, targetHoursPerWeek, credits } = req.body;
    const oldName = subject.name;

    if (name !== undefined) subject.name = name.trim();
    if (code !== undefined) subject.code = code.trim().toUpperCase();
    if (instructor !== undefined) subject.instructor = instructor.trim();
    if (color !== undefined) subject.color = color;
    if (targetHoursPerWeek !== undefined) subject.targetHoursPerWeek = Number(targetHoursPerWeek);
    if (credits !== undefined) subject.credits = Number(credits);

    await subject.save();

    if (name && oldName !== subject.name) {
      await Promise.all([
        Task.updateMany({ user: req.user._id, subject: oldName }, { subject: subject.name }),
        StudySession.updateMany(
          { user: req.user._id, subject: oldName },
          { subject: subject.name }
        ),
      ]);
    }

    if (color) {
      await StudySession.updateMany({ user: req.user._id, subject: subject.name }, { color });
    }

    res.status(200).json({
      success: true,
      message: 'Subject updated successfully.',
      data: { subject },
    });
  } catch (error) {
    next(error);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subject deleted successfully.',
      data: { id: subject._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
};
