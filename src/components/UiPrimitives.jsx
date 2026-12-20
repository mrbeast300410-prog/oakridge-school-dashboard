import { AVATAR_PALETTES } from '../data/mockData';

export function AvatarBadge({ initials, tone = 'emerald', size = 'md' }) {
  const palette = AVATAR_PALETTES[tone] || AVATAR_PALETTES.emerald;
  const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'sm' ? 'avatar avatar-sm' : 'avatar';
  return (
    <span
      className={cls}
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
      }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function ProgressRing({
  value,
  max = 100,
  size = 86,
  strokeWidth = 8,
  color = 'var(--accent-emerald)',
  trackColor = 'var(--bg-surface-inset)',
  label,
  sublabel,
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg className="ring-svg" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          className="ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="ring-center">
        <span className="mono" style={{ fontSize: size >= 84 ? 19 : 14, fontWeight: 700, lineHeight: 1.05 }}>
          {label}
        </span>
        {sublabel && (
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600, marginTop: 2 }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function ChartTooltip({ active, payload, label, prefix = '', suffix = '' }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="chart-tooltip-row">
          <span style={{ display: 'inline-flex', alignItems: 'center' }}>
            <span
              className="chart-tooltip-dot"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            {entry.name}
          </span>
          <strong className="mono" style={{ color: 'var(--text-primary)' }}>
            {prefix}
            {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            {suffix}
          </strong>
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ status }) {
  let cls = 'pill pill-neutral';
  if (['Paid', 'Honor Roll', 'On Duty', 'Active', 'High'].includes(status)) {
    if (status === 'High') cls = 'pill pill-coral';
    else if (status === 'Active') cls = 'pill pill-cobalt';
    else cls = 'pill pill-emerald';
  } else if (['Pending', 'In Lab', 'Leave Tomorrow', 'Medium'].includes(status)) {
    cls = 'pill pill-amber';
  } else if (['Overdue', 'Watchlist'].includes(status)) {
    cls = 'pill pill-coral';
  }
  return <span className={cls}>{status}</span>;
}
