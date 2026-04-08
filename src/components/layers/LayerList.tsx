import { useState } from 'react';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import type { DemDataset, ObserverPoint, ViewshedResult } from '@/types';

type Props = {
  dem: DemDataset | null;
  observers: ObserverPoint[];
  viewsheds: Record<string, ViewshedResult>;
  selectedObserverId: string | null;
  onSelectObserver: (id: string) => void;
  onComputeObserver: (id: string) => void;
  onUpdateObserver: (id: string, updates: Partial<ObserverPoint>) => void;
  onToggleViewshed: (id: string) => void;
  onDeleteObserver: (id: string) => void;
  showVisibleOnly: boolean;
  combinedMode: boolean;
  onSetCombinedMode: (value: boolean) => void;
  onSetShowVisibleOnly: (value: boolean) => void;
};

export function LayerList({
  dem,
  observers,
  viewsheds,
  selectedObserverId,
  onSelectObserver,
  onComputeObserver,
  onUpdateObserver,
  onToggleViewshed,
  onDeleteObserver,
  showVisibleOnly,
  combinedMode,
  onSetCombinedMode,
  onSetShowVisibleOnly,
}: Props) {
  const [editingObserverId, setEditingObserverId] = useState<string | null>(null);

  return (
    <>
      <section className="panel-section observer-list-section">
        <div className="section-header">
          <h2>Observer Points</h2>
          <span className="version-chip">{observers.length}</span>
        </div>
        <div className="observer-list">
          {observers.length === 0 ? (
            <p className="layer-empty-note">Click on the map to add an observer once a DEM is loaded.</p>
          ) : observers.map((observer) => {
            const stats = viewsheds[observer.id]?.stats;
            const editing = editingObserverId === observer.id;
            const setNumber = (key: keyof ObserverPoint) => (event: React.ChangeEvent<HTMLInputElement>) => {
              onUpdateObserver(observer.id, { [key]: Number(event.target.value) });
            };
            return (
              <div
                key={observer.id}
                className={`observer-row ${selectedObserverId === observer.id ? 'selected' : ''}`}
              >
                <button
                  className="observer-row-main"
                  type="button"
                  onClick={() => onSelectObserver(observer.id)}
                >
                  <div className="observer-row-header">
                    <div className="observer-row-heading">
                      <div className="observer-row-title observer-row-title-stack">
                        <strong>{observer.name}</strong>
                        <span>{observer.maxDistance.toFixed(0)} m</span>
                      </div>
                      <div className={`observer-status-pill ${stats ? 'observer-status-pill-ready' : 'observer-status-pill-pending'}`}>
                        <span className="observer-status-dot" />
                        {stats ? `${stats.percentVisible.toFixed(1)}% visible` : 'Pending analysis'}
                      </div>
                    </div>
                    <div className="observer-row-tools">
                      <button
                        className="observer-tool-button"
                        type="button"
                        aria-label={observer.showViewshed ? 'Hide viewshed' : 'Show viewshed'}
                        onClick={(event) => {
                          event.stopPropagation();
                          onToggleViewshed(observer.id);
                        }}
                      >
                        <Icon name={observer.showViewshed ? 'hidden' : 'visible'} className="toolbar-icon" />
                      </button>
                      <button
                        className="observer-tool-button"
                        type="button"
                        aria-label="Edit observer"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectObserver(observer.id);
                          setEditingObserverId((current) => (current === observer.id ? null : observer.id));
                        }}
                      >
                        <Icon name="edit" className="toolbar-icon" />
                      </button>
                      <button
                        className="observer-tool-button observer-tool-button-danger"
                        type="button"
                        aria-label="Delete observer"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteObserver(observer.id);
                        }}
                      >
                        <Icon name="close" className="toolbar-icon" />
                      </button>
                    </div>
                  </div>
                  <div className="observer-row-meta">
                    <span>Lat {observer.lat.toFixed(4)},</span>
                    <span>Lon {observer.lon.toFixed(4)}</span>
                  </div>
                  <div className="observer-row-submeta">
                    <span>Range {observer.maxDistance.toFixed(0)} m</span>
                    <span>Eye {observer.observerHeight.toFixed(1)} m</span>
                  </div>
                </button>
                <div className="observer-row-actions">
                  <Button
                    className="observer-compute-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onComputeObserver(observer.id);
                    }}
                  >
                    Compute
                  </Button>
                </div>
                {editing ? (
                  <div className="observer-inline-editor">
                    <div className="form-grid observer-inline-grid">
                      <label className="field field-wide">
                        <span>Name</span>
                        <input value={observer.name} onChange={(event) => onUpdateObserver(observer.id, { name: event.target.value })} />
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
                        <span>Max Distance (m)</span>
                        <input type="number" step="10" value={observer.maxDistance} onChange={setNumber('maxDistance')} />
                      </label>
                    </div>
                    <div className="observer-inline-toggles">
                      <label className="toggle">
                        <input type="checkbox" checked={showVisibleOnly} onChange={(event) => onSetShowVisibleOnly(event.target.checked)} />
                        <span>Show only visible cells</span>
                      </label>
                      <label className="toggle">
                        <input type="checkbox" checked={combinedMode} onChange={(event) => onSetCombinedMode(event.target.checked)} />
                        <span>Combined coverage mode</span>
                      </label>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
