'use client';

import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { useState } from 'react';

import { Input, Root, SendButton } from './styled';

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
    <Root>
      <Input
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
      />
      <SendButton
        color="primary"
        aria-label="Send message"
        onClick={() => void submit()}
        disabled={disabled || !value.trim()}
      >
        <SendRoundedIcon />
      </SendButton>
    </Root>
  );
}
