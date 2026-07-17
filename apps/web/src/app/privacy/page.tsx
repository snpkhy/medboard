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
  title: 'Privacy Policy - Medboard',
  description: 'How MedBoard collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
  return (
    <>
      <AppHeader />
      <LegalContainer maxWidth="md">
        <PageTitle variant="h3" component="h1" fontWeight={800}>
          Privacy Policy
        </PageTitle>
        <UpdatedAt>
          Last updated: July 1, 2026
        </UpdatedAt>

        <IntroText>
          MedBoard (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates a job board that connects
          healthcare professionals with hiring clinics and hospitals. This Privacy Policy explains
          what information we collect, how we use it, and the choices you have. By using MedBoard,
          you agree to the practices described here.
        </IntroText>

        <SectionTitle component="h2">
          1. Information we collect
        </SectionTitle>
        <BodyText>
          <b>Account information.</b> When you register we collect your name, email address,
          password, and your role (healthcare professional or employer). Professionals may add a
          specialty, credentials, and availability; employers may add an organization name and
          job posting details.
        </BodyText>
        <BodyText>
          <b>Profile and application data.</b> Information you choose to include in your profile,
          job posts, applications, and messages exchanged with other users on the platform.
        </BodyText>
        <BodyText>
          <b>Usage data.</b> Basic technical information such as browser type, pages visited, and
          approximate location derived from your IP address, used to keep the service secure and
          improve it.
        </BodyText>

        <SectionTitle component="h2">
          2. How we use your information
        </SectionTitle>
        <BodyText>
          We use your information to operate the platform: creating and matching job postings,
          facilitating applications and messaging between professionals and employers, verifying
          credentials where applicable, sending service emails (such as confirmations and password
          resets), and maintaining the security and reliability of the service.
        </BodyText>

        <SectionTitle component="h2">
          3. How we share information
        </SectionTitle>
        <BodyText>
          Your profile and application details are shared with the clinics or professionals you
          interact with — that is the purpose of the platform. We do not sell your personal
          information. We may share data with service providers who help us run MedBoard (for
          example, hosting and email delivery), under contracts that limit their use of it, or
          when required by law.
        </BodyText>

        <SectionTitle component="h2">
          4. Data retention
        </SectionTitle>
        <BodyText>
          We keep your information for as long as your account is active or as needed to provide
          the service. You may delete your account at any time, after which we remove or anonymize
          your personal information within a reasonable period, except where retention is required
          by law.
        </BodyText>

        <SectionTitle component="h2">
          5. Security
        </SectionTitle>
        <BodyText>
          We use industry-standard measures to protect your data, including encrypted connections
          and access controls. No method of transmission or storage is completely secure, so we
          cannot guarantee absolute security — please use a strong, unique password.
        </BodyText>

        <SectionTitle component="h2">
          6. Your rights
        </SectionTitle>
        <BodyText>
          Depending on where you live, you may have the right to access, correct, export, or delete
          your personal information, and to object to or restrict certain processing. You can
          exercise most of these directly from your profile settings, or by contacting us.
        </BodyText>

        <SectionTitle component="h2">
          7. Changes to this policy
        </SectionTitle>
        <BodyText>
          We may update this Privacy Policy from time to time. If we make material changes, we will
          notify you by email or with a notice on the site before the changes take effect.
        </BodyText>

        <SectionTitle component="h2">
          8. Contact
        </SectionTitle>
        <BodyText>
          Questions about this policy or your data? Contact us at privacy@medboard.example. See also
          our{' '}
          <CrossLink href="/terms">
            Terms of Service
          </CrossLink>
          .
        </BodyText>
      </LegalContainer>
      <Footer />
    </>
  );
}
