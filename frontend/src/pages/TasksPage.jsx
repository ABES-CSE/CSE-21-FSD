import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  Check,
  Edit3,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  ClipboardList,
  RotateCcw,
} from 'lucide-react';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { taskService } from '../services/taskService';
import { getPriorityMeta } from '../utils/constants';
import { formatDueDateLabel, formatDuration } from '../utils/dateUtils';

const STATUS_TABS = [
  { key: 'all', label: 'All Tasks' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Due Today' },
];

export default function TasksPage() {
  const toast = useToast();
  const { refreshTick, notifyDataChanged, subjects } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState(searchParams.get('subject') || 'all');
  const [sortBy, setSortBy] = useState('dueDate');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const [tasks, setTasks] = useState([]);
  const [taskSubjects, setTaskSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync URL query params if user clicked topbar bell or subject shortcut
  useEffect(() => {
    const paramStatus = searchParams.get('status');
    const paramSubject = searchParams.get('subject');
    if (paramStatus && STATUS_TABS.some((t) => t.key === paramStatus)) {
      setStatusFilter(paramStatus);
    }
    if (paramSubject) {
      setSubjectFilter(paramSubject);
    }
  }, [searchParams]);

  // Debounce search query
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchTasks = useCallback(async () => {
    setError('');
    try {
      const data = await taskService.getTasks({
        status: statusFilter,
        priority: priorityFilter,
        subject: subjectFilter,
        sortBy,
        sortOrder: sortBy === 'createdAt' ? 'desc' : 'asc',
        search: debouncedSearch,
      });
      setTasks(data.tasks || []);
      setTaskSubjects(data.subjects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, subjectFilter, sortBy, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, refreshTick]);

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === 'all') nextParams.delete('status');
    else nextParams.set('status', nextStatus);
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSubjectFilter('all');
    setSortBy('dueDate');
    setSearchInput('');
    setDebouncedSearch('');
    setSearchParams({}, { replace: true });
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully.');
      }
      setModalOpen(false);
      setEditingTask(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      await taskService.toggleTask(task._id);
      toast.success(
        task.status === 'completed' ? 'Task moved back to pending.' : 'Task completed!'
      );
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(deleteTarget._id);
      toast.success('Task deleted permanently.');
      setDeleteTarget(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const allSubjectNames = Array.from(
    new Set([...subjects.map((s) => s.name), ...taskSubjects])
  ).sort((a, b) => a.localeCompare(b));

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    subjectFilter !== 'all' ||
    Boolean(debouncedSearch);

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`filter-tab ${statusFilter === tab.key ? 'active' : ''}`}
              onClick={() => handleStatusChange(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          Add Task
        </button>
      </div>

      <div className="card tasks-filter-card">
        <div className="tasks-filter-row">
          <div className="input-wrapper">
            <Search size={16} className="input-icon-left" />
            <input
              type="search"
              className="input with-icon-left"
              placeholder="Search tasks by title, notes, or subject..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
          >
            <option value="all">All Subjects</option>
            {allSubjectNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="dueDate">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="createdAt">Sort: Newest</option>
            <option value="title">Sort: Title (A-Z)</option>
          </select>

          <div className="flex items-center gap-xs">
            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Card view"
                aria-label="Card view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`segmented-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table view"
                aria-label="Table view"
              >
                <List size={15} />
              </button>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn-icon"
                onClick={resetFilters}
                title="Reset all filters"
                aria-label="Reset filters"
              >
                <RotateCcw size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchTasks} />

      {loading ? (
        <LoadingSpinner label="Fetching your tasks..." />
      ) : tasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ClipboardList}
            title={hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search query or clearing the active filters.'
                : 'Stay on top of assignments, labs, and exam prep by creating your first task.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                  <RotateCcw size={15} /> Clear Filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <Plus size={15} /> Create First Task
                </button>
              )
            }
          />
        </div>
      ) : viewMode === 'grid' ? (
        <div className="tasks-grid">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggle={handleToggle}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 46 }}>Done</th>
                <th>Task</th>
                <th>Subject</th>
                <th>Priority</th>
                <th>Deadline</th>
                <th>Duration</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const isCompleted = task.status === 'completed';
                const priority = getPriorityMeta(task.priority);
                const dueMeta = formatDueDateLabel(task.dueDate);
                const isOverdue = !isCompleted && (task.isOverdue || dueMeta.state === 'overdue');

                return (
                  <tr key={task._id}>
                    <td>
                      <button
                        type="button"
                        className={`check-btn ${isCompleted ? 'checked' : ''}`}
                        onClick={() => handleToggle(task)}
                        aria-label={`Toggle "${task.title}"`}
                      >
                        {isCompleted && <Check size={13} strokeWidth={3} />}
                      </button>
                    </td>
                    <td>
                      <div
                        className="font-semibold"
                        style={{
                          textDecoration: isCompleted ? 'line-through' : 'none',
                          color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
                        }}
                      >
                        {task.title}
                      </div>
                      {task.description && (
                        <div className="text-xs text-muted truncate" style={{ maxWidth: 320 }}>
                          {task.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-primary">{task.subject}</span>
                    </td>
                    <td>
                      <span className={`badge ${priority.badgeClass}`}>
                        <span className="badge-dot" />
                        {priority.value.charAt(0).toUpperCase() + priority.value.slice(1)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`task-due ${
                          isCompleted
                            ? ''
                            : isOverdue
                            ? 'overdue'
                            : dueMeta.state === 'today'
                            ? 'today'
                            : ''
                        }`}
                      >
                        {dueMeta.text}
                      </span>
                    </td>
                    <td className="tabular-nums text-muted">
                      {formatDuration(task.estimatedMinutes)}
                    </td>
                    <td>
                      <div className="task-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => openEditModal(task)}
                          title="Edit task"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon danger"
                          onClick={() => setDeleteTarget(task)}
                          title="Delete task"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        initialTask={editingTask}
        defaultSubject={subjectFilter !== 'all' ? subjectFilter : ''}
        subjects={allSubjectNames}
        loading={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete this task?"
        message={`"${deleteTarget?.title || ''}" will be permanently removed from your task list.`}
        confirmText="Delete Task"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
