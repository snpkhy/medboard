'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { type ChatMessage, type ConversationDetail } from '@medboard/shared-types';

import {
  fetchConversation,
  markConversationRead,
  sendMessage as sendMessageApi,
  subscribeToMessages,
} from '../../lib/api/chats';
import { getErrorMessage } from '../../lib/errors';
import { getWsClient } from '../../lib/graphql/ws-client';

const PAGE_SIZE = 50;

export interface UseChatResult {
  conversation: Omit<ConversationDetail, 'messages'> | null;
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  sending: boolean;
  send: (body: string) => Promise<void>;
  hasMore: boolean;
  loadingOlder: boolean;
  loadOlder: () => Promise<void>;
}

export function useChat(conversationId: string): UseChatResult {
  const [conversation, setConversation] = useState<UseChatResult['conversation']>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const seenIds = useRef(new Set<string>());
  const loadingOlderRef = useRef(false);
  // Tracks the conversation the hook is currently bound to, so async results
  // that resolve after the user switched chats can be discarded.
  const activeConversationRef = useRef(conversationId);

  const append = useCallback((message: ChatMessage) => {
    if (seenIds.current.has(message.id)) return;
    seenIds.current.add(message.id);
    setMessages((prev) => [...prev, message]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    activeConversationRef.current = conversationId;
    seenIds.current = new Set();
    setLoading(true);
    setError(null);
    setMessages([]);
    setHasMore(false);

    const mergeLatestPage = (page: ChatMessage[], markRead: boolean) => {
      const oldestFirst = [...page].reverse();
      oldestFirst.forEach((m) => seenIds.current.add(m.id));
      setMessages((live) => {
        const fromPage = new Set(oldestFirst.map((m) => m.id));
        return [...oldestFirst, ...live.filter((m) => !fromPage.has(m.id))];
      });
      if (markRead) void markConversationRead(conversationId);
    };

    fetchConversation(conversationId, { limit: PAGE_SIZE })
      .then((detail) => {
        if (cancelled) return;
        const { messages: page, ...rest } = detail;
        setConversation(rest);
        setHasMore(page.length >= PAGE_SIZE);
        mergeLatestPage(page, true);
      })
      // Via getErrorMessage, like the rest of the app: raw GraphQL/Nest text
      // ("Forbidden resource", request URLs, Prisma detail) must not reach the UI.
      .catch((err) => !cancelled && setError(getErrorMessage(err, 'Failed to load chat')))
      .finally(() => !cancelled && setLoading(false));

    const unsubscribe = subscribeToMessages(conversationId, (message) => {
      append(message);
      void markConversationRead(conversationId);
    });

    let firstConnect = true;
    const offConnected = getWsClient().on('connected', () => {
      if (firstConnect) {
        firstConnect = false;
        return;
      }
      fetchConversation(conversationId, { limit: PAGE_SIZE })
        .then((detail) => {
          if (!cancelled) mergeLatestPage(detail.messages, true);
        })
        .catch(() => undefined);
    });

    return () => {
      cancelled = true;
      unsubscribe();
      offConnected();
    };
  }, [conversationId, append]);

  const loadOlder = useCallback(async () => {
    if (loadingOlderRef.current) return;
    const oldest = messages.find((m) => !m.id.startsWith('optimistic-'));
    if (!oldest) return;
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    try {
      const detail = await fetchConversation(conversationId, {
        before: oldest.id,
        limit: PAGE_SIZE,
      });
      // The user may have switched to another conversation while this was in
      // flight — discard the page so it isn't spliced into the wrong thread.
      if (activeConversationRef.current !== conversationId) return;
      setHasMore(detail.messages.length >= PAGE_SIZE);
      const olderFirst = [...detail.messages].reverse().filter((m) => !seenIds.current.has(m.id));
      olderFirst.forEach((m) => seenIds.current.add(m.id));
      if (olderFirst.length > 0) {
        setMessages((prev) => [...olderFirst, ...prev]);
      }
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  }, [conversationId, messages]);

  const send = useCallback(
    async (body: string) => {
      const trimmed = body.trim();
      if (!trimmed || !conversation) return;
      setSending(true);
      const optimistic: ChatMessage = {
        id: `optimistic-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        conversationId,
        senderId: `not-${conversation.counterpartId}`,
        body: trimmed,
        readAt: null,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);
      try {
        const real = await sendMessageApi(conversationId, trimmed);
        setMessages((prev) => {
          if (seenIds.current.has(real.id)) {
            return prev.filter((m) => m.id !== optimistic.id);
          }
          seenIds.current.add(real.id);
          return prev.map((m) => (m.id === optimistic.id ? real : m));
        });
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        throw err;
      } finally {
        setSending(false);
      }
    },
    [conversationId, conversation],
  );

  return {
    conversation,
    messages,
    loading,
    error,
    sending,
    send,
    hasMore,
    loadingOlder,
    loadOlder,
  };
}
