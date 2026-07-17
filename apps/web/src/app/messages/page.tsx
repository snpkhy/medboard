import { AppHeader } from '../../widgets/AppHeader';
import { ConversationList } from '../../widgets/ConversationList';

import { MessagesContainer, MessagesTitle } from './styled';

export default function MessagesPage() {
  return (
    <>
      <AppHeader />
      <MessagesContainer maxWidth="md">
        <MessagesTitle variant="h4" component="h1" fontWeight={800} gutterBottom>
          Messages
        </MessagesTitle>
        <ConversationList />
      </MessagesContainer>
    </>
  );
}
