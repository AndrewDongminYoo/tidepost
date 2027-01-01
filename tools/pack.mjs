import { build } from 'vite'
import fs from 'node:fs/promises'
import path from 'node:path'

const result = await build({
  configFile: false,
  base: './',
  mode: 'production',
  build: {
    target: 'es2022',
    outDir: 'artifacts/portable',
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 800,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const output = result.output
const script = output.find((o) => o.type === 'chunk' && o.isEntry)
const stylesheet = output.find((o) => o.fileName.endsWith('.css'))
const index = output.find((o) => o.fileName === 'index.html')
const bundle = {}
const mime = {
  '.mp3': 'audio/mpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
}
const data = (file, buf) =>
  'data:' + mime[path.extname(file)] + ';base64,' + Buffer.from(buf).toString('base64')
for (const file of await fs.readdir('public', { recursive: true })) {
  if (mime[path.extname(file)]) bundle[file] = data(file, await fs.readFile('public/' + file))
}
const html = String(index.source)
  .replace(/<script[^>]+src="[^"]+"[^>]*><\/script>/, '')
  .replace(/<link\s[^>]*rel="stylesheet"[^>]*>/g, '')
  .replace(/<link\s[^>]*rel="modulepreload"[^>]*>/g, '')
  .replace(/<link\s[^>]*rel="preload"[^>]*>/g, '')
  .replaceAll('./seal.svg', bundle['seal.svg'])
const css = String(stylesheet.source).replace(/url\(["']?([^"')]+)["']?\)/g, (original, file) => {
  const key = file.replace(/^(\.\.?\/|\/)+/, '')
  if (key.startsWith('data:') || key.startsWith('#')) return original
  const target = output.find((o) => o.fileName === key || o.fileName === 'assets/' + key)
  const val = target ? data(key, target.source) : bundle[key]
  if (!val) throw Error('Missing style resource ' + key)
  return 'url("' + val + '")'
})
const safe = (source) => source.replace(/<\/script/gi, '<\\/script')
const single = html
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script>window.__TIDE_ARCHIVE__=' +
      safe(JSON.stringify(bundle)) +
      ';</script>\n<script type="module">' +
      safe(script.code) +
      '</script>\n</body>',
  )
const outfile = process.env.OUTPUT || 'artifacts/Tidepost.html'
await fs.mkdir(path.dirname(outfile), { recursive: true })
await fs.writeFile(outfile, single)
console.log(
  'Packed',
  Object.keys(bundle).length,
  'assets and game in',
  outfile,
  Buffer.byteLength(single),
  'bytes',
)
