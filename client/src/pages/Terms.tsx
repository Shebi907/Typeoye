import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck, ScrollText, CalendarDays, ChevronDown, Sparkles, User, Award,
  Copyright, CloudOff, Ban, Mail, FileText, Lock, Info, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { SUPPORT_EMAIL } from '../config';
import { useSeo } from '../hooks/useSeo';
import './Terms.css';

type SectionId =
  | 'service-description'
  | 'account-responsibilities'
  | 'certificate-and-leaderboard'
  | 'intellectual-property'
  | 'service-availability-and-disclaimers'
  | 'account-termination-and-changes'
  | 'contact-us';

const LINK_STYLE = {
  fontWeight: 600,
  color: 'var(--color-accent-text)',
} as const;

interface TermsSection {
  id: SectionId;
  number: string;
  title: string;
  preview: string;
  icon: React.ElementType;
  content: React.ReactNode;
}

const SECTIONS: TermsSection[] = [
  {
    id: 'service-description',
    number: '01',
    title: 'Service Description',
    preview: 'What Typeoye offers, that it is free, and how guest use works.',
    icon: Sparkles,
    content: (
      <>
        <p>
          Typeoye is an online typing platform. It is <strong>free to use</strong>, and there is currently
          no paid tier or subscription. The service offers:
        </p>
        <ul>
          <li>
            <strong>Typing tests</strong> — timed tests you can adjust from 1 to 15 minutes at Easy,
            Medium, or Hard difficulty.
          </li>
          <li>
            <strong>Practice drills</strong> — free-form drills (character, combination, word, sentence,
            paragraph, and quick), plus pasting your own custom text.
          </li>
          <li>
            <strong>The Learn course</strong> — a structured 16-lesson path across four stages that
            unlocks one lesson at a time.
          </li>
          <li>
            <strong>Games</strong> — Typing Race, Falling Words, and Sudden Death Sprint.
          </li>
          <li>
            <strong>Certificates</strong> — a downloadable PDF you can earn by meeting the requirements
            described in section 03.
          </li>
          <li>
            <strong>A leaderboard</strong> and 1v1 typing challenges.
          </li>
        </ul>
        <p>
          You can use Typeoye <strong>without an account</strong>: guests can take tests, practice, play
          games, and earn certificates, but <strong>guest sessions are never saved</strong>. If you want
          your results, progress, and streaks to be stored — or to appear on the leaderboard — create a
          free account. These terms apply to all use of the service, whether or not you sign in.
        </p>
      </>
    ),
  },
  {
    id: 'account-responsibilities',
    number: '02',
    title: 'Account Responsibilities',
    preview: 'Your duties when creating and using a Typeoye account.',
    icon: User,
    content: (
      <>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Accurate information
        </p>
        <p>
          When you create an account you provide a username, email address, and a security question and
          answer. You agree to give truthful, current information and to keep it up to date. One account
          per person is expected; creating extra accounts to manipulate rankings or achievements is not
          allowed.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Keeping your credentials safe
        </p>
        <p>
          You are responsible for your password and sign-in method. Don't share them, and if you think
          your account has been compromised, reset your password or contact us. Activity on your account
          is your responsibility.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          No abuse of the platform
        </p>
        <p>
          Don't use automation of any kind to take tests or inflate typing scores, and don't try to
          manipulate your WPM, accuracy, or leaderboard position. Don't interfere with the service,
          attempt to access other users' data, or use Typeoye for anything unlawful. To be clear, using
          logins, bots, scripts, or automated tools to take tests or boost leaderboard rankings is a
          violation of these terms.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Custom text
        </p>
        <p>
          If you paste your own custom text for practice, you're responsible for it: don't submit text
          that violates others' rights or any applicable law.
        </p>
      </>
    ),
  },
  {
    id: 'certificate-and-leaderboard',
    number: '03',
    title: 'Certificate & Leaderboard Disclaimer',
    preview: 'What a Typeoye certificate and leaderboard ranking actually represent.',
    icon: Award,
    content: (
      <>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          What the certificate is
        </p>
        <p>
          A Typeoye certificate is a skill-achievement record produced by Typeoye and generated as a PDF
          you can download. It is awarded when a <strong>single</strong> test meets <strong>both</strong>{' '}
          thresholds: <strong>at least 30 WPM</strong> and <strong>at least 90% accuracy</strong> in the
          same run.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          It is not an accredited qualification
        </p>
        <p>
          The certificate is <strong>not</strong> an officially accredited, certified, or
          government-recognized qualification. It documents typing performance measured under Typeoye's
          own scoring rules (WPM counts fully correct words; accuracy is correct words divided by
          attempted words). We do not warrant that any employer, school, or other institution will accept
          it — confirming that is up to you.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          How the leaderboard works
        </p>
        <p>
          The leaderboard ranks signed-in users by their best WPM on qualifying runs: timed typing tests
          and games finished at <strong>90% accuracy or higher</strong>. Rankings can be filtered by
          period (Today, This Week, This Month, or All Time) and reflect performance under Typeoye's own
          scoring and measurement, not any external standard. Rankings change as new qualifying runs are
          recorded.
        </p>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    number: '04',
    title: 'Intellectual Property',
    preview: 'Ownership of the service and how your custom text is handled.',
    icon: Copyright,
    content: (
      <p>
        Typeoye owns the service and its content: the code, design, branding, lessons, exercises,
        practice texts, and certificate design are protected by applicable intellectual property laws.
        You may use them only as part of using the service and may not copy, redistribute, or reuse
        Typeoye's content for other purposes without our permission, although you may keep and share the
        certificate PDF you earn. Custom text you provide for practice remains your own content: we
        process it only to provide the feature and do not publish it.
      </p>
    ),
  },
  {
    id: 'service-availability-and-disclaimers',
    number: '05',
    title: 'Service Availability & Disclaimers',
    preview: 'How the service is provided and the limits of its availability.',
    icon: CloudOff,
    content: (
      <>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          As is
        </p>
        <p>
          Typeoye is provided <strong>"as is" and "as available"</strong> without warranties of any kind,
          including no guarantee of uninterrupted availability or error-free results. We work to keep the
          service running, but it may be unavailable from time to time for maintenance or technical
          issues, and we are not liable for interruptions or lost data.
        </p>
      </>
    ),
  },
  {
    id: 'account-termination-and-changes',
    number: '06',
    title: 'Account Termination & Changes',
    preview: 'When accounts may be suspended and how these terms may change.',
    icon: Ban,
    content: (
      <>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Termination
        </p>
        <p>
          We may suspend or terminate accounts that violate these terms — including cheating, automation,
          abuse, or unlawful activity — at our discretion and with or without notice where appropriate.
          You may stop using the service at any time. To have your account and data deleted, contact us
          (deletion is currently handled manually — see our Privacy Policy). Guests have nothing to
          delete, because guest sessions are never saved.
        </p>
        <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Changes to these terms
        </p>
        <p>
          We may update these terms as the service evolves or for legal, operational, or regulatory
          reasons. Updates are posted on this page with the date shown at the top. Continuing to use
          Typeoye after changes take effect means you accept the updated terms; for significant changes
          we will aim to give reasonable notice on the site.
        </p>
      </>
    ),
  },
  {
    id: 'contact-us',
    number: '07',
    title: 'Contact Us',
    preview: 'Questions or concerns about these terms and conditions.',
    icon: Mail,
    content: (
      <p>
        If you have any questions or concerns regarding these Terms and Conditions, please contact us at{' '}
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="font-semibold hover:underline"
          style={LINK_STYLE}
        >
          {SUPPORT_EMAIL}
        </a>
        .
      </p>
    ),
  },
];

const TERMS_LAST_UPDATED = 'September 18, 2026';

export default function Terms() {
  useSeo({
    title: 'Terms and Conditions | Typeoye',
    description:
      'Read the Typeoye terms and conditions covering the free typing test, practice drills, 16-lesson Learn course, games, certificates, and leaderboard, including account rules and disclaimers.',
    canonicalPath: '/terms',
  });
  const lastUpdated = TERMS_LAST_UPDATED;
  const [activeId, setActiveId] = useState<SectionId>('service-description');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (current && SECTIONS.some((section) => section.id === current.target.id)) {
          setActiveId(current.target.id as SectionId);
        }
      },
      { rootMargin: '-90px 0px -70px 0px', threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = sectionRefs.current[s.id];
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: SectionId) => {
    setActiveId(id);
    setMobileNavOpen(false);
  };

  return (
    <PageWrapper noHeader fullWidth manageTitle={false} className="terms-page">
      <div className="tc-shell">
        <header className="tc-hero">
          <div className="tc-hero-copy">
            <span className="tc-eyebrow"><ScrollText size={14} /> Terms of Service</span>
            <h1>Terms &amp; Conditions</h1>
            <p>Please read these terms carefully to understand the rules and conditions for using Typeoye.</p>
            <div className="tc-updated"><CalendarDays size={16} /><span>Last updated</span><strong>{lastUpdated}</strong></div>
          </div>
          <div className="tc-hero-art" aria-hidden="true">
            <div className="tc-art-orbit tc-art-orbit-one" />
            <div className="tc-art-orbit tc-art-orbit-two" />
            <span className="tc-art-float tc-art-float-file"><FileText size={22} /></span>
            <span className="tc-art-float tc-art-float-lock"><Lock size={19} /></span>
            <div className="tc-art-document"><ScrollText size={72} strokeWidth={1.5} /><span><ShieldCheck size={25} /></span></div>
          </div>
        </header>

        <div className="tc-mobile-nav">
          <button type="button" className="tc-mobile-toggle" onClick={() => setMobileNavOpen((value) => !value)} aria-expanded={mobileNavOpen} aria-controls="tc-mobile-links">
            <span><ScrollText size={18} /> Terms Guide</span>
            <ChevronDown size={18} className={mobileNavOpen ? 'is-open' : ''} />
          </button>
          {mobileNavOpen && (
            <nav className="tc-mobile-links" id="tc-mobile-links" aria-label="Terms sections">
              {SECTIONS.map((section) => (
                <a key={section.id} href={`#${section.id}`} className={activeId === section.id ? 'is-active' : ''} onClick={() => handleNavClick(section.id)}>
                  <span>{section.number}</span>{section.title}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="tc-layout">
          <aside className="tc-sidebar">
            <nav className="tc-guide" aria-label="Terms sections">
              <div className="tc-guide-heading">
                <span className="tc-guide-icon"><ScrollText size={23} /></span>
                <span><strong>Terms Guide</strong><small>Navigate our terms and conditions.</small></span>
              </div>
              <div className="tc-guide-divider" />
              <ul>
                {SECTIONS.map((section) => {
                  const Icon = section.icon;
                  return (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className={activeId === section.id ? 'is-active' : ''} aria-current={activeId === section.id ? 'location' : undefined} onClick={() => handleNavClick(section.id)}>
                        <span className="tc-link-icon"><Icon size={16} /></span><span className="tc-link-number">{section.number}</span><span className="tc-link-title">{section.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="tc-sidebar-note"><span><Info size={16} /></span><p>These terms describe Typeoye’s current services and the rules that apply when you use them.</p></div>
          </aside>

          <div className="tc-content-column">
            <section className="tc-intro">
              <span className="tc-intro-icon"><ShieldCheck size={20} /></span>
              <p>Typeoye is a free typing platform for tests, practice, lessons, games, certificates, and challenges. By accessing or using Typeoye, you agree to these terms. They apply whether or not you create an account.</p>
            </section>

            <div className="tc-sections">
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                return (
                  <article className="tc-section" key={section.id} id={section.id} ref={(element) => { sectionRefs.current[section.id] = element; }}>
                    <header className="tc-section-heading">
                      <span className="tc-section-icon"><Icon size={19} /></span>
                      <span><small>Section {section.number}</small><h2>{section.title}</h2></span>
                    </header>
                    <div className="tc-section-content">{section.content}</div>
                  </article>
                );
              })}
            </div>

            <section className="tc-contact-panel">
              <span className="tc-contact-icon"><Mail size={22} /></span>
              <div><small>We’re here to help</small><h2>Questions About Our Terms?</h2><p>If you have any questions about these Terms and Conditions, please contact the Typeoye team.</p></div>
              <Link to="/contact" className="tc-contact-button">Contact Us <ArrowRight size={16} /></Link>
            </section>

            <nav className="tc-related" aria-label="Related pages">
              <Link to="/privacy"><span className="tc-related-icon"><ShieldCheck size={17} /></span><span><strong>Privacy Policy</strong><small>How Typeoye handles information.</small></span><ArrowRight size={16} /></Link>
              <Link to="/about"><span className="tc-related-icon"><Info size={17} /></span><span><strong>About Us</strong><small>Learn more about Typeoye.</small></span><ArrowRight size={16} /></Link>
              <Link to="/contact"><span className="tc-related-icon"><Mail size={17} /></span><span><strong>Contact Us</strong><small>Get in touch with our team.</small></span><ArrowRight size={16} /></Link>
            </nav>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
