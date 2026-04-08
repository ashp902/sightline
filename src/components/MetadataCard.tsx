import type { DemMetadata } from '@/types';

type Props = {
  metadata: DemMetadata | null;
};

export function MetadataCard({ metadata }: Props) {
  if (!metadata) {
    return null;
  }

  return (
    <section className="panel-section">
      <div className="section-header">
        <h2>DEM Metadata</h2>
      </div>
      <dl className="metadata-grid">
        <div>
          <dt>File</dt>
          <dd>{metadata.fileName}</dd>
        </div>
        <div>
          <dt>Dimensions</dt>
          <dd>{metadata.width} x {metadata.height}</dd>
        </div>
        <div>
          <dt>Resolution</dt>
          <dd>{metadata.resolutionX.toFixed(6)}, {metadata.resolutionY.toFixed(6)}</dd>
        </div>
        <div>
          <dt>CRS</dt>
          <dd>{metadata.crs.label}</dd>
        </div>
        <div>
          <dt>Bounds</dt>
          <dd>{metadata.boundsLonLat.minX.toFixed(5)}, {metadata.boundsLonLat.minY.toFixed(5)} to {metadata.boundsLonLat.maxX.toFixed(5)}, {metadata.boundsLonLat.maxY.toFixed(5)}</dd>
        </div>
        <div>
          <dt>NoData</dt>
          <dd>{metadata.noDataValue ?? 'None'}</dd>
        </div>
      </dl>
    </section>
  );
}
