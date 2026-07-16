'use client';

import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { Box, IconButton, TextField } from '@mui/material';
import { useState } from 'react';

interface MessageInputProps {
  onSend: (body: string) => Promise<void>;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [value, setValue] = useState('');

  const submit = async () => {
    const body = value.trim();
    if (!body || disabled) return;
    setValue('');
    try {
      await onSend(body);
    } catch {
      setValue(body);
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', px: 2.5, py: 1.75, borderTop: '1px solid', borderColor: 'divider' }}>
      <TextField
        fullWidth
        multiline
        maxRows={6}
        size="small"
        placeholder="Write a message…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            void submit();
          }
        }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: '#F8FAFC' } }}
      />
      <IconButton
        color="primary"
        aria-label="Send message"
        onClick={() => void submit()}
        disabled={disabled || !value.trim()}
        sx={{ width: 42, height: 42 }}
      >
        <SendRoundedIcon sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  );
}
