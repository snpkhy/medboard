'use client';

import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link as MuiLink,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import {
  addCertificate,
  deleteCertificate,
  type Certificate,
} from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';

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
      setError('File must be 10MB or smaller.');
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Please enter a certificate title.');
      return;
    }
    if (!file) {
      setError('Please attach a PDF or image of the certificate.');
      return;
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
      setError(getErrorMessage(err, 'Failed to upload the certificate. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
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
    <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, mt: 3 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="h6" fontWeight={750}>
          Certificates & licenses
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<UploadFileRoundedIcon />}
          onClick={() => setDialogOpen(true)}
        >
          Add certificate
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Certificates are visible to employers reviewing your applications.
      </Typography>

      {certificates.length === 0 ? (
        <Box sx={{ py: 3, textAlign: 'center' }}>
          <Typography color="text.secondary" fontWeight={600}>
            No certificates yet. Add your diplomas, board certifications, or licenses.
          </Typography>
        </Box>
      ) : (
        <List disablePadding>
          {certificates.map((cert) => {
            const issued = formatDate(cert.issuedAt);
            const expires = formatDate(cert.expiresAt);
            const meta = [
              cert.issuer,
              issued ? `Issued ${issued}` : null,
              expires ? `Expires ${expires}` : null,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <ListItem
                key={cert.id}
                sx={{ px: 0, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={`Delete certificate ${cert.title}`}
                    disabled={deletingId === cert.id}
                    onClick={() => handleDelete(cert.id)}
                  >
                    {deletingId === cert.id ? (
                      <CircularProgress size={18} />
                    ) : (
                      <DeleteOutlineRoundedIcon />
                    )}
                  </IconButton>
                }
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <DescriptionOutlinedIcon color="action" />
                </ListItemIcon>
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
                        <Chip
                          icon={<VerifiedRoundedIcon />}
                          label="Verified"
                          size="small"
                          color="primary"
                          sx={{ fontWeight: 700 }}
                        />
                      )}
                    </Stack>
                  }
                  secondary={meta || cert.fileName}
                />
              </ListItem>
            );
          })}
        </List>
      )}

      <Dialog open={dialogOpen} onClose={() => !submitting && setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>Add a certificate</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Title *"
              placeholder="e.g. Board Certification in Cardiology"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <TextField
              label="Issuer"
              placeholder="e.g. American Board of Internal Medicine"
              fullWidth
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Issued"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={issuedAt}
                onChange={(e) => setIssuedAt(e.target.value)}
              />
              <TextField
                label="Expires"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </Stack>
            <Button
              component="label"
              variant="outlined"
              startIcon={<UploadFileRoundedIcon />}
              sx={{ justifyContent: 'flex-start', py: 1.5 }}
            >
              {file ? file.name : 'Attach PDF or image (max 10MB)'}
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept={ACCEPTED_TYPES}
                onChange={handleFileChange}
              />
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button disabled={submitting} onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            onClick={handleSubmit}
          >
            {submitting ? 'Uploading…' : 'Save certificate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
