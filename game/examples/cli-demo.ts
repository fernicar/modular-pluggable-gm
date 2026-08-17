// modular-pluggable-gm\game\examples\cli-demo.ts
//
// A runnable demo. Scripted (not interactive): a fixed sequence of `act`
// calls with a seeded `ReshuffleDeck({ size: 10, seed: 42 })` so the output is
// reproducible across runs.
//
// Run with: `node --import tsx modular-pluggable-gm/game/examples/cli-demo.ts`
// (or `npm run demo` once `tsx` is installed).

import {
  Game,
  guessCoinFlip,
  guessD3,
  ReshuffleDeck,
} from '../src/index.js';

const SEED = 42;
const WIN_SCORE = 10;

const game = new Game({
  mechanics: [guessCoinFlip, guessD3],
  participants: [
    { id: 'alice', name: 'Alice' },
    { id: 'bob', name: 'Bob' },
    { id: 'carol', name: 'Carol' },
  ],
  mimetic: new ReshuffleDeck({ size: 10, seed: SEED }),
  winScore: WIN_SCORE,
});

function banner(title: string): void {
  console.log('\n=== ' + title + ' ===');
}

function showScores(): string {
  const parts: string[] = [];
  for (const [id, score] of game.state.scores.entries()) {
    parts.push(`${id}=${score}`);
  }
  return parts.join(' ');
}

banner('modular-pluggable-gm CLI demo');
console.log(`Seed: ${SEED} | winScore: ${WIN_SCORE} | mimetic: ReshuffleDeck({ size: 10 })`);
console.log(`Participants: ${game.state.participants.map((p) => p.name).join(', ')}`);
console.log(`Initial scores: ${showScores()}`);

// A scripted 14-move game. Mix of guessCoinFlip and guessD3.
type Move = readonly [string, 'guess-coin-flip' | 'guess-d3', { guess: 'H' | 'T' } | { guess: 1 | 2 | 3 }];
const MOVES: ReadonlyArray<Move> = [
  ['alice', 'guess-coin-flip', { guess: 'H' }],
  ['bob', 'guess-coin-flip', { guess: 'T' }],
  ['carol', 'guess-d3', { guess: 2 }],
  ['alice', 'guess-coin-flip', { guess: 'H' }],
  ['bob', 'guess-d3', { guess: 1 }],
  ['carol', 'guess-coin-flip', { guess: 'T' }],
  ['alice', 'guess-d3', { guess: 3 }],
  ['bob', 'guess-coin-flip', { guess: 'H' }],
  ['carol', 'guess-coin-flip', { guess: 'H' }],
  ['alice', 'guess-d3', { guess: 2 }],
  ['bob', 'guess-d3', { guess: 3 }],
  ['carol', 'guess-coin-flip', { guess: 'T' }],
  ['alice', 'guess-coin-flip', { guess: 'H' }],
  ['bob', 'guess-coin-flip', { guess: 'T' }],
];

banner('Game turns');
for (const [pid, mid, inp] of MOVES) {
  if (game.state.ended) {
    console.log(`(game already ended — skipping ${pid}/${mid})`);
    continue;
  }
  const entries = game.act(pid, mid, inp);
  // The last entry corresponds to the outermost `act` (after any chain).
  const outer = entries[entries.length - 1];
  const scoreDelta = outer?.scoreDelta ?? 0;
  const note = scoreDelta === 0 ? '(miss)' : `(+${scoreDelta})`;
  console.log(
    `turn ${outer?.turn}  ${pid.padEnd(6)} ${mid.padEnd(20)} ${note.padEnd(7)}  scores: ${showScores()}`,
  );
}

banner('Final state');
console.log(`Scores:  ${showScores()}`);
console.log(`Turn:    ${game.state.turn}`);
console.log(`History: ${game.state.history.length} entries`);
console.log(`Winner:  ${game.state.winner ?? '<none>'}`);
console.log(`Ended:   ${game.state.ended}`);

if (game.state.winner) {
  const winner = game.state.participants.find((p) => p.id === game.state.winner);
  console.log(`\n🎉 ${winner?.name ?? game.state.winner} wins!`);
}
