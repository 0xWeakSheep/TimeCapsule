// Gold dust and a moving glint around the portal. The water reflects only below the horizon.
export function ambience({ c, t, dots, px, py, cursor, glow, tau }) {
  c.globalCompositeOperation = 'lighter'
  for (const [a, b, d, k] of dots) {
    const theta = t * (0.055 + 0.06 * b) + a * tau
    const r = 239 + Math.sin(2 * t + b * 90) * 7 + 50 * (d - 0.45)
    const x = 1199 + Math.cos(theta) * r,
      y = 425 + Math.sin(theta) * r
    c.globalAlpha = 0.14 + 0.76 * Math.sin(t * 1.8 + k * 75) ** 2
    c.fillStyle = '#ffc482'
    if (y < 639) c.fillRect(x, y, 1 + k * 2, 1 + k * 2)
    else c.fillRect(x + px * 20, 667 + b * 240, 12 * d, 1)
    c.fillStyle = '#deeaff'
    c.fillRect(a * 1672 + px * d * 50, b * 430 + py * d * 40, d * 2.5, d * 2.5)
  }
  c.globalAlpha = 1
  const angle = (t * 0.45) % tau
  const x = 1199 + 242 * Math.cos(angle),
    y = 425 + 239 * Math.sin(angle)
  if (y < 637) {
    glow(x, y, 45, '#ffa85292')
    glow(x, y, 58, '#ffda90bc', 0.06)
    glow(x, y, 10, '#ffffd9ee')
  }
  const phase = (t % 8) / 1.8
  if (phase < 1) {
    const endX = 930 - 520 * phase,
      endY = 52 + 255 * phase
    const tail = c.createLinearGradient(endX, endY, endX + 160, endY - 78)
    tail.addColorStop(0, '#ffeed9')
    tail.addColorStop(1, 'transparent')
    c.globalAlpha = Math.sin(phase * Math.PI)
    c.strokeStyle = tail
    c.lineWidth = 1.6
    c.beginPath()
    c.moveTo(endX, endY)
    c.lineTo(endX + 160, endY - 78)
    c.stroke()
    glow(endX, endY, 7, '#fff8d1')
    c.globalAlpha = 1
  }
  glow(cursor.x, cursor.y, 200, '#ecb17318')
}
