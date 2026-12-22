import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, Briefcase, Check, ChevronRight, Gamepad2,
  GraduationCap, Languages, LineChart, Laptop, Lightbulb, Sparkles, Target,
  Timer, Trophy, UserRound, Users,
} from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { useSeo } from '../hooks/useSeo';
import './AboutUs.css';

const FEATURES = [
  {
    title: 'Typing tests',
    description: 'Check your words per minute and accuracy in timed English and Urdu typing tests.',
    icon: Timer,
    to: '/test',
    tone: 'blue',
    visual: 'test',
  },
  {
    title: 'Focused practice',
    description: 'Work through character, word, sentence, and longer-text drills at your own pace.',
    icon: Target,
    to: '/practice',
    tone: 'green',
    visual: 'practice',
  },
  {
    title: 'Guided lessons',
    description: 'Build touch-typing skills with a 16-lesson English course or dedicated Urdu lessons.',
    icon: GraduationCap,
    to: '/lessons',
    tone: 'purple',
    visual: 'learn',
  },
  {
    title: 'Typing games',
    description: 'Make practice more interactive with Typing Race, Falling Words, and Sudden Death Sprint.',
    icon: Gamepad2,
    to: '/games',
    tone: 'orange',
    visual: 'games',
  },
  {
    title: 'Live typing challenges',
    description: 'Invite another player with a challenge code or shared link and compare speed and accuracy in real time.',
    icon: Users,
    to: '/challenge',
    tone: 'blue',
    visual: 'challenge',
  },
  {
    title: 'Progress tracking',
    description: 'Signed-in learners can review English and Urdu progress separately over time.',
    icon: LineChart,
    to: '/progress',
    tone: 'cyan',
    visual: 'progress',
  },
  {
    title: 'Achievements',
    description: 'See the milestones you have reached as you practise and build your typing skills.',
    icon: Trophy,
    to: '/progress/achievements',
    tone: 'gold',
    visual: 'achievements',
  },
  {
    title: 'Typing certificates',
    description: 'Eligible English test results can earn a downloadable certificate that records your typing achievement.',
    icon: Award,
    to: '/certificate',
    tone: 'purple',
    visual: 'certificate',
  },
  {
    title: 'English and Urdu',
    description: 'Learn, practise, and take typing tests in both languages, with progress kept distinct.',
    icon: Languages,
    to: '/urdu-typing-test',
    tone: 'rose',
    visual: 'languages',
  },
];

const BENEFITS = [
  {
    title: 'Practise at your own pace',
    description: 'Start as a guest, choose a session that suits you, and return to practice whenever you are ready.',
    icon: Laptop,
  },
  {
    title: 'Know what to work on',
    description: 'Typing test results include speed and accuracy feedback, with weak-key details to guide your next drill.',
    icon: Target,
  },
  {
    title: 'Learn step by step',
    description: 'A guided English course introduces keyboard skills in stages, alongside a dedicated Urdu learning path.',
    icon: BookOpen,
  },
  {
    title: 'See progress over time',
    description: 'Create a free account to save your results and follow English and Urdu progress separately.',
    icon: LineChart,
  },
];

const AUDIENCES = [
  { title: 'Students', description: 'Build typing confidence for assignments, research, and everyday computer work.', icon: GraduationCap },
  { title: 'Job seekers', description: 'Practise timed typing and get familiar with speed and accuracy assessments.', icon: Briefcase },
  { title: 'Working professionals', description: 'Use short drills to develop more consistent typing habits for daily tasks.', icon: UserRound },
  { title: 'Curious learners', description: 'Explore English or Urdu typing with lessons, tests, practice, and games.', icon: Lightbulb },
];

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

function FeaturePreview({ type }: { type: string }) {
  if (type === 'test') return <div className="feature-preview-metrics"><span>Speed</span><i /><span>Accuracy</span><i /></div>;
  if (type === 'practice') return <div className="feature-preview-keys"><span>A</span><span>S</span><span className="is-home">D</span><span className="is-home">F</span><span>J</span><span>K</span></div>;
  if (type === 'learn') return <div className="feature-preview-lessons"><span>01</span><i /><span>02</span><i /><span>03</span></div>;
  if (type === 'games') return <div className="feature-preview-race"><span><i /><b /></span><span><i /><b /></span><span><i /><b /></span></div>;
  if (type === 'challenge') return <div className="feature-preview-challenge"><span><Users size={15} /></span><b>VS</b><span><Users size={15} /></span></div>;
  if (type === 'progress') return <div className="feature-preview-progress"><span>EN</span><svg viewBox="0 0 100 34" role="presentation"><path d="M2 28 L22 22 L37 25 L55 13 L70 17 L96 4" /></svg><span>اردو</span></div>;
  if (type === 'achievements') return <div className="feature-preview-award"><span><Trophy size={22} /></span><i /><i /><i /></div>;
  if (type === 'certificate') return <div className="feature-preview-certificate"><FileBadgeIcon /><span><b>Typeoye</b><i /><i /></span><small>PDF</small></div>;
  return <div className="feature-preview-languages"><span>EN</span><b>+</b><span dir="rtl" lang="ur">اردو</span></div>;
}

