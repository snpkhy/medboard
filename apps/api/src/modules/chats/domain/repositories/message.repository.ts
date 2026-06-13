import { Message } from '../entities/message.entity';

export interface MessagePage {
  before?: string;
  limit?: number;
}

export interface MessageRepository {
  findByConversation(conversationId: string, page?: MessagePage): Promise<Message[]>;
  save(message: Message): Promise<void>;
  markRead(conversationId: string, readerId: string): Promise<void>;
  countUnread(conversationId: string, readerId: string): Promise<number>;
}

export const MESSAGE_REPOSITORY = Symbol('MessageRepository');
