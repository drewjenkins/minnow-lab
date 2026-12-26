// Season 1: Timber the beaver. The spring flood took his dam. He throws logs, and every one that comes back is one for his lodge.
import { abs, clamp, Fight, floor, max, min, mix, PI, pick, round as R, sin, soft } from './kit.mjs'

export const about = {
  id: 'beaver', name: 'Timber', what: 'a giant beaver', season: 'Season 1, spring', scene: 'spring', where: 'Minnow Lake',
  upset: 'The spring flood washed his dam away, and your boat keeps bumping through what’s left of it.',
  calm: 'He throws logs at you. Knock them back, and he catches them and stacks them. When the lodge is whole, he’s happy.',
  feels: 'A game of catch. Hold to draw the rod back and let go when the log is at the ring.',
  after: 'He moves in by the dock and mends it when nobody is looking.',
  other: 'An old pike covered in everyone’s lost lures. You unhook them one at a time while he thrashes.',
  hint: 'Hold to draw back, let go when the log is at the ring', rounds: 3, sign: 376
}
export const ring = { x: 176, y: 158 } // where a log can be hit
const hand = { x: 326, y: 98 }, stack = { x: 262, y: 197 }
// What he throws in each round. fly is seconds in the air, high how far it rises, and back how often he bats it back before he catches it.
const plan = {
  1: [{ fly: 1.75, high: 62 }, { fly: 1.6, high: 70 }, { fly: 1.45, high: 50 }],
  2: [{ fly: 1.35, high: 60, back: 1 }, { fly: 1.6, high: 92, back: 1 }, { fly: 1.05, high: 26, back: 1 }],
  3: [{ fly: 1.2, high: 50, back: 1, fake: 1 }, { fly: 1.15, high: 34, twin: 1 }, { fly: 1.05, high: 44, back: 2, fake: 1 }]
}
const window = [0, 0.2, 0.17, 0.145]
export class Rules extends Fight {
  constructor(o) { super({ hearts: 5, ...o }); this.logs = []; this.lodge = (this.round - 1) * 3; this.swing = -9; this.hits = 0; this.pose = 'cross'; this.begin() }
  begin() { this.queue = plan[this.round].map(p => ({ ...p })); this.wait = this.round === 1 ? 1.4 : 1.8; this.stage = 'rest'; this.at = this.t }
  get wide() { return window[this.round] + 0.03 * this.ease }
  go(stage) { this.stage = stage; this.at = this.t }
  throwIt(p, late = 0) { this.logs.push({ from: hand, to: ring, fly: p.fly * (1 + 0.06 * this.ease), high: p.high, left: p.back ?? 0, at: this.t + late, way: 'in', turn: this.rnd() < 0.5 ? 1 : -1, plan: p }) }
  play(dt, { held }) {
    const age = this.t - this.at
    if (this.over) return
    if (held && !this.was) this.drawn = this.t
    if (!held && this.was) this.swat()
    if (this.stage === 'rest' && age > this.wait && !this.logs.length) {
      if (!this.queue.length) return this.next(3)
      this.go('wind')
    } else if (this.stage === 'wind') {
      const p = this.queue[0], long = p.fake ? 1.35 : 0.75
      if (age > long) { this.queue.shift(); this.throwIt(p); if (p.twin) this.throwIt({ ...p, high: p.high + 46, fly: p.fly + 0.12 }, 0.5); this.go('thrown') }
    } else if (this.stage === 'thrown' && !this.logs.length) { this.wait = 0.5; this.go('rest') }
    for (const l of this.logs) this.fly(l)
    this.logs = this.logs.filter(l => !l.gone)
  }
  // How far along its way a log is. It passes the ring at 1 and reaches the boat a little later.
  along(l) { return (this.t - l.at) / l.fly }
  place(l, k = this.along(l)) {
    const x = mix(l.from.x, l.to.x, k), y = mix(l.from.y, l.to.y, k) - 4 * l.high * k * (1 - k)
    return { x, y }
  }
  fly(l) {
    const k = this.along(l)
    if (l.way === 'in' && (this.t - l.at - l.fly) > max(0.2, this.wide + 0.02)) {
      l.gone = true; this.hurt(136, 186); this.say('Ouch', 130, 128, 0xff9a7a)
      if (!this.over) this.queue.unshift({ ...l.plan, twin: 0, fake: 0 }) // he still needs that one
    }
    if (l.way === 'back' && k >= 1) {
      if (l.left > 0) { // he turns round and slaps it back with his tail
        this.tell('stars', { x: hand.x - 6, y: hand.y, n: 6 }); this.go('slap'); this.stage = 'thrown'; this.slapped = this.t
        Object.assign(l, { way: 'in', from: { x: hand.x - 6, y: hand.y + 6 }, to: ring, at: this.t, fly: max(0.85, l.plan.fly * 0.86), high: l.plan.high * 0.75, left: l.left - 1, turn: -l.turn })
      } else { l.gone = true; this.caught = this.t; this.lodge++; this.tell('thud', { x: stack.x, y: stack.y - 6 * floor(this.lodge / 3) }); if ([3, 6, 10].includes(this.lodge)) this.tell('stars', { x: stack.x, y: stack.y - 30, n: 14 }) }
    }
  }
  say(text, x, y, color = 0xfff1b9) { this.tell('words', { text, x, y, color }) }
  swat() {
    this.swing = this.t
    const near = this.logs.filter(l => l.way === 'in').map(l => [this.t - l.at - l.fly, l]).sort((a, b) => abs(a[0]) - abs(b[0]))[0]
    if (!near) return
    const [off, l] = near
    if (abs(off) > this.wide) { if (abs(off) < 0.5) this.say(off < 0 ? 'Too soon' : 'Too late', ring.x + 4, ring.y - 34, 0xcfe6ee); return }
    const clean = abs(off) < 0.05
    Object.assign(l, { way: 'back', from: this.place(l), to: { x: hand.x, y: hand.y }, at: this.t, fly: clean ? 0.7 : 0.85, high: 40 + 20 * this.rnd() })
    this.hits++; this.tell('stars', { x: ring.x, y: ring.y, n: clean ? 16 : 7 }); this.tell('knock')
    this.say(clean ? 'Perfect' : 'Knocked back', ring.x + 4, ring.y - 34, clean ? 0x8ff5c8 : 0xfff1b9)
  }
}
// A simulated player: sharp is how far off their timing is, in seconds.
export function player(fight, sharp, rnd, lapse = 0) {
  let aim = null, of = null
  return () => {
    const l = fight.logs.filter(l => l.way === 'in' && fight.t >= l.at).sort((a, b) => a.at + a.fly - b.at - b.fly)[0]
    if (!l) { of = null; return { held: false, x: 0, y: 0 } }
    const due = l.at + l.fly
    if (of !== due) { of = due; aim = due + (rnd() + rnd() + rnd() - 1.5) * 1.4 * sharp + (rnd() < lapse ? 0.4 : 0) }
    return { held: fight.t > min(aim - 0.05, max(l.at, aim - 0.5)) && fight.t < aim, x: 0, y: 0 }
  }
}
// Logs lie crosswise in rows that get shorter towards the top.
const rows = [[0, 0], [24, 1], [-24, 1], [12, -11], [-14, -11], [2, -13], [0, -23], [-7, -25], [6, -33], [-2, -42]]
export function draw(g, f, T) {
  const { t } = f, won = f.over === 'won', age = t - f.at, out = won ? t - f.endedAt : 0, bob = R(sin(T * 1.6)), sunk = f.over === 'lost' ? min(6, (t - f.endedAt) * 6) : 0
  // Him, up to his waist in the water, and on top of his lodge once it's whole.
  const slapping = t - (f.slapped ?? -9) < 0.42, glad = t - (f.caught ?? -9) < 0.75, comes = f.logs.some(l => l.way === 'back')
  let pose = floor(T * 1.4) % 2
  if (f.stage === 'wind') pose = f.queue[0]?.fake && age > 0.5 && age < 0.85 ? 3 : 2
  else if (f.stage === 'thrown' && age < 0.3) pose = 3
  if (comes) pose = f.logs.find(l => l.way === 'back').left > 0 ? 4 : 6
  if (slapping) pose = 5
  if (glad) pose = 7
  if (won) pose = out < 1 ? 11 : 8 + (floor(T * 2) % 2)
  const hop = won ? soft((out - 0.5) / 0.6) : 0, up = R(28 * hop + 30 * sin(PI * hop)), x = mix(296, 172, hop) + (won ? 0 : f.stage === 'wind' && age > 0.45 ? 3 : 0), y = 79 + bob - up
  if (f.stage === 'wind' && !won) g.ring(x + 66, y + 14, 12 + 6 * sin(T * 12), 0xfff1b9, 0.18)
  if (hop < 0.1) g.under(x + 82, 199, 62, T)
  g.crop('beaver', pose * 180, 0, 180, 119, x, y)
  if (!hop) g.foam(x + 84, 198 + bob, 60, T)
  // The lodge, in front of him.
  const many = min(f.lodge, rows.length), sheet = i => [0, 1, 7][i % 3]
  if (many) g.under(stack.x, 208, 58, T)
  for (let i = 0; i < many; i++) { const fresh = i === many - 1 ? clamp((t - (f.caught ?? -9)) / 0.35) : 1, [dx, dy] = rows[i]; g.crop('logs', sheet(i) * 80, 0, 80, 80, stack.x + dx - 40, stack.y + dy - 38 - R(34 * (1 - fresh) ** 2)) }
  if (many) g.foam(stack.x, 207, 56, T)
  // Where to hit, brighter the nearer a log is.
  const first = f.logs.filter(l => l.way === 'in' && t >= l.at).sort((a, b) => a.at + a.fly - b.at - b.fly)[0], left = first ? first.at + first.fly - t : 9, now = abs(left) < f.wide
  if (!f.over) {
    g.circle(ring.x, ring.y, 17, now ? 0x8ff5c8 : 0xfff1b9, now ? 1 : 0.5, now ? 2 : 1)
    if (left < 0.9 && left > -0.05) g.circle(ring.x, ring.y, 17 + 34 * max(0, left) / 0.9, 0xffffff, 0.75 * (1 - left / 0.9), 1)
  }
  // The boat, and him in it.
  const hurt = t - f.hurtAt, rock = hurt < 0.8 ? R(3 * sin(hurt * 22) * (1 - hurt / 0.8)) : 0, back = f.was && !f.over, swung = t - f.swing
  const frame = f.over === 'won' && out > 0.3 ? 'cheer' : hurt < 0.35 ? 'tug' : back ? (t - f.drawn > 0.12 ? 'wound' : 'back') : swung < 0.09 ? 'swing' : swung < 0.2 ? 'throw' : swung < 0.36 ? 'follow' : 'still'
  g.boat(108, 206 + bob + rock + sunk, T, frame, { rod: true })
  for (const l of f.logs) if (t >= l.at) { const p = f.place(l), n = ((floor((t - l.at) * 13) * l.turn) % 8 + 8) % 8; if (l.way === 'in' && now && l === first) g.ring(p.x, p.y, 34, 0x8ff5c8, 0.35); g.crop('logs', n * 80, 0, 80, 80, p.x - 40, p.y - 40) }
}
