'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { fetchMyConversations } from '../../lib/api/chats';

/**
 * Total unread messages across the user's conversations.
 *
 * Fetches once on mount and again whenever the pathname changes (e.g. after
 * reading a conversation and navigating away). Fails silently — the badge
 * simply doesn't show if the API is unreachable.
 */
export function useUnreadCount(enabled: boolean): number {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return;
    }

    let cancelled = false;
    fetchMyConversations()
      .then((conversations) => {
        if (cancelled) return;
        setCount(conversations.reduce((sum, c) => sum + c.unreadCount, 0));
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [enabled, pathname]);

  return count;
}
