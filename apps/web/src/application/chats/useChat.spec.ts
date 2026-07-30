import { act, renderHook, waitFor } from '@testing-library/react';

import { ChatMessage, ConversationDetail } from '@medboard/shared-types';

import {
  fetchConversation,
  markConversationRead,
  sendMessage,
  subscribeToMessages,
} from '../../lib/api/chats';
import { getWsClient } from '../../lib/graphql/ws-client';

import { useChat } from './useChat';

jest.mock('../../lib/api/chats');
jest.mock('../../lib/graphql/ws-client');

const mockFetch = fetchConversation as jest.MockedFunction<typeof fetchConversation>;
const mockSend = sendMessage as jest.MockedFunction<typeof sendMessage>;
const mockMarkRead = markConversationRead as jest.MockedFunction<typeof markConversationRead>;
const mockSubscribe = subscribeToMessages as jest.MockedFunction<typeof subscribeToMessages>;
const mockGetWsClient = getWsClient as jest.MockedFunction<typeof getWsClient>;

const CONV_ID = 'conv-1';
const COUNTERPART = 'counterpart-1';

let liveHandler: ((m: ChatMessage) => void) | null = null;

function message(id: string, overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id,
    conversationId: CONV_ID,
    senderId: COUNTERPART,
    body: `body-${id}`,
    readAt: null,
    createdAt: '2026-06-13T10:00:00.000Z',
    ...overrides,
  };
}

// fetchConversation returns the page newest-first (matches the GraphQL API).
function detail(messages: ChatMessage[], id = CONV_ID): ConversationDetail {
  return {
    id,
    applicationId: 'app-1',
    jobId: 'job-1',
    jobTitle: 'Cardiologist',
    counterpartId: COUNTERPART,
    counterpartName: 'Dr. Smith',
    messages,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  liveHandler = null;

  mockSubscribe.mockImplementation((_conversationId, onMessage) => {
    liveHandler = onMessage;
    return jest.fn();
  });

  // getWsClient().on('connected', cb) returns an unsubscribe fn and never fires here.
  mockGetWsClient.mockReturnValue({
    on: jest.fn().mockReturnValue(jest.fn()),
  } as unknown as ReturnType<typeof getWsClient>);

  mockMarkRead.mockResolvedValue(true);
});

describe('useChat — initial load', () => {
  it('reverses the newest-first page to oldest-first', async () => {
    // Page arrives newest-first: m3, m2, m1.
    mockFetch.mockResolvedValueOnce(detail([message('m3'), message('m2'), message('m1')]));

    const { result } = renderHook(() => useChat(CONV_ID));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'm2', 'm3']);
    expect(result.current.conversation?.counterpartId).toBe(COUNTERPART);
    expect(mockMarkRead).toHaveBeenCalledWith(CONV_ID);
  });

  it('shows a friendly fallback instead of technical error text', async () => {
    // "network down" is infrastructure detail: getErrorMessage drops it so the
    // chat cannot leak backend internals into the UI.
    mockFetch.mockRejectedValueOnce(new Error('network down'));

    const { result } = renderHook(() => useChat(CONV_ID));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Failed to load chat');
  });

  it('still surfaces a meaningful business message', async () => {
    mockFetch.mockRejectedValueOnce(new Error('This conversation was archived'));

    const { result } = renderHook(() => useChat(CONV_ID));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('This conversation was archived');
  });

  it('does not leak an authorization error', async () => {
    mockFetch.mockRejectedValueOnce(
      Object.assign(new Error('Forbidden resource'), {
        response: {
          errors: [{ message: 'Forbidden resource', extensions: { code: 'FORBIDDEN' } }],
        },
      }),
    );

    const { result } = renderHook(() => useChat(CONV_ID));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Failed to load chat');
  });
});

describe('useChat — live subscription', () => {
  it('appends a live message once and dedups repeats', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m1')]));

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      liveHandler?.(message('live-1', { body: 'incoming' }));
    });
    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'live-1']);

    // Same id again: must not duplicate.
    act(() => {
      liveHandler?.(message('live-1', { body: 'incoming' }));
    });
    expect(result.current.messages.filter((m) => m.id === 'live-1')).toHaveLength(1);
  });
});

