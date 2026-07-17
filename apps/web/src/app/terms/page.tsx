import type { Metadata } from 'next';

import { AppHeader } from '../../widgets/AppHeader';
import { Footer } from '../../widgets/Footer';

import { LegalContainer } from './styled';
import { TermsContent } from './TermsContent';

export const metadata: Metadata = {
  title: 'Terms of Service - Medboard',
  description: 'The terms that govern your use of MedBoard.',
};

export default function TermsPage() {
  return (
    <>
      <AppHeader />
      <LegalContainer maxWidth="md">
        <TermsContent />
      </LegalContainer>
      <Footer />
    </>
  );
}
