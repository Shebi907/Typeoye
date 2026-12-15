import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, Check, ChevronDown, HelpCircle, Gamepad2,
  Keyboard, LineChart, Medal, MousePointer2, Pencil, Rocket,
  ShieldCheck, Sparkles, Target, Timer, Trophy, Zap,
} from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import { Logo } from '../components/layout/Logo';
import typeoyeLogoReference from '../assets/typeoye_logo.jpg';

const SITE_URL = 'https://www.typeoye.com';

const quickLinks = [
  { icon: Keyboard, title: 'Typing Test', detail: 'Check your speed', to: '/test', color: '#2563eb', bg: '#e9f1ff' },
  { icon: Pencil, title: 'Practice', detail: 'Build better habits', to: '/practice', color: '#7c3aed', bg: '#f2eaff' },
  { icon: BookOpen, title: 'Learn', detail: 'Follow guided lessons', to: '/lessons', color: '#e88712', bg: '#fff3dc' },
  { icon: Gamepad2, title: 'Game', detail: 'Make practice fun', to: '/games', color: '#0e9d75', bg: '#e4f7ef' },
  { icon: LineChart, title: 'Progress', detail: 'See how far you’ve come', to: '/progress', color: '#df5474', bg: '#ffedf1' },
];

const wins = [
  'English and Urdu typing tools in one place',
  'Instant feedback on speed and accuracy',
  'Guided lessons, practice drills, and games',
  'Optional account to save your results and progress',
  'Free to start, with no registration required',
];

const faqItems = [
  {
    q: 'Can I use Typeoye without creating an account?',
    a: 'Yes. You can start typing tests, practice, lessons, and games as a guest. Sign in to save results and follow your progress over time.',
  },
  {
    q: 'Does Typeoye support Urdu typing?',
    a: 'Yes. Typeoye has Urdu typing tests, practice, and guided lessons. On desktop, the Urdu tools support Typeoye’s phonetic keyboard mapping; mobile users can type with a native Urdu keyboard.',
  },
  {
    q: 'How is typing speed measured?',
    a: 'Typeoye counts each word you finish completely and correctly as one word. Your WPM is the number of correct words per minute; a word containing a mistake does not add to your WPM.',
  },
];

function HeroIllustration() {
  return (
    <div className="home-hero-art" aria-label="Illustration of a typing workspace" role="img">
      <div className="home-art-orbit home-art-orbit-one" />
      <div className="home-art-orbit home-art-orbit-two" />
      <div className="home-plant" aria-hidden="true"><span /><i /><b /></div>
      <div className="home-stopwatch" aria-hidden="true"><Timer size={31} /><span>01:00</span></div>
      <div className="home-laptop">
        <div className="home-laptop-screen">
          <div className="home-screen-brand"><Logo size={21} gap={2} wordmarkSize={14} brandColors markSrc={typeoyeLogoReference} /><span className="home-screen-menu">•••</span></div>
          <div className="home-screen-copy"><small>YOUR DAILY PRACTICE</small><strong>Type better.<br /><em>Go further.</em></strong><div className="home-screen-progress"><span /></div><small className="home-screen-caption">The quick brown fox jumps over...</small></div>
          <div className="home-screen-stats"><span><b>72</b><small>WPM</small></span><span><b>96%</b><small>ACCURACY</small></span><span><b>01:00</b><small>TIME</small></span></div>
          <div className="home-screen-keyboard"><Keyboard size={14} /> Typing test</div>
        </div>
        <div className="home-laptop-base"><span /></div>
      </div>
      <div className="home-rocket" aria-hidden="true"><Rocket size={31} strokeWidth={1.8} /></div>
      <span className="home-art-spark home-art-spark-a" aria-hidden="true">✦</span>
      <span className="home-art-spark home-art-spark-b" aria-hidden="true">✧</span>
    </div>
  );
}

