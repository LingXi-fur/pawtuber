export type SpeciesId =
  | 'fox'
  | 'wolf'
  | 'cat'
  | 'bunny'
  | 'dragon'
  | 'shiba'
  | 'snowleopard'
  | 'redpanda'

export type AccessoryId = 'none' | 'scarf' | 'headphones' | 'sunglasses' | 'bow' | 'bell-collar'

export type DeskPropId = 'keyboard' | 'camera' | 'tablet' | 'gamepad' | 'boba'

export type ExpressionId = 'normal' | 'happy' | 'blush' | 'shocked' | 'smug' | 'sleepy'

export const MOUTH_OPTIONS = [
  { id: 'auto', zh: '随物种', en: 'Species' },
  { id: 'smile', zh: '弯弯笑', en: 'Smile' },
  { id: 'blep', zh: '吐舌', en: 'Blep' },
  { id: 'grin', zh: '露牙', en: 'Fangs' },
  { id: 'surprise', zh: '圆嘴', en: 'Round' },
  { id: 'pout', zh: '嘟嘴', en: 'Pout' },
] as const
export type MouthStyle = typeof MOUTH_OPTIONS[number]['id']

export type StageBgId = 'studio-dark' | 'cream-desk' | 'greenscreen' | 'bluescreen' | 'transparent'

export interface FursonaAvatarConfig {
  name: string
  species: SpeciesId
  mouthStyle: MouthStyle
  primaryColor: string
  secondaryColor: string
  earInnerColor: string
  leftEyeColor: string
  rightEyeColor: string
  noseColor: string
  accentColor: string
  accessory: AccessoryId
  deskProp: DeskPropId
  showCheekTufts: boolean
  showBlush: boolean
  showNameplate: boolean
}

export interface FursonaPreset {
  id: string
  zhName: string
  enName: string
  emoji: string
  config: FursonaAvatarConfig
}

export const SPECIES_OPTIONS: Array<{ id: SpeciesId; emoji: string; zh: string; en: string }> = [
  { id: 'fox', emoji: '🦊', zh: '狐狸', en: 'Fox' },
  { id: 'wolf', emoji: '🐺', zh: '狼', en: 'Wolf' },
  { id: 'snowleopard', emoji: '🐆', zh: '雪豹', en: 'Snow Leopard' },
  { id: 'redpanda', emoji: '🐼', zh: '小熊猫', en: 'Red Panda' },
  { id: 'shiba', emoji: '🐕', zh: '柴犬', en: 'Shiba' },
  { id: 'cat', emoji: '🐱', zh: '猫猫', en: 'Cat' },
  { id: 'bunny', emoji: '🐰', zh: '兔兔', en: 'Bunny' },
  { id: 'dragon', emoji: '🐉', zh: '龙龙', en: 'Dragon' },
]

export const ACCESSORY_OPTIONS: Array<{ id: AccessoryId; emoji: string; zh: string; en: string }> = [
  { id: 'none', emoji: '✨', zh: '无配饰', en: 'None' },
  { id: 'scarf', emoji: '🧣', zh: '条纹围巾', en: 'Scarf' },
  { id: 'headphones', emoji: '🎧', zh: '头戴耳机', en: 'Headphones' },
  { id: 'sunglasses', emoji: '🕶️', zh: '酷炫墨镜', en: 'Shades' },
  { id: 'bow', emoji: '🎀', zh: '蝴蝶结', en: 'Ribbon Bow' },
  { id: 'bell-collar', emoji: '🔔', zh: '铃铛项圈', en: 'Bell Collar' },
]

export const DESK_PROP_OPTIONS: Array<{ id: DeskPropId; emoji: string; zh: string; en: string }> = [
  { id: 'keyboard', emoji: '⌨️', zh: '机械键盘', en: 'Keyboard' },
  { id: 'camera', emoji: '📸', zh: '单反相机', en: 'DSLR Camera' },
  { id: 'tablet', emoji: '🎨', zh: '数位板画笔', en: 'Drawing Tablet' },
  { id: 'gamepad', emoji: '🎮', zh: '游戏手柄', en: 'Gamepad' },
  { id: 'boba', emoji: '🧋', zh: '兽聚奶茶', en: 'Boba & Pin' },
]

