export interface ConversationContext {
  conversationId: string;
  jobId: string;
  jobTitle: string;
  doctorId: string;
  doctorName: string;
  employerId: string;
  employerName: string;
}

export interface ApplicationParticipants {
  doctorId: string;
  employerId: string;
}

export interface ChatContextReader {
  getByConversationIds(ids: string[]): Promise<ConversationContext[]>;
  getApplicationParticipants(applicationId: string): Promise<ApplicationParticipants | null>;
}

export const CHAT_CONTEXT_READER = Symbol('ChatContextReader');
