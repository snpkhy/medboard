export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export async function fetchMyConversations(): Promise<Conversation[]> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return [
    {
      id: '1',
      participantId: 'user1',
      participantName: 'Dr. John Smith',
      lastMessage: 'Hello, I am interested in the position...',
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      unreadCount: 2,
    },
    {
      id: '2',
      participantId: 'user2',
      participantName: 'MedCare Hospital',
      lastMessage: 'Thank you for applying...',
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      unreadCount: 0,
    },
    {
      id: '3',
      participantId: 'user3',
      participantName: 'City Clinic',
      lastMessage: 'When can you start?',
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      unreadCount: 1,
    },
  ];
}

export async function fetchConversation(conversationId: string): Promise<Message[]> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return [
    {
      id: '1',
      conversationId,
      senderId: 'user1',
      content: 'Hello, I am interested in the position.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      read: true,
    },
    {
      id: '2',
      conversationId,
      senderId: 'me',
      content: 'Great! Can you tell me more about the role?',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
      read: true,
    },
    {
      id: '3',
      conversationId,
      senderId: 'user1',
      content: 'It is a full-time position with flexible hours.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
      read: true,
    },
    {
      id: '4',
      conversationId,
      senderId: 'user1',
      content: 'Hello, I am interested in the position...',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      read: false,
    },
  ];
}

export async function sendMessage(conversationId: string, content: string): Promise<Message> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    id: Math.random().toString(36).substr(2, 9),
    conversationId,
    senderId: 'me',
    content,
    createdAt: new Date().toISOString(),
    read: true,
  };
}

export async function markConversationRead(conversationId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300));
}
