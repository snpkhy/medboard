'use client';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Slider,
  Typography,
} from '@mui/material';
import React, { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';
import { type Area } from 'react-easy-crop';

import { useI18n } from '../../i18n/I18nProvider';

import getCroppedImg from './cropImage';

export interface AvatarCropDialogProps {
  open: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onCropComplete: (croppedImageBase64: string) => void;
}

export function AvatarCropDialog({
  open,
  imageSrc,
  onClose,
  onCropComplete,
}: AvatarCropDialogProps) {
  const { t } = useI18n();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    try {
      setIsProcessing(true);
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, 0);
      // croppedImage is "data:image/jpeg;base64,..."
      // extract just the base64 part for consistency with what we have
      const base64Data = croppedImage.split(',')[1];
      onCropComplete(base64Data);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsProcessing(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={isProcessing ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('avatarUpload.cropPicture')}</DialogTitle>
      <DialogContent sx={{ p: 0, position: 'relative', height: 400, bgcolor: '#333' }}>
        {imageSrc && (
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onCropComplete={handleCropComplete}
            onZoomChange={setZoom}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', px: 3, pb: 2, pt: 2 }}>
        <Box sx={{ px: 2, display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {t('avatarUpload.zoom')}
          </Typography>
          <Slider
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby={t('avatarUpload.zoom')}
            onChange={(_e, zoom) => setZoom(Number(zoom))}
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} disabled={isProcessing} color="inherit">
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave} disabled={isProcessing} variant="contained" color="primary">
            {t('common.save')}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
