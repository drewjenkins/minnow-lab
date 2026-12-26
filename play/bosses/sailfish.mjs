// Season 6: the Red Sail. All season it stood on the horizon, and it wasn't a ship. The proudest fish in the sea wants a race.
import { abs, clamp, cos, Fight, floor, max, min, mix, PI, round as R, sin, soft } from './kit.mjs'

export const about = {
  id: 'sailfish', name: 'The Red Sail', what: 'the proudest fish in the sea', season: 'Season 6, summer', scene: null, where: 'The open sea',
  upset: 'You’ve been fishing in the middle of his racing water, and nobody has ever asked him for a race.',
  calm: 'Give him one. Catch up with him three times, and he has finally met someone worth racing.',
  feels: 'Riding waves. Hold to sink heavy down the back of a wave, let go to fly off the top of the next one.',
  after: 'He races along beside you on the way out, and leaps when you set a record.',
  other: 'A thresher shark that throws waves at you with its tail, or an oarfish whose loops you sail through.',
  hint: 'Hold going down a wave, let go going up', rounds: 3, won: 'The Red Sail bows to you', shows: 2.6
}
const plan = [null, { pace: 166, tall: 19, wood: 0 }, { pace: 174, tall: 25, wood: 950 }, { pace: 176, tall: 31, wood: 760 }]
const boatAt = 128, water = 176, drop = 230, heavy = 900
export class Rules extends Fight {
  constructor(o) { super({ hearts: 2, ...o }); this.x = 0; this.y = 0; this.vx = 170; this.vy = 0; this.tall = plan[this.round].tall; this.begin(); this.air = 0; this.woods = []; this.tilt = 0 }
  begin() { this.gap = 190; this.gone = 0; this.nextWood = this.x + 900 }
  get plan() { return plan[this.round] }
  // The sea, up is positive. Long swells, a little uneven, so no two are quite the same.
  sea(x) { const h = this.tall; return h * sin(x / 41) + h * 0.32 * sin(x / 97 + 1) + h * 0.12 * sin(x / 23 + 2) }
  slope(x) { return (this.sea(x + 2) - this.sea(x - 2)) / 4 }
  play(dt, { held }) {
    const p = this.plan
    this.tall += clamp(p.tall - this.tall, -4 * dt, 4 * dt)
    const ground = this.sea(this.x), s = this.slope(this.x), on = this.y <= ground + 0.0005
    if (on) {
      this.y = ground
      // On the water, the slope pulls along it. Heavy, it pulls much harder, downhill and up.
      const v = Math.hypot(this.vx, this.vy) * (this.vx < 0 ? -1 : 1), g = held ? heavy : drop
      let along = v - g * s / Math.sqrt(1 + s * s) * dt
      along += (along < 118 ? 150 : 0) * dt - along * (held ? 0.32 : 0.36) * dt + (this.over ? 0 : 58 * dt)
      along = clamp(along, 90, 330); this.vx = along / Math.sqrt(1 + s * s); this.vy = this.vx * s
      if (this.air > 0.35) { const off = abs(this.fell - s); this.tell('splash', { x: boatAt, y: water - this.y, n: off < 0.35 ? 10 : 30 }); if (off < 0.32) { this.clean = this.t; this.vx *= 1.06; if (this.air > 0.5) this.tell('words', { text: 'Smooth', x: boatAt + 20, y: water - this.y - 66, color: 0x8ff5c8, life: 0.6 }) } else if (off > 0.62) { this.vx *= 0.72; this.vy = this.vx * s } }
      this.air = 0; this.x += this.vx * dt
      // Fast enough off the top, the boat leaves the water.
      const free = this.y + this.vy * dt - (held ? heavy : drop) * dt * dt * 0.5, sea = this.sea(this.x)
      if (free > sea + 0.001) { this.y = free; this.air = dt; this.fell = this.vy / this.vx } else this.y = sea
    } else {
      this.vy -= (held ? heavy : drop) * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.air += dt; this.fell = this.vy / this.vx
    }
    const want = this.y > this.sea(this.x) + 2 ? clamp(this.vy / this.vx, -0.55, 0.45) : clamp(this.slope(this.x), -0.55, 0.55); this.tilt = mix(this.tilt, want, 1 - Math.exp(-14 * dt))
    if (this.over) { this.gap = mix(this.gap, this.over === 'won' ? 128 : 520, 1 - Math.exp(-1.2 * dt)); return }
    // He keeps his own pace, and never lets the race get out of sight too soon.
    if (this.since > 1.4) { const his = p.pace * (1 - 0.085 * this.ease) * (this.gap > 250 ? 0.95 : 1) + max(0, this.since - 40) * 3; this.gap += (his - this.vx) * dt * 0.24 }
    if (this.gap > 335) { this.gone += dt; if (this.gone > 1.2) { this.gone = 0; this.gap = 210; this.since = 20; this.hurt(boatAt + 40, water); if (!this.over) this.tell('words', { text: 'He’s getting away', x: 300, y: 80, color: 0xff9a7a }) } } else this.gone = 0
    if (this.gap < 58) { this.tell('stars', { x: boatAt + 90, y: 110, n: 20 }); this.tell('words', { text: this.round < 3 ? 'Caught up' : 'Neck and neck', x: 230, y: 96, color: 0x8ff5c8, size: 14 }); this.next(3) }
    // Driftwood, from the second round on.
    if (p.wood && this.x + 520 > this.nextWood) { this.woods.push({ x: this.nextWood, hit: false }); this.nextWood += p.wood * (0.8 + 0.5 * this.rnd()) }
    for (const w of this.woods) if (!w.hit && abs(w.x - this.x) < 26 && this.y < this.sea(this.x) + 12) { w.hit = true; this.vx *= 0.62; this.hurtAt = this.t; this.tell('shake'); this.tell('thud', { x: boatAt + 20, y: water - this.y }); this.tell('words', { text: 'Bump', x: boatAt + 20, y: water - this.y - 66, color: 0xff9a7a, life: 0.6 }) }
    this.woods = this.woods.filter(w => w.x > this.x - 300)
  }
}
export function player(fight, sharp, rnd, lapse = 0) {
  let late = 0, was = false, held = false, turned = 0
  return () => {
    const f = fight, ahead = f.x + f.vx * 0.05, down = f.slope(ahead) < -0.06, air = f.y > f.sea(f.x) + 3, land = air ? f.slope(f.x + f.vx * 0.2) < -0.05 : down
    if (land !== was) { was = land; turned = f.t; late = abs((rnd() + rnd() + rnd() - 1.5) * 1.4 * sharp * 1.6) + sharp * 0.8 + (rnd() < lapse ? 0.35 : 0) }
    if (f.t - turned > late) held = was
    return { held, x: 0, y: 0 }
  }
}
const deepest = [0x3f9fd0, 0x2f8ac4, 0x2374b0, 0x1c619c, 0x174f86]
export function draw(g, f, T) {
  const { t } = f, won = f.over === 'won', out = f.over ? t - f.endedAt : 0, far = f.x
  // A clear sky, clouds that go by slowly, and small swells far off.
  for (let y = 0; y < 150; y++) { const k = y / 150, c = [mix(0x5f, 0xd8, k), mix(0xb4, 0xee, k), mix(0xe6, 0xf0, k)].map(v => floor(v / 5) * 5); g.rect(0, y, 480, 1, (c[0] << 16) | (c[1] << 8) | c[2]) }
  g.disc(392, 44, 19, 19, 0xfff3b8); g.disc(392, 44, 15, 15, 0xfffbe2)
  for (let i = 0; i < 6; i++) { const x = ((i * 131 - far * (0.03 + 0.012 * (i % 3))) % 620 + 620) % 620 - 70, y = 26 + (i * 37) % 62; cloud(g, x, y, 1 + (i % 3)) }
  for (const [n, back] of [[0, 0.16], [1, 0.34]]) { const base = 132 + n * 11, c = [0x8ccfe4, 0x62b4d8][n]; for (let x = 0; x < 480; x += 2) { const wx = x + far * back, h = (3 + 3 * n) * sin(wx / (31 + 12 * n) + n) + 2 * sin(wx / 13); g.rect(x, base - h, 2, 255 - base, c); if (h > 2 + 2 * n) g.rect(x, base - h, 2, 1, 0xe2f7fb) } }
  const at = x => f.x + x - boatAt, top = x => water - f.sea(at(x))
  // Him, ahead: over and under the swells, with his sail up.
  const hx = boatAt + f.gap, his = f.x + f.gap, wave = sin(T * 2.1), leap = max(0, sin(T * 1.5)) ** 2 * 30, up = f.sea(his) + leap - 6, slopes = clamp(-(f.slope(his) + cos(T * 1.5) * (leap > 1 ? 0.45 : 0)), -0.6, 0.6), pose = clamp(R((slopes + 0.6) / 0.2), 0, 6), hy = water - up - 96 + 6
  const hurt = t - f.hurtAt, by = water - f.y
  const fish = () => { if (hx < 620) g.crop('sailfish', (won ? 7 + pose : pose) * 240, 0, 240, 170, hx - 120, hy) }
  fish()
  // The near sea covers whatever is under it.
  for (let x = 0; x < 480; x++) { const y = R(top(x)); g.rect(x, y, 1, 255 - y, deepest[0], 0.9); deepest.forEach((c, i) => { const z = y + [0, 9, 24, 44, 68][i] + R(2 * sin((at(x) + i * 40) / 17)); if (i) g.rect(x, z, 1, 255 - z, c) }); g.rect(x, y, 1, 2, 0xeafff8); if ((floor(at(x)) * 7) % 29 < 9) g.rect(x, y + 3, 1, 1, 0xbfeef2) }
  for (let i = 0; i < 26; i++) { const wx = i * 83, x = ((wx - f.x) % 560 + 560) % 560 - 40, y = top(x) + 14 + (i * 29) % 66; g.rect(x, y, 8 + (i * 5) % 12, 1, 0x8fd6ea, 0.6) }
  for (const w of f.woods) { const x = boatAt + w.x - f.x; if (x > -40 && x < 520) g.crop('logs', 0, 0, 80, 80, x - 40, top(x) - 42 + (w.hit ? 8 : 0)) }
  // Spray where he cuts the water.
  if (hx < 500) for (let i = 0; i < 12; i++) { const k = (T * 2.4 + i * 0.31) % 1; g.rect(hx - 30 - 46 * k, top(max(0, min(479, hx - 30 - 46 * k))) - 14 * k * (1 - k) * 4 * ((i % 4) / 3), i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0xffffff, 1 - k) }
  const rock = hurt < 0.6 ? R(3 * sin(hurt * 26) * (1 - hurt / 0.6)) : 0
  g.boat(boatAt, by + rock + 3, T, won ? 'cheer' : hurt < 0.35 && t > 1 ? 'tug' : f.air > 0.12 ? 'lean' : f.was ? 'haul' : 'brace', { tilt: -f.tilt, rod: false })
  if (f.y < f.sea(f.x) + 2) for (let i = 0; i < (f.was ? 14 : 7); i++) { const k = (T * 2.8 + i * 0.29) % 1, x = boatAt - 44 - 40 * k; g.rect(x, top(max(0, x)) - 16 * k * (1 - k) * 4 * ((i % 5) / 4), i % 3 ? 1 : 2, 1, 0xffffff, 1 - k) }
  // How far ahead he is.
  if (!f.over) { const a = 150, b = 330, m = mix(a, b, clamp((f.gap - 58) / 277)); g.rect(a, 25, b - a, 3, 0x2a2038); g.rect(a + 1, 26, m - a - 1, 1, 0xfff1b9); g.rect(a - 3, 22, 7, 7, 0x2a2038); g.rect(a - 2, 23, 5, 5, 0xffd45c); g.rect(m - 3, 19, 8, 10, 0x2a2038); for (let i = 0; i < 6; i++) g.rect(m - 1, 20 + i, 1 + i * 0.8, 1, 0xf0525a); if (f.gap > 280 && floor(T * 6) % 2) g.rect(b, 23, 4, 7, 0xff7552) }
  if (hx > 470) { g.rect(462, 96, 10, 14, 0x2a2038); g.rect(463, 97, 8, 12, 0xf0525a) }
}
function cloud(g, x, y, n) { for (let i = 0; i < 3 + n; i++) { const a = x + i * 12, r = 5 + ((i * 7 + n * 3) % 6); g.disc(a, y, 10, r, 0xffffff, 0.95) } g.rect(x - 8, y + 2, 28 + n * 12, 5, 0xe6f3f8) }
