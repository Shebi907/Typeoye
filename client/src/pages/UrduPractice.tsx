import { ArrowRight, Dumbbell, Languages, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ProseSection } from '../components/content/ProseSection';
import { URDU_PRACTICE_CATEGORIES } from '../data/urduPracticeTypes';
import { useSeo } from '../hooks/useSeo';

export default function UrduPractice() {
  useSeo({
    title: 'Urdu Typing Practice – Improve Your Urdu Typing Speed | Typeoye',
    description: 'Practice Urdu typing online for free with Typeoye. Drill Urdu characters, combinations, words, sentences and paragraphs, or paste your own text.',
    canonicalPath: '/urdu-practice',
  });
  const navigate = useNavigate();

  return (
    <PageWrapper
      title="Urdu Typing Practice"
      titleUrdu="اردو ٹائپنگ پریکٹس"
      description="Choose what to practise, then pick a duration and difficulty. Content is drawn fresh each session."
      icon={Target}
      dotGrid
      fullWidth
      descriptionAlignLeft
      className="py-10"
    >
      <div className="max-w-[106.25rem] mx-auto w-full">
        {/* ── Urdu categories ───────────────────────────────────────────── */}
        <section className="mb-8" data-testid="urdu-practice-categories">
          <div className="flex items-center gap-2.5 mb-4">
            <div
              className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(67, 97, 238, 0.14), rgba(139, 92, 246, 0.14))', color: 'var(--color-accent)' }}
            >
              <Languages size={17} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Choose your drill</h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                Choose a practice mode to improve your Urdu typing speed and accuracy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {URDU_PRACTICE_CATEGORIES.map(({ key, slug, labelUr, labelEn, desc, icon: Icon }) => (
              <button
                key={key}
                type="button"
                data-testid={`urdu-practice-category-${slug}`}
                onClick={() => navigate(`/urdu-practice/${slug}`)}
                className="tt-practice-card group relative flex items-center gap-3 p-4 rounded-xl text-left border border-[var(--color-border)]"
              >
                <span
                  className="flex items-center justify-center rounded-lg shrink-0 transition-all duration-200 ease-out group-hover:bg-[linear-gradient(135deg,#4F46E5,#7C6EF2)]"
                  style={{ width: '2.5rem', height: '2.5rem', backgroundColor: 'var(--color-accent-light)' }}
                >
                  <Icon size={18} className="transition-colors duration-200 text-[var(--color-accent-text)] group-hover:text-white" />
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    dir="rtl"
                    lang="ur"
                    className="font-urdu text-base leading-[2] transition-colors duration-200 text-[var(--color-text-primary)] group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FF]"
                    style={{ fontWeight: 700 }}
                  >
                    {labelUr}
                  </p>
                  <p className="text-[0.6875rem] mt-0.5 leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                    <span className="font-semibold" style={{ color: 'var(--color-accent-text)' }}>{labelEn}</span> · {desc}
                  </p>
                </div>
                <ArrowRight
                  size={15}
                  className="shrink-0 transition-all duration-200 text-[var(--color-text-muted)] group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FF] group-hover:translate-x-[0.1875rem]"
                />
              </button>
            ))}
          </div>
        </section>

        {/* ── Visible guide content (AdSense content-depth preview) ─── */}
        <section
          className="mt-8 sm:mt-10 rounded-3xl border bg-[var(--color-card)] px-5 sm:px-6 py-6"
          style={{ borderColor: 'var(--color-border)', boxShadow: '0 10px 28px -20px rgba(23, 23, 31, 0.28)' }}
        >
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider" style={{ color: 'var(--color-accent-text)' }}>
            Guide
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            How Urdu practice turns slow typing into second nature
          </h2>
          <div className="mt-3 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              Nobody learns Urdu typing by taking tests alone. A test shows you a number; practice is
              where the number is earned. The drills on this page break Urdu typing into its smallest
              parts — single characters, common combinations, words, sentences and full paragraphs — so
              you can strengthen exactly the layer that is slowing you down, instead of retyping whole
              passages and repeating the same mistakes inside them.
            </p>
            <p>
              <strong>Start with the letters that slow you down.</strong> Every Urdu learner has a few
              problem keys: the several forms of ھ and ہ, the difference between ی and ے, or letters that
              sit on shifted keys. Character drills put those letters in front of you again and again
              until your fingers stop hesitating. Ten focused minutes on your three worst letters will
              do more for your test score than an hour of general typing.
            </p>
            <p>
              <strong>Then build joins and rhythm.</strong> Urdu letters change shape as they join, and
              smooth typing means your hands learn the joins as single movements rather than separate
              letters. Combination and word drills train exactly that. When words start to flow without
              conscious spelling, move to sentences and paragraphs, where the challenge becomes reading
              ahead in Nastaliq while your hands keep pace — the skill that separates a careful typist
              from a fast one.
            </p>
            <p>
              <strong>A routine that works.</strong> Practise a little every day: five minutes of
              character or combination drills on your weak keys, then five minutes of sentences at a
              pace where your accuracy stays high. Once a week, take the Urdu typing test to measure
              the result. Most learners who follow this pattern see clear gains within two to three
              weeks, because each session builds on fingers that still remember the last one.
            </p>
          </div>

          <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Making each session count
          </h3>
          <ul className="mt-2 space-y-2 text-[0.9375rem] leading-relaxed list-disc pl-5" style={{ color: 'var(--color-text-secondary)' }}>
            <li>Keep your eyes on the Urdu text, not the keyboard — the phonetic layout rewards trust in sound.</li>
            <li>Slow down the moment errors multiply; speed built on mistakes has to be unlearned later.</li>
            <li>Repeat yesterday's hardest drill first, while the lesson from it is still fresh.</li>
            <li>Finish with one drill you are good at, so every session ends with your hands moving well.</li>
            <li>Sign in so your practice history is saved and your weak keys are tracked for you.</li>
          </ul>

          <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Urdu practice questions, answered
          </h3>
          <div className="mt-2 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              <strong>I am a complete beginner. Where do I start?</strong> If you do not know where the
              Urdu letters are yet, begin with the Urdu Learn course, which teaches the layout in order.
              Come back to these drills once you can find the main letters without searching.
            </p>
            <p>
              <strong>How long until I can type Urdu comfortably?</strong> With ten minutes of daily
              practice, most learners read and type simple Urdu text comfortably within a few weeks.
              Exam-level speed takes longer, but it comes from the same daily habit.
            </p>
            <p>
              <strong>Is Urdu practice free?</strong> Yes — every drill is free, with or without an
              account. An account simply saves your results and progress.
            </p>
          </div>
        </section>

        <ProseSection title="About Urdu practice" learnMoreLabel="Learn more about Urdu practice" icon={Dumbbell}>
          <p>
            Urdu practice focuses on a single skill at a time, in Urdu-only content. Characters drills the
            individual letters; Combinations works the everyday letter pairs and the two-part aspirated
            letters that make Urdu joins tricky; Words builds speed on common vocabulary; Sentences uses real
            sentences for natural rhythm; Paragraphs pushes stamina with longer prose; and Custom Text lets
            you paste anything you want to type faster.
          </p>
          <p>
            Every session uses the on-screen Urdu phonetic keyboard: type on your normal English keyboard and
            the matching Urdu letter appears, so you never need a Pakistani keyboard layout. Each session draws
            fresh content for the duration and difficulty you choose, and remembers what it has shown so
            repeats are kept to a minimum.
          </p>
          <p>
            Pick a duration of one, two or four minutes and a difficulty, then start typing. Results are shown
            at the end of every session — sign in to keep practising and track your improvement over time.
          </p>
        </ProseSection>
      </div>
    </PageWrapper>
  );
}
