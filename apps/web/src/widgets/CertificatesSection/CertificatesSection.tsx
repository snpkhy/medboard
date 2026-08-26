'use client';

import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  Link as MuiLink,
  List,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import { addCertificate, deleteCertificate, type Certificate } from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';

import {
  AddDialogActions,
  AddDialogTitle,
  CertListItem,
  CertListItemIcon,
  EmptyBox,
  ErrorAlert,
  FormStack,
  HeaderRow,
  SectionHint,
  SectionPaper,
  UploadButton,
  VerifiedChip,
} from './styled';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = 'application/pdf,image/jpeg,image/png,image/webp';

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function CertificatesSection({ certificates }: { certificates: Certificate[] }) {
  const { t } = useI18n();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issuedAt, setIssuedAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setIssuer('');
    setIssuedAt('');
    setExpiresAt('');
    setFile(null);
    setError(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    if (selected && selected.size > MAX_FILE_BYTES) {
      setError(t('certificates.fileTooLarge'));
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError(t('certificates.enterTitle'));
      return;
    }
    if (!file) {
      setError(t('certificates.attachRequired'));
      return;
    }

    if (issuedAt) {
      const today = new Date().toISOString().split('T')[0];
      if (issuedAt > today) {
        setError(t('certificates.issuedInFuture'));
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    try {
      const fileBase64 = await fileToBase64(file);
      await addCertificate({
        title: title.trim(),
        issuer: issuer.trim() || undefined,
        issuedAt: issuedAt || undefined,
        expiresAt: expiresAt || undefined,
        fileName: file.name,
        mimeType: file.type,
        fileBase64,
      });
      setDialogOpen(false);
      resetForm();
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, t('certificates.uploadFailed')));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setConfirmId(null);
    setDeletingId(id);
    try {
      await deleteCertificate(id);
      router.refresh();
    } catch {
      // Keep the row; the next refresh will reconcile.
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <SectionPaper variant="outlined">
      <HeaderRow direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h6" fontWeight={750}>
          {t('certificates.title')}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<UploadFileRoundedIcon />}
          onClick={() => setDialogOpen(true)}
        >
          {t('certificates.add')}
        </Button>
      </HeaderRow>
      <SectionHint variant="body2" color="text.secondary">
        {t('certificates.subtitle')}
      </SectionHint>

      {certificates.length === 0 ? (
        <EmptyBox>
          <Typography color="text.secondary" fontWeight={600}>
            {t('certificates.empty')}
          </Typography>
        </EmptyBox>
      ) : (
        <List disablePadding>
          {certificates.map((cert) => {
            const issued = formatDate(cert.issuedAt);
            const expires = formatDate(cert.expiresAt);
            const meta = [
              cert.issuer,
              issued ? t('certificates.issuedOn', { date: issued }) : null,
              expires ? t('certificates.expiresOn', { date: expires }) : null,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <CertListItem
                key={cert.id}
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={t('certificates.deleteAria', { title: cert.title })}
                    disabled={deletingId === cert.id}
                    onClick={() => setConfirmId(cert.id)}
                  >
                    {deletingId === cert.id ? (
                      <CircularProgress size={18} />
                    ) : (
                      <DeleteOutlineRoundedIcon />
                    )}
                  </IconButton>
                }
              >
                <CertListItemIcon>
                  <DescriptionOutlinedIcon color="action" />
                </CertListItemIcon>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <MuiLink
                        href={cert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        fontWeight={700}
                        underline="hover"
                        color="text.primary"
                      >
                        {cert.title}
                      </MuiLink>
                      {cert.verified && (
                        <VerifiedChip
                          icon={<VerifiedRoundedIcon />}
                          label={t('certificates.verified')}
                          size="small"
                          color="primary"
                        />
                      )}
                    </Stack>
                  }
                  secondary={meta || cert.fileName}
                />
              </CertListItem>
            );
          })}
        </List>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => !submitting && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <AddDialogTitle>{t('certificates.dialogTitle')}</AddDialogTitle>
        <DialogContent>
          {error && <ErrorAlert severity="error">{error}</ErrorAlert>}
          <FormStack spacing={2}>
            <TextField
              label={`${t('certificates.fieldTitle')} *`}
              placeholder={t('certificates.fieldTitlePlaceholder')}
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <TextField
              label={t('certificates.issuer')}
              placeholder={t('certificates.issuerPlaceholder')}
              fullWidth
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('certificates.issued')}
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                inputProps={{ max: new Date().toISOString().split('T')[0] }}
                value={issuedAt}
                onChange={(e) => setIssuedAt(e.target.value)}
              />
              <TextField
                label={t('certificates.expires')}
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </Stack>
            <UploadButton
              component="label"
              variant="outlined"
              startIcon={<UploadFileRoundedIcon />}
            >
              {file ? file.name : t('certificates.attach')}
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept={ACCEPTED_TYPES}
                onChange={handleFileChange}
              />
            </UploadButton>
          </FormStack>
        </DialogContent>
        <AddDialogActions>
          <Button disabled={submitting} onClick={() => setDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            onClick={handleSubmit}
          >
            {submitting ? t('certificates.uploading') : t('certificates.saveCertificate')}
          </Button>
        </AddDialogActions>
      </Dialog>

      <Dialog open={confirmId !== null} onClose={() => setConfirmId(null)} fullWidth maxWidth="xs">
        <AddDialogTitle>{t('certificates.deleteConfirmTitle')}</AddDialogTitle>
        <DialogContent>
          <Typography color="text.secondary">{t('certificates.deleteConfirmBody')}</Typography>
        </DialogContent>
        <AddDialogActions>
          <Button onClick={() => setConfirmId(null)}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => confirmId && handleDelete(confirmId)}
          >
            {t('common.delete')}
          </Button>
        </AddDialogActions>
      </Dialog>
    </SectionPaper>
  );
}
