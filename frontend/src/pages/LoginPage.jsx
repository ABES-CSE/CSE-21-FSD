import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import logo from '../assets/logo.svg';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@studyflow.edu');
    setPassword('Password@123');
    setError('');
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
            Built for Focused Academic Success
          </div>
          <h1>Plan smarter. Study consistently. Ace every deadline.</h1>
          <p>
            Manage assignments, map out daily and weekly study blocks, organize every course
            subject, and track real productivity insights from one clean dashboard.
          </p>

          <div className="auth-preview-grid">
            <div className="auth-preview-card">
              <div className="auth-preview-value">92%</div>
              <div className="auth-preview-label">On-Time Rate</div>
            </div>
            <div className="auth-preview-card">
              <div className="auth-preview-value">14d</div>
              <div className="auth-preview-label">Study Streak</div>
            </div>
            <div className="auth-preview-card">
              <div className="auth-preview-value">18.5h</div>
              <div className="auth-preview-label">Focused Week</div>
            </div>
          </div>
        </div>

        <div className="auth-features">
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>JWT-protected personal workspace synced with MongoDB</span>
          </div>
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>Smart overdue tracking, priorities &amp; subject filtering</span>
          </div>
          <div className="auth-feature-item">
            <CheckCircle2 size={16} color="#A5B4FC" />
            <span>Interactive daily timeline &amp; 7-day study planner</span>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card page-enter">
          <div className="auth-mobile-brand">
            <img src={logo} alt="StudyFlow" />
            <span className="brand-name">StudyFlow</span>
          </div>

          <h1 className="auth-card-title">Welcome back</h1>
          <p className="auth-card-subtitle">
            Sign in to continue to your personal study dashboard.
          </p>

          {error && (
            <div className="auth-alert" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon-left" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className="input with-icon-left"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input with-icon-left with-icon-right"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-icon-right-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting}
              style={{ marginTop: 6 }}
            >
              {submitting ? <span className="spinner white" /> : null}
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="auth-demo-box">
            <div className="auth-demo-creds">
              <div>
                <strong>Demo account:</strong> demo@studyflow.edu
              </div>
              <div>Password: Password@123</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemo}>
              Autofill
            </button>
          </div>

          <p className="auth-footer-text">
            New to StudyFlow?{' '}
            <Link to="/register" className="auth-link">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
