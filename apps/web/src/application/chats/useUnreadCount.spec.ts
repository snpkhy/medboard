import { ConversationSummary } from '@medboard/shared-types';
import { renderHook, waitFor } from '@testing-library/react';


import { fetchMyConversations } from '../../lib/api/chats';

import { useUnreadCount } from './useUnreadCount';

jest.mock('../../lib/api/chats');
jest.mock('next/navigation', () => ({
  usePathname: jest.fn().mockReturnValue('/jobs'),
}));

const mockFetch = fetchMyConversations as jest.MockedFunction<typeof fetchMyConversations>;

function conversation(id: string, unreadCount: number): ConversationSummary {
  return {
    id,
    applicationId: `app-${id}`,
    jobId: `job-${id}`,
    jobTitle: 'Cardiologist',
    counterpartId: `user-${id}`,
    counterpartName: 'Dr. Smith',
    lastMessage: null,
    unreadCount,
    updatedAt: '2026-06-13T10:00:00.000Z',
  };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useUnreadCount', () => {
  it('sums unread counts across conversations when enabled', async () => {
    mockFetch.mockResolvedValueOnce([
      conversation('c1', 2),
      conversation('c2', 0),
      conversation('c3', 5),
    ]);

    const { result } = renderHook(() => useUnreadCount(true));

    await waitFor(() => expect(result.current).toBe(7));
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('does not fetch and returns 0 when disabled', () => {
    const { result } = renderHook(() => useUnreadCount(false));

    expect(result.current).toBe(0);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('resets to 0 when auth flips from enabled to disabled', async () => {
    mockFetch.mockResolvedValue([conversation('c1', 3)]);

    const { result, rerender } = renderHook(({ enabled }) => useUnreadCount(enabled), {
      initialProps: { enabled: true },
    });

    await waitFor(() => expect(result.current).toBe(3));

    rerender({ enabled: false });
    expect(result.current).toBe(0);
  });

  it('fails silently and keeps 0 when the fetch rejects', async () => {
    mockFetch.mockRejectedValueOnce(new Error('network down'));

    const { result } = renderHook(() => useUnreadCount(true));

    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
    expect(result.current).toBe(0);
  });
});
