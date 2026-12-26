// Season 5: Old Blue, the crawfish the size of a boat. Your pots keep landing on his doorstep. He swims backwards when he's startled, and that's how you get him home.
import { abs, clamp, Fight, floor, max, min, mix, PI, round as R, sign, sin, soft } from './kit.mjs'

export const about = {
  id: 'crawfish', name: 'Old Blue', what: 'a crawfish as big as your boat', season: 'Season 5, spring', scene: 'swamp', where: 'The swamp',
  upset: 'He’s outgrown every house in the swamp, and your pots keep landing on his doorstep.',
  calm: 'He shoots backwards when something lands in front of him. Drop a big pot behind him first, then startle him into it.',
  feels: 'A trap to set up. Point to sail and click to drop a pot. Think about where he’ll end up, and dodge what he throws.',
  after: 'He keeps the last pot as his house and waves a claw when you sail past. The way to the sea is open.',
  other: 'An alligator turtle that fishes with a worm on its tongue. You pull the worm and let go before it snaps shut.',
  hint: f => (f.pots.some(p => p.rests && f.behind(p)) ? 'Now drop one in front of his claws' : 'Drop a pot behind him, where the arrow points'), rounds: 3, words: 104, won: 'Old Blue has a home', shows: 2.4
}
export const floorAt = 228, surface = 74, sink = 1.0
const plan = [null, { takes: 2, walk: 15, flip: 78, throws: 4.4, stay: 15 }, { takes: 2, walk: 24, flip: 96, throws: 3.2, stay: 11 }, { takes: 3, walk: 34, flip: 112, throws: 2.3, stay: 8 }]
const tail = 86 // from his middle to the end of his tail
export class Rules extends Fight {
  constructor(o) { super({ hearts: 4, ...o }); this.x = 240; this.v = 0; this.pots = []; this.mud = []; this.him = { x: 330, face: -1, up: 0 }; this.begin() }
  begin() { this.took = 0; this.pots = []; this.mud = []; this.go('walk'); this.threw = this.t + 1.5; this.him.face = this.him.x > 240 ? -1 : 1 }
  get plan() { return plan[this.round] }
  get grab() { return 27 + 4 * this.ease } // how near the pot his tail has to come down
  go(mood) { this.mood = mood; this.at = this.t }
  // Where the end of his tail would come down if he were startled now.
  get spot() { const { x, face } = this.him, to = clamp(x - face * this.plan.flip, 96, 384); return to - face * (tail - 14) }
  behind(p) { return (p.x - this.him.x) * this.him.face < -40 }
  play(dt, { held, x }) {
    const age = this.t - this.at, { him } = this, p = this.plan, slow = 1 - 0.08 * this.ease
    const want = this.over ? 0 : clamp((x - this.x) * 5, -170, 170); this.v += clamp(want - this.v, -800 * dt, 800 * dt); this.x = clamp(this.x + this.v * dt, 40, 440)
    if (this.over) return
    if (held && !this.was && this.since > 0.6 && !this.pots.some(q => !q.rests)) {
      if (this.pots.length > 1) this.pots.shift()
      this.pots.push({ x: this.x, at: this.t, rests: false }); this.tell('splash', { x: this.x, y: surface, n: 8 })
    }
    for (const q of this.pots) if (!q.rests && this.t - q.at >= sink) this.land(q)
    if (this.mood === 'walk') {
      him.x += him.face * p.walk * slow * dt
      if (him.face < 0 ? him.x < 118 : him.x > 362) this.go('turn')
      else if (this.t - this.threw > p.throws * (1 + 0.15 * this.ease)) this.go('aim')
    }
    if (this.mood === 'turn' && age > 0.5) { him.face *= -1; this.go('walk') }
    if (this.mood === 'aim') { if (age < 0.35) this.target = this.x; if (age > 0.85) { this.toss(this.target); this.threw = this.t; this.go('walk') } }
    if (this.mood === 'flip') { // backwards, in an arc
      const k = min(1, age / 0.62); him.x = mix(this.from, this.to, k); him.up = 46 * sin(PI * k)
      if (k >= 1) { him.up = 0; this.down() }
    }
    if (this.mood === 'dazed' && age > 0.9) this.go('walk')
    if (this.mood === 'caught' && age > 1.5) { this.pots = []; if (++this.took >= p.takes) this.next(3); else { this.go('walk'); this.threw = this.t } }
    // Pots left lying about get carried off.
    for (const q of this.pots) if (q.rests && this.t - q.rests > p.stay * (1 + 0.1 * this.ease) && !['flip', 'caught'].includes(this.mood)) { q.gone = true; this.tell('stars', { x: q.x, y: floorAt - 16, n: 5, color: 0x9a7a58 }) }
    this.pots = this.pots.filter(q => !q.gone)
    for (const m of this.mud) { const k = (this.t - m.at) / 0.95; m.x = mix(m.from, m.to, k); m.y = mix(floorAt - 96, surface - 6, k); if (k >= 1) { m.gone = true; if (abs(this.x - m.to) < 44) this.hurt(this.x, surface - 6); else this.tell('splash', { x: m.to, y: surface, n: 14 }) } }
    this.mud = this.mud.filter(m => !m.gone)
  }
  toss(to) { this.mud.push({ from: this.him.x + this.him.face * 50, to, at: this.t }); if (this.round === 3) this.mud.push({ from: this.him.x + this.him.face * 50, to: clamp(to + (to < 240 ? 105 : -105), 40, 440), at: this.t + 0.25 }) }
  land(q) {
    const { him } = this, ahead = (q.x - him.x) * him.face
    q.rests = this.t; this.tell('thud', { x: q.x, y: floorAt - 2 })
    if (!['walk', 'aim', 'turn'].includes(this.mood)) return
    if (abs(q.x - him.x) < 44) { q.gone = true; this.tell('words', { text: 'Bonk', x: q.x, y: 128, color: 0xffd0a0 }); this.go('aim'); return }
    if (ahead > 0 && ahead < 150) { this.from = him.x; this.to = clamp(him.x - him.face * this.plan.flip, 96, 384); this.tell('stars', { x: him.x + him.face * 60, y: 170, n: 8 }); this.go('flip') }
  }
  down() {
    const { him } = this, at = him.x - him.face * (tail - 14), pot = this.pots.find(q => q.rests && abs(q.x - at) < this.grab)
    if (pot) { this.home = pot; pot.gone = true; this.pots = this.pots.filter(q => !q.gone); this.tell('stars', { x: pot.x, y: floorAt - 20, n: 20 }); this.tell('words', { text: this.round < 3 || this.took < 2 ? 'In he goes' : 'It fits', x: pot.x, y: 150, color: 0x8ff5c8 }); this.go('caught') } else { this.tell('thud', { x: at, y: floorAt }); this.tell('words', { text: 'Missed the pot', x: him.x, y: 128, color: 0xffd0a0 }); this.go('dazed') }
  }
}
export function player(fight, sharp, rnd, lapse = 0) {
  let of = null, off = 0, wait = 0
  return () => {
    const f = fight, out = { held: false, x: f.x, y: 100 }, threat = f.mud.find(m => abs(m.to - f.x) < 58 && f.t - m.at > sharp * 3)
    if (threat) return { ...out, x: threat.to + (f.x >= threat.to ? 80 : -80) * (threat.to > 360 ? -1 : threat.to < 120 ? 1 : 1) }
    if (f.mood !== 'walk' || f.pots.some(p => !p.rests) || f.t < wait) return out
    const { him } = f, set = f.pots.find(p => p.rests && f.behind(p))
    if (of !== (set ?? f.round)) { of = set ?? f.round; off = (rnd() + rnd() + rnd() - 1.5) * 1.4 * sharp * 190 }
    if (!set) { const lead = him.face * f.plan.walk * 3.2, to = f.spot + lead + off; if (to < 44 || to > 436) return { ...out, x: 240 }; if (abs(f.x - to) < 5) { wait = f.t + 0.3 + sharp * 3; return { ...out, x: to, held: true } } return { ...out, x: to } }
    const to = clamp(him.x + him.face * 92, 44, 436), when = him.face * f.plan.walk * (sink + 0.05), miss = f.spot + when - set.x + off * 0.5
    if (abs(f.x - to) < 14 && abs(miss) < 9) { wait = f.t + 1; return { ...out, x: to, held: true } }
    // It has walked too far: start over.
    if (miss * him.face > 24 && abs(f.x - to) < 14) { of = null; const again = f.spot + him.face * f.plan.walk * 3.2; if (again > 44 && again < 436) { wait = f.t + 0.4; return { ...out, x: again, held: abs(f.x - again) < 14 } } return { ...out, x: again } }
    return { ...out, x: to }
  }
}
export function draw(g, f, T) {
  const { t, him } = f, age = t - f.at, won = f.over === 'won', out = f.over ? t - f.endedAt : 0, bob = R(sin(T * 1.6))
  for (const p of f.pots) if (p.rests) pot(g, p, t, f)
  // Where he'd come down, for as long as it matters.
  if (!f.over && f.mood === 'walk') {
    const x = f.spot, set = f.pots.some(p => p.rests && abs(p.x - x) < f.grab), c = set ? 0x8ff5c8 : 0xfff1b9, y = floorAt - 50 + R(3 * sin(T * 6))
    if (x > 30 && x < 450) { g.rect(x - 2, y, 5, 9, 0x2a2038); g.rect(x - 1, y, 3, 9, c); for (let i = 0; i < 6; i++) { g.rect(x - 6 + i, y + 8 + i, 13 - 2 * i, 1, i < 5 ? 0x2a2038 : c); g.rect(x - 5 + i, y + 8 + i, max(1, 11 - 2 * i), 1, c) } for (let i = -20; i <= 20; i += 5) g.rect(x + i, floorAt + 2, 3, 1, c, 0.9) }
  }
  let pose = floor(T * 7) % 4
  if (f.mood === 'turn' || f.mood === 'dazed') pose = 0
  if (f.mood === 'aim') pose = age < 0.7 ? 4 + (floor(age * 9) % 4) : 8
  if (f.mood === 'flip') pose = age < 0.12 ? 12 : [9, 10, 11, 10][floor(age * 14) % 4]
  if (f.mood === 'caught') pose = 12
  if (won || f.mood === 'caught' && f.round === 3 && f.took === 2) pose = 13 + (floor(T * 2.5) % 2)
  const shakes = f.mood === 'caught' && !won ? R(2 * sin(T * 50)) : 0, x = R(him.x - 107 + shakes), y = floorAt - 130 - R(him.up), flip = him.face > 0
  g.disc(him.x, floorAt + 3, 78 - him.up * 0.6, 4, 0x0c2430, 0.45)
  g.crop('crawfish', pose * 214, 0, 214, 144, x, y, { flip })
  if (f.mood === 'caught' && !won && (f.round < 3 || f.took < 2)) { const px = him.x - him.face * (tail - 14) + shakes; g.crop('pots', 0, 0, 64, 48, px - 32, floorAt - 46) }
  if (f.mood === 'dazed') for (let i = 0; i < 3; i++) g.rect(him.x + him.face * 58 + 13 * Math.cos(T * 6 + i * 2.1), floorAt - 74 + 4 * sin(T * 6 + i * 2.1), 2, 2, 0xfff1b9)
  for (const p of f.pots) if (!p.rests) { const k = (t - p.at) / sink; g.line(p.x, surface, p.x, mix(surface, floorAt - 46, k), 0xfff4b9, 1, 0.8); g.crop('pots', 0, 0, 64, 48, p.x - 32, mix(surface - 10, floorAt - 46, k * (0.75 + 0.25 * k))) }
  for (const m of f.mud) if (t >= m.at) { g.disc(m.x, m.y, 8, 8, 0x2a2038); g.disc(m.x, m.y, 7, 7, 0x6b4a34); g.disc(m.x - 2, m.y - 2, 3, 3, 0xa37a52); if (floor(T * 10) % 2) g.rect(m.to - 30, surface - 1, 60, 2, 0xff7552) }
  if (f.mood === 'aim' && age > 0.3) { if (floor(T * 10) % 2) g.rect(f.target - 30, surface - 1, 60, 2, 0xff7552) }
  const hurt = t - f.hurtAt, rock = hurt < 0.8 ? R(4 * sin(hurt * 22) * (1 - hurt / 0.8)) : 0, sunk = f.over === 'lost' ? min(6, out * 6) : 0
  g.boat(f.x, 66 + bob + rock + sunk, T, won ? 'cheer' : hurt < 0.35 ? 'tug' : f.pots.some(p => !p.rests && t - p.at < 0.3) ? 'lean' : 'still', { wake: f.v > 8 ? 1 : f.v < -8 ? -1 : 0 })
  // How often he has to be caught in this round.
  if (!f.over) for (let i = 0; i < f.plan.takes; i++) { const x = 440 - i * 26, on = i < f.took; g.disc(x, 16, 9, 7, 0x2a2038); g.disc(x, 16, 8, 6, on ? 0x5aa0ee : 0x8a6238); g.disc(x - 3, 17, 3, 3, 0x2a2038) }
  if (!f.over) { for (let i = 0; i < 40; i++) if ((i + floor(T * 5)) % 4 < 2) g.rect(f.x, surface + 4 + i * 4, 1, 2, 0xfff4b9, 0.55); g.rect(f.x - 14, floorAt + 2, 29, 1, 0xfff4b9, 0.8) }
}
function pot(g, p, t, f) { const left = f.plan.stay * (1 + 0.1 * f.ease) - (t - p.rests); if (left < 2 && floor(t * 8) % 2) return; g.disc(p.x, floorAt + 2, 28, 3, 0x0c2430, 0.4); g.crop('pots', 0, 0, 64, 48, p.x - 32, floorAt - 46) }
