'use client';

import Link from 'next/link';
import React from 'react';

import { useI18n } from '../../i18n/I18nProvider';

import {
  BackIcon,
  BackLink,
  BackRow,
  ContainerRoot,
  Subtitle,
  SwitchLink,
  SwitchPrompt,
  SwitchRow,
  Title,
  TitleBlock,
} from './styled';

interface AuthFormContainerProps {
  /** i18n key for the form title. */
  titleKey: string;
  /** i18n key for the form subtitle. */
  subtitleKey: string;
  /** i18n key for the switch prompt (e.g. "New to Medboard?"). */
  switchPromptKey: string;
  /** i18n key for the switch link label. */
  switchLabelKey: string;
  switchHref: string;
  children: React.ReactNode;
}

export default function AuthFormContainer({
  titleKey,
  subtitleKey,
  switchPromptKey,
  switchLabelKey,
  switchHref,
  children,
}: AuthFormContainerProps) {
  const { t } = useI18n();

  return (
    <ContainerRoot>
      <BackRow>
        <Link href="/" passHref style={{ textDecoration: 'none' }}>
          <BackLink component="span">
            <BackIcon />
            {t('auth.backToHome')}
          </BackLink>
        </Link>
      </BackRow>

      <TitleBlock>
        <Title variant="h2">{t(titleKey)}</Title>
        <Subtitle>{t(subtitleKey)}</Subtitle>
      </TitleBlock>

      {children}

      <SwitchRow>
        <SwitchPrompt>{t(switchPromptKey)}</SwitchPrompt>
        <SwitchLink component={Link} href={switchHref}>
          {t(switchLabelKey)}
        </SwitchLink>
      </SwitchRow>
    </ContainerRoot>
  );
}
