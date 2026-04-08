type Props = {
  visible: boolean;
  message: string;
  progress?: number;
  detail?: string;
};

export function LoadingOverlay({ visible, message, progress, detail }: Props) {
  if (!visible) {
    return null;
  }
  return (
    <div className="loading-overlay">
      <div className="spinner" />
      <div className="loading-copy">
        <strong>{message}</strong>
        {detail ? <div className="loading-detail">{detail}</div> : null}
        {typeof progress === 'number' ? (
          <div className="progress-block">
            <div className="progress-label">{Math.max(0, Math.min(100, Math.round(progress)))}%</div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
