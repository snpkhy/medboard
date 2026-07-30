'use client';

import React from 'react';

import type { Locale } from '../../i18n/config';
import { useI18n } from '../../i18n/I18nProvider';

import { BodyText, CrossLink, IntroText, PageTitle, SectionTitle, UpdatedAt } from './styled';

interface Section {
  heading: string;
  id?: string;
  paras: string[];
  cross?: { before: string; label: string; href: string; after: string };
}
interface Doc {
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
}

const CONTENT: Record<Locale, Doc> = {
  en: {
    title: 'Terms of Service',
    updated: 'Last updated: July 1, 2026',
    intro:
      'Welcome to MedBoard, a platform that connects healthcare professionals with hiring clinics and hospitals. These Terms of Service ("Terms") govern your access to and use of MedBoard. By creating an account or using the service, you agree to these Terms.',
    sections: [
      {
        heading: '1. Who can use MedBoard',
        paras: [
          'You must be at least 18 years old and able to enter into a binding agreement. Healthcare professionals are responsible for the accuracy of the credentials and qualifications they list. Employers must be authorized to recruit on behalf of the organization they represent.',
        ],
      },
      {
        heading: '2. Your account',
        paras: [
          'You are responsible for your account and for keeping your password secure. Provide accurate information and keep it up to date. Notify us promptly if you suspect unauthorized use of your account.',
        ],
      },
      {
        heading: '3. Acceptable use',
        paras: [
          'You agree not to post false or misleading job listings, misrepresent your identity or qualifications, harass other users, scrape or misuse platform data, or use MedBoard for any unlawful purpose. Job postings must comply with applicable employment and anti-discrimination laws.',
        ],
      },
      {
        heading: '4. Relationship between users',
        paras: [
          'MedBoard is a venue that facilitates introductions between professionals and employers. We are not a party to any employment relationship formed through the platform, and we do not guarantee any job placement, hire, or the conduct of any user.',
        ],
      },
      {
        heading: '5. Trust & safety',
        id: 'trust',
        paras: [
          'We work to keep MedBoard trustworthy: we may review job postings and profiles, verify professional credentials where applicable, and remove content or suspend accounts that violate these Terms. Employers should independently verify credentials, licenses, and references before hiring. If you encounter suspicious activity — such as requests for payment, off-platform pressure, or misrepresented listings — please report it to us at safety@medboard.example.',
        ],
      },
      {
        heading: '6. Content',
        paras: [
          'You retain ownership of the content you post. By posting it, you grant MedBoard a non-exclusive license to host and display that content for the purpose of operating the service. You are responsible for the content you share, including messages sent to other users.',
        ],
      },
      {
        heading: '7. Termination',
        paras: [
          'You may close your account at any time. We may suspend or terminate accounts that violate these Terms or pose a risk to other users or the platform. Sections that by their nature should survive termination will do so.',
        ],
      },
      {
        heading: '8. Disclaimers and limitation of liability',
        paras: [
          'MedBoard is provided "as is" without warranties of any kind. To the maximum extent permitted by law, MedBoard will not be liable for indirect, incidental, or consequential damages arising from your use of the service, including decisions made in reliance on information posted by other users.',
        ],
      },
      {
        heading: '9. Changes to these Terms',
        paras: [
          'We may update these Terms from time to time. If we make material changes, we will notify you by email or with a notice on the site. Continuing to use MedBoard after changes take effect means you accept the updated Terms.',
        ],
      },
      {
        heading: '10. Contact',
        paras: [],
        cross: {
          before:
            'Questions about these Terms? Contact us at legal@medboard.example. See also our ',
          label: 'Privacy Policy',
          href: '/privacy',
          after: '.',
        },
      },
    ],
  },
  uk: {
    title: 'Умови користування',
    updated: 'Оновлено: 1 липня 2026',
    intro:
      'Ласкаво просимо до MedBoard — платформи, що поєднує медичних працівників із клініками та лікарнями, які наймають. Ці Умови користування («Умови») регулюють ваш доступ до MedBoard і користування ним. Створюючи акаунт або користуючись сервісом, ви погоджуєтесь із цими Умовами.',
    sections: [
      {
        heading: '1. Хто може користуватися MedBoard',
        paras: [
          'Вам має бути щонайменше 18 років і ви маєте бути здатні укладати юридично зобов’язувальну угоду. Медичні працівники відповідають за достовірність зазначених документів і кваліфікацій. Роботодавці мають бути уповноважені наймати від імені організації, яку представляють.',
        ],
      },
      {
        heading: '2. Ваш акаунт',
        paras: [
          'Ви відповідаєте за свій акаунт і за збереження пароля в таємниці. Надавайте достовірну інформацію й підтримуйте її актуальною. Негайно повідомте нас, якщо підозрюєте несанкціоноване використання акаунта.',
        ],
      },
      {
        heading: '3. Прийнятне використання',
        paras: [
          'Ви погоджуєтесь не публікувати неправдиві чи оманливі вакансії, не спотворювати свою особу чи кваліфікацію, не переслідувати інших користувачів, не збирати й не зловживати даними платформи та не використовувати MedBoard у незаконних цілях. Вакансії мають відповідати чинному трудовому та антидискримінаційному законодавству.',
        ],
      },
      {
        heading: '4. Відносини між користувачами',
        paras: [
          'MedBoard — це майданчик, що сприяє знайомству між фахівцями та роботодавцями. Ми не є стороною жодних трудових відносин, утворених через платформу, і не гарантуємо працевлаштування, найм чи поведінку будь-якого користувача.',
        ],
      },
      {
        heading: '5. Довіра та безпека',
        id: 'trust',
        paras: [
          'Ми дбаємо про надійність MedBoard: можемо переглядати вакансії та профілі, перевіряти документи фахівців (де застосовно) і видаляти контент чи призупиняти акаунти, що порушують ці Умови. Роботодавцям слід самостійно перевіряти документи, ліцензії та рекомендації перед наймом. Якщо ви натрапите на підозрілу активність — вимоги оплати, тиск поза платформою чи спотворені оголошення — повідомте нам на safety@medboard.example.',
        ],
      },
      {
        heading: '6. Контент',
        paras: [
          'Ви зберігаєте право власності на опублікований контент. Публікуючи його, ви надаєте MedBoard невиключну ліцензію на його розміщення та показ для роботи сервісу. Ви відповідаєте за контент, яким ділитесь, зокрема за повідомлення іншим користувачам.',
        ],
      },
      {
        heading: '7. Припинення',
        paras: [
          'Ви можете закрити акаунт будь-коли. Ми можемо призупинити чи припинити акаунти, що порушують ці Умови або створюють ризик для інших користувачів чи платформи. Положення, які за своєю природою мають діяти після припинення, зберігають чинність.',
        ],
      },
      {
        heading: '8. Застереження та обмеження відповідальності',
        paras: [
          'MedBoard надається «як є», без жодних гарантій. У максимально дозволених законом межах MedBoard не несе відповідальності за непрямі, випадкові чи побічні збитки, що виникають унаслідок користування сервісом, зокрема за рішення, ухвалені на основі інформації від інших користувачів.',
        ],
      },
      {
        heading: '9. Зміни до цих Умов',
        paras: [
          'Ми можемо час від часу оновлювати ці Умови. Якщо зміни будуть суттєвими, ми повідомимо вас електронною поштою або сповіщенням на сайті. Продовження користування MedBoard після набуття змінами чинності означає вашу згоду з оновленими Умовами.',
        ],
      },
      {
        heading: '10. Контакти',
        paras: [],
        cross: {
          before:
            'Питання щодо цих Умов? Напишіть нам на legal@medboard.example. Дивіться також нашу ',
          label: 'Політику конфіденційності',
          href: '/privacy',
          after: '.',
        },
      },
    ],
  },
};

export function TermsContent() {
  const { locale } = useI18n();
  const doc = CONTENT[locale] ?? CONTENT.en;
  return (
    <>
      <PageTitle variant="h3" component="h1" fontWeight={800}>
        {doc.title}
      </PageTitle>
      <UpdatedAt>{doc.updated}</UpdatedAt>
      <IntroText>{doc.intro}</IntroText>

      {doc.sections.map((section) => (
        <React.Fragment key={section.heading}>
          <SectionTitle component="h2" id={section.id}>
            {section.heading}
          </SectionTitle>
          {section.paras.map((p, i) => (
            <BodyText key={i}>{p}</BodyText>
          ))}
          {section.cross && (
            <BodyText>
              {section.cross.before}
              <CrossLink href={section.cross.href}>{section.cross.label}</CrossLink>
              {section.cross.after}
            </BodyText>
          )}
        </React.Fragment>
      ))}
    </>
  );
}
