import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Flame, Target } from 'lucide-react';
import StatCard from '../components/StatCard';
import { DonutProgress, WeeklyActivityChart } from '../components/Charts';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { dashboardService } from '../services/dashboardService';
import { formatDuration } from '../utils/dateUtils';

export default function AnalyticsPage() {
  const { refreshTick } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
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
    loadAnalytics();
  }, [loadAnalytics, refreshTick]);

  if (loading) {
    return <LoadingSpinner label="Computing productivity analytics..." />;
  }

  const overview = stats?.overview || {};
  const studyTime = stats?.studyTime || {};
  const weeklyTrend = stats?.weeklyTrend || [];
  const priorities = stats?.priorityBreakdown || { high: 0, medium: 0, low: 0 };
  const subjectBreakdown = stats?.subjectBreakdown || [];

  const totalPriorityCount = priorities.high + priorities.medium + priorities.low;
  const maxSubjectMinutes = Math.max(
    60,
    ...subjectBreakdown.map((s) => s.scheduledMinutes || 0)
  );
  const weeklyGoalPct = studyTime.weeklyGoalMinutes
    ? Math.min(
        100,
        Math.round(((studyTime.weeklyCompletedMinutes || 0) / studyTime.weeklyGoalMinutes) * 100)
      )
    : 0;

  const scoreLabel =
    overview.productivityScore >= 80
      ? 'Outstanding momentum!'
      : overview.productivityScore >= 55
      ? 'Solid consistency'
      : 'Room to build focus';

  return (
    <div className="page-enter">
      <ErrorBanner message={error} onRetry={loadAnalytics} />

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="score-hero">
          <DonutProgress
            percentage={overview.productivityScore || 0}
            size={148}
            strokeWidth={15}
            color="var(--primary)"
            label="Score"
          />
          <div className="score-details">
            <span className="badge badge-primary" style={{ width: 'fit-content' }}>
              <Award size={13} />
              Productivity Index
            </span>
            <h2 style={{ fontSize: '1.5rem' }}>{scoreLabel}</h2>
            <p className="text-secondary text-sm">
              Your score blends task completion rate ({overview.completionRate || 0}%), weekly
              study goal progress ({weeklyGoalPct}%), and overdue penalty management.
            </p>
            <div style={{ marginTop: 4 }}>
              <div className="flex items-center justify-between text-xs" style={{ marginBottom: 6 }}>
                <span className="font-semibold text-muted">Weekly Study Goal</span>
                <span className="font-bold tabular-nums" style={{ color: 'var(--primary)' }}>
                  {formatDuration(studyTime.weeklyCompletedMinutes || 0)} /{' '}
                  {formatDuration(studyTime.weeklyGoalMinutes || 1260)}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${weeklyGoalPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="stat-grid">
        <StatCard
          label="Completion Rate"
          value={`${overview.completionRate || 0}%`}
          icon={CheckCircle2}
          iconBg="var(--success-soft)"
          iconColor="var(--success)"
          foot={`${overview.completedTasks || 0} of ${overview.totalTasks || 0} tasks done`}
        />
        <StatCard
          label="On-Time Delivery"
          value={`${overview.onTimeRate || 0}%`}
          icon={Target}
          iconBg="var(--primary-soft)"
          iconColor="var(--primary)"
          foot="Finished before deadline"
        />
        <StatCard
          label="Current Streak"
          value={`${overview.streak || 0}d`}
          icon={Flame}
          iconBg="var(--warning-soft)"
          iconColor="var(--warning)"
          foot="Consecutive active days"
        />
        <StatCard
          label="All-Time Studied"
          value={formatDuration(studyTime.allTimeCompletedMinutes || 0)}
          icon={Clock}
          iconBg="var(--info-soft)"
          iconColor="var(--info)"
          foot={`${formatDuration(studyTime.allTimeScheduledMinutes || 0)} total scheduled`}
        />
      </section>

      <div className="analytics-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Tasks Completed (Last 7 Days)</h3>
              <p className="card-subtitle">Daily task execution count</p>
            </div>
          </div>
          <WeeklyActivityChart data={weeklyTrend} metric="completedTasks" />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Study Minutes (Last 7 Days)</h3>
              <p className="card-subtitle">Completed focus sessions per day</p>
            </div>
          </div>
          <WeeklyActivityChart data={weeklyTrend} metric="studyMinutes" />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Priority Distribution</h3>
              <p className="card-subtitle">Breakdown of tasks by urgency level</p>
            </div>
          </div>

          <div className="bar-row-list">
            {[
              { key: 'high', label: 'High Priority', color: 'var(--danger)' },
              { key: 'medium', label: 'Medium Priority', color: 'var(--warning)' },
              { key: 'low', label: 'Low Priority', color: 'var(--info)' },
            ].map((item) => {
              const count = priorities[item.key] || 0;
              const pct = totalPriorityCount ? Math.round((count / totalPriorityCount) * 100) : 0;
              return (
                <div key={item.key} className="bar-row">
                  <div className="bar-row-head">
                    <span className="font-semibold text-secondary">{item.label}</span>
                    <span className="tabular-nums font-bold">
                      {count} <span className="text-muted text-xs">({pct}%)</span>
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 10 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Time Allocation by Subject</h3>
              <p className="card-subtitle">Scheduled study time across your courses</p>
            </div>
          </div>

          {subjectBreakdown.length === 0 ? (
            <p className="text-sm text-muted">
              Schedule study sessions to visualize subject-wise time allocation.
            </p>
          ) : (
            <div className="bar-row-list">
              {subjectBreakdown.slice(0, 6).map((sub) => {
                const pct = maxSubjectMinutes
                  ? Math.round(((sub.scheduledMinutes || 0) / maxSubjectMinutes) * 100)
                  : 0;
                return (
                  <div key={sub.name} className="bar-row">
                    <div className="bar-row-head">
                      <span className="flex items-center gap-xs font-semibold truncate">
                        <span className="subject-dot" style={{ background: sub.color }} />
                        {sub.name}
                      </span>
                      <span className="tabular-nums text-xs font-bold text-secondary">
                        {formatDuration(sub.scheduledMinutes)}
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: 10 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, background: sub.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
