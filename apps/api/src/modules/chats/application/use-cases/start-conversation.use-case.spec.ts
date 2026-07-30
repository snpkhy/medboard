import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { Conversation } from '../../domain/entities/conversation.entity';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { ChatContextReader } from '../ports/chat-context.reader';

import { StartConversationUseCase } from './start-conversation.use-case';

describe('StartConversationUseCase', () => {
  let conversations: jest.Mocked<ConversationRepository>;
  let context: jest.Mocked<ChatContextReader>;
  let useCase: StartConversationUseCase;

  beforeEach(() => {
    conversations = {
      findById: jest.fn(),
      findByApplicationId: jest.fn(),
      findByParticipant: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };
    context = {
      getByConversationIds: jest.fn(),
      getApplicationParticipants: jest.fn(),
    };
    useCase = new StartConversationUseCase(conversations, context);
  });

  it('returns an existing conversation id when the user is a participant', async () => {
    const existing = Conversation.create({
      id: 'conv-1',
      applicationId: 'app-1',
      doctorId: 'doc-1',
      employerId: 'emp-1',
    });
    conversations.findByApplicationId.mockResolvedValue(existing);

    const id = await useCase.execute({ applicationId: 'app-1', userId: 'doc-1' });

    expect(id).toBe('conv-1');
    expect(conversations.save).not.toHaveBeenCalled();
    expect(context.getApplicationParticipants).not.toHaveBeenCalled();
  });

  it('throws Forbidden when a non-participant opens an existing conversation', async () => {
    const existing = Conversation.create({
      id: 'conv-1',
      applicationId: 'app-1',
      doctorId: 'doc-1',
      employerId: 'emp-1',
    });
    conversations.findByApplicationId.mockResolvedValue(existing);

    await expect(useCase.execute({ applicationId: 'app-1', userId: 'stranger' })).rejects.toThrow();
  });

  it('throws NotFound when the application does not exist', async () => {
    conversations.findByApplicationId.mockResolvedValue(null);
    context.getApplicationParticipants.mockResolvedValue(null);

    await expect(
      useCase.execute({ applicationId: 'missing', userId: 'doc-1' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws Forbidden when the user is not a participant of the application', async () => {
    conversations.findByApplicationId.mockResolvedValue(null);
    context.getApplicationParticipants.mockResolvedValue({
      doctorId: 'doc-1',
      employerId: 'emp-1',
    });

    await expect(
      useCase.execute({ applicationId: 'app-1', userId: 'stranger' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(conversations.save).not.toHaveBeenCalled();
  });

  it('creates and saves a new conversation when absent', async () => {
    conversations.findByApplicationId.mockResolvedValue(null);
    context.getApplicationParticipants.mockResolvedValue({
      doctorId: 'doc-1',
      employerId: 'emp-1',
    });

    const id = await useCase.execute({ applicationId: 'app-1', userId: 'emp-1' });

    expect(id).toEqual(expect.any(String));
    expect(conversations.save).toHaveBeenCalledTimes(1);
    const saved = conversations.save.mock.calls[0][0] as Conversation;
    expect(saved.applicationId).toBe('app-1');
    expect(saved.doctorId).toBe('doc-1');
    expect(saved.employerId).toBe('emp-1');
  });
});
