import { say } from '../text'
import { ISLANDS } from './chart'

const PORTS = [0, 1, 2, 3, 4, 5, 6, 0]
export const CHAPTERS = say.chapters.map((letter, i) => ({ ...letter, island: PORTS[i] }))
const ADRIFT = [
  { x: 33, z: -16 },
  { x: 97, z: -4 },
  { x: 67, z: 62 },
  { x: -26, z: 72 },
  { x: -86, z: -1 },
  { x: -81, z: -56 },
  { x: -19, z: -57 },
]
export const BOTTLES = ADRIFT.map((at, i) => ({ ...at, ...say.bottles[i] }))

export function nextPort(n: number) {
  return ISLANDS[CHAPTERS[n]?.island ?? 0]
}
