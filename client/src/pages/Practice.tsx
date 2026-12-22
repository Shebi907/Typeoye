import { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpen, Check, ChevronDown, Clock3, FileText, Gauge, Keyboard, Lightbulb, MousePointer2, Swords, Target, Trophy, TrendingUp, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { practiceService } from '../services/practice.service';
import { useAuthStore } from '../store/authStore';
import { PRACTICE_TYPES } from '../data/practiceTypes';
import type { PracticeRecommendation } from '../types';
import { useSeo } from '../hooks/useSeo';
import './Practice.css';
import './PracticeChoiceCards.css';

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} sec`;
  const minutes = Math.round(seconds / 60);
  return minutes === 1 ? '1 min' : `${minutes} min`;
}

const DIFF_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const practiceExplanations = [
  ['Character', 'Build confidence with individual letters and the keys you find difficult.'],
  ['Combination', 'Practise common letter pairs and transitions to make each movement smoother.'],
  ['Words', 'Develop a steady rhythm with useful, frequently typed words.'],
  ['Sentences', 'Work on natural spacing, punctuation and a comfortable typing flow.'],
  ['Paragraphs', 'Build concentration and consistency over longer passages.'],
  ['Quick Practice', 'Get a focused session shaped by your recent practice performance.'],
  ['Custom Text', 'Use your own notes or any text you want to practise typing.'],
];

const tips = [
  'Learn proper finger placement and return to the home row between reaches.',
  'Focus on accuracy before speed; clean keystrokes build reliable rhythm.',
  'Practise regularly in short, focused sessions.',
  'Keep your eyes on the text instead of looking down at the keyboard.',
  'Use a comfortable posture with relaxed shoulders and wrists.',
  'Increase the difficulty gradually as your accuracy becomes consistent.',
];

const faqs = [
  { question: 'How can I practice English typing online for free?', answer: 'Choose a drill on this page and start a session. You can practise letters, combinations, words, sentences, paragraphs, or your own text without paying. Signing in lets you save sessions and follow your progress.' },
  { question: 'Which typing practice should beginners start with?', answer: 'Start with Character or Words at an easy difficulty. These drills let you get comfortable with key positions and build accuracy before moving on to longer sentences and paragraphs.' },
  { question: 'How can I improve my typing speed?', answer: 'Practise consistently, keep your eyes on the screen, and repeat the key patterns that slow you down. Build accuracy first, then gradually increase your pace.' },
  { question: 'Why is typing accuracy important?', answer: 'Accurate typing means less time spent correcting mistakes. It also helps you build a steady rhythm that can support faster, more dependable typing.' },
  { question: 'What is the difference between word and paragraph practice?', answer: 'Word practice focuses on short, common words and rhythm. Paragraph practice uses longer passages to build focus, stamina, spacing, and consistency.' },
  { question: 'How often should I practice typing?', answer: 'A short session most days is a practical routine. Even 10 focused minutes can help you build familiarity when you keep practising regularly.' },
  { question: 'Can custom text help improve typing skills?', answer: 'Yes. Custom text lets you practise material that matters to you, such as class notes or work documents, while building accuracy on familiar vocabulary.' },
];

const relatedPages = [
  { title: 'English Typing Test', description: 'Check your speed and accuracy with a timed test.', to: '/test', icon: Keyboard },
  { title: 'English Typing Learn', description: 'Build touch-typing technique with guided lessons.', to: '/lessons', icon: BookOpen },
  { title: 'Typing Progress', description: 'Review your typing history and performance.', to: '/progress', icon: TrendingUp },
  { title: 'Typing Resources', description: 'Browse keyboard layouts and typing guides.', to: '/resources/keyboard-layouts', icon: FileText },
  { title: 'Typing Challenge', description: 'Join a typing challenge and test your skills.', to: '/challenge', icon: Swords },
  { title: 'Achievements', description: 'See badges earned through your practice.', to: '/progress/achievements', icon: Trophy },
];

function PracticeIllustration() {
  return (
    <div className="practice-hero-art" aria-label="Typing speed dashboard illustration">
      <div className="practice-art-orbit practice-art-orbit-one" />
      <div className="practice-art-orbit practice-art-orbit-two" />
      <div className="practice-art-spark practice-art-spark-one">✦</div>
      <div className="practice-art-spark practice-art-spark-two">✦</div>
      <div className="practice-art-laptop">
        <div className="practice-art-screen">
          <div className="practice-art-brand"><span className="practice-art-brand-mark"><Keyboard size={15} /></span><span>Typeoye</span></div>
          <div className="practice-art-screen-title">Type Better,<br /><b>Type Faster</b></div>
          <div className="practice-art-lines"><i /><i /><i /></div>
          <div className="practice-art-keyboard"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        </div>
        <div className="practice-art-laptop-base"><span /></div>
      </div>
      <div className="practice-art-gauge"><span className="practice-gauge-icon"><Gauge size={18} /></span><span><small>Typing speed</small><b>Getting faster</b></span><span className="practice-gauge-ring"><i /></span></div>
      <div className="practice-art-wpm"><span><TrendingUp size={15} /></span><small>YOUR PRACTICE</small><strong>WPM</strong><div><i /><i /><i /><i /><i /><i /><i /></div></div>
      <div className="practice-art-trophy"><Trophy size={21} /></div>
    </div>
  );
}

export default function Practice() {
  useSeo({
    title: 'Free Typing Practice Online – Speed & Accuracy | Typeoye',
    description: 'Practise typing online for free with focused drills: characters, combinations, words, sentences, paragraphs, or your own text. Improve speed and accuracy.',
    canonicalPath: '/practice',
  });
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [recommendation, setRecommendation] = useState<PracticeRecommendation | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    practiceService.getOverview()
      .then(({ recommendation: nextRecommendation }) => setRecommendation(nextRecommendation))
      .catch(() => undefined);
  }, [isAuthenticated]);

  const recommendedType = recommendation ? PRACTICE_TYPES.find((type) => type.slug === recommendation.type) : undefined;

  return (
    <PageWrapper noHeader fullWidth manageTitle={false} className="practice-page-wrap">
      <div className="practice-page">
        <div className="practice-shell">
          <section className="practice-hero" aria-labelledby="practice-page-title">
            <div className="practice-hero-copy">
              <span className="practice-eyebrow"><Keyboard size={15} /> Typeoye Practice</span>
              <h1 id="practice-page-title">Free English Typing Practice Online</h1>
              <p>Improve your typing speed, accuracy and touch typing skills with focused English typing exercises.</p>
              <button className="practice-primary-button" onClick={() => navigate('/practice/character')}>
                Start Practicing Now <ArrowRight size={17} />
              </button>
              <div className="practice-hero-note"><Check size={15} /> Free focused drills for every skill level</div>
            </div>
            <PracticeIllustration />
          </section>

          <section className="practice-choose" aria-labelledby="practice-options-title">
            <div className="practice-section-heading">
              <span className="practice-section-icon"><Target size={19} /></span>
              <span className="practice-section-kicker">Find your focus</span>
              <h2 id="practice-options-title">Choose Your Practice</h2>
              <p>Select a practice type below to start improving your typing skills.</p>
            </div>
            <div className="practice-card-grid">
              {PRACTICE_TYPES.map(({ key, slug, label, desc, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(`/practice/${slug}`)}
                  className={`practice-option-card${slug === 'custom' ? ' practice-option-card-wide' : ''}${slug === 'quick' ? ' practice-option-card-quick' : ''}`}
                >
                  <span className={`practice-option-icon practice-option-icon-${slug}`}><Icon size={21} /></span>
                  <span className="practice-option-copy">
                    <span className="practice-option-title-row"><strong>{label}</strong>{slug === 'quick' && <em>RECOMMENDED</em>}</span>
                    <span className="practice-option-description">{desc.replace(/\.$/, '')}.</span>
                  </span>
                  <ArrowRight className="practice-option-arrow" size={19} />
                </button>
              ))}
            </div>
          </section>

          {isAuthenticated && recommendation && recommendedType && (
            <section className="practice-recommendation" data-testid="recommended-session" aria-label="Recommended practice session">
              <span className="practice-recommendation-icon"><Zap size={22} /></span>
              <div className="practice-recommendation-copy">
                <span>Picked for your recent practice</span>
                <h2>{recommendedType.label}</h2>
                <p>{DIFF_LABEL[recommendation.difficulty] ?? 'Adaptive'} <i>·</i> {formatDuration(recommendation.duration)}{recommendation.focusKeys.length > 0 && <> <i>·</i> Focus: {recommendation.focusKeys.slice(0, 4).map((key) => key.toUpperCase()).join(' ')}</>}</p>
              </div>
              <button type="button" onClick={() => navigate(`/practice/${recommendation.type}`)} className="practice-recommendation-button">Continue <ArrowRight size={16} /></button>
            </section>
          )}

          <div className="practice-info-grid">
            <section className="practice-info-card practice-why-card">
              <div className="practice-info-heading"><span className="practice-info-icon practice-info-icon-blue"><Trophy size={19} /></span><span><small>Build a lasting skill</small><h2>Why Practice English Typing?</h2></span></div>
              <p>Focused typing practice helps your fingers learn familiar key movements, so you can spend less attention searching for letters and more on what you want to say. With regular sessions, you can improve speed, make fewer mistakes, feel more confident at the keyboard, and get everyday writing done more comfortably.</p>
              <div className="practice-target-art" aria-hidden="true"><span className="practice-target-ring practice-target-ring-one" /><span className="practice-target-ring practice-target-ring-two" /><span className="practice-target-ring practice-target-ring-three" /><Target size={28} /><span className="practice-target-trophy"><Award size={20} /></span></div>
              <div className="practice-benefit-pills"><span><Check size={14} /> Better accuracy</span><span><Check size={14} /> Steadier rhythm</span><span><Check size={14} /> More confidence</span></div>
            </section>

            <section className="practice-info-card">
              <div className="practice-info-heading"><span className="practice-info-icon practice-info-icon-violet"><Keyboard size={19} /></span><span><small>Seven ways to train</small><h2>Different Types of Typing Practice</h2></span></div>
              <ul className="practice-explanation-list">
                {practiceExplanations.map(([title, description]) => <li key={title}><span><Check size={14} /></span><p><strong>{title}</strong>{description}</p></li>)}
              </ul>
            </section>

            <section className="practice-info-card">
              <div className="practice-info-heading"><span className="practice-info-icon practice-info-icon-sky"><Lightbulb size={19} /></span><span><small>Small habits, steady gains</small><h2>Tips to Improve English Typing Speed</h2></span></div>
              <ul className="practice-tips-list">
                {tips.map((tip, index) => <li key={tip}><span>{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></li>)}
              </ul>
              <div className="practice-hands-art" aria-label="Illustration of a keyboard and hands"><div className="practice-hands-spark practice-hands-spark-one">✦</div><div className="practice-hand-shape practice-hand-left"><i /><i /><i /><i /><b /></div><div className="practice-hand-shape practice-hand-right"><i /><i /><i /><i /><b /></div><div className="practice-mini-keyboard">{Array.from({ length: 21 }, (_, index) => <i key={index} />)}</div><MousePointer2 size={19} className="practice-hand-pointer" /></div>
            </section>

            <section className="practice-info-card practice-speed-card">
              <div className="practice-info-heading"><span className="practice-info-icon practice-info-icon-green"><Gauge size={19} /></span><span><small>Read your results</small><h2>Speed and Accuracy Explained</h2></span></div>
              <p><strong>WPM</strong> means words per minute. It is a simple way to describe how quickly you type during a practice session.</p>
              <p><strong>Accuracy</strong> is the share of your typed characters that match the practice text. It helps show how cleanly you are typing.</p>
              <p>Both measures matter: a comfortable pace with good accuracy gives you a dependable foundation to build on.</p>
              <div className="practice-accuracy-visual"><div className="practice-accuracy-ring"><span><Check size={20} /><small>accuracy</small></span></div><div className="practice-accuracy-caption"><span><TrendingUp size={17} /> Progress you can build</span><p>Keep a steady pace. Precision comes first.</p><div><i /><i /><i /><i /><i /><i /><i /></div></div></div>
            </section>
          </div>

          <section className="practice-faq" aria-labelledby="practice-faq-title">
            <div className="practice-faq-heading"><span><Clock3 size={17} /> Helpful answers</span><h2 id="practice-faq-title">Frequently Asked Questions</h2><p>Quick guidance to help you make the most of every practice session.</p></div>
            <div className="practice-faq-grid">
              {faqs.map(({ question, answer }) => <details className="practice-faq-item" key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}
            </div>
          </section>

          <section className="practice-related" aria-labelledby="practice-related-title">
            <div className="practice-related-heading">
              <span>Keep building your skills</span>
              <h2 id="practice-related-title">Explore More on Typeoye</h2>
              <p>Discover more tools and resources to improve your English typing skills.</p>
            </div>
            <div className="practice-related-grid">
              {relatedPages.map(({ title, description, to, icon: Icon }, index) => (
                <Link className={`practice-related-card practice-related-card-${index + 1}`} to={to} key={to} title={title}>
                  <span className="practice-related-icon" aria-hidden="true"><Icon size={22} strokeWidth={1.9} /></span>
                  <span className="practice-related-copy"><strong>{title}</strong><span>{description}</span></span>
                  <span className="practice-related-action"><span>Explore</span><ArrowRight className="practice-related-arrow" size={16} aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageWrapper>
  );
}
