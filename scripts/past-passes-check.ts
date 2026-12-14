// node --experimental-strip-types scripts/past-passes-check.ts
// "Past" in the passes panel scans [clock - days, clock]: the same passes as the "Next" scan of the window just
// before, all inside it, and the forward and backward windows meet without losing or doubling a pass.
import { passesOver } from '../src/next-overhead.ts';
const tle1 = '1 25544U 98067A   25216.88307209  .00003454  00000+0  67688-4 0  9997';
const tle2 = '2 25544  51.6362  65.7123 0001818 143.6625 298.7323 15.50331059522717';
const sat = { id: 'iss', tle1, tle2, halfKm: 145 }, lat = 43.6, lng = 1.44, day = 86400e3;
const clock = Date.UTC(2025, 7, 15), span = 10 * day;

const past = passesOver([sat], lat, lng, clock - span, clock);
const next = passesOver([sat], lat, lng, clock, clock + span);
const both = passesOver([sat], lat, lng, clock - span, clock + span);
const ok = (c: boolean, m: string) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) process.exitCode = 1; };
ok(past.length > 0, `${past.length} passes in the 10 days before the clock`);
ok(past.every(p => p.t >= clock - span && p.t <= clock), 'all before the clock, inside the window');
ok(past.length + next.length === both.length, `past ${past.length} + next ${next.length} = ${both.length} over both`);
ok(past.every((p, i) => Math.abs(p.t - both[i].t) < 5e3), 'same times as the scan over both windows (5 s)');
