import { spawn } from 'node:child_process'
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'

const FRAMES = process.env.FRAMES || 'artifacts/film2'
const file = process.env.OUTPUT || 'artifacts/Tidepost.mp4'
const audio = process.env.MIX || 'artifacts/tidepost-mix.wav'
const FPS = 24
const seconds = 60
async function ffmpeg(...args) {
  return new Promise((resolve, reject) => {
    const task = spawn(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-nostdin', '-y', ...args], {
      stdio: 'inherit',
    })
    task.on('error', reject)
    task.on('exit', (code) => (code === 0 ? resolve() : reject(Error('ffmpeg ' + code))))
  })
}

async function mix() {
  await mkdir(path.dirname(audio), { recursive: true })
  // The two water recordings overlap by several seconds at each cut. Keep
  // the wind low at the table, and give the reply at sea a little room.
  const graph = [
    "[0:a]atrim=duration=60,volume='0.95-0.33*max(0,min(min((t-24)/1.34,(32.75-t)/1.53),1))':eval=frame,afade=t=in:d=0.65,afade=t=out:st=58.2:d=1.8[theme]",
    '[1:a]asplit=2[sea1][sea2]',
    "[sea1][sea2]acrossfade=d=2.1:c1=qsin:c2=qsin,volume='1.31-0.64*max(0,min(min((t-23.1)/1.3,(32.33-t)/1.47),1))':eval=frame,afade=t=in:d=1.34,afade=t=out:st=53:d=7[land]",
    '[2:a]asplit=3[wave1][wave2][wave3]',
    '[wave1][wave2]acrossfade=d=2.3:c1=qsin:c2=qsin[wave12]',
    "[wave12][wave3]acrossfade=d=2.3:c1=qsin:c2=qsin,volume='0.423+0.34*max(0,min(min((t-5)/2,(15-t)/2),1))':eval=frame,afade=t=in:d=1.4,afade=t=out:st=53:d=7[bay]",
    '[3:a]asplit=2[h1][h2]',
    '[h1]volume=0.575,adelay=7030:all=1[depart]',
    '[h2]volume=0.388,adelay=23800:all=1[call]',
    '[4:a]volume=2.255,adelay=25390:all=1[song]',
    '[theme][land][bay][depart][call][song]amix=inputs=6:normalize=0:duration=first,alimiter=limit=0.82:level=false:latency=1,atrim=duration=60[mix]',
  ].join(';')
  const inputs = ['islets', 'harbor', 'bay', 'horn', 'whale'].flatMap((name) => [
    '-i',
    'public/audio/' + name + '.mp3',
  ])
  await ffmpeg(
    ...inputs,
    '-filter_complex',
    graph,
    '-map',
    '[mix]',
    '-ar',
    '48000',
    '-c:a',
    'pcm_s24le',
    audio,
  )
  console.log('Stereo master', audio)
}
async function render() {
  const files = new Set(await readdir(FRAMES))
  for (let i = 0; i < FPS * seconds; i++) {
    const name = String(i).padStart(5, '0') + '.jpg'
    if (!files.has(name) || (await stat(path.join(FRAMES, name))).size < 5000)
      throw Error('Missing or short frame ' + name)
  }
  await mkdir(path.dirname(file), { recursive: true })
  await ffmpeg(
    '-framerate',
    String(FPS),
    '-start_number',
    '0',
    '-i',
    path.join(FRAMES, '%05d.jpg'),
    '-i',
    audio,
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-t',
    String(seconds),
    '-vf',
    'scale=1920:1080:flags=lanczos+accurate_rnd:in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,setsar=1,format=yuv420p',
    '-c:v',
    'libx264',
    '-preset',
    process.env.PRESET || 'medium',
    '-crf',
    '16',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-metadata',
    'title=파도우체국 · TIDEPOST',
    '-movflags',
    '+faststart',
    '-c:a',
    'aac',
    '-b:a',
    '224k',
    file,
  )
  console.log('Film', file, Math.round((await stat(file)).size / 104857.6) / 10, 'MiB')
}
if (!process.argv.includes('--video-only')) await mix()
if (!process.argv.includes('--mix-only')) await render()
