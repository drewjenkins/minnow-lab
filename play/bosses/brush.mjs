// Draws a boss fight on one canvas of 480 by 255 whole pixels, however large each of them is on the screen. Only words are finer than that.
import { abs, clamp, cos, floor, hypot, max, min, mix, PI, round as R, sin } from './kit.mjs'

export const wide = 480, tall = 255
const css = c => '#' + c.toString(16).padStart(6, '0')
// What the angler does with his rod: which picture, where his hand is and where the rod points. From the game's moves.data.ts.
const moves = {
  still: [0, 30, 45, 16], tug: [16, 33, 47, 4], brace: [17, 31, 43, 30], lean: [18, 30, 43, 40], haul: [19, 29, 40, 50], strain: [20, 29, 41, 47], back: [21, 19, 41, 96],
  wound: [22, 10, 39, 132], swing: [23, 37, 37, 40], throw: [24, 38, 34, 6], follow: [25, 36, 36, 10], settle: [26, 33, 39, 14], cheer: [21, 19, 41, 80]
}
export class Brush {
  constructor(canvas, art) { this.canvas = canvas; this.art = art; this.c = canvas.getContext('2d'); this.size(2) }
  size(px) { this.px = px; this.canvas.width = wide * px; this.canvas.height = tall * px; this.c.imageSmoothingEnabled = false }
  begin(dx = 0, dy = 0) { this.c.setTransform(this.px, 0, 0, this.px, dx * this.px, dy * this.px); this.c.imageSmoothingEnabled = false; this.c.globalAlpha = 1 }
  rect(x, y, w, h, color, alpha = 1) { if (alpha <= 0 || w <= 0 || h <= 0) return; const { c } = this; c.globalAlpha = min(1, alpha); c.fillStyle = css(color); c.fillRect(R(x), R(y), max(1, R(w)), max(1, R(h))); c.globalAlpha = 1 }
  crop(name, sx, sy, w, h, x, y, { flip = false, alpha = 1 } = {}) {
    const { c } = this; c.globalAlpha = alpha
    if (flip) { c.save(); c.translate(R(x) + w, R(y)); c.scale(-1, 1); c.drawImage(this.art[name], sx, sy, w, h, 0, 0, w, h); c.restore() } else c.drawImage(this.art[name], sx, sy, w, h, R(x), R(y), w, h)
    c.globalAlpha = 1
  }
  scene(name, T, dx = 0) { const n = this.art[name].height / tall; this.crop(name, 0, (floor(T * 6) % n) * tall, wide, tall, dx, 0) }
  line(x0, y0, x1, y1, color, w = 1, alpha = 1) { const n = max(1, R(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.rect(mix(x0, x1, i / n), mix(y0, y1, i / n), w, w, color, alpha) }
  // A ring one or more pixels thick, and a soft round glow in three steps.
  circle(x, y, r, color, alpha = 1, w = 1) { const n = max(8, R(r * 6.4)), seen = new Set(); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, px = R(x + cos(a) * r), py = R(y + sin(a) * r), key = px * 1000 + py; if (seen.has(key)) continue; seen.add(key); this.rect(px, py, w, w, color, alpha) } }
  ring(x, y, r, color, alpha = 0.3) { for (const k of [1, 0.72, 0.44]) this.disc(x, y, r * k, r * k, color, alpha * 0.5) }
  disc(x, y, rx, ry, color, alpha = 1) { for (let j = -floor(ry); j <= ry; j++) { const w = R(rx * Math.sqrt(max(0, 1 - (j / ry) ** 2))); if (w) this.rect(x - w, y + j, w * 2, 1, color, alpha) } }
  // A broken white line where something big stands in the water, and its darker mirror below.
  foam(x, y, half, T, color = 0xeafff4) {
    for (let i = 0; i < 9; i++) { const k = i / 8 - 0.5, w = 9 + 5 * sin(T * 3 + i * 2.1); this.rect(x + k * 2 * half - w / 2 + 2 * sin(T * 2 + i), y + R(3 * (1 - (2 * k) ** 2)), w, 1, color, 0.8); if (i % 2) this.rect(x + k * 2 * half - w / 2, y + 3 + R(3 * (1 - (2 * k) ** 2)), w * 0.7, 1, color, 0.4) }
  }
  under(x, y, half, T) { for (let i = 0; i < 12; i++) { const h = sin(T * 3 + i * 1.9), w = half * 2 * (0.98 - i * 0.045); this.rect(x - w / 2 + h * (1 + i * 0.2), y + i, w, 1, 0x1b3c58, 0.5 - i * 0.036) } }
  // The boat with its bow to the right. x is its middle and y the water. Answers where the tip of the rod is.
  boat(x, y, T, doing = 'still', { rod = true, tilt = 0, flip = true, alone = false, wake = 0 } = {}) {
    this.under(x, y, 47, T)
    const half = cell => { // the hull leans in steps of a pixel, so its art is never turned
      const slices = tilt ? 64 : 1, w = 192 / slices
      for (let i = 0; i < slices; i++) { const at = i * w, put = flip ? x + 96 - at - w : x - 96 + at, down = R((put + w / 2 - x) * tilt); this.crop('boat', cell * 192 + at, 0, w, 64, put, y - 59 + down, { flip }) }
    }
    half(0)
    const [n, hx, hy, aim] = moves[doing], frame = doing === 'still' ? floor(T * 8) % 16 : n, seat = x - 26 + (flip ? 3 : -3), low = y - 64 + R(-14 * tilt)
    if (!alone) this.crop('angler', frame * 52, 0, 52, 60, seat, low)
    half(1)
    const sx = seat + hx, sy = low + hy, a = (aim * PI) / 180 + tilt * -0.6, tip = [sx + cos(a) * 58, sy - sin(a) * 58 + 6 * cos(a)]
    if (rod && !alone) this.rod(sx, sy, a)
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) this.rect(x + d * (40 + i * 3) - 6 + 2 * sin(T * 4 + i + d), y + i * 2 - 1, 11 + 4 * sin(T * 5 + i * 2 + d), 1, 0xeafff4, 0.8 - i * 0.2)
    if (wake) for (let i = 0; i < 16; i++) { const f = (T * 1.5 + i * 0.618) % 1; this.rect(x - wake * (44 + f * 60), y + 2 + sin(i * 23) * (1 + 3 * f), 8 * (1 - f) + 1, 1, 0xdffcf0, 1 - f) }
    return tip
  }
  rod(sx, sy, a, long = 58) {
    for (let i = 0; i <= long; i++) { const k = i / long, x = sx + cos(a) * i, y = sy - sin(a) * i + 6 * k * k * cos(a), flat = abs(cos(a)) > abs(sin(a)); this.rect(x, y, flat ? 1 : 2, flat ? 2 : 1, k < 0.25 ? 0xa35f2f : 0x30213b) }
  }
  // Words with a dark edge, as sharp as the screen allows.
  text(s, x, y, { size = 11, color = 0xfff1b9, align = 'center', alpha = 1, edge = 0x2a2038, bold = true } = {}) {
    const { c } = this; c.globalAlpha = clamp(alpha); c.font = `${bold ? 700 : 500} ${size}px Minnow`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.34; c.strokeStyle = css(edge); c.strokeText(s, x, y); c.fillStyle = css(color); c.fillText(s, x, y); c.globalAlpha = 1
  }
  // A plate of dark wood behind words.
  plate(x, y, w, h, alpha = 0.94) { this.rect(x, y, w, h, 0x2a2038, alpha); this.rect(x + 1, y + 1, w - 2, h - 2, 0x8f5a37, alpha); this.rect(x + 2, y + 2, w - 4, h - 4, 0xffe9b8, alpha); this.rect(x + 2, y + h - 4, w - 4, 2, 0xe9c48c, alpha) }
  heart(x, y, full) { const rows = ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...']; rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && this.rect(x + i, y + j, 1, 1, ch === 'k' ? 0x2a2038 : full ? (ch === 'w' ? 0xffd0c4 : 0xf0525a) : 0x5a5670))) }
  far(a, b) { return hypot(a[0] - b[0], a[1] - b[1]) }
}
