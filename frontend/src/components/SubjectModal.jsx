import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUBJECT_COLORS } from '../utils/constants';

const INITIAL_FORM = {
  name: '',
  code: '',
  instructor: '',
  credits: 3,
  targetHoursPerWeek: 4,
  color: SUBJECT_COLORS[0],
};

export default function SubjectModal({
  isOpen,
  initialSubject = null,
  loading = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialSubject) {
      setForm({
        name: initialSubject.name || '',
        code: initialSubject.code || '',
        instructor: initialSubject.instructor || '',
        credits: initialSubject.credits || 3,
        targetHoursPerWeek: initialSubject.targetHoursPerWeek || 4,
        color: initialSubject.color || SUBJECT_COLORS[0],
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [isOpen, initialSubject]);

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
    if (!form.name.trim()) next.name = 'Subject name is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      instructor: form.instructor.trim(),
      credits: Number(form.credits) || 3,
      targetHoursPerWeek: Number(form.targetHoursPerWeek) || 4,
      color: form.color,
    });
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
      aria-labelledby="subject-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="subject-modal-title" className="modal-title">
              {initialSubject ? 'Edit Subject' : 'Add Subject'}
            </h2>
            <p className="modal-subtitle">Organize tasks and study blocks by course.</p>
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
                <label htmlFor="subject-name" className="form-label">
                  Subject Name<span className="form-required">*</span>
                </label>
                <input
                  id="subject-name"
                  type="text"
                  className={`input ${errors.name ? 'has-error' : ''}`}
                  placeholder="e.g., Operating Systems"
                  value={form.name}
                  onChange={handleChange('name')}
                  autoFocus
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="subject-code" className="form-label">
                  Course Code
                </label>
                <input
                  id="subject-code"
                  type="text"
                  className="input"
                  placeholder="e.g., CS603"
                  value={form.code}
                  onChange={handleChange('code')}
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject-instructor" className="form-label">
                  Instructor
                </label>
                <input
                  id="subject-instructor"
                  type="text"
                  className="input"
                  placeholder="e.g., Dr. Sunita Rao"
                  value={form.instructor}
                  onChange={handleChange('instructor')}
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject-credits" className="form-label">
                  Credits
                </label>
                <input
                  id="subject-credits"
                  type="number"
                  min={1}
                  max={10}
                  className="input"
                  value={form.credits}
                  onChange={handleChange('credits')}
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject-target" className="form-label">
                  Weekly Goal (hrs)
                </label>
                <input
                  id="subject-target"
                  type="number"
                  min={1}
                  max={40}
                  className="input"
                  value={form.targetHoursPerWeek}
                  onChange={handleChange('targetHoursPerWeek')}
                />
              </div>

              <div className="form-group full">
                <span className="form-label">Color Tag</span>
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
              {initialSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
