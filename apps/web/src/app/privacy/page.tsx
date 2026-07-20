import type { Metadata } from 'next';

import { AppHeader } from '../../widgets/AppHeader';
import { Footer } from '../../widgets/Footer';

import { PrivacyContent } from './PrivacyContent';
import { LegalContainer } from './styled';

export const metadata: Metadata = {
  title: 'Privacy Policy - Medboard',
  description: 'How MedBoard collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
  return (
    <>
      <AppHeader />
      <LegalContainer maxWidth="md">
        <PrivacyContent />
      </LegalContainer>
      <Footer />
    </>
  );
}
