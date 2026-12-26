// Season 3: the Shoal, a thousand small fish that swim as one. Their leader is golden, and they only listen to it.
import { abs, clamp, cos, Fight, floor, hypot, max, min, mix, PI, round as R, sign, sin, soft } from './kit.mjs'

export const about = {
  id: 'shoal', name: 'The Shoal', what: 'a thousand small fish that swim as one', season: 'Season 3, autumn', scene: 'autumn', where: 'Minnow Lake',
  upset: 'You’ve been catching their friends all year. Together they’re as big as a boat, and now they’ve noticed.',
  calm: 'They only follow their golden leader. Keep your eye on it while they shuffle, and drop your hook in the right ball.',
  feels: 'A shell game. Point to sail over a ball and click to drop the hook. When they leap as one, get out from under them.',
  after: 'They move into the aquarium and swim the shape of whatever you caught last.',
  other: 'A carp that copies every move you make, so you have to lead it into its own reflection.',
  hint: f => (f.stage === 'leap' ? 'Get out from under it' : f.stage === 'choose' ? 'Sail over the right ball and click' : 'Watch the golden one'), rounds: 3, words: 134, won: 'The Shoal follows you now', shows: 2.6
}
const plan = [null, { balls: 3, swaps: 4, each: 0.78 }, { balls: 4, swaps: 7, each: 0.56 }, { balls: 5, swaps: 10, each: 0.44 }]
const many = 230, deep = 186, surface = 112
// Whether a spot is inside the big fish: u runs from its nose to its tail and v from its back to its belly, both about -1 to 1.
const inside = (u, v) => (u < 0.62 ? abs(v) < 0.42 * Math.sqrt(max(0, 1 - ((u + 0.18) / 0.82) ** 2)) + 0.03 : abs(v) < (u - 0.55) * 1.05) || (u > 0.1 && u < 0.42 && v < 0 && v > -0.62 + (u - 0.1) * 0.7)
export class Rules extends Fight {
  constructor(o) {
    super({ hearts: 3, ...o }); this.x = 240; this.v = 0; this.big = { x: -140, y: 190, a: 0, side: 1 }
    this.fish = Array.from({ length: many }, (_, i) => { let u, v; do { u = this.rnd() * 2 - 1; v = this.rnd() * 2 - 1 } while (!inside(u, v)); return { i, u, v, x: 520 + this.rnd() * 60, y: 150 + this.rnd() * 80, vx: 0, vy: 0, a: this.rnd() * 2 * PI, r: Math.sqrt(this.rnd()), gold: false } })
    this.lead = this.fish[0]; this.lead.u = -0.8; this.lead.v = 0; this.begin()
  }
  begin() { this.deal() }
  deal() {
    const { balls, swaps, each } = plan[this.round], gap = 400 / balls
    this.balls = Array.from({ length: balls }, (_, k) => ({ x: 40 + gap * (k + 0.5), y: deep + 14 * sin(k * 2.3), k })); this.has = floor(this.rnd() * balls); this.r = [0, 27, 24, 21][this.round]
    this.fish.forEach((f, i) => { f.ball = i % balls }); this.lead.ball = this.has
    this.swaps = swaps; this.each = each * (1 + 0.1 * this.ease); this.go('show')
  }
  go(stage) { this.stage = stage; this.at = this.t }
  play(dt, { held, x }) {
    const age = this.t - this.at, { stage } = this
    // The boat glides to where you point.
    if (!this.over && stage !== 'drop') { const want = clamp((x - this.x) * 5, -190, 190); this.v += clamp(want - this.v, -900 * dt, 900 * dt); this.x = clamp(this.x + this.v * dt, 50, 430) } else this.v *= 0.9
    if (this.over) this.home(dt)
    else if (stage === 'show' && age > 2.5) this.go('hush')
    else if (stage === 'hush' && age > 0.5) this.swap()
    else if (stage === 'swap' && age > this.each) { for (const b of this.pair) { b.x = b.to; b.from = undefined } this.swaps--; this.swaps > 0 ? this.swap() : this.go('choose') }
    else if (stage === 'choose' && held && !this.was && age > 0.15) { this.hook = { x: this.x + 24, y: surface }; this.go('drop') }
    else if (stage === 'drop') this.fall(dt)
    else if (stage === 'found' && age > 1.3) this.round < 3 ? (this.leaps = this.round, this.gather()) : this.end('won')
    else if (stage === 'wrong' && age > 0.7) { this.leaps = 1; this.missed = true; this.gather() }
    else if (stage === 'gather' && age > 1.25) this.go('leap')
    else if (stage === 'leap') this.leaping(age)
    if (stage === 'swap') for (const b of this.pair) if (b.from !== undefined) { const k = soft(age / this.each); b.x = mix(b.from, b.to, k); b.y = b.low + b.arc * sin(PI * k) }
    this.swim(dt)
  }
  swap() {
    const n = this.balls.length, a = floor(this.rnd() * n), b = (a + 1 + floor(this.rnd() * min(n - 1, 2))) % n, tall = this.round > 1 ? 30 : 24
    this.pair = [this.balls[a], this.balls[b]]; this.pair.forEach((p, i) => Object.assign(p, { from: p.x, to: this.pair[1 - i].x, low: deep + 14 * sin(p.k * 2.3), arc: i ? tall : -tall }))
    this.go('swap')
  }
  fall(dt) {
    const h = this.hook; h.y += 190 * dt
    const ball = this.balls.find(b => hypot(b.x - h.x, b.y - h.y) < this.r)
    if (ball) {
      if (ball === this.balls[this.has]) { this.tell('stars', { x: ball.x, y: ball.y, n: 22, color: 0xffd45c }); this.tell('words', { text: 'There you are', x: ball.x, y: ball.y - 34, color: 0xffd45c }); this.go('found') } else this.wrong(ball.x, ball.y)
    } else if (h.y > 236) this.wrong(h.x, 226)
  }
  wrong(x, y) { this.tell('words', { text: 'Not that one', x, y: y - 34, color: 0xff9a7a }); this.go('wrong') }
  // All of them become one great fish, swim under you and leap.
  gather() { const side = this.x > 240 ? -1 : 1; this.big = { x: 240 - side * 150, y: 196, a: 0, side }; this.target = null; this.go('gather') }
  leaping(age) {
    const aim = 0.8 - 0.05 * this.round + 0.05 * this.ease, up = 1.25, b = this.big
    if (this.target === null && age < 0.05) this.target = clamp(this.x, 70, 410)
    if (age < aim) { b.x = mix(b.x, this.target - b.side * 74, 0.05); b.y = mix(b.y, 205, 0.05); b.a = mix(b.a, -0.9, 0.04); this.bubbles = this.target; return }
    const k = (age - aim) / up; b.x = this.target + b.side * mix(-74, 96, k); b.y = 205 - 640 * k * (1 - k); b.a = mix(-1.05, 1.05, k)
    if (this.shown !== this.at && k > 0.17) { this.shown = this.at; this.tell('splash', { x: b.x, y: surface, n: 34 }); this.tell('shake'); if (abs(this.x - this.target) < 52 - 2 * this.ease) this.hurt(this.x, surface - 8); if (this.over) return }
    if (k > 0.83 && !this.sunk) { this.sunk = true; this.tell('splash', { x: b.x, y: surface, n: 26 }) }
    if (k >= 1) { this.sunk = false; if (--this.leaps > 0) { b.side = this.x > b.x ? 1 : -1; this.target = null; return this.go('gather') } if (this.missed) { this.missed = false; this.deal() } else this.next(3) }
  }
  home(dt) { if (this.over === 'won') { const k = this.t - this.endedAt; this.big = { x: 240 + 110 * cos(k * 0.9), y: 184 + 22 * sin(k * 1.8), a: 0, side: sin(k * 0.9) > 0 ? -1 : 1 } } }
  swim(dt) {
    const whole = ['gather', 'leap'].includes(this.stage) || this.over === 'won', b = this.big, c = cos(b.a) , s = sin(b.a)
    for (const f of this.fish) {
      let x, y, quick
      if (whole) { const u = f.u * 74 * -1, v = f.v * 58 + 3 * sin(this.t * 9 - f.u * 3) * (f.u + 1); x = b.x + b.side * (u * c - v * s * 1); y = b.y + u * s + v * c; quick = this.stage === 'leap' ? 26 : 9 } else {
        const ball = this.balls[f.ball], a = f.a + this.t * (1.6 + 0.8 * (f.i % 3)) * (f.i % 2 ? 1 : -1), out = f === this.lead && this.stage === 'show' ? this.t - this.at < 1.7 ? 1.7 : 0.6 : f.r
        x = ball.x + cos(a) * out * this.r; y = ball.y + sin(a) * out * this.r * 0.86; quick = 11
      }
      const k = 1 - Math.exp(-quick * dt), nx = mix(f.x, x, k), ny = mix(f.y, y, k); f.vx = nx - f.x; f.x = nx; f.y = ny
      if (abs(f.vx) > 0.02) f.left = f.vx < 0
    }
  }
}
export function player(fight, sharp, rnd, lapse = 0) {
  let of = null, sure = null, seen = 0
  return dt => {
    const f = fight
    if (f.stage === 'choose' || f.stage === 'drop') {
      if (of !== f.at && f.stage === 'choose') { of = f.at; const lost = rnd() < 1 - (1 - (sharp * 0.42 * (1 + f.round * 0.35) / f.each) - lapse * 0.12) ** plan[f.round].swaps; sure = lost ? floor(rnd() * f.balls.length) : f.has; seen = f.t + 0.35 + sharp * 4 }
      const x = f.balls[sure]?.x ?? 240
      return { held: f.stage === 'choose' && f.t > seen && abs(f.x + 24 - x) < 5, x: x - 24, y: 180 }
    }
    if (f.stage === 'leap' && f.t - f.at > 0.18 + sharp * 2.4 && f.target) { const to = f.target < 240 ? f.target + 110 : f.target - 110; return { held: false, x: to, y: 100 } }
    return { held: false, x: f.stage === 'leap' ? f.x : 240, y: 100 }
  }
}
export function draw(g, f, T) {
  const { t, stage } = f, bob = R(sin(T * 1.6)), age = t - f.at, won = f.over === 'won', golden = stage === 'found' || won
  const b = f.big, leaping = stage === 'leap' && !f.over
  // Bubbles say where they will come up.
  if (leaping && f.target && age < 0.95) for (let i = 0; i < 22; i++) { const k = (T * 1.9 + i * 0.37) % 1; g.circle(f.target + 40 * sin(i * 12.9), 200 - k * 84, 1 + (i % 3), 0xdffcff, 0.9 * (1 - k)) }
  if (leaping && f.target && age < 0.95 && floor(T * 9) % 2) { g.rect(f.target - 50, surface - 1, 100, 2, 0xfff1b9, 0.9) }
  const fishes = above => { for (const q of f.fish) { if ((q.y < surface) !== above) continue; one(g, q, T, q === f.lead && (stage === 'show' || golden || (f.stage === 'wrong')), golden && (won || q.ball === f.has)) } }
  fishes(false)
  if (stage === 'show' && age > 0.3) { const q = f.lead; g.ring(q.x, q.y, 11, 0xffd45c, 0.4 + 0.15 * sin(T * 8)) }
  // The line and the hook.
  const hurt = t - f.hurtAt, rock = hurt < 0.9 ? R(4 * sin(hurt * 20) * (1 - hurt / 0.9)) : 0, sunk = f.over === 'lost' ? min(6, (t - f.endedAt) * 6) : 0
  const going = f.v > 8 ? 1 : f.v < -8 ? -1 : 0, y = 102 + bob + rock + sunk
  const tip = g.boat(f.x - 20, y, T, stage === 'drop' ? 'throw' : won ? 'cheer' : hurt < 0.4 ? 'tug' : 'still', { wake: going })
  if (stage === 'drop' || stage === 'found') { const h = f.hook; g.line(tip[0], tip[1], h.x, h.y, 0xfff4b9); g.rect(h.x - 1, h.y, 2, 5, 0xdfe9f2); g.rect(h.x - 4, h.y + 3, 3, 2, 0xdfe9f2) } else if (stage === 'choose') { for (let i = 0; i < 26; i++) if ((i + floor(T * 6)) % 2) g.rect(f.x + 24, surface + 4 + i * 4, 1, 2, 0xfff4b9, 0.8); g.line(tip[0], tip[1], f.x + 24, surface, 0xfff4b9, 1, 0.8) }
  fishes(true)
  if (leaping && b.y < surface + 24) g.foam(b.x, surface - 1, 46, T)
}
// One of the thousand: seven pixels of silver, with a dark back.
function one(g, q, T, leader, gold) {
  const l = q.left ? -1 : 1, x = R(q.x), y = R(q.y), w = (floor(T * 9 + q.i) % 2) * 1, [back, side, belly] = leader ? [0xb8741c, 0xffc93d, 0xfff3b0] : gold ? [0xb07a34, 0xf2c860, 0xfff0c0] : q.i % 4 ? [0x2f4f78, 0x9cc4d8, 0xe9f6f6] : [0x28406a, 0x7ea8c8, 0xd6ecf2], big = leader ? 1 : 0
  g.rect(x - 3 - big, y - 1 - big, 7 + 2 * big, 1 + big, back); g.rect(x - 4 - big, y, 9 + 2 * big, 1 + big, side); g.rect(x - 2, y + 1 + big, 5, 1, belly)
  g.rect(x - l * (5 + big), y - 1 + w - big, 1, 2 + big, back); g.rect(x - l * (6 + big), y - 2 + w * 2 - big, 1, 1, back); g.rect(x - l * (6 + big), y + 1 + big, 1, 1, back); g.rect(x + l * (3 + big), y - big, 1, 1, 0x1c1830)
}
