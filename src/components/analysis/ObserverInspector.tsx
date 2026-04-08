import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import type { ObserverPoint } from '@/types';

type Props = {
  observer: ObserverPoint | null;
  showVisibleOnly: boolean;
  combinedMode: boolean;
  onUpdate: (id: string, updates: Partial<ObserverPoint>) => void;
  onSetCombinedMode: (value: boolean) => void;
  onSetShowVisibleOnly: (value: boolean) => void;
};

export function ObserverInspector({
  observer,
  showVisibleOnly,
  combinedMode,
  onUpdate,
  onSetCombinedMode,
  onSetShowVisibleOnly,
}: Props) {
  if (!observer) {
    return (
      <section className="inspector-section">
        <p className="muted">Select an observer on the left or click the map to create one.</p>
      </section>
    );
  }

  const setNumber = (key: keyof ObserverPoint) => (event: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate(observer.id, { [key]: Number(event.target.value) });
  };

  return (
    <section className="inspector-section">
      <div className="section-header">
        <h2>Observer Controls</h2>
      </div>
      <div className="observer-hero">
        <div className="observer-hero-mark"><Icon name="observer" className="observer-hero-icon" /></div>
        <div>
          <strong>{observer.name}</strong>
          <div className="observer-hero-meta">{observer.lat.toFixed(5)}, {observer.lon.toFixed(5)}</div>
        </div>
      </div>
      <div className="form-grid observer-inspector-grid">
        <label className="field field-wide">
          <span>Name</span>
          <input value={observer.name} onChange={(event) => onUpdate(observer.id, { name: event.target.value })} />
        </label>
        <label className="field">
          <span>Longitude</span>
          <input type="number" step="0.000001" value={observer.lon} onChange={setNumber('lon')} />
        </label>
        <label className="field">
          <span>Latitude</span>
          <input type="number" step="0.000001" value={observer.lat} onChange={setNumber('lat')} />
        </label>
        <label className="field">
          <span>Observer Height (m)</span>
          <input type="number" step="0.1" value={observer.observerHeight} onChange={setNumber('observerHeight')} />
        </label>
        <label className="field">
          <span>Target Height (m)</span>
          <input type="number" step="0.1" value={observer.targetHeight} onChange={setNumber('targetHeight')} />
        </label>
        <label className="field field-wide">
          <span>Max Analysis Distance (m)</span>
          <input type="number" step="10" value={observer.maxDistance} onChange={setNumber('maxDistance')} />
        </label>
      </div>
      <div className="inspector-inline-options">
        <label className="toggle">
          <input type="checkbox" checked={showVisibleOnly} onChange={(event) => onSetShowVisibleOnly(event.target.checked)} />
          <span>Show only visible cells</span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={combinedMode} onChange={(event) => onSetCombinedMode(event.target.checked)} />
          <span>Combined coverage mode</span>
        </label>
      </div>
    </section>
  );
}
