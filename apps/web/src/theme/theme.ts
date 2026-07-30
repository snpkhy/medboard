'use client';

import type { PaletteMode } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import type { Shadows, Theme } from '@mui/material/styles';

import { inter } from './font';

export type ThemeMode = PaletteMode;

// Semantic brand tokens for the recurring hand-picked hexes used across styled
// components. Defining them per-mode lets those surfaces flip with the theme
// instead of staying light. Access via theme.palette.brand.*.
declare module '@mui/material/styles' {
  interface Palette {
    brand: {
      canvas: string;
      surface: string;
      tint: string;
      tintText: string;
      muted: string;
      hover: string;
      borderStrong: string;
    };
  }
  interface PaletteOptions {
    brand?: Palette['brand'];
  }
}

const lightShadows: Shadows = [
  'none',
  '0 1px 2px rgba(30,50,80,0.06), 0 1px 3px rgba(30,50,80,0.05)',
  '0 2px 6px rgba(30,50,80,0.06), 0 8px 24px rgba(30,50,80,0.06)',
  '0 4px 12px rgba(30,50,80,0.08), 0 1px 3px rgba(30,50,80,0.04)',
  '0 12px 40px rgba(27,52,97,0.12), 0 2px 8px rgba(27,52,97,0.06)',
  ...Array(20).fill('0 2px 4px rgba(0,0,0,0.1)'),
] as Shadows;

// Deeper, higher-contrast shadows read better on a dark canvas.
const darkShadows: Shadows = [
  'none',
  '0 1px 2px rgba(0,0,0,0.4), 0 1px 3px rgba(0,0,0,0.3)',
  '0 2px 6px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.4)',
  '0 4px 12px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.3)',
  '0 12px 40px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)',
  ...Array(20).fill('0 2px 4px rgba(0,0,0,0.5)'),
] as Shadows;

const lightPalette = {
  mode: 'light' as const,
  primary: { main: '#2B4C7E', dark: '#1D3461', light: '#3E6BAF', contrastText: '#fff' },
  secondary: { main: '#1D3461', dark: '#142543', light: '#2B4C7E' },
  background: { default: '#F6F8FB', paper: '#FFFFFF' },
  text: { primary: '#1E2A3A', secondary: '#556A82' },
  success: { main: '#2E8B57', light: '#E8F5E9' },
  warning: { main: '#C8A02B', light: '#FFF8E1' },
  error: { main: '#C45C3A', light: '#FBE9E7' },
  divider: '#E2E8F0',
  brand: {
    canvas: '#F6F8FB',
    surface: '#FFFFFF',
    tint: '#EDF2F9',
    tintText: '#1D3461',
    muted: '#8896A6',
    hover: '#F8FAFC',
    borderStrong: '#A0AEC0',
  },
};

const darkPalette = {
  mode: 'dark' as const,
  primary: { main: '#5286CE', dark: '#3E6BAF', light: '#7BA3E0', contrastText: '#0B1119' },
  secondary: { main: '#7BA3E0', dark: '#5286CE', light: '#A9C4EC' },
  background: { default: '#0E1420', paper: '#161E2E' },
  text: { primary: '#E7EDF5', secondary: '#9DAABD' },
  success: { main: '#4FB37C', light: '#16301F' },
  warning: { main: '#D8B23E', light: '#332B12' },
  error: { main: '#E07A56', light: '#331C15' },
  divider: '#2A3648',
  brand: {
    canvas: '#0E1420',
    surface: '#161E2E',
    tint: '#1E2A3E',
    tintText: '#A9C4EC',
    muted: '#8A98AC',
    hover: '#1C2536',
    borderStrong: '#3D4C63',
  },
};

export function createAppTheme(mode: ThemeMode): Theme {
  const palette = mode === 'dark' ? darkPalette : lightPalette;
  return createTheme({
    palette,
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: inter.style.fontFamily,
      // clamp() scales headings down on small screens — MUI defaults (h3 = 48px)
      // are desktop-only sizes and look enormous on mobile.
      h1: {
        fontWeight: 800,
        letterSpacing: '-0.035em',
        lineHeight: 1.05,
        fontSize: 'clamp(2.25rem, 1.5rem + 3vw, 3.5rem)',
      },
      h2: {
        fontWeight: 800,
        letterSpacing: '-0.03em',
        lineHeight: 1.1,
        fontSize: 'clamp(1.875rem, 1.35rem + 2.2vw, 2.75rem)',
      },
      h3: {
        fontWeight: 800,
        letterSpacing: '-0.025em',
        lineHeight: 1.15,
        fontSize: 'clamp(1.625rem, 1.25rem + 1.6vw, 2.25rem)',
      },
      h4: {
        fontWeight: 800,
        letterSpacing: '-0.02em',
        lineHeight: 1.2,
        fontSize: 'clamp(1.375rem, 1.15rem + 1vw, 1.75rem)',
      },
      h5: {
        fontWeight: 750,
        letterSpacing: '-0.015em',
        fontSize: 'clamp(1.125rem, 1.05rem + 0.4vw, 1.3125rem)',
      },
      h6: { fontWeight: 750, letterSpacing: '-0.01em', fontSize: '1.125rem' },
      subtitle1: { fontWeight: 650, fontSize: '1rem' },
      subtitle2: { fontWeight: 650, fontSize: '0.875rem' },
      body1: { fontSize: '1rem', lineHeight: 1.6 },
      body2: { fontSize: '0.875rem', lineHeight: 1.55 },
      button: { fontWeight: 650, textTransform: 'none' as const },
    },
    shadows: mode === 'dark' ? darkShadows : lightShadows,
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 999, padding: '10px 20px', fontWeight: 650, fontSize: '0.9375rem' },
          sizeLarge: { padding: '14px 26px', fontSize: '1rem' },
          sizeSmall: { padding: '7px 14px', fontSize: '0.8125rem' },
          contained: {
            boxShadow:
              '0 1px 0 rgba(255,255,255,0.15) inset, 0 1px 2px rgba(30,50,80,0.06), 0 1px 3px rgba(30,50,80,0.05)',
          },
          outlined: ({ theme }) => ({
            borderColor: theme.palette.divider,
            '&:hover': {
              borderColor: theme.palette.brand.borderStrong,
              backgroundColor: theme.palette.brand.hover,
            },
          }),
        },
      },
      MuiCard: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 18,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: theme.shadows[1],
          }),
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 650, fontSize: '0.8125rem', borderRadius: 8 },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { borderRadius: 18, backgroundImage: 'none' },
        },
      },
    },
  });
}

// Default light theme kept as a named export for any non-toggling usage/tests.
export const theme = createAppTheme('light');
