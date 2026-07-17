import type { Metadata } from 'next';

import { AppHeader } from '../../widgets/AppHeader';
import { Footer } from '../../widgets/Footer';

import {
  BodyText,
  CrossLink,
  IntroText,
  LegalContainer,
  PageTitle,
  SectionTitle,
  UpdatedAt,
} from './styled';

export const metadata: Metadata = {
  title: 'Terms of Service - Medboard',
  description: 'The terms that govern your use of MedBoard.',
};

export default function TermsPage() {
  return (
    <>
      <AppHeader />
      <LegalContainer maxWidth="md">
        <PageTitle variant="h3" component="h1" fontWeight={800}>
          Terms of Service
        </PageTitle>
        <UpdatedAt>
          Last updated: July 1, 2026
        </UpdatedAt>

        <IntroText>
          Welcome to MedBoard, a platform that connects healthcare professionals with hiring
          clinics and hospitals. These Terms of Service (&quot;Terms&quot;) govern your access to
          and use of MedBoard. By creating an account or using the service, you agree to these
          Terms.
        </IntroText>

        <SectionTitle component="h2">
          1. Who can use MedBoard
        </SectionTitle>
        <BodyText>
          You must be at least 18 years old and able to enter into a binding agreement. Healthcare
          professionals are responsible for the accuracy of the credentials and qualifications they
          list. Employers must be authorized to recruit on behalf of the organization they
          represent.
        </BodyText>

        <SectionTitle component="h2">
          2. Your account
        </SectionTitle>
        <BodyText>
          You are responsible for your account and for keeping your password secure. Provide
          accurate information and keep it up to date. Notify us promptly if you suspect
          unauthorized use of your account.
        </BodyText>

        <SectionTitle component="h2">
          3. Acceptable use
        </SectionTitle>
        <BodyText>
          You agree not to post false or misleading job listings, misrepresent your identity or
          qualifications, harass other users, scrape or misuse platform data, or use MedBoard for
          any unlawful purpose. Job postings must comply with applicable employment and
          anti-discrimination laws.
        </BodyText>

        <SectionTitle component="h2">
          4. Relationship between users
        </SectionTitle>
        <BodyText>
          MedBoard is a venue that facilitates introductions between professionals and employers.
          We are not a party to any employment relationship formed through the platform, and we do
          not guarantee any job placement, hire, or the conduct of any user.
        </BodyText>

        <SectionTitle component="h2" id="trust">
          5. Trust &amp; safety
        </SectionTitle>
        <BodyText>
          We work to keep MedBoard trustworthy: we may review job postings and profiles, verify
          professional credentials where applicable, and remove content or suspend accounts that
          violate these Terms. Employers should independently verify credentials, licenses, and
          references before hiring. If you encounter suspicious activity — such as requests for
          payment, off-platform pressure, or misrepresented listings — please report it to us at
          safety@medboard.example.
        </BodyText>

        <SectionTitle component="h2">
          6. Content
        </SectionTitle>
        <BodyText>
          You retain ownership of the content you post. By posting it, you grant MedBoard a
          non-exclusive license to host and display that content for the purpose of operating the
          service. You are responsible for the content you share, including messages sent to other
          users.
        </BodyText>

        <SectionTitle component="h2">
          7. Termination
        </SectionTitle>
        <BodyText>
          You may close your account at any time. We may suspend or terminate accounts that violate
          these Terms or pose a risk to other users or the platform. Sections that by their nature
          should survive termination will do so.
        </BodyText>

        <SectionTitle component="h2">
          8. Disclaimers and limitation of liability
        </SectionTitle>
        <BodyText>
          MedBoard is provided &quot;as is&quot; without warranties of any kind. To the maximum
          extent permitted by law, MedBoard will not be liable for indirect, incidental, or
          consequential damages arising from your use of the service, including decisions made in
          reliance on information posted by other users.
        </BodyText>

        <SectionTitle component="h2">
          9. Changes to these Terms
        </SectionTitle>
        <BodyText>
          We may update these Terms from time to time. If we make material changes, we will notify
          you by email or with a notice on the site. Continuing to use MedBoard after changes take
          effect means you accept the updated Terms.
        </BodyText>

        <SectionTitle component="h2">
          10. Contact
        </SectionTitle>
        <BodyText>
          Questions about these Terms? Contact us at legal@medboard.example. See also our{' '}
          <CrossLink href="/privacy">
            Privacy Policy
          </CrossLink>
          .
        </BodyText>
      </LegalContainer>
      <Footer />
    </>
  );
}
