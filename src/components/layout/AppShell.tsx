import type { ReactNode } from 'react';

type Props = {
  leftSidebar: ReactNode;
  rightInspector: ReactNode;
  centerTop?: ReactNode;
  centerBottom?: ReactNode;
  children: ReactNode;
  errorBanner?: ReactNode;
};

export function AppShell({ leftSidebar, rightInspector, centerTop, centerBottom, children, errorBanner }: Props) {
  return (
    <div className="studio-shell">
      <div className="studio-chrome" />
      <div className="studio-noise" />
      {errorBanner ? <div className="studio-error-slot">{errorBanner}</div> : null}
      <div className="studio-workspace">
        <div className="studio-left-slot">{leftSidebar}</div>
        <div className="studio-center-slot">
          {centerTop ? <div className="studio-center-top">{centerTop}</div> : null}
          <div className="studio-center-main">{children}</div>
          {centerBottom ? <div className="studio-center-bottom">{centerBottom}</div> : null}
        </div>
        <div className="studio-right-slot">{rightInspector}</div>
      </div>
    </div>
  );
}
