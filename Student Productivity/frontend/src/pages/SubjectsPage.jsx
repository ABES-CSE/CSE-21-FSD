import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, BookOpen, Edit3, Plus, Trash2, User } from 'lucide-react';
import SubjectModal from '../components/SubjectModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { subjectService } from '../services/subjectService';
import { formatDuration } from '../utils/dateUtils';

export default function SubjectsPage() {
  const toast = useToast();
  const { refreshTick, notifyDataChanged } = useOutletContext();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubjects = useCallback(async () => {
    setError('');
    try {
      const list = await subjectService.getSubjects();
      setSubjects(list || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects, refreshTick]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingSubject) {
        await subjectService.updateSubject(editingSubject._id, payload);
        toast.success('Subject updated successfully.');
      } else {
        await subjectService.createSubject(payload);
        toast.success('Subject added!');
      }
      setModalOpen(false);
      setEditingSubject(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subjectService.deleteSubject(deleteTarget._id);
      toast.success('Subject removed.');
      setDeleteTarget(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const totalCredits = subjects.reduce((sum, s) => sum + (s.credits || 0), 0);
  const totalTargetHours = subjects.reduce((sum, s) => sum + (s.targetHoursPerWeek || 0), 0);

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div className="flex items-center gap-sm" style={{ flexWrap: 'wrap' }}>
          <span className="badge badge-primary">{subjects.length} Active Subjects</span>
          <span className="badge badge-neutral">{totalCredits} Credits</span>
          <span className="badge badge-info">{totalTargetHours}h / week goal</span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingSubject(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add Subject
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadSubjects} />

      {loading ? (
        <LoadingSpinner label="Loading your subjects..." />
      ) : subjects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No subjects configured yet"
            description="Add your semester courses to color-code study sessions and track subject-wise completion."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalOpen(true)}
              >
                <Plus size={15} /> Add First Subject
              </button>
            }
          />
        </div>
      ) : (
        <div className="subjects-grid">
          {subjects.map((subject) => (
            <article key={subject._id} className="subject-card">
              <div
                className="subject-card-accent"
                style={{ background: subject.color || '#4F46E5' }}
              />
              <div className="subject-card-body">
                <div className="subject-card-head">
                  <div style={{ minWidth: 0 }}>
                    {subject.code && (
                      <span
                        className="badge"
                        style={{
                          background: `${subject.color}1F`,
                          color: subject.color,
                          marginBottom: 7,
                        }}
                      >
                        {subject.code}
                      </span>
                    )}
                    <h3 className="subject-name">{subject.name}</h3>
                    {subject.instructor && (
                      <p className="subject-meta flex items-center gap-xs">
                        <User size={13} />
                        {subject.instructor}
                      </p>
                    )}
                  </div>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => {
                        setEditingSubject(subject);
                        setModalOpen(true);
                      }}
                      title="Edit subject"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      onClick={() => setDeleteTarget(subject)}
                      title="Delete subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs" style={{ marginBottom: 6 }}>
                    <span className="text-muted font-medium">Task Completion</span>
                    <strong className="tabular-nums">{subject.completionRate || 0}%</strong>
                  </div>
                  <div className="progress-track" style={{ height: 7 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${subject.completionRate || 0}%`,
                        background: subject.color || '#4F46E5',
                      }}
                    />
                  </div>
                </div>

                <div className="subject-stats-row">
                  <div>
                    <div className="subject-stat-num tabular-nums">
                      {subject.taskStats?.total ?? 0}
                    </div>
                    <div className="subject-stat-lbl">Tasks</div>
                  </div>
                  <div>
                    <div
                      className="subject-stat-num tabular-nums"
                      style={{
                        color:
                          (subject.taskStats?.overdue || 0) > 0
                            ? 'var(--danger-text)'
                            : 'var(--text-primary)',
                      }}
                    >
                      {subject.taskStats?.overdue ?? 0}
                    </div>
                    <div className="subject-stat-lbl">Overdue</div>
                  </div>
                  <div>
                    <div className="subject-stat-num tabular-nums">
                      {formatDuration(subject.sessionStats?.completedMinutes || 0)}
                    </div>
                    <div className="subject-stat-lbl">Studied</div>
                  </div>
                </div>
              </div>

              <div className="subject-card-foot">
                <span className="text-xs text-muted font-medium">
                  {subject.credits} Credits • Goal {subject.targetHoursPerWeek}h/wk
                </span>
                <Link
                  to={`/tasks?subject=${encodeURIComponent(subject.name)}`}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--primary)' }}
                >
                  View Tasks <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <SubjectModal
        isOpen={modalOpen}
        initialSubject={editingSubject}
        loading={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSave}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete this subject?"
        message={`"${deleteTarget?.name || ''}" will be removed from your subjects list. Existing tasks and study sessions will keep their subject label.`}
        confirmText="Delete Subject"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
