export type LeaderboardPeriod = 'global' | 'daily' | 'weekly' | 'monthly';

/** Calendar boundaries use UTC consistently across server locations. Weeks start Monday. */
export function leaderboardRange(period: LeaderboardPeriod, now = new Date()): { start: Date; end: Date } | null {
  if (period === 'global') return null;
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (period === 'weekly') start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  if (period === 'monthly') start.setUTCDate(1);
  const end = new Date(start);
  if (period === 'daily') end.setUTCDate(end.getUTCDate() + 1);
  if (period === 'weekly') end.setUTCDate(end.getUTCDate() + 7);
  if (period === 'monthly') end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end };
}

export interface LeaderboardRow {
  userId: unknown;
  wpm: number;
  accuracy: number;
  createdAt: Date;
}

/** Rows have already been grouped to each user's best qualifying result. */
export function rankLeaderboardRows(rows: LeaderboardRow[]) {
  return [...rows].sort((a, b) =>
    b.wpm - a.wpm || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() ||
    String(a.userId).localeCompare(String(b.userId))
  ).map((row, index) => ({ ...row, rank: index + 1 }));
}

export function selectLeaderboardRows<T extends LeaderboardRow & { rank: number }>(
  ranked: T[], limit: number, currentUserId?: string
) {
  return {
    top: ranked.slice(0, Math.max(0, limit)),
    me: currentUserId ? ranked.find((row) => String(row.userId) === currentUserId) ?? null : null,
  };
}
