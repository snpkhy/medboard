import { Container, Typography } from '@mui/material';

import { AppHeader } from '../../components/layout/AppHeader';
import { ConversationList } from '../../components/chat/ConversationList';

// Route protection lives in middleware.ts (`/messages` is in protectedRoutes).
export default function MessagesPage() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" fontWeight={800} sx={{ letterSpacing: '-0.03em' }} gutterBottom>
          Messages
        </Typography>
        <ConversationList />
      </Container>
    </>
  );
}
