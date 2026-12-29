import type { ExpressionId, MouthStyle, SpeciesId } from './avatarConfig'

interface Shape {
  lip: string
  left: string
  depth: number
  detail?: string
  teeth?: string
  tongue?: string
}

const forms: Record<SpeciesId | Exclude<MouthStyle, 'auto'>, Shape> = {
  fox: {
    lip: 'M-26 -1 Q-14 12 1 5 Q16 10 27 -5', left: '-26 -1', depth: 8,
    detail: 'M24 -5 L30 -5',
  },
  wolf: {
    lip: 'M-29 -2 Q-12 7 0 4 Q12 7 29 -2', left: '-29 -2', depth: 7,
    teeth: 'M-23 2 Q-22 11 -18 15 L-13 5 M13 5 L18 15 Q22 11 23 2',
  },
  cat: {
    lip: 'M-20 0 Q-10 16 0 0 Q10 16 20 0', left: '-20 0', depth: 10,
    detail: 'M0 -8 V0',
  },
  bunny: {
    lip: 'M-14 2 Q-8 9 0 3 Q8 9 14 2', left: '-14 2', depth: 7,
    detail: 'M0 -8 V2', teeth: 'M-8 6 V15 Q-7 18 0 16 Q7 18 8 15 V6 L0 4 Z M0 5 V16',
  },
  dragon: {
    lip: 'M-30 2 L-10 6 L0 2 L9 5 L28 -4', left: '-30 2', depth: 8,
    teeth: 'M9 6 L18 18 L21 0 Z M-22 4 L-17 13 L-12 6',
  },
  shiba: {
    lip: 'M-27 -3 Q0 4 27 -3', left: '-27 -3', depth: 20,
    tongue: 'M-12 11 Q0 6 12 11 V17 C12 31 -12 31 -12 17 Z',
  },
  snowleopard: {
    lip: 'M-25 1 C-23 13 -5 13 0 1 C5 13 23 13 25 1', left: '-25 1', depth: 11,
    teeth: 'M-22 8 L-16 17 L-10 10 M10 10 L16 17 L22 8',
    detail: 'M0 -7 V1',
  },
  redpanda: {
    lip: 'M-18 -1 Q-10 8 0 3 Q10 8 18 -1', left: '-18 -1', depth: 7,
    tongue: 'M-4 5 L-3 12 C-1 22 14 19 12 10 L10 5 Z',
  },
  smile: { lip: 'M-24 -2 Q0 19 24 -2', left: '-24 -2', depth: 10 },
  blep: {
    lip: 'M-18 1 Q0 9 18 1', left: '-18 1', depth: 6,
    tongue: 'M-9 5 V14 C-9 28 9 28 9 14 V5 Z', detail: 'M0 7 V12',
  },
  grin: {
    lip: 'M-28 -1 Q0 7 28 -1', left: '-28 -1', depth: 20,
    teeth: 'M-22 1 L-15 13 L-10 3 L10 3 L15 13 L22 1 Q0 6 -22 1Z',
  },
  surprise: { lip: 'M-11 7 C-12 -10 12 -10 11 7', left: '-11 7', depth: 24 },
  pout: { lip: 'M-15 8 Q0 -4 15 8', left: '-15 8', depth: 8, detail: 'M-4 13 H4' },
}

// The upper lip is the same path at rest and while speaking. Only the jaw moves.
export function mouthPose(species: SpeciesId, style: MouthStyle, exp: ExpressionId, level: number) {
  const kind = style === 'auto' ? (exp === 'shocked' ? 'surprise' : species) : style
  const form = forms[kind]
  const energy = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0))
  const open = Math.max(energy, exp === 'happy' ? .55 : exp === 'shocked' ? .8 : 0)
  const depth = Math.round(form.depth + (34 - form.depth) * open)
  const filled = open > .03 || form.depth >= 20
  const span = kind === 'surprise' ? 12 : 19
  const jaw = filled ? form.lip + ' C' + span + ' ' + depth + ' -' + span + ' ' + depth + ' ' + form.left + ' Z' : ''
  const accent = open > .38 && !form.tongue && kind !== 'surprise' && kind !== 'pout'
    ? 'M-7 ' + Math.round(depth * .57) + ' q7 -4 14 0 q-7 6 -14 0 Z' : ''
  const transform = exp === 'smug' ? 'rotate(-11)' : exp === 'blush' ? 'scale(.78 .87)'
    : exp === 'happy' ? 'scale(1.12 1.04)' : exp === 'sleepy' ? 'scale(.8 .65)' : ''
  return { ...form, jaw, accent, kind, transform }
}
