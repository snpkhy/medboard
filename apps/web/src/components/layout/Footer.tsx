import { Box, Container, Typography } from '@mui/material';
import Link from 'next/link';

import { Logo } from '../ui/Logo';

const footerLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Trust & safety', href: '/terms#trust' },
] as const;

export function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        mt: 8,
        py: 4,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container
        maxWidth="xl"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2.25,
          justifyContent: 'space-between',
          alignItems: 'center',
          px: { xs: 2.25, md: 3.5 },
        }}
      >
        <Logo size={24} />
        <Typography
          variant="body2"
          sx={{ color: '#8896A6', fontSize: 13 }}
        >
          © 2026 Medboard, Inc. · Built for healthcare hiring.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            color: '#8896A6',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {footerLinks.map(({ label, href }) => (
            <Typography
              key={href}
              component={Link}
              href={href}
              sx={{
                fontSize: 'inherit',
                fontWeight: 'inherit',
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': { color: 'text.primary' },
              }}
            >
              {label}
            </Typography>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
