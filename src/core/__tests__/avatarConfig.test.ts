import { describe, expect, it } from 'vitest'
import {
  buildShareableStageUrl,
  createDefaultConfig,
  decodePresetFromToken,
  encodePresetToToken,
  FURSONA_PRESETS,
  generateRandomFursona,
  sanitizeAvatarConfig,
} from '../avatarConfig'

describe('PawTuber avatarConfig (预设分享编码 / OBS链接生成 / 随机捏脸校验)', () => {
  it('provides 8 distinct built-in fursona presets including snow leopard & red panda', () => {
    expect(FURSONA_PRESETS.length).toBe(8)
    const species = new Set(FURSONA_PRESETS.map((p) => p.config.species))
    expect(species.size).toBe(8)
    expect(species.has('snowleopard')).toBe(true)
    expect(species.has('redpanda')).toBe(true)
  })

  it('round-trips Chinese fursona configs cleanly through URL-safe preset tokens', () => {
    const cfg = createDefaultConfig()
    cfg.name = '雪境异瞳白狐'
    cfg.species = 'dragon'
    cfg.leftEyeColor = '#22D3EE'
    cfg.rightEyeColor = '#F472B6'
    cfg.deskProp = 'tablet'

    const token = encodePresetToToken(cfg)
    expect(token).not.toContain('+')
    expect(token).not.toContain('/')
    expect(token).not.toContain('=')

    const decoded = decodePresetFromToken(token)
    expect(decoded).toEqual(cfg)
  })

  it('rejects malformed tokens and sanitizes invalid color/enum fields safely', () => {
    expect(decodePresetFromToken('')).toBeNull()
    expect(decodePresetFromToken('!!!not-valid-base64!!!')).toBeNull()

    const sanitized = sanitizeAvatarConfig({
      name: '测试'.repeat(20),
      species: 'invalid-species' as never,
      primaryColor: 'not-a-hex',
      leftEyeColor: '#12AB34',
    })
    expect(sanitized.name.length).toBeLessThanOrEqual(24)
    expect(sanitized.species).toBe('fox')
    expect(sanitized.primaryColor).toBe('#F4F6FA')
    expect(sanitized.leftEyeColor).toBe('#12AB34')
  })

  it('builds valid OBS Browser Source stage URLs with preset hash', () => {
    const cfg = createDefaultConfig()
    const url = buildShareableStageUrl('https://lingxi-fur.github.io/pawtuber/', cfg, {
      stageMode: true,
      bg: 'transparent',
    })
    const parsed = new URL(url)
    expect(parsed.searchParams.get('stage')).toBe('1')
    expect(parsed.searchParams.get('bg')).toBe('transparent')
    expect(parsed.hash.startsWith('#p=')).toBe(true)

    const token = parsed.hash.slice(3)
    expect(decodePresetFromToken(token)).toEqual(cfg)
  })

  it('generates valid randomized fursona configs', () => {
    for (let i = 0; i < 10; i++) {
      const rnd = generateRandomFursona()
      expect(rnd.primaryColor).toMatch(/^#[0-9A-F]{6}$/i)
      expect(rnd.leftEyeColor).toMatch(/^#[0-9A-F]{6}$/i)
      expect(rnd.name.length).toBeGreaterThan(0)
    }
  })
})
