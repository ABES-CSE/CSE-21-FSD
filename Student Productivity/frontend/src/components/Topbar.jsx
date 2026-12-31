import { Link } from 'react-router-dom';
import { Bell, Calendar, Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Topbar({ title, subtitle, overdueCount = 0, onOpenSidebar }) {
  const { theme, toggleTheme } = useTheme();
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-title-wrap">
          <h1 className="topbar-title truncate">{title}</h1>
          {subtitle && <p className="topbar-subtitle truncate">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-actions">
        <span className="date-pill">
          <Calendar size={14} />
          {todayLabel}
        </span>

        <Link
          to="/tasks?status=overdue"
          className="icon-btn"
          title={overdueCount > 0 ? `${overdueCount} overdue tasks` : 'No overdue tasks'}
          aria-label="View overdue tasks"
        >
          <Bell size={18} />
          {overdueCount > 0 && <span className="icon-btn-dot" />}
        </Link>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          aria-label="Toggle color theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}
