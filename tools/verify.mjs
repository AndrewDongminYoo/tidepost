import { preview } from 'vite'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const run = (name, env = {}) =>
  new Promise((done, fail) => {
    const bin = process.env.npm_execpath
    const child = spawn(bin ? process.execPath : 'npm', bin ? [bin, 'run', name] : ['run', name], {
      stdio: 'inherit',
      env: { ...process.env, ...env },
    })
    child.on('error', fail)
    child.on('exit', (code, signal) =>
      code === 0 ? done() : fail(Error(name + ' failed (' + (signal || code) + ')')),
    )
  })

// Serve the immutable production output to every browser suite. The photo
// tests in particular reload the same origin and deliberately retain storage.
await mkdir(resolve('artifacts'), { recursive: true })
await run('test')
await run('test:routes')
await run('build')
await run('portable')
const server = await preview({
  preview: { host: '127.0.0.1', port: 4273, strictPort: false, open: false },
  logLevel: 'warn',
})
try {
  const { port } = server.httpServer.address()
  const URL = 'http://127.0.0.1:' + port + '/'
  for (const suite of [
    'browser',
    'features',
    'stars',
    'english',
    'audio',
    'gestures',
    'graphics',
    'recovery',
    'quality',
    'offline',
  ]) {
    console.log('Checking ' + suite, new Date().toISOString())
    await run('test:' + suite, { URL })
  }
  console.log('All game, print, transfer, graphics, sound and offline tests passed.')
} finally {
  await server.close()
}
