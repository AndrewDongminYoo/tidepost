import { say } from '../text'
import { LIGHTS } from './constellation'
import { restoreTrail } from './trail'
import { recover, type Save } from './log'
import { BOTTLES, CHAPTERS } from './mail'
import { FIELD } from './field'
import { safe } from './navigation'
import { validMark } from './compass'

export const MAX_ARCHIVE_BYTES = 4 * 1024 * 1024
export interface Archive {
  format: 'tidepost-logbook'
  version: 1
  savedAt: string
  record: Save
  photos: Array<{ id: number; jpeg: string }>
}
export function pictureUrl(data: unknown): data is string {
  return (
    typeof data === 'string' &&
    data.length < 460000 &&
    data.startsWith('data:image/jpeg;base64,/9j/') &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(data.slice(23))
  )
}
export function packLogbook(record: Save, load: (id: number) => string | null): Archive {
  const photos = record.seen.flatMap((id) => {
    const jpeg = load(id)
    return jpeg && pictureUrl(jpeg) ? [{ id, jpeg }] : []
  })
  return {
    format: 'tidepost-logbook',
    version: 1,
    savedAt: new Date().toISOString(),
    record: structuredClone(record),
    photos,
  }
}
export function readLogbook(raw: string): Archive {
  const bad = () => {
    throw Error(say.transfer.invalid)
  }
  if (raw.length > MAX_ARCHIVE_BYTES) return bad()
  let a: Archive
  try {
    a = JSON.parse(raw)
  } catch {
    return bad()
  }
  if (
    !a ||
    a.format !== 'tidepost-logbook' ||
    a.version !== 1 ||
    typeof a.savedAt !== 'string' ||
    !Number.isFinite(Date.parse(a.savedAt))
  )
    return bad()
  const v = a.record
  if (
    !v ||
    v.version !== 1 ||
    !v.pos ||
    ![v.pos.x, v.pos.z, v.pos.yaw, v.distance, v.seconds].every(Number.isFinite)
  )
    return bad()
  if (
    !safe(v.pos) ||
    Math.abs(v.pos.yaw) > 8 ||
    v.distance < 0 ||
    v.distance > 1e10 ||
    v.seconds < 0 ||
    v.seconds > 1e9
  )
    return bad()
  if (!Number.isInteger(v.chapter) || v.chapter < 0 || v.chapter > CHAPTERS.length) return bad()
  if (
    v.stars !== undefined &&
    (!Number.isInteger(v.stars) ||
      v.stars < 0 ||
      v.stars > LIGHTS.length ||
      (v.stars > 0 && v.chapter !== CHAPTERS.length))
  )
    return bad()
  if (v.mark?.kind === 'star' && (v.mark.id !== v.stars || v.chapter !== CHAPTERS.length)) return bad()
  if (v.trail !== undefined && !restoreTrail(v.trail, v.distance)) return bad()
  const validIds = (xs: unknown, max: number) =>
    Array.isArray(xs) &&
    xs.length <= max &&
    new Set(xs).size === xs.length &&
    xs.every((i) => Number.isInteger(i) && i >= 0 && i < max)
  if (
    !validIds(v.found, BOTTLES.length) ||
    !validIds(v.seen, FIELD.length) ||
    (v.mark != null && !validMark(v.mark))
  )
    return bad()
  if (!Array.isArray(a.photos) || a.photos.length > FIELD.length) return bad()
  const photos: Archive['photos'] = []
  for (const entry of a.photos) {
    if (
      !entry ||
      !v.seen.includes(entry.id) ||
      photos.some((p) => p.id === entry.id) ||
      !pictureUrl(entry.jpeg)
    )
      return bad()
    photos.push({ id: entry.id, jpeg: entry.jpeg })
  }
  const record = recover(JSON.stringify(v))
  if (record.mark?.kind === 'point') {
    const { x, z } = record.mark.pos
    record.mark = { kind: 'point', pos: { x, z } }
  } else if (record.mark) {
    const { kind, id } = record.mark
    record.mark = { kind, id }
  }
  return {
    format: 'tidepost-logbook',
    version: 1,
    savedAt: new Date(a.savedAt).toISOString(),
    record,
    photos,
  }
}
