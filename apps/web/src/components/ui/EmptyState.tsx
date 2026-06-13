import { Button, Paper, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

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
    <Paper
      variant="outlined"
      sx={{ p: compact ? 5 : 8, textAlign: 'center', borderRadius: 4, bgcolor: 'background.paper' }}
    >
      {icon && (
        <Typography component="div" sx={{ color: 'text.disabled', mb: 1.5, '& svg': { fontSize: compact ? 44 : 52 } }}>
          {icon}
        </Typography>
      )}
      <Typography variant={compact ? 'subtitle1' : 'h6'} fontWeight={750} gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: actionLabel ? 3 : 0, maxWidth: 420, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {actionLabel &&
        (actionHref ? (
          <Button component={Link} href={actionHref} variant="contained" color="primary" sx={{ borderRadius: 999, px: 3.5, fontWeight: 700 }}>
            {actionLabel}
          </Button>
        ) : (
          <Button onClick={onAction} variant="contained" color="primary" sx={{ borderRadius: 999, px: 3.5, fontWeight: 700 }}>
            {actionLabel}
          </Button>
        ))}
    </Paper>
  );
}
