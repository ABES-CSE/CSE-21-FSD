const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const Subject = require('../models/Subject');

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SUBJECT_PALETTE = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F97316',
];

const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const todayKey = formatDateKey(now);

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const [tasks, sessions, subjects] = await Promise.all([
      Task.find({ user: userId }).sort({ dueDate: 1 }),
      StudySession.find({ user: userId }).sort({ date: 1, startTime: 1 }),
      Subject.find({ user: userId }),
    ]);

    const subjectColorMap = new Map();
    subjects.forEach((s) => subjectColorMap.set(s.name.toLowerCase(), s.color));

    let completedTasks = 0;
    let pendingTasks = 0;
    let overdueTasks = 0;
    let dueTodayTasks = 0;
    let onTimeCompleted = 0;

    const priorityBreakdown = { high: 0, medium: 0, low: 0 };
    const pendingPriorityBreakdown = { high: 0, medium: 0, low: 0 };

    tasks.forEach((task) => {
      priorityBreakdown[task.priority] = (priorityBreakdown[task.priority] || 0) + 1;

      if (task.status === 'completed') {
        completedTasks += 1;
        if (!task.completedAt || new Date(task.completedAt) <= new Date(task.dueDate)) {
          onTimeCompleted += 1;
        }
      } else {
        pendingTasks += 1;
        pendingPriorityBreakdown[task.priority] =
          (pendingPriorityBreakdown[task.priority] || 0) + 1;
        const due = new Date(task.dueDate);
        if (due.getTime() < now.getTime()) {
          overdueTasks += 1;
        }
        if (due >= startOfToday && due <= endOfToday) {
          dueTodayTasks += 1;
        }
      }
    });

    const totalTasks = tasks.length;
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const onTimeRate = completedTasks ? Math.round((onTimeCompleted / completedTasks) * 100) : 0;

    // Build last 7 days activity (tasks completed + study minutes)
    const last7Days = [];
    const dayKeysSet = new Set();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = formatDateKey(d);
      dayKeysSet.add(key);
      last7Days.push({
        date: key,
        label: DAY_LABELS[d.getDay()],
        completedTasks: 0,
        studyMinutes: 0,
        scheduledMinutes: 0,
      });
    }
    const dayBucketMap = new Map(last7Days.map((entry) => [entry.date, entry]));

    tasks.forEach((task) => {
      if (task.status === 'completed' && task.completedAt) {
        const key = formatDateKey(new Date(task.completedAt));
        if (dayBucketMap.has(key)) {
          dayBucketMap.get(key).completedTasks += 1;
        }
      }
    });

    let totalStudyMinutesAllTime = 0;
    let completedStudyMinutesAllTime = 0;
    let weeklyStudyMinutes = 0;
    let todayStudyMinutes = 0;
    let todayCompletedMinutes = 0;

    const activityDays = new Set();

    sessions.forEach((session) => {
      const dur = session.durationMinutes || 0;
      totalStudyMinutesAllTime += dur;
      if (session.completed) {
        completedStudyMinutesAllTime += dur;
        activityDays.add(session.date);
      }

      if (dayKeysSet.has(session.date)) {
        const bucket = dayBucketMap.get(session.date);
        bucket.scheduledMinutes += dur;
        if (session.completed) {
          bucket.studyMinutes += dur;
          weeklyStudyMinutes += dur;
        }
      }

      if (session.date === todayKey) {
        todayStudyMinutes += dur;
        if (session.completed) {
          todayCompletedMinutes += dur;
        }
      }
    });

    tasks.forEach((task) => {
      if (task.status === 'completed' && task.completedAt) {
        activityDays.add(formatDateKey(new Date(task.completedAt)));
      }
    });

    // Calculate current streak (consecutive days up to today or yesterday)
    let streak = 0;
    const cursor = new Date(now);
    if (!activityDays.has(formatDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activityDays.has(formatDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Subject breakdown across both tasks and study sessions
    const subjectMap = new Map();
    const ensureSubject = (name) => {
      const key = name.toLowerCase();
      if (!subjectMap.has(key)) {
        const fallbackColor = SUBJECT_PALETTE[subjectMap.size % SUBJECT_PALETTE.length];
        subjectMap.set(key, {
          name,
          color: subjectColorMap.get(key) || fallbackColor,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0,
          overdueTasks: 0,
          studyMinutes: 0,
          scheduledMinutes: 0,
        });
      }
      return subjectMap.get(key);
    };

    subjects.forEach((s) => ensureSubject(s.name));

    tasks.forEach((task) => {
      const entry = ensureSubject(task.subject);
      entry.totalTasks += 1;
      if (task.status === 'completed') {
        entry.completedTasks += 1;
      } else {
        entry.pendingTasks += 1;
        if (new Date(task.dueDate).getTime() < now.getTime()) {
          entry.overdueTasks += 1;
        }
      }
    });

    sessions.forEach((session) => {
      const entry = ensureSubject(session.subject);
      entry.scheduledMinutes += session.durationMinutes || 0;
      if (session.completed) {
        entry.studyMinutes += session.durationMinutes || 0;
      }
    });

    const subjectBreakdown = Array.from(subjectMap.values())
      .map((item) => ({
        ...item,
        completionRate: item.totalTasks
          ? Math.round((item.completedTasks / item.totalTasks) * 100)
          : 0,
      }))
      .sort((a, b) => b.totalTasks + b.scheduledMinutes / 60 - (a.totalTasks + a.scheduledMinutes / 60));

    // Upcoming tasks (pending, sorted by due date, limit 6)
    const upcomingTasks = tasks.filter((t) => t.status === 'pending').slice(0, 6);

    // Today's study sessions
    const todaySessions = sessions.filter((s) => s.date === todayKey);

    // Simple productivity score (0-100)
    const goalDaily = req.user.dailyGoalMinutes || 180;
    const weeklyGoal = goalDaily * 7;
    const studyScore = Math.min(100, Math.round((weeklyStudyMinutes / weeklyGoal) * 100));
    const overduePenalty = totalTasks ? Math.min(25, Math.round((overdueTasks / totalTasks) * 40)) : 0;
    const productivityScore = Math.max(
      0,
      Math.min(100, Math.round(completionRate * 0.55 + studyScore * 0.45 - overduePenalty))
    );

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalTasks,
          completedTasks,
          pendingTasks,
          overdueTasks,
          dueTodayTasks,
          completionRate,
          onTimeRate,
          streak,
          productivityScore,
          totalSubjects: subjectBreakdown.length,
        },
        studyTime: {
          todayScheduledMinutes: todayStudyMinutes,
          todayCompletedMinutes,
          weeklyCompletedMinutes: weeklyStudyMinutes,
          allTimeScheduledMinutes: totalStudyMinutesAllTime,
          allTimeCompletedMinutes: completedStudyMinutesAllTime,
          dailyGoalMinutes: goalDaily,
          weeklyGoalMinutes: weeklyGoal,
        },
        weeklyTrend: last7Days,
        priorityBreakdown,
        pendingPriorityBreakdown,
        subjectBreakdown,
        upcomingTasks,
        todaySessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
