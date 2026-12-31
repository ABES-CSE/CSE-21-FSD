import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BookOpen,
  BarChart3,
  UserCircle2,
  LogOut,
  Plus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/constants';
import logo from '../assets/logo.svg';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare, badgeKey: 'overdue' },
  { to: '/planner', label: 'Study Planner', icon: CalendarDays },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({
  isOpen,
  onClose,
  onQuickAddTask,
  overdueCount = 0,
  onLogoutClick,
}) {
  const { user } = useAuth();

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <Link to="/" className="brand-link" onClick={onClose}>
            <img src={logo} alt="StudyFlow logo" className="brand-mark" />
            <div>
              <div className="brand-name">StudyFlow</div>
              <div className="brand-tagline">Student Planner</div>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-cta">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              onClose();
              onQuickAddTask();
            }}
          >
            <Plus size={17} />
            New Task
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {badgeKey === 'overdue' && overdueCount > 0 && (
                <span className="nav-badge" title={`${overdueCount} overdue tasks`}>
                  {overdueCount}
                </span>
              )}
            </NavLink>
          ))}

          <div className="nav-section-label">Account</div>
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <UserCircle2 size={18} />
            <span>Profile &amp; Goals</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <Link to="/profile" className="user-chip" onClick={onClose}>
            <div
              className="user-avatar"
              style={{ background: user?.avatarColor || '#4F46E5' }}
            >
              {getInitials(user?.name)}
            </div>
            <div className="user-meta">
              <div className="user-name truncate">{user?.name || 'Student'}</div>
              <div className="user-course truncate">
                {user?.course || 'Academic Workspace'}
              </div>
            </div>
          </Link>
          <button type="button" className="logout-btn" onClick={onLogoutClick}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
