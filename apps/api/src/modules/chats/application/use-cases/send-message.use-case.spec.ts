import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { Conversation } from '../../domain/entities/conversation.entity';
import { Message } from '../../domain/entities/message.entity';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { MessageRepository } from '../../domain/repositories/message.repository';
import { ChatEventsPublisher } from '../ports/chat-events.publisher';

import { SendMessageUseCase } from './send-message.use-case';

describe('SendMessageUseCase', () => {
  let conversations: jest.Mocked<ConversationRepository>;
  let messages: jest.Mocked<MessageRepository>;
  let events: jest.Mocked<ChatEventsPublisher>;
  let useCase: SendMessageUseCase;

  const conversation = Conversation.create({
    id: 'conv-1',
    applicationId: 'app-1',
    doctorId: 'doc-1',
    employerId: 'emp-1',
  });

  beforeEach(() => {
    conversations = {
      findById: jest.fn(),
      findByApplicationId: jest.fn(),
      findByParticipant: jest.fn(),
      save: jest.fn(),
    };
    messages = {
      findByConversation: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      markRead: jest.fn(),
      countUnread: jest.fn(),
    };
    events = { publishMessageAdded: jest.fn().mockResolvedValue(undefined) };
    useCase = new SendMessageUseCase(conversations, messages, events);
  });

  it('throws NotFound when the conversation is missing', async () => {
    conversations.findById.mockResolvedValue(null);
    await expect(
      useCase.execute({ conversationId: 'x', senderId: 'doc-1', body: 'hi' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws Forbidden when the sender is not a participant', async () => {
    conversations.findById.mockResolvedValue(conversation);
    await expect(
      useCase.execute({ conversationId: 'conv-1', senderId: 'stranger', body: 'hi' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(messages.save).not.toHaveBeenCalled();
  });

  it('persists the message, publishes the event, and returns the read-model', async () => {
    conversations.findById.mockResolvedValue(conversation);

    const result = await useCase.execute({
      conversationId: 'conv-1',
      senderId: 'doc-1',
      body: '  hello  ',
    });

    expect(messages.save).toHaveBeenCalledTimes(1);
    const saved = messages.save.mock.calls[0][0] as Message;
    expect(saved.body).toBe('hello');
    expect(events.publishMessageAdded).toHaveBeenCalledWith(saved);
    expect(result.body).toBe('hello');
    expect(result.conversationId).toBe('conv-1');
    expect(result.senderId).toBe('doc-1');
  });
});
