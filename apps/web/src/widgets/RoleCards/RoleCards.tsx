"use client";

import React from 'react';

import type { SignUpRole } from '../../domain/auth/credentials.schema';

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

const ROLE_OPTIONS: {
  role: SignUpRole;
  title: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'DOCTOR',
    title: "I'm a professional",
    description: 'Find shifts & roles',
    icon: <DoctorIcon />,
  },
  {
    role: 'EMPLOYER',
    title: "I'm hiring",
    description: 'Clinic or hospital',
    icon: <EmployerIcon />,
  },
];

interface RoleCardsProps {
  value: SignUpRole;
  onChange: (role: SignUpRole) => void;
}

export function RoleCards({ value, onChange }: RoleCardsProps) {
  return (
    <Root>
      {ROLE_OPTIONS.map((option) => {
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
