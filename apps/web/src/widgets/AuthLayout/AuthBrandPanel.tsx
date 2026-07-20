'use client';

import React from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import HeroCards from '../HeroCards';
import TrustBadge from '../TrustBadge';

import {
  BrandMark,
  BrandName,
  BrandRow,
  GlowMid,
  GlowTop,
  Headline,
  HeadlineBlock,
  PanelContent,
  PanelDescription,
  PanelRoot,
} from './styled';

export type AuthMode = 'login' | 'register';

interface AuthBrandPanelProps {
  mode?: AuthMode;
}

export default function AuthBrandPanel({ mode = 'login' }: AuthBrandPanelProps) {
  const { t } = useI18n();
  const copy =
    mode === 'register'
      ? { headline: t('auth.brandRegisterHeadline'), description: t('auth.brandRegisterDesc') }
      : { headline: t('auth.brandLoginHeadline'), description: t('auth.brandLoginDesc') };
  return (
    <PanelRoot>
      <GlowTop />
      <GlowMid />

      <PanelContent>
        <BrandRow>
          <BrandMark>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 1.5V10.5M1.5 6H10.5"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </BrandMark>
          <BrandName>Medboard</BrandName>
        </BrandRow>

        <HeadlineBlock>
          <Headline variant="h1">{copy.headline}</Headline>

          <PanelDescription>{copy.description}</PanelDescription>

          <HeroCards />
        </HeadlineBlock>

        <TrustBadge />
      </PanelContent>
    </PanelRoot>
  );
}
