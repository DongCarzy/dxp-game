// 关卡设计辅助：node dev/try.mjs <levelId> [--trace]
import { createLevelState, placePart, startRun, step, computeStars, starSummary, itemPositions } from '../src/core/engine.js';
import { getLevel } from '../src/core/levels.js';
import { SOLUTIONS, layoutOf } from '../tests/solutions.js';

const id = Number(process.argv[2] || 6);
const trace = process.argv.includes('--trace');
const level = getLevel(id);
if (!level) { console.error('no level', id); process.exit(1); }
const s = createLevelState(level);
const layout = SOLUTIONS[id] ? layoutOf(id) : [];
for (const l of layout) if (!placePart(s, l.x, l.y, l.type, l.dir)) console.error('cannot place', l);
startRun(s);
const assemblers = [...s.parts.values()].filter((p) => ['assembler', 'splitter', 'sauce', 'merger'].includes(p.type)).sort((a, b) => a.y - b.y || a.x - b.x);
for (let t = 0; t < 160 && s.phase === 'RUNNING'; t++) {
  const ev = step(s);
  if (trace) {
    const st = assemblers.map((a) => `${a.type[0]}${a.x},${a.y}:[${a.layers ? a.layers.map((i) => i.kind + (i.sauce ? '+' : '')).join(' ') : a.buf ? a.buf.item.kind : ''}]${a.ready ? '!' : ''}`).join(' ');
    const evs = ev.filter((e) => ['assemble', 'deliver', 'pop', 'trash', 'stall', 'victory'].includes(e.type)).map((e) => e.type + (e.layers ? '<' + e.layers.join('+') + '>' + (e.weird ? '(weird)' : '') : '') + (e.ok !== undefined ? '=' + e.ok : '') + (e.reason ? ':' + e.reason : '')).join(' ');
    console.log(String(t + 1).padStart(3), st, '|', evs);
  }
}
console.log(`${s.phase} tick=${s.tick} delivered=${JSON.stringify(s.orders.map((o) => o.delivered))} consumed=${s.stats.consumed} wasted=${s.stats.rejected + s.stats.trashed + s.stats.popped} parts=${starSummary(s).parts}/${starSummary(s).partsLimit} stars=${computeStars(s)}`);
if (s.phase !== 'VICTORY') {
  for (const p of itemPositions(s)) console.log(' alive', p.item.kind, p.item.id, p.x, p.y, p.place);
  console.log(' blocked', [...s.blockedCells]);
}
