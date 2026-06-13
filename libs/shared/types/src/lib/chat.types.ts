export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  readAt?: string | null;
  createdAt: string;
}

export interface ConversationSummary {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  counterpartId: string;
  counterpartName: string;
  lastMessage?: ChatMessage | null;
  unreadCount: number;
  updatedAt: string;
}

export interface ConversationDetail {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  counterpartId: string;
  counterpartName: string;
  messages: ChatMessage[];
}
