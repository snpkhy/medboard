import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { Conversation } from '../../domain/entities/conversation.entity';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { MessageRepository } from '../../domain/repositories/message.repository';

import { MarkConversationReadUseCase } from './mark-conversation-read.use-case';

describe('MarkConversationReadUseCase', () => {
  let conversations: jest.Mocked<ConversationRepository>;
  let messages: jest.Mocked<MessageRepository>;
  let useCase: MarkConversationReadUseCase;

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
      save: jest.fn(),
      markRead: jest.fn().mockResolvedValue(undefined),
      countUnread: jest.fn(),
    };
    useCase = new MarkConversationReadUseCase(conversations, messages);
  });

  it('throws NotFound when the conversation is missing', async () => {
    conversations.findById.mockResolvedValue(null);
    await expect(
      useCase.execute({ conversationId: 'x', readerId: 'doc-1' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws Forbidden for a non-participant', async () => {
    conversations.findById.mockResolvedValue(conversation);
    await expect(
      useCase.execute({ conversationId: 'conv-1', readerId: 'stranger' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(messages.markRead).not.toHaveBeenCalled();
  });

  it('marks read and returns true for a participant', async () => {
    conversations.findById.mockResolvedValue(conversation);
    const result = await useCase.execute({ conversationId: 'conv-1', readerId: 'doc-1' });
    expect(result).toBe(true);
    expect(messages.markRead).toHaveBeenCalledWith('conv-1', 'doc-1');
  });
});
