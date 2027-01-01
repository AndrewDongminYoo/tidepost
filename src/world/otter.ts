import * as T from 'three'
import { Model, CREAM, type V } from './model'
import type { Otter } from '../game/shallows'

const fur = '#774633',
  mink = '#613929',
  seal = '#4c332d',
  gold = '#d1874f',
  blond = '#ebbe89',
  nose = '#332829'
export function otter(mat: T.Material) {
  const root = new T.Group()
  const body = new Model(),
    face = new Model(),
    paws = new Model(),
    flippers = new Model()
  // An otter floats on its back. Its head looks toward the sky and slightly
  // forward. The curved, tapering tail and webbed feet lie just below the water.
  body.oval([0, 0.056, -0.113], [0.452, 0.337, 0.87], fur, 16, [-0.072, 0, 0])
  body.oval([0, 0.267, -0.058], [0.383, 0.182, 0.643], gold, 16, [-0.066, 0, 0])
  body.oval([0, 0.289, 0.253], [0.361, 0.165, 0.359], blond, 14)
  const tail: V[] = [
    [0, 0.039, -0.636],
    [0.08, -0.041, -0.893],
    [0.216, -0.107, -1.112],
    [0.35, -0.164, -1.421],
  ]
  for (let i = 1; i < tail.length; i++) body.beam(tail[i - 1], tail[i], 0.212 - 0.049 * i, mink, 9)
  face.oval([0, 0, 0], [0.489, 0.394, 0.452], fur, 18)
  face.oval([0, 0.166, 0.004], [0.454, 0.302, 0.392], gold, 18)
  face.oval([0, 0.255, -0.016], [0.412, 0.229, 0.348], blond, 18)
  for (let s of [-1, 1]) {
    face.oval([s * 0.413, 0.106, 0.205], [0.132, 0.081, 0.13], mink, 12)
    face.oval([s * 0.421, 0.154, 0.208], [0.085, 0.066, 0.079], gold, 10)
    face.oval([s * 0.204, 0.445, 0.049], [0.051, 0.046, 0.069], nose, 12)
    face.oval([s * 0.204 - 0.013, 0.485, 0.071], 0.018, CREAM, 9)
    face.oval([s * 0.092, 0.449, -0.131], [0.145, 0.073, 0.118], '#fff2cd', 14)
    face.beam([0, 0.487, -0.141], [s * 0.093, 0.486, -0.214], 0.012, mink)
    face.oval([s * 0.306, 0.399, -0.066], [0.062, 0.017, 0.029], '#ef9774', 10)
    for (let j = 0; j < 3; j++) {
      const z = -0.131 + 0.031 * j
      face.beam(
        [s * 0.188, 0.478, z],
        [s * (0.414 - j * 0.019), 0.411, z + (j - 1) * 0.07],
        0.0068,
        CREAM,
      )
    }
    paws.oval([s * 0.286, 0.016, -0.034], [0.146, 0.128, 0.284], mink, 14, [0.39, -s * 0.436, 0])
    paws.oval([s * 0.178, 0.097, 0.134], [0.121, 0.094, 0.118], seal, 12)
    for (let j = 0; j < 3; j++) {
      paws.oval([s * (0.127 + 0.036 * j), 0.161, 0.178], [0.026, 0.03, 0.044], gold, 9)
    }
    flippers.oval([s * 0.199, 0.005, -0.127], [0.147, 0.151, 0.276], mink, 12, [-0.142, -s * 0.26, 0])
    flippers.oval([s * 0.276, 0.063, -0.312], [0.152, 0.073, 0.198], seal, 14, [-0.534, -s * 0.31, 0])
    for (let j = 0; j < 3; j++) {
      flippers.oval([s * (0.177 + j * 0.092), 0.147, -0.434], [0.056, 0.037, 0.094], tints(j), 8, [
        -0.41,
        -s * 0.22,
        0,
      ])
    }
  }
  face.oval([0, 0.523, -0.118], [0.089, 0.054, 0.059], nose, 10)
  face.oval([-0.025, 0.568, -0.117], 0.018, '#b5b8b9', 8)
  // Shell with radiating oyster ridges.
  paws.oval([0, 0.074, 0.111], [0.164, 0.068, 0.159], '#ec7760')
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.375
    paws.oval(
      [0.083 * Math.sin(a), 0.123, 0.082 + 0.072 * Math.cos(a)],
      [0.042, 0.039, 0.124],
      i % 2 ? '#ffb085' : '#ffdd9e',
      10,
      a,
    )
  }
  const head = face.mesh(mat),
    hands = paws.mesh(mat),
    feet = flippers.mesh(mat)
  root.add(body.mesh(mat), head, hands, feet)
  head.position.set(0, 0.236, 0.616)
  feet.position.set(0, 0.042, -0.677)
  return {
    root,
    update(k: Otter) {
      root.position.set(k.x, k.y, k.z)
      root.rotation.set(-0.018, k.yaw, k.roll, 'YXZ')
      root.scale.setScalar(k.scale)
      head.rotation.set(0.173 + 0.086 * k.paw, k.turn, -k.roll * 0.631, 'YXZ')
      hands.position.set(0, 0.382 + 0.096 * k.paw, -0.174 + 0.113 * k.paw)
      hands.rotation.x = -0.14 - k.paw * 0.343
      feet.rotation.x = k.kick * 0.874
      feet.rotation.y = k.kick * 0.637
    },
  }
}
function tints(j: number) {
  return j % 2 ? '#9a6445' : '#77452d'
}
