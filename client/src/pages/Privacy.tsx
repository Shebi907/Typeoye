import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, Lock, CalendarDays, ChevronDown, Info, Database, Sparkles, Globe2,
  Cookie, UserCheck, Users, Mail, User, FileText, ArrowRight,
} from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { SUPPORT_EMAIL } from '../config';
import { useSeo } from '../hooks/useSeo';
import './Privacy.css';

type SectionId =
  | 'introduction'
  | 'information-we-collect'
  | 'how-we-use-your-information'
  | 'third-party-services'
  | 'cookies'
  | 'your-rights-and-choices'
  | 'childrens-privacy'
  | 'contact-us';

interface PrivacySection {
  id: SectionId;
  number: string;
  title: string;
  preview: string;
  icon: React.ElementType;
  content: React.ReactNode;
}

const LINK_STYLE = {
  color: 'var(--color-accent-text)',
} as React.CSSProperties;

const SECTIONS: PrivacySection[] = [
  {
    id: 'information-we-collect',
    number: '01',
    title: 'Information We Collect',
    preview: 'The exact information Typeoye stores — and that guest use is never saved.',
    icon: Database,
    content: (
      <>
        <p>
          If you use Typeoye without signing in (as a guest), we do not collect or store anything about
          your typing. Guest sessions run entirely in your browser and are never saved to our servers. The
          data listed below is only collected for signed-in accounts.
        </p>
        <h4>Account information</h4>
        <ul>
          <li>
            When you create an account you provide a <strong>username</strong>, an{' '}
            <strong>email address</strong>, a <strong>password</strong>, and a{' '}
            <strong>security question and answer</strong> used for account recovery.
          </li>
          <li>
            Passwords are stored only as a <strong>one-way cryptographic hash</strong>. We cannot read
            your password back, and we never see your plaintext password after you set it.
          </li>
          <li>
            If you sign in with Google, we receive the name and email Google shares with us. We never
            receive your Google password.
          </li>
        </ul>
        <h4>Profile and preferences</h4>
        <ul>
          <li>
            You can optionally set a <strong>display name</strong>, a short <strong>bio</strong>, and a{' '}
            <strong>profile picture</strong>, which we store for you.
          </li>
          <li>
            We save your in-app preferences such as theme, font, font size, caret style, default test
            duration, and whether numbers and punctuation appear in your test text.
          </li>
        </ul>
        <h4>Typing practice data</h4>
        <ul>
          <li>
            When you are signed in, completed sessions are saved so you can review them: the mode
            (typing test, practice, lesson, or game), the date and duration, your <strong>WPM</strong> and{' '}
            <strong>accuracy</strong>, correct and attempted word counts, and the text you were shown and
            what you typed, word by word, including per-word timing.
          </li>
          <li>
            From this data we derive items such as your <strong>weak keys</strong>, lesson-by-lesson
            accuracy, <strong>streak history</strong>, and <strong>game scores</strong>.
          </li>
        </ul>
        <h4>Progress, achievements, and certificates</h4>
        <ul>
          <li>
            We save completed lessons and exercises, XP, level, badges, best and average WPM and
            accuracy, total practice time, and leaderboard placement.
          </li>
          <li>
            When you earn a certificate you type the <strong>name</strong> to print on it. That name is
            used only to render the PDF you download and is <strong>not saved</strong> to your account.
            The underlying test is saved like any other signed-in session.
          </li>
        </ul>
        <h4>Messages you send us</h4>
        <ul>
          <li>
            If you use the contact form, we keep your <strong>name</strong>, <strong>email
            address</strong>, <strong>topic</strong>, and <strong>message</strong> so we can respond and
            track issues.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-your-information',
    number: '02',
    title: 'How We Use Your Information',
    preview: 'How your data powers tests, leaderboards, certificates, and account security.',
    icon: Sparkles,
    content: (
      <>
        <ul>
          <li>
            <strong>Operating the service</strong> — displaying typing tests, practice drills, lessons,
            and games, and saving your results so you can review progress and spot trends.
          </li>
          <li>
            <strong>Leaderboards</strong> — ranking eligible sessions (timed tests and games finished at
            90% accuracy or higher) by best WPM and showing your personal rank.
          </li>
          <li>
            <strong>Certificates</strong> — checking whether a single run meets both thresholds (30 WPM
            and 90% accuracy) and generating your PDF.
          </li>
          <li>
            <strong>Account security and sign-in</strong> — hashing passwords, security-question
            recovery, temporary lockouts after repeated failed attempts, and rate limiting.
          </li>
          <li>
            <strong>Personalization</strong> — remembering your settings across devices when you are
            signed in.
          </li>
          <li>
            <strong>Fairness and support</strong> — keeping the leaderboard fair, responding to your
            messages, and improving features.
          </li>
        </ul>
        <p>
          We never sell your personal information. We do not make automated decisions about you beyond
          the ranking, gamification, and certificate features you use.
        </p>
      </>
    ),
  },
  {
    id: 'third-party-services',
    number: '03',
    title: 'Third-Party Services',
    preview: 'The outside services used to provide sign-in, fonts, hosting, and storage.',
    icon: Globe2,
    content: (
      <>
        <h4>Hosting and infrastructure</h4>
        <p>
          The service runs on third-party cloud providers — the application on Render and the database on
          MongoDB Atlas. These providers process data only as needed to host the service, and we rely on
          their security practices to keep it running safely.
        </p>
        <h4>Google Sign-In</h4>
        <p>
          If you sign in with Google, Google runs its own authentication flow on its own pages and may
          place its own cookies. We receive only the account information Google shares with us (such as
          your name and email) and never your Google password.
        </p>
        <h4>Google Fonts</h4>
        <p>
          The site loads the Inter and JetBrains Mono typefaces from Google&apos;s font CDN. When the page
          loads, your browser requests these fonts from Google, so Google may receive a standard web
          request (including your IP address and the referring page). Google&apos;s handling of that
          request is governed by Google&apos;s own privacy policy.
        </p>
        <h4>Analytics</h4>
        <p>
          Typeoye does not run Google Analytics or any other third-party analytics, tracking, or
          fingerprinting scripts. We do not track you across other websites.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    number: '04',
    title: 'Cookies and Similar Technologies',
    preview: 'What cookies and browser storage are really used for — no tracking cookies.',
    icon: Cookie,
    content: (
      <>
        <p>
          Typeoye itself does not set tracking cookies. Here is what actually happens in your browser:
        </p>
        <ul>
          <li>
            <strong>Sign-in tokens</strong> — when you sign in, we keep a token in your browser&apos;s
            local storage so you stay signed in. This is not a traditional login cookie.
          </li>
          <li>
            <strong>Preferences and recent settings</strong> — small items in your browser&apos;s local
            and session storage, such as your theme, font size, last chosen test duration and difficulty,
            and (for guests only) which typing paragraphs you have already seen so you are not shown
            repeats.
          </li>
          <li>
            <strong>Google services</strong> — as described above, Google Sign-In and Google Fonts may
            place Google cookies or make requests to Google when you use them.
          </li>
        </ul>
        <p>
          You are in control: every browser lets you block or delete cookies and site data, browse
          privately, and clear site storage (including storage for typeoye.com). Clearing this data will
          not stop you from typing — you will simply be treated as a guest, may need to sign in again, and
          may lose saved preferences.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights-and-choices',
    number: '05',
    title: 'Your Rights and Choices',
    preview: 'How to view, copy, correct, or delete your data today.',
    icon: UserCheck,
    content: (
      <>
        <p>
          Typeoye does not yet have a self-serve &ldquo;download my data&rdquo; or &ldquo;delete my
          account&rdquo; button. Until we build those, here is exactly how your rights are handled:
        </p>
        <ul>
          <li>
            <strong>See your data</strong> — most of what we hold is already visible inside the app: your
            results history, statistics, leaderboard position, profile, and the certificates you have
            generated.
          </li>
          <li>
            <strong>Get a copy of your data</strong> — email us at{' '}
            <a href="mailto:contact.typeoye@gmail.com" style={LINK_STYLE}>
              contact.typeoye@gmail.com
            </a>{' '}
            from the email address on your account and include your username. We will provide the data we
            hold about you.
          </li>
          <li>
            <strong>Correct your data</strong> — update your username, display name, avatar, password,
            security question, and preferences from your Profile and Settings pages. Changing the email
            address on your account is currently handled manually by support.
          </li>
          <li>
            <strong>Delete your account and data</strong> — email the same address with your username. We
            will permanently delete your account and its data: saved tests, practice sessions, game
            results, lesson progress, streaks, achievements, settings, and profile.
          </li>
        </ul>
        <p>
          Guests have nothing to delete, because we never store guest sessions. Requests are handled
          manually, so they may take a little time, but we aim to respond promptly and free of charge.
        </p>
      </>
    ),
  },
  {
    id: 'childrens-privacy',
    number: '06',
    title: "Children's Privacy",
    preview: 'Our approach to younger users and guidance for parents and guardians.',
    icon: Users,
    content: (
      <>
        <p>
          Typeoye is a typing practice tool used by people of all ages, including school-age children and
          teenagers. We are transparent about how we handle children&apos;s data:
        </p>
        <ul>
          <li>
            We collect the same limited information from minors as from any other user — a username, an
            email address, and typing scores — and do not knowingly collect anything more from children.
          </li>
          <li>
            Because creating an account requires an email address, we recommend that parents or guardians
            help children set up and manage their accounts.
          </li>
          <li>
            If you are a parent or guardian and are concerned about your child&apos;s account or data,
            contact us — including to review or delete the account.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'contact-us',
    number: '07',
    title: 'Contact Us',
    preview: 'Reach us with questions or requests about your data.',
    icon: Mail,
    content: (
      <>
        <p>
          If you have questions, concerns, or requests about this Privacy Policy or about your personal
          information, email us at{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold hover:underline"
            style={{ color: 'var(--color-accent-text)' }}
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
        <p>
          For deletion or data-access requests, please email from the address on your account and include
          your username so we can verify and act on the request. We will do our best to respond quickly.
        </p>
      </>
    ),
  },
];

const PRIVACY_POLICY_DATE = 'September 18, 2026';

const TOC_ITEMS: { id: SectionId; number: string; title: string; icon: React.ElementType }[] = [
  { id: 'introduction', number: '00', title: 'Introduction', icon: FileText },
  ...SECTIONS.slice(0, 3).map(({ id, number, title, icon }) => ({ id, number, title, icon })),
  ...SECTIONS.slice(3).map(({ id, number, title, icon }) => ({ id, number, title: id === 'cookies' ? 'Cookies and Tracking' : title, icon })),
];

export default function Privacy() {
  useSeo({
    title: 'Privacy Policy | Typeoye',
    description:
      'What Typeoye collects and stores — your account, typing results, progress, and certificates — how it is used, the third-party services we rely on, and how to access or delete your data.',
    canonicalPath: '/privacy',
  });
  const lastUpdated = PRIVACY_POLICY_DATE;
  const [activeId, setActiveId] = useState<SectionId>('introduction');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && TOC_ITEMS.some((item) => item.id === entry.target.id)) {
            setActiveId(entry.target.id as SectionId);
          }
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );
    TOC_ITEMS.forEach(({ id }) => {
      const element = sectionRefs.current[id] ?? document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: SectionId) => {
    const element = sectionRefs.current[id] ?? document.getElementById(id);
    if (element) {
      const top = element.getBoundingClientRect().top + window.pageYOffset - 104;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    setActiveId(id);
    setMobileNavOpen(false);
  };

  const activeTitle = TOC_ITEMS.find((item) => item.id === activeId)?.title ?? 'On this page';
  const tocLink = (item: (typeof TOC_ITEMS)[number], compact = false) => (
    <a
      key={item.id}
      href={`#${item.id}`}
      className={`pp-toc-link${activeId === item.id ? ' is-active' : ''}${compact ? ' is-compact' : ''}`}
      aria-current={activeId === item.id ? 'location' : undefined}
      onClick={(event) => { event.preventDefault(); scrollToSection(item.id); }}
    >
      <span className="pp-toc-icon"><item.icon size={15} aria-hidden="true" /></span>
      <span>{item.title}</span>
    </a>
  );

  return (
    <PageWrapper noHeader fullWidth className="privacy-page">
      <div className="pp-shell">
        <header className="pp-hero">
          <div className="pp-hero-copy">
            <span className="pp-eyebrow"><Shield size={14} aria-hidden="true" /> YOUR PRIVACY MATTERS</span>
            <h1>Privacy Policy</h1>
            <span className="pp-title-accent" aria-hidden="true" />
            <p>Learn how Typeoye collects, uses and protects your information when you use our typing tools and services.</p>
            <div className="pp-updated"><CalendarDays size={15} aria-hidden="true" /><span>Last updated</span><strong>{lastUpdated}</strong></div>
          </div>
          <div className="pp-hero-art" aria-hidden="true">
            <span className="pp-orbit pp-orbit-one" />
            <span className="pp-orbit pp-orbit-two" />
            <span className="pp-float pp-float-file"><FileText size={19} /></span>
            <span className="pp-float pp-float-user"><User size={18} /></span>
            <span className="pp-shield"><Shield size={83} strokeWidth={1.45} /><Lock className="pp-lock" size={26} /></span>
            <span className="pp-float pp-float-info"><Info size={18} /></span>
          </div>
        </header>

        <div className="pp-layout">
          <aside className="pp-sidebar" aria-label="Privacy policy navigation">
            <div className="pp-mobile-toc">
              <button type="button" className="pp-mobile-toc-trigger" aria-expanded={mobileNavOpen} aria-controls="pp-mobile-toc-list" onClick={() => setMobileNavOpen((value) => !value)}>
                <span><small>PRIVACY GUIDE</small><strong>{activeTitle}</strong></span>
                <ChevronDown size={18} className={mobileNavOpen ? 'is-open' : ''} aria-hidden="true" />
              </button>
              {mobileNavOpen && <nav id="pp-mobile-toc-list" className="pp-mobile-toc-list" aria-label="On this page">{TOC_ITEMS.map((item) => tocLink(item, true))}</nav>}
            </div>
            <nav className="pp-desktop-toc" aria-label="Privacy Guide">
              <div className="pp-toc-heading"><span className="pp-toc-heading-icon"><Shield size={23} /></span><div><strong>Privacy Guide</strong><small>Explore our privacy practices and policies.</small></div></div>
              <div className="pp-toc-links">{TOC_ITEMS.map((item) => tocLink(item))}</div>
            </nav>
            <div className="pp-sidebar-panels">
              <section className="pp-commitment-card"><span className="pp-sidebar-panel-icon"><Shield size={16} /></span><div><strong>Privacy Commitment</strong><p>Our policy says Typeoye does not sell personal information, and guest typing sessions are not saved to our servers.</p></div></section>
              <section className="pp-help-card"><span className="pp-sidebar-panel-icon"><Mail size={16} /></span><div><strong>Need Help?</strong><p>Have questions about your privacy?</p><Link to="/contact">Contact Support <ArrowRight size={13} /></Link></div></section>
            </div>
          </aside>

          <div className="pp-main-column">
            <section className="pp-policy-card" aria-label="Privacy Policy content">
              <div id="introduction" ref={(element) => { sectionRefs.current.introduction = element; }} className="pp-policy-intro"><span className="pp-intro-icon"><Shield size={18} /></span><div><span className="pp-section-number">INTRODUCTION</span><p>This policy describes the information Typeoye handles and the choices available to you. The sections below reflect the services and data practices described in the current policy.</p></div></div>
              <div className="pp-policy-sections">
                {SECTIONS.map((section) => {
                  const Icon = section.icon;
                  return (
                    <article
                      key={section.id}
                      id={section.id}
                      ref={(element) => { sectionRefs.current[section.id] = element; }}
                      className="pp-section"
                    >
                      <header className="pp-section-heading">
                        <span className="pp-section-icon"><Icon size={19} aria-hidden="true" /></span>
                        <div><span className="pp-section-number">SECTION {section.number}</span><h2>{section.title}</h2></div>
                      </header>
                      <div className="pp-section-content">{section.content}</div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="pp-contact-card" aria-labelledby="pp-contact-title">
              <span className="pp-contact-icon"><Mail size={21} aria-hidden="true" /></span>
              <div><h2 id="pp-contact-title">Have Questions About Your Privacy?</h2><p>If you have questions or concerns about this Privacy Policy, please contact the Typeoye team.</p></div>
              <Link to="/contact" className="pp-primary-link">Contact Us <ArrowRight size={16} aria-hidden="true" /></Link>
            </section>

            <section className="pp-related" aria-labelledby="pp-related-title">
              <div className="pp-related-heading"><span>MORE INFORMATION</span><h2 id="pp-related-title">Related Policies</h2></div>
              <div className="pp-related-grid">
                <Link to="/terms" className="pp-related-link"><span className="pp-related-icon"><FileText size={17} /></span><span><strong>Terms and Conditions</strong><small>Read the rules for using Typeoye.</small></span><ArrowRight size={16} /></Link>
                <Link to="/contact" className="pp-related-link"><span className="pp-related-icon"><Mail size={17} /></span><span><strong>Contact Us</strong><small>Get in touch with our support team.</small></span><ArrowRight size={16} /></Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
