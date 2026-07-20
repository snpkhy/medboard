'use client';

import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { IconButton, Tooltip } from '@mui/material';

import { useI18n } from '../../i18n/I18nProvider';
import { useColorMode } from '../../theme/ColorModeProvider';

interface ThemeToggleProps {
  size?: 'small' | 'medium';
}

export function ThemeToggle({ size = 'medium' }: ThemeToggleProps) {
  const { mode, toggleMode } = useColorMode();
  const { t } = useI18n();
  const nextIsDark = mode === 'light';
  const label = `${t('common.theme')}: ${nextIsDark ? t('common.darkMode') : t('common.lightMode')}`;

  return (
    <Tooltip title={label}>
      <IconButton onClick={toggleMode} aria-label={label} size={size} color="inherit">
        {mode === 'dark' ? (
          <LightModeRoundedIcon fontSize="small" />
        ) : (
          <DarkModeRoundedIcon fontSize="small" />
        )}
      </IconButton>
    </Tooltip>
  );
}
