import { useState } from 'react';
import { KeyRound, Mail, Save, ShieldCheck, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { getInitials } from '../utils/constants';
import { formatDuration } from '../utils/dateUtils';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    course: user?.course || '',
    semester: user?.semester || 'Semester 1',
    dailyGoalMinutes: user?.dailyGoalMinutes || 180,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters long.');
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile({
        name: profileForm.name.trim(),
        course: profileForm.course.trim(),
        semester: profileForm.semester,
        dailyGoalMinutes: Number(profileForm.dailyGoalMinutes),
      });
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page-enter">
      <div className="profile-grid">
        <aside className="card profile-hero-card">
          <div
            className="profile-avatar-lg"
            style={{ background: user?.avatarColor || '#4F46E5' }}
          >
            {getInitials(user?.name)}
          </div>
          <h2 style={{ fontSize: '1.25rem' }}>{user?.name}</h2>
          <p className="text-sm text-muted flex items-center gap-xs">
            <Mail size={14} /> {user?.email}
          </p>
          <span className="badge badge-primary" style={{ marginTop: 4 }}>
            {user?.course || 'Student'} • {user?.semester || 'Semester 1'}
          </span>

          <div
            style={{
              width: '100%',
              marginTop: 14,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              textAlign: 'left',
            }}
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted flex items-center gap-xs">
                <Target size={15} /> Daily Study Goal
              </span>
              <strong className="tabular-nums">
                {formatDuration(user?.dailyGoalMinutes || 180)}
              </strong>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted flex items-center gap-xs">
                <ShieldCheck size={15} /> Auth Status
              </span>
              <span className="badge badge-success">JWT Secured</span>
            </div>
          </div>
        </aside>

        <div className="profile-forms-col">
          <form className="card" onSubmit={handleProfileSubmit}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Academic Profile &amp; Study Target</h3>
                <p className="card-subtitle">
                  Update how your profile appears across the workspace
                </p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="prof-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-course" className="form-label">
                  Course / Major
                </label>
                <input
                  id="prof-course"
                  type="text"
                  className="input"
                  value={profileForm.course}
                  onChange={(e) => setProfileForm((p) => ({ ...p, course: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-semester" className="form-label">
                  Current Semester
                </label>
                <select
                  id="prof-semester"
                  className="select"
                  value={profileForm.semester}
                  onChange={(e) => setProfileForm((p) => ({ ...p, semester: e.target.value }))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={`Semester ${n}`}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full">
                <label htmlFor="prof-goal" className="form-label">
                  Daily Study Goal (minutes):{' '}
                  <strong style={{ color: 'var(--primary)' }}>
                    {formatDuration(Number(profileForm.dailyGoalMinutes))}
                  </strong>
                </label>
                <input
                  id="prof-goal"
                  type="range"
                  min={30}
                  max={600}
                  step={15}
                  value={profileForm.dailyGoalMinutes}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, dailyGoalMinutes: Number(e.target.value) }))
                  }
                  style={{ accentColor: 'var(--primary)' }}
                />
                <span className="form-hint">
                  Used to compute your daily progress bar and weekly productivity score.
                </span>
              </div>
            </div>

            <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? <span className="spinner white" /> : <Save size={15} />}
                Save Profile
              </button>
            </div>
          </form>

          <form className="card" onSubmit={handlePasswordSubmit}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Change Password</h3>
                <p className="card-subtitle">Keep your account protected with a strong password</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="pw-current" className="form-label">
                  Current Password
                </label>
                <input
                  id="pw-current"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="pw-new" className="form-label">
                  New Password
                </label>
                <input
                  id="pw-new"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="pw-confirm" className="form-label">
                  Confirm New Password
                </label>
                <input
                  id="pw-confirm"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
              <button type="submit" className="btn btn-secondary" disabled={savingPassword}>
                {savingPassword ? <span className="spinner" /> : <KeyRound size={15} />}
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
