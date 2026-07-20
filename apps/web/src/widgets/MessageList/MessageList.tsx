'use client';

import { CircularProgress } from '@mui/material';
import { useEffect, useLayoutEffect, useRef } from 'react';

import { type ChatMessage } from '@medboard/shared-types';

import { formatTime } from './chat-format';
import { BodyText, Bubble, MessageRow, OlderSpinnerRow, ScrollArea, TimeStamp } from './styled';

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
    <ScrollArea ref={containerRef} onScroll={handleScroll}>
      {loadingOlder && (
        <OlderSpinnerRow>
          <CircularProgress size={18} />
        </OlderSpinnerRow>
      )}
      {messages.map((m) => {
        const mine = m.senderId !== counterpartId;
        const pending = m.id.startsWith('optimistic-');
        return (
          <MessageRow key={m.id} mine={mine}>
            <Bubble mine={mine} pending={pending}>
              <BodyText>{m.body}</BodyText>
              <TimeStamp mine={mine}>{pending ? 'Sending…' : formatTime(m.createdAt)}</TimeStamp>
            </Bubble>
          </MessageRow>
        );
      })}
      <div ref={bottomRef} />
    </ScrollArea>
  );
}
