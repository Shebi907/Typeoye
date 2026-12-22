import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

// Isolated render fixtures. No requests or database writes are made.
const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
} });
globalThis.document = { documentElement: { classList: { add() {}, remove() {}, toggle() {} }, style: {} } };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { Podium, Rankings, RankCard, EmptyRankings } = await server.ssrLoadModule('/src/pages/Leaderboard.tsx');
  const render = (component, props) => renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(component, props)));
  const fixtures = [1, 2, 3, 4].map((rank) => ({
    rank, userId: String(rank), username: `fixture${rank}`, displayName: `Fixture ${rank}`,
    level: 1, wpm: 90 - rank * 5, accuracy: 95, isMe: rank === 4,
  }));
  assert.equal(render(Podium, { entries: [] }), '');
  assert.match(render(EmptyRankings, { label: 'Today' }), /No rankings for today yet/);
  for (const count of [1, 2, 3, 4]) {
    const entries = fixtures.slice(0, count);
    const podium = render(Podium, { entries });
    const table = render(Rankings, { entries, page: 1, setPage() {} });
    assert.equal((podium.match(/lb-podium-person/g) || []).length, Math.min(count, 3));
    assert.equal((table.match(/<tr/g) || []).length, count + 1);
    for (const entry of entries.slice(0, 3)) assert.match(podium, new RegExp(entry.displayName));
    if (count === 4) {
      assert.match(table, /lb-you-row/);
      assert.match(render(RankCard, { me: entries[3], signedIn: true }), /#4/);
    }
  }
  assert.match(render(RankCard, { me: null, signedIn: true }), /no qualifying result/);
  console.log('Leaderboard component fixture tests passed');
} finally {
  await server.close();
}