describe('useChat — send', () => {
  it('appends an optimistic message then reconciles to the real one', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m1')]));

    let resolveSend!: (m: ChatMessage) => void;
    mockSend.mockImplementation(
      () =>
        new Promise<ChatMessage>((resolve) => {
          resolveSend = resolve;
        }),
    );

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));

    let sendPromise: Promise<void>;
    act(() => {
      sendPromise = result.current.send('hello there');
    });

    // Optimistic message present and pending.
    await waitFor(() => expect(result.current.sending).toBe(true));
    const optimistic = result.current.messages.find((m) => m.id.startsWith('optimistic-'));
    expect(optimistic?.body).toBe('hello there');
    expect(result.current.messages).toHaveLength(2);

    await act(async () => {
      resolveSend(message('real-1', { body: 'hello there', senderId: 'me' }));
      await sendPromise;
    });

    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'real-1']);
    expect(result.current.messages.some((m) => m.id.startsWith('optimistic-'))).toBe(false);
    expect(result.current.sending).toBe(false);
  });

  it('rolls back the optimistic message and rethrows on failure', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m1')]));
    mockSend.mockRejectedValueOnce(new Error('send failed'));

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await expect(
      act(async () => {
        await result.current.send('doomed message');
      }),
    ).rejects.toThrow('send failed');

    expect(result.current.messages.map((m) => m.id)).toEqual(['m1']);
    expect(result.current.messages.some((m) => m.id.startsWith('optimistic-'))).toBe(false);
    expect(result.current.sending).toBe(false);
  });

  it('does nothing for an empty/whitespace body', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m1')]));

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.send('   ');
    });

    expect(mockSend).not.toHaveBeenCalled();
    expect(result.current.messages).toHaveLength(1);
  });
});

describe('useChat — loadOlder', () => {
  it('prepends older messages, oldest-first', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m3'), message('m2')]));

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.messages.map((m) => m.id)).toEqual(['m2', 'm3']);

    // Older page (newest-first): m2 (already seen — must be deduped), m1, m0.
    mockFetch.mockResolvedValueOnce(detail([message('m2'), message('m1'), message('m0')]));

    await act(async () => {
      await result.current.loadOlder();
    });

    // m2 is filtered out by the seen-ids guard; only the genuinely older ones prepend.
    expect(result.current.messages.map((m) => m.id)).toEqual(['m0', 'm1', 'm2', 'm3']);
    expect(result.current.messages.filter((m) => m.id === 'm2')).toHaveLength(1);
  });

  it('is a no-op while already loading older', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m2')]));

    const { result } = renderHook(() => useChat(CONV_ID));
    await waitFor(() => expect(result.current.loading).toBe(false));

    // First loadOlder hangs; second call must early-return without re-fetching.
    let resolveOlder!: (d: ConversationDetail) => void;
    mockFetch.mockImplementationOnce(
      () =>
        new Promise<ConversationDetail>((resolve) => {
          resolveOlder = resolve;
        }),
    );

    let firstCall: Promise<void>;
    act(() => {
      firstCall = result.current.loadOlder();
    });
    await waitFor(() => expect(result.current.loadingOlder).toBe(true));

    const callsBefore = mockFetch.mock.calls.length;
    await act(async () => {
      await result.current.loadOlder(); // should early-return
    });
    expect(mockFetch.mock.calls.length).toBe(callsBefore);

    await act(async () => {
      resolveOlder(detail([message('m1')]));
      await firstCall;
    });
    expect(result.current.loadingOlder).toBe(false);
  });

  it('discards a late page if the conversation changed mid-flight (stale guard)', async () => {
    mockFetch.mockResolvedValueOnce(detail([message('m2')]));

    const { result, rerender } = renderHook(({ id }) => useChat(id), {
      initialProps: { id: CONV_ID },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.messages.map((m) => m.id)).toEqual(['m2']);

    // loadOlder for conv-1 hangs in flight.
    let resolveOlder!: (d: ConversationDetail) => void;
    mockFetch.mockImplementationOnce(
      () =>
        new Promise<ConversationDetail>((resolve) => {
          resolveOlder = resolve;
        }),
    );

    let staleCall: Promise<void>;
    act(() => {
      staleCall = result.current.loadOlder();
    });
    await waitFor(() => expect(result.current.loadingOlder).toBe(true));

    // User switches conversations; the new conversation loads its own page.
    mockFetch.mockResolvedValueOnce(detail([message('n1')], 'conv-2'));
    rerender({ id: 'conv-2' });
    await waitFor(() => expect(result.current.messages.map((m) => m.id)).toEqual(['n1']));

    // The stale page for conv-1 now resolves — it must be discarded.
    await act(async () => {
      resolveOlder(detail([message('old-1')]));
      await staleCall;
    });

    expect(result.current.messages.map((m) => m.id)).toEqual(['n1']);
    expect(result.current.messages.some((m) => m.id === 'old-1')).toBe(false);
  });
});
