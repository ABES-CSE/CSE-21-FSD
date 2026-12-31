import { Check, Clock, Edit3, Trash2, AlertCircle } from 'lucide-react';
import { getPriorityMeta } from '../utils/constants';
import { formatDueDateLabel, formatDuration } from '../utils/dateUtils';

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isCompleted = task.status === 'completed';
  const dueMeta = formatDueDateLabel(task.dueDate);
  const isOverdue = !isCompleted && (task.isOverdue || dueMeta.state === 'overdue');
  const priority = getPriorityMeta(task.priority);

  return (
    <article
      className={`task-card ${isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
    >
      <div className="task-card-head">
        <button
          type="button"
          className={`check-btn ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggle(task)}
          aria-label={isCompleted ? `Mark "${task.title}" pending` : `Complete "${task.title}"`}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
        >
          {isCompleted && <Check size={14} strokeWidth={3} />}
        </button>

        <div className="task-card-title-wrap">
          <h3 className={`task-card-title ${isCompleted ? 'done' : ''}`}>{task.title}</h3>
          {task.description && <p className="task-card-desc">{task.description}</p>}
        </div>
      </div>

      <div className="task-card-badges">
        <span className="badge badge-primary">{task.subject}</span>
        <span className={`badge ${priority.badgeClass}`}>
          <span className="badge-dot" />
          {priority.value.charAt(0).toUpperCase() + priority.value.slice(1)}
        </span>
        {isOverdue && (
          <span className="badge badge-danger">
            <AlertCircle size={12} />
            Overdue
          </span>
        )}
        {isCompleted && <span className="badge badge-success">Completed</span>}
      </div>

      <div className="task-card-foot">
        <div
          className={`task-due ${
            isCompleted ? '' : isOverdue ? 'overdue' : dueMeta.state === 'today' ? 'today' : ''
          }`}
        >
          <Clock size={14} />
          <span>{dueMeta.text}</span>
          {task.estimatedMinutes ? (
            <span className="text-muted" style={{ fontWeight: 500 }}>
              • {formatDuration(task.estimatedMinutes)}
            </span>
          ) : null}
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={() => onEdit(task)}
            title="Edit task"
            aria-label={`Edit "${task.title}"`}
          >
            <Edit3 size={16} />
          </button>
          <button
            type="button"
            className="btn-icon danger"
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
