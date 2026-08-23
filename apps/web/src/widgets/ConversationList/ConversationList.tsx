'use client';

import { type ConversationSummary } from '@medboard/shared-types';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';
import { Badge, Skeleton, Stack } from '@mui/material';
import Link from 'next/link';
import { useEffect, useState } from 'react';


import { fetchMyConversations } from '../../lib/api/chats';
import { getErrorMessage } from '../../lib/errors';
import { formatLastActivity, initials } from '../MessageList/chat-format';

import {
  CounterpartAvatar,
  CounterpartName,
  EmptyHint,
  EmptyRoot,
  EmptyTitle,
  ErrorAlert,
  JobTitleText,
  LastActivity,
  LastMessageText,
  ListRoot,
  Row,
  RowBody,
  RowHeader,
  SkeletonBody,
  SkeletonRow,
} from './styled';

export function ConversationList() {
  const [conversations, setConversations] = useState<ConversationSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMyConversations()
      .then(setConversations)
      // See useChat: raw backend error text must never be rendered directly.
      .catch((err) => setError(getErrorMessage(err, 'Failed to load messages')));
  }, []);

  if (error) return <ErrorAlert severity="error">{error}</ErrorAlert>;
  if (!conversations) {
    return (
      <Stack spacing={0}>
        {[0, 1, 2].map((i) => (
          <SkeletonRow key={i}>
            <Skeleton variant="circular" width={44} height={44} />
            <SkeletonBody>
              <Skeleton variant="text" width="40%" height={22} />
              <Skeleton variant="text" width="65%" height={18} />
            </SkeletonBody>
          </SkeletonRow>
        ))}
      </Stack>
    );
  }
  if (conversations.length === 0) {
    return (
      <EmptyRoot>
        <ForumRoundedIcon />
        <EmptyTitle>No messages yet</EmptyTitle>
        <EmptyHint>
          Conversations start when you apply to a job (or receive an application).
        </EmptyHint>
      </EmptyRoot>
    );
  }

  return (
    <ListRoot>
      {conversations.map((c) => (
        <Row key={c.id} component={Link} href={`/messages/${c.id}`}>
          <Badge badgeContent={c.unreadCount} color="primary" overlap="circular">
            <CounterpartAvatar>{initials(c.counterpartName)}</CounterpartAvatar>
          </Badge>
          <RowBody>
            <RowHeader>
              <CounterpartName unread={!!c.unreadCount} noWrap>
                {c.counterpartName}
              </CounterpartName>
              <LastActivity>{formatLastActivity(c.updatedAt)}</LastActivity>
            </RowHeader>
            <JobTitleText noWrap>{c.jobTitle}</JobTitleText>
            {c.lastMessage && (
              <LastMessageText unread={!!c.unreadCount} noWrap>
                {c.lastMessage.body}
              </LastMessageText>
            )}
          </RowBody>
        </Row>
      ))}
    </ListRoot>
  );
}
