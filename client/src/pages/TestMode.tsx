import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LineChart, RefreshCw, Award, Loader2, Keyboard, Target, Lightbulb, ArrowRight, Zap, UserPlus, ArrowLeft, Timer, SlidersHorizontal } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ProseSection } from '../components/content/ProseSection';
import { LiveStatsCard } from '../components/typing/LiveStatsCard';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { TypingDisplay } from '../components/typing/TypingDisplay';
import { TypingCaptureInput } from '../components/typing/TypingCaptureInput';
import { StartTypingHint } from '../components/typing/StartTypingHint';
import { VirtualKeyboard } from '../components/typing/VirtualKeyboard';
import { generateTestChunk } from '../data/testContent';
import { computeWpm, computeAccuracy } from '../utils/wpm';
import { useAuthStore } from '../store/authStore';
import { useScrollLock } from '../hooks/useScrollLock';
import { useSeo } from '../hooks/useSeo';
import { typingService } from '../services/typing.service';
import { downloadGuestCertificate, getCertificateParagraph, CERT_TO_PARAGRAPH_DIFFICULTY, readCertHistory, recordCertUsed, peekCertificateParagraphPreload, takeCertificateParagraphPreload, type GuestCertificatePayload } from '../services/certificate.service';
import { getApiErrorMessage } from '../services/api';
import { applySessionRewards } from '../utils/rewards';
import type { CertificateParagraph, EngineResult, Settings, TypingResult } from '../types';

const VALID_DURATIONS = [60, 120, 300, 600, 900];

// Certificate qualification thresholds — both must be met by the same test.
const CERT_MIN_WPM = 30;
const CERT_MIN_ACCURACY = 90;

const TYPING_TIPS = [
  'Keep your fingers on the home row',
  'Use all fingers',
  'Maintain a steady rhythm',
  'Practice regularly',
];

function localResult(result: EngineResult): Pick<TypingResult, 'wpm' | 'accuracy' | 'correctWords' | 'attemptedWords' | 'errorsCount'> {
  const correctWords = result.typedWords.filter((word) => word.word === word.typed).length;
  const attemptedWords = result.typedWords.length;
  return {
    wpm: computeWpm(correctWords, result.durationSeconds),
    accuracy: computeAccuracy(correctWords, attemptedWords),
    correctWords,
    attemptedWords,
    errorsCount: attemptedWords - correctWords,
  };
}

/**
 * Duration for certificate runs comes from the Certificate page via
 * `?duration=` on the URL, falling back to the session's last selection
 * (default 1 minute). `?cert=1` marks the run as certificate-eligible.
 */
function readDurationParam(searchParams: URLSearchParams): number {
  const raw = Number(searchParams.get('duration'));
  if (VALID_DURATIONS.includes(raw)) return raw;
  const stored = Number(sessionStorage.getItem('typeoye_duration'));
  return VALID_DURATIONS.includes(stored) ? stored : 60;
}

function storedCertName(): string {
  return sessionStorage.getItem('typeoye_cert_name') ?? '';
}

/** Difficulty arrives from the setup page via `?difficulty=` or the session. */
function readDifficultyParam(searchParams: URLSearchParams): 'simple' | 'medium' | 'hard' {
  const raw = searchParams.get('difficulty');
  if (raw === 'simple' || raw === 'medium' || raw === 'hard') return raw;
  const stored = sessionStorage.getItem('typeoye_difficulty');
  return stored === 'medium' || stored === 'hard' ? stored : 'simple';
}

/** Last text shown per difficulty — each new test must differ from it. */
const lastTextByDifficulty = new Map<string, string>();

