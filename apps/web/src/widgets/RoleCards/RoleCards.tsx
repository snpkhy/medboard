"use client";

import React from 'react';

import type { SignUpRole } from '../../domain/auth/credentials.schema';
import { useI18n } from '../../i18n/I18nProvider';

import {
  DoctorIcon,
  EmployerIcon,
  RoleCardButton,
  RoleDescription,
  RoleIconBox,
  RoleTitle,
  Root,
  SelectedCheckIcon,
} from './styled';

interface RoleCardsProps {
  value: SignUpRole;
  onChange: (role: SignUpRole) => void;
}

export function RoleCards({ value, onChange }: RoleCardsProps) {
  const { t } = useI18n();

  const roleOptions: {
    role: SignUpRole;
    title: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      role: 'DOCTOR',
      title: t('auth.roleDoctorTitle'),
      description: t('auth.roleDoctorDesc'),
      icon: <DoctorIcon />,
    },
    {
      role: 'EMPLOYER',
      title: t('auth.roleEmployerTitle'),
      description: t('auth.roleEmployerDesc'),
      icon: <EmployerIcon />,
    },
  ];

  return (
    <Root>
      {roleOptions.map((option) => {
        const selected = option.role === value;
        return (
          <RoleCardButton
            key={option.role}
            onClick={() => onChange(option.role)}
            aria-pressed={selected}
            selected={selected}
          >
            <RoleIconBox selected={selected}>{option.icon}</RoleIconBox>
            <RoleTitle>{option.title}</RoleTitle>
            <RoleDescription>{option.description}</RoleDescription>
            <SelectedCheckIcon selected={selected} />
          </RoleCardButton>
        );
      })}
    </Root>
  );
}
