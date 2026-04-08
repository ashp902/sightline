import { Button } from '@/components/Button';

type Props = {
  appVersion: string;
  onImportDem: () => void;
  onLoadSample: () => void;
  onSaveProject: () => void;
  onLoadProject: () => void;
  onExportScreenshot: () => void;
};

export function AppHeader(props: Props) {
  return (
    <header className="app-header">
      <div>
        <div className="eyebrow">Sightline Studio</div>
        <h1>Terrain visibility analysis</h1>
      </div>
      <div className="toolbar">
        <Button kind="primary" onClick={props.onImportDem}>Import GeoTIFF</Button>
        <Button onClick={props.onLoadSample}>Load Sample DEM</Button>
        <Button onClick={props.onSaveProject}>Save Project</Button>
        <Button onClick={props.onLoadProject}>Load Project</Button>
        <Button onClick={props.onExportScreenshot}>Export Screenshot</Button>
        <span className="version-tag">v{props.appVersion}</span>
      </div>
    </header>
  );
}
