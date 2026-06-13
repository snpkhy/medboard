import { AppHeader } from '../../../components/layout/AppHeader';
import { ChatWindow } from '../../../components/chat/ChatWindow';

export default function ConversationPage({ params }: { params: { id: string } }) {
  return (
    <>
      <AppHeader />
      <ChatWindow conversationId={params.id} />
    </>
  );
}
