import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Heart, Languages, ArrowLeft, Gamepad2, Keyboard, ShieldAlert, Play, Type, Gauge, Target, Trophy, Clock, Smartphone } from 'lucide-react';
import { URDU_WORDS_EASY, URDU_WORDS_MEDIUM, URDU_WORDS_HARD } from '../../data/urduWordLists';
import { urduKeyFromEvent, normalizeUrdu } from '../../utils/urduPhonetic';
import { computeWpm, computeAccuracy } from '../../utils/wpm';
import { cn } from '../../utils/cn';
import GameOverOverlay from './GameOverOverlay';
import { BackToGames } from './GameControls';
import { TypingCaptureInput } from '../typing/TypingCaptureInput';
import type { TypedWord } from '../../types';

/**
 * Falling Words Urdu — the Urdu counterpart of FallingWords.
 *
 * Same mechanics (words fall, type the target before it crosses the danger
 * line, 3 lives, speed rises with level), with Urdu-specific input:
 *  - Desktop: physical keys are resolved through the CRULP phonetic layout
 *    (urduKeyFromEvent), exactly like the Urdu typing test/practice.
 *  - Mobile: the phone's own Urdu keyboard via TypingCaptureInput; no
 *    on-screen keyboard layout is shown.
 * Words are graded (easy → medium → hard) and only use characters the
 * phonetic layout can produce. Scores are shown locally; this game does not
 * save results to the backend yet.
 */

interface FallingWord {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
  completed?: boolean;
}

interface Bullet {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  wordId: number;
}

interface Spark {
  angle: number;
  dist: number;
  size: number;
  color: string;
}

interface HitEffect {
  id: number;
  x: number;
  y: number;
  progress: number;
  sparks: Spark[];
}

interface GameResult {
  score: number;
  wpm: number;
  accuracy: number;
  elapsed: number;
  level: number;
}

const DEFAULT_W = 800;
const DEFAULT_H = 260;
const DANGER_MARGIN = 6;
// Urdu typing is generally slower than English, so words fall a little
// more gently than in the English game (base 45 there).
const BASE_SPEED = 36;
const SPEED_INCREMENT = 4;
const WORDS_PER_LEVEL = 5;
const INITIAL_LIVES = 3;
const SPAWN_INTERVAL_BASE = 2000;
const SPAWN_INTERVAL_MIN = 600;
const BULLET_SPEED = 8;
const BULLET_BURST = 4;
const HIT_DURATION = 0.3;
const SPARK_COLORS = ['#6EE7B7', '#A7F3D0', '#FDE68A', '#FEF3C7', '#93C5FD'];
const URDU_CHAR_RE = /[\u0600-\u06FF]/;

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeSparks(): Spark[] {
  const count = 7 + Math.floor(Math.random() * 3);
  const sparks: Spark[] = [];
  for (let i = 0; i < count; i++) {
    sparks.push({
      angle: Math.random() * Math.PI * 2,
      dist: 14 + Math.random() * 26,
      size: 2 + Math.random() * 3,
      color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
    });
  }
  return sparks;
}

type Tier = 'easy' | 'medium' | 'hard';

function tierForLevel(level: number): Tier {
  if (level <= 1) return 'easy';
  if (level <= 3) return 'medium';
  return 'hard';
}

