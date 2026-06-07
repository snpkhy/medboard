import { randomUUID } from 'crypto';

import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { Conversation } from '../../domain/entities/conversation.entity';
import {
  CONVERSATION_REPOSITORY,
  ConversationRepository,
} from '../../domain/repositories/conversation.repository';
import { CHAT_CONTEXT_READER, ChatContextReader } from '../ports/chat-context.reader';

export interface StartConversationInput {
  applicationId: string;
  /** The user initiating the chat — must be the application's doctor or employer. */
  userId: string;
}

/**
 * Get-or-create the single conversation tied to an application. Idempotent:
 * either side (doctor or employer) can open the chat from their dashboard and
 * land in the same thread. Returns the conversation id to navigate to.
 */
@Injectable()
export class StartConversationUseCase implements UseCase<StartConversationInput, string> {
  constructor(
    @Inject(CONVERSATION_REPOSITORY) private readonly conversations: ConversationRepository,
    @Inject(CHAT_CONTEXT_READER) private readonly context: ChatContextReader,
  ) {}

  async execute(input: StartConversationInput): Promise<string> {
    const existing = await this.conversations.findByApplicationId(input.applicationId);
    if (existing) {
      existing.assertParticipant(input.userId);
      return existing.id;
    }

    const participants = await this.context.getApplicationParticipants(input.applicationId);
    if (!participants) {
      throw new NotFoundException('Application not found');
    }
    if (input.userId !== participants.doctorId && input.userId !== participants.employerId) {
      throw new ForbiddenException('You are not a participant of this application');
    }

    const conversation = Conversation.create({
      id: randomUUID(),
      applicationId: input.applicationId,
      doctorId: participants.doctorId,
      employerId: participants.employerId,
    });
    await this.conversations.save(conversation);
    return conversation.id;
  }
}
