import { Button } from '@/components/Button';
import type { ObserverPoint, ViewshedResult } from '@/types';

type Props = {
  observers: ObserverPoint[];
  viewsheds: Record<string, ViewshedResult>;
  selectedObserverId: string | null;
  onSelect: (id: string) => void;
  onToggleViewshed: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ObserverList({ observers, viewsheds, selectedObserverId, onSelect, onToggleViewshed, onDelete }: Props) {
  return (
    <section className="panel-section observer-list-section">
      <div className="section-header">
        <h2>Observers</h2>
        <span className="pill">{observers.length}</span>
      </div>
      <div className="observer-list">
        {observers.map((observer) => {
          const stats = viewsheds[observer.id]?.stats;
          return (
            <div
              key={observer.id}
              className={`observer-card ${selectedObserverId === observer.id ? 'selected' : ''}`}
              onClick={() => onSelect(observer.id)}
            >
              <div className="observer-card-header">
                <strong>{observer.name}</strong>
                <span>{observer.maxDistance.toFixed(0)} m</span>
              </div>
              <div className="observer-card-meta">
                <span>{observer.lat.toFixed(5)}, {observer.lon.toFixed(5)}</span>
                <span>{stats ? `${stats.percentVisible.toFixed(1)}% visible` : 'No analysis yet'}</span>
              </div>
              <div className="button-row">
                <Button
                  className="compact"
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleViewshed(observer.id);
                  }}
                >
                  {observer.showViewshed ? 'Hide Layer' : 'Show Layer'}
                </Button>
                <Button
                  kind="danger"
                  className="compact"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(observer.id);
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
