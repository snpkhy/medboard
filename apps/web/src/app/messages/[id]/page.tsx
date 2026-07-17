import { AppHeader } from '../../../widgets/AppHeader';
import { ChatWindow } from '../../../widgets/ChatWindow';

export default function ConversationPage({ params }: { params: { id: string } }) {
  return (
    <>
      <AppHeader />
      <ChatWindow conversationId={params.id} />
    </>
  );
}
