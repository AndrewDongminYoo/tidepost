import { en } from './en'
import { ko } from './ko'

export type Text = typeof ko
export type Lang = 'ko' | 'en'
// The language belongs to the device, so it stays out of the voyage record and its files.
const KEY = 'tidepost-lang'
const known = (v: unknown): v is Lang => v === 'ko' || v === 'en'

export function chooseLang(asked: string | null, kept: string | null, browser: string): Lang {
  if (known(asked)) return asked
  if (known(kept)) return kept
  return /^ko\b/i.test(browser) ? 'ko' : 'en'
}
function detect(): Lang {
  if (typeof location === 'undefined') return 'ko'
  let kept: string | null = null
  try {
    kept = localStorage.getItem(KEY)
  } catch {}
  return chooseLang(new URLSearchParams(location.search).get('lang'), kept, navigator.language)
}
export function keepLang(next: string) {
  if (!known(next)) return false
  try {
    localStorage.setItem(KEY, next)
    return true
  } catch {
    return false
  }
}
export const lang = detect()
export const say: Text = lang === 'en' ? en : ko
export const markOf = (place: string) => say.islands.find((k) => k.name === place)?.mark ?? place
