import { Root } from './styled';

interface MonogramProps {
  name: string;
  size?: number;
  radius?: number;
}

export function Monogram({ name, size = 48, radius }: MonogramProps) {
  const letters = name
    .split(' ')
    .filter((w) => /[A-Za-z]/.test(w[0] ?? ''))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <Root size={size} radius={radius}>
      {letters}
    </Root>
  );
}
