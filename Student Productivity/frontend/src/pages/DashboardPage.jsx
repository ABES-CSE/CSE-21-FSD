import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  Plus,
  Sparkles,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { DonutProgress, WeeklyActivityChart } from '../components/Charts';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import TaskModal from '../components/TaskModal';
import SessionModal from '../components/SessionModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { taskService } from '../services/taskService';
import { sessionService } from '../services/sessionService';
import { formatDueDateLabel, formatDuration, getGreeting } from '../utils/dateUtils';
import { getPriorityMeta, getSessionTypeLabel } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshTick, notifyDataChanged, subjects } = useOutletContext();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartMetric, setChartMetric] = useState('completedTasks');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshTick]);

  const handleToggleTask = async (task) => {
    try {
      await taskService.toggleTask(task._id);
      toast.success(
        task.status === 'completed' ? 'Task reopened.' : 'Great job! Task marked complete.'
      );
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleSession = async (session) => {
    try {
      await sessionService.toggleSession(session._id);
      toast.success(
        session.completed ? 'Session reopened.' : 'Study session marked complete!'
      );
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateTask = async (payload) => {
    setSaving(true);
    try {
      await taskService.createTask(payload);
      toast.success('New task created!');
      setTaskModalOpen(false);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSession = async (payload) => {
    setSaving(true);
    try {
      await sessionService.createSession(payload);
      toast.success('Study session scheduled!');
      setSessionModalOpen(false);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your productivity overview..." />;
  }

  const overview = stats?.overview || {};
  const studyTime = stats?.studyTime || {};
  const weeklyTrend = stats?.weeklyTrend || [];
  const upcomingTasks = stats?.upcomingTasks || [];
  const todaySessions = stats?.todaySessions || [];
  const subjectBreakdown = stats?.subjectBreakdown || [];

  const firstName = user?.name?.split(' ')[0] || 'Student';
  const dailyGoalPct = studyTime.dailyGoalMinutes
    ? Math.min(100, Math.round(((studyTime.todayCompletedMinutes || 0) / studyTime.dailyGoalMinutes) * 100))
    : 0;

  return (
    <div className="page-enter">
      <ErrorBanner message={error} onRetry={loadDashboard} />

      <section className="welcome-banner">
        <div>
          <div className="welcome-eyebrow">
            <Sparkles size={14} />
            {user?.course || 'Academic Workspace'} • {user?.semester || 'Active Term'}
          </div>
          <h2 className="welcome-title">
            {getGreeting()}, {firstName}!
          </h2>
          <p className="welcome-desc">
            {overview.dueTodayTasks > 0
              ? `You have ${overview.dueTodayTasks} task${overview.dueTodayTasks > 1 ? 's' : ''} due today and a ${overview.streak || 0}-day productivity streak.`
              : overview.overdueTasks > 0
              ? `Heads up: ${overview.overdueTasks} overdue task${overview.overdueTasks > 1 ? 's need' : ' needs'} your attention.`
              : 'All caught up for today! Plan a study session to stay ahead.'}
          </p>
        </div>

        <div className="welcome-actions">
          <button
            type="button"
            className="btn welcome-btn-light"
            onClick={() => setTaskModalOpen(true)}
          >
            <Plus size={16} />
            Add Task
          </button>
          <button
            type="button"
            className="btn welcome-btn-outline"
            onClick={() => setSessionModalOpen(true)}
          >
            <CalendarPlus size={16} />
            Plan Session
          </button>
        </div>
      </section>

      <section className="stat-grid" aria-label="Task statistics">
        <StatCard
          label="Total Tasks"
          value={overview.totalTasks ?? 0}
          icon={ListTodo}
          iconBg="var(--primary-soft)"
          iconColor="var(--primary)"
          badge={`${overview.totalSubjects ?? 0} subjects`}
          badgeClass="badge-primary"
          foot="Across all active courses"
        />
        <StatCard
          label="Completed"
          value={overview.completedTasks ?? 0}
          icon={CheckCircle2}
          iconBg="var(--success-soft)"
          iconColor="var(--success)"
          badge={`${overview.completionRate ?? 0}% rate`}
          badgeClass="badge-success"
          foot={`${overview.onTimeRate ?? 0}% completed on time`}
        />
        <StatCard
          label="Pending"
          value={overview.pendingTasks ?? 0}
          icon={Clock}
          iconBg="var(--warning-soft)"
          iconColor="var(--warning)"
          badge={`${overview.dueTodayTasks ?? 0} due today`}
          badgeClass="badge-warning"
          foot="Active assignments & goals"
        />
        <StatCard
          label="Overdue"
          value={overview.overdueTasks ?? 0}
          icon={AlertTriangle}
          iconBg="var(--danger-soft)"
          iconColor="var(--danger)"
          badge={overview.overdueTasks > 0 ? 'Action needed' : 'On track'}
          badgeClass={overview.overdueTasks > 0 ? 'badge-danger' : 'badge-success'}
          foot={
            overview.overdueTasks > 0
              ? 'Reschedule or complete soon'
              : 'Zero missed deadlines'
          }
        />
      </section>

      <section className="dashboard-charts-grid">
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h3 className="card-title">Last 7 Days Activity</h3>
              <p className="card-subtitle">Real-time completion and study session trends</p>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${chartMetric === 'completedTasks' ? 'active' : ''}`}
                onClick={() => setChartMetric('completedTasks')}
              >
                Tasks
              </button>
              <button
                type="button"
                className={`segmented-btn ${chartMetric === 'studyMinutes' ? 'active' : ''}`}
                onClick={() => setChartMetric('studyMinutes')}
              >
                Study Time
              </button>
            </div>
          </div>

          <WeeklyActivityChart data={weeklyTrend} metric={chartMetric} />

          <div className="chart-summary-strip">
            <div>
              <div className="chart-summary-label">Study Time (7d)</div>
              <div className="chart-summary-val tabular-nums">
                {formatDuration(studyTime.weeklyCompletedMinutes || 0)}
              </div>
            </div>
            <div>
              <div className="chart-summary-label">Current Streak</div>
              <div className="chart-summary-val tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Flame size={16} color="var(--warning)" />
                {overview.streak || 0} days
              </div>
            </div>
            <div>
              <div className="chart-summary-label">Productivity Score</div>
              <div className="chart-summary-val tabular-nums" style={{ color: 'var(--primary)' }}>
                {overview.productivityScore || 0} / 100
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h3 className="card-title">Task Completion</h3>
                <p className="card-subtitle">Overall semester progress</p>
              </div>
              <Link to="/analytics" className="btn btn-ghost btn-sm">
                Analytics <ArrowRight size={14} />
              </Link>
            </div>

            <div className="donut-layout">
              <DonutProgress
                percentage={overview.completionRate || 0}
                label="Completed"
                color="var(--primary)"
              />
              <div className="donut-legend">
                <div className="donut-stat">
                  <span className="donut-stat-label">
                    <span className="donut-swatch" style={{ background: 'var(--success)' }} />
                    Completed
                  </span>
                  <strong className="tabular-nums">{overview.completedTasks ?? 0}</strong>
                </div>
                <div className="donut-stat">
                  <span className="donut-stat-label">
                    <span className="donut-swatch" style={{ background: 'var(--warning)' }} />
                    Pending
                  </span>
                  <strong className="tabular-nums">
                    {Math.max(0, (overview.pendingTasks ?? 0) - (overview.overdueTasks ?? 0))}
                  </strong>
                </div>
                <div className="donut-stat">
                  <span className="donut-stat-label">
                    <span className="donut-swatch" style={{ background: 'var(--danger)' }} />
                    Overdue
                  </span>
                  <strong className="tabular-nums">{overview.overdueTasks ?? 0}</strong>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '13px 15px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
              <span className="text-sm font-semibold">Today&apos;s Study Goal</span>
              <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--primary)' }}>
                {formatDuration(studyTime.todayCompletedMinutes || 0)} /{' '}
                {formatDuration(studyTime.dailyGoalMinutes || 180)}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${dailyGoalPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-lower-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upcoming Deadlines</h3>
              <p className="card-subtitle">Check off tasks directly as you finish them</p>
            </div>
            <Link to="/tasks" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All tasks completed!"
              description="You have no pending deadlines right now. Enjoy the breather or add a new goal."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setTaskModalOpen(true)}
                >
                  <Plus size={14} /> Add Task
                </button>
              }
            />
          ) : (
            <div className="mini-task-list">
              {upcomingTasks.map((task) => {
                const dueMeta = formatDueDateLabel(task.dueDate);
                const priority = getPriorityMeta(task.priority);
                const isOverdue = task.isOverdue || dueMeta.state === 'overdue';
                return (
                  <div key={task._id} className="mini-task-item">
                    <button
                      type="button"
                      className={`check-btn ${task.status === 'completed' ? 'checked' : ''}`}
                      onClick={() => handleToggleTask(task)}
                      aria-label={`Complete "${task.title}"`}
                    >
                      {task.status === 'completed' && <Check size={13} strokeWidth={3} />}
                    </button>
                    <div className="mini-task-body">
                      <div className="mini-task-title truncate">{task.title}</div>
                      <div className="mini-task-meta">
                        <span>{task.subject}</span>
                        <span>•</span>
                        <span
                          style={{
                            color: isOverdue
                              ? 'var(--danger-text)'
                              : dueMeta.state === 'today'
                              ? 'var(--warning-text)'
                              : 'inherit',
                            fontWeight: isOverdue || dueMeta.state === 'today' ? 600 : 400,
                          }}
                        >
                          {dueMeta.text}
                        </span>
                      </div>
                    </div>
                    <span className={`badge ${priority.badgeClass}`}>
                      {task.priority}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Today&apos;s Study Schedule</h3>
              <p className="card-subtitle">
                {todaySessions.length} session{todaySessions.length === 1 ? '' : 's'} planned
                for today
              </p>
            </div>
            <Link to="/planner" className="btn btn-secondary btn-sm">
              Open Planner
            </Link>
          </div>

          {todaySessions.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title="No sessions today"
              description="Schedule a focused study block to keep your weekly momentum going."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSessionModalOpen(true)}
                >
                  <Plus size={14} /> Schedule Session
                </button>
              }
            />
          ) : (
            <div className="schedule-list">
              {todaySessions.map((session) => (
                <div
                  key={session._id}
                  className="schedule-item"
                  style={{ borderLeftColor: session.color || 'var(--primary)' }}
                >
                  <div className="schedule-time tabular-nums">
                    <div>{session.startTime}</div>
                    <div className="text-xs text-muted" style={{ fontWeight: 500 }}>
                      {session.endTime}
                    </div>
                  </div>
                  <div className="schedule-body">
                    <div className={`schedule-title truncate ${session.completed ? 'done' : ''}`}>
                      {session.title}
                    </div>
                    <div className="schedule-sub">
                      {session.subject} • {getSessionTypeLabel(session.sessionType)} •{' '}
                      {formatDuration(session.durationMinutes)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`check-btn ${session.completed ? 'checked' : ''}`}
                    onClick={() => handleToggleSession(session)}
                    aria-label={`Toggle "${session.title}"`}
                    title={session.completed ? 'Mark incomplete' : 'Mark completed'}
                  >
                    {session.completed && <Check size={13} strokeWidth={3} />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {subjectBreakdown.length > 0 && (
        <section className="card" style={{ marginTop: 18 }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Subject-wise Progress</h3>
              <p className="card-subtitle">Completion rate and study hours across courses</p>
            </div>
            <Link to="/subjects" className="btn btn-ghost btn-sm">
              Manage Subjects <ArrowRight size={14} />
            </Link>
          </div>

          <div className="subject-progress-list">
            {subjectBreakdown.slice(0, 6).map((sub) => (
              <div key={sub.name} className="subject-progress-item">
                <div className="flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-xs" style={{ minWidth: 0 }}>
                    <span className="subject-dot" style={{ background: sub.color }} />
                    <span className="text-sm font-semibold truncate">{sub.name}</span>
                  </div>
                  <span className="text-xs font-bold tabular-nums">{sub.completionRate}%</span>
                </div>
                <div className="progress-track" style={{ height: 6 }}>
                  <div
                    className="progress-fill"
                    style={{ width: `${sub.completionRate}%`, background: sub.color }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    {sub.completedTasks}/{sub.totalTasks} tasks done
                  </span>
                  <span>{formatDuration(sub.studyMinutes)} studied</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <TaskModal
        isOpen={taskModalOpen}
        subjects={subjects}
        loading={saving}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleCreateTask}
      />

      <SessionModal
        isOpen={sessionModalOpen}
        subjects={subjects}
        loading={saving}
        onClose={() => setSessionModalOpen(false)}
        onSubmit={handleCreateSession}
      />
    </div>
  );
}
