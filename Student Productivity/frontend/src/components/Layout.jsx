import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import TaskModal from './TaskModal';
import ConfirmModal from './ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { taskService } from '../services/taskService';
import { subjectService } from '../services/subjectService';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Track assignments, deadlines, and study progress at a glance',
  },
  '/tasks': {
    title: 'Task Management',
    subtitle: 'Create, prioritize, search, and complete your coursework',
  },
  '/planner': {
    title: 'Study Planner',
    subtitle: 'Organize daily timelines and weekly study schedules',
  },
  '/subjects': {
    title: 'Subjects',
    subtitle: 'Manage courses, credits, and subject-wise progress',
  },
  '/analytics': {
    title: 'Productivity Analytics',
    subtitle: 'Measure streaks, completion rates, and study focus time',
  },
  '/profile': {
    title: 'Profile & Goals',
    subtitle: 'Customize your academic details and daily study target',
  },
};

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const toast = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overdueCount, setOverdueCount] = useState(0);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [quickTaskSaving, setQuickTaskSaving] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const meta = PAGE_META[pathname] || {
    title: 'StudyFlow',
    subtitle: 'Student Productivity & Study Planner',
  };

  const syncSidebarMeta = useCallback(async () => {
    try {
      const [stats, subjectList] = await Promise.all([
        dashboardService.getStats(),
        subjectService.getSubjects(),
      ]);
      setOverdueCount(stats.overview?.overdueTasks || 0);
      setSubjects(subjectList || []);
    } catch {
      // Non-critical sidebar metadata fetch
    }
  }, []);

  useEffect(() => {
    syncSidebarMeta();
  }, [syncSidebarMeta, refreshTick]);

  const notifyDataChanged = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  const handleQuickTaskSubmit = async (payload) => {
    setQuickTaskSaving(true);
    try {
      await taskService.createTask(payload);
      toast.success('Task added to your workspace.');
      setQuickTaskOpen(false);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setQuickTaskSaving(false);
    }
  };

  const handleLogoutConfirm = async () => {
    await logout();
    setLogoutModalOpen(false);
    toast.info('Signed out successfully.');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onQuickAddTask={() => setQuickTaskOpen(true)}
        overdueCount={overdueCount}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      <div className="main-area">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          overdueCount={overdueCount}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="page-content">
          <Outlet context={{ refreshTick, notifyDataChanged, subjects }} />
        </main>
      </div>

      <TaskModal
        isOpen={quickTaskOpen}
        subjects={subjects}
        loading={quickTaskSaving}
        onClose={() => setQuickTaskOpen(false)}
        onSubmit={handleQuickTaskSubmit}
      />

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Sign out of StudyFlow?"
        message="You can sign back in anytime to access your tasks and study schedule."
        confirmText="Sign out"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
