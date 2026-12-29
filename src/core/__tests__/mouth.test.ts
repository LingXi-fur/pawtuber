import { describe, expect, it } from 'vitest'
import {
  createDefaultConfig, decodePresetFromToken, encodePresetToToken, EXPRESSION_OPTIONS,
  MOUTH_OPTIONS, sanitizeAvatarConfig, SPECIES_OPTIONS,
} from '../avatarConfig'
import { mouthPose } from '../mouth'

describe('muzzle and jaw', () => {
  it('gives eight species eight distinct upper lips at rest and in speech', () => {
    const poses = SPECIES_OPTIONS.map(sp => mouthPose(sp.id, 'auto', 'normal', 0))
    expect(new Set(poses.map(m => m.lip)).size).toBe(8)
    SPECIES_OPTIONS.forEach((sp, i) => {
      const talk = mouthPose(sp.id, 'auto', 'normal', .9)
      expect(talk.lip).toBe(poses[i].lip)
      expect(talk.jaw).not.toBe(poses[i].jaw)
    })
  })
  it('keeps styles in share tokens and reads old ones as species defaults', () => {
    const config = createDefaultConfig()
    for (const style of MOUTH_OPTIONS) {
      const choice = { ...config, mouthStyle: style.id }
      expect(decodePresetFromToken(encodePresetToToken(choice))).toEqual(choice)
    }
    expect(sanitizeAvatarConfig({ species: 'wolf' }).mouthStyle).toBe('auto')
    expect(sanitizeAvatarConfig({ mouthStyle: 'typo' as never }).mouthStyle).toBe('auto')
  })
  it('avoids invalid geometry for every expression and style', () => {
    for (const sp of SPECIES_OPTIONS) for (const exp of EXPRESSION_OPTIONS) for (const m of MOUTH_OPTIONS) {
      const pose = mouthPose(sp.id, m.id, exp.id, Number.NaN)
      expect(JSON.stringify(pose)).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
})
