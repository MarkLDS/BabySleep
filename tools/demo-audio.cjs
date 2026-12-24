// Rebuild the bundled 12-second mono PCM samples: node tools/demo-audio.cjs
const fs = require('node:fs')
const path = require('node:path')
const rate = 16000
const count = rate * 12
let seed = 42
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 2147483648 - 1
}
for (const name of ['white', 'rain', 'sea']) {
  const wav = Buffer.alloc(44 + count * 2)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(count * 2, 40)
  let low = 0, drop = 0, tone = 0
  for (let i = 0; i < count; i++) {
    const t = i / rate
    const n = noise()
    low += 0.075 * (n - low)
    if (noise() > 0.996) {
      drop = 0.35
      tone = 900 + noise() * 550
    }
    drop *= 0.994
    let sample = n * 0.45
    if (name === 'rain') sample = n * 0.26 + low + drop * Math.sin(2 * Math.PI * tone * t)
    if (name === 'sea') sample = (low * 2 + n * 0.12) * (0.68 - 0.32 * Math.cos(Math.PI * t / 3))
    const fade = Math.min(1, i / 240, (count - i - 1) / 240)
    wav.writeInt16LE(Math.round(sample * fade * 3500), 44 + i * 2)
  }
  fs.writeFileSync(path.join(__dirname, '../static', name + '.wav'), wav, { flag: 'wx' })
}
