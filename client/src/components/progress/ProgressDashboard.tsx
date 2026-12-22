import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, BarChart3, BookOpen, CalendarDays, Check, ChevronRight,
  Clock3, Flame, Gauge, GraduationCap, Keyboard, Languages, LockKeyhole,
  Rocket, Sparkles, Trophy, Zap,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import type { AnalyticsTrend, AchievementView, HistorySession, LessonHistory, ProgressData } from '../../types';
import { userService } from '../../services/user.service';
import './ProgressDashboard.css';

type Language = 'en' | 'ur';
export type DashboardRange = '7D' | '30D' | '90D' | 'All';
const route = (language: Language, suffix = '') => `/progress${language === 'ur' ? '/urdu' : ''}${suffix}`;

const tabItems = [
  { label: 'Overview', suffix: '', icon: BarChart3 },
  { label: 'Test', suffix: '/test', icon: Zap },
  { label: 'Practice', suffix: '/practice', icon: Keyboard },
  { label: 'Learn', suffix: '/learn', icon: GraduationCap },
  { label: 'Achievements', suffix: '/achievements', icon: Trophy },
];

function duration(seconds: number) {
  if (!seconds) return '0 min';
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function relativeTime(iso: string) {
  const age = Math.max(0, Date.now() - new Date(iso).getTime());
  const minutes = Math.floor(age / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : new Date(iso).toLocaleDateString();
}

function activityRows(data: ProgressData, language: Language) {
  return [
    ...data.recent.test.map((item) => ({
      key: `test-${item._id}`, icon: Zap, kind: 'Typing test', detail: `${item.wpm} WPM · ${item.accuracy}% accuracy`,
      time: item.createdAt, duration: duration(item.durationSeconds), color: 'blue',
    })),
    ...data.recent.practice.map((item) => ({
      key: `practice-${item._id}`, icon: Keyboard, kind: 'Practice session', detail: `${item.wpm} WPM · ${item.accuracy}% accuracy`,
      time: item.createdAt, duration: duration(item.durationSeconds), color: 'green',
    })),
    ...data.recent.lesson.map((item) => ({
      key: `lesson-${item._id}`, icon: BookOpen, kind: language === 'ur' ? 'Urdu lesson completed' : 'Lesson completed',
      detail: item.title, time: item.completedAt, duration: duration(item.timeSpentSeconds), color: 'purple',
    })),
  ].sort((a, b) => +new Date(b.time) - +new Date(a.time)).slice(0, 5);
}

function TrendChart({ wpm, accuracy, range, onRange }: {
  wpm: AnalyticsTrend[]; accuracy: AnalyticsTrend[]; range: DashboardRange; onRange: (range: DashboardRange) => void;
}) {
  const merged = useMemo(() => {
    const accuracyByDate = new Map(accuracy.map((item) => [item.date, item.value]));
    return wpm.map((item) => ({ date: item.date, wpm: item.value, accuracy: accuracyByDate.get(item.date) }));
  }, [wpm, accuracy]);
  return (
    <section className="pd-card pd-chart-card" aria-labelledby="pd-trend-title">
      <div className="pd-card-heading">
        <div><span className="pd-kicker">PERFORMANCE</span><h2 id="pd-trend-title">WPM Over Time</h2></div>
        <div className="pd-range" role="group" aria-label="Chart time range">
          {(['7D', '30D', '90D', 'All'] as DashboardRange[]).map((item) => (
            <button key={item} type="button" aria-pressed={range === item} className={range === item ? 'is-active' : ''} onClick={() => onRange(item)}>{item}</button>
          ))}
        </div>
      </div>
      <div className="pd-chart-legend"><span><i className="pd-legend-blue" />Speed (WPM)</span><span><i className="pd-legend-purple" />Accuracy (%)</span></div>
      {!merged.length ? (
        <div className="pd-chart-empty"><span><Activity size={22} /></span><strong>Your trend starts with a session</strong><p>Complete a typing test to see your speed and accuracy here.</p></div>
      ) : (
        <div className="pd-chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={merged} margin={{ top: 14, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="var(--pd-border)" strokeDasharray="4 5" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(date: string) => { const d = new Date(date); return `${d.getMonth() + 1}/${d.getDate()}`; }} tick={{ fill: 'var(--pd-muted)', fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={22} />
              <YAxis yAxisId="speed" tick={{ fill: 'var(--pd-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={42} />
              <YAxis yAxisId="accuracy" orientation="right" domain={[0, 100]} tick={{ fill: 'var(--pd-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={38} />
              <Tooltip contentStyle={{ background: 'var(--pd-card)', border: '1px solid var(--pd-border)', borderRadius: 12, color: 'var(--pd-text)' }} labelFormatter={(date) => new Date(String(date)).toLocaleDateString()} formatter={(value, name) => [name === 'wpm' ? `${value} WPM` : `${value}%`, name === 'wpm' ? 'Speed' : 'Accuracy']} />
              <Line yAxisId="speed" type="monotone" dataKey="wpm" name="wpm" stroke="#4c7cf3" strokeWidth={3} dot={{ r: 3, fill: '#4c7cf3', strokeWidth: 0 }} activeDot={{ r: 6, stroke: 'var(--pd-card)', strokeWidth: 3 }} connectNulls />
              <Line yAxisId="accuracy" type="monotone" dataKey="accuracy" name="accuracy" stroke="#9a67eb" strokeWidth={2.5} dot={{ r: 3, fill: '#9a67eb', strokeWidth: 0 }} activeDot={{ r: 6, stroke: 'var(--pd-card)', strokeWidth: 3 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

function AchievementPreview({ language }: { language: Language }) {
  const [items, setItems] = useState<AchievementView[]>([]);
  useEffect(() => {
    let active = true;
    userService.getAchievements(language).then((result) => { if (active) setItems(result); }).catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [language]);
  const earned = items.filter((item) => item.unlocked).slice(0, 3);
  const preview = earned.length ? earned : items.filter((item) => !item.unlocked).slice(0, 3);
  return (
    <section className="pd-card pd-achievements" id="achievements">
      <div className="pd-card-heading"><div><span className="pd-kicker">MILESTONES</span><h2>Achievements</h2></div><Link to={route(language, '/achievements')} className="pd-view-link">View all <ChevronRight size={15} /></Link></div>
      {!items.length ? <p className="pd-quiet">Achievements will appear here as they become available.</p> : (
        <div className="pd-badge-list">{preview.map((item, index) => (
          <div className={`pd-badge ${item.unlocked ? 'is-earned' : 'is-locked'}`} key={item._id}>
            <span className={`pd-badge-icon tone-${index}`} aria-hidden="true">{item.unlocked ? item.icon : <LockKeyhole size={18} />}</span>
            <span className="pd-badge-copy"><strong>{item.name}</strong><small>{item.unlocked ? 'Earned' : `${item.progress} / ${item.condition.threshold}`}</small></span>
            {item.unlocked && <Check size={16} className="pd-earned-check" />}
          </div>
        ))}</div>
      )}
    </section>
  );
}

export function ProgressDashboard({ language, data, wpm, accuracy, currentTab, range, onRange, achievementsContent }: {
  language: Language; data: ProgressData; wpm: AnalyticsTrend[]; accuracy: AnalyticsTrend[]; currentTab: string; range: DashboardRange; onRange: (range: DashboardRange) => void; achievementsContent?: ReactNode;
}) {
  const isUrdu = language === 'ur';
  const test = data.modes.test;
  const practice = data.modes.practice;
  const learn = data.learn;
  const streak = data.streak;
  const activities = activityRows(data, language);
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() + (today.getDay() === 0 ? -6 : 1 - today.getDay()));
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday); date.setDate(monday.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { key, label: date.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2), active: streak.activeDates.includes(key), today: date.toDateString() === today.toDateString() };
  });
  const cards = [
    { label: 'Best Test Speed', value: `${test.bestWpm} WPM`, foot: `${test.count} tests · ${test.avgAccuracy}% accuracy`, icon: Gauge, tone: 'blue' },
    { label: 'Average Practice Speed', value: `${practice.avgWpm} WPM`, foot: `${practice.count} sessions · ${practice.avgAccuracy}% accuracy`, icon: Activity, tone: 'green' },
    { label: 'Lessons Completed', value: `${learn.completedLessons} / ${learn.totalLessons}`, foot: `${learn.completedExercises} exercises completed`, icon: BookOpen, tone: 'purple' },
    { label: 'Total Practice Time', value: duration(learn.timeSpentSeconds), foot: 'Across all sessions', icon: Clock3, tone: 'orange' },
  ];

  return (
    <div className="pd-shell">
      <aside className="pd-sidebar" aria-label="Progress navigation">
        <div className="pd-sidebar-title"><span className="pd-sidebar-mark"><BarChart3 size={19} /></span><div><strong>Progress</strong><small>Your learning space</small></div></div>
        <span className="pd-side-label">LANGUAGE</span>
        <Link to="/progress" className={`pd-language ${!isUrdu ? 'is-selected' : ''}`}><span className="pd-flag">🇬🇧</span><span>English</span>{!isUrdu && <Check size={15} />}</Link>
        <Link to="/progress/urdu" className={`pd-language ${isUrdu ? 'is-selected' : ''}`}><span className="pd-flag">🇵🇰</span><span>Urdu</span>{isUrdu && <Check size={15} />}</Link>
        <span className="pd-side-label pd-links-label">QUICK LINKS</span>
        <nav className="pd-side-nav">
          <a href="#statistics"><BarChart3 size={17} />Statistics</a>
        </nav>
        <div className="pd-practice-promo"><span className="pd-promo-art"><Trophy size={26} /><Sparkles size={14} /></span><strong>Keep Practicing!</strong><p>Small daily sessions build lasting speed.</p><Link to={isUrdu ? '/urdu-practice' : '/practice'}>Start a session <ChevronRight size={14} /></Link></div>
      </aside>

      <main className="pd-main">
        <header className="pd-hero">
          <div className="pd-hero-copy"><span className="pd-hero-eyebrow"><Sparkles size={14} /> YOUR PERSONAL DASHBOARD</span><h1>My Progress</h1><p>Track your typing speed, accuracy, and course progress at a glance.</p></div>
          <div className="pd-hero-art" aria-hidden="true"><div className="pd-orbit pd-orbit-one" /><div className="pd-orbit pd-orbit-two" /><div className="pd-hero-float pd-float-chart"><BarChart3 size={20} /></div><div className="pd-laptop"><div className="pd-laptop-screen"><div className="pd-screen-top"><i /><i /><i /></div><div className="pd-screen-content"><span /><span /><span /><div><i /><i /><i /><i /><i /></div></div></div><div className="pd-laptop-base" /></div><Rocket className="pd-rocket" size={47} strokeWidth={1.7} /></div>
        </header>

        <div className="pd-mobile-languages"><Link to="/progress" className={!isUrdu ? 'is-selected' : ''}>🇬🇧 English</Link><Link to="/progress/urdu" className={isUrdu ? 'is-selected' : ''}>🇵🇰 اردو</Link></div>
        <nav className="pd-tabs" aria-label="Progress sections">
          {tabItems.map(({ label, suffix, icon: Icon }) => <Link key={label} to={route(language, suffix)} aria-current={currentTab === label.toLowerCase() ? 'page' : undefined} className={currentTab === label.toLowerCase() ? 'is-active' : ''}><Icon size={17} /><span>{label}</span></Link>)}
        </nav>

        {currentTab === 'overview' ? <>
          <section className="pd-stat-grid" id="statistics" aria-label="Progress statistics">
            {cards.map(({ label, value, foot, icon: Icon, tone }) => <article className={`pd-stat-card tone-${tone}`} key={label}><div className="pd-stat-top"><span>{label}</span><i><Icon size={19} /></i></div><strong>{value}</strong><small>{foot}</small><span className="pd-stat-glow" /></article>)}
          </section>

          <div className="pd-dashboard-grid">
            <div className="pd-primary-column">
              <TrendChart wpm={wpm} accuracy={accuracy} range={range} onRange={onRange} />
              <section className="pd-card pd-activity" id="activity"><div className="pd-card-heading"><div><span className="pd-kicker">YOUR JOURNEY</span><h2>Recent Activity</h2></div><Link to={route(language, '/test')} className="pd-view-link">View all <ChevronRight size={15} /></Link></div>
                {activities.length === 0 ? <div className="pd-list-empty"><CalendarDays size={21} /><span>Complete a session to start building your activity history.</span></div> : <div className="pd-activity-list">{activities.map(({ key, icon: Icon, kind, detail, time, duration: elapsed, color }) => <article key={key} className="pd-activity-row"><span className={`pd-activity-icon ${color}`}><Icon size={17} /></span><div className="pd-activity-copy"><strong>{kind}</strong><span>{detail}</span></div><div className="pd-activity-meta"><strong>{elapsed}</strong><span>{relativeTime(time)}</span></div></article>)}</div>}
              </section>
            </div>

            <aside className="pd-secondary-column">
              <section className="pd-streak-card"><div className="pd-streak-top"><span className="pd-streak-icon"><Flame size={20} fill="currentColor" /></span><span className="pd-streak-label">CURRENT STREAK</span><span className="pd-best-streak">Best {streak.longest} days</span></div><div className="pd-streak-count"><strong>{streak.current}</strong><span>days</span></div><p>Keep your momentum going</p><div className="pd-week" aria-label="Weekly activity">{week.map((day) => <div key={day.key} className={day.active ? 'is-active' : ''}><span>{day.label}</span><i>{day.active ? <Check size={13} strokeWidth={3} /> : null}</i>{day.today && <small>Today</small>}</div>)}</div></section>
              <AchievementPreview language={language} />
              <section className="pd-side-quick"><span className="pd-side-quick-icon"><Languages size={17} /></span><div><strong>{isUrdu ? 'Urdu progress' : 'English progress'}</strong><span>Your stats stay separate by language.</span></div></section>
            </aside>
          </div>
          <section className="pd-summary" aria-label="Performance summary">
            <div><span>Tests taken</span><strong>{test.count}</strong></div>
            <div><span>Practice sessions</span><strong>{practice.count}</strong></div>
            <div><span>Average accuracy</span><strong>{data.totals.avgAccuracy}%</strong></div>
            <div><span>Total keystrokes</span><strong>{data.totals.keystrokes.toLocaleString()}</strong></div>
          </section>
        </> : <section className="pd-tab-content">
          <h2>{tabItems.find(({ label }) => label.toLowerCase() === currentTab)?.label ?? 'Progress'}</h2>
          <p className="pd-tab-description">Explore your {isUrdu ? 'Urdu' : 'English'} progress details.</p>
          {currentTab === 'test' && <div className="pd-tab-stats"><span><strong>{test.avgWpm}</strong>Average WPM</span><span><strong>{test.bestWpm}</strong>Best WPM</span><span><strong>{test.avgAccuracy}%</strong>Average accuracy</span><span><strong>{test.count}</strong>Tests taken</span></div>}
          {currentTab === 'practice' && <div className="pd-tab-stats"><span><strong>{practice.avgWpm}</strong>Average WPM</span><span><strong>{practice.bestWpm}</strong>Best WPM</span><span><strong>{practice.avgAccuracy}%</strong>Average accuracy</span><span><strong>{practice.count}</strong>Sessions</span></div>}
          {currentTab === 'learn' && <div className="pd-tab-stats"><span><strong>{learn.completedLessons} / {learn.totalLessons}</strong>Lessons completed</span><span><strong>{learn.completedExercises}</strong>Exercises completed</span><span><strong>{learn.avgAccuracy}%</strong>Average accuracy</span><span><strong>{duration(learn.timeSpentSeconds)}</strong>Time practiced</span></div>}
          {currentTab === 'test' || currentTab === 'practice' ? <div className="pd-card pd-history-list">{(currentTab === 'test' ? data.recent.test : data.recent.practice).length === 0 ? <div className="pd-list-empty">No {currentTab} sessions yet. Your completed sessions will appear here.</div> : (currentTab === 'test' ? data.recent.test : data.recent.practice).map((item: HistorySession) => <div className="pd-history-row" key={item._id}><span><strong>{item.wpm} WPM</strong><small>{item.accuracy}% accuracy · {duration(item.durationSeconds)}</small></span><time>{new Date(item.createdAt).toLocaleDateString()}</time></div>)}</div> : null}
          {currentTab === 'learn' && <div className="pd-card pd-history-list">{data.recent.lesson.length === 0 ? <div className="pd-list-empty">Complete a lesson to start tracking learning progress.</div> : data.recent.lesson.map((item: LessonHistory) => <div className="pd-history-row" key={item._id}><span><strong>{item.title}</strong><small>{item.attempts} attempts · {duration(item.timeSpentSeconds)}</small></span><time>{item.bestAccuracy}%</time></div>)}</div>}
          {currentTab === 'achievements' && (achievementsContent ?? <AchievementPreview language={language} />)}
        </section>}
      </main>
    </div>
  );
}
