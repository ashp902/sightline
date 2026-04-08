import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  controls?: ReactNode;
  legend?: ReactNode;
  plain?: boolean;
};

export function MapWorkspace({ children, controls, legend, plain = false }: Props) {
  return (
    <main className={plain ? 'workspace-stage workspace-stage-plain' : 'workspace-stage glass-panel'}>
      {plain ? null : <div className="workspace-stage-vignette" />}
      {plain ? null : <div className="workspace-stage-glow workspace-stage-glow-left" />}
      {plain ? null : <div className="workspace-stage-glow workspace-stage-glow-right" />}
      {children}
      {controls}
      {legend}
    </main>
  );
}
