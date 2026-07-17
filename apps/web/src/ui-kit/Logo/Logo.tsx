import Link from 'next/link';

import { Mark, Root, Wordmark } from './styled';

interface LogoProps {
  size?: number;
  light?: boolean;
  withText?: boolean;
}

export function Logo({ size = 26, light = false, withText = true }: LogoProps) {
  const ink = light ? '#fff' : '#1D3461';
  return (
    <Root component={Link} href="/">
      <Mark size={size} light={light}>
        <svg
          width={size * 0.6}
          height={size * 0.6}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4Z" fill="#fff" />
        </svg>
      </Mark>
      {withText && (
        <Wordmark component="span" size={size} ink={ink}>
          Medboard
        </Wordmark>
      )}
    </Root>
  );
}
