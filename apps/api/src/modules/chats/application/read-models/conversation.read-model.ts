export interface MessageReadModel {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  readAt?: Date;
  createdAt: Date;
}

export interface ConversationSummaryReadModel {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  counterpartId: string;
  counterpartName: string;
  lastMessage?: MessageReadModel;
  unreadCount: number;
  updatedAt: Date;
}

export interface ConversationDetailReadModel {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  counterpartId: string;
  counterpartName: string;
  messages: MessageReadModel[];
}
