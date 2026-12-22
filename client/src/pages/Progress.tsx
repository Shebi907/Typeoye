import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { AchievementsPanel } from '../components/gamification/AchievementsPanel';
import { ProgressDashboard, type DashboardRange } from '../components/progress/ProgressDashboard';
import { analyticsService } from '../services/analytics.service';
import type { AnalyticsTrend, ProgressData } from '../types';

const emptyData: ProgressData = {
  modes: {
    test: { count: 0, avgWpm: 0, avgAccuracy: 0, bestWpm: 0 },
    practice: { count: 0, avgWpm: 0, avgAccuracy: 0, bestWpm: 0 },
  },
  learn: { completedLessons: 0, totalLessons: 0, completedExercises: 0, avgAccuracy: 0, timeSpentSeconds: 0 },
  recent: { test: [], practice: [], lesson: [] },
  trend: [],
  streak: { current: 0, longest: 0, lastActiveDate: null, activeDates: [] },
  totals: { avgAccuracy: 0, keystrokes: 0 },
};

export default function ProgressPage() {
  const location = useLocation();
  const [data, setData] = useState<ProgressData | null>(analyticsService.getProgressCached());
  const [wpm, setWpm] = useState<AnalyticsTrend[]>(analyticsService.getProgressCached()?.trend ?? []);
  const [accuracy, setAccuracy] = useState<AnalyticsTrend[]>(analyticsService.getAccuracyTrendCached() ?? []);
  const [range, setRange] = useState<DashboardRange>('30D');
  const [error, setError] = useState('');
  const firstRange = useRef(true);

  useEffect(() => {
    let active = true;
    Promise.all([analyticsService.getProgress(), analyticsService.getAccuracyTrend()])
      .then(([progress, trend]) => {
        if (!active) return;
        setData(progress); setWpm(progress.trend); setAccuracy(trend);
      })
      .catch(() => { if (active) setError('Could not load your progress. Please try again later.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (firstRange.current) { firstRange.current = false; return; }
    let active = true;
    analyticsService.getProgressTrend('en', range).then(({ wpm: nextWpm, accuracy: nextAccuracy }) => {
      if (active) { setWpm(nextWpm); setAccuracy(nextAccuracy); }
    }).catch(() => { if (active) setError('Could not load the selected chart range. Please try again.'); });
    return () => { active = false; };
  }, [range]);

  const path = location.pathname;
  const currentTab = path === '/progress/test' ? 'test'
    : path === '/progress/practice' ? 'practice'
      : path === '/progress/learn' ? 'learn'
        : path === '/progress/achievements' ? 'achievements' : 'overview';

  return (
    <PageWrapper title="My Progress" description="Track your typing speed, accuracy, and course progress at a glance." icon={BarChart3} fullWidth noHeader className="pd-page-wrapper">
      {error && <div className="pd-error" role="alert">{error}</div>}
      <ProgressDashboard
        language="en"
        data={data ?? emptyData}
        wpm={wpm.length ? wpm : data?.trend ?? []}
        accuracy={accuracy}
        currentTab={currentTab}
        range={range}
        onRange={setRange}
        achievementsContent={<AchievementsPanel language="en" />}
      />
    </PageWrapper>
  );
}