function KeyboardIllustration({ urdu = false }: { urdu?: boolean }) {
  const keys = urdu
    ? ['ق', 'و', 'ع', 'ر', 'ت', 'ے', 'ء', 'ی', 'ہ', 'پ', 'ا', 'س', 'د', 'ف', 'گ', 'ح', 'ج', 'ک', 'ل', 'م', 'ن', 'ب', 'ش', 'ز']
    : ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Z', 'X', 'C', 'V', 'B', 'N', 'M'];
  return (
    <div className={`home-keyboard-art${urdu ? ' home-keyboard-art-urdu' : ''}`} aria-hidden="true">
      <div className="home-keyboard-top"><span /><span /><span /></div>
      <div className="home-key-grid">{keys.map((key, index) => <span key={`${key}-${index}`}>{key}</span>)}</div>
      <div className="home-spacebar" />
    </div>
  );
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useSeo({
    title: 'Free Typing Test – Check Your Typing Speed & Accuracy | Typeoye',
    description: 'Take a free typing test online with Typeoye. Check your typing speed, WPM and accuracy, then practice to improve your typing skills.',
    canonicalPath: '/',
  });

  useJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'Typeoye', alternateName: 'Typeoye',
        description: 'Free online typing test, structured typing lessons, practice drills, and typing games to help you measure your WPM, improve your typing speed, and learn touch typing.',
        inLanguage: 'en',
      },
      {
        '@type': 'WebApplication', '@id': `${SITE_URL}/#webapp`, url: `${SITE_URL}/`, name: 'Typeoye',
        description: 'A free typing test website that measures your WPM and accuracy and helps you improve your typing speed with touch typing lessons, practice, and games.',
        applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, inLanguage: 'en',
      },
      { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, url: `${SITE_URL}/`, name: 'Typeoye', logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.png` } },
    ],
  });

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <span className="home-eyebrow"><Sparkles size={15} /> YOUR COMPLETE TYPING COMPANION</span>
            <h1>Test Your Typing Speed<br />Improve Your <span className="home-wpm">WPM</span></h1>
            <p>Practice typing, learn new skills and track your progress with Typeoye – your complete typing companion.</p>
            <div className="home-hero-actions">
              <Link to="/test" className="home-button home-button-primary">Start Typing Test <ArrowRight size={18} /></Link>
              <a href="#features" className="home-button home-button-secondary">Explore Features <ChevronDown size={17} /></a>
            </div>
            <div className="home-trust-points">
              <span><Check /> Free Forever</span><span><Check /> No Registration Required</span><span><Check /> Track Your Progress</span>
            </div>
          </div>
          <HeroIllustration />
        </div>
      </section>

      <section className="home-quick-wrap" id="features" aria-label="Explore Typeoye features">
        <div className="home-quick-card">
          {quickLinks.map(({ icon: Icon, title, detail, to, color, bg }) => (
            <Link to={to} className="home-quick-item" key={title}>
              <span className="home-quick-icon" style={{ color, backgroundColor: bg }}><Icon size={22} strokeWidth={2.2} /></span>
              <span className="home-quick-text"><b>{title}</b><small>{detail}</small></span>
              <ArrowRight className="home-quick-arrow" size={16} />
            </Link>
          ))}
        </div>
      </section>

      <section className="home-activities home-section">
        <div className="home-section-heading">
          <span className="home-heading-rule" /><div><span className="home-section-kicker">FIND YOUR FLOW</span><h2>Choose Your Typing Activity</h2></div><span className="home-heading-rule" />
        </div>
        <div className="home-activity-grid">
          <article className="home-activity-card home-activity-english">
            <div className="home-activity-content"><span className="home-activity-tag"><Keyboard size={14} /> ENGLISH</span><h3>English Typing</h3><p>Build speed and accuracy with a quick test, guided lessons, or focused practice.</p><Link to="/test" className="home-small-button">Start Now <ArrowRight size={16} /></Link></div>
            <KeyboardIllustration />
          </article>
          <article className="home-activity-card home-activity-urdu">
            <div className="home-activity-content"><span className="home-activity-tag"><Keyboard size={14} /> اردو</span><h3>Urdu Typing</h3><p>Practise Urdu with dedicated typing tests, lessons, and focused exercises.</p><Link to="/urdu-typing-test/setup" className="home-small-button">Start Now <ArrowRight size={16} /></Link></div>
            <div className="home-urdu-layout"><img src="/assets/urdu-phonetic-keyboard.png" alt="Urdu phonetic keyboard layout" loading="lazy" /></div>
          </article>
        </div>
      </section>

      <section className="home-why home-section">
        <div className="home-why-intro"><span className="home-section-kicker">WHY TYPEOYE</span><h2>Your Perfect Typing Learning Partner</h2><p>Everything you need to build confidence at the keyboard, in one friendly place.</p><Link to="/about" className="home-text-link">Learn More About Us <ArrowRight size={16} /></Link></div>
        <ul className="home-wins">{wins.map((item) => <li key={item}><Check size={17} /> <span>{item}</span></li>)}</ul>
        <div className="home-workspace-card"><div className="home-workspace-top"><span><i /><i /><i /></span><span>TYPEOYE WORKSPACE</span><MousePointer2 size={17} /></div><div className="home-workspace-body"><span className="home-workspace-icon"><Keyboard size={25} /></span><small>YOUR NEXT SESSION</small><strong>Type Better<br /><em>Achieve More</em></strong><div className="home-workspace-line"><span /></div><span className="home-workspace-hint">A little practice goes a long way.</span></div><div className="home-workspace-chips"><span>Test</span><span>Learn</span><span>Practice</span></div></div>
      </section>

      <section className="home-achievements" aria-labelledby="home-achievements-title">
        <div className="home-achievement-badge"><Trophy size={31} /></div>
        <div className="home-achievement-copy"><span className="home-section-kicker">MAKE EVERY SESSION COUNT</span><h2 id="home-achievements-title">Unlock Achievements &amp; Reach New Levels!</h2><p>Take on typing challenges, earn badges, and see your progress build as you practise.</p></div>
        <div className="home-achievement-icons" aria-hidden="true"><span><Award /></span><span><Medal /></span><span><Zap /></span><span><Target /></span></div>
        <Link to="/progress/achievements" className="home-achievement-button">View Achievements <ArrowRight size={16} /></Link>
      </section>

      <section className="home-lower home-section" aria-label="More about Typeoye">
        <article className="home-info-card">
          <span className="home-info-icon"><HelpCircle size={22} /></span><span className="home-section-kicker">A GOOD PLACE TO BEGIN</span><h2>Small practice. Real progress.</h2><p>Choose a test, focus on one skill, or follow a lesson at your own pace. Your next step is always easy to find.</p><Link to="/how-it-works" className="home-text-link">How Typeoye works <ArrowRight size={16} /></Link>
          <div className="home-info-visual" aria-hidden="true"><span><Keyboard /></span><i /><span><Zap /></span><i /><span><Trophy /></span></div>
        </article>
        <div className="home-faq-card"><span className="home-section-kicker">QUICK ANSWERS</span><h2>Frequently Asked Questions</h2><div className="home-faq-list">{faqItems.map((item, index) => <div className="home-faq-item" key={item.q}><button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span>{item.q}</span><ChevronDown size={17} className={openFaq === index ? 'is-open' : ''} /></button>{openFaq === index && <p>{item.a}</p>}</div>)}</div><Link to="/faq" className="home-text-link">See all FAQs <ArrowRight size={16} /></Link></div>
        <article className="home-journey-card"><span className="home-journey-icon"><Rocket size={23} /></span><span className="home-section-kicker">YOUR NEXT STEP</span><h2>Ready to start your typing journey?</h2><p>Try a free test and find your starting point. No account needed.</p><Link to="/test" className="home-button home-button-primary">Take a Typing Test <ArrowRight size={17} /></Link><span className="home-journey-note"><ShieldCheck size={14} /> Free to start · Results shown instantly</span></article>
      </section>
    </main>
  );
}
