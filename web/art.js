// Original high-DPI canvas artwork in a 550 × 370 design space.
export function draw(c) {
  c.scale(2, 2)
  const pi = Math.PI
  const grad = (x, y, u, v, colors) => {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
    return g
  }
  function oval(x, y, w, h, color, stroke = false, width = 1) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, pi * 2)
    if (stroke) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function poly(color, ...pts) {
    c.beginPath()
    pts.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function rect(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  let seed = 36
  function rnd() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function star(x, y, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.moveTo(x, y - r)
    c.quadraticCurveTo(x, y, x + r * 0.72, y)
    c.quadraticCurveTo(x, y, x, y + r)
    c.quadraticCurveTo(x, y, x - r * 0.72, y)
    c.quadraticCurveTo(x, y, x, y - r)
    c.fill()
  }
  for (let i = 0; i < 245; i++) oval(rnd() * 550, rnd() * 370, rnd() * 1.4, 0.9, '#f7edcd93')
  c.save()
  c.translate(303, 186)
  c.rotate(-0.34)
  for (let j = 0; j < 4; j++) oval(0, 0, 205 + j * 27, 55 + 15 * j, '#e6bc7760', true)
  const g = c.createRadialGradient(-60, -100, 2, 12, 20, 164)
  ;['#fff8df', '#f6b765', '#cd6d3b', '#613a48', '#20223d', '#0f162c'].forEach((s, i) =>
    g.addColorStop(i / 5, s),
  )
  oval(0, 0, 126, 126, g)
  c.save()
  c.clip()
  for (let i = 0; i < 20000; i++) oval(rnd() * 254 - 127, rnd() * 254 - 127, 0.7, 0.8, '#fdf0ca1a')
  for (let i = 0; i < 14; i++) oval(0, -108 + i * 3, 215, 53 + i * 6, '#ffc38421', true, 2.5)
  c.restore()
  for (let i = 0; i < 60; i++) {
    c.strokeStyle = i % 3 ? '#ffd09c8a' : '#fcba7570'
    c.lineWidth = 0.65
    c.beginPath()
    c.ellipse(0, 0, 171 + i * 0.89, 37 + i * 0.25, 0, 0, pi)
    c.stroke()
  }
  oval(-184, -51, 14, 14, grad(-188, -66, -179, -38, ['#fff7bf', '#ed996a', '#25243e']))
  c.restore()
  star(81, 130, 21, '#ffddad')
  star(477, 226, 27, '#ffddad')
  star(211, 18, 12, '#fff')
  star(378, 326, 11, '#ffdb97')
}
