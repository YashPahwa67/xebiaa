import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

interface MetricCardProps {
  label: string;
  value: number | undefined;
  accent?: 'green' | 'blue' | 'purple' | 'default';
  icon: string;
  loading?: boolean;
}

export function MetricCard({ label, value, accent = 'default', icon, loading }: MetricCardProps) {
  const animated = useAnimatedNumber(value ?? 0);
  const accentClass = accent !== 'default' ? `accent-${accent}` : '';

  return (
    <div className={`metric-card interactive-card ${accentClass}`}>
      <div className="metric-icon">{icon}</div>
      <div className="metric-content">
        <span className="metric-label">{label}</span>
        {loading ? (
          <div className="metric-skeleton" />
        ) : (
          <span className="metric-value" data-value={value}>
            {value != null ? animated.toLocaleString() : '—'}
          </span>
        )}
      </div>
      <div className="metric-glow" />
    </div>
  );
}