export const EXPRESSION_OPTIONS: Array<{
  id: ExpressionId
  keyHint: string
  emoji: string
  zh: string
  en: string
}> = [
  { id: 'normal', keyHint: '1', emoji: '😊', zh: '元气', en: 'Normal' },
  { id: 'happy', keyHint: '2', emoji: '✨', zh: '星星眼', en: 'Sparkle' },
  { id: 'blush', keyHint: '3', emoji: '😳', zh: '害羞', en: 'Blush' },
  { id: 'shocked', keyHint: '4', emoji: '😲', zh: '震惊', en: 'Shocked' },
  { id: 'smug', keyHint: '5', emoji: '😎', zh: '得意', en: 'Smug' },
  { id: 'sleepy', keyHint: '6', emoji: '💤', zh: '困困', en: 'Sleepy' },
]

export const FURSONA_PRESETS: FursonaPreset[] = [
  {
    id: 'arctic-fox',
    zhName: '白茶毛摄狐',
    enName: 'Arctic Photo Fox',
    emoji: '❄️',
    config: {
      name: '白茶狐',
      species: 'fox',
      primaryColor: '#F4F6FA',
      secondaryColor: '#FFFFFF',
      earInnerColor: '#F7C6D4',
      leftEyeColor: '#38BDF8',
      rightEyeColor: '#F59E0B',
      noseColor: '#334155',
      accentColor: '#38BDF8',
      accessory: 'scarf',
      deskProp: 'camera',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'shiba-coder',
    zhName: '炽焰码农柴',
    enName: 'Coder Shiba',
    emoji: '🔥',
    config: {
      name: '阿柴',
      species: 'shiba',
      primaryColor: '#E59546',
      secondaryColor: '#FFF5E1',
      earInnerColor: '#F6B8A8',
      leftEyeColor: '#1E293B',
      rightEyeColor: '#1E293B',
      noseColor: '#292524',
      accentColor: '#F59E0B',
      accessory: 'headphones',
      deskProp: 'keyboard',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'cyber-wolf',
    zhName: '赛博电竞狼',
    enName: 'Cyber Gamer Wolf',
    emoji: '🌌',
    config: {
      name: '星云狼',
      species: 'wolf',
      primaryColor: '#334155',
      secondaryColor: '#CBD5E1',
      earInnerColor: '#C084FC',
      leftEyeColor: '#22D3EE',
      rightEyeColor: '#F472B6',
      noseColor: '#0F172A',
      accentColor: '#8B5CF6',
      accessory: 'sunglasses',
      deskProp: 'gamepad',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: false,
      showNameplate: true,
    },
  },
  {
    id: 'sakura-bunny',
    zhName: '奶糖画师兔',
    enName: 'Artist Sakura Bunny',
    emoji: '🍓',
    config: {
      name: '奶糖兔',
      species: 'bunny',
      primaryColor: '#FFF1F5',
      secondaryColor: '#FFFFFF',
      earInnerColor: '#F48FB1',
      leftEyeColor: '#EC4899',
      rightEyeColor: '#EC4899',
      noseColor: '#F472B6',
      accentColor: '#F472B6',
      accessory: 'bow',
      deskProp: 'tablet',
      mouthStyle: 'auto',
      showCheekTufts: false,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'mint-dragon',
    zhName: '薄荷奶茶龙',
    enName: 'Mint Boba Dragon',
    emoji: '🐉',
    config: {
      name: '青柠龙',
      species: 'dragon',
      primaryColor: '#5EEAD4',
      secondaryColor: '#ECFEFF',
      earInnerColor: '#FDE047',
      leftEyeColor: '#0284C7',
      rightEyeColor: '#10B981',
      noseColor: '#0F766E',
      accentColor: '#F59E0B',
      accessory: 'bell-collar',
      deskProp: 'boba',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'ginger-cat',
    zhName: '元气橘猫猫',
    enName: 'Ginger Cat',
    emoji: '🐱',
    config: {
      name: '橘子酱',
      species: 'cat',
      primaryColor: '#FB923C',
      secondaryColor: '#FFFBEB',
      earInnerColor: '#FDA4AF',
      leftEyeColor: '#16A34A',
      rightEyeColor: '#16A34A',
      noseColor: '#FB7185',
      accentColor: '#EF4444',
      accessory: 'bell-collar',
      deskProp: 'keyboard',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'cloud-leopard',
    zhName: '云绒雪豹',
    enName: 'Cloud Snow Leopard',
    emoji: '🐆',
    config: {
      name: '云绒雪豹',
      species: 'snowleopard',
      primaryColor: '#E2E8F0',
      secondaryColor: '#F8FAFC',
      earInnerColor: '#FBCFE8',
      leftEyeColor: '#38BDF8',
      rightEyeColor: '#38BDF8',
      noseColor: '#475569',
      accentColor: '#38BDF8',
      accessory: 'scarf',
      deskProp: 'boba',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
  {
    id: 'cozy-redpanda',
    zhName: '团子小熊猫',
    enName: 'Cozy Red Panda',
    emoji: '🐼',
    config: {
      name: '小团子',
      species: 'redpanda',
      primaryColor: '#D46028',
      secondaryColor: '#FFF7ED',
      earInnerColor: '#FFFFFF',
      leftEyeColor: '#1E293B',
      rightEyeColor: '#1E293B',
      noseColor: '#292524',
      accentColor: '#F59E0B',
      accessory: 'bell-collar',
      deskProp: 'camera',
      mouthStyle: 'auto',
      showCheekTufts: true,
      showBlush: true,
      showNameplate: true,
    },
  },
]

export function createDefaultConfig(): FursonaAvatarConfig {
  return { ...FURSONA_PRESETS[0].config }
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

const VALID_SPECIES = new Set<SpeciesId>([
  'fox',
  'wolf',
  'cat',
  'bunny',
  'dragon',
  'shiba',
  'snowleopard',
  'redpanda',
])
const VALID_ACCESSORIES = new Set<AccessoryId>([
  'none',
  'scarf',
  'headphones',
  'sunglasses',
  'bow',
  'bell-collar',
])
const VALID_PROPS = new Set<DeskPropId>(['keyboard', 'camera', 'tablet', 'gamepad', 'boba'])

function safeColor(val: unknown, fallback: string): string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback
}

export function sanitizeAvatarConfig(raw: Partial<FursonaAvatarConfig>): FursonaAvatarConfig {
  const base = createDefaultConfig()
  return {
    name: typeof raw.name === 'string' ? raw.name.slice(0, 24) : base.name,
    species: VALID_SPECIES.has(raw.species as SpeciesId) ? (raw.species as SpeciesId) : base.species,
    mouthStyle: MOUTH_OPTIONS.find(option => option.id === raw.mouthStyle)?.id ?? 'auto',
    primaryColor: safeColor(raw.primaryColor, base.primaryColor),
    secondaryColor: safeColor(raw.secondaryColor, base.secondaryColor),
    earInnerColor: safeColor(raw.earInnerColor, base.earInnerColor),
    leftEyeColor: safeColor(raw.leftEyeColor, base.leftEyeColor),
    rightEyeColor: safeColor(raw.rightEyeColor, base.rightEyeColor),
    noseColor: safeColor(raw.noseColor, base.noseColor),
    accentColor: safeColor(raw.accentColor, base.accentColor),
    accessory: VALID_ACCESSORIES.has(raw.accessory as AccessoryId)
      ? (raw.accessory as AccessoryId)
      : base.accessory,
    deskProp: VALID_PROPS.has(raw.deskProp as DeskPropId)
      ? (raw.deskProp as DeskPropId)
      : base.deskProp,
    showCheekTufts: typeof raw.showCheekTufts === 'boolean' ? raw.showCheekTufts : base.showCheekTufts,
    showBlush: typeof raw.showBlush === 'boolean' ? raw.showBlush : base.showBlush,
    showNameplate: typeof raw.showNameplate === 'boolean' ? raw.showNameplate : base.showNameplate,
  }
}

/**
 * Encode avatar configuration into a compact URL-safe token for OBS Browser Source & friend sharing.
 */
export function encodePresetToToken(config: FursonaAvatarConfig): string {
  return toBase64Url(JSON.stringify(config))
}

/**
 * Decode a URL-safe preset token back into a sanitized FursonaAvatarConfig.
 */
export function decodePresetFromToken(token: string): FursonaAvatarConfig | null {
  try {
    if (!token || token.length > 4096) return null
    const json = fromBase64Url(token.trim())
    const parsed = JSON.parse(json) as Partial<FursonaAvatarConfig>
    if (!parsed || typeof parsed !== 'object') return null
    return sanitizeAvatarConfig(parsed)
  } catch {
    return null
  }
}

/**
 * Build a clean OBS Browser Source or friend-shareable URL with optional stage/background params.
 */
export function buildShareableStageUrl(
  baseUrl: string,
  config: FursonaAvatarConfig,
  options: { stageMode?: boolean; bg?: StageBgId } = {},
): string {
  const url = new URL(baseUrl)
  if (options.stageMode) {
    url.searchParams.set('stage', '1')
  } else {
    url.searchParams.delete('stage')
  }
  if (options.bg) {
    url.searchParams.set('bg', options.bg)
  }
  url.hash = `p=${encodePresetToToken(config)}`
  return url.toString()
}

/**
 * Generate a fun, harmonious random fursona combination.
 */
export function generateRandomFursona(): FursonaAvatarConfig {
  const palettes = [
    { p: '#F4F6FA', s: '#FFFFFF', e: '#F7C6D4', a: '#38BDF8', n: '#334155' },
    { p: '#E59546', s: '#FFF5E1', e: '#F6B8A8', a: '#F59E0B', n: '#292524' },
    { p: '#A5B4FC', s: '#EEF2FF', e: '#F9A8D4', a: '#6366F1', n: '#312E81' },
    { p: '#6EE7B7', s: '#ECFDF5', e: '#FDE68A', a: '#10B981', n: '#065F46' },
    { p: '#F9A8D4', s: '#FFF1F2', e: '#FDE047', a: '#EC4899', n: '#9D174D' },
    { p: '#475569', s: '#E2E8F0', e: '#93C5FD', a: '#0EA5E9', n: '#0F172A' },
    { p: '#D97706', s: '#FEF3C7', e: '#FDBA74', a: '#DC2626', n: '#451A03' },
  ]
  const eyeColors = ['#38BDF8', '#F59E0B', '#EC4899', '#10B981', '#8B5CF6', '#EF4444', '#1E293B']
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const pal = pick(palettes)
  const leftEye = pick(eyeColors)
  const rightEye = Math.random() < 0.45 ? pick(eyeColors) : leftEye

  return {
    name: pick(['星野狐', '棉花狼', '布丁柴', '波子龙', '糯米兔', '可可猫']),
    species: pick(SPECIES_OPTIONS).id,
    mouthStyle: 'auto',
    primaryColor: pal.p,
    secondaryColor: pal.s,
    earInnerColor: pal.e,
    leftEyeColor: leftEye,
    rightEyeColor: rightEye,
    noseColor: pal.n,
    accentColor: pal.a,
    accessory: pick(ACCESSORY_OPTIONS).id,
    deskProp: pick(DESK_PROP_OPTIONS).id,
    showCheekTufts: Math.random() > 0.25,
    showBlush: Math.random() > 0.2,
    showNameplate: true,
  }
}
