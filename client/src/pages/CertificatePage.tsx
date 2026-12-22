import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, Check, ChevronDown, Clock, FileBadge, Fingerprint, Gauge, Keyboard, LineChart, Play, ShieldCheck, Target, Timer, UserRound } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Logo } from '../components/layout/Logo';
import { useAuthStore } from '../store/authStore';
import { preloadCertificateParagraph } from '../services/certificate.service';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import './CertificatePage.css';

const DURATIONS = [60, 120, 300, 600, 900];
const STEPS = [
  ['Enter your name', 'Use the name you want printed on your certificate.'],
  ['Choose a duration', 'Select a short check or a longer timed session.'],
  ['Complete the test', 'Copy the passage until the test finishes.'],
  ['Download your certificate', 'Meet both thresholds to download your PDF.'],
] as const;
const INCLUDES = [
  [UserRound, 'Recipient name', 'The full name you enter before starting.'],
  [Gauge, 'Typing speed', 'Your verified words per minute.'],
  [Target, 'Typing accuracy', 'The percentage of attempted words typed correctly.'],
  [Clock, 'Test duration', 'The elapsed duration of the completed test.'],
  [Fingerprint, 'Certificate ID', 'An identifier generated for the certificate.'],
] as const;
const FAQ = [
  ['What are the certificate requirements?', 'Reach at least 30 WPM and 90% accuracy in the same completed certificate test. Both thresholds must be met.'],
  ['Can I choose my test duration?', 'Yes. Choose 1, 2, 5, 10 or 15 minutes before starting the test.'],
  ['What happens if I do not qualify?', 'Your results will show your performance, but the certificate download is available only when you meet both requirements.'],
  ['Can I attempt the test again?', 'Yes. Return to certificate setup and start another test whenever you are ready.'],
  ['How is typing accuracy calculated?', 'Accuracy is the number of correctly typed words divided by the number of attempted words, expressed as a percentage.'],
  ['How can I access my certificate?', 'After a qualifying test, select Download Certificate in the results. The PDF is saved by your browser; keep that file for future access.'],
] as const;
const EXPLORE = [
  [Keyboard, 'Typing Test', 'Measure speed and accuracy in a timed passage.', '/test'],
  [Target, 'Typing Practice', 'Work on specific keys and typing exercises.', '/practice'],
  [BookOpen, 'Learn Typing', 'Build skills with structured typing lessons.', '/lessons'],
  [LineChart, 'Typing Progress', 'Review your recorded typing activity.', '/progress'],
] as const;

