// Season 2: Old Stubb the snapping turtle. He wants the sunny spot by the dock, so he bit the rope and won't let go. Everyone pulls together.
import { abs, clamp, Fight, floor, max, min, mix, pick, round as R, sin, soft } from './kit.mjs'

export const about = {
  id: 'turtle', name: 'Old Stubb', what: 'a stubborn old snapping turtle', season: 'Season 2, summer', scene: 'summer', where: 'The dock',
  upset: 'You keep parking in his sunny spot by the dock. He bit into the rope and is dragging the dock away.',
  calm: 'A tug of war with the whole crew. Pull him up into the sun, and he forgets what he was cross about.',
  feels: 'A rhythm. Knots run down the rope: press when one reaches your hands, and hold on through the long ones.',
  after: 'He sunbathes beside the dock on clear days, and the cat sleeps on his shell.',
  other: 'A giant eel that winds round the dock’s posts. The crew’s lines pull one coil loose at a time.',
  hint: f => (f.round === 1 ? 'Press when a knot reaches your hands' : 'Hold on through the long knots'), rounds: 3
}
// What he pulls, a bar at a time: when each knot comes, in beats, and how many beats the long ones last.
const bars = {
  1: [[[0], [1], [2], [3]], [[0], [1], [2, 1.5]], [[0], [1.5], [2], [3]]],
  2: [[[0], [1], [1.5], [2], [3]], [[0, 1.5], [2], [3]], [[0], [0.5], [1], [2, 1.5]], [[0], [1.5], [2.5], [3]]],
  3: [[[0], [0.5], [1], [1.5], [2, 1.5]], [[0], [0.75], [1.5], [2.5], [3]], [[0, 1.5], [2, 1.5]], [[0], [0.5], [1.5], [2], [2.5], [3]], [[0.5], [1], [1.5], [2.5, 1]]]
}
const pace = [0, 88, 104, 122], reach = 1.5 // beats a minute, and seconds a knot takes along the rope
export const grip = { x: 186, y: 176 }
export class Rules extends Fight {
  constructor(o) { super({ hearts: 0, ...o }); this.hearts = this.most = 0; this.lead = 0.4; this.heaved = -9; this.slipped = -9; this.begin() }
  begin() { this.knots = []; this.bar = 0; this.starts = this.t + 2.2; this.lead = max(this.lead, 0.4); this.streak = 0; this.from = this.round === 1 ? 0.4 : 0.42; this.lead = this.from }
  get beat() { return 60 / (pace[this.round] * (1 - 0.05 * this.ease)) }
  get wide() { return [0, 0.17, 0.145, 0.12][this.round] + 0.025 * this.ease }
  play(dt, { held }) {
    if (this.over) return
    const { t, beat, wide } = this
    while (this.starts - t < reach + 0.5) { // the next bar goes on the rope
      for (const [at, long = 0] of pick(this.rnd, bars[this.round])) this.knots.push({ at: this.starts + at * beat, long: long * beat, state: 'comes' })
      this.starts += 4 * beat
    }
    const now = this.knots.find(k => k.state === 'comes' && abs(t - k.at) < wide)
    if (held && !this.was) { if (now) { now.state = now.long ? 'held' : 'done'; if (now.long) { this.heave(0.4, t - now.at); now.until = now.at + now.long } else this.heave(1, t - now.at) } else if (this.since > 1) this.slip(0.5) }
    for (const k of this.knots) {
      if (k.state === 'comes' && t - k.at > wide) { k.state = 'lost'; this.slip(1) }
      if (k.state === 'held') {
        if (!held && t < k.until - wide * 1.2) { k.state = 'lost'; this.slip(0.7) } else if (t >= k.until) { k.state = 'done'; this.heave(1.1, 0) } else this.lead += dt * 0.035
      }
    }
    this.knots = this.knots.filter(k => t - k.at - k.long < 0.6)
    if (this.since > 2) this.lead -= dt * [0, 0.008, 0.013, 0.018][this.round] // he never stops pulling
    if (this.lead >= 1) { this.tell('stars', { x: 330, y: 150, n: 14 }); this.next(3) }
    if (this.lead <= 0) { this.tell('splash', { x: 200, y: 214, n: 40 }); this.tell('shake'); this.end('lost') }
  }
  // He tires in a long round, so nobody is stuck in one.
  heave(by, off) {
    const clean = abs(off) < 0.05; this.streak++; this.heaved = this.t; this.lead = min(1, this.lead + 0.036 * by * (clean ? 1.2 : 1) * (1 + max(0, this.since - 18) / 25)); this.tell('stars', { x: grip.x, y: grip.y, n: clean ? 8 : 4 })
    if (this.streak % 8 === 0) this.tell('words', { text: 'Heave!', x: 104, y: 122, color: 0xfff1b9, size: 13 })
  }
  slip(by) { this.streak = 0; this.slipped = this.t; this.lead = max(0, this.lead - ([0, 0.062, 0.066, 0.07][this.round] - 0.007 * this.ease) * by); this.tell('words', { text: 'Slipped', x: grip.x + 4, y: 146, color: 0xff9a7a, life: 0.6 }) }
}
export function player(fight, sharp, rnd, lapse = 0) {
  const plan = new Map(); let free = 0
  return () => {
    const t = fight.t; let held = false
    for (const k of fight.knots) {
      if (!plan.has(k)) { const e = () => (rnd() + rnd() + rnd() - 1.5) * 1.4 * sharp; plan.set(k, rnd() < lapse ? null : [k.at + e(), k.at + k.long + (k.long ? 0.05 + abs(e()) : 0.09)]) }
      const p = plan.get(k); if (p && t >= p[0] && t < p[1]) held = true
    }
    if (held && !fight.was && t < free) held = false
    if (!held && fight.was) free = t + 0.03
    return { held, x: 0, y: 0 }
  }
}
const bite = [[26, 78], [29, 77], [36, 76], [44, 74], [26, 78], [30, 67], [28, 68], [26, 78], [32, 76], [40, 74]]
export function draw(g, f, T) {
  const { t } = f, won = f.over === 'won', out = f.over ? t - f.endedAt : 0, heave = t - f.heaved, slip = t - f.slipped, holding = f.knots.some(k => k.state === 'held'), pull = heave < 0.32 || holding, bob = R(sin(T * 1.7))
  const lead = f.shown = f.shown === undefined ? f.lead : mix(f.shown, f.lead, 0.12), lost = f.over === 'lost' ? soft(out / 0.7) : 0
  // Him. The nearer he is, the better it goes.
  const far = 44 - 74 * clamp((lead - 0.0) / 1), x = R((won ? mix(268, 232, soft(out)) : 268 + far) + (pull ? -3 : slip < 0.2 ? 5 : 0) + 60 * lost), y = 206 - 104 + bob
  const pose = won ? (out < 0.5 ? 4 : out < 1.6 ? 5 : 6) : pull ? (heave < 0.16 ? 3 : 2) : slip < 0.4 ? 8 : floor(T * 2) % 5 === 0 ? 1 : 0
  g.under(x + 108, 207, 84, T)
  g.crop('turtle', pose * 200, 0, 200, 107, x, y)
  g.foam(x + 106, 206 + bob, 78, T)
  if (won && out > 1.8) { g.crop('cat', (floor(T * 3) % 4) * 40, 0, 40, 32, x + 112, y + 17); if (floor(T * 2) % 3 === 0) g.ring(x + 100, y + 30, 50, 0xfff1b9, 0.08) }
  // The dock, and everyone on its edge.
  const lean = pull ? -2 : slip < 0.35 ? 3 : 0, deck = 186
  for (let i = -1; i < 2; i++) g.crop('jetty', 0, 0, i === 1 ? 86 : 118, 46, i * 118, deck)
  g.rect(203, deck, 2, 21, 0x2a2038)
  const seats = [38, 72, 106], mood = won ? 5 + (floor(T * 3) % 2) : heave < 0.16 ? 4 : pull ? 3 : slip < 0.4 ? 1 : 2
  const [bx, by] = bite[pose], mouth = [x + bx, y + by], hx = grip.x + lean + (lost ? 10 * lost : 0), hy = grip.y + (won ? 6 : 0)
  // Behind the people the rope runs from hand to hand; in front of them, to him.
  const here = f.round // more of them come to help in every round
  const who = [[2, 0, 1], [1, 2, 1], [0, 1, 1]] // row in the picture, seat, first round
  for (const [row, s, from] of who) {
    const hired = here >= [1, 2, 2][row]; if (!hired) continue
    g.crop('crew', mood * 64, row * 72, 64, 72, seats[s] - 30 + lean, deck + 12 - 56)
  }
  if (here > 2) g.crop('otis', (won ? 5 : pull ? 1 : 2) * 52, 0, 52, 60, 4 + lean - 8, deck + 6 - 60)
  const him = won ? 'cheer' : heave < 0.16 ? [20] : pull ? [19] : slip < 0.4 ? [16] : [17]
  g.crop('angler', (won ? floor(T * 8) % 16 : him[0]) * 52, 0, 52, 60, 148 + lean + 10 * lost, deck + 12 - 60 + 14 * lost)
  if (!won) {
    const start = here > 2 ? 26 : here > 1 ? 40 : 118, sag = pull ? 0 : 5 * (1 - min(1, heave / 0.8)) + 2
    rope(g, start + lean, 182, hx, hy, 1)
    const path = k => [mix(hx, mouth[0], k), mix(hy, mouth[1], k) + sag * 4 * k * (1 - k) + (pull ? sin(T * 60 + k * 9) * 0.6 : 0)]
    for (let i = 0; i <= 90; i++) { const [a, b] = path(i / 90); g.rect(a, b - 1, 2, 4, 0x2a2038) }
    for (let i = 0; i <= 90; i++) { const [a, b] = path(i / 90); g.rect(a, b, 2, 2, floor(i / 3) % 2 ? 0xf2d59a : 0xc99a5c) }
    // The knots, and the ring round his hands that they run into.
    const near = f.knots.some(k => k.state === 'comes' && abs(t - k.at) < f.wide)
    g.circle(hx + 1, hy + 1, 9, near ? 0x8ff5c8 : 0xfff1b9, near || holding ? 1 : 0.75, near || holding ? 2 : 1)
    for (const k of f.knots) {
      if (k.state === 'done' || (k.state === 'lost' && t - k.at > 0.25)) continue
      const u = (k.at - t) / reach, tail = u + k.long / reach
      if (k.long) for (let q = max(0, u); q <= min(1, tail); q += 0.012) { const [a, b] = path(q); g.rect(a, b - 3, 2, 8, 0x2a2038); g.rect(a, b - 2, 2, 6, k.state === 'held' ? 0x8ff5c8 : 0xff9d5c) }
      if (u > 0 && u <= 1 || k.state === 'comes' && u > -0.2 && u <= 1) { const [a, b] = path(max(0, u)); g.disc(a + 1, b + 1, 6, 6, 0x2a2038); g.disc(a + 1, b + 1, 5, 5, k.state === 'lost' ? 0x8a7a86 : 0xff7552); g.disc(a, b, 2, 2, 0xffd9a0) }
    }
  }
  // How it stands: a flag between two posts, his side and yours.
  if (!f.over) { const a = 330, b = 440, m = mix(b, a, clamp(lead)); g.rect(a - 1, 30, b - a + 2, 4, 0x2a2038); g.rect(a, 31, m - a, 2, 0x6a5a70); g.rect(m, 31, b - m, 2, 0xf2d59a); g.rect(a - 2, 26, 3, 12, 0x8ff5c8); g.rect(b, 26, 3, 12, 0xff7552); g.rect(m - 1, 24, 3, 11, 0x2a2038); g.rect(m - 7, 23, 7, 6, 0x2a2038); g.rect(m - 6, 24, 6, 4, 0xe8563f) }
}
function rope(g, x0, y0, x1, y1) { const n = R(abs(x1 - x0)); for (let i = 0; i <= n; i++) { const a = x0 + i, b = mix(y0, y1, i / n) + 3 * sin(i / 11); g.rect(a, b - 1, 1, 4, 0x2a2038) } for (let i = 0; i <= n; i++) { const a = x0 + i, b = mix(y0, y1, i / n) + 3 * sin(i / 11); g.rect(a, b, 1, 2, floor(i / 3) % 2 ? 0xf2d59a : 0xc99a5c) } }
