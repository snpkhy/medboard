import { Box, Container, Typography } from '@mui/material';
import type { Metadata } from 'next';
import Link from 'next/link';

import { AppHeader } from '../../components/layout/AppHeader';
import { Footer } from '../../components/layout/Footer';

export const metadata: Metadata = {
  title: 'Terms of Service - Medboard',
  description: 'The terms that govern your use of MedBoard.',
};

const sectionTitleSx = {
  fontWeight: 750,
  fontSize: 19,
  letterSpacing: '-0.01em',
  mt: 4.5,
  mb: 1.25,
  scrollMarginTop: 90,
} as const;

const bodySx = {
  color: 'text.secondary',
  fontSize: 15,
  lineHeight: 1.7,
  mb: 1.5,
} as const;

export default function TermsPage() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: { xs: 5, md: 7 } }}>
        <Typography variant="h3" component="h1" fontWeight={800} sx={{ letterSpacing: '-0.03em' }}>
          Terms of Service
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: 1 }}>
          Last updated: July 1, 2026
        </Typography>

        <Typography sx={{ ...bodySx, mt: 3.5 }}>
          Welcome to MedBoard, a platform that connects healthcare professionals with hiring
          clinics and hospitals. These Terms of Service (&quot;Terms&quot;) govern your access to
          and use of MedBoard. By creating an account or using the service, you agree to these
          Terms.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          1. Who can use MedBoard
        </Typography>
        <Typography sx={bodySx}>
          You must be at least 18 years old and able to enter into a binding agreement. Healthcare
          professionals are responsible for the accuracy of the credentials and qualifications they
          list. Employers must be authorized to recruit on behalf of the organization they
          represent.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          2. Your account
        </Typography>
        <Typography sx={bodySx}>
          You are responsible for your account and for keeping your password secure. Provide
          accurate information and keep it up to date. Notify us promptly if you suspect
          unauthorized use of your account.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          3. Acceptable use
        </Typography>
        <Typography sx={bodySx}>
          You agree not to post false or misleading job listings, misrepresent your identity or
          qualifications, harass other users, scrape or misuse platform data, or use MedBoard for
          any unlawful purpose. Job postings must comply with applicable employment and
          anti-discrimination laws.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          4. Relationship between users
        </Typography>
        <Typography sx={bodySx}>
          MedBoard is a venue that facilitates introductions between professionals and employers.
          We are not a party to any employment relationship formed through the platform, and we do
          not guarantee any job placement, hire, or the conduct of any user.
        </Typography>

        <Typography component="h2" id="trust" sx={sectionTitleSx}>
          5. Trust &amp; safety
        </Typography>
        <Typography sx={bodySx}>
          We work to keep MedBoard trustworthy: we may review job postings and profiles, verify
          professional credentials where applicable, and remove content or suspend accounts that
          violate these Terms. Employers should independently verify credentials, licenses, and
          references before hiring. If you encounter suspicious activity — such as requests for
          payment, off-platform pressure, or misrepresented listings — please report it to us at
          safety@medboard.example.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          6. Content
        </Typography>
        <Typography sx={bodySx}>
          You retain ownership of the content you post. By posting it, you grant MedBoard a
          non-exclusive license to host and display that content for the purpose of operating the
          service. You are responsible for the content you share, including messages sent to other
          users.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          7. Termination
        </Typography>
        <Typography sx={bodySx}>
          You may close your account at any time. We may suspend or terminate accounts that violate
          these Terms or pose a risk to other users or the platform. Sections that by their nature
          should survive termination will do so.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          8. Disclaimers and limitation of liability
        </Typography>
        <Typography sx={bodySx}>
          MedBoard is provided &quot;as is&quot; without warranties of any kind. To the maximum
          extent permitted by law, MedBoard will not be liable for indirect, incidental, or
          consequential damages arising from your use of the service, including decisions made in
          reliance on information posted by other users.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          9. Changes to these Terms
        </Typography>
        <Typography sx={bodySx}>
          We may update these Terms from time to time. If we make material changes, we will notify
          you by email or with a notice on the site. Continuing to use MedBoard after changes take
          effect means you accept the updated Terms.
        </Typography>

        <Typography component="h2" sx={sectionTitleSx}>
          10. Contact
        </Typography>
        <Typography sx={bodySx}>
          Questions about these Terms? Contact us at legal@medboard.example. See also our{' '}
          <Box
            component={Link}
            href="/privacy"
            sx={{ color: 'primary.dark', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            Privacy Policy
          </Box>
          .
        </Typography>
      </Container>
      <Footer />
    </>
  );
}
