import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

export function MetricCard({ label, value, accent = 'default', icon, loading }) {
  const animated = useAnimatedNumber(value ?? 0);
  const accentClass = accent !== 'default' ? `accent-${accent}` : '';

  return (
    <div className={`metric-card interactive-card ${accentClass}`}>
      <div className="metric-icon" aria-hidden="true">
        {icon}
      </div>
      <div className="metric-content">
        <span className="metric-label">{label}</span>
        {loading ? (
          <div className="metric-skeleton" />
        ) : (
          <span className="metric-value" data-value={value}>
            {value != null ? animated.toLocaleString() : '-'}
          </span>
        )}
      </div>
      <div className="metric-glow" />
    </div>
  );
}
