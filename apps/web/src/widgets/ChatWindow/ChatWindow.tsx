'use client';

import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { CircularProgress } from '@mui/material';
import Link from 'next/link';

import { useChat } from '../../application/chats/useChat';
import { MessageInput } from '../MessageInput';
import { MessageList } from '../MessageList';
import { initials } from '../MessageList/chat-format';

import {
  BackLink,
  CounterpartAvatar,
  CounterpartName,
  ErrorAlert,
  Header,
  HeaderBody,
  JobLink,
  LoadingRoot,
  Root,
} from './styled';

interface ChatWindowProps {
  conversationId: string;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const {
    conversation,
    messages,
    loading,
    error,
    sending,
    send,
    hasMore,
    loadingOlder,
    loadOlder,
  } = useChat(conversationId);

  if (loading) {
    return (
      <LoadingRoot>
        <CircularProgress />
      </LoadingRoot>
    );
  }
  if (error || !conversation) {
    return <ErrorAlert severity="error">{error ?? 'Conversation not found'}</ErrorAlert>;
  }

  return (
    <Root>
      <Header>
        <BackLink component={Link} href="/messages">
          <ArrowBackRoundedIcon />
        </BackLink>
        <CounterpartAvatar>{initials(conversation.counterpartName)}</CounterpartAvatar>
        <HeaderBody>
          <CounterpartName>{conversation.counterpartName}</CounterpartName>
          <JobLink component={Link} href={`/jobs/${conversation.jobId}`}>
            {conversation.jobTitle}
          </JobLink>
        </HeaderBody>
      </Header>

      <MessageList
        messages={messages}
        counterpartId={conversation.counterpartId}
        hasMore={hasMore}
        loadingOlder={loadingOlder}
        onLoadOlder={() => void loadOlder()}
      />
      <MessageInput onSend={send} disabled={sending} />
    </Root>
  );
}
