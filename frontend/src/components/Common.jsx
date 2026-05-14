export function ProgressBar({ percentage, label }) {
  const getProgressClass = (pct) => {
    if (pct >= 80) return 'high';
    if (pct >= 50) return 'medium';
    return 'low';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
        {label && <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{label}</span>}
        <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{percentage}%</span>
      </div>
      <div className="progress-bar">
        <div 
          className={`progress-fill ${getProgressClass(percentage)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
