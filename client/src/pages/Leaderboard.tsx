import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, ChevronLeft, ChevronRight, Clock, Medal, RefreshCw, Trophy, Users } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Avatar } from '../components/ui/Avatar';
import { leaderboardService } from '../services/leaderboard.service';
import { useAuthStore } from '../store/authStore';
import type { LeaderboardEntry, LeaderboardPeriod, LeaderboardResponse } from '../types';
import { useSeo } from '../hooks/useSeo';
import { LeaderboardGuide } from '../components/leaderboard/LeaderboardGuide';
import './Leaderboard.css';

const PERIODS: { key: LeaderboardPeriod; label: string }[] = [
  { key: 'daily', label: 'Today' }, { key: 'weekly', label: 'This Week' },
  { key: 'monthly', label: 'This Month' }, { key: 'global', label: 'All Time' },
];
const PAGE_SIZE = 10;

export function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const top = entries.slice(0, 3);
  if (!top.length) return null;
  const ordered = top.length > 1 ? [top[1], top[0], ...top.slice(2)] : top;
  return <section className="lb-panel lb-podium">
    <div className="lb-panel-heading"><span className="lb-icon"><Trophy size={21} /></span><h2>Top typists</h2></div>
    <div className="lb-podium-people">
      {ordered.map((entry) => <div className={`lb-podium-person lb-place-${entry.rank}`} key={entry.userId ?? entry.rank}>
        <div className="lb-podium-avatar"><Avatar name={entry.displayName} size={entry.rank === 1 ? 54 : 44} /></div>
        <strong title={entry.displayName}>{entry.displayName}</strong>
        <span className="lb-podium-speed">{entry.wpm} WPM</span>
        <div className="lb-podium-base"><Medal size={20} /><b>#{entry.rank}</b></div>
      </div>)}
    </div>
  </section>;
}

export function EmptyRankings({ label }: { label?: string }) {
  return <div className="lb-panel lb-message"><span className="lb-icon"><Trophy size={23} /></span>
    <h2>No rankings for {label?.toLowerCase()} yet</h2><p>Complete a qualifying test while signed in to get on the board.</p>
    <Link to="/test">Start a Typing Test <ArrowRight size={16} /></Link></div>;
}

export function RankCard({ me, signedIn }: { me: LeaderboardResponse['me']; signedIn: boolean }) {
  return <section className="lb-panel lb-rank-card">
    <div className="lb-panel-heading"><span className="lb-icon lb-purple"><Award size={20} /></span><h2>Your rank</h2></div>
    {me ? <div className="lb-my-rank">
      <strong>#{me.rank}</strong><span>{me.wpm} WPM · {me.accuracy}% accuracy</span>
    </div> : <p>{signedIn ? 'You have no qualifying result in this period yet.' : <> <Link to="/login">Sign in</Link> to have your qualifying results ranked.</>}</p>}
  </section>;
}

export function Rankings({ entries, page, setPage }: { entries: LeaderboardEntry[]; page: number; setPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const visible = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return <section className="lb-panel lb-ranking">
    <div className="lb-panel-heading"><span className="lb-icon"><Users size={20} /></span><h2>Rankings</h2><span className="lb-count">{entries.length} listed</span></div>
    <table>
      <thead><tr><th scope="col">Rank</th><th scope="col">Typist</th><th scope="col">WPM</th><th scope="col">Accuracy</th></tr></thead>
      <tbody>{visible.map((entry) => <tr key={entry.userId ?? entry.rank} className={entry.isMe ? 'lb-you-row' : ''}>
        <td><span className={entry.rank <= 3 ? `lb-rank-mark lb-mark-${entry.rank}` : 'lb-rank-number'}>#{entry.rank}</span></td>
        <td><div className="lb-typist"><Avatar name={entry.displayName} size={32} /><span>{entry.displayName}{entry.isMe && <small> You</small>}</span></div></td>
        <td className="lb-score">{entry.wpm}</td><td className="lb-accuracy">{entry.accuracy}%</td>
      </tr>)}</tbody>
    </table>
    {pages > 1 && <nav className="lb-pagination" aria-label="Ranking pages">
      <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button>
      <span>Page {page} of {pages}</span>
      <button aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button>
    </nav>}
  </section>;
}

export default function Leaderboard() {
  useSeo({
    title: 'Typing Speed Leaderboard — Fastest Typists | Typeoye',
    description: 'Compare your typing speed against the fastest typists on Typeoye. Explore daily, weekly, monthly, and all-time typing leaderboards.',
    canonicalPath: '/leaderboard',
  });
  const [period, setPeriod] = useState<LeaderboardPeriod>('daily');
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: LeaderboardResponse; error?: boolean } | null>(null);
  const signedIn = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.user?._id);
  const requestKey = `${period}:${signedIn ? userId : 'guest'}:${retry}`;
  useEffect(() => {
    let active = true;
    leaderboardService.getLeaderboard(period, 200).then((data) => {
      if (active) setResult({ key: requestKey, data });
    }).catch(() => {
      if (active) setResult({ key: requestKey, error: true });
    });
    return () => { active = false; };
  }, [period, requestKey]);
  const current = result?.key === requestKey ? result : null;
  const entries = current?.data?.leaderboard ?? [];
  const label = PERIODS.find((item) => item.key === period)?.label;
  const me = current?.data?.me ?? null;
  return <PageWrapper fullWidth manageTitle={false} className="lb-page">
    <div className="lb-container">
      <header className="lb-hero">
        <span className="lb-hero-icon"><Trophy size={28} /></span>
        <div><h1>Typing Leaderboard</h1><p>Compare your speed and accuracy with other typists.</p></div>
      </header>
      <div className="lb-filters" aria-label="Leaderboard time period">
        <span><Clock size={17} /> Time period</span>
        <div>{PERIODS.map(({ key, label: text }) => <button type="button" key={key} aria-pressed={period === key}
          onClick={() => { setPeriod(key); setPage(1); }}>{text}</button>)}</div>
      </div>
      <div aria-live="polite">
        {!current ? <div className="lb-panel lb-message" aria-busy="true">Loading rankings…</div>
          : current.error ? <div className="lb-panel lb-message"><p>Rankings could not be loaded.</p>
            <button onClick={() => setRetry((n) => n + 1)}><RefreshCw size={16} /> Try again</button></div>
          : entries.length === 0 ? <EmptyRankings label={label} />
          : <div className="lb-dashboard">
            <aside><Podium entries={entries} /><RankCard me={me} signedIn={signedIn} /></aside>
            <Rankings entries={entries} page={page} setPage={setPage} />
          </div>}
      </div>
      {current?.data && entries.length === 0 && me && <RankCard me={me} signedIn={signedIn} />}
      <LeaderboardGuide minAccuracy={current?.data?.minAccuracy} />
    </div>
  </PageWrapper>;
}
