import { ChatWindow } from '../../../components/chat/ChatWindow';
import { AppHeader } from '../../../components/layout/AppHeader';

export default function ConversationPage({ params }: { params: { id: string } }) {
  return (
    <>
      <AppHeader />
      <ChatWindow conversationId={params.id} />
    </>
  );
}
