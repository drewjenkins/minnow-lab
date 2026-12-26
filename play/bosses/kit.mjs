// Small helpers for the boss fights. The rules of a fight use only these, so a simulated player can run them without a screen.
export const { abs, ceil, cos, floor, hypot, max, min, PI, round, sign, sin, sqrt } = Math
export const clamp = (x, lo = 0, hi = 1) => max(lo, min(hi, x))
export const mix = (a, b, k) => a + (b - a) * k
export const soft = k => { k = clamp(k); return k * k * (3 - 2 * k) }
// The same numbers every time for the same seed.
export function dice(seed = 1) {
  let s = seed >>> 0 || 1
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const pick = (rnd, list) => list[floor(rnd() * list.length)]
// What every fight shares: rounds, hearts, how much gentler it has become, and news for the screen.
export class Fight {
  // ease is how often this round was lost. Every loss makes the next try a little gentler, and nothing says so.
  constructor({ round = 1, ease = 0, seed = 1, hearts = 5, gentle = false } = {}) {
    Object.assign(this, { round, ease: min(ease, 4) + (gentle ? 3 : 0), rnd: dice(seed), hearts, most: hearts, t: 0, since: 0, over: null, news: [], hurtAt: -9 })
  }
  tell(type, more = {}) { this.news.push({ type, ...more }) }
  hurt(x, y) {
    if (this.over) return
    this.hearts--; this.hurtAt = this.t; this.tell('shake'); this.tell('splash', { x, y, n: 26 }); this.tell('hurt', { x, y })
    if (this.hearts <= 0) this.end('lost')
  }
  end(how) { this.over = how; this.endedAt = this.t; this.tell(how) }
  next(rounds) { if (this.round >= rounds) return this.end('won'); this.round++; this.since = 0; this.tell('round'); this.begin?.() }
  // seconds is one step of the clock, and hand is { held, x, y } with the pointer in the picture's own pixels.
  step(seconds, hand) { this.t += seconds; this.since += seconds; this.play(seconds, hand); this.was = hand.held }
}
