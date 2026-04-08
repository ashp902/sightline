import type { SVGProps } from 'react';

type IconName =
  | 'import'
  | 'export'
  | 'save'
  | 'folder'
  | 'sample'
  | 'map'
  | 'layers'
  | 'edit'
  | 'analysis'
  | 'observer'
  | 'close'
  | 'spark'
  | 'visible'
  | 'hidden'
  | 'status';

type Props = SVGProps<SVGSVGElement> & {
  name: IconName;
};

export function Icon({ name, ...props }: Props) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  };

  switch (name) {
    case 'import':
      return (
        <svg {...common}>
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'export':
      return (
        <svg {...common}>
          <path d="M12 4v12" />
          <path d="m17 11-5 5-5-5" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'save':
      return (
        <svg {...common}>
          <path d="M5 4h11l3 3v13H5z" />
          <path d="M8 4v6h8" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case 'folder':
      return (
        <svg {...common}>
          <path d="M3 7h6l2 2h10v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <path d="M3 7V6a2 2 0 0 1 2-2h4l2 2" />
        </svg>
      );
    case 'sample':
      return (
        <svg {...common}>
          <path d="M4 18 10 6l4 8 2-4 4 8" />
          <path d="M3 20h18" />
        </svg>
      );
    case 'map':
      return (
        <svg {...common}>
          <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
          <path d="M9 4v14" />
          <path d="M15 6v14" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...common}>
          <path d="m12 4 8 4-8 4-8-4 8-4Z" />
          <path d="m4 12 8 4 8-4" />
          <path d="m4 16 8 4 8-4" />
        </svg>
      );
    case 'edit':
      return (
        <svg {...common}>
          <path d="M3 21h4l11-11a2 2 0 0 0-4-4L3 17v4Z" />
          <path d="m13.5 6.5 4 4" />
        </svg>
      );
    case 'analysis':
      return (
        <svg {...common}>
          <path d="M4 19h16" />
          <path d="M7 15V9" />
          <path d="M12 15V5" />
          <path d="M17 15v-3" />
        </svg>
      );
    case 'observer':
      return (
        <svg {...common}>
          <circle cx="12" cy="10" r="3" />
          <path d="M6 20a6 6 0 0 1 12 0" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M6 6 18 18" />
          <path d="M18 6 6 18" />
        </svg>
      );
    case 'spark':
      return (
        <svg {...common}>
          <path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z" />
        </svg>
      );
    case 'visible':
      return (
        <svg {...common}>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'hidden':
      return (
        <svg {...common}>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.7a3 3 0 0 0 4.2 4.2" />
          <path d="M9.9 5.1A11.5 11.5 0 0 1 12 5c6.5 0 10 7 10 7a19 19 0 0 1-3.1 3.9" />
          <path d="M6.2 6.3A18.3 18.3 0 0 0 2 12s3.5 7 10 7c1.5 0 2.9-.3 4.1-.8" />
        </svg>
      );
    case 'status':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
      );
  }
}
