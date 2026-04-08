import { Icon } from '@/components/Icon';

type Props = {
  visible: boolean;
};

export function Legend({ visible }: Props) {
  if (!visible) {
    return null;
  }

  return (
    <div className="map-legend glass-panel">
      <div className="section-header">
        <h2>Legend</h2>
      </div>
      <div className="legend-row">
        <span className="legend-swatch legend-swatch-visible"><Icon name="visible" className="legend-icon" /></span>
        <span>Visible terrain</span>
      </div>
      <div className="legend-row">
        <span className="legend-swatch legend-swatch-hidden"><Icon name="hidden" className="legend-icon" /></span>
        <span>Hidden terrain</span>
      </div>
    </div>
  );
}
