import { Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

import { ActionButton, Description, IconSlot, Root } from './styled';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  size?: 'large' | 'compact';
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  size = 'large',
}: EmptyStateProps) {
  const compact = size === 'compact';
  return (
    <Root variant="outlined" compact={compact}>
      {icon && (
        <IconSlot component="div" compact={compact}>
          {icon}
        </IconSlot>
      )}
      <Typography variant={compact ? 'subtitle1' : 'h6'} fontWeight={750} gutterBottom>
        {title}
      </Typography>
      {description && (
        <Description variant="body2" color="text.secondary" hasAction={!!actionLabel}>
          {description}
        </Description>
      )}
      {actionLabel &&
        (actionHref ? (
          <ActionButton component={Link} href={actionHref} variant="contained" color="primary">
            {actionLabel}
          </ActionButton>
        ) : (
          <ActionButton onClick={onAction} variant="contained" color="primary">
            {actionLabel}
          </ActionButton>
        ))}
    </Root>
  );
}
