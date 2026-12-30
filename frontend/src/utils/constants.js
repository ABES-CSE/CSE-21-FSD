export const SUBJECT_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
];

export const PRIORITY_OPTIONS = [
  { value: 'high', label: 'High Priority', badgeClass: 'badge-danger' },
  { value: 'medium', label: 'Medium Priority', badgeClass: 'badge-warning' },
  { value: 'low', label: 'Low Priority', badgeClass: 'badge-info' },
];

export const SESSION_TYPES = [
  { value: 'deep-work', label: 'Deep Work' },
  { value: 'revision', label: 'Revision' },
  { value: 'lecture-prep', label: 'Lecture Prep' },
  { value: 'practice', label: 'Practice' },
  { value: 'group-study', label: 'Group Study' },
];

export const getPriorityMeta = (priority) => {
  return (
    PRIORITY_OPTIONS.find((item) => item.value === priority) || {
      value: 'medium',
      label: 'Medium',
      badgeClass: 'badge-warning',
    }
  );
};

export const getSessionTypeLabel = (type) => {
  const found = SESSION_TYPES.find((item) => item.value === type);
  return found ? found.label : 'Study';
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
