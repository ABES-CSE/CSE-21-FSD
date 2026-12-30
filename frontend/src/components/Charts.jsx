import { formatDuration } from '../utils/dateUtils';

export function WeeklyActivityChart({ data = [], metric = 'completedTasks' }) {
  const isMinutes = metric === 'studyMinutes';
  const maxVal = Math.max(
    isMinutes ? 60 : 4,
    ...data.map((d) => Number(d[metric] || 0))
  );

  return (
    <div className="bar-chart-grid" role="img" aria-label="Weekly productivity activity chart">
      {data.map((item) => {
        const value = Number(item[metric] || 0);
        const pct = maxVal ? Math.round((value / maxVal) * 100) : 0;
        const displayVal = isMinutes ? (value ? formatDuration(value) : '0m') : value;

        return (
          <div key={item.date} className="bar-col" title={`${item.label}: ${displayVal}`}>
            <span className="bar-value tabular-nums">{displayVal}</span>
            <div className="bar-track">
              <div
                className={`bar-fill ${isMinutes ? 'study' : ''}`}
                style={{ height: `${value > 0 ? Math.max(pct, 8) : 0}%` }}
              />
            </div>
            <span className="bar-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function DonutProgress({
  percentage = 0,
  size = 136,
  strokeWidth = 14,
  color = 'var(--primary)',
  label = 'Complete',
}) {
  const safePct = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePct / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-muted)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <span
          className="tabular-nums"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: size >= 130 ? '1.65rem' : '1.25rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            lineHeight: 1.05,
          }}
        >
          {safePct}%
        </span>
        <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {label}
        </span>
      </div>
    </div>
  );
}
