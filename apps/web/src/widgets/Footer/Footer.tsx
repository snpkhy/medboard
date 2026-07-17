import Link from 'next/link';

import { Logo } from '../../ui-kit/Logo';

import { Copyright, FooterLink, Inner, LinkRow, Root } from './styled';

const footerLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Trust & safety', href: '/terms#trust' },
] as const;

export function Footer() {
  return (
    <Root component="footer">
      <Inner maxWidth="xl">
        <Logo size={24} />
        <Copyright variant="body2">
          © 2026 Medboard, Inc. · Built for healthcare hiring.
        </Copyright>
        <LinkRow>
          {footerLinks.map(({ label, href }) => (
            <FooterLink key={href} component={Link} href={href}>
              {label}
            </FooterLink>
          ))}
        </LinkRow>
      </Inner>
    </Root>
  );
}
