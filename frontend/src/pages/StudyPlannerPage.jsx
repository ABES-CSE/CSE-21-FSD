import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalendarDays,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import SessionModal from '../components/SessionModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { sessionService } from '../services/sessionService';
import {
  addDaysToKey,
  formatDateKey,
  formatDisplayDate,
  formatDuration,
  getWeekDates,
} from '../utils/dateUtils';
import { getSessionTypeLabel } from '../utils/constants';

export default function StudyPlannerPage() {
  const toast = useToast();
  const { refreshTick, notifyDataChanged, subjects } = useOutletContext();

  const todayKey = formatDateKey(new Date());
  const [view, setView] = useState('weekly'); // 'daily' | 'weekly'
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [subjectFilter, setSubjectFilter] = useState('all');

  const [sessions, setSessions] = useState([]);
  const [sessionSubjects, setSessionSubjects] = useState([]);
  const [summary, setSummary] = useState({ totalMinutes: 0, completedMinutes: 0, completedCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [modalDefaultDate, setModalDefaultDate] = useState(todayKey);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const weekDays = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const fetchSessions = useCallback(async () => {
    setError('');
    try {
      const params = {};
      if (view === 'daily') {
        params.date = selectedDate;
      } else {
        params.startDate = weekDays[0].key;
        params.endDate = weekDays[6].key;
      }
      if (subjectFilter !== 'all') {
        params.subject = subjectFilter;
      }

      const data = await sessionService.getSessions(params);
      setSessions(data.sessions || []);
      setSessionSubjects(data.subjects || []);
      setSummary(data.summary || { totalMinutes: 0, completedMinutes: 0, completedCount: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [view, selectedDate, weekDays, subjectFilter]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions, refreshTick]);

  const handleNavigate = (direction) => {
    const step = view === 'daily' ? direction : direction * 7;
    setSelectedDate((prev) => addDaysToKey(prev, step));
  };

  const openCreateModal = (dateKey = selectedDate) => {
    setEditingSession(null);
    setModalDefaultDate(dateKey);
    setModalOpen(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    setModalDefaultDate(session.date);
    setModalOpen(true);
  };

  const handleSaveSession = async (payload) => {
    setSaving(true);
    try {
      if (editingSession) {
        await sessionService.updateSession(editingSession._id, payload);
        toast.success('Study session updated.');
      } else {
        await sessionService.createSession(payload);
        toast.success('Study session scheduled!');
      }
      setModalOpen(false);
      setEditingSession(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSession = async (session) => {
    try {
      await sessionService.toggleSession(session._id);
      toast.success(
        session.completed ? 'Session reopened.' : 'Awesome focus! Session completed.'
      );
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await sessionService.deleteSession(deleteTarget._id);
      toast.success('Study session deleted.');
      setDeleteTarget(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const sessionsByDay = useMemo(() => {
    const map = new Map();
    sessions.forEach((session) => {
      if (!map.has(session.date)) map.set(session.date, []);
      map.get(session.date).push(session);
    });
    return map;
  }, [sessions]);

  const allSubjectNames = Array.from(
    new Set([...subjects.map((s) => s.name), ...sessionSubjects])
  ).sort((a, b) => a.localeCompare(b));

  const rangeLabel =
    view === 'daily'
      ? formatDisplayDate(selectedDate, { weekday: 'long', month: 'short', day: 'numeric' })
      : `${weekDays[0].monthShort} ${weekDays[0].dayNum} – ${weekDays[6].monthShort} ${weekDays[6].dayNum}`;

  const progressPct = summary.totalMinutes
    ? Math.round((summary.completedMinutes / summary.totalMinutes) * 100)
    : 0;

  return (
    <div className="page-enter">
      <div className="planner-controls">
        <div className="flex items-center gap-sm" style={{ flexWrap: 'wrap' }}>
          <div className="segmented" role="tablist" aria-label="Schedule view">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'daily'}
              className={`segmented-btn ${view === 'daily' ? 'active' : ''}`}
              onClick={() => setView('daily')}
            >
              <CalendarDays size={15} />
              Daily
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'weekly'}
              className={`segmented-btn ${view === 'weekly' ? 'active' : ''}`}
              onClick={() => setView('weekly')}
            >
              <CalendarRange size={15} />
              Weekly
            </button>
          </div>

          <div className="date-nav">
            <button
              type="button"
              className="btn-icon"
              onClick={() => handleNavigate(-1)}
              aria-label="Previous period"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="date-nav-label">{rangeLabel}</span>
            <button
              type="button"
              className="btn-icon"
              onClick={() => handleNavigate(1)}
              aria-label="Next period"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {selectedDate !== todayKey && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedDate(todayKey)}
            >
              Today
            </button>
          )}
        </div>

        <button type="button" className="btn btn-primary" onClick={() => openCreateModal()}>
          <Plus size={16} />
          Add Study Session
        </button>
      </div>

      <div className="planner-summary-row">
        <div className="planner-summary-pill">
          <div>
            <div className="text-xs font-semibold text-muted">Planned Sessions</div>
            <div className="font-bold tabular-nums" style={{ fontSize: '1.25rem', marginTop: 2 }}>
              {sessions.length}
            </div>
          </div>
          <span className="badge badge-primary">
            {summary.completedCount} done
          </span>
        </div>

        <div className="planner-summary-pill">
          <div>
            <div className="text-xs font-semibold text-muted">Scheduled Study Time</div>
            <div className="font-bold tabular-nums" style={{ fontSize: '1.25rem', marginTop: 2 }}>
              {formatDuration(summary.totalMinutes)}
            </div>
          </div>
          <Clock size={18} color="var(--info)" />
        </div>

        <div className="planner-summary-pill" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 7 }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Completion Progress</span>
            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--success-text)' }}>
              {formatDuration(summary.completedMinutes)} ({progressPct}%)
            </span>
          </div>
          <div className="progress-track" style={{ height: 7 }}>
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%`, background: 'var(--success)' }}
            />
          </div>
        </div>
      </div>

      {allSubjectNames.length > 0 && (
        <div className="subject-chips-bar" aria-label="Filter sessions by subject">
          <button
            type="button"
            className={`subject-chip ${subjectFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSubjectFilter('all')}
          >
            All Subjects
          </button>
          {allSubjectNames.map((name) => {
            const matched = subjects.find((s) => s.name === name);
            return (
              <button
                key={name}
                type="button"
                className={`subject-chip ${subjectFilter === name ? 'active' : ''}`}
                onClick={() => setSubjectFilter(name)}
              >
                <span
                  className="subject-dot"
                  style={{ background: matched?.color || 'var(--primary)', width: 8, height: 8 }}
                />
                {name}
              </button>
            );
          })}
        </div>
      )}

      <ErrorBanner message={error} onRetry={fetchSessions} />

      {loading ? (
        <LoadingSpinner label="Loading your study schedule..." />
      ) : view === 'daily' ? (
        sessions.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={CalendarDays}
              title={`No sessions planned for ${formatDisplayDate(selectedDate)}`}
              description="Block focused time slots to build steady study habits across your subjects."
              action={
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => openCreateModal(selectedDate)}
                >
                  <Plus size={15} /> Schedule Session
                </button>
              }
            />
          </div>
        ) : (
          <div className="daily-timeline">
            {sessions.map((session) => (
              <article
                key={session._id}
                className={`session-card ${session.completed ? 'completed' : ''}`}
                style={{ borderLeftColor: session.color || 'var(--primary)' }}
              >
                <div className="session-time-col tabular-nums">
                  <div className="session-time-start">{session.startTime}</div>
                  <div className="session-time-end">to {session.endTime}</div>
                  <span className="session-duration-tag">
                    {formatDuration(session.durationMinutes)}
                  </span>
                </div>

                <div className="session-main">
                  <div className="session-title-row">
                    <h3 className={`session-title ${session.completed ? 'done' : ''}`}>
                      {session.title}
                    </h3>
                    <div className="session-actions">
                      <button
                        type="button"
                        className={`check-btn ${session.completed ? 'checked' : ''}`}
                        onClick={() => handleToggleSession(session)}
                        title={session.completed ? 'Mark incomplete' : 'Mark completed'}
                        aria-label={`Toggle "${session.title}"`}
                      >
                        {session.completed && <Check size={14} strokeWidth={3} />}
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => openEditModal(session)}
                        title="Edit session"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => setDeleteTarget(session)}
                        title="Delete session"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="task-card-badges">
                    <span className="badge badge-primary">{session.subject}</span>
                    <span className="badge badge-neutral">
                      {getSessionTypeLabel(session.sessionType)}
                    </span>
                    {session.completed && <span className="badge badge-success">Completed</span>}
                  </div>

                  {session.notes && <p className="session-notes">{session.notes}</p>}
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="week-grid">
          {weekDays.map((day) => {
            const daySessions = sessionsByDay.get(day.key) || [];
            const dayMinutes = daySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
            const isToday = day.key === todayKey;

            return (
              <div key={day.key} className={`day-column ${isToday ? 'today' : ''}`}>
                <div className="day-col-header">
                  <div>
                    <div className="day-col-name">{day.weekday}</div>
                    <div className="day-col-num tabular-nums">{day.dayNum}</div>
                  </div>
                  {dayMinutes > 0 && (
                    <span className="badge badge-neutral tabular-nums">
                      {formatDuration(dayMinutes)}
                    </span>
                  )}
                </div>

                <div className="day-col-sessions">
                  {daySessions.length === 0 ? (
                    <div className="day-col-empty">Free day</div>
                  ) : (
                    daySessions.map((session) => (
                      <div
                        key={session._id}
                        className={`week-session-block ${session.completed ? 'completed' : ''}`}
                        style={{ borderLeftColor: session.color || 'var(--primary)' }}
                        onClick={() => openEditModal(session)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') openEditModal(session);
                        }}
                      >
                        <div className="flex items-center justify-between gap-xs">
                          <span className="week-session-time tabular-nums">
                            {session.startTime}–{session.endTime}
                          </span>
                          <button
                            type="button"
                            className={`check-btn ${session.completed ? 'checked' : ''}`}
                            style={{ width: 17, height: 17, borderRadius: 5 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleSession(session);
                            }}
                            aria-label={`Toggle "${session.title}"`}
                          >
                            {session.completed && <Check size={11} strokeWidth={3} />}
                          </button>
                        </div>
                        <div className={`week-session-title ${session.completed ? 'done' : ''}`}>
                          {session.title}
                        </div>
                        <div className="week-session-subject truncate">{session.subject}</div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  className="day-col-add"
                  onClick={() => openCreateModal(day.key)}
                >
                  <Plus size={13} /> Add
                </button>
              </div>
            );
          })}
        </div>
      )}

      <SessionModal
        isOpen={modalOpen}
        initialSession={editingSession}
        defaultDate={modalDefaultDate}
        subjects={subjects}
        loading={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingSession(null);
        }}
        onSubmit={handleSaveSession}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove study session?"
        message={`"${deleteTarget?.title || ''}" on ${deleteTarget?.date || ''} will be deleted from your planner.`}
        confirmText="Delete Session"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