export default function FallingWordsUrdu({ onBack }: { onBack?: () => void }) {
  const [view, setView] = useState<'setup' | 'playing' | 'done'>('setup');
  const [result, setResult] = useState<GameResult | null>(null);

  // Game state (all refs for the animation loop)
  const wordsRef = useRef<FallingWord[]>([]);
  const livesRef = useRef(INITIAL_LIVES);
  const scoreRef = useRef(0);
  const inputRef = useRef('');
  const startTimeRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const levelRef = useRef(0);
  const activeTargetRef = useRef<number | null>(null);
  const typedWordsRef = useRef<TypedWord[]>([]);
  const idCounterRef = useRef(0);
  const bulletIdRef = useRef(0);
  const hitIdRef = useRef(0);
  const bulletsRef = useRef<Bullet[]>([]);
  const hitsRef = useRef<HitEffect[]>([]);
  const poolsRef = useRef<Record<Tier, { words: string[]; index: number }>>({
    easy: { words: [], index: 0 },
    medium: { words: [], index: 0 },
    hard: { words: [], index: 0 },
  });
  const frameRef = useRef<number>(0);
  const captureRef = useRef<HTMLInputElement>(null);

  // Track the actual rendered play area so the danger line, collisions, and
  // spawning scale with the real on-screen size instead of hardcoded pixels.
  const canvasRef = useRef<HTMLDivElement>(null);
  const dimsRef = useRef({ w: DEFAULT_W, h: DEFAULT_H });
  const wordHRef = useRef(0);

  // React state for display (updated via ref polling)
  const [displayLives, setDisplayLives] = useState(INITIAL_LIVES);
  const [displayScore, setDisplayScore] = useState(0);
  const [displayWords, setDisplayWords] = useState<FallingWord[]>([]);
  const [displayInput, setDisplayInput] = useState('');
  const [displayTargetId, setDisplayTargetId] = useState<number | null>(null);
  const [displayBullets, setDisplayBullets] = useState<Bullet[]>([]);
  const [displayHits, setDisplayHits] = useState<HitEffect[]>([]);
  const [elapsed, setElapsed] = useState(0);

  // Display-only "longest streak" (consecutive words cleared).
  const streakRef = useRef(0);
  const longestStreakRef = useRef(0);
  const [displayStreak, setDisplayStreak] = useState(0);

  const [playDims, setPlayDims] = useState({ w: DEFAULT_W, h: DEFAULT_H });

  // Fallback word-height estimate (used before the first pill is measured).
  // Nastaleeq pills are taller than the English ones (leading 1.9).
  const estimateWordHeight = useCallback(() => {
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return Math.round(rootPx * 3.1);
  }, []);

  const measureWordRef = useCallback((el: HTMLDivElement | null) => {
    if (el) wordHRef.current = el.offsetHeight;
  }, []);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const dims = { w: entry.contentRect.width || DEFAULT_W, h: entry.contentRect.height || DEFAULT_H };
        dimsRef.current = dims;
        setPlayDims(dims);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  const getNextWord = useCallback(() => {
    const tier = tierForLevel(levelRef.current);
    const source = tier === 'easy'
      ? URDU_WORDS_EASY
      : tier === 'medium'
        ? [...URDU_WORDS_EASY, ...URDU_WORDS_MEDIUM]
        : [...URDU_WORDS_MEDIUM, ...URDU_WORDS_HARD];
    const pool = poolsRef.current[tier];
    let text = '';
    for (let attempt = 0; attempt < 6; attempt++) {
      if (pool.index >= pool.words.length) {
        pool.words = shuffleArray(source);
        pool.index = 0;
      }
      text = pool.words[pool.index++];
      // Avoid two identical words on screen at once.
      if (!wordsRef.current.some((w) => w.text === text && !w.completed)) break;
    }
    return text;
  }, []);

  const focusCaptureForTouch = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      captureRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const startGame = useCallback(() => {
    setResult(null);
    wordsRef.current = [];
    livesRef.current = INITIAL_LIVES;
    scoreRef.current = 0;
    inputRef.current = '';
    startTimeRef.current = performance.now();
    lastSpawnRef.current = 0;
    levelRef.current = 0;
    activeTargetRef.current = null;
    typedWordsRef.current = [];
    idCounterRef.current = 0;
    poolsRef.current = {
      easy: { words: [], index: 0 },
      medium: { words: [], index: 0 },
      hard: { words: [], index: 0 },
    };

    streakRef.current = 0;
    longestStreakRef.current = 0;
    setDisplayStreak(0);

    setDisplayLives(INITIAL_LIVES);
    setDisplayScore(0);
    setDisplayWords([]);
    setDisplayInput('');
    setDisplayTargetId(null);
    setDisplayBullets([]);
    setDisplayHits([]);
    setElapsed(0);
    setView('playing');
    // The setup screen is tall on mobile; without this the player lands
    // scrolled to the footer instead of the game.
    window.scrollTo(0, 0);
    // Open the phone keyboard right away on touch devices.
    window.setTimeout(focusCaptureForTouch, 60);
  }, [focusCaptureForTouch]);

  const endGame = useCallback(() => {
    const now = performance.now();
    const elapsedSec = (now - startTimeRef.current) / 1000;
    const correctWords = typedWordsRef.current.filter((w) => w.correct).length;
    const attemptedWords = typedWordsRef.current.length;
    const wpm = computeWpm(correctWords, elapsedSec);
    const accuracy = computeAccuracy(correctWords, attemptedWords);
    setResult({
      score: scoreRef.current,
      wpm,
      accuracy,
      elapsed: Math.round(elapsedSec),
      level: Math.floor(scoreRef.current / WORDS_PER_LEVEL) + 1,
    });
    setView('done');
    captureRef.current?.blur();
  }, []);

  // Main game loop
  useEffect(() => {
    if (view !== 'playing') return;

    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Read the live canvas size directly: on the first frames the
      // ResizeObserver may not have reported yet, and spawning against the
      // default 800px width would drop words off-screen on mobile.
      const playW = canvasRef.current?.clientWidth || dimsRef.current.w;
      const playH = canvasRef.current?.clientHeight || dimsRef.current.h;
      const wordH = wordHRef.current || estimateWordHeight();

      const elapsedSec = (now - startTimeRef.current) / 1000;
      setElapsed(Math.floor(elapsedSec));

      // Difficulty
      const level = Math.floor(scoreRef.current / WORDS_PER_LEVEL);
      levelRef.current = level;
      const speed = BASE_SPEED + level * SPEED_INCREMENT;
      const maxActive = level >= 4 ? 3 : level >= 2 ? 2 : 1;
      const spawnInterval = Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_BASE - level * 150);

      // Spawn new words (Urdu pills are wider, so keep more side margin)
      if (now - lastSpawnRef.current > spawnInterval && wordsRef.current.length < maxActive + 1) {
        lastSpawnRef.current = now;
        const text = getNextWord();
        const x = 70 + Math.random() * Math.max(80, playW - 200);
        wordsRef.current.push({
          id: idCounterRef.current++,
          text,
          x,
          y: -30,
          speed: speed + Math.random() * 8,
        });
      }

      // Move words (skip completed/frozen ones)
      const toRemove: number[] = [];
      for (const w of wordsRef.current) {
        if (w.completed) continue;
        w.y += w.speed * dt;
        if (w.y + wordH >= playH - DANGER_MARGIN) {
          toRemove.push(w.id);
          livesRef.current = Math.max(0, livesRef.current - 1);
          streakRef.current = 0;
          setDisplayStreak(longestStreakRef.current);
          typedWordsRef.current.push({ word: w.text, typed: '', correct: false, timeTakenMs: 0 });
          if (activeTargetRef.current === w.id) {
            activeTargetRef.current = null;
            inputRef.current = '';
            setDisplayInput('');
          }
        }
      }
      wordsRef.current = wordsRef.current.filter((w) => !toRemove.includes(w.id));

      // Auto-target: closest NON-completed word to danger
      if (activeTargetRef.current === null || !wordsRef.current.find((w) => w.id === activeTargetRef.current)) {
        const candidates = wordsRef.current.filter((w) => !w.completed);
        if (candidates.length > 0) {
          const closest = candidates.reduce((a, b) => (a.y > b.y ? a : b));
          activeTargetRef.current = closest.id;
          setDisplayTargetId(closest.id);
        } else {
          activeTargetRef.current = null;
          setDisplayTargetId(null);
        }
      }

      // Sync display
      setDisplayWords([...wordsRef.current]);
      setDisplayLives(livesRef.current);
      setDisplayScore(scoreRef.current);

      // Animate bullets
      const completedBulletIds: number[] = [];
      for (const b of bulletsRef.current) {
        b.progress = Math.min(1, b.progress + BULLET_SPEED * dt);
        if (b.progress >= 1) completedBulletIds.push(b.id);
      }
      const burstWords = new Set<number>();
      for (const bId of completedBulletIds) {
        const bullet = bulletsRef.current.find((b) => b.id === bId);
        if (!bullet) continue;
        if (burstWords.has(bullet.wordId)) continue;
        if (wordsRef.current.some((w) => w.id === bullet.wordId)) {
          burstWords.add(bullet.wordId);
          hitsRef.current.push({ id: hitIdRef.current++, x: bullet.toX, y: bullet.toY, progress: 0, sparks: makeSparks() });
          wordsRef.current = wordsRef.current.filter((w) => w.id !== bullet.wordId);
        }
      }
      bulletsRef.current = bulletsRef.current.filter((b) => !completedBulletIds.includes(b.id));

      // Animate hit effects
      for (const h of hitsRef.current) {
        h.progress = Math.min(1, h.progress + dt / HIT_DURATION);
      }
      hitsRef.current = hitsRef.current.filter((h) => h.progress < 1);

      setDisplayBullets([...bulletsRef.current]);
      setDisplayHits([...hitsRef.current]);

      if (livesRef.current <= 0) {
        endGame();
        return;
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [view, getNextWord, endGame, estimateWordHeight]);

  // ── Shared input processing (desktop phonetic keys + phone keyboard) ──
  const processChar = useCallback((char: string) => {
    const newInput = inputRef.current + char;
    inputRef.current = newInput;
    setDisplayInput(newInput);

    const targetId = activeTargetRef.current;
    const target = wordsRef.current.find((w) => w.id === targetId);
    if (target && newInput === target.text) {
      scoreRef.current++;
      streakRef.current++;
      if (streakRef.current > longestStreakRef.current) longestStreakRef.current = streakRef.current;
      setDisplayStreak(longestStreakRef.current);
      typedWordsRef.current.push({ word: target.text, typed: newInput, correct: true, timeTakenMs: 0 });
      target.completed = true;
      const playW = canvasRef.current?.clientWidth || dimsRef.current.w;
      const playH = canvasRef.current?.clientHeight || dimsRef.current.h;
      for (let i = 0; i < BULLET_BURST; i++) {
        bulletsRef.current.push({
          id: bulletIdRef.current++,
          fromX: playW / 2 + (i - (BULLET_BURST - 1) / 2) * 16,
          fromY: playH - 60,
          toX: target.x + (i - (BULLET_BURST - 1) / 2) * 5,
          toY: target.y,
          progress: 0,
          wordId: target.id,
        });
      }
      activeTargetRef.current = null;
      inputRef.current = '';
      setDisplayInput('');
      setDisplayTargetId(null);
    } else if (target && target.text.startsWith(newInput)) {
      // Partial match — continue typing
    } else {
      const otherMatch = wordsRef.current.find((w) => w.text.startsWith(newInput) && w.id !== targetId);
      if (otherMatch) {
        activeTargetRef.current = otherMatch.id;
        setDisplayTargetId(otherMatch.id);
      }
      // If no match at all, keep input (user might backspace)
    }
  }, []);

  const processBackspace = useCallback(() => {
    inputRef.current = inputRef.current.slice(0, -1);
    setDisplayInput(inputRef.current);
  }, []);

  // Desktop keyboard: resolve physical keys through the phonetic Urdu layout.
  useEffect(() => {
    if (view !== 'playing') return;

    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
      // The phone-keyboard capture input replays its own keys; never double-count.
      if ((e.target as HTMLElement | null)?.dataset?.typingCapture) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        activeTargetRef.current = null;
        inputRef.current = '';
        setDisplayInput('');
        setDisplayTargetId(null);
        return;
      }

      const resolved = urduKeyFromEvent(e);
      if (resolved === 'Backspace') {
        e.preventDefault();
        processBackspace();
        return;
      }
      if (!resolved || resolved === ' ' || !URDU_CHAR_RE.test(resolved)) return;
      e.preventDefault();
      processChar(resolved);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [view, processChar, processBackspace]);

  // Phone keyboard (TypingCaptureInput replays characters / Backspace).
  const handleCaptureKey = useCallback((key: string) => {
    if (key === 'Backspace') {
      processBackspace();
      return;
    }
    const char = normalizeUrdu(key);
    if (char === ' ' || !URDU_CHAR_RE.test(char)) return;
    processChar(char);
  }, [processChar, processBackspace]);

  // ── Setup ──────────────────────────────────────────────────────────
  if (view === 'setup') {
    return (
      <div>
        <div className="mb-5">
          <BackToGames onBack={onBack} />
        </div>

        {/* Gradient header */}
        <div
          className="rounded-2xl p-5 sm:p-6 mb-5 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #064E3B 0%, #059669 55%, #34D399 100%)', boxShadow: '0 14px 34px -10px rgba(5, 150, 105, 0.45)' }}
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit]" aria-hidden="true">
            <span className="navbar-gradient-circle w-48 h-48 -right-16 -top-24" />
            <span className="navbar-gradient-circle w-36 h-36 -left-12 -bottom-20" style={{ opacity: 0.6 }} />
          </div>
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center flex-none">
                <Languages size={22} color="#ffffff" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-white leading-tight">
                  Falling Words Urdu <span dir="rtl" lang="ur" className="font-urdu font-bold">گرتے الفاظ</span>
                </h1>
                <p className="text-sm text-white/85 mt-0.5">Type falling Urdu words before they reach the danger line. Speed picks up the longer you survive.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="flex flex-col lg:flex-row gap-5">

          {/* Left: Game preview panel */}
          <div className="flex-1 min-w-0">
            <div className="relative overflow-hidden rounded-2xl border w-full" style={{ borderColor: '#1e293b' }}>

              <div
                className="relative overflow-hidden"
                style={{ height: 210, background: 'radial-gradient(ellipse at 50% 30%, #0d231b 0%, #081711 50%, #050f0b 100%)' }}
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                  style={{
                    backgroundImage: 'radial-gradient(circle, rgba(52,211,153,0.07) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />

                <div className="absolute top-3 right-3 flex items-center gap-1 z-10">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Heart key={i} size={16} className="fill-red-500 text-red-500" />
                  ))}
                </div>

                <div className="absolute top-3 left-3 z-10">
                  <span className="text-xs font-bold text-slate-400 tabular-nums">0 words</span>
                </div>

                {/* Danger line */}
                <div className="absolute left-0 right-0" style={{ top: 'calc(100% - 6px)' }}>
                  <div
                    className="absolute inset-x-0 -top-2 h-6 pointer-events-none"
                    style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(239,68,68,0.0) 30%, rgba(239,68,68,0.18) 50%, rgba(239,68,68,0.0) 70%, transparent 100%)' }}
                  />
                  <div
                    className="absolute inset-x-0 h-[0.125rem]"
                    style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(239,68,68,0.15) 15%, rgba(239,68,68,0.7) 50%, rgba(239,68,68,0.15) 85%, transparent 100%)', boxShadow: '0 0 12px 2px rgba(239,68,68,0.25)' }}
                  />
                  <span dir="rtl" lang="ur" className="font-urdu absolute right-2 -top-6 text-sm font-bold" style={{ color: 'rgba(239,68,68,0.65)' }}>
                    ⚠ خطرہ
                  </span>
                </div>

                {/* Simulated falling Urdu words */}
                <div
                  dir="rtl" lang="ur"
                  className="font-urdu absolute text-xl font-bold rounded-lg px-3 py-0.5 leading-[1.9]"
                  style={{ left: '13%', top: '8%', background: 'rgba(16,185,129,0.14)', color: '#a7f3d0', border: '1px solid rgba(52,211,153,0.32)' }}
                >
                  محبت
                </div>
                <div
                  dir="rtl" lang="ur"
                  className="font-urdu absolute text-xl font-bold rounded-lg px-3 py-0.5 leading-[1.9]"
                  style={{ left: '52%', top: '26%', background: 'linear-gradient(135deg, rgba(5,150,105,0.45), rgba(16,185,129,0.45))', color: '#ffffff', border: '1px solid rgba(52,211,153,0.85)', boxShadow: '0 0 16px 3px rgba(52,211,153,0.45)' }}
                >
                  <span className="text-white">کتا</span>
                  <span style={{ color: 'rgba(255,255,255,0.4)' }}>ب</span>
                </div>
                <div
                  dir="rtl" lang="ur"
                  className="font-urdu absolute text-xl font-bold rounded-lg px-3 py-0.5 leading-[1.9]"
                  style={{ left: '74%', top: '44%', background: 'rgba(16,185,129,0.14)', color: '#a7f3d0', border: '1px solid rgba(52,211,153,0.32)', opacity: 0.75 }}
                >
                  پانی
                </div>
                <div
                  dir="rtl" lang="ur"
                  className="font-urdu absolute text-xl font-bold rounded-lg px-3 py-0.5 leading-[1.9]"
                  style={{ left: '28%', top: '56%', background: 'rgba(16,185,129,0.14)', color: '#a7f3d0', border: '1px solid rgba(52,211,153,0.32)', opacity: 0.55 }}
                >
                  دوست
                </div>
                <div
                  dir="rtl" lang="ur"
                  className="font-urdu absolute text-xl font-bold rounded-lg px-3 py-0.5 leading-[1.9]"
                  style={{ left: '58%', top: '70%', background: 'rgba(16,185,129,0.14)', color: '#a7f3d0', border: '1px solid rgba(52,211,153,0.32)', opacity: 0.4 }}
                >
                  سکول
                </div>
              </div>

              {/* Input footer strip preview */}
              <div
                className="flex items-center justify-center px-4 py-3"
                style={{ height: 90, background: 'linear-gradient(180deg, #0a1a13 0%, #06120d 100%)', borderTop: '1px solid rgba(52,211,153,0.2)' }}
              >
                <div className="bg-slate-900/90 border border-emerald-400/50 rounded-xl px-5 py-1 text-center backdrop-blur-sm">
                  <span dir="rtl" lang="ur" className="font-urdu text-xl text-slate-400 leading-[1.9]">
                    یہاں ٹائپ کریں…
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Instructions + start */}
          <div className="w-full lg:w-[21.25rem] shrink-0 flex flex-col">
            <div className="card p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(5,150,105,0.12)', color: '#059669' }}
                >
                  <Gamepad2 size={17} />
                </div>
                <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Ready to play?</h2>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(5,150,105,0.08)' }}>
                  <Keyboard size={15} className="shrink-0 mt-0.5" style={{ color: '#059669' }} />
                  <p className="text-sm leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                    On a computer, type phonetic Urdu on your English keyboard —{' '}
                    <span className="font-mono font-semibold">b</span> = <span dir="rtl" lang="ur" className="font-urdu">ب</span>,{' '}
                    <span className="font-mono font-semibold">k</span> = <span dir="rtl" lang="ur" className="font-urdu">ک</span>,{' '}
                    <span className="font-mono font-semibold">m</span> = <span dir="rtl" lang="ur" className="font-urdu">م</span>,{' '}
                    <span className="font-mono font-semibold">Shift+H</span> = <span dir="rtl" lang="ur" className="font-urdu">ھ</span>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(5,150,105,0.08)' }}>
                  <Smartphone size={15} className="shrink-0 mt-0.5" style={{ color: '#059669' }} />
                  <p className="text-sm leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                    On mobile, tap the game area and type with your phone's own Urdu keyboard.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(5,150,105,0.08)' }}>
                  <ShieldAlert size={15} className="shrink-0 mt-0.5" style={{ color: '#059669' }} />
                  <p className="text-sm leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                    Press <kbd className="px-1.5 py-0.5 rounded border text-xs font-mono" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-card)' }}>Esc</kbd> to switch targets. Words get longer as your level rises.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)' }}>
                  <Heart size={15} className="shrink-0 mt-0.5 fill-red-500 text-red-500 dark:fill-red-400 dark:text-red-400" />
                  <p className="text-sm leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                    You have <span className="font-bold text-red-500 dark:text-red-400">{INITIAL_LIVES} lives</span> — lose them all and the game ends.
                  </p>
                </div>
              </div>

              <button
                onClick={startGame}
                className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 mt-1 transition-all duration-150 hover:brightness-110"
                style={{ background: 'linear-gradient(135deg, #059669, #34D399)', color: '#fff', boxShadow: '0 6px 18px rgba(5, 150, 105, 0.35)' }}
              >
                <Play size={16} fill="currentColor" /> Start Game
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Done result card (used inside GameOverOverlay) ──────────────────
  const targetWord = displayWords.find((w) => w.id === displayTargetId);
  const liveWpm = elapsed > 0 ? Math.round((displayScore / (elapsed / 60)) || 0) : 0;
  const currentLevel = Math.floor(displayScore / WORDS_PER_LEVEL) + 1;
  const levelProgress = (displayScore % WORDS_PER_LEVEL) / WORDS_PER_LEVEL;
  const gameOver = view === 'done' && result;

  const attemptedWords = typedWordsRef.current.length;
  const correctWords = typedWordsRef.current.filter((t) => t.correct).length;
  const liveAccuracy = attemptedWords > 0 ? Math.round((correctWords / attemptedWords) * 100) : 100;
  const timeElapsed = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;

  const resultCard = gameOver ? (
    <div className="w-full max-w-[25rem]">
      <div className="card result-card overflow-hidden" style={{ boxShadow: '0 20px 50px -15px rgba(0,0,0,0.25)' }}>
        <div
          className="px-5 py-4 text-center relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(5,150,105,0.08) 0%, rgba(52,211,153,0.08) 100%)' }}
        >
          <div className="w-11 h-11 rounded-xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'rgba(5,150,105,0.14)', boxShadow: '0 4px 12px rgba(5,150,105,0.18)' }}>
            <Languages size={20} style={{ color: '#059669' }} />
          </div>
          <h2 className="text-xl font-extrabold mt-2" style={{ color: 'var(--color-text-primary)' }}>
            Game Over! <span dir="rtl" lang="ur" className="font-urdu">کھیل ختم</span>
          </h2>
          <p className="text-[0.8125rem] mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            Survived {result!.elapsed}s · Reached Level {result!.level}
          </p>
        </div>

        <div className="px-5 pt-3 pb-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl p-2.5 text-center" style={{ backgroundColor: 'rgba(5,150,105,0.08)' }}>
              <div className="w-7 h-7 rounded-lg mx-auto flex items-center justify-center mb-1.5" style={{ backgroundColor: 'rgba(5,150,105,0.16)' }}>
                <Type size={14} style={{ color: '#059669' }} />
              </div>
              <div className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>{result!.score}</div>
              <div className="text-[0.625rem] font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Words</div>
            </div>
            <div className="rounded-xl p-2.5 text-center" style={{ backgroundColor: 'rgba(217,119,6,0.08)' }}>
              <div className="w-7 h-7 rounded-lg mx-auto flex items-center justify-center mb-1.5" style={{ backgroundColor: 'rgba(217,119,6,0.15)' }}>
                <Gauge size={14} style={{ color: '#d97706' }} />
              </div>
              <div className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>{result!.wpm}</div>
              <div className="text-[0.625rem] font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--color-text-muted)' }}>WPM</div>
            </div>
            <div className="rounded-xl p-2.5 text-center" style={{ backgroundColor: 'rgba(34,197,94,0.08)' }}>
              <div className="w-7 h-7 rounded-lg mx-auto flex items-center justify-center mb-1.5" style={{ backgroundColor: 'rgba(34,197,94,0.15)' }}>
                <Target size={14} style={{ color: 'var(--color-correct)' }} />
              </div>
              <div className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--color-correct)' }}>{result!.accuracy}%</div>
              <div className="text-[0.625rem] font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Accuracy</div>
            </div>
          </div>
        </div>

        <div className="px-5 pb-5 flex gap-2.5">
          <button
            onClick={startGame}
            className="flex-1 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-150 hover:brightness-110"
            style={{ background: 'linear-gradient(135deg, #059669, #34D399)', color: '#fff', boxShadow: '0 4px 12px rgba(5,150,105,0.3)' }}
          >
            <RefreshCw size={15} /> Play Again
          </button>
          <button
            onClick={onBack}
            className="flex-1 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-150"
            style={{ backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', border: '1px solid var(--color-border)' }}
          >
            <ArrowLeft size={15} /> Back to Games
          </button>
        </div>
      </div>
    </div>
  ) : null;

  // ── Game content ───────────────────────────────────────────────────
  const gameContent = (
    <div className="relative overflow-hidden" style={{ width: '100%' }} data-testid="falling-words-urdu">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute rounded-full" style={{ top: -120, left: -100, width: 460, height: 460, background: 'radial-gradient(circle, rgba(16,185,129,0.08), transparent 70%)' }} />
        <div className="absolute rounded-full" style={{ top: 120, right: -140, width: 500, height: 500, background: 'radial-gradient(circle, rgba(52,211,153,0.10), transparent 70%)' }} />
        <div className="absolute rounded-full" style={{ bottom: -160, left: '32%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(5,150,105,0.06), transparent 70%)' }} />
      </div>

      <div className="relative mx-auto w-full max-w-[75rem] px-4 sm:px-2">
        <div className="mb-5">
          <BackToGames onBack={onBack} />
        </div>

        <div
          className="w-full rounded-3xl overflow-hidden border"
          style={{ borderColor: 'rgba(16, 185, 129, 0.25)', boxShadow: '0 30px 70px -30px rgba(15, 23, 42, 0.35)' }}
          onPointerDown={focusCaptureForTouch}
        >
          {/* ── In-game gradient header ── */}
          <div
            className="relative overflow-hidden px-5 py-4 sm:px-7 sm:py-5"
            style={{ background: 'linear-gradient(135deg, #064E3B 0%, #059669 55%, #34D399 100%)' }}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <span className="navbar-gradient-circle w-56 h-56 -right-20 -top-28" />
              <span className="navbar-gradient-circle w-44 h-44 -left-16 -bottom-24" style={{ opacity: 0.5 }} />
            </div>
            <div className="relative flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="flex items-center gap-x-3 gap-y-2 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center flex-none">
                  <Languages size={22} color="#ffffff" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
                    Falling Words Urdu <span dir="rtl" lang="ur" className="font-urdu font-bold">گرتے الفاظ</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-white/80 mt-0.5">Type the falling Urdu words before they reach the bottom!</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 ml-auto px-2.5 py-1 rounded-full bg-white/20 ring-1 ring-white/25 text-[0.6875rem] font-bold text-white whitespace-nowrap">
                <Gamepad2 size={11} />
                Level {currentLevel}
              </span>
            </div>

            <div className="relative mt-3 h-px" style={{ background: 'rgba(255,255,255,0.16)' }} />

            <div className="relative mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
              {[
                { label: 'Words', value: String(displayScore), Icon: Type },
                { label: 'WPM', value: String(liveWpm), Icon: Gauge },
                { label: 'Accuracy', value: `${liveAccuracy}%`, Icon: Target },
                { label: 'Streak', value: String(displayStreak), Icon: Trophy },
                { label: 'Time', value: timeElapsed, Icon: Clock },
              ].map(({ label, value, Icon }) => (
                <div key={label} className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-white/10 ring-1 ring-white/15 flex items-center justify-center flex-none">
                    <Icon size={13} className="text-white/85" />
                  </div>
                  <div className="flex flex-col leading-none min-w-0">
                    <span className="text-base sm:text-lg font-bold text-white tabular-nums font-mono">{value}</span>
                    <span className="mt-1 text-[0.5625rem] sm:text-[0.625rem] font-bold uppercase tracking-widest text-white/50">{label}</span>
                  </div>
                </div>
              ))}

              <div className="ml-auto flex items-center gap-1">
                <span className="hidden sm:inline text-[0.625rem] font-bold uppercase tracking-widest text-white/70 mr-0.5">Lives</span>
                {Array.from({ length: INITIAL_LIVES }).map((_, i) => (
                  <Heart
                    key={i}
                    size={16}
                    className={cn(
                      'transition-all',
                      i < displayLives
                        ? 'fill-red-400 text-red-400 drop-shadow-[0_0_4px_rgba(248,113,113,0.5)]'
                        : 'fill-none text-red-400/35',
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="relative mt-3 h-[0.1875rem] rounded-full" style={{ background: 'rgba(255,255,255,0.18)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${levelProgress * 100}%`,
                  background: 'linear-gradient(90deg, #FDE047, #F59E0B)',
                  boxShadow: '0 0 8px rgba(253,224,71,0.6)',
                }}
              />
            </div>
          </div>

          {/* ── Light surface ── */}
          <div style={{ backgroundColor: 'var(--color-card)' }}>

            {/* ── Play canvas ── */}
            <div
              ref={canvasRef}
              className="relative overflow-hidden"
              style={{
                height: 'clamp(220px, 32vw, 400px)',
                background: 'radial-gradient(ellipse at 50% 30%, #0d231b 0%, #081711 50%, #050f0b 100%)',
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle at 12% 16%, rgba(16,185,129,0.16), transparent 42%), radial-gradient(circle at 88% 80%, rgba(239,68,68,0.12), transparent 42%), radial-gradient(circle at 70% 30%, rgba(52,211,153,0.10), transparent 40%)',
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
                style={{
                  backgroundImage: 'radial-gradient(circle, rgba(52,211,153,0.06) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              {/* ── Danger line ── */}
              <div className="absolute left-0 right-0" style={{ top: 'calc(100% - 6px)' }}>
                <div
                  className="absolute inset-x-0 -top-2 h-6 pointer-events-none"
                  style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(239,68,68,0.0) 30%, rgba(239,68,68,0.18) 50%, rgba(239,68,68,0.0) 70%, transparent 100%)' }}
                />
                <div
                  className="absolute inset-x-0 h-[0.125rem]"
                  style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(239,68,68,0.15) 15%, rgba(239,68,68,0.7) 50%, rgba(239,68,68,0.15) 85%, transparent 100%)', boxShadow: '0 0 12px 2px rgba(239,68,68,0.25)' }}
                />
                <span
                  dir="rtl" lang="ur"
                  className="font-urdu absolute right-3 -top-7 text-sm font-bold"
                  style={{ color: 'rgba(239,68,68,0.6)' }}
                >
                  ⚠ خطرہ
                </span>
              </div>

              {/* ── Falling Urdu words ── */}
              {displayWords.map((w, i) => {
                const isActive = w.id === displayTargetId;
                const isFrozen = !!w.completed;
                const matched = isActive && displayInput.length > 0 && w.text.startsWith(displayInput);
                const progressRatio = Math.min(1, Math.max(0, w.y / (playDims.h - DANGER_MARGIN)));
                const proximityOpacity = isActive || isFrozen ? 1 : 0.45 + progressRatio * 0.55;

                return (
                  <div
                    key={w.id}
                    ref={i === 0 ? measureWordRef : undefined}
                    dir="rtl"
                    lang="ur"
                    className="font-urdu absolute text-[1.35rem] font-bold rounded-lg px-3 py-0.5 leading-[1.9] whitespace-nowrap"
                    style={{
                      left: w.x,
                      top: w.y,
                      transform: 'translateX(-50%)',
                      opacity: proximityOpacity,
                      ...(isFrozen ? {
                        background: 'linear-gradient(135deg, rgba(34,197,94,0.35), rgba(74,222,128,0.35))',
                        color: '#4ade80',
                        border: '1px solid rgba(74,222,128,0.5)',
                        boxShadow: '0 0 18px 4px rgba(34,197,94,0.35), 0 0 0 1px rgba(34,197,94,0.25)',
                      } : isActive ? {
                        background: 'linear-gradient(135deg, rgba(5,150,105,0.5), rgba(16,185,129,0.5))',
                        color: '#ffffff',
                        border: '1px solid rgba(52,211,153,0.9)',
                        boxShadow: '0 0 16px 3px rgba(52,211,153,0.5), 0 0 0 1px rgba(52,211,153,0.25)',
                      } : {
                        background: 'rgba(16,185,129,0.14)',
                        color: '#a7f3d0',
                        border: '1px solid rgba(52,211,153,0.32)',
                      }),
                    }}
                  >
                    {isFrozen ? (
                      <span className="text-green-400">{w.text}</span>
                    ) : matched ? (
                      <>
                        <span className="text-white">{w.text.slice(0, displayInput.length)}</span>
                        <span style={{ color: 'rgba(255,255,255,0.4)' }}>{w.text.slice(displayInput.length)}</span>
                      </>
                    ) : isActive ? (
                      <span className="text-white">{w.text}</span>
                    ) : (
                      w.text
                    )}
                  </div>
                );
              })}

              {/* ── Bullets ── */}
              {displayBullets.map((b) => {
                const dx = b.toX - b.fromX;
                const dy = b.toY - b.fromY;
                const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
                const x = b.fromX + dx * b.progress;
                const y = b.fromY + dy * b.progress;
                return (
                  <div
                    key={b.id}
                    className="fw-bullet absolute pointer-events-none"
                    style={{ left: x, top: y, transform: `translate(-50%, -50%) rotate(${angle}deg)` }}
                  >
                    <div
                      className="absolute rounded-full"
                      style={{
                        top: -1.5,
                        left: -28,
                        width: 28,
                        height: 3,
                        background: 'linear-gradient(90deg, rgba(110,231,183,0) 0%, rgba(110,231,183,0.55) 55%, #ECFDF5 100%)',
                        boxShadow: '0 0 8px 1px rgba(52,211,153,0.7)',
                      }}
                    />
                    <div
                      className="absolute rounded-full"
                      style={{
                        top: -2.5,
                        left: -3,
                        width: 5,
                        height: 5,
                        background: '#ffffff',
                        boxShadow: '0 0 8px 2px rgba(110,231,183,0.9), 0 0 18px 5px rgba(16,185,129,0.5)',
                      }}
                    />
                  </div>
                );
              })}

              {/* ── Hit effects ── */}
              {displayHits.map((h) => {
                const scale = 1 + h.progress * 1.2;
                const opacity = 1 - h.progress;
                const ease = 1 - Math.pow(1 - h.progress, 2);
                return (
                  <div
                    key={h.id}
                    className="fw-hit absolute pointer-events-none"
                    style={{ left: h.x, top: h.y, opacity }}
                  >
                    <div
                      className="absolute rounded-full"
                      style={{
                        width: 40,
                        height: 40,
                        left: -20,
                        top: -20,
                        transform: `scale(${scale})`,
                        border: '2px solid rgba(253,224,71,0.55)',
                        boxShadow: '0 0 14px 4px rgba(253,224,71,0.25)',
                      }}
                    />
                    <div
                      className="absolute rounded-full"
                      style={{
                        width: 12,
                        height: 12,
                        left: -6,
                        top: -6,
                        background: 'radial-gradient(circle, rgba(253,224,71,0.9) 0%, rgba(254,240,138,0) 70%)',
                      }}
                    />
                    {h.sparks.map((s, i) => {
                      const sx = Math.cos(s.angle) * s.dist * ease;
                      const sy = Math.sin(s.angle) * s.dist * ease;
                      return (
                        <div
                          key={i}
                          className="absolute rounded-full"
                          style={{
                            left: sx - s.size / 2,
                            top: sy - s.size / 2,
                            width: s.size,
                            height: s.size,
                            background: s.color,
                            boxShadow: `0 0 6px 1px ${s.color}`,
                          }}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* ── Typing input + target + restart ── */}
            <div className="relative px-4 sm:px-7 pt-6 pb-5 flex flex-col items-center">
              {/* Phone-keyboard capture (invisible; opens the Urdu keyboard on tap) */}
              <TypingCaptureInput ref={captureRef} typed={displayInput} onKey={handleCaptureKey} dir="rtl" />

              <div
                className="w-full max-w-[32.5rem] rounded-2xl px-6 py-2.5 text-center transition-shadow duration-200"
                style={{
                  background: 'linear-gradient(180deg, #0a1a13 0%, #06120d 100%)',
                  border: '1.5px solid rgba(16,185,129,0.6)',
                  boxShadow: '0 0 0 1px rgba(16,185,129,0.08), 0 8px 24px rgba(0,0,0,0.25), 0 0 18px rgba(5,150,105,0.2), inset 0 1px 0 rgba(255,255,255,0.04)',
                }}
              >
                <span dir="rtl" lang="ur" className="inline-flex items-center gap-1 font-urdu text-2xl leading-[1.9]">
                  {displayInput ? (
                    <span className="text-white font-bold">{displayInput}</span>
                  ) : (
                    <span className="text-slate-500">یہاں ٹائپ کریں…</span>
                  )}
                  <span
                    className="inline-block w-[0.1875rem] h-7 rounded bg-emerald-400 caret-blink"
                    style={{ boxShadow: '0 0 10px rgba(52,211,153,0.9)' }}
                  />
                </span>
              </div>

              <p className="mt-3 text-sm text-center leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {targetWord ? (
                  <>
                    Currently targeting:{' '}
                    <span dir="rtl" lang="ur" data-testid="fwu-target" className="font-urdu text-lg font-bold align-middle" style={{ color: '#059669' }}>{targetWord.text}</span>{' '}
                    <span style={{ color: 'var(--color-text-muted)' }}>•</span> Press{' '}
                    <kbd
                      className="inline-flex items-center justify-center min-w-[1.6rem] px-1.5 py-0.5 rounded text-xs font-mono font-semibold border"
                      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-page)', color: 'var(--color-text-secondary)' }}
                    >
                      Esc
                    </kbd>{' '}
                    to switch
                  </>
                ) : (
                  <span style={{ color: 'var(--color-text-muted)' }}>Waiting for words…</span>
                )}
              </p>

              <button
                onClick={startGame}
                className="mt-5 inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg, #059669, #34D399)', boxShadow: '0 6px 18px rgba(5,150,105,0.35)' }}
              >
                <RefreshCw size={15} /> Restart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (gameOver) {
    return (
      <GameOverOverlay result={resultCard}>
        {gameContent}
      </GameOverOverlay>
    );
  }

  return gameContent;
}
