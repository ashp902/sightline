import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'ghost' | 'danger' }>;

export function Button({ children, className = '', kind = 'secondary', ...props }: Props) {
  return (
    <button
      className={`button button-${kind} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
