import { Button } from '@/components/Button';
import type { ObserverPoint, ViewshedResult } from '@/types';

type Props = {
  observers: ObserverPoint[];
  selectedObserverId: string | null;
  viewsheds: Record<string, ViewshedResult>;
  combinedMode: boolean;
  showVisibleOnly: boolean;
  onSetCombinedMode: (value: boolean) => void;
  onSetShowVisibleOnly: (value: boolean) => void;
  onExportMask: () => void;
  onExportOverlay: () => void;
};

export function StatsPanel({
  observers,
  selectedObserverId,
  viewsheds,
  combinedMode,
  showVisibleOnly,
  onSetCombinedMode,
  onSetShowVisibleOnly,
  onExportMask,
  onExportOverlay,
}: Props) {
  const selected = selectedObserverId ? viewsheds[selectedObserverId] : null;

  return (
    <aside className="details-panel">
      <section className="panel-section">
        <div className="section-header">
          <h2>Results</h2>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <span>Visible Area</span>
            <strong>{selected ? `${(selected.stats.visibleArea / 1_000_000).toFixed(2)} km²` : '0 km²'}</strong>
          </div>
          <div className="stat-card">
            <span>Hidden Area</span>
            <strong>{selected ? `${(selected.stats.hiddenArea / 1_000_000).toFixed(2)} km²` : '0 km²'}</strong>
          </div>
          <div className="stat-card">
            <span>Percent Visible</span>
            <strong>{selected ? `${selected.stats.percentVisible.toFixed(1)}%` : '0%'}</strong>
          </div>
          <div className="stat-card">
            <span>Observers</span>
            <strong>{observers.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel-section">
        <div className="section-header">
          <h2>Overlay Controls</h2>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={showVisibleOnly} onChange={(event) => onSetShowVisibleOnly(event.target.checked)} />
          <span>Show only visible cells</span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={combinedMode} onChange={(event) => onSetCombinedMode(event.target.checked)} />
          <span>Combined coverage mode</span>
        </label>
        <div className="button-row">
          <Button onClick={onExportMask} disabled={!selected}>Export Mask JSON</Button>
          <Button onClick={onExportOverlay} disabled={!selected}>Export Overlay PNG</Button>
        </div>
      </section>
    </aside>
  );
}
