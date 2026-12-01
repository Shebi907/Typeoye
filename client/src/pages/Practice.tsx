import { useEffect, useState } from 'react';
import { ArrowRight, Dumbbell, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ProseSection } from '../components/content/ProseSection';
import { practiceService } from '../services/practice.service';
import { useAuthStore } from '../store/authStore';
import { PRACTICE_TYPES } from '../data/practiceTypes';
import type { PracticeRecommendation } from '../types';
import { useSeo } from '../hooks/useSeo';

/* ── Helpers used by the recommended-session band ───────────────────────── */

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

/* ════════════════════════════════════════════════════════════════════════ */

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
      .then(({ recommendation: r }) => {
        setRecommendation(r);
      })
      .catch(() => undefined);
  }, [isAuthenticated]);

  const recommendedType = recommendation ? PRACTICE_TYPES.find((t) => t.slug === recommendation.type) : undefined;

  return (
    <PageWrapper title="Free Typing Practice" description="Improve your typing speed, typing accuracy, and touch typing skills with focused practice." icon={Target} dotGrid fullWidth descriptionAlignLeft className="py-10">
      <div className="max-w-[106.25rem] mx-auto w-full">

        {/* ── Practice modes ───────────────────────────────────────────── */}
        <section className="mb-8">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(67, 97, 238, 0.14), rgba(139, 92, 246, 0.14))', color: 'var(--color-accent)' }}>
              <Dumbbell size={17} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Choose your drill</h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Pick a skill to focus on, repeat it freely, or let recent performance guide the session.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRACTICE_TYPES.map(({ key, slug, label, desc, icon: Icon, badge }) => {
              return (
                <button
                  key={key}
                  onClick={() => navigate(`/practice/${slug}`)}
                  className="tt-practice-card group relative flex items-center gap-3 p-4 rounded-xl text-left border border-[var(--color-border)]"
                >
                  <span
                    className="flex items-center justify-center rounded-lg shrink-0 transition-all duration-200 ease-out group-hover:bg-[linear-gradient(135deg,#4F46E5,#7C6EF2)]"
                    style={{ width: '2.5rem', height: '2.5rem', backgroundColor: 'var(--color-accent-light)' }}
                  >
                    <Icon size={18} className="transition-colors duration-200 text-[var(--color-accent-text)] group-hover:text-white" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold leading-tight transition-colors duration-200 text-[var(--color-text-primary)] group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FF]">{label}</p>
                      {badge && (
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[0.5625rem] font-bold uppercase tracking-wide ${
                            badge === 'Smart'
                              ? 'bg-[#dbeafe] text-[#2563eb] dark:bg-blue-950 dark:text-blue-200'
                              : 'bg-[#ede9fe] text-[#7c3aed] dark:bg-purple-950 dark:text-purple-200'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[0.6875rem] mt-0.5 leading-snug" style={{ color: 'var(--color-text-secondary)' }}>{desc}</p>
                  </div>
                  <ArrowRight
                    size={15}
                    className="shrink-0 transition-all duration-200 text-[var(--color-text-muted)] group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FF] group-hover:translate-x-[0.1875rem]"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Recommended session / continue practicing ────────────────── */}
        {isAuthenticated && recommendation && recommendedType && (
          <section
            className="rounded-2xl p-5 sm:p-6 relative overflow-hidden"
            style={{ border: '1px solid rgba(67, 97, 238, 0.25)', boxShadow: '0 16px 36px -18px rgba(67, 97, 238, 0.55)' }}
            data-testid="recommended-session"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit]" aria-hidden="true">
              <span className="navbar-gradient-circle w-48 h-48 -right-16 -top-24" />
              <span className="navbar-gradient-circle w-36 h-36 -left-12 -bottom-20" style={{ opacity: 0.5 }} />
            </div>
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-none"
                style={{ background: 'linear-gradient(135deg, #4361EE, #8B5CF6)', color: '#fff', boxShadow: '0 8px 18px -8px rgba(99, 102, 241, 0.8)' }}
              >
                <recommendedType.icon size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[0.625rem] font-bold uppercase tracking-widest" style={{ color: '#A5B4FF' }}>Continue practicing</p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {recommendedType.label}
                </h3>
                <p className="text-sm text-white/80 mt-0.5">
                  {DIFF_LABEL[recommendation.difficulty] ?? 'Adaptive'} · {formatDuration(recommendation.duration)}
                  {recommendation.focusKeys.length > 0 && (
                    <span className="ml-1">· focus {recommendation.focusKeys.slice(0, 4).map((k) => k.toUpperCase()).join(' ')}</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => navigate(`/practice/${recommendation.type}`)}
                className="flex-none btn px-5 py-2.5 rounded-full text-sm font-bold"
                style={{ background: 'linear-gradient(135deg, #4361EE, #8B5CF6)', color: '#fff', boxShadow: '0 6px 18px rgba(67, 97, 238, 0.4)' }}
              >
                Start practice <ArrowRight size={15} className="inline-block ml-1" />
              </button>
            </div>
          </section>
        )}

        <ProseSection title="About free practice" learnMoreLabel="Learn more about practice drills" icon={Dumbbell}>
          <p>
            Practice lets you pick exactly what you want to work on and repeat it as often as you like.
            Unlike the structured Learn course — which moves you through 16 lessons in a fixed order —
            practice has no sequence and no unlocks. You choose the drill, the difficulty, and the duration
            (1–15 minutes), or let Quick Practice build a session from your recent performance.
          </p>
          <p>
            <strong>The drills.</strong> Character focuses on specific keys — useful when certain letters
            or symbols consistently trip you up. Combination practices common key pairs to smooth awkward
            transitions. Words builds speed on everyday vocabulary. Sentences uses real sentences so you
            practice rhythm across words and punctuation. Paragraphs pushes you with longer text to build
            stamina. Quick Practice personalizes a session around your recent results and problem keys,
            making it a great place to start. Custom Text lets you paste your own material — a work
            document, an essay, or a snippet of code — so practice matches what you actually type day to day.
          </p>
          <p>
            <strong>Getting started is simple.</strong> If you're just beginning, start with Character or
            Words and repeat each drill a few times, prioritizing accuracy before speed. If you already type
            comfortably, Quick Practice or Sentences will keep you honest about your weak spots. Everything
            is free with or without an account, and signing in saves your history so you can watch yourself
            improve over time.
          </p>
        </ProseSection>
      </div>
    </PageWrapper>
  );
}