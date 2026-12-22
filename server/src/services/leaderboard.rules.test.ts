import assert from 'node:assert/strict';
import { leaderboardRange, rankLeaderboardRows, selectLeaderboardRows } from './leaderboard.rules';

const now = new Date('2028-03-01T13:20:00Z');
function bounds(period: 'daily' | 'weekly' | 'monthly') {
  const range = leaderboardRange(period, now)!;
  return [range.start.toISOString(), range.end.toISOString()];
}
assert.deepEqual(bounds('daily'), ['2028-03-01T00:00:00.000Z', '2028-03-02T00:00:00.000Z']);
assert.deepEqual(bounds('weekly'), ['2028-02-28T00:00:00.000Z', '2028-03-06T00:00:00.000Z']);
assert.deepEqual(bounds('monthly'), ['2028-03-01T00:00:00.000Z', '2028-04-01T00:00:00.000Z']);
assert.equal(leaderboardRange('global', now), null);
assert.equal(leaderboardRange('weekly', new Date('2027-01-03T23:59:59Z'))!.start.toISOString(), '2026-12-28T00:00:00.000Z');
const rows = [
  { userId: 'c', wpm: 60, accuracy: 95, createdAt: new Date('2028-03-01T10:00:00Z') },
  { userId: 'b', wpm: 80, accuracy: 92, createdAt: new Date('2028-03-01T11:00:00Z') },
  { userId: 'a', wpm: 80, accuracy: 97, createdAt: new Date('2028-03-01T11:00:00Z') },
  { userId: 'd', wpm: 80, accuracy: 94, createdAt: new Date('2028-03-01T10:00:00Z') },
];
for (const count of [0, 1, 2, 4]) {
  const ranked = rankLeaderboardRows(rows.slice(0, count));
  const { top, me } = selectLeaderboardRows(ranked, 2, 'c');
  assert.equal(top.length, Math.min(count, 2));
  assert.equal(me?.rank ?? null, count ? count : null);
  assert.deepEqual(ranked.map((row) => row.rank), Array.from({ length: count }, (_, i) => i + 1));
}
assert.deepEqual(rankLeaderboardRows(rows).map((row) => row.userId), ['d', 'a', 'b', 'c']);
assert.equal(selectLeaderboardRows(rankLeaderboardRows(rows), 2, 'missing').me, null);
console.log('Leaderboard period and ranking fixture tests passed');
