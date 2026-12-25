const ICONS = {
  good: <path d="M3.5 8.5l3 3 6-7" />,
  warning: <path d="M8 4v4.5l2.5 1.5M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8z" />,
  serious: <path d="M8 3v7m0 0l-3-3m3 3l3-3M3 13.5h10" />,
  critical: <path d="M8 2l6.5 11.5h-13zM8 6.5v3.2m0 1.6v.2" />,
  neutral: <path d="M2.5 5L8 2.2 13.5 5v6L8 13.8 2.5 11zM2.5 5L8 7.8 13.5 5M8 7.8v6" />,
};

export function StatusIcon({ tone }) {
  return (
    <svg className={`status-icon tone-${tone}`} viewBox="0 0 16 16" aria-hidden="true">
      {ICONS[tone]}
    </svg>
  );
}

const LABELS = {
  ok: ['good', 'In stock'],
  low: ['serious', 'Low stock'],
  out: ['critical', 'Out of stock'],
};

export function StockBadge({ status }) {
  const [tone, label] = LABELS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function Badge({ tone, children }) {
  return (
    <span className="badge">
      <StatusIcon tone={tone} />
      {children}
    </span>
  );
}
