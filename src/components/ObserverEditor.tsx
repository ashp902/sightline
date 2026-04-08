import { Button } from '@/components/Button';
import type { ObserverPoint } from '@/types';

type Props = {
  observer: ObserverPoint | null;
  onUpdate: (id: string, updates: Partial<ObserverPoint>) => void;
  onCompute: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ObserverEditor({ observer, onUpdate, onCompute, onDuplicate, onDelete }: Props) {
  if (!observer) {
    return (
      <section className="panel-section">
        <div className="section-header">
          <h2>Observer</h2>
        </div>
        <p className="muted">Select or place an observer point to edit its settings.</p>
      </section>
    );
  }

  const numberField = (label: string, key: keyof ObserverPoint, step = '0.000001') => (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        value={observer[key] as number}
        step={step}
        onChange={(event) => onUpdate(observer.id, { [key]: Number(event.target.value) })}
      />
    </label>
  );

  return (
    <section className="panel-section">
      <div className="section-header">
        <h2>Observer Settings</h2>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Name</span>
          <input value={observer.name} onChange={(event) => onUpdate(observer.id, { name: event.target.value })} />
        </label>
        {numberField('Longitude', 'lon')}
        {numberField('Latitude', 'lat')}
        {numberField('Observer Height (m)', 'observerHeight', '0.1')}
        {numberField('Target Height (m)', 'targetHeight', '0.1')}
        {numberField('Max Distance (m)', 'maxDistance', '10')}
      </div>
      <div className="button-row">
        <Button kind="primary" onClick={onCompute}>Compute Viewshed</Button>
        <Button onClick={() => onDuplicate(observer.id)}>Duplicate</Button>
        <Button kind="danger" onClick={() => onDelete(observer.id)}>Delete</Button>
      </div>
    </section>
  );
}
