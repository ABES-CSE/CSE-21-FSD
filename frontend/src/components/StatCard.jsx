export default function StatCard({
  label,
  value,
  icon: Icon,
  iconBg = 'var(--primary-soft)',
  iconColor = 'var(--primary)',
  badge = null,
  badgeClass = 'badge-neutral',
  foot = '',
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className="stat-icon" style={{ background: iconBg, color: iconColor }}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="stat-value-row">
        <span className="stat-value tabular-nums">{value}</span>
        {badge && <span className={`badge ${badgeClass}`}>{badge}</span>}
      </div>
      {foot && <p className="stat-foot">{foot}</p>}
    </div>
  );
}
