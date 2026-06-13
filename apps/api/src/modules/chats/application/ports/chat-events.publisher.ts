import { Message } from '../../domain/entities/message.entity';

export const chatMessageChannel = (conversationId: string): string =>
  `chat.message.${conversationId}`;

export interface ChatEventsPublisher {
  publishMessageAdded(message: Message): Promise<void>;
}

export const CHAT_EVENTS_PUBLISHER = Symbol('ChatEventsPublisher');
