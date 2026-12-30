import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SESSION_TYPES, SUBJECT_COLORS } from '../utils/constants';
import { formatDateKey } from '../utils/dateUtils';

const INITIAL_FORM = {
  title: '',
  subject: '',
  date: formatDateKey(new Date()),
  startTime: '16:00',
  endTime: '17:30',
  sessionType: 'deep-work',
  color: SUBJECT_COLORS[0],
  notes: '',
};

export default function SessionModal({
  isOpen,
  initialSession = null,
  defaultDate = '',
  subjects = [],
  loading = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialSession) {
      setForm({
        title: initialSession.title || '',
        subject: initialSession.subject || '',
        date: initialSession.date || formatDateKey(new Date()),
        startTime: initialSession.startTime || '16:00',
        endTime: initialSession.endTime || '17:30',
        sessionType: initialSession.sessionType || 'deep-work',
        color: initialSession.color || SUBJECT_COLORS[0],
        notes: initialSession.notes || '',
      });
    } else {
      const firstSubject = subjects[0];
      setForm({
        ...INITIAL_FORM,
        subject: firstSubject?.name || '',
        color: firstSubject?.color || SUBJECT_COLORS[0],
        date: defaultDate || formatDateKey(new Date()),
      });
    }
    setErrors({});
  }, [isOpen, initialSession, defaultDate, subjects]);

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
      next.title = 'Please enter a session title.';
    }
    if (!form.subject.trim()) {
      next.subject = 'Please specify a subject.';
    }
    if (!form.date) {
      next.date = 'Please choose a date.';
    }
    if (!form.startTime || !form.endTime) {
      next.endTime = 'Start and end times are required.';
    } else if (form.endTime <= form.startTime) {
      next.endTime = 'End time must be after start time.';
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
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      sessionType: form.sessionType,
      color: form.color,
      notes: form.notes.trim(),
    });
  };

  const handleSubjectChange = (e) => {
    const value = e.target.value;
    const matched = subjects.find((s) => s.name.toLowerCase() === value.toLowerCase());
    setForm((prev) => ({
      ...prev,
      subject: value,
      color: matched?.color || prev.color,
    }));
    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => {
        if (!loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="session-modal-title" className="modal-title">
              {initialSession ? 'Edit Study Session' : 'Schedule Study Session'}
            </h2>
            <p className="modal-subtitle">Block focused time on your daily &amp; weekly planner.</p>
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
                <label htmlFor="session-title" className="form-label">
                  Session Title<span className="form-required">*</span>
                </label>
                <input
                  id="session-title"
                  type="text"
                  className={`input ${errors.title ? 'has-error' : ''}`}
                  placeholder="e.g., Graph Algorithms Practice"
                  value={form.title}
                  onChange={handleChange('title')}
                  autoFocus
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="session-subject" className="form-label">
                  Subject<span className="form-required">*</span>
                </label>
                <input
                  id="session-subject"
                  list="session-subject-list"
                  type="text"
                  className={`input ${errors.subject ? 'has-error' : ''}`}
                  placeholder="e.g., DBMS"
                  value={form.subject}
                  onChange={handleSubjectChange}
                />
                <datalist id="session-subject-list">
                  {subjects.map((sub) => (
                    <option key={sub._id || sub.name} value={sub.name} />
                  ))}
                </datalist>
                {errors.subject && <span className="form-error">{errors.subject}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="session-type" className="form-label">
                  Session Type
                </label>
                <select
                  id="session-type"
                  className="select"
                  value={form.sessionType}
                  onChange={handleChange('sessionType')}
                >
                  {SESSION_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full">
                <label htmlFor="session-date" className="form-label">
                  Date<span className="form-required">*</span>
                </label>
                <input
                  id="session-date"
                  type="date"
                  className={`input ${errors.date ? 'has-error' : ''}`}
                  value={form.date}
                  onChange={handleChange('date')}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="session-start" className="form-label">
                  Start Time<span className="form-required">*</span>
                </label>
                <input
                  id="session-start"
                  type="time"
                  className="input"
                  value={form.startTime}
                  onChange={handleChange('startTime')}
                />
              </div>

              <div className="form-group">
                <label htmlFor="session-end" className="form-label">
                  End Time<span className="form-required">*</span>
                </label>
                <input
                  id="session-end"
                  type="time"
                  className={`input ${errors.endTime ? 'has-error' : ''}`}
                  value={form.endTime}
                  onChange={handleChange('endTime')}
                />
                {errors.endTime && <span className="form-error">{errors.endTime}</span>}
              </div>

              <div className="form-group full">
                <span className="form-label">Accent Color</span>
                <div className="color-swatches">
                  {SUBJECT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`color-swatch ${form.color.toUpperCase() === hex.toUpperCase() ? 'selected' : ''}`}
                      style={{ background: hex }}
                      onClick={() => setForm((prev) => ({ ...prev, color: hex }))}
                      aria-label={`Select color ${hex}`}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group full">
                <label htmlFor="session-notes" className="form-label">
                  Focus Goals / Notes
                </label>
                <textarea
                  id="session-notes"
                  className="textarea"
                  placeholder="Topics to cover, chapters, or problem sets..."
                  value={form.notes}
                  onChange={handleChange('notes')}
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
              {initialSession ? 'Save Session' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
