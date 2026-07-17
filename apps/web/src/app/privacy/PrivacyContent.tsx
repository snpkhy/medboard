'use client';

import React from 'react';

import type { Locale } from '../../i18n/config';
import { useI18n } from '../../i18n/I18nProvider';

import {
  BodyText,
  CrossLink,
  IntroText,
  PageTitle,
  SectionTitle,
  UpdatedAt,
} from './styled';

type Para = string | { b: string; rest: string };
interface Section {
  heading: string;
  paras: Para[];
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
    title: 'Privacy Policy',
    updated: 'Last updated: July 1, 2026',
    intro:
      'MedBoard ("we", "us", or "our") operates a job board that connects healthcare professionals with hiring clinics and hospitals. This Privacy Policy explains what information we collect, how we use it, and the choices you have. By using MedBoard, you agree to the practices described here.',
    sections: [
      {
        heading: '1. Information we collect',
        paras: [
          {
            b: 'Account information.',
            rest:
              ' When you register we collect your name, email address, password, and your role (healthcare professional or employer). Professionals may add a specialty, credentials, and availability; employers may add an organization name and job posting details.',
          },
          {
            b: 'Profile and application data.',
            rest:
              ' Information you choose to include in your profile, job posts, applications, and messages exchanged with other users on the platform.',
          },
          {
            b: 'Usage data.',
            rest:
              ' Basic technical information such as browser type, pages visited, and approximate location derived from your IP address, used to keep the service secure and improve it.',
          },
        ],
      },
      {
        heading: '2. How we use your information',
        paras: [
          'We use your information to operate the platform: creating and matching job postings, facilitating applications and messaging between professionals and employers, verifying credentials where applicable, sending service emails (such as confirmations and password resets), and maintaining the security and reliability of the service.',
        ],
      },
      {
        heading: '3. How we share information',
        paras: [
          'Your profile and application details are shared with the clinics or professionals you interact with — that is the purpose of the platform. We do not sell your personal information. We may share data with service providers who help us run MedBoard (for example, hosting and email delivery), under contracts that limit their use of it, or when required by law.',
        ],
      },
      {
        heading: '4. Data retention',
        paras: [
          'We keep your information for as long as your account is active or as needed to provide the service. You may delete your account at any time, after which we remove or anonymize your personal information within a reasonable period, except where retention is required by law.',
        ],
      },
      {
        heading: '5. Security',
        paras: [
          'We use industry-standard measures to protect your data, including encrypted connections and access controls. No method of transmission or storage is completely secure, so we cannot guarantee absolute security — please use a strong, unique password.',
        ],
      },
      {
        heading: '6. Your rights',
        paras: [
          'Depending on where you live, you may have the right to access, correct, export, or delete your personal information, and to object to or restrict certain processing. You can exercise most of these directly from your profile settings, or by contacting us.',
        ],
      },
      {
        heading: '7. Changes to this policy',
        paras: [
          'We may update this Privacy Policy from time to time. If we make material changes, we will notify you by email or with a notice on the site before the changes take effect.',
        ],
      },
      {
        heading: '8. Contact',
        paras: [],
        cross: {
          before: 'Questions about this policy or your data? Contact us at privacy@medboard.example. See also our ',
          label: 'Terms of Service',
          href: '/terms',
          after: '.',
        },
      },
    ],
  },
  uk: {
    title: 'Політика конфіденційності',
    updated: 'Оновлено: 1 липня 2026',
    intro:
      'MedBoard («ми», «нас» або «наш») керує майданчиком вакансій, що поєднує медичних працівників із клініками та лікарнями, які наймають. Ця Політика конфіденційності пояснює, яку інформацію ми збираємо, як її використовуємо та які у вас є можливості. Користуючись MedBoard, ви погоджуєтесь із практиками, описаними тут.',
    sections: [
      {
        heading: '1. Яку інформацію ми збираємо',
        paras: [
          {
            b: 'Дані акаунта.',
            rest:
              ' Під час реєстрації ми збираємо ваше ім’я, електронну пошту, пароль і роль (медичний працівник або роботодавець). Фахівці можуть додати спеціальність, документи та доступність; роботодавці — назву організації та деталі вакансій.',
          },
          {
            b: 'Дані профілю та заявок.',
            rest:
              ' Інформація, яку ви додаєте до профілю, вакансій, заявок і повідомлень з іншими користувачами платформи.',
          },
          {
            b: 'Дані використання.',
            rest:
              ' Базова технічна інформація — тип браузера, переглянуті сторінки та приблизне місцезнаходження за IP-адресою — для безпеки й покращення сервісу.',
          },
        ],
      },
      {
        heading: '2. Як ми використовуємо інформацію',
        paras: [
          'Ми використовуємо вашу інформацію для роботи платформи: створення й підбір вакансій, забезпечення заявок і листування між фахівцями та роботодавцями, перевірку документів (де застосовно), надсилання сервісних листів (підтвердження, скидання пароля) та підтримку безпеки й надійності сервісу.',
        ],
      },
      {
        heading: '3. Як ми ділимося інформацією',
        paras: [
          'Дані вашого профілю та заявок бачать клініки чи фахівці, з якими ви взаємодієте — це і є призначенням платформи. Ми не продаємо ваші персональні дані. Ми можемо надавати дані постачальникам послуг, які допомагають нам працювати (наприклад, хостинг і доставка пошти), за договорами, що обмежують їх використання, або коли цього вимагає закон.',
        ],
      },
      {
        heading: '4. Зберігання даних',
        paras: [
          'Ми зберігаємо вашу інформацію, поки ваш акаунт активний або поки це потрібно для надання сервісу. Ви можете видалити акаунт будь-коли, після чого ми видаляємо чи знеособлюємо ваші персональні дані в розумний строк, окрім випадків, коли зберігання вимагає закон.',
        ],
      },
      {
        heading: '5. Безпека',
        paras: [
          'Ми застосовуємо галузеві заходи захисту ваших даних, зокрема шифровані з’єднання й контроль доступу. Жоден метод передавання чи зберігання не є повністю безпечним, тож ми не можемо гарантувати абсолютну безпеку — використовуйте надійний унікальний пароль.',
        ],
      },
      {
        heading: '6. Ваші права',
        paras: [
          'Залежно від місця проживання ви можете мати право на доступ, виправлення, експорт або видалення персональних даних, а також заперечувати чи обмежувати певну обробку. Більшість із цього можна зробити прямо в налаштуваннях профілю або звернувшись до нас.',
        ],
      },
      {
        heading: '7. Зміни до цієї політики',
        paras: [
          'Ми можемо час від часу оновлювати цю Політику. Якщо зміни будуть суттєвими, ми повідомимо вас електронною поштою або сповіщенням на сайті до набуття ними чинності.',
        ],
      },
      {
        heading: '8. Контакти',
        paras: [],
        cross: {
          before: 'Питання щодо політики чи ваших даних? Напишіть нам на privacy@medboard.example. Дивіться також наші ',
          label: 'Умови користування',
          href: '/terms',
          after: '.',
        },
      },
    ],
  },
};

export function PrivacyContent() {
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
          <SectionTitle component="h2">{section.heading}</SectionTitle>
          {section.paras.map((p, i) => (
            <BodyText key={i}>
              {typeof p === 'string' ? (
                p
              ) : (
                <>
                  <b>{p.b}</b>
                  {p.rest}
                </>
              )}
            </BodyText>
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
