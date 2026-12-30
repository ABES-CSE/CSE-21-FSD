const Task = require('../models/Task');

const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getTasks = async (req, res, next) => {
  try {
    const {
      search = '',
      status = 'all',
      priority = 'all',
      subject = 'all',
      sortBy = 'dueDate',
      sortOrder = 'asc',
    } = req.query;

    const filter = { user: req.user._id };
    const now = new Date();

    if (status === 'pending') {
      filter.status = 'pending';
    } else if (status === 'completed') {
      filter.status = 'completed';
    } else if (status === 'overdue') {
      filter.status = 'pending';
      filter.dueDate = { $lt: now };
    } else if (status === 'today') {
      const startOfDay = new Date(now);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      filter.dueDate = { $gte: startOfDay, $lte: endOfDay };
    }

    if (['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    if (subject && subject !== 'all') {
      filter.subject = new RegExp(`^${escapeRegex(subject.trim())}$`, 'i');
    }

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { subject: rx }];
    }

    let sortSpec = { dueDate: sortOrder === 'desc' ? -1 : 1 };
    if (sortBy === 'createdAt') {
      sortSpec = { createdAt: sortOrder === 'asc' ? 1 : -1 };
    } else if (sortBy === 'title') {
      sortSpec = { title: sortOrder === 'desc' ? -1 : 1 };
    } else if (sortBy === 'dueDate') {
      sortSpec = { dueDate: sortOrder === 'desc' ? -1 : 1 };
    }

    let tasks = await Task.find(filter).sort(sortSpec);

    if (sortBy === 'priority') {
      const direction = sortOrder === 'asc' ? 1 : -1;
      tasks = tasks.sort((a, b) => {
        const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (diff !== 0) return diff * direction;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    }

    const subjects = await Task.distinct('subject', { user: req.user._id });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: {
        tasks,
        subjects: subjects.sort((a, b) => a.localeCompare(b)),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, subject, priority, dueDate, estimatedMinutes } = req.body;

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      subject: subject.trim(),
      priority: priority || 'medium',
      status: 'pending',
      dueDate: new Date(dueDate),
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : 60,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    const { title, description, subject, priority, status, dueDate, estimatedMinutes } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (subject !== undefined) task.subject = subject.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);
    if (estimatedMinutes !== undefined) task.estimatedMinutes = Number(estimatedMinutes);

    if (status !== undefined && status !== task.status) {
      task.status = status;
      task.completedAt = status === 'completed' ? new Date() : null;
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

const toggleTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    task.status = nextStatus;
    task.completedAt = nextStatus === 'completed' ? new Date() : null;
    await task.save();

    res.status(200).json({
      success: true,
      message: nextStatus === 'completed' ? 'Task marked as completed.' : 'Task reopened.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      data: { id: task._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
};
