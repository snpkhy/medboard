'use client';

import CloseIcon from '@mui/icons-material/Close';
import CollectionsIcon from '@mui/icons-material/Collections';
import DeleteIcon from '@mui/icons-material/Delete';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import {
  Badge,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  styled,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import { deleteAvatar, updateAvatar, type User } from '../../lib/api/users';
import { useToast } from '../../ui-kit/SnackbarProvider/SnackbarProvider';

import { AvatarCropDialog } from './AvatarCropDialog';
import { CameraCaptureDialog } from './CameraCaptureDialog';
import { IdentityAvatar } from './styled';

const UploadBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[2],
    color: theme.palette.text.secondary,
    width: 32,
    height: 32,
    borderRadius: '50%',
    padding: 0,
    '&:hover': {
      color: theme.palette.primary.main,
      backgroundColor: theme.palette.background.default,
    },
  },
}));

function getInitials(user: User): string {
  const first = user.firstName?.trim();
  const last = user.lastName?.trim();
  if (first && last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  }
  if (first) {
    return first.slice(0, 2).toUpperCase();
  }
  if (user.email) {
    return user.email.slice(0, 2).toUpperCase();
  }
  return 'U';
}

export function AvatarUpload({
  user,
  onUploadSuccess,
}: {
  user: User;
  onUploadSuccess: (url: string | null) => void;
}) {
  const { t } = useI18n();
  const inputRefFile = useRef<HTMLInputElement>(null);
  const inputRefCamera = useRef<HTMLInputElement>(null);

  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | null>(user.avatarUrl || null);
  useEffect(() => {
    setLocalAvatarUrl(user.avatarUrl || null);
  }, [user.avatarUrl]);

  const [isUploading, setIsUploading] = useState(false);
  const [cropDialogSrc, setCropDialogSrc] = useState<string | null>(null);
  const [cropMimeType, setCropMimeType] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isViewingAvatar, setIsViewingAvatar] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { toast } = useToast();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleTakePhoto = () => {
    handleMenuClose();
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      inputRefCamera.current?.click();
    } else {
      setIsCameraOpen(true);
    }
  };

  const handleChooseFile = () => {
    handleMenuClose();
    inputRefFile.current?.click();
  };

  const handleDeleteClick = () => {
    handleMenuClose();
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleteDialogOpen(false);
    setIsUploading(true);
    try {
      await deleteAvatar();
      setLocalAvatarUrl(null);
      onUploadSuccess(null);
      toast(t('avatarUpload.deleteSuccess') || 'Profile picture deleted successfully', 'success');
    } catch (err) {
      console.warn(err);
      toast(t('avatarUpload.deleteError') || 'Failed to delete profile picture', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast(t('avatarUpload.sizeError') || 'Image must be less than 5MB', 'error');
      return;
    }

    // Read the file as a DataURL to display in the crop dialog
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCropDialogSrc(reader.result as string);
        setCropMimeType('image/jpeg'); // We'll convert to JPEG for upload
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.warn(err);
      toast(t('avatarUpload.readError') || 'Failed to read file', 'error');
    }

    // Clear input so selecting the same file works again
    if (inputRefFile.current) {
      inputRefFile.current.value = '';
    }
    if (inputRefCamera.current) {
      inputRefCamera.current.value = '';
    }
  };

  const handleCropComplete = async (croppedImageBase64: string) => {
    setCropDialogSrc(null);
    setIsUploading(true);
    try {
      const res = await updateAvatar({
        base64Image: croppedImageBase64,
        mimeType: cropMimeType || 'image/jpeg',
      });
      // Add a cache buster only on the frontend to force image reload,
      // without storing it in the DB URL.
      const urlWithBuster = `${res.avatarUrl}?v=${Date.now()}`;
      setLocalAvatarUrl(urlWithBuster);
      onUploadSuccess(urlWithBuster);
      toast(t('avatarUpload.uploadSuccess') || 'Profile picture updated successfully', 'success');
    } catch (err) {
      console.warn(err);
      toast(t('avatarUpload.uploadError') || 'Failed to upload profile picture', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <input
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        ref={inputRefFile}
        onChange={handleFileChange}
      />
      <input
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        ref={inputRefCamera}
        onChange={handleFileChange}
      />

      <UploadBadge
        overlap="circular"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        badgeContent={
          <IconButton
            size="small"
            disabled={isUploading}
            onClick={handleMenuClick}
            sx={{ width: 32, height: 32 }}
          >
            <PhotoCameraIcon fontSize="small" />
          </IconButton>
        }
      >
        <IdentityAvatar
          src={localAvatarUrl || undefined}
          sx={{ opacity: isUploading ? 0.5 : 1, cursor: localAvatarUrl ? 'pointer' : 'default' }}
          onClick={() => {
            if (localAvatarUrl) {
              setIsViewingAvatar(true);
            }
          }}
        >
          {!localAvatarUrl && getInitials(user)}
        </IdentityAvatar>
      </UploadBadge>

      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleTakePhoto}>
          <ListItemIcon>
            <PhotoCameraIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('avatarUpload.takePhoto')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleChooseFile}>
          <ListItemIcon>
            <CollectionsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('avatarUpload.uploadImage') || 'Upload image'}</ListItemText>
        </MenuItem>
        {localAvatarUrl && (
          <MenuItem onClick={handleDeleteClick}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText sx={{ color: 'error.main' }}>
              {t('avatarUpload.deletePhoto')}
            </ListItemText>
          </MenuItem>
        )}
      </Menu>

      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {t('avatarUpload.deleteConfirmTitle') || 'Delete profile photo?'}
        </DialogTitle>
        <DialogContent>
          {t('avatarUpload.confirmDelete') ||
            'Are you sure you want to delete your profile photo? This action cannot be undone.'}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setIsDeleteDialogOpen(false)} color="inherit">
            {t('common.cancel') || 'Cancel'}
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" autoFocus>
            {t('common.delete') || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {isUploading && (
        <CircularProgress
          size={32}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginTop: '-16px',
            marginLeft: '-16px',
            pointerEvents: 'none',
          }}
        />
      )}

      {cropDialogSrc && (
        <AvatarCropDialog
          open={!!cropDialogSrc}
          imageSrc={cropDialogSrc}
          onClose={() => setCropDialogSrc(null)}
          onCropComplete={handleCropComplete}
        />
      )}

      {isCameraOpen && (
        <CameraCaptureDialog
          open={isCameraOpen}
          onClose={() => setIsCameraOpen(false)}
          onCapture={(dataUrl) => {
            setIsCameraOpen(false);
            setCropDialogSrc(dataUrl);
            setCropMimeType('image/jpeg');
          }}
        />
      )}

      {isViewingAvatar && localAvatarUrl && (
        <Dialog
          open={isViewingAvatar}
          onClose={() => setIsViewingAvatar(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ m: 0, p: 2 }}>
            <IconButton
              aria-label={t('common.close') || 'close'}
              onClick={() => setIsViewingAvatar(false)}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent
            sx={{ p: 0, display: 'flex', justifyContent: 'center', backgroundColor: '#000' }}
          >
            <img
              src={localAvatarUrl}
              alt={t('avatarUpload.profileAlt') || 'Profile'}
              style={{ width: '100%', height: 'auto', maxHeight: '80vh', objectFit: 'contain' }}
            />
          </DialogContent>
        </Dialog>
      )}
    </Box>
  );
}