/** Test difficulty values map onto the server paragraph collection's values. */
const TEST_TO_PARAGRAPH_DIFFICULTY = { simple: 'beginner', medium: 'intermediate', hard: 'advanced' } as const;
const testRotationKey = (difficulty: string) => `typeoye.test.rotation.${difficulty}`;
const readTestRotation = (difficulty: string): number => {
  try {
    const n = Number(localStorage.getItem(testRotationKey(difficulty)));
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
};

/** Build a fresh appended sentence chunk for the rest of a long run. */
const buildNextChunk = (
  difficulty: 'simple' | 'medium' | 'hard',
  settings?: Settings | null
): string => {
  const rotation = readTestRotation(difficulty);
  try {
    localStorage.setItem(testRotationKey(difficulty), String(rotation + 1));
  } catch {
    // no-op
  }
  return generateTestChunk({
    difficulty,
    wordCount: 300,
    includeNumbers: settings?.includeNumbers,
    includePunctuation: settings?.includePunctuation,
    rotation,
  });
};

export default function TestMode() {
  useSeo({
    title: 'Free Typing Test – Check Your WPM and Accuracy | Typeoye',
    description: 'Take a free typing test online and see your WPM and accuracy instantly. Choose a 1 to 15 minute test, then practise to type faster with Typeoye.',
    canonicalPath: '/test',
  });
  const { settings, isAuthenticated, profile, user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const certificateMode = searchParams.get('cert') === '1';
  // Certificate links preselect everything via URL and skip straight to typing;
  // plain "Test" always shows the setup screen first.
const [view, setView] = useState<'setup' | 'typing'>(() => (certificateMode ? 'typing' : 'setup'));

  // The passage for a certificate run is staged by the Certificate page (before
  // navigation) and consumed here on the very first render — the typing screen
  // appears with the passage already present, never a blank/loading flash.
  const certParagraphRef = useRef<CertificateParagraph | null>(null);
  const [text, setText] = useState<string>(() => {
    if (!certificateMode) return '';
    const paragraph = peekCertificateParagraphPreload();
    if (!paragraph) return '';
    return `${paragraph.content} ${buildNextChunk(readDifficultyParam(searchParams), settings)}`;
  });
  const [loading, setLoading] = useState(() => (certificateMode ? !peekCertificateParagraphPreload() : false));
  const [duration, setDuration] = useState<number>(() => readDurationParam(searchParams));
  const [difficulty, setDifficulty] = useState<'simple' | 'medium' | 'hard'>(() =>
    readDifficultyParam(searchParams)
  );
  const [pendingDuration, setPendingDuration] = useState<number>(duration);
  const [pendingDifficulty, setPendingDifficulty] = useState<'simple' | 'medium' | 'hard'>(() =>
    readDifficultyParam(searchParams)
  );
  const [summary, setSummary] = useState<ReturnType<typeof localResult> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // The recipient name was already collected earlier (Certificate page input,
  // or the signed-in profile) — never ask for it again on the results screen.
  const certificateName =
    (certificateMode ? storedCertName() : '') ||
    profile?.displayName ||
    user?.username ||
    'Guest';
const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [certError, setCertError] = useState<string | null>(null);
const resultRef = useRef<EngineResult | null>(null);
  const appending = useRef(false);
  const textRequestId = useRef(0);
  const startRequestInFlight = useRef(false);
  // True once any staged certificate passage has been consumed by this mount.
  const preloadHandled = useRef(false);

  useEffect(() => () => {
    // Invalidate pending requests when navigating away so they cannot update a
    // later screen or a newly mounted test session.
    textRequestId.current += 1;
  }, []);

  const newChunk = useCallback((): string => buildNextChunk(difficulty, settings), [difficulty, settings]);

/** Fresh server text for this difficulty, guaranteed different from the last one shown. */
  const loadFreshText = useCallback(async (selectedDifficulty: 'simple' | 'medium' | 'hard' = difficulty): Promise<string> => {
    if (certificateMode) {
      // Certificate runs use the server library so paragraphs never repeat
      // (server-side history for signed-in users, client `exclude` for guests).
      const excluded = readCertHistory(selectedDifficulty);
      const paragraph = await getCertificateParagraph(CERT_TO_PARAGRAPH_DIFFICULTY[selectedDifficulty], excluded);
      if (!paragraph.content?.trim()) throw new Error('The server returned empty typing text. Please try again.');
      certParagraphRef.current = paragraph;
      recordCertUsed(selectedDifficulty, paragraph._id);
      return `${paragraph.content.trim()} ${buildNextChunk(selectedDifficulty, settings)}`;
    }

    let candidate = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      const paragraph = await typingService.getRandomParagraph(TEST_TO_PARAGRAPH_DIFFICULTY[selectedDifficulty]);
      candidate = `${paragraph.content.trim()} ${buildNextChunk(selectedDifficulty, settings)}`.trim();
      if (!candidate.trim()) throw new Error('No typing text was available. Please try again.');
      if (candidate !== lastTextByDifficulty.get(selectedDifficulty)) break;
    }
    lastTextByDifficulty.set(selectedDifficulty, candidate);
    return candidate;
  }, [difficulty, certificateMode, settings]);

useEffect(() => {
    // A passage staged by the Certificate page is already in `text` from the
    // initializer — just finalize refs/history, no fetch, no visual gap.
    if (!preloadHandled.current) {
      const paragraph = certificateMode ? takeCertificateParagraphPreload() : null;
      if (paragraph) {
        preloadHandled.current = true;
        certParagraphRef.current = paragraph;
        recordCertUsed(readDifficultyParam(searchParams), paragraph._id);
        setLoading(false);
        return;
      }
    }
    // Already consumed a staged passage on this mount — never refetch.
    if (preloadHandled.current) return;
    // Ordinary tests fetch only after the user selects settings and starts.
    if (!certificateMode) return;
    // No staged passage — load fresh text normally (also covers plain tests).
    let mounted = true;
    const requestId = ++textRequestId.current;
    setLoading(true);
    void loadFreshText(difficulty).then((next) => {
      if (mounted && requestId === textRequestId.current) {
        setSummary(null);
        setSaveError(null);
        setLoadError(null);
        setText(next);
        setLoading(false);
      }
    }).catch((err) => {
      if (mounted && requestId === textRequestId.current) {
        setLoading(false);
        setLoadError(err instanceof Error ? err.message : 'Could not load test content. Please try again.');
      }
    });
    return () => {
      mounted = false;
    };
  }, [loadFreshText, certificateMode, searchParams, difficulty]);

  // Remember selections for later runs this session (and certificate links).
  useEffect(() => {
    sessionStorage.setItem('typeoye_duration', String(duration));
  }, [duration]);
  useEffect(() => {
    sessionStorage.setItem('typeoye_difficulty', difficulty);
  }, [difficulty]);

  const handleComplete = useCallback(
    async (result: EngineResult) => {
      resultRef.current = result;
      setSummary(localResult(result));
// A fresh result must never inherit a stale "downloaded" state from a
      // previous run (prevents the false success message on unearned cards).
setDownloaded(false);
      setCertError(null);
      if (!result.typedWords.length) return;

      if (!isAuthenticated) {
        // Guests never submit/stored sessions — the result is local only and
        // certificate mode uses the separate one-shot guest generator.
        return;
      }

      setSaving(true);
      setSaveError(null);
      try {
const response = await typingService.submitSession({
          mode: 'test',
          startTime: result.startTime,
          endTime: result.endTime,
          typedWords: result.typedWords,
          textSource: 'generated',
          clientWpm: result.clientWpm,
          clientAccuracy: result.clientAccuracy,
          certificateParagraphId: certificateMode ? certParagraphRef.current?._id : undefined,
          certificateParagraphText: certificateMode ? certParagraphRef.current?.content : undefined,
        });
        setSummary(response.result);
        applySessionRewards(response.result, response);
      } catch {
        setSaveError('Results could not be saved. Please check your connection and try another test.');
      } finally {
        setSaving(false);
      }
    },
[isAuthenticated, certificateMode]
  );

  const engine = useTypingEngine({
    text,
    durationSeconds: duration,
    onComplete: handleComplete,
    extendContent: true,
  });

  useEffect(() => {
    if (
      engine.phase === 'running' &&
      engine.wordStates.length - engine.currentWordIndex < 40 &&
      !appending.current
    ) {
      appending.current = true;
      engine.appendText(newChunk());
      appending.current = false;
    }
  }, [engine.phase, engine.wordStates.length, engine.currentWordIndex, engine.appendText, newChunk]);

  // Lock page scroll while the blurred result modal is open.
  useScrollLock(engine.phase === 'finished' && !!summary);

  // Mobile typing: tapping the text area focuses a hidden capture input so
  // the phone keyboard opens; its characters reach the engine via pressKey.
  // Desktop is untouched — the focus only happens on coarse-pointer devices
  // and mouse clicks never trigger it.
  const captureRef = useRef<HTMLInputElement>(null);
  const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const focusCapture = useCallback(() => {
    if (window.matchMedia('(pointer: coarse)').matches) captureRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => { if (engine.phase === 'finished') captureRef.current?.blur(); }, [engine.phase]);

const restart = useCallback(() => {
    if (startRequestInFlight.current) return;
    const requestId = ++textRequestId.current;
    setSummary(null);
    setSaveError(null);
    setLoadError(null);
    setDownloaded(false);
    setCertError(null);
    resultRef.current = null;
    setLoading(true);
    engine.resetEngine();
    void loadFreshText(difficulty).then((next) => {
      if (requestId !== textRequestId.current) return;
      setText(next);
      setLoadError(null);
      setLoading(false);
    }).catch((err) => {
      if (requestId !== textRequestId.current) return;
      setLoadError(err instanceof Error ? err.message : 'Could not load test content. Please try again.');
      setLoading(false);
    });
  }, [loadFreshText, difficulty, engine]);

  // "Back to Test" returns to the setup screen. We are already on /test, so a
  // <Link to="/test"> pushes the same route and React never remounts us — the
  // results modal must be closed via local state instead (same pattern as Retry).
  // Also abandons any in-progress run so a stale timer/completion can't fire.
const backToTest = useCallback(() => {
    textRequestId.current += 1;
    startRequestInFlight.current = false;
    setLoading(false);
    setSummary(null);
    setSaveError(null);
    setLoadError(null);
    setDownloaded(false);
    setCertError(null);
    resultRef.current = null;
    engine.resetEngine();
    setView('setup');
  }, [engine]);

  // Apply the setup-screen choices and enter the typing view.
const startTest = useCallback(async () => {
    if (startRequestInFlight.current) return;
    startRequestInFlight.current = true;
    const requestId = ++textRequestId.current;
    setLoading(true);
    setLoadError(null);
    try {
      const nextText = await loadFreshText(pendingDifficulty);
      if (requestId !== textRequestId.current) return;
      setText(nextText);
      setDuration(pendingDuration);
      setDifficulty(pendingDifficulty);
    sessionStorage.setItem('typeoye_duration', String(pendingDuration));
    sessionStorage.setItem('typeoye_difficulty', pendingDifficulty);
    setSummary(null);
    setSaveError(null);
    setDownloaded(false);
    setCertError(null);
    resultRef.current = null;
    engine.resetEngine();
    setView('typing');
    } catch (err) {
      if (requestId === textRequestId.current) {
        setLoadError(err instanceof Error ? err.message : 'Could not load test content. Please try again.');
      }
    } finally {
      if (requestId === textRequestId.current) setLoading(false);
      startRequestInFlight.current = false;
    }
  }, [engine, pendingDuration, pendingDifficulty, loadFreshText]);

const downloadCertificate = async () => {
    const result = resultRef.current;
    const recipientName = certificateName.trim();
    if (!result || !recipientName || !summary) return;
    // Never generate/download when the requirements weren't met — the server
    // enforces this too, but the trigger itself must stay behind the earned check.
    if (certificateMode && !certEarned) return;
    setDownloading(true);
    setCertError(null);
    try {
      // The server re-verifies stats from the raw keystrokes, renders the
      // official certificate design as a real PDF and streams it back; the
      // browser saves it as Typeoye-Typing-Certificate-<name>.pdf.
      await downloadGuestCertificate({
        startTime: result.startTime,
        endTime: result.endTime,
        recipientName,
        typedWords: result.typedWords,
      } satisfies GuestCertificatePayload);
      setDownloaded(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : getApiErrorMessage(err, 'Could not generate your certificate. Please try again.');
      setCertError(message);
    } finally {
      setDownloading(false);
    }
  };

  const active = engine.wordStates[engine.currentWordIndex];
  const nextChar = active?.chars.find((char) => char.status === 'current' || char.status === 'pending');
  const currentKey = active && active.typed.length >= active.word.length ? ' ' : nextChar?.char;
  const lastChar = active?.chars[active.typed.length - 1];
  const errorKey =
    lastChar?.status === 'error' || lastChar?.status === 'extra'
      ? active?.typed[active.typed.length - 1]
      : undefined;

  const finished = engine.phase === 'finished' && !!summary;
  const running = engine.phase === 'running';
  const timeCritical = running && engine.remaining <= 10;
  // Live error tally: wrong completed words + wrong chars in the current word.
  const liveErrors = (() => {
    let count = 0;
    for (const word of engine.wordStates) {
      if (word.status === 'error') { count += 1; continue; }
      for (const char of word.chars) {
        if (char.status === 'error' || char.status === 'extra') count += 1;
      }
    }
    return count;
  })();
  const difficultyLabel = difficulty === 'simple' ? 'Easy' : difficulty === 'medium' ? 'Medium' : 'Hard';
const certEarned =
    certificateMode && finished && summary
      ? summary.wpm >= CERT_MIN_WPM && summary.accuracy >= CERT_MIN_ACCURACY
      : false;

  if (view === 'setup') {
    const perks: { icon: typeof Zap; tone: React.CSSProperties; title: string; description: string }[] = [
      { icon: Zap, tone: { backgroundColor: 'rgba(67, 97, 238, 0.12)', color: '#4361ee' }, title: 'Instant WPM', description: 'See your speed live' },
      { icon: Target, tone: { backgroundColor: 'rgba(34, 197, 94, 0.14)', color: '#16a34a' }, title: 'Accuracy Score', description: 'Track every keystroke' },
      { icon: Award, tone: { backgroundColor: 'rgba(245, 158, 11, 0.18)', color: '#d97706' }, title: 'Earn a Certificate', description: 'At 30+ WPM and 90% accuracy' },
    ];

    const durationOptions = VALID_DURATIONS.map((sec) => ({ value: sec, label: sec === 60 ? '1 Minute' : `${sec / 60} Minutes` }));

    return (
      <PageWrapper fullWidth noHeader title="Typing Test" className="py-8 sm:py-10 px-3 sm:px-4 md:px-6">
        <div className="max-w-[106.25rem] mx-auto w-full">
          <div className="flex flex-col lg:flex-row items-stretch justify-center gap-5 w-full">
            {/* Left — setup card */}
            <section className="w-full max-w-[33.75rem] flex">
              <div className="card w-full p-6 sm:p-8 lg:p-10 flex flex-col" data-testid="test-setup">
                <div className="text-center">
                  <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Typing Speed Test</h1>
                  <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>Measure your WPM and accuracy in a timed typing test.</p>
                </div>

                <div className="mt-8 flex flex-col flex-1">
                  <div>
                    <label className="block text-sm font-bold mb-2" htmlFor="setup-duration">Duration</label>
                    <select
                      id="setup-duration"
                      data-testid="setup-duration"
                      value={pendingDuration}
                      onChange={(e) => setPendingDuration(Number(e.target.value))}
                      className="input-base block w-full"
                      style={{ padding: '0.8125rem 0.875rem' }}
                    >
                      {durationOptions.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-bold mb-2" htmlFor="setup-difficulty">Difficulty</label>
                    <select
                      id="setup-difficulty"
                      data-testid="setup-difficulty"
                      value={pendingDifficulty}
                      onChange={(e) => setPendingDifficulty(e.target.value as 'simple' | 'medium' | 'hard')}
                      className="input-base block w-full"
                      style={{ padding: '0.8125rem 0.875rem' }}
                    >
                      {(['simple', 'medium', 'hard'] as const).map((d) => (
                        <option key={d} value={d}>{d === 'simple' ? 'Easy' : d === 'medium' ? 'Medium' : 'Hard'}</option>
                      ))}
                    </select>
                  </div>

                  {loadError && (
                    <p role="alert" className="text-sm mt-4" style={{ color: 'var(--color-error)' }}>
                      {loadError}
                    </p>
                  )}

                  <button
                    data-testid="start-test"
                    onClick={startTest}
                    disabled={loading}
                    className="btn tt-start-btn w-full justify-center px-6 py-4 rounded-full text-base mt-8"
                    style={{ fontSize: 15, fontWeight: 700, color: '#fff', opacity: loading ? 0.75 : 1 }}
                  >
                    {loading ? 'Loading text…' : loadError ? 'Try Again' : 'Start Test'} {!loading && <ArrowRight size={18} />}
                  </button>
                </div>
              </div>
            </section>

            {/* Right — perks stretch to match the main card's exact height */}
            <aside className="w-full lg:w-[21.25rem] shrink-0 flex flex-col gap-4">
              {perks.map(({ icon: Icon, tone, title, description }) => (
                <div key={title} className="card p-5 flex items-center gap-3 flex-1">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={tone}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <b className="block text-sm">{title}</b>
                    <span className="text-xs text-secondary">{description}</span>
                  </div>
                </div>
              ))}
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
              How to get a typing score you can actually trust
            </h2>
            <div className="mt-3 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
              <p>
                A typing test is a measurement, not a performance. The number it gives you — your words
                per minute, together with your accuracy — is only useful if it reflects how you really
                type when nobody is watching. That is why the most valuable thing you can do on this
                page is also the simplest: sit down, choose a duration, and type the passage honestly
                at your natural pace, mistakes included. The result is your baseline, the starting
                point every improvement is measured against.
              </p>
              <p>
                <strong>Choosing a duration.</strong> A one-minute test is a sprint: quick, fun, and a
                little flattering, because anyone can hold focus for sixty seconds. Longer tests — five
                or ten minutes — measure your sustained pace, including the moments where your hands
                tire and your attention drifts. If you are preparing for a job or an exam, practise at
                the duration that job or exam uses, because a score earned over one minute does not
                guarantee the same speed over fifteen.
              </p>
              <p>
                <strong>Choosing a difficulty.</strong> Easy text uses common words and light
                punctuation, and it suits beginners and warm-ups. Medium is everyday writing — the
                closest match to emails, essays and office documents. Hard introduces denser vocabulary
                and heavier punctuation, and it will expose habits that easy text lets you hide. If you
                are unsure, start on Medium: it is the fairest picture of general typing ability.
              </p>
              <p>
                <strong>Reading your result.</strong> Look at accuracy first. A score of 60 WPM at 88%
                accuracy is weaker, in most real work, than 50 WPM at 98% — because errors have to be
                found and fixed, and that time never shows in the headline number. Then look at speed,
                and compare it only with your own previous results on the same duration and difficulty.
                Scores from different websites are not comparable: each site counts words, errors and
                corrections by its own rules.
              </p>
            </div>

            <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Before you press start
            </h3>
            <ul className="mt-2 space-y-2 text-[0.9375rem] leading-relaxed list-disc pl-5" style={{ color: 'var(--color-text-secondary)' }}>
              <li>Warm up for thirty seconds on familiar text so the first lines are not your slowest.</li>
              <li>Sit upright with the keyboard at elbow height and your eyes on the passage, not your hands.</li>
              <li>Type the passage as it is written — capitals, commas and full stops all count.</li>
              <li>If a word goes wrong, move on; stopping to dwell on one error breaks your rhythm for the next ten.</li>
              <li>Retake the test after a break rather than five times in a row — fresh attempts give honest numbers.</li>
            </ul>

            <h3 className="mt-6 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Test questions, answered
            </h3>
            <div className="mt-2 space-y-3 text-[0.9375rem] leading-relaxed [&_strong]:text-[var(--color-text-primary)]" style={{ color: 'var(--color-text-secondary)' }}>
              <p>
                <strong>What is a good typing speed?</strong> For most office and study tasks, 40–50 WPM
                with high accuracy is genuinely useful. Data-entry and transcription roles often ask for
                50–80 WPM. Treat these as landmarks, not verdicts — your own steady progress matters more
                than any single threshold.
              </p>
              <p>
                <strong>How often should I test myself?</strong> Once a week is plenty while you are
                practising regularly. Testing every day measures noise; testing weekly measures change.
              </p>
              <p>
                <strong>Can I get a certificate?</strong> Yes — Typeoye offers a certificate test that
                verifies your speed and accuracy under exam conditions, and issues a certificate you can
                share with employers.
              </p>
            </div>
          </section>

          <ProseSection title="About the typing test" learnMoreLabel="Learn more about the typing test" icon={Timer}>
            <p>
              Typeoye's typing test measures two things: your speed, expressed in words per minute (WPM),
              and your accuracy, expressed as a percentage. Both are calculated from what you actually
              type, not from an estimate.
            </p>
            <p>
              <strong>How WPM is calculated.</strong> A word counts as correct only if you type it exactly —
              every character in the right order. At the end, the number of fully correct words is divided
              by the elapsed time in minutes. Your score therefore reflects genuine, complete words per
              minute: partially typed or mistyped words add nothing to your speed. Accuracy is the share of
              attempted words you got right — correct words divided by every word you started.
            </p>
            <p>
              <strong>Duration and difficulty.</strong> You can run the test for 1, 2, 5, 10, or 15 minutes.
              A short test is a quick snapshot; longer tests give a more representative reading of your
              sustained pace. Difficulty — Easy, Medium, or Hard — changes the complexity of the text you
              type, with harder tests using denser vocabulary and punctuation.
            </p>
            <p>
              <strong>Who uses a typing test.</strong> Typing speed and accuracy matter in many data-entry,
              transcription, and administrative roles, so job seekers often test themselves to know where
              they stand. Students use tests to build speed for essays and note-taking, and professionals —
              writers, programmers, support staff — track their numbers to keep improving. Whether you're
              job hunting or just curious, a few minutes on this page tells you exactly what you can do today.
            </p>
          </ProseSection>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper fullWidth className="tt-page py-8 sm:py-10 px-4 sm:px-6" title={undefined}>
      <div className="max-w-[106.25rem] mx-auto w-full">
        {certificateMode ? (
          <div className="mb-4">
            <Link
              to="/certificate"
              data-testid="back-to-certificate-header"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors hover:brightness-105 shrink-0"
              style={{
                color: 'var(--color-accent-text)',
                backgroundColor: 'var(--color-accent-light)',
                border: '1px solid var(--color-border)',
              }}
            >
              <ArrowLeft size={15} />
              Back to Certificate
            </Link>
          </div>
        ) : (
          <div className="mb-4">
            <button
              type="button"
              onClick={backToTest}
              data-testid="back-to-setup"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors hover:brightness-105 shrink-0"
              style={{
                color: 'var(--color-accent-text)',
                backgroundColor: 'var(--color-accent-light)',
                border: '1px solid var(--color-border)',
              }}
            >
              <ArrowLeft size={15} />
              Back to setup
            </button>
          </div>
        )}

        {!isAuthenticated && !certificateMode && !finished && (
          <p className="mb-4 text-sm text-secondary text-center">
            Guest mode — your score is shown here but never saved. Sign in to save your results and climb the{' '}
            <Link to="/leaderboard" className="font-semibold" style={{ color: 'var(--color-accent-text)' }}>leaderboard</Link>.
          </p>
        )}

        {certificateMode && !finished && (
          <div
            data-testid="cert-banner"
            className="mb-4 rounded-xl border px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
            style={{ borderColor: '#4361EE', backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)' }}
          >
            <Award size={15} /> Certificate test — finish to see if you earned your certificate.
          </div>
        )}

        {/* Two-column layout: typing test + live stats/tips */}
        <div className="flex flex-col lg:flex-row gap-5 w-full items-start">
          {/* ── Main column ─────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 w-full">
            <div className="card tt-main-card p-4 sm:p-5 lg:p-7 w-full" data-testid="typing-card">
              {/* Header */}
              <div className="flex items-start gap-3.5 mb-5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 tt-header-icon">
                  <Keyboard size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold leading-tight">Typing Test</h1>
                    <div className="flex flex-wrap items-center gap-2" data-testid="live-meta">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold"
                        style={{ backgroundColor: 'rgba(67, 97, 238, 0.10)', color: 'var(--color-accent-text)' }}
                      >
                        <Timer size={12} /> {duration / 60} min
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold"
                        style={{ backgroundColor: 'rgba(139, 92, 246, 0.10)', color: 'var(--color-accent-text)' }}
                      >
                        <SlidersHorizontal size={12} /> {difficultyLabel}
                      </span>
                      {(running || finished) && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold"
                          style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)', color: 'var(--color-error)' }}
                        >
                          ✗ {liveErrors} {liveErrors === 1 ? 'error' : 'errors'}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-secondary mt-1">
                    Type the text below as accurately and quickly as you can.
                  </p>
                </div>
              </div>

              {/* Typing text area */}
              <div
                className="tt-text-shell relative"
                onPointerDown={(e) => { if (e.pointerType !== 'mouse') focusCapture(); }}
                onClick={focusCapture}
              >
                {loading ? (
                  <div className="h-24 flex items-center justify-center text-muted">Loading test…</div>
                ) : text ? (
                  <div className="relative pt-1">
                    {engine.phase === 'idle' && <StartTypingHint className="-top-1 left-0" label={isCoarsePointer ? 'Tap here & start typing!' : undefined} />}
                    <TypingDisplay
                      wordStates={engine.wordStates}
                      currentWordIndex={engine.currentWordIndex}
                      fontSize={settings?.fontSize || 22}
                    />
                    <TypingCaptureInput
                      ref={captureRef}
                      typed={engine.wordStates[engine.currentWordIndex]?.typed ?? ''}
                      onKey={engine.pressKey}
                    />
                  </div>
                ) : loadError ? (
                  <div className="h-24 flex flex-col items-center justify-center gap-2 text-center p-4">
                    <p className="text-sm font-semibold text-[var(--color-error)]">{loadError}</p>
                    <button onClick={restart} className="btn btn-secondary text-sm px-4 py-2.5">Try Again</button>
                  </div>
                ) : <div className="h-24 flex items-center justify-center text-muted">Text is not ready. Go back and try again.</div>}
              </div>

              {/* Mid-test status / restart (the run itself starts on first keystroke) */}
              {(running || finished) && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  {running && (
                    <p className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-accent-text)' }}>
                      <span className={`inline-block w-2 h-2 rounded-full ${timeCritical ? 'bg-[var(--color-error)]' : 'animate-pulse'}`}
                        style={timeCritical ? undefined : { backgroundColor: 'var(--color-accent)' }} />
                      {timeCritical ? 'Almost done — finish strong!' : 'Keep going — the clock is ticking.'}
                    </p>
                  )}
                  <button onClick={restart} className="btn btn-ghost tt-restart-btn px-4 py-2 ml-auto">
                    <RefreshCw size={16} /> Restart
                  </button>
                </div>
              )}

              {/* Virtual keyboard */}
              <VirtualKeyboard currentKey={currentKey} errorKey={errorKey} variant="premium" />
            </div>
          </div>

          {/* ── Right column: live stats + tips ─────────────────────────── */}
          <aside className="w-full lg:w-[16.25rem] shrink-0 flex flex-col gap-4 lg:sticky lg:top-24">
            <LiveStatsCard
              wpm={engine.liveWpm}
              accuracy={engine.liveAccuracy}
              remaining={engine.remaining}
              elapsed={engine.elapsed}
              phase={engine.phase}
              duration={duration}
            />

            <div className="card tt-tips-card p-4">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(245, 158, 11, 0.16)', color: '#d97706' }}>
                  <Lightbulb size={14} />
                </div>
                <h2 className="text-sm font-bold">Tips for Better Results</h2>
              </div>
              <ul className="flex flex-col gap-1.5">
                {TYPING_TIPS.map((tip) => (
                  <li key={tip} className="tt-tip-row">
                    <span className="tt-tip-check" aria-hidden="true">✓</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Result modal — blurs and dims everything behind it, blocks interaction. */}
      {finished && (
        <>
          <div className="fixed inset-0 z-20 backdrop-blur-md bg-black/40" aria-hidden="true" />
          <div className="fixed inset-0 z-30 overflow-y-auto" style={{ paddingTop: 'calc(var(--navbar-h, 4rem) + 1rem)', paddingBottom: '1rem' }}>
            <div className="grid place-items-start sm:place-items-center min-h-full px-3 sm:px-4">
<div
              className="result-card w-full text-center overflow-hidden max-w-[calc(100vw-1.5rem)] sm:max-w-md"
              data-testid="result-card"
              style={{ borderRadius: 20, background: 'var(--color-card)', boxShadow: '0 20px 50px -12px rgba(0,0,0,0.25), 0 8px 20px -6px rgba(0,0,0,0.12)' }}
            >
              {/* Certificate badge */}
              {certificateMode && (
                <div className="pt-4 pb-0">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold rs-cert"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.12)' }}
                  >
                    <Award size={13} /> Certificate test
                  </span>
                </div>
              )}

              {/* Header section */}
              <div className="px-4 sm:px-6 pt-3 pb-4">
                <div className="text-3xl mb-1">{certificateMode ? (certEarned ? '🎉' : '❌') : '🎉'}</div>
                <h2 className="text-2xl font-extrabold" style={{ color: 'var(--color-text-primary)' }}>
                  {certificateMode
                    ? certEarned
                      ? 'Certificate Earned!'
                      : 'Certificate Not Earned'
                    : 'Test complete!'}
                </h2>
                {certificateMode && (
                  <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>
                    {certEarned
                      ? 'Congratulations! You have met the minimum requirements.'
                      : 'You need at least 30 WPM and 90% accuracy to earn this certificate.'}
                  </p>
                )}
              </div>

              {/* Stat cards */}
              <div className="px-4 sm:px-6 pb-4">
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {/* WPM */}
                  <div
                    className="rounded-xl p-2 sm:p-3 flex flex-col items-center min-w-0"
                    style={{ background: 'linear-gradient(135deg, rgba(96,165,250,0.12) 0%, rgba(59,130,246,0.08) 100%)' }}
                  >
                    <span
                      className="text-xl sm:text-2xl font-extrabold tabular-nums rs-wpm"
                      style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace' }}
                    >
                      {summary!.wpm}
                    </span>
                    <span className="text-[0.5625rem] sm:text-[0.625rem] font-bold uppercase tracking-normal sm:tracking-wider mt-1" style={{ color: '#60A5FA' }}>WPM</span>
                  </div>
                  {/* Accuracy */}
                  <div
                    className="rounded-xl p-2 sm:p-3 flex flex-col items-center min-w-0"
                    style={{ background: 'linear-gradient(135deg, rgba(244,114,182,0.12) 0%, rgba(236,72,153,0.08) 100%)' }}
                  >
                    <span
                      className="text-xl sm:text-2xl font-extrabold tabular-nums rs-acc"
                      style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace' }}
                    >
                      {summary!.accuracy}%
                    </span>
                    <span className="text-[0.5625rem] sm:text-[0.625rem] font-bold uppercase tracking-normal sm:tracking-wider mt-1" style={{ color: '#F472B6' }}>ACCURACY</span>
                  </div>
                  {/* Time */}
                  <div
                    className="rounded-xl p-2 sm:p-3 flex flex-col items-center min-w-0"
                    style={{ background: 'linear-gradient(135deg, rgba(74,222,128,0.12) 0%, rgba(34,197,94,0.08) 100%)' }}
                  >
                    <span
                      className="text-xl sm:text-2xl font-extrabold tabular-nums rs-time"
                      style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace' }}
                    >
                      {Math.round(engine.elapsed)}s
                    </span>
                    <span className="text-[0.5625rem] sm:text-[0.625rem] font-bold uppercase tracking-normal sm:tracking-wider mt-1" style={{ color: '#4ADE80' }}>TIME</span>
                  </div>
                </div>
                {certificateMode ? (
                  <div
                    className="rounded-xl border mt-3 text-sm"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <div className="p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Minimum speed</span>
                        <span className="font-bold tabular-nums" style={{ color: summary!.wpm >= CERT_MIN_WPM ? 'var(--color-correct)' : 'var(--color-error)' }}>
                          {summary!.wpm >= CERT_MIN_WPM ? '✓' : '✗'} {summary!.wpm} / {CERT_MIN_WPM} WPM
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Minimum accuracy</span>
                        <span className="font-bold tabular-nums" style={{ color: summary!.accuracy >= CERT_MIN_ACCURACY ? 'var(--color-correct)' : 'var(--color-error)' }}>
                          {summary!.accuracy >= CERT_MIN_ACCURACY ? '✓' : '✗'} {summary!.accuracy}% / {CERT_MIN_ACCURACY}%
                        </span>
                      </div>
                    </div>
                    <div className="border-t px-3 py-2 grid grid-cols-2 gap-4" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-center justify-between">
                        <span style={{ color: 'var(--color-text-secondary)' }}>Correct words</span>
                        <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{summary!.correctWords}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span style={{ color: 'var(--color-text-secondary)' }}>Errors</span>
                        <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{summary!.errorsCount}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mx-2 sm:mx-6 border-t border-b py-3" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span className="truncate" style={{ color: 'var(--color-text-secondary)' }}>Correct words</span>
                        <span className="font-bold shrink-0" style={{ color: 'var(--color-text-primary)' }}>{summary!.correctWords}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span className="truncate" style={{ color: 'var(--color-text-secondary)' }}>Errors</span>
                        <span className="font-bold shrink-0" style={{ color: 'var(--color-text-primary)' }}>{summary!.errorsCount}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {saving && <p className="text-sm mt-3 px-4 sm:px-6" style={{ color: 'var(--color-text-secondary)' }}>Saving your result…</p>}
              {saveError && <p className="text-sm mt-3 px-4 sm:px-6" style={{ color: 'var(--color-error)' }}>{saveError}</p>}
              {!isAuthenticated && !certificateMode && (
                <p
                  className="text-sm mt-3 text-center rounded-lg px-3 py-2 mx-4 sm:mx-6"
                  style={{ backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)' }}
                >
                  This score was not saved — create a free account to save it and see it on the leaderboard.
                </p>
              )}

              {/* Certificate download */}
{certificateMode && !saveError && (
                <div className="px-4 sm:px-6 pt-3" data-testid="cert-section">
                  {certError && <p className="text-sm mb-2" style={{ color: 'var(--color-error)' }}>{certError}</p>}
                  {certEarned && downloaded && (
                    <div
                      className="mb-2 rounded-xl border p-2.5 text-sm text-center"
                      style={{ borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--color-correct)' }}
                    >
                      Certificate downloaded successfully!
                    </div>
                  )}
                  {certEarned ? (
                    <button
                      data-testid="cert-download"
                      onClick={() => void downloadCertificate()}
                      disabled={downloading}
                      className="w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{ background: 'linear-gradient(135deg, #4361EE, #8B5CF6)', color: '#fff', boxShadow: '0 6px 18px rgba(67, 97, 238, 0.35)' }}
                    >
                      {downloading ? <Loader2 size={16} className="animate-spin" /> : <Award size={16} />}
                      Download Certificate
                    </button>
                  ) : (
                    <p className="text-sm text-secondary">
                      Your certificate was not earned — retake the test to meet both requirements above.
                    </p>
                  )}
                </div>
              )}

              {/* Buttons */}
              <div className="px-4 sm:px-6 pt-3 pb-5 flex flex-col gap-2.5">
                {/* Primary action */}
                {certificateMode ? (
                  /* Certificate primary — handled above via download button */
                  null
                ) : isAuthenticated ? (
                  <Link
                    to="/progress"
                    className="w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 hover:brightness-110"
                    style={{ background: 'linear-gradient(135deg, #4361EE, #8B5CF6)', color: '#fff', boxShadow: '0 6px 18px rgba(67, 97, 238, 0.35)' }}
                  >
                    <LineChart size={16} /> View your progress
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    className="w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 hover:brightness-110 text-center"
                    style={{ background: 'linear-gradient(135deg, #4361EE, #8B5CF6)', color: '#fff', boxShadow: '0 6px 18px rgba(67, 97, 238, 0.35)' }}
                  >
                    <UserPlus size={16} /> Create account & save your results
                  </Link>
                )}

                {/* Secondary actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={restart}
                    className="py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150"
                    style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', backgroundColor: 'transparent' }}
                  >
                    <RefreshCw size={15} /> Retry
                  </button>
                  {certificateMode ? (
                    <Link
                      to="/certificate"
                      data-testid="back-to-certificate"
                      className="py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150"
                      style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', backgroundColor: 'transparent' }}
                    >
                      <ArrowLeft size={15} /> Back to Certificate
                    </Link>
                  ) : (
                    <button
                      onClick={backToTest}
                      data-testid="back-to-test"
                      className="py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150"
                      style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', backgroundColor: 'transparent' }}
                    >
                      <ArrowLeft size={15} /> Back to Test
                    </button>
                  )}
                </div>

                {/* Contextual next step: a solo score is the baseline for a
                    head-to-head race. Text-weight only so it never competes
                    with the primary results action above. */}
                {!certificateMode && (
                  <p className="mt-0.5 text-center text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Got a score? Put it to the test in a{' '}
                    <Link
                      to="/challenge"
                      data-testid="test-link-challenge"
                      className="font-semibold underline underline-offset-2"
                      style={{ color: 'var(--color-accent-text)' }}
                    >
                      real-time 1v1 typing challenge
                    </Link>{' '}
                    against a friend.
                  </p>
                )}
              </div>
            </div>
          </div>
          </div>
        </>
      )}
    </PageWrapper>
  );
}
