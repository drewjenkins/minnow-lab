// Season 4: Biscuit the otter. There's ice on the lake, he can't get at his fish, and nobody asked him to the sushi.
import { abs, clamp, Fight, floor, max, min, mix, PI, pick, round as R, sin, soft } from './kit.mjs'

export const about = {
  id: 'otter', name: 'Biscuit', what: 'a very hungry otter', season: 'Season 4, winter', scene: 'winter', where: 'Minnow Lake',
  upset: 'There’s ice on the lake and he can’t get at his fish. He smells the sushi, and nobody has asked him in.',
  calm: 'Feed him. Throw the dish he wants into his mouth before he loses patience and rocks your boat.',
  feels: 'Aiming. Hold to throw further, let go when the marker is on him, and wait for the right dish to come by.',
  after: 'He gets his own seat at the counter, pays in clams and always wants seconds.',
  other: 'A giant bullfrog that snatches plates with his tongue. You let him have the ones with too much wasabi.',
  hint: f => (f.round === 1 ? 'Hold to throw further, let go when the marker is on him' : 'Throw him the dish he’s thinking of'), rounds: 3, won: 'Biscuit is full', shows: 3.4
}
export const holes = [246, 330, 414], edge = 204 // where he can come up, and the row of the ice's edge
const from = { x: 124, y: 158 }, mouth = -54
const plan = [null, { eats: 4, kinds: 1, stays: 6.5, sweep: 1.5 }, { eats: 5, kinds: 2, stays: 5, sweep: 1.25 }, { eats: 6, kinds: 3, stays: 3.9, sweep: 1.05 }]
export const dishes = ['maki', 'salmon', 'onigiri']
export class Rules extends Fight {
  constructor(o) { super({ hearts: 4, ...o }); this.fed = 0; this.thrown = []; this.hole = 1; this.waves = []; this.tray = 0; this.begin() }
  begin() { this.ate = 0; this.wish = 0; this.turnAt = this.t; this.dive(1.6) }
  get plan() { return plan[this.round] }
  get wide() { return [0, 21, 18, 16][this.round] + 2.5 * this.ease }
  get x() { return holes[this.hole] }
  go(mood) { this.mood = mood; this.at = this.t }
  dive(wait = 0.55) { this.go('under'); this.wait = wait }
  // How far the marker is: it runs out and back for as long as you hold.
  get power() { const { sweep } = this.plan, k = ((this.t - this.drawn) / (sweep * (1 + 0.06 * this.ease))) % 2; return k < 1 ? k : 2 - k }
  get lands() { return mix(180, 452, this.power) }
  // Which dish is in his hand: they go round on a little tray.
  get dish() { return this.kept ?? floor((this.t - this.turnAt) / 1.15) % this.plan.kinds }
  play(dt, { held }) {
    if (this.over) return
    const age = this.t - this.at
    if (held && !this.was) { this.drawn = this.t; this.kept = this.dish }
    if (!held && this.was && this.drawn !== undefined) { if (this.t - this.drawn > 0.08) this.thrown.push({ kind: this.kept, x: this.lands, at: this.t, fly: 0.62 }); this.kept = undefined; this.drawn = undefined }
    if (this.mood === 'under' && age > this.wait) { let h = this.hole; while (h === this.hole) h = floor(this.rnd() * 3); this.hole = h; this.wish = floor(this.rnd() * this.plan.kinds); this.go('waits'); this.tell('splash', { x: this.x, y: edge - 8, n: 14 }) }
    if (this.mood === 'waits' && age > this.plan.stays * (1 + 0.12 * this.ease)) { this.go('cross'); this.tell('words', { text: 'Hungry!', x: this.x, y: 92, color: 0xff9a7a }) }
    if (this.mood === 'cross' && age > 0.7 && !this.slapped) { this.slapped = true; this.waves.push({ x: this.x - 40, at: this.t }); this.tell('splash', { x: this.x - 30, y: edge, n: 24 }) }
    if (this.mood === 'cross' && age > 1.2) { this.slapped = false; this.dive(0.6) }
    if ((this.mood === 'eats' && age > 0.85) || (this.mood === 'yuck' && age > 1)) { if (this.mood === 'eats' && this.ate >= this.plan.eats) this.next(3); else if (this.mood === 'eats') this.dive(); else this.go('waits') }
    for (const d of this.thrown) if (!d.done && this.t - d.at >= d.fly) this.land(d)
    this.thrown = this.thrown.filter(d => this.t - d.at < d.fly + (d.done === 'ice' ? 1.2 : 0))
    for (const w of this.waves) { w.x -= 165 * dt; if (w.x < 150 && !w.hit) { w.hit = true; this.hurt(136, 200) } }
    this.waves = this.waves.filter(w => w.x > 60)
  }
  land(d) {
    if (abs(d.x - this.x) < this.wide && this.mood === 'waits') {
      d.done = 'eaten'
      if (d.kind !== this.wish && this.plan.kinds > 1) { this.go('yuck'); this.tell('words', { text: 'Not that', x: this.x, y: 92, color: 0xffd0a0 }); return }
      this.ate++; this.fed++; this.go('eats'); this.tell('stars', { x: this.x, y: edge + mouth, n: 9 }); this.tell('hearts', { x: this.x, y: 100 })
    } else { d.done = 'ice'; this.tell('thud', { x: d.x, y: edge - 2 }) }
  }
}
export function player(fight, sharp, rnd, lapse = 0) {
  let of = null, aim = 0, off = 0, sees = 0
  return () => {
    const f = fight
    if (f.mood !== 'waits' || f.thrown.some(d => !d.done)) { if (f.drawn === undefined) return { held: false, x: 0, y: 0 } }
    if (of !== f.at) { of = f.at; sees = f.t + 0.3 + sharp * 3 }
    if (f.drawn === undefined) { off = (rnd() + rnd() + rnd() - 1.5) * 1.4 * sharp + (rnd() < lapse ? 0.25 : 0); return { held: f.t > sees && (f.dish === f.wish || f.plan.kinds < 2 || rnd() < lapse * 0.02), x: 0, y: 0 } }
    // Let go when the marker is over him, a little off.
    const speed = 272 / f.plan.sweep, k = ((f.t - f.drawn) / f.plan.sweep) % 2, way = k < 1 ? 1 : -1
    return { held: abs(f.lands - f.x - way * off * speed) > 4, x: 0, y: 0 }
  }
}
export function dish(g, kind, x, y) {
  x = R(x); y = R(y)
  if (kind === 0) { g.disc(x, y, 7, 6, 0x2a2038); g.disc(x, y, 6, 5, 0x2f5648); g.disc(x, y, 5, 4, 0xfffaf0); g.disc(x, y, 2, 2, 0xff8a5c) }
  if (kind === 1) { g.rect(x - 9, y - 5, 18, 11, 0x2a2038); g.rect(x - 8, y - 1, 16, 6, 0xfffaf0); g.rect(x - 8, y - 4, 16, 5, 0xff8a5c); for (const i of [-5, 0, 5]) g.rect(x + i, y - 4, 1, 5, 0xffd0b4) }
  if (kind === 2) { for (let j = 0; j < 13; j++) g.rect(x - 1 - j * 0.6, y - 7 + j, 3 + j * 1.2, 1, 0x2a2038); for (let j = 1; j < 12; j++) g.rect(x - j * 0.55, y - 7 + j, 1 + j * 1.1, 1, 0xfffaf0); g.rect(x - 3, y + 1, 7, 4, 0x2f5648) }
}
// The sheet of ice he comes up through, lit from the left, with its holes.
function ice(g, T, gone) {
  if (gone >= 1) return
  g.c.save(); g.c.translate(R(320 * gone), 0)
  const top = 178, left = 196
  for (let y = top; y < 255; y++) { const k = (y - top) / 77, a = left - 22 * k - 5 * sin(floor(y / 3) * 0.9) - 4 * sin(y * 0.13); g.rect(a - 2, y, 482 - a, 1, 0xa9d4e6); g.rect(a, y, 480 - a, 1, y - top < 2 ? 0xffffff : (y + floor(y / 5)) % 9 < 2 ? 0xd9eef7 : 0xe8f6fb) }
  for (let i = 0; i < 26; i++) { const x = left + 10 + (i * 71) % 270, y = top + 5 + (i * 37) % 68; g.rect(x, y, 10 + (i * 13) % 22, 1, i % 3 ? 0xffffff : 0xbfdfec) }
  for (const x of holes) { g.disc(x, edge - 2, 43, 11, 0xffffff); g.disc(x, edge - 1, 41, 10, 0x8fc0d6); g.disc(x, edge, 39, 9, 0x1f4a66); g.disc(x, edge + 1, 36, 7, 0x285d7c); for (let i = 0; i < 3; i++) g.rect(x - 22 + i * 16 + 3 * sin(T * 2 + i), edge - 2 + i * 2, 10, 1, 0x8ad0e0, 0.8) }
  g.c.restore()
}
const rim = (g, x) => { for (let i = -40; i <= 40; i++) { const y = edge + 9 * Math.sqrt(max(0, 1 - (i / 41) ** 2)); g.rect(x + i, y, 1, 3, 0xffffff); g.rect(x + i, y + 3, 1, 20 - abs(i) * 0.3, 0xe8f6fb) } }
export function draw(g, f, T) {
  const { t } = f, age = t - f.at, won = f.over === 'won', out = f.over ? t - f.endedAt : 0, bob = R(sin(T * 1.7)), sway = R(sin(T * 2.3))
  // Once he's full, the ice breaks up and drifts away with him.
  ice(g, T, won ? soft((out - 1.1) / 2.4) : 0)
  const { x } = f, asleep = won && out > 1.5
  if (!asleep) {
    let pose = 0, up = 0
    if (f.mood === 'under') up = age < 0.25 ? 100 * soft(age / 0.25) : 104
    if (f.mood === 'waits') { up = 100 * (1 - soft(age / 0.28)); const late = age / f.plan.stays; pose = f.thrown.some(d => !d.done && t - d.at > 0.25) ? 2 : late > 0.72 ? 1 : floor(T * 1.5) % 4 === 3 ? 9 : 0 }
    if (f.mood === 'cross') pose = floor(age * 10) % 2 ? 7 : 8
    if (f.mood === 'eats') pose = age < 0.15 ? 9 : age < 0.6 ? (floor(age * 12) % 2 ? 5 : 10) : 4
    if (f.mood === 'yuck') pose = 6
    if (won) { pose = out < 0.7 ? 4 : 11; up = 0 }
    const show = max(0, R(100 + 3 - up)), y = edge - 98 + up + sway
    if (show > 4) { g.crop('otter', pose * 130, 0, 130, min(103, show), x - 65, y); g.foam(x, edge + 3, 26, T); rim(g, x) }
    if (f.mood === 'waits' && age > 0.3 && f.plan.kinds > 1) bubble(g, f.wish, x < 380 ? x + 58 : x - 58, 98 + bob, x < 380 ? -1 : 1)
    if (f.mood === 'waits' && age > 0.3) patience(g, x, edge + 24, 1 - age / (f.plan.stays * (1 + 0.12 * f.ease)))
  } else { // full, he falls asleep on his back and drifts away
    const k = min(1, (out - 1.5) / 5), ax = mix(x - 95, x - 175, k); g.under(ax + 95, 235, 78, T); g.crop('otter-asleep', (floor(T * 1.2) % 2) * 190, 0, 190, 64, ax, 176 + bob); g.foam(ax + 95, 236 + bob, 78, T)
    for (let i = 0; i < 3; i++) { const q = (T * 0.4 + i / 3) % 1; g.text('z', ax + 40 + 14 * q, 184 - 26 * q, { size: 8 + 5 * q, alpha: 1 - q, color: 0xffffff }) }
  }
  for (const w of f.waves) for (let i = 0; i < 4; i++) { const wx = w.x + i * 9; for (let j = -8; j <= 8; j++) g.rect(wx + j, 216 - (11 - i * 2) * Math.sqrt(1 - (j / 9) ** 2), 1, 10 - i * 2, i ? 0x8fd4e4 : 0xffffff, 0.9 - i * 0.18) }
  const hurt = t - f.hurtAt, rock = hurt < 0.8 ? R(4 * sin(hurt * 22) * (1 - hurt / 0.8)) : 0, last = f.thrown.at(-1), swung = last ? t - last.at : 9, sunk = f.over === 'lost' ? min(6, out * 6) : 0
  g.boat(96, 218 + bob + rock + sunk, T, won ? 'cheer' : hurt < 0.35 ? 'tug' : f.drawn !== undefined ? 'wound' : swung < 0.1 ? 'swing' : swung < 0.22 ? 'throw' : 'still', { rod: false })
  // The tray beside him, with the dish that is next on top.
  if (!f.over) {
    const n = f.plan.kinds; g.plate(12, 118, 26 * n + 10, 28)
    for (let i = 0; i < n; i++) { const on = i === f.dish; if (on) { g.rect(16 + i * 26, 122, 28 - 2, 19, 0x8ff5c8) } dish(g, i, 29 + i * 26, 132 - (on ? 1 : 0)) }
    if (f.drawn !== undefined) { // the way it would go
      const to = f.lands, over = abs(to - x) < f.wide && f.mood === 'waits'
      for (let i = 1; i < 22; i++) { const [a, b] = arc(from, to, i / 22); if ((i + floor(T * 14)) % 2) g.rect(a, b, 2, 2, 0xffffff, 0.85) }
      g.disc(to, edge - 1, 15, 4, 0x2a2038, 0.55); g.disc(to, edge - 1, 13, 3, over ? 0x8ff5c8 : 0xffd45c); g.rect(to - 1, edge - 18, 2, 12, over ? 0x8ff5c8 : 0xffd45c); g.rect(to - 3, edge - 9, 6, 2, over ? 0x8ff5c8 : 0xffd45c)
      dish(g, f.kept ?? 0, 66, 158 + bob)
    }
  }
  for (const d of f.thrown) { const k = clamp((t - d.at) / d.fly); if (d.done === 'ice') { dish(g, d.kind, d.x, edge - 3) } else { const [a, b] = arc(from, d.x, k); dish(g, d.kind, a, b) } }
  // One plate for everything he has had.
  if (!f.over || out < 1.4) for (let i = 0; i < f.ate; i++) { g.disc(462, 246 - i * 4, 12, 3, 0x2a2038); g.disc(462, 245 - i * 4, 11, 2, [0xf0684c, 0x5cc4c0, 0xffc85c][i % 3]) }
}
const arc = (a, x, k) => { const y1 = edge + mouth + 4; return [mix(a.x, x, k), mix(a.y, y1, k) - 4 * 62 * k * (1 - k)] }
function bubble(g, kind, x, y, side) { g.disc(x, y, 19, 14, 0x2a2038); g.disc(x, y, 18, 13, 0xffffff); g.disc(x + side * 21, y + 13, 4, 3, 0x2a2038); g.disc(x + side * 21, y + 13, 3, 2, 0xffffff); dish(g, kind, x, y) }
function patience(g, x, y, k) { g.rect(x - 22, y, 44, 5, 0x2a2038); g.rect(x - 21, y + 1, 42 * clamp(k), 3, k > 0.5 ? 0x8ff5c8 : k > 0.25 ? 0xffd45c : 0xff7552) }
