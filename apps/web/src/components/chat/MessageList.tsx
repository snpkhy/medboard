'use client';

import { Box, CircularProgress, Typography } from '@mui/material';
import { useEffect, useLayoutEffect, useRef } from 'react';

import { type ChatMessage } from '@medboard/shared-types';

import { formatTime } from './chat-format';

const NEAR_BOTTOM_PX = 120;
const LOAD_OLDER_TRIGGER_PX = 60;

interface MessageListProps {
  messages: ChatMessage[];
  counterpartId: string;
  hasMore?: boolean;
  loadingOlder?: boolean;
  onLoadOlder?: () => void;
}

export function MessageList({
  messages,
  counterpartId,
  hasMore = false,
  loadingOlder = false,
  onLoadOlder,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const firstIdRef = useRef<string | null>(null);
  const prependHeightRef = useRef<number | null>(null);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    nearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
    if (el.scrollTop < LOAD_OLDER_TRIGGER_PX && hasMore && !loadingOlder && onLoadOlder) {
      prependHeightRef.current = el.scrollHeight;
      onLoadOlder();
    }
  };

  useLayoutEffect(() => {
    const el = containerRef.current;
    const firstId = messages[0]?.id ?? null;
    const prepended =
      firstIdRef.current !== null && firstId !== null && firstId !== firstIdRef.current;
    if (el && prepended && prependHeightRef.current !== null) {
      el.scrollTop += el.scrollHeight - prependHeightRef.current;
    }
    prependHeightRef.current = null;
    firstIdRef.current = firstId;
  }, [messages]);

  useEffect(() => {
    if (nearBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  return (
    <Box
      ref={containerRef}
      onScroll={handleScroll}
      sx={{ flex: 1, overflowY: 'auto', px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      {loadingOlder && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
          <CircularProgress size={18} />
        </Box>
      )}
      {messages.map((m) => {
        const mine = m.senderId !== counterpartId;
        const pending = m.id.startsWith('optimistic-');
        return (
          <Box key={m.id} sx={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
            <Box
              sx={{
                maxWidth: '70%',
                px: 1.75,
                py: 1.1,
                borderRadius: 3,
                borderBottomRightRadius: mine ? 6 : 24,
                borderBottomLeftRadius: mine ? 24 : 6,
                bgcolor: mine ? 'primary.main' : '#F1F5F9',
                color: mine ? '#fff' : 'text.primary',
                opacity: pending ? 0.6 : 1,
                transition: 'opacity 0.15s ease-in-out',
              }}
            >
              <Typography sx={{ fontSize: '0.9375rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {m.body}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  mt: 0.25,
                  textAlign: 'right',
                  color: mine ? 'rgba(255,255,255,0.7)' : 'text.secondary',
                }}
              >
                {pending ? 'Sending…' : formatTime(m.createdAt)}
              </Typography>
            </Box>
          </Box>
        );
      })}
      <div ref={bottomRef} />
    </Box>
  );
}
