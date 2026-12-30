export const formatDateKey = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseDateKey = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDaysToKey = (dateKey, delta) => {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return formatDateKey(d);
};

export const getWeekDates = (referenceDateKey) => {
  const ref = parseDateKey(referenceDateKey);
  const day = ref.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + diffToMonday);

  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push({
      key: formatDateKey(d),
      date: d,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return days;
};

export const formatDisplayDate = (dateInput, options = {}) => {
  const d =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? parseDateKey(dateInput)
      : new Date(dateInput);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...options,
  });
};

export const formatDueDateLabel = (dateInput) => {
  const due = new Date(dateInput);
  const now = new Date();
  const todayKey = formatDateKey(now);
  const dueKey = formatDateKey(due);
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const yesterdayKey = addDaysToKey(todayKey, -1);

  const timeStr = due.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (dueKey === todayKey) return { text: `Today, ${timeStr}`, state: 'today' };
  if (dueKey === tomorrowKey) return { text: `Tomorrow, ${timeStr}`, state: 'upcoming' };
  if (dueKey === yesterdayKey) return { text: `Yesterday, ${timeStr}`, state: 'overdue' };

  return {
    text: due.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: due.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    }),
    state: due.getTime() < now.getTime() ? 'overdue' : 'upcoming',
  };
};

export const toDateTimeLocalValue = (dateInput) => {
  const d = dateInput ? new Date(dateInput) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const formatDuration = (minutes = 0) => {
  const mins = Math.max(0, Math.round(minutes));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};
