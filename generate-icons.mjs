import { createCanvas } from 'canvas'
import { writeFileSync } from 'fs'

function drawLotus(ctx, size) {
  const s = size / 200 // scale factor (SVG was 200x200)

  // Background
  const bg = ctx.createLinearGradient(0, 0, size, size)
  bg.addColorStop(0, '#FFF0F6')
  bg.addColorStop(1, '#F3E8FF')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, size, size)

  // Gradient helpers
  function makeGrad1() {
    const g = ctx.createLinearGradient(0, 0, size, size)
    g.addColorStop(0, '#FF6B9D')
    g.addColorStop(1, '#C084FC')
    return g
  }
  function makeGrad2() {
    const g = ctx.createLinearGradient(0, 0, size, size)
    g.addColorStop(0, '#FF8FB7')
    g.addColorStop(1, '#D4A0FF')
    return g
  }

  // Center petal
  ctx.beginPath()
  ctx.moveTo(100 * s, 30 * s)
  ctx.bezierCurveTo(85 * s, 65 * s, 80 * s, 100 * s, 100 * s, 145 * s)
  ctx.bezierCurveTo(120 * s, 100 * s, 115 * s, 65 * s, 100 * s, 30 * s)
  ctx.fillStyle = makeGrad1()
  ctx.fill()

  // Left petal
  ctx.beginPath()
  ctx.moveTo(70 * s, 50 * s)
  ctx.bezierCurveTo(45 * s, 75 * s, 40 * s, 110 * s, 65 * s, 140 * s)
  ctx.bezierCurveTo(80 * s, 115 * s, 80 * s, 80 * s, 70 * s, 50 * s)
  ctx.fillStyle = makeGrad2()
  ctx.fill()

  // Right petal
  ctx.beginPath()
  ctx.moveTo(130 * s, 50 * s)
  ctx.bezierCurveTo(155 * s, 75 * s, 160 * s, 110 * s, 135 * s, 140 * s)
  ctx.bezierCurveTo(120 * s, 115 * s, 120 * s, 80 * s, 130 * s, 50 * s)
  ctx.fillStyle = makeGrad2()
  ctx.fill()

  // Far left petal
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.moveTo(48 * s, 75 * s)
  ctx.bezierCurveTo(25 * s, 95 * s, 28 * s, 125 * s, 55 * s, 148 * s)
  ctx.bezierCurveTo(62 * s, 120 * s, 55 * s, 95 * s, 48 * s, 75 * s)
  ctx.fillStyle = makeGrad1()
  ctx.fill()

  // Far right petal
  ctx.beginPath()
  ctx.moveTo(152 * s, 75 * s)
  ctx.bezierCurveTo(175 * s, 95 * s, 172 * s, 125 * s, 145 * s, 148 * s)
  ctx.bezierCurveTo(138 * s, 120 * s, 145 * s, 95 * s, 152 * s, 75 * s)
  ctx.fillStyle = makeGrad1()
  ctx.fill()
  ctx.globalAlpha = 1

  // Base petals
  ctx.globalAlpha = 0.7
  ctx.beginPath()
  ctx.moveTo(60 * s, 140 * s)
  ctx.bezierCurveTo(45 * s, 148 * s, 40 * s, 160 * s, 55 * s, 165 * s)
  ctx.bezierCurveTo(65 * s, 158 * s, 62 * s, 148 * s, 60 * s, 140 * s)
  ctx.fillStyle = makeGrad2()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(140 * s, 140 * s)
  ctx.bezierCurveTo(155 * s, 148 * s, 160 * s, 160 * s, 145 * s, 165 * s)
  ctx.bezierCurveTo(135 * s, 158 * s, 138 * s, 148 * s, 140 * s, 140 * s)
  ctx.fillStyle = makeGrad2()
  ctx.fill()
  ctx.globalAlpha = 1
}

for (const size of [192, 512]) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  drawLotus(ctx, size)
  writeFileSync(`public/icon-${size}.png`, canvas.toBuffer('image/png'))
  console.log(`Generated icon-${size}.png`)
}
