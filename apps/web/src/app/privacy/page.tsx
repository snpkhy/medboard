import { Box, Container, Typography } from '@mui/material';
import type { Metadata } from 'next';
import Link from 'next/link';

import { AppHeader } from '../../components/layout/AppHeader';
import { Footer } from '../../components/layout/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy - Medboard',
  description: 'How MedBoard collects, uses, and protects your personal information.',
};

const sectionTitleSx = {
  fontWeight: 750,
  fontSize: 19,
  letterSpacing: '-0.01em',
  mt: 4.5,
  mb: 1.25,
} as const;

const bodySx = {
  color: 'text.secondary',
  fontSize: 15,
  lineHeight: 1.7,
  mb: 1.5,
} as const;

export default function PrivacyPage() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: { xs: 5, md: 7 } }}>
        <Typography variant="h3" component="h1" fontWeight={800} sx={{ letterSpacing: '-0.03em' }}>
          Privacy Policy
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: 1 }}>
          Last updated: July 1, 2026
        </Typography>

        <Typography sx={{ ...bodySx, mt: 3.5 }}>
          MedBoard (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates a job board that connects
          healthcare professionals with hiring clinics and hospitals. This Privacy Policy explains
          what information we collect, how we use it, and the choices you have. By using MedBoard,
          you agree to the practices described here.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          1. Information we collect
        </Typography>
        <Typography sx={bodySx}>
          <b>Account information.</b> When you register we collect your name, email address,
          password, and your role (healthcare professional or employer). Professionals may add a
          specialty, credentials, and availability; employers may add an organization name and
          job posting details.
        </Typography>
        <Typography sx={bodySx}>
          <b>Profile and application data.</b> Information you choose to include in your profile,
          job posts, applications, and messages exchanged with other users on the platform.
        </Typography>
        <Typography sx={bodySx}>
          <b>Usage data.</b> Basic technical information such as browser type, pages visited, and
          approximate location derived from your IP address, used to keep the service secure and
          improve it.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          2. How we use your information
        </Typography>
        <Typography sx={bodySx}>
          We use your information to operate the platform: creating and matching job postings,
          facilitating applications and messaging between professionals and employers, verifying
          credentials where applicable, sending service emails (such as confirmations and password
          resets), and maintaining the security and reliability of the service.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          3. How we share information
        </Typography>
        <Typography sx={bodySx}>
          Your profile and application details are shared with the clinics or professionals you
          interact with — that is the purpose of the platform. We do not sell your personal
          information. We may share data with service providers who help us run MedBoard (for
          example, hosting and email delivery), under contracts that limit their use of it, or
          when required by law.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          4. Data retention
        </Typography>
        <Typography sx={bodySx}>
          We keep your information for as long as your account is active or as needed to provide
          the service. You may delete your account at any time, after which we remove or anonymize
          your personal information within a reasonable period, except where retention is required
          by law.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          5. Security
        </Typography>
        <Typography sx={bodySx}>
          We use industry-standard measures to protect your data, including encrypted connections
          and access controls. No method of transmission or storage is completely secure, so we
          cannot guarantee absolute security — please use a strong, unique password.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          6. Your rights
        </Typography>
        <Typography sx={bodySx}>
          Depending on where you live, you may have the right to access, correct, export, or delete
          your personal information, and to object to or restrict certain processing. You can
          exercise most of these directly from your profile settings, or by contacting us.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          7. Changes to this policy
        </Typography>
        <Typography sx={bodySx}>
          We may update this Privacy Policy from time to time. If we make material changes, we will
          notify you by email or with a notice on the site before the changes take effect.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          8. Contact
        </Typography>
        <Typography sx={bodySx}>
          Questions about this policy or your data? Contact us at privacy@medboard.example. See also
          our{' '}
          <Box
            component={Link}
            href="/terms"
            sx={{ color: 'primary.dark', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            Terms of Service
          </Box>
          .
        </Typography>
      </Container>
      <Footer />
    </>
  );
}
