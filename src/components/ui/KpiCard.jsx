// src/components/ui/KpiCard.jsx

export default function KpiCard({ icon, label, value, sub, trend, trendUp, onClick, style }) {
  return (
    <div
      className="kpi-card"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
    >
      {icon && <div className="kpi-icon">{icon}</div>}
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value ?? '—'}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
      {trend && (
        <div
          className="kpi-sub"
          style={{ color: trendUp === true ? 'var(--green)' : trendUp === false ? 'var(--red)' : 'var(--text3)', marginTop: 4 }}
        >
          {trend}
        </div>
      )}
    </div>
  );
}

export function KpiGrid({ children }) {
  return <div className="kpi-grid">{children}</div>;
}
