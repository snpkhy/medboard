'use client';

import CloseIcon from '@mui/icons-material/Close';
import CollectionsIcon from '@mui/icons-material/Collections';
import DeleteIcon from '@mui/icons-material/Delete';
import FolderIcon from '@mui/icons-material/Folder';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import {
  Badge,
  Box,
  CircularProgress,
  Dialog,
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
import { useToast } from '../../ui-kit/SnackbarProvider/SnackbarProvider';

import { deleteAvatar, updateAvatar, type User } from '../../lib/api/users';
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
  onUploadSuccess: (url: string) => void;
}) {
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

  const handleDeletePhoto = async () => {
    handleMenuClose();
    if (!confirm('Are you sure you want to delete your profile photo?')) return;

    setIsUploading(true);
    try {
      const res = await deleteAvatar();
      setLocalAvatarUrl(null);
      onUploadSuccess('');
      toast('Profile picture deleted successfully', 'success');
    } catch (err) {
      console.error(err);
      toast('Failed to delete profile picture', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast('Image must be less than 5MB', 'error');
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
      console.error(err);
      toast('Failed to read file', 'error');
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
      setLocalAvatarUrl(res.avatarUrl);
      onUploadSuccess(res.avatarUrl);
      toast('Profile picture updated successfully', 'success');
    } catch (err) {
      console.error(err);
      toast('Failed to upload profile picture', 'error');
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
          <ListItemText>Take a photo</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleChooseFile}>
          <ListItemIcon>
            <CollectionsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Choose from gallery</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleChooseFile}>
          <ListItemIcon>
            <FolderIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Choose from files</ListItemText>
        </MenuItem>
        {localAvatarUrl && (
          <MenuItem onClick={handleDeletePhoto}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText sx={{ color: 'error.main' }}>Delete photo</ListItemText>
          </MenuItem>
        )}
      </Menu>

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
              aria-label="close"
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
              alt="Profile"
              style={{ width: '100%', height: 'auto', maxHeight: '80vh', objectFit: 'contain' }}
            />
          </DialogContent>
        </Dialog>
      )}
    </Box>
  );
}
