const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const { connectDB } = require('../config/db');

dotenv.config();

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (base, days, hours = 18, minutes = 0) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d;
};

const seed = async () => {
  await connectDB();

  const demoEmail = 'demo@studyflow.edu';
  let user = await User.findOne({ email: demoEmail });

  if (user) {
    await Promise.all([
      Subject.deleteMany({ user: user._id }),
      Task.deleteMany({ user: user._id }),
      StudySession.deleteMany({ user: user._id }),
    ]);
    console.log('[SEED] Cleared existing demo user data.');
  } else {
    user = await User.create({
      name: 'Aarav Sharma',
      email: demoEmail,
      password: 'Password@123',
      course: 'B.Tech Computer Science',
      semester: 'Semester 6',
      dailyGoalMinutes: 180,
      avatarColor: '#4F46E5',
    });
    console.log(`[SEED] Created demo account: ${demoEmail} / Password@123`);
  }

  const subjectsData = [
    {
      user: user._id,
      name: 'Data Structures & Algorithms',
      code: 'CS601',
      instructor: 'Dr. Meera Nair',
      color: '#4F46E5',
      targetHoursPerWeek: 6,
      credits: 4,
    },
    {
      user: user._id,
      name: 'Database Management Systems',
      code: 'CS602',
      instructor: 'Prof. Rajesh Verma',
      color: '#0EA5E9',
      targetHoursPerWeek: 5,
      credits: 4,
    },
    {
      user: user._id,
      name: 'Operating Systems',
      code: 'CS603',
      instructor: 'Dr. Sunita Rao',
      color: '#10B981',
      targetHoursPerWeek: 4,
      credits: 3,
    },
    {
      user: user._id,
      name: 'Computer Networks',
      code: 'CS604',
      instructor: 'Prof. Vikram Patel',
      color: '#F59E0B',
      targetHoursPerWeek: 4,
      credits: 3,
    },
    {
      user: user._id,
      name: 'Full Stack Development',
      code: 'CS605',
      instructor: 'Dr. Ananya Gupta',
      color: '#8B5CF6',
      targetHoursPerWeek: 6,
      credits: 4,
    },
  ];

  await Subject.insertMany(subjectsData);

  const now = new Date();
  const tasksData = [
    {
      user: user._id,
      title: 'Implement Dijkstra shortest path visualizer',
      description: 'Write JavaScript implementation with adjacency list and trace edge cases.',
      subject: 'Data Structures & Algorithms',
      priority: 'high',
      status: 'pending',
      dueDate: addDays(now, 1, 23, 59),
      estimatedMinutes: 120,
    },
    {
      user: user._id,
      title: 'Normalize library schema to BCNF',
      description: 'Show functional dependencies and lossless decomposition steps.',
      subject: 'Database Management Systems',
      priority: 'high',
      status: 'pending',
      dueDate: addDays(now, 0, 21, 0),
      estimatedMinutes: 90,
    },
    {
      user: user._id,
      title: 'Submit REST API authentication lab report',
      description: 'Document JWT flow, bcrypt hashing, and protected route middleware tests.',
      subject: 'Full Stack Development',
      priority: 'high',
      status: 'pending',
      dueDate: addDays(now, -1, 17, 0),
      estimatedMinutes: 75,
    },
    {
      user: user._id,
      title: 'Solve CPU scheduling numerical set',
      description: 'Compare FCFS, SJF, Round Robin, and Priority scheduling waiting times.',
      subject: 'Operating Systems',
      priority: 'medium',
      status: 'pending',
      dueDate: addDays(now, 2, 18, 0),
      estimatedMinutes: 60,
    },
    {
      user: user._id,
      title: 'Review TCP three-way handshake notes',
      description: 'Summarize SYN, SYN-ACK, ACK states and flow control diagrams.',
      subject: 'Computer Networks',
      priority: 'low',
      status: 'pending',
      dueDate: addDays(now, 4, 20, 0),
      estimatedMinutes: 45,
    },
    {
      user: user._id,
      title: 'Build responsive study dashboard layout',
      description: 'Finalize sidebar drawer, dark mode tokens, and mobile card grid.',
      subject: 'Full Stack Development',
      priority: 'medium',
      status: 'pending',
      dueDate: addDays(now, 3, 22, 0),
      estimatedMinutes: 110,
    },
    {
      user: user._id,
      title: 'Complete binary tree traversal assignment',
      description: 'Iterative preorder, inorder, and postorder implementations.',
      subject: 'Data Structures & Algorithms',
      priority: 'high',
      status: 'completed',
      dueDate: addDays(now, -2, 18, 0),
      completedAt: addDays(now, -2, 16, 30),
      estimatedMinutes: 90,
    },
    {
      user: user._id,
      title: 'Practice MongoDB aggregation pipelines',
      description: 'Run $match, $group, $lookup, and $project queries on sample dataset.',
      subject: 'Database Management Systems',
      priority: 'medium',
      status: 'completed',
      dueDate: addDays(now, -1, 20, 0),
      completedAt: addDays(now, -1, 18, 45),
      estimatedMinutes: 80,
    },
    {
      user: user._id,
      title: 'Read deadlock prevention chapter',
      description: 'Focus on Banker’s algorithm safety sequence example.',
      subject: 'Operating Systems',
      priority: 'medium',
      status: 'completed',
      dueDate: addDays(now, -3, 19, 0),
      completedAt: addDays(now, -3, 17, 15),
      estimatedMinutes: 60,
    },
    {
      user: user._id,
      title: 'Subnetting practice quiz (CIDR /24-/30)',
      description: 'Calculate network ID, broadcast address, and usable hosts.',
      subject: 'Computer Networks',
      priority: 'low',
      status: 'completed',
      dueDate: addDays(now, 0, 12, 0),
      completedAt: addDays(now, 0, 10, 15),
      estimatedMinutes: 45,
    },
    {
      user: user._id,
      title: 'Prepare dynamic programming flash cards',
      description: 'Memoization vs tabulation patterns for knapsack and LCS.',
      subject: 'Data Structures & Algorithms',
      priority: 'medium',
      status: 'completed',
      dueDate: addDays(now, -4, 21, 0),
      completedAt: addDays(now, -4, 19, 30),
      estimatedMinutes: 50,
    },
    {
      user: user._id,
      title: 'Write unit outline for OSI model viva',
      description: 'List protocols, PDUs, and devices for each of the 7 layers.',
      subject: 'Computer Networks',
      priority: 'medium',
      status: 'pending',
      dueDate: addDays(now, 5, 17, 0),
      estimatedMinutes: 40,
    },
  ];

  await Task.insertMany(tasksData);

  const sessionsData = [
    {
      user: user._id,
      title: 'Graph Algorithms Deep Dive',
      subject: 'Data Structures & Algorithms',
      date: formatDateKey(addDays(now, -4)),
      startTime: '17:00',
      endTime: '19:00',
      sessionType: 'deep-work',
      color: '#4F46E5',
      notes: 'Worked through BFS, DFS, and topological sort problems.',
      completed: true,
    },
    {
      user: user._id,
      title: 'SQL Joins & Indexing Revision',
      subject: 'Database Management Systems',
      date: formatDateKey(addDays(now, -3)),
      startTime: '18:00',
      endTime: '19:30',
      sessionType: 'revision',
      color: '#0EA5E9',
      notes: 'Reviewed B-Tree indexing trade-offs.',
      completed: true,
    },
    {
      user: user._id,
      title: 'Process Synchronization Lecture Prep',
      subject: 'Operating Systems',
      date: formatDateKey(addDays(now, -2)),
      startTime: '16:30',
      endTime: '18:00',
      sessionType: 'lecture-prep',
      color: '#10B981',
      notes: 'Mutex locks, semaphores, and producer-consumer problem.',
      completed: true,
    },
    {
      user: user._id,
      title: 'MERN Auth & API Testing',
      subject: 'Full Stack Development',
      date: formatDateKey(addDays(now, -1)),
      startTime: '19:00',
      endTime: '21:00',
      sessionType: 'practice',
      color: '#8B5CF6',
      notes: 'Tested JWT expiry and error middleware responses.',
      completed: true,
    },
    {
      user: user._id,
      title: 'Morning DSA Problem Solving',
      subject: 'Data Structures & Algorithms',
      date: formatDateKey(now),
      startTime: '08:30',
      endTime: '10:00',
      sessionType: 'practice',
      color: '#4F46E5',
      notes: 'Solve 3 medium graph problems on priority queues.',
      completed: true,
    },
    {
      user: user._id,
      title: 'DBMS Normalization Worksheet',
      subject: 'Database Management Systems',
      date: formatDateKey(now),
      startTime: '14:00',
      endTime: '15:30',
      sessionType: 'deep-work',
      color: '#0EA5E9',
      notes: 'Complete exercises 4–8 before tonight’s submission.',
      completed: false,
    },
    {
      user: user._id,
      title: 'Full Stack Project Demo Prep',
      subject: 'Full Stack Development',
      date: formatDateKey(now),
      startTime: '19:00',
      endTime: '20:30',
      sessionType: 'group-study',
      color: '#8B5CF6',
      notes: 'Walk through CRUD workflows and deployment URLs.',
      completed: false,
    },
    {
      user: user._id,
      title: 'OS Scheduling Numericals',
      subject: 'Operating Systems',
      date: formatDateKey(addDays(now, 1)),
      startTime: '10:00',
      endTime: '11:30',
      sessionType: 'practice',
      color: '#10B981',
      notes: 'Gantt charts and turnaround time comparison.',
      completed: false,
    },
    {
      user: user._id,
      title: 'Routing Protocols Overview',
      subject: 'Computer Networks',
      date: formatDateKey(addDays(now, 2)),
      startTime: '16:00',
      endTime: '17:30',
      sessionType: 'revision',
      color: '#F59E0B',
      notes: 'Distance vector vs link state routing.',
      completed: false,
    },
    {
      user: user._id,
      title: 'Mock Practical Code Review',
      subject: 'Full Stack Development',
      date: formatDateKey(addDays(now, 3)),
      startTime: '18:00',
      endTime: '20:00',
      sessionType: 'deep-work',
      color: '#8B5CF6',
      notes: 'Verify responsive layout, empty states, and API error banners.',
      completed: false,
    },
  ];

  await StudySession.insertMany(sessionsData);

  console.log(
    `[SEED] Done! Inserted ${subjectsData.length} subjects, ${tasksData.length} tasks, and ${sessionsData.length} study sessions.`
  );
  await mongoose.connection.close();
};

seed().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
