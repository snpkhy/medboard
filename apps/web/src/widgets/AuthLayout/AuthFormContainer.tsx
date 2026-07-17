import Link from 'next/link';
import React from 'react';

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
  title: string;
  subtitle: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  children: React.ReactNode;
}

export default function AuthFormContainer({
  title,
  subtitle,
  switchPrompt,
  switchLabel,
  switchHref,
  children,
}: AuthFormContainerProps) {
  return (
    <ContainerRoot>
      <BackRow>
        <Link href="/" passHref style={{ textDecoration: 'none' }}>
          <BackLink component="span">
            <BackIcon />
            Back to home
          </BackLink>
        </Link>
      </BackRow>

      <TitleBlock>
        <Title variant="h2">{title}</Title>
        <Subtitle>{subtitle}</Subtitle>
      </TitleBlock>

      {children}

      <SwitchRow>
        <SwitchPrompt>{switchPrompt}</SwitchPrompt>
        <SwitchLink component={Link} href={switchHref}>
          {switchLabel}
        </SwitchLink>
      </SwitchRow>
    </ContainerRoot>
  );
}
