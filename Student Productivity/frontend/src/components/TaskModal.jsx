import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { toDateTimeLocalValue } from '../utils/dateUtils';
import { PRIORITY_OPTIONS } from '../utils/constants';

const INITIAL_FORM = {
  title: '',
  subject: '',
  priority: 'medium',
  dueDate: '',
  estimatedMinutes: 60,
  description: '',
};

export default function TaskModal({
  isOpen,
  initialTask = null,
  defaultSubject = '',
  subjects = [],
  loading = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        subject: initialTask.subject || '',
        priority: initialTask.priority || 'medium',
        dueDate: toDateTimeLocalValue(initialTask.dueDate),
        estimatedMinutes: initialTask.estimatedMinutes || 60,
        description: initialTask.description || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        subject: defaultSubject || (subjects[0]?.name ?? ''),
        dueDate: toDateTimeLocalValue(),
      });
    }
    setErrors({});
  }, [isOpen, initialTask, defaultSubject, subjects]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      next.title = 'Please enter a task title (at least 2 characters).';
    }
    if (!form.subject.trim()) {
      next.subject = 'Please specify a subject name.';
    }
    if (!form.dueDate) {
      next.dueDate = 'Please choose a deadline.';
    }
    const mins = Number(form.estimatedMinutes);
    if (!mins || mins < 5 || mins > 1440) {
      next.estimatedMinutes = 'Duration must be between 5 and 1440 minutes.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: form.title.trim(),
      subject: form.subject.trim(),
      priority: form.priority,
      dueDate: new Date(form.dueDate).toISOString(),
      estimatedMinutes: Number(form.estimatedMinutes),
      description: form.description.trim(),
    });
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const subjectNames = Array.from(
    new Set(subjects.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean))
  );

  return (
    <div
      className="modal-overlay"
      onClick={() => {
        if (!loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title" className="modal-title">
              {initialTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="modal-subtitle">
              {initialTask
                ? 'Update task details, priority, or deadline.'
                : 'Add an assignment, lab report, or study goal.'}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="task-title" className="form-label">
                  Task Title<span className="form-required">*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  className={`input ${errors.title ? 'has-error' : ''}`}
                  placeholder="e.g., Implement Binary Search Tree Lab"
                  value={form.title}
                  onChange={handleChange('title')}
                  autoFocus
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="task-subject" className="form-label">
                  Subject<span className="form-required">*</span>
                </label>
                <input
                  id="task-subject"
                  list="subject-suggestions"
                  type="text"
                  className={`input ${errors.subject ? 'has-error' : ''}`}
                  placeholder="e.g., Data Structures"
                  value={form.subject}
                  onChange={handleChange('subject')}
                />
                <datalist id="subject-suggestions">
                  {subjectNames.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                {errors.subject && <span className="form-error">{errors.subject}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="task-priority" className="form-label">
                  Priority Level
                </label>
                <select
                  id="task-priority"
                  className="select"
                  value={form.priority}
                  onChange={handleChange('priority')}
                >
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-due" className="form-label">
                  Deadline<span className="form-required">*</span>
                </label>
                <input
                  id="task-due"
                  type="datetime-local"
                  className={`input ${errors.dueDate ? 'has-error' : ''}`}
                  value={form.dueDate}
                  onChange={handleChange('dueDate')}
                />
                {errors.dueDate && <span className="form-error">{errors.dueDate}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="task-duration" className="form-label">
                  Est. Duration (mins)
                </label>
                <input
                  id="task-duration"
                  type="number"
                  min={5}
                  max={1440}
                  step={5}
                  className={`input ${errors.estimatedMinutes ? 'has-error' : ''}`}
                  value={form.estimatedMinutes}
                  onChange={handleChange('estimatedMinutes')}
                />
                {errors.estimatedMinutes && (
                  <span className="form-error">{errors.estimatedMinutes}</span>
                )}
              </div>

              <div className="form-group full">
                <label htmlFor="task-desc" className="form-label">
                  Description / Notes
                </label>
                <textarea
                  id="task-desc"
                  className="textarea"
                  placeholder="Optional requirements, rubric details, or resource links..."
                  value={form.description}
                  onChange={handleChange('description')}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner white" /> : null}
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