function CertificateIllustration() {
  return (
    <svg className="cert-hero-art" viewBox="0 0 300 150" aria-hidden="true">
      <defs>
        <linearGradient id="cert-paper" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#dce3ff" />
        </linearGradient>
        <linearGradient id="cert-gold" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#ffe99c" /><stop offset="1" stopColor="#e9a83f" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="133" rx="112" ry="9" fill="#182875" opacity=".24" />
      <g transform="rotate(-7 140 75)">
        <rect x="48" y="17" width="198" height="117" rx="8" fill="#182875" opacity=".2" />
        <rect x="44" y="12" width="198" height="117" rx="7" fill="url(#cert-paper)" />
        <rect x="52" y="20" width="182" height="101" rx="3" fill="none" stroke="#7888dd" strokeWidth="1.5" />
        <path d="M56 35V24h14M216 24h14v11M56 106v11h14M216 117h14v-11" stroke="#6a62c8" strokeWidth="2" fill="none" />
        <path d="M106 42h74M94 51h98" stroke="#4559b8" strokeWidth="4" strokeLinecap="round" />
        <path d="M88 69h108M109 77h66" stroke="#a4b0e2" strokeWidth="3" strokeLinecap="round" />
        <path d="M102 97h80" stroke="#6b62ba" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="translate(226 96) rotate(12)">
        <path d="M-13 8l-4 29 13-7 10 8 3-31" fill="#7564d8" />
        <path d="M1 8l3 23 11 6-1-29" fill="#a598ff" />
        <circle r="19" fill="url(#cert-gold)" stroke="#d99534" strokeWidth="2" />
        <circle r="13" fill="none" stroke="#b97727" strokeWidth="1.5" />
        <path d="M-6 0l4 4 8-9" stroke="#9b6021" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M25 48v12m-6-6h12M265 27v10m-5-5h10" stroke="#c8c1ff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function CertificatePage() {
  useSeo({
    title: 'Typing Certificate – Test Your Speed & Accuracy | Typeoye',
    description: 'Take a timed typing test and earn a typing certificate based on your WPM and accuracy. See the requirements and get started with Typeoye.',
    canonicalPath: '/certificate',
  });
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([question, answer]) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  });
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState(() => (profile?.displayName || user?.username || '').trim());
  const [duration, setDuration] = useState(60);
  const [touched, setTouched] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const invalid = touched && !name.trim();
  const start = async () => {
    const trimmed = name.trim();
    if (!trimmed || preparing) {
      if (!trimmed) setTouched(true);
      return;
    }
    sessionStorage.setItem('typeoye_cert_name', trimmed);
    setPreparing(true);
    await preloadCertificateParagraph();
    setPreparing(false);
    navigate(`/test?cert=1&duration=${duration}`);
  };
  return (
    <PageWrapper fullWidth manageTitle={false} className="cert-page">
      <div className="cert-container">
        <header className="cert-hero">
          <div className="cert-hero-copy">
            <span className="cert-kicker"><Award size={16} /> Typing certificates</span>
            <h1>Get Your Typing Certificate</h1>
            <p>Complete a timed test with at least 30 WPM and 90% accuracy to earn your certificate.</p>
          </div>
          <CertificateIllustration />
        </header>

        <div className="cert-workspace">
          <section className="cert-panel cert-form-panel" aria-labelledby="cert-setup-heading">
            <div className="cert-panel-heading">
              <span className="cert-icon"><FileBadge size={22} /></span>
              <div><h2 id="cert-setup-heading">Certificate Setup</h2><p>Personalize your timed test.</p></div>
            </div>
            <form onSubmit={(event) => { event.preventDefault(); void start(); }}>
              <label className="cert-label" htmlFor="cert-name">Your Full Name</label>
              <div className={`cert-input-wrap${invalid ? ' cert-invalid' : ''}`}>
                <UserRound size={19} aria-hidden="true" />
                <input id="cert-name" data-testid="cert-page-name" value={name} maxLength={60}
                  placeholder="Enter your full name" onChange={(event) => setName(event.target.value)}
                  onBlur={() => setTouched(true)} aria-invalid={invalid} aria-describedby={invalid ? 'cert-name-error' : undefined} />
              </div>
              {invalid && <p className="cert-error" id="cert-name-error">Please enter your name to continue.</p>}
              <fieldset className="cert-duration-field">
                <legend className="cert-label">Choose Duration</legend>
                <div className="cert-durations" data-testid="cert-page-durations">
                  {DURATIONS.map((seconds) => (
                    <button key={seconds} type="button" data-testid={`cert-page-duration-${seconds}`}
                      aria-pressed={duration === seconds} onClick={() => setDuration(seconds)}>
                      <Timer size={16} aria-hidden="true" />
                      <strong>{seconds / 60}</strong><small>{seconds === 60 ? 'Minute' : 'Minutes'}</small>
                      {duration === seconds && <Check className="cert-choice-check" size={13} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button type="submit" data-testid="cert-page-start" className="cert-start" disabled={preparing}>
                {preparing ? <Timer size={18} /> : <Play size={17} fill="currentColor" />}
                {preparing ? 'Preparing test…' : 'Start Certificate Test'} <ArrowRight size={19} />
              </button>
              <p className="cert-summary"><Clock size={15} /> Selected test duration <strong>{duration / 60} {duration === 60 ? 'minute' : 'minutes'}</strong></p>
            </form>
          </section>

          <section className="cert-panel cert-preview-panel" aria-labelledby="cert-preview-heading">
            <div className="cert-panel-heading">
              <span className="cert-icon cert-icon-purple"><Award size={22} /></span>
              <div><h2 id="cert-preview-heading">Certificate Preview</h2><p>See your name on the sample.</p></div>
            </div>
            <div className="cert-paper">
              <div className="cert-paper-inner">
                <div className="cert-paper-brand"><Logo size={21} gap={4} wordmarkSize={15} /></div>
                <span className="cert-sample">Sample Certificate</span>
                <h3>Certificate of<br />Typing Proficiency</h3>
                <p>Presented to</p>
                <div className="cert-paper-name">{name.trim() || 'Your Name'}</div>
                <div className="cert-paper-seal" aria-hidden="true"><Award size={23} /></div>
                <div className="cert-paper-stats"><span>WPM —</span><span>Accuracy —</span><span>Duration —</span></div>
              </div>
            </div>
            <p className="cert-preview-note">Results and certificate ID appear on the earned certificate after qualification.</p>
          </section>
        </div>

        <section className="cert-requirements" aria-label="Certificate requirements">
          <div><span><Gauge size={21} /></span><p><strong>30 WPM</strong><small>Minimum speed</small></p></div>
          <div><span><Target size={21} /></span><p><strong>90% accuracy</strong><small>Minimum accuracy</small></p></div>
          <div><span><ShieldCheck size={21} /></span><p><strong>Complete the test</strong><small>Both targets in one session</small></p></div>
        </section>

        <section className="cert-guide-section">
          <div className="cert-section-title"><span>Certificate guide</span><h2>How to Earn Your Certificate</h2></div>
          <ol className="cert-timeline">
            {STEPS.map(([title, description], index) => <li key={title}>
              <span className="cert-step-number">{index + 1}</span><h3>{title}</h3><p>{description}</p>
            </li>)}
          </ol>
        </section>

        <section className="cert-guide-section">
          <div className="cert-section-title"><h2>What Your Certificate Includes</h2><p>Details shown on your completed certificate.</p></div>
          <div className="cert-includes">
            {INCLUDES.map(([Icon, title, description]) => <article key={title}>
              <span className="cert-icon"><Icon size={20} /></span><h3>{title}</h3><p>{description}</p>
            </article>)}
          </div>
        </section>

        <section className="cert-guide-section cert-about">
          <div><span className="cert-icon"><Keyboard size={22} /></span><h2>About the Typing Certificate</h2>
            <p>A typing certificate records your speed and accuracy in a timed passage. Speed shows how many words you can complete per minute, while accuracy shows how consistently you copy them correctly. Both matter when producing reliable written work.</p>
            <p>Prepare with short practice sessions first. Keep your eyes on the passage, use a comfortable posture and focus on correct words before increasing speed. Longer tests give you more time to find a rhythm and show whether you can sustain it.</p>
          </div>
          <div className="cert-about-art" aria-hidden="true"><Keyboard size={54} /><span><Gauge size={28} /></span></div>
        </section>

        <section className="cert-guide-section">
          <div className="cert-section-title"><h2>Frequently Asked Questions</h2></div>
          <div className="cert-faq">{FAQ.map(([question, answer]) => <details key={question}>
            <summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p>
          </details>)}</div>
        </section>

        <section className="cert-guide-section">
          <div className="cert-section-title"><h2>Explore More on Typeoye</h2><p>Keep building your typing skills.</p></div>
          <div className="cert-explore">{EXPLORE.map(([Icon, title, description, path]) => <Link key={path} to={path}>
            <span className="cert-icon"><Icon size={20} /></span><h3>{title}</h3><p>{description}</p><ArrowRight className="cert-link-arrow" size={17} />
          </Link>)}</div>
        </section>
      </div>
    </PageWrapper>
  );
}
