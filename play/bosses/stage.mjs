// Runs one boss fight on a canvas: its clock, the hand, the splashes, the words, and what comes before and after.
import { Brush, tall, wide } from './brush.mjs'
import { clamp, dice, floor, min, PI, round as R, sin, soft } from './kit.mjs'
import * as beaver from './beaver.mjs'
import * as turtle from './turtle.mjs'
import * as shoal from './shoal.mjs'
import * as otter from './otter.mjs'
import * as crawfish from './crawfish.mjs'
import * as sailfish from './sailfish.mjs'

export const bosses = [beaver, turtle, shoal, otter, crawfish, sailfish]
const tick = 1 / 120
const pictures = ['spring', 'summer', 'autumn', 'winter', 'swamp'].map(n => [n, n + '.webp']).concat(['angler', 'crew', 'otis', 'cat', 'boat', 'jetty', 'beaver', 'logs', 'turtle', 'otter', 'otter-asleep', 'crawfish', 'pots', 'sailfish'].map(n => [n, n + '.png']))
export async function load() {
  const art = {}
  await Promise.all([...pictures.map(async ([name, file]) => { const i = new Image(); i.src = new URL('assets/' + file, import.meta.url); await i.decode(); art[name] = i }),
    ...[[700, 'Bold'], [500, 'Medium']].map(async ([weight, name]) => document.fonts.add(await new FontFace('Minnow', `url(${new URL(`assets/MinnowSans-${name}.ttf`, import.meta.url)})`, { weight }).load()))])
  return art
}
const seasons = ['', 'Summer', 'Autumn', 'Winter', 'The swamp', 'The open sea', 'The deep', 'The last season']
export class Stage {
  constructor(canvas, art) { this.g = new Brush(canvas, art); this.hand = { held: false, x: 240, y: 150 }; this.set({ boss: 'beaver' }) }
  // watch is whether it plays by itself, and gentle the setting for anyone who'd rather not be tested.
  set({ boss, round = 1, watch = false, gentle = false, seed = floor(Math.random() * 1e6), sharp = 0.03 }) {
    this.boss = bosses.find(b => b.about.id === boss) ?? bosses[0]
    Object.assign(this, { watch, gentle, seed, sharp, lost: 0, T: 0, bits: [], words: [], shake: -9, wins: 0 })
    this.start(round)
  }
  start(round) {
    this.fight = new this.boss.Rules({ round, ease: this.lost, seed: this.seed + this.lost * 7, gentle: this.gentle })
    this.bot = this.boss.player(this.fight, this.sharp, dice(this.seed + 5)); this.banner = this.T; this.left = 0; this.ended = 0; this.done = 0; this.press = false
  }
  // One frame of the screen, seconds long.
  step(seconds) {
    this.left += min(seconds, 0.1)
    while (this.left >= tick) { this.left -= tick; this.tick() }
  }
  tick() {
    const { fight: f } = this, hand = this.watch ? this.bot(tick) : this.hand
    this.T += tick; f.step(tick, hand)
    for (const n of f.news.splice(0)) this.hear(n)
    for (const b of this.bits) { b.x += b.vx * tick; b.y += b.vy * tick; b.vy += (b.fall ?? 260) * tick; b.age += tick }
    this.bits = this.bits.filter(b => b.age < b.life); this.words = this.words.filter(w => this.T - w.at < w.life)
    if (f.over) { this.ended += tick; const go = hand.held && !this.press; if (f.over === 'lost' && this.ended > (this.watch ? 2.4 : 1) && (go || this.watch)) { this.lost++; this.start(f.round) } }
    this.press = hand.held
  }
  hear(n) {
    const rnd = Math.random
    if (n.type === 'words') this.words.push({ life: 0.95, ...n, at: this.T })
    if (n.type === 'shake') this.shake = this.T
    if (n.type === 'splash') for (let i = 0; i < (n.n ?? 16); i++) { const a = -PI / 2 + (rnd() - 0.5) * 1.7, v = 50 + 120 * rnd(); this.bits.push({ x: n.x + (rnd() - 0.5) * 16, y: n.y, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v, age: 0, life: 0.4 + 0.4 * rnd(), c: rnd() < 0.4 ? 0xffffff : 0xa8eef0, w: rnd() < 0.3 ? 2 : 1 }) }
    if (n.type === 'stars') for (let i = 0; i < (n.n ?? 8); i++) { const a = (i / (n.n ?? 8)) * 2 * PI + rnd() * 0.4, v = 40 + 50 * rnd(); this.bits.push({ x: n.x, y: n.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fall: 40, age: 0, life: 0.35 + 0.3 * rnd(), c: n.color ?? [0xfff1b9, 0x8ff5c8, 0xffffff][i % 3], w: i % 3 ? 1 : 2 }) }
    if (n.type === 'thud') for (let i = 0; i < 10; i++) this.bits.push({ x: n.x + (rnd() - 0.5) * 40, y: n.y, vx: (rnd() - 0.5) * 70, vy: -20 - 40 * rnd(), age: 0, life: 0.4, c: [0xc98f58, 0xefd29a, 0x8a5636][i % 3], w: 2 })
    if (n.type === 'hearts') for (let i = 0; i < 5; i++) this.bits.push({ x: n.x + (rnd() - 0.5) * 30, y: n.y, vx: (rnd() - 0.5) * 20, vy: -28 - 14 * rnd(), fall: -4, age: -i * 0.15, life: 1.2, heart: true })
    if (n.type === 'round') this.banner = this.T
    if (n.type === 'won') this.wins++
  }
  draw() {
    const { g, fight: f, T, boss } = this, s = T - this.shake, dx = s < 0.35 ? R(2 * sin(s * 60) * (1 - s / 0.35)) : 0
    g.begin(); g.rect(0, 0, wide, tall, 0x16304c); g.begin(dx, 0)
    if (boss.about.scene) g.scene(boss.about.scene, T)
    air(g, boss.about.scene, T, true)
    boss.draw(g, f, T)
    for (const b of this.bits) if (b.age >= 0) b.heart ? g.heart(b.x - 3, b.y - 3, true) : g.rect(b.x, b.y, b.w, b.w, b.c, min(1, 2 * (1 - b.age / b.life)))
    air(g, boss.about.scene, T, false)
    for (const w of this.words) { const k = (T - w.at) / w.life; g.text(w.text, w.x, w.y - 12 * soft(k * 1.6), { size: w.size ?? 11, color: w.color, alpha: 3 * (1 - k) }) }
    g.begin()
    this.signs(g, f, T, boss.about)
  }
  signs(g, f, T, about) {
    for (let i = 0; i < f.most; i++) g.heart(8 + i * 9, 8, i < f.hearts)
    // Three lights, one for each round.
    for (let i = 1; i <= about.rounds; i++) { const on = f.over === 'won' || i < f.round, now = i === f.round && !f.over, x = 240 + (i - (about.rounds + 1) / 2) * 13; g.rect(x - 4, 7, 9, 9, 0x2a2038); g.rect(x - 3, 8, 7, 7, on ? 0x8ff5c8 : now ? 0xffd45c : 0x4c5a78); if (on || now) g.rect(x - 2, 9, 2, 2, 0xffffff) }
    const b = T - this.banner, up = about.words ?? 52
    if (!f.over && b < 1.5) { const a = min(1, b * 6, (1.5 - b) * 4); if (b === T || f.round === 1 && !this.lost) { g.text(about.name, 240, up, { size: 24, alpha: a }); g.text(about.what, 240, up + 20, { size: 11, color: 0xffffff, alpha: a }) } else g.text(this.lost && f.since < 1.5 && f.t < 1.6 ? 'Once more' : `Round ${f.round}`, 240, up + 4, { size: 20, alpha: a }) }
    if (!f.over && about.hint) { g.text(typeof about.hint === 'function' ? about.hint(f) : about.hint, 240, 243, { size: 9.5, color: 0xffffff }) }
    if (f.over === 'lost') { const a = clamp((this.ended - 0.5) * 3); if (a) { g.plate(150, 92, 180, 52, a); g.text('Your boat has had enough', 240, 109, { size: 12, color: 0x3a2636, edge: 0xffe9b8, alpha: a }); g.text('Click to try this round again', 240, 127, { size: 9.5, color: 0x7a4a34, edge: 0xffe9b8, alpha: a, bold: false }) } }
    if (f.over === 'won') { const a = clamp((this.ended - (about.shows ?? 1.7)) * 2); if (a) { const x = about.sign ?? 240; g.plate(x - 98, 28, 196, 62, a); g.text(about.won ?? `${about.name} is happy`, x, 46, { size: 14, color: 0x3a2636, edge: 0xffe9b8, alpha: a }); const n = +about.season.match(/\d/)[0]; for (let i = 0; i < 5; i++) pearl(g, x - 36 + i * 13, 58, a * clamp((this.ended - 2.2 - i * 0.12) * 5)); g.text(`${seasons[n]} is open when you are`, x, 79, { size: 9, color: 0x7a4a34, edge: 0xffe9b8, alpha: a, bold: false }) } }
  }
}
function pearl(g, x, y, a) { if (a <= 0) return; g.disc(x + 4, y + 4, 4, 4, 0x2a2038, a); g.disc(x + 4, y + 4, 3, 3, 0xf3e2f4, a); g.rect(x + 3, y + 2, 2, 2, 0xffffff, a); g.rect(x + 5, y + 6, 2, 1, 0xb99ad0, a) }
// Petals in spring, leaves in autumn and snow in winter: simple stand-ins for the real ones.
function air(g, scene, T, behind) {
  const many = { spring: 16, autumn: 14, winter: 60 }[scene] ?? 0
  for (let i = behind ? 0 : 1; i < many; i += 2) {
    const speed = scene === 'winter' ? 17 + (i * 7) % 16 : 11 + (i * 5) % 9, floorAt = scene === 'autumn' ? 108 : 250, y = ((i * 53.7 + T * speed) % (floorAt + 10)) - 6, x = (((i * 97.3 - T * (9 + i % 7) + 7 * sin(T * 1.3 + i)) % 500) + 500) % 500 - 10
    if (scene === 'winter') g.rect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, 0xffffff, behind ? 0.7 : 0.95)
    else { const flat = floor(T * 4 + i) % 3, c = scene === 'spring' ? [0xffc6da, 0xffe3ec, 0xf79fbf][i % 3] : [0xe8622c, 0xf6a531, 0xc23c2a][i % 3]; g.rect(x, y, flat === 1 ? 1 : 3, flat === 1 ? 3 : flat === 2 ? 1 : 2, c) }
  }
}
