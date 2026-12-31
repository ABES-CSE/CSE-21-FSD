import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import logo from '../assets/logo.svg';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    course: '',
    semester: 'Semester 1',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        course: form.course.trim() || 'Computer Science',
        semester: form.semester,
      });
      toast.success(`Welcome to StudyFlow, ${user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase" aria-hidden="true">
        <div className="auth-brand">
          <img src={logo} alt="StudyFlow" />
          <div>
            <div className="auth-brand-name">StudyFlow</div>
            <div className="auth-brand-sub">Student Productivity Suite</div>
          </div>
        </div>

        <div className="auth-hero">
          <div className="auth-hero-pill">
            <Sparkles size={14} />
            Your Semester, Organized
          </div>
          <h1>Turn overwhelming syllabi into achievable daily wins.</h1>
          <p>
            Create your free student workspace in seconds. Keep labs, exams, lectures, and
            focused study sessions seamlessly synchronized across every device.
          </p>

          <div className="auth-preview-grid">
            <div className="auth-preview-card">
              <div className="auth-preview-value">Tasks</div>
              <div className="auth-preview-label">Prioritized</div>
            </div>
            <div className="auth-preview-card">
              <div className="auth-preview-value">Planner</div>
              <div className="auth-preview-label">Daily &amp; Weekly</div>
            </div>
            <div className="auth-preview-card">
              <div className="auth-preview-value">Stats</div>
              <div className="auth-preview-label">Live Insights</div>
            </div>
          </div>
        </div>

        <div className="auth-features">
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>Password hashing with bcrypt &amp; secure JWT sessions</span>
          </div>
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>Completely private, user-scoped tasks &amp; schedules</span>
          </div>
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>Instant setup — start tracking coursework right away</span>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card page-enter" style={{ maxWidth: 480 }}>
          <div className="auth-mobile-brand">
            <img src={logo} alt="StudyFlow" />
            <span className="brand-name">StudyFlow</span>
          </div>

          <h1 className="auth-card-title">Create your account</h1>
          <p className="auth-card-subtitle">
            Start organizing your subjects, tasks, and weekly study plan.
          </p>

          {error && (
            <div className="auth-alert" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name<span className="form-required">*</span>
              </label>
              <div className="input-wrapper">
                <User size={16} className="input-icon-left" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  className="input with-icon-left"
                  placeholder="Aarav Sharma"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address<span className="form-required">*</span>
              </label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon-left" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className="input with-icon-left"
                  placeholder="aarav@university.edu"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="reg-course" className="form-label">
                  Course / Major
                </label>
                <div className="input-wrapper">
                  <BookOpen size={16} className="input-icon-left" />
                  <input
                    id="reg-course"
                    type="text"
                    className="input with-icon-left"
                    placeholder="B.Tech CSE"
                    value={form.course}
                    onChange={handleChange('course')}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-semester" className="form-label">
                  Semester
                </label>
                <select
                  id="reg-semester"
                  className="select"
                  value={form.semester}
                  onChange={handleChange('semester')}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={`Semester ${n}`}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password<span className="form-required">*</span>
                </label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon-left" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input with-icon-left with-icon-right"
                    placeholder="Min. 6 chars"
                    value={form.password}
                    onChange={handleChange('password')}
                    required
                  />
                  <button
                    type="button"
                    className="input-icon-right-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm" className="form-label">
                  Confirm Password<span className="form-required">*</span>
                </label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon-left" />
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input with-icon-left"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting}
              style={{ marginTop: 4 }}
            >
              {submitting ? <span className="spinner white" /> : null}
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer-text">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in instead
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
