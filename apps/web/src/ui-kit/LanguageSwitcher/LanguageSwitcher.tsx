'use client';

import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import { useState } from 'react';

import { LOCALES, LOCALE_LABELS, type Locale } from '../../i18n/config';
import { useI18n } from '../../i18n/I18nProvider';

interface LanguageSwitcherProps {
  size?: 'small' | 'medium';
}

export function LanguageSwitcher({ size = 'medium' }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const choose = (next: Locale) => {
    setLocale(next);
    setAnchorEl(null);
  };

  return (
    <>
      <Tooltip title={t('common.language')}>
        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label={t('common.language')}
          aria-haspopup="true"
          size={size}
          color="inherit"
        >
          <TranslateRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {LOCALES.map((l) => (
          <MenuItem key={l} selected={l === locale} onClick={() => choose(l)}>
            <ListItemIcon>{l === locale && <CheckRoundedIcon fontSize="small" />}</ListItemIcon>
            <ListItemText>{LOCALE_LABELS[l]}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
