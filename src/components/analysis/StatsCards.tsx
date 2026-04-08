import { Icon } from '@/components/Icon';
import type { ObserverPoint, ViewshedResult } from '@/types';

type Props = {
  observers: ObserverPoint[];
  selectedObserverId: string | null;
  viewsheds: Record<string, ViewshedResult>;
};

export function StatsCards({ observers, selectedObserverId, viewsheds }: Props) {
  const selected = selectedObserverId ? viewsheds[selectedObserverId] : null;
  const visibleArea = selected ? `${(selected.stats.visibleArea / 1_000_000).toFixed(2)} km²` : '0 km²';
  const hiddenArea = selected ? `${(selected.stats.hiddenArea / 1_000_000).toFixed(2)} km²` : '0 km²';
  const percentVisible = selected ? `${selected.stats.percentVisible.toFixed(1)}%` : '0%';

  return (
    <section className="inspector-section">
      <div className="section-header">
        <h2>Analysis Summary</h2>
      </div>
      <div className="stats-cards-grid">
        <article className="stats-card-primary">
          <span className="stats-card-label"><Icon name="spark" className="stats-card-icon" />Visible Area</span>
          <strong>{visibleArea}</strong>
          <div className="stats-card-subrow">
            <span>Percent Visible</span>
            <span className="stats-card-highlight">{percentVisible}</span>
          </div>
          <div className="stats-meter">
            <div
              className="stats-meter-fill"
              style={{ width: selected ? `${Math.max(0, Math.min(100, selected.stats.percentVisible))}%` : '0%' }}
            />
          </div>
        </article>

        <article className="stat-card stat-card-wide">
          <span>Hidden Area</span>
          <strong>{hiddenArea}</strong>
        </article>
      </div>
    </section>
  );
}
