import React from 'react';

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

const BRAND_COPY: Record<AuthMode, { headline: string; description: string }> = {
  login: {
    headline: 'Welcome back to Medboard.',
    description:
      'Pick up right where you left off — your matches, messages, and applications are waiting.',
  },
  register: {
    headline: 'Where healthcare careers begin.',
    description:
      'Join 46,000+ verified clinicians and 2,400+ clinics hiring with transparency.',
  },
};

interface AuthBrandPanelProps {
  mode?: AuthMode;
}

export default function AuthBrandPanel({ mode = 'login' }: AuthBrandPanelProps) {
  const copy = BRAND_COPY[mode];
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
