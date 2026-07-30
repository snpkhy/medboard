import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { Conversation } from '../../domain/entities/conversation.entity';
import { Message } from '../../domain/entities/message.entity';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { MessageRepository } from '../../domain/repositories/message.repository';
import { ChatContextReader } from '../ports/chat-context.reader';

import { GetConversationUseCase } from './get-conversation.use-case';

describe('GetConversationUseCase', () => {
  let conversations: jest.Mocked<ConversationRepository>;
  let messages: jest.Mocked<MessageRepository>;
  let context: jest.Mocked<ChatContextReader>;
  let useCase: GetConversationUseCase;

  const conversation = Conversation.create({
    id: 'conv-1',
    applicationId: 'app-1',
    doctorId: 'doc-1',
    employerId: 'emp-1',
  });

  const ctx = {
    conversationId: 'conv-1',
    jobId: 'job-1',
    jobTitle: 'Nurse',
    doctorId: 'doc-1',
    doctorName: 'Dr Doc',
    employerId: 'emp-1',
    employerName: 'Acme',
  };

  beforeEach(() => {
    conversations = {
      findById: jest.fn(),
      findByApplicationId: jest.fn(),
      findByParticipant: jest.fn(),
      save: jest.fn(),
    };
    messages = {
      findByConversation: jest.fn().mockResolvedValue([]),
      save: jest.fn(),
      markRead: jest.fn(),
      countUnread: jest.fn(),
    };
    context = {
      getByConversationIds: jest.fn().mockResolvedValue([ctx]),
      getApplicationParticipants: jest.fn(),
    };
    useCase = new GetConversationUseCase(conversations, messages, context);
  });

  it('throws NotFound when the conversation is missing', async () => {
    conversations.findById.mockResolvedValue(null);
    await expect(useCase.execute({ conversationId: 'x', userId: 'doc-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws Forbidden for a non-participant', async () => {
    conversations.findById.mockResolvedValue(conversation);
    await expect(
      useCase.execute({ conversationId: 'conv-1', userId: 'stranger' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('returns the counterpart from the doctor perspective', async () => {
    conversations.findById.mockResolvedValue(conversation);
    const msg = Message.create({
      id: 'm1',
      conversationId: 'conv-1',
      senderId: 'doc-1',
      body: 'hi',
    });
    messages.findByConversation.mockResolvedValue([msg]);

    const result = await useCase.execute({ conversationId: 'conv-1', userId: 'doc-1' });

    expect(result.counterpartId).toBe('emp-1');
    expect(result.counterpartName).toBe('Acme');
    expect(result.jobTitle).toBe('Nurse');
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0].body).toBe('hi');
  });

  it('returns the counterpart from the employer perspective', async () => {
    conversations.findById.mockResolvedValue(conversation);
    const result = await useCase.execute({ conversationId: 'conv-1', userId: 'emp-1' });
    expect(result.counterpartId).toBe('doc-1');
    expect(result.counterpartName).toBe('Dr Doc');
  });
});