function FileBadgeIcon() {
  return <Award size={19} aria-hidden="true" />;
}

export default function AboutUs() {
  useSeo({
    title: 'About Typeoye | English and Urdu Typing Practice, Tests & Lessons',
    description:
      'Typeoye helps you improve English and Urdu typing with online practice, guided lessons, typing tests, live challenges, separate progress tracking, achievements, and English typing certificates.',
    canonicalPath: '/about',
  });

  return (
    <main className="about-page">
      <div className="about-shell">
        <section className="about-hero" aria-labelledby="about-title">
          <div className="about-hero-copy">
            <div className="about-kicker"><Sparkles size={14} /> A place to build typing confidence</div>
            <h1 id="about-title">About Typeoye</h1>
            <p>Typeoye helps people improve English and Urdu typing through practical tests, guided learning, and focused practice. Build speed and accuracy, follow your progress, and learn at a pace that works for you.</p>
            <div className="about-hero-tags" aria-label="Platform highlights">
              <span><Languages size={15} /> English &amp; Urdu</span>
              <span><BookOpen size={15} /> 16 guided English lessons</span>
              <span><Check size={15} /> Start without an account</span>
            </div>
            <div className="about-hero-actions">
              <Link to="/test" className="about-button about-button-primary">Take a typing test <ArrowRight size={17} /></Link>
              <Link to="/practice" className="about-button about-button-secondary">Explore practice</Link>
            </div>
          </div>

          <div className="about-hero-visual" aria-label="Typeoye helps learners practise typing">
            <div className="about-visual-glow" />
            <div className="about-brand-card"><Logo size={30} wordmarkSize={18} brandColors /></div>
            <div className="about-keyboard" aria-hidden="true">
              <div className="about-keyboard-top"><span /><span /><span /></div>
              {KEY_ROWS.map((row, rowIndex) => (
                <div className={`about-key-row about-key-row-${rowIndex + 1}`} key={row.join('')}>
                  {row.map((key, index) => <span className={key === 'F' || key === 'J' ? 'about-key about-key-home' : 'about-key'} key={key} style={{ '--key-index': index } as CSSProperties}>{key}</span>)}
                </div>
              ))}
              <div className="about-spacebar" />
            </div>
            <div className="about-float-card about-float-speed"><span><Target size={17} /></span><strong>Speed + accuracy</strong><small>Track each session</small></div>
            <div className="about-float-card about-float-learn"><span><GraduationCap size={17} /></span><strong>Learn by doing</strong></div>
            <div className="about-visual-dots" aria-hidden="true">•••</div>
          </div>
        </section>

        <section className="about-story-section" aria-labelledby="about-story-title">
          <div className="about-section-heading">
            <span className="about-section-eyebrow">Our Story</span>
            <h2 id="about-story-title">Typing is a skill people can build</h2>
            <p>Typeoye was created to make that learning process easier to start and easier to continue.</p>
          </div>
          <div className="about-story-grid">
            <article className="about-story-main">
              <span className="about-story-mark"><Lightbulb size={22} /></span>
              <h3>Why Typeoye exists</h3>
              <p>Many people learn to use a keyboard without being shown how to type comfortably. They develop habits by trial and error, such as searching for keys or looking down instead of building familiarity through regular practice.</p>
              <p>Typeoye brings tests, structured lessons, focused exercises, and games together in one place. Learners can start with a quick session, understand what to practise next, and keep building confidence over time.</p>
              <div className="about-story-callout"><span>Our approach</span><strong>Test a skill. Find a focus. Practise. Repeat.</strong></div>
            </article>
            <aside className="about-story-side">
              <div className="about-story-side-icon"><Languages size={21} /></div>
              <span className="about-side-label">Built for two languages</span>
              <h3>English and Urdu typing, side by side.</h3>
              <p>Typeoye offers English and Urdu tests, lessons, and practice. Signed-in learners can follow each language’s progress separately.</p>
              <div className="about-language-pills"><span>English</span><span dir="rtl" lang="ur">اردو</span></div>
            </aside>
          </div>
        </section>

        <section className="about-purpose-grid" aria-label="Mission and vision">
          <article className="about-purpose-card about-mission-card">
            <span className="about-purpose-icon"><Target size={22} /></span>
            <span className="about-section-eyebrow">Our Mission</span>
            <h2>Make useful typing practice easy to access.</h2>
            <p>Give learners practical ways to assess their typing, practise specific skills, and learn English or Urdu with clear next steps.</p>
          </article>
          <article className="about-purpose-card about-vision-card">
            <span className="about-purpose-icon"><Sparkles size={22} /></span>
            <span className="about-section-eyebrow">Our Vision</span>
            <h2>Help more people feel capable at the keyboard.</h2>
            <p>Support steady improvement through an approachable platform that brings learning, practice, and feedback together.</p>
          </article>
        </section>

        <section className="about-features-section" aria-labelledby="about-features-title">
          <div className="about-section-heading about-feature-heading">
            <span className="about-section-eyebrow">What Typeoye Offers</span>
            <h2 id="about-features-title">Tools for Every Step of Practice</h2>
            <p>From your first speed check to steady practice and progress, Typeoye brings useful typing tools together for every stage of your learning journey.</p>
          </div>
          <div className="about-feature-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link to={feature.to} className={`about-feature-card tone-${feature.tone}`} key={feature.title}>
                  <span className="about-feature-visual" aria-hidden="true">
                    <span className="about-feature-icon"><Icon size={29} strokeWidth={1.8} /></span>
                    <FeaturePreview type={feature.visual} />
                    <span className="about-feature-arrow"><ArrowRight size={16} /></span>
                  </span>
                  <span className="about-feature-copy">
                    <strong>{feature.title}</strong>
                    <span className="about-feature-description">{feature.description}</span>
                    <span className="about-feature-link">Explore this tool <ChevronRight size={14} /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="about-benefits-section" aria-labelledby="about-benefits-title">
          <div className="about-benefits-intro">
            <span className="about-section-eyebrow">Why Choose Typeoye?</span>
            <h2>Make each practice session count.</h2>
            <p>Typing improves with consistent, intentional practice. Typeoye gives you ways to check your skills and decide where to focus next.</p>
            <Link to="/how-it-works" className="about-text-link">See how it works <ArrowRight size={15} /></Link>
          </div>
          <div className="about-benefit-list">
            {BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return <article className="about-benefit" key={benefit.title}><span className="about-benefit-number">0{index + 1}</span><span className="about-benefit-icon"><Icon size={19} /></span><div><h3>{benefit.title}</h3><p>{benefit.description}</p></div></article>;
            })}
          </div>
        </section>

        <section className="about-founder-section" aria-labelledby="about-founder-title">
          <div className="about-founder-art" aria-hidden="true"><div className="about-founder-avatar">SA</div><span className="about-founder-orbit about-founder-orbit-one" /><span className="about-founder-orbit about-founder-orbit-two" /><span className="about-founder-spark"><Sparkles size={17} /></span></div>
          <div className="about-founder-copy">
            <span className="about-section-eyebrow">Meet the Founder</span>
            <h2 id="about-founder-title">Shahzaib Akbar</h2>
            <span className="about-founder-role">Founder of Typeoye</span>
            <p>Shahzaib Akbar created and continues to develop Typeoye around a simple idea: everyone should have an accessible way to build better typing skills. The platform brings free online tests, practice exercises, guided lessons, and other typing tools together to help people learn, practise, and keep making progress at their own pace.</p>
          </div>
        </section>

        <section className="about-audience-section" aria-labelledby="about-audience-title">
          <div className="about-section-heading">
            <span className="about-section-eyebrow">Who Can Use Typeoye?</span>
            <h2 id="about-audience-title">A useful place to practise, wherever you’re starting.</h2>
            <p>Typeoye is designed for anyone who wants to become more comfortable typing.</p>
          </div>
          <div className="about-audience-grid">
            {AUDIENCES.map((audience) => {
              const Icon = audience.icon;
              return <article className="about-audience-card" key={audience.title}><span><Icon size={20} /></span><h3>{audience.title}</h3><p>{audience.description}</p></article>;
            })}
          </div>
        </section>

        <section className="about-cta" aria-labelledby="about-cta-title">
          <div className="about-cta-decoration" aria-hidden="true"><span /><span /><span /></div>
          <div className="about-cta-content"><span className="about-cta-kicker"><Award size={15} /> Your next keystroke is a start</span><h2 id="about-cta-title">Start Improving Your Typing Skills Today</h2><p>Take a short typing test or choose a practice session and build from there.</p><div className="about-cta-actions"><Link to="/test" className="about-button about-button-light">Take a Typing Test <ArrowRight size={17} /></Link><Link to="/practice" className="about-button about-button-outline">Start Practising</Link></div></div>
          <div className="about-cta-mark" aria-hidden="true"><Logo size={44} wordmarkSize={25} /></div>
        </section>
      </div>
    </main>
  );
}
