'use client';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { useAuthContext } from '../../application/auth/AuthProvider';
import { useI18n } from '../../i18n/I18nProvider';
import { deleteAccount } from '../../lib/api/users';
import { SectionCard } from '../ProfileForm/styled';

export function DeleteAccountSection() {
  const { t } = useI18n();
  const { logout } = useAuthContext();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    try {
      await deleteAccount();
      await logout();
    } catch (err) {
      console.error('Failed to delete account:', err);
      setError(t('account.deleteAccountError'));
      setLoading(false);
    }
  };

  return (
    <SectionCard variant="outlined" sx={{ borderColor: 'error.main', mt: 4 }}>
      <Typography variant="h6" fontWeight={750} color="error.main" gutterBottom>
        {t('account.deleteAccountTitle')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('account.deleteAccountSubtitle')}
      </Typography>
      
      <Button
        variant="contained"
        color="error"
        onClick={() => setOpen(true)}
      >
        {t('account.deleteAccount')}
      </Button>

      <Dialog open={open} onClose={() => !loading && setOpen(false)}>
        <DialogTitle color="error.main">{t('account.deleteAccountTitle')}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2, fontWeight: 500 }}>
            {t('account.deleteAccountConfirm')}
          </DialogContentText>
          <DialogContentText color="text.secondary">
            {t('account.deleteAccountWarning')}
          </DialogContentText>
          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={loading} color="inherit">
            {t('common.cancel')}
          </Button>
          <Button onClick={handleDelete} disabled={loading} color="error" variant="contained">
            {loading ? t('common.loading') : t('account.deleteAccountButton')}
          </Button>
        </DialogActions>
      </Dialog>
    </SectionCard>
  );
}
