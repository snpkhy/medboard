'use client';

import Link from 'next/link';

import { useI18n } from '../../i18n/I18nProvider';
import { Logo } from '../../ui-kit/Logo';

import {
  AuthorBadge,
  AuthorName,
  BrandBlock,
  Copyright,
  FooterLink,
  Inner,
  LinkRow,
  Root,
} from './styled';

export function Footer() {
  const { t } = useI18n();

  const footerLinks = [
    { label: t('footer.privacy'), href: '/privacy' },
    { label: t('footer.terms'), href: '/terms' },
    { label: t('footer.trustSafety'), href: '/terms#trust' },
  ] as const;

  return (
    <Root component="footer">
      <Inner maxWidth="xl">
        <BrandBlock>
          <Logo size={24} />
          <Copyright variant="body2">
            {t('footer.copyright')}
            <AuthorBadge component="span">
              {' · '}
              {t('footer.createdBy')} <AuthorName component="span">Vlad Sapozhnyk</AuthorName>
            </AuthorBadge>
          </Copyright>
        </BrandBlock>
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
