import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';

type Props = {
  open: boolean;
  demName: string | null;
  hasViewshed: boolean;
  onClose: () => void;
  onExportScreenshot: () => void;
  onExportMask: () => void;
  onExportOverlay: () => void;
};

export function ExportModal({
  open,
  demName,
  hasViewshed,
  onClose,
  onExportScreenshot,
  onExportMask,
  onExportOverlay,
}: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="export-modal glass-panel" role="dialog" aria-modal="true" aria-labelledby="export-modal-title" onClick={(event) => event.stopPropagation()}>
        <div className="export-modal-header">
          <div>
            <div className="sidebar-badge">Export Results</div>
            <h2 id="export-modal-title">Export analysis outputs</h2>
            <p>{demName ? `Current DEM: ${demName}` : 'Choose a format and export the current workspace state.'}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close export modal">
            <Icon name="close" className="toolbar-icon" />
          </button>
        </div>

        <div className="export-actions-grid">
          <button className="export-option-card" type="button" onClick={onExportScreenshot}>
            <Icon name="export" className="export-card-icon" />
            <strong>PNG Screenshot</strong>
            <span>Capture the current map frame and layout.</span>
          </button>
          <button className="export-option-card" type="button" onClick={onExportMask} disabled={!hasViewshed}>
            <Icon name="layers" className="export-card-icon" />
            <strong>Mask JSON</strong>
            <span>Export the visible and hidden raster mask with metadata.</span>
          </button>
          <button className="export-option-card" type="button" onClick={onExportOverlay} disabled={!hasViewshed}>
            <Icon name="map" className="export-card-icon" />
            <strong>Overlay PNG</strong>
            <span>Export the red/green viewshed overlay as a PNG.</span>
          </button>
        </div>

        <div className="export-modal-note">
          <strong>Current wiring</strong>
          <span>Screenshot, mask JSON, and overlay PNG use the app’s existing export logic. Additional formats can be added later without changing this modal shell.</span>
        </div>

        <div className="export-modal-footer">
          <Button kind="ghost" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
