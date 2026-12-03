import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Keyboard, Lightbulb, Timer } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ProseSection } from '../components/content/ProseSection';
import { ensureUrduContentLoaded } from '../utils/urduContentSync';
import { useSeo } from '../hooks/useSeo';
import {
  UrduSetupInfoCard,
  UrduSetupSelect,
  UrduSetupStartButton,
} from '../components/typing/UrduSetupCards';

type Difficulty = 'easy' | 'medium' | 'hard';

const durationOptions = [
  { value: 60, label: '1 Min' },
  { value: 120, label: '2 Min' },
  { value: 300, label: '5 Min' },
];

const difficultyOptions: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const tips = [
  'ہر حرف کی صحیح جگہ کو سمجھ کر ٹائپ کریں۔',
  'آہستہ آہستہ ٹائپنگ کی مشق کریں۔',
  'اردو فونٹک کی بورڈ میپنگ کا استعمال کریں۔',
  'ٹائپ کرتے وقت درست حروف اور الفاظ پر دھیان دیں۔',
];

export default function UrduTypingTestSetup() {
  useSeo({
    title: 'Urdu Typing Test – Check Urdu Speed & Accuracy | Typeoye',
    description:
      'Take a free Urdu typing test online. Choose 1, 2, or 5 minutes and an easy, medium, or hard passage, then check your Urdu WPM and accuracy.',
    canonicalPath: '/urdu-typing-test/setup',
  });
  const navigate = useNavigate();
  const [duration, setDuration] = useState<number>(300);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');

  // Refresh published Urdu test passages so the session we launch next sees the
  // latest admin content without a full page reload.
  useEffect(() => {
    void ensureUrduContentLoaded(true);
  }, []);

  const handleStart = () => {
    navigate('/urdu-typing-test?duration=' + duration + '&difficulty=' + difficulty);
  };

  return (
    <PageWrapper fullWidth noHeader title="Urdu Typing Test" className="py-8 sm:py-10 px-3 sm:px-4 md:px-6">
      <div className="max-w-[106.25rem] mx-auto w-full">
        <div className="flex flex-col lg:flex-row items-stretch justify-center gap-5 w-full">
          {/* Left — setup card */}
          <section className="w-full max-w-[33.75rem] flex">
            <div className="card w-full p-6 sm:p-8 lg:p-10 flex flex-col" data-testid="urdu-setup">
              <div className="text-center">
                <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                  Urdu Typing Test
                </h1>
                <p
                  dir="rtl"
                  lang="ur"
                  className="font-urdu text-sm mt-2 leading-[1.9]"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  اپنی اردو ٹائپنگ کی رفتار اور درستگی جانچیں
                </p>
              </div>

              <div className="mt-8 flex flex-col flex-1">
                <UrduSetupSelect
                  id="urdu-setup-duration"
                  testid="urdu-setup-duration"
                  label="Duration"
                  value={duration}
                  options={durationOptions}
                  onChange={(v) => setDuration(Number(v))}
                />

                <UrduSetupSelect
                  id="urdu-setup-difficulty"
                  testid="urdu-setup-difficulty"
                  label="Difficulty"
                  value={difficulty}
                  options={difficultyOptions}
                  onChange={(v) => setDifficulty(v as Difficulty)}
                  wrapperClassName="mt-6"
                />

                <UrduSetupStartButton
                  label="Start Test"
                  onClick={handleStart}
                  testid="urdu-setup-start"
                  className="btn tt-start-btn w-full justify-center px-6 py-4 rounded-full text-base mt-8"
                  arrowSize={18}
                />
              </div>
            </div>
          </section>

          {/* Right — highlights / tips */}
          <aside className="w-full lg:w-[21.25rem] shrink-0 flex flex-col gap-4">
            <UrduSetupInfoCard icon={Keyboard} title="Urdu Phonetic Typing">
              <p
                dir="rtl"
                lang="ur"
                className="font-urdu text-right text-sm leading-[1.9]"
                style={{ color: 'var(--color-text-primary)' }}
              >
                اردو فونٹک کی مدد سے انگریزی کی بورڈ پر اردو حروف ٹائپ کیجیے۔ یہ طریقہ نئے سیکھنے والوں کے لیے بہت آسان اور تیز ہے۔
              </p>
            </UrduSetupInfoCard>

            <UrduSetupInfoCard
              icon={Lightbulb}
              title="Quick Tips"
              tone={{ backgroundColor: 'rgba(245, 158, 11, 0.18)', color: '#d97706' }}
            >
              <ul dir="rtl" lang="ur" className="flex flex-col">
                {tips.map((tip) => (
                  <li key={tip} className="tt-tip-row">
                    <span className="tt-tip-check" aria-hidden="true">✓</span>
                    <span className="font-urdu text-right leading-[1.9]">{tip}</span>
                  </li>
                ))}
              </ul>
            </UrduSetupInfoCard>
          </aside>
        </div>

        {/* ── Visible guide content (AdSense content-depth preview) ─── */}
        <section
          className="mt-8 sm:mt-10 rounded-3xl border bg-[var(--color-card)] px-5 sm:px-6 py-6"
          style={{ borderColor: 'var(--color-border)', boxShadow: '0 10px 28px -20px rgba(23, 23, 31, 0.28)' }}
        >
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider" style={{ color: 'var(--color-accent-text)' }}>
            Guide
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Urdu typing, measured properly — and why it matters in Pakistan
          </h2>
          <div className="mt-3 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              Urdu typing is a tested skill in Pakistan. Government departments, courts, newspapers and
              universities all rely on people who can type accurate Urdu at speed, and recruitment tests
              for posts such as junior clerk and stenotypist routinely include an Urdu typing test with a
              minimum speed requirement. This page measures exactly that: how many correct Urdu words
              you can type per minute, and how accurately, on a standard phonetic keyboard.
            </p>
            <p>
              <strong>The phonetic layout.</strong> Typeoye uses the Urdu phonetic keyboard, the layout
              most widely taught and used in Pakistan. On a phonetic layout, Urdu letters sit on the
              keys of their nearest English sounds — ب on B, پ on P, ت on T — so anyone who knows the
              English keyboard can find letters by sound instead of memorising a completely new map.
              If you have typed Urdu in InPage or with a phonetic keyboard before, this will feel
              familiar within minutes.
            </p>
            <p>
              <strong>Reading Nastaliq while you type.</strong> Urdu test passages are shown in the
              Nastaliq script, reading right to left. New typists often lose more speed to reading than
              to typing itself: the eye has to travel back along the line and hold the next word ready
              while the hands finish the current one. This is a trainable skill, and it improves quickly
              — most learners find their reading pace, and with it their WPM, jumps within the first
              week of regular practice.
            </p>
            <p>
              <strong>How scoring works.</strong> As with the English test, a word counts only when it
              is typed completely and correctly, and your score is the number of fully correct words
              divided by the minutes taken. Joined letters, hamza forms and punctuation all have to be
              right. That strictness is deliberate: it matches how official tests are marked, so the
              number you see here is a number you can rely on when a real test matters.
            </p>
          </div>

          <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Preparing for a real Urdu typing test
          </h3>
          <ul className="mt-2 space-y-2 text-[0.9375rem] leading-relaxed list-disc pl-5" style={{ color: 'var(--color-text-secondary)' }}>
            <li>Learn the phonetic layout first with the Urdu Learn course — guessing key positions will cap your speed.</li>
            <li>Practise ten minutes daily rather than cramming before the test day; Urdu letter joins need repetition.</li>
            <li>Read one word ahead of your hands so your fingers never wait for your eyes.</li>
            <li>Take the test at the same duration your exam uses, so your practice score predicts your exam score.</li>
            <li>Watch accuracy before speed — official tests penalise errors, and a clean 25 WPM beats a messy 35.</li>
          </ul>

          <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Urdu test questions, answered
          </h3>
          <div className="mt-2 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              <strong>What speed do government jobs require?</strong> Requirements vary by post and
              department, but many clerk-level tests ask for around 25–30 correct Urdu words per minute,
              and stenotypist posts demand considerably more. Always check the advertisement for the
              post you are applying to.
            </p>
            <p>
              <strong>I only know the English keyboard. Can I learn Urdu typing?</strong> Yes — the
              phonetic layout is designed for exactly that. Most English typists can find the main Urdu
              letters within a few sessions, because each key sounds like the letter it produces.
            </p>
            <p>
              <strong>Is the Urdu test free?</strong> Yes, completely. You can test as often as you like,
              and creating a free account saves your results so you can watch your speed grow.
            </p>
          </div>
        </section>

        <ProseSection
          title="About the Urdu typing test"
          learnMoreLabel="Learn more about the Urdu typing test"
          icon={Timer}
        >
          <p>
            This Urdu typing test measures two things: your speed, expressed in words per minute (WPM),
            and your accuracy, expressed as a percentage. Both are calculated from what you actually
            type using the on-screen Urdu phonetic keyboard mapping.
          </p>
          <p>
            <strong>How WPM is calculated.</strong> A word counts as correct only if you type it exactly —
            every character in the right order. At the end, the number of fully correct words is divided
            by the elapsed time in minutes. Accuracy is the share of attempted words you got right.
          </p>
          <p>
            <strong>Duration and difficulty.</strong> You can run the test for 1, 2, or 5 minutes. A short
            test is a quick snapshot; a longer test gives a more representative reading of your sustained
            pace. Difficulty — Easy, Medium, or Hard — changes the complexity of the Urdu text you type.
          </p>
          <p>
            <strong>Typing in Urdu.</strong> Type Urdu through the Latin keyboard using the phonetic
            mapping shown on screen. Start slowly and focus on accuracy — speed follows naturally as your
            fingers learn the key positions.
          </p>
        </ProseSection>
      </div>
    </PageWrapper>
  );
}
