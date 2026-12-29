<script setup lang="ts">
import {
  Camera,
  Check,
  Copy,
  Dices,
  Download,
  ExternalLink,
  Globe,
  ImagePlus,
  Link2,
  Maximize2,
  MessageCircle,
  Mic,
  MicOff,
  Minimize2,
  Package,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-vue-next'
import { computed, h, render, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import FursonaSvgCanvas, { type FloatingParticle } from './components/FursonaSvgCanvas.vue'
import PngTuberStage, { type CustomPngSlots } from './components/PngTuberStage.vue'
import {
  ACCESSORY_OPTIONS,
  buildShareableStageUrl,
  createDefaultConfig,
  decodePresetFromToken,
  DESK_PROP_OPTIONS,
  EXPRESSION_OPTIONS,
  FURSONA_PRESETS,
  generateRandomFursona,
  MOUTH_OPTIONS,
  sanitizeAvatarConfig,
  SPECIES_OPTIONS,
  type ExpressionId,
  type FursonaAvatarConfig,
  type StageBgId,
} from './core/avatarConfig'
import { playPawSound } from './core/soundSynth'
import { exportSvgElementToPngBlob } from './core/stickerExporter'
import { useLocale } from './i18n'

const { t, isZh, toggleLocale } = useLocale()

const STORAGE_KEY = 'pawtuber:config:v1'
const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`
const REPO_URL = 'https://github.com/LingXi-fur/pawtuber'
const DISCUSSIONS_URL = `${REPO_URL}/discussions`
const FEEDBACK_URL = 'https://lingxi-fur.github.io/?app=pawtuber#feedback'
const HUB_URL = 'https://lingxi-fur.github.io/'

type AvatarMode = 'vector' | 'pngtuber'
type PanelTab = 'customize' | 'pngtuber' | 'obs'

function loadInitialState(): {
  config: FursonaAvatarConfig
  stageMode: boolean
  bg: StageBgId
} {
  let config = createDefaultConfig()
  let stageMode = false
  let bg: StageBgId = 'studio-dark'

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    if (params.get('stage') === '1') stageMode = true
    const paramBg = params.get('bg') as StageBgId | null
    if (
      paramBg &&
      ['studio-dark', 'cream-desk', 'greenscreen', 'bluescreen', 'transparent'].includes(paramBg)
    ) {
      bg = paramBg
    }

    const hashMatch = window.location.hash.match(/p=([A-Za-z0-9_-]+)/)
    if (hashMatch?.[1]) {
      const decoded = decodePresetFromToken(hashMatch[1])
      if (decoded) config = decoded
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<FursonaAvatarConfig>
          config = sanitizeAvatarConfig(parsed)
        }
      } catch {
        // ignore storage error
      }
    }
  }
  return { config, stageMode, bg }
}

const init = loadInitialState()
const config = reactive<FursonaAvatarConfig>({ ...init.config })
const stageMode = ref(init.stageMode)
const stageBg = ref<StageBgId>(init.bg)
const avatarMode = ref<AvatarMode>('vector')
const activeTab = ref<PanelTab>('customize')

const expression = ref<ExpressionId>('normal')
const leftPawDown = ref(false)
const rightPawDown = ref(false)
const isBlinking = ref(false)
const cameraFlash = ref(false)
const boopActive = ref(false)
const soundEnabled = ref(false)
const tapCount = ref(0)
const boopCount = ref(0)
const lookX = ref(0)
const lookY = ref(0)

// Voice / Mic state
const micEnabled = ref(false)
const micError = ref('')
const micThreshold = ref(0.08)
const micLevel = ref(0)
const simulateTalking = ref(false)
const pendingMic = ref(false)
const testLevel = ref(0)
const exportError = ref('')
const copyFallback = ref('')
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

// Custom PNGTuber uploaded local object URLs
const pngSlots = reactive<CustomPngSlots>({
  idleUrl: null,
  talkUrl: null,
  blinkUrl: null,
  actionUrl: null,
})

// UI feedback
const particles = ref<FloatingParticle[]>([])
const copiedKind = ref<'' | 'obs' | 'share'>('')
const isExportingPack = ref(false)
const mascotCanvasRef = ref<InstanceType<typeof FursonaSvgCanvas> | null>(null)

const effectiveMouthOpen = computed(() => {
  if (simulateTalking.value) {
    return testLevel.value
  }
  if (!micEnabled.value) return 0
  if (micLevel.value < micThreshold.value) return 0
  return Math.min(1, (micLevel.value - micThreshold.value) / (0.45 - micThreshold.value * 0.5))
})

const isTalking = computed(() => simulateTalking.value || effectiveMouthOpen.value > 0.12)

const stageBgClass = computed(() => {
  switch (stageBg.value) {
    case 'transparent':
      return stageMode.value
        ? 'bg-transparent'
        : 'bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:16px_16px] bg-stone-100'
    case 'greenscreen':
      return 'bg-[#00FF00]'
    case 'bluescreen':
      return 'bg-[#0000FF]'
    case 'cream-desk':
      return 'bg-gradient-to-b from-amber-50 via-orange-50/40 to-stone-100'
    default:
      return 'bg-gradient-to-b from-zinc-900 via-zinc-950 to-slate-950'
  }
})

watch(
  () => ({ ...config }),
  (val) => {
    if (stageMode.value) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // ignore
    }
  },
  { deep: true },
)

watch(
  [stageMode, stageBg],
  ([isStage, bg]) => {
    if (typeof document === 'undefined') return
    if (isStage && bg === 'transparent') {
      document.documentElement.classList.add('stage-transparent')
    } else {
      document.documentElement.classList.remove('stage-transparent')
    }
  },
  { immediate: true },
)

// Floating Particle helper
let particleSeq = 1
function spawnParticle(text: string, x: number, y: number, color: string) {
  const id = particleSeq++
  particles.value.push({ id, text, x, y, color })
  setTimeout(() => {
    particles.value = particles.value.filter((p) => p.id !== id)
  }, 620)
}

let lastPawSide: 'left' | 'right' = 'right'
let leftTimer: ReturnType<typeof setTimeout> | null = null
let rightTimer: ReturnType<typeof setTimeout> | null = null
let flashTimer: ReturnType<typeof setTimeout> | null = null
let boopTimer: ReturnType<typeof setTimeout> | null = null

function triggerPawTap(preferredSide?: 'left' | 'right', keyLabel?: string) {
  const side = preferredSide ?? (lastPawSide === 'left' ? 'right' : 'left')
  lastPawSide = side
  tapCount.value++

  if (side === 'left') {
    leftPawDown.value = true
    if (leftTimer) clearTimeout(leftTimer)
    leftTimer = setTimeout(() => (leftPawDown.value = false), 130)
  } else {
    rightPawDown.value = true
    if (rightTimer) clearTimeout(rightTimer)
    rightTimer = setTimeout(() => (rightPawDown.value = false), 130)
  }

  if (config.deskProp === 'camera') {
    cameraFlash.value = true
    if (flashTimer) clearTimeout(flashTimer)
    flashTimer = setTimeout(() => (cameraFlash.value = false), 140)
  }

  if (soundEnabled.value) {
    playPawSound(config.deskProp)
  }

  const px = side === 'left' ? 165 + Math.random() * 55 : 380 + Math.random() * 55
  const py = 330 - Math.random() * 40
  const symbol =
    config.deskProp === 'camera'
      ? '📸'
      : config.deskProp === 'tablet'
        ? '✨'
        : config.deskProp === 'boba'
          ? '💛'
          : config.deskProp === 'gamepad'
            ? '⚡'
            : keyLabel || '🐾'
  spawnParticle(symbol, px, py, config.accentColor)
}

function triggerBoop() {
  boopCount.value++
  boopActive.value = true
  if (boopTimer) clearTimeout(boopTimer)
  boopTimer = setTimeout(() => (boopActive.value = false), 520)
  if (soundEnabled.value) playPawSound('boop')
  spawnParticle('💕 Boop!', 300 + (Math.random() * 60 - 30), 175, '#FB7185')
}

// Microphone Web Audio Analyzer (100% browser-local)
let micStream: MediaStream | null = null
let micCtx: AudioContext | null = null
let micRafId = 0
let micVersion = 0

async function toggleMic() {
  if (micEnabled.value || pendingMic.value) {
    stopMic()
    return
  }
  micError.value = ''
  const request = ++micVersion
  pendingMic.value = true
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (request !== micVersion || document.hidden) {
      stream.getTracks().forEach(track => track.stop())
      return
    }
    micStream = stream
    stream.getAudioTracks()[0]?.addEventListener('ended', () => {
      if (request === micVersion) stopMic()
    }, { once: true })
    pendingMic.value = false
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    micCtx = new Ctor()
    const source = micCtx.createMediaStreamSource(micStream)
    const analyser = micCtx.createAnalyser()
    analyser.fftSize = 256
    source.connect(analyser)
    const data = new Uint8Array(analyser.fftSize)
    micEnabled.value = true

    let last = -100
    const poll = (now = performance.now()) => {
      if (!micEnabled.value || request !== micVersion) return
      if (now - last < 32) {
        micRafId = requestAnimationFrame(poll)
        return
      }
      last = now
      analyser.getByteTimeDomainData(data)
      let sum = 0
      for (let i = 0; i < data.length; i++) {
        const norm = (data[i] - 128) / 128
        sum += norm * norm
      }
      const rms = Math.sqrt(sum / data.length)
      micLevel.value = Math.min(1, rms * 2.4)
      micRafId = requestAnimationFrame(poll)
    }
    poll()
  } catch {
    if (request !== micVersion) return
    micError.value = t(
      '未能获取麦克风权限（请在浏览器地址栏允许麦克风，音频仅本地分析绝不上传）',
      'Microphone permission denied. Audio is analyzed locally only.',
    )
    stopMic()
  }
}

function stopMic() {
  micVersion++
  pendingMic.value = false
  micEnabled.value = false
  micLevel.value = 0
  if (micRafId) cancelAnimationFrame(micRafId)
  micRafId = 0
  if (micStream) {
    micStream.getTracks().forEach((tr) => tr.stop())
    micStream = null
  }
  if (micCtx) {
    void micCtx.close().catch(() => {})
    micCtx = null
  }
}

let talkTimer = 0
function stopTest() {
  clearTimeout(talkTimer)
  simulateTalking.value = false
  testLevel.value = 0
}
function triggerTestTalk() {
  stopTest()
  const levels = [.3, .65, .85, .42, .18, .32, .92, .65, .45, .23, .18, .58, .92, .58, .34, .18]
  simulateTalking.value = true
  function next() {
    testLevel.value = levels.shift() || 0
    if (!testLevel.value) return stopTest()
    talkTimer = window.setTimeout(next, 100)
  }
  next()
}

// Natural Periodic Blinking & Cursor Tracking
let blinkInterval: ReturnType<typeof setInterval> | null = null
let blinkRelease: ReturnType<typeof setTimeout> | null = null

function onPointerMove(e: MouseEvent) {
  if (motion.matches || document.hidden) return
  const nx = (e.clientX / window.innerWidth) * 2 - 1
  const ny = (e.clientY / window.innerHeight) * 2 - 1
  lookX.value = Math.max(-1, Math.min(1, nx))
  lookY.value = Math.max(-1, Math.min(1, ny))
}

function onGlobalKeydown(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null
  const isTypingInForm =
    target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')

  if (e.key === 'Escape' && stageMode.value) {
    stageMode.value = false
    return
  }

  if (isTypingInForm) {
    // Still let the mascot playfully tap its paws while you type a name!
    if (!e.repeat) triggerPawTap(undefined, '🐾')
    return
  }

  // Hotkeys 1..6 switch expression
  const expIdx = ['1', '2', '3', '4', '5', '6'].indexOf(e.key)
  if (expIdx >= 0) {
    expression.value = EXPRESSION_OPTIONS[expIdx].id
    return
  }

  if (!e.repeat) {
    const label = e.key.length === 1 ? e.key.toUpperCase() : e.key === ' ' ? 'SPACE' : '🐾'
    triggerPawTap(undefined, label)
  }
}

function showPreview() {
  window.scrollTo({ top: 0, behavior: 'instant' })
}

function applyPreset(presetConfig: FursonaAvatarConfig) {
  Object.assign(config, presetConfig)
  avatarMode.value = 'vector'
}

function randomizeMascot() {
  Object.assign(config, generateRandomFursona())
  avatarMode.value = 'vector'
  spawnParticle('🎲✨', 300, 150, '#F59E0B')
}

function onUploadPngSlot(slotKey: keyof CustomPngSlots, e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !file.type.startsWith('image/')) return
  if (pngSlots[slotKey]) URL.revokeObjectURL(pngSlots[slotKey]!)
  pngSlots[slotKey] = URL.createObjectURL(file)
  avatarMode.value = 'pngtuber'
}

function clearPngSlot(slotKey: keyof CustomPngSlots) {
  if (pngSlots[slotKey]) URL.revokeObjectURL(pngSlots[slotKey]!)
  pngSlots[slotKey] = null
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

async function exportSingleStickerPng() {
  const svgEl = mascotCanvasRef.value?.getSvgElement()
  if (!svgEl) return
  const blob = await exportSvgElementToPngBlob(svgEl, 1024)
  const safeName = (config.name || 'PawTuber').replace(/[\\/:*?"<>|\s]+/g, '_')
  triggerBlobDownload(blob, `${safeName}_${expression.value}_1024px.png`)
}

async function exportAllExpressionsZip() {
  const svgEl = mascotCanvasRef.value?.getSvgElement()
  if (!svgEl || isExportingPack.value) return
  isExportingPack.value = true
  exportError.value = ''
  const snapshot = { ...config }
  // Render a detached snapshot. Blinking, typing and live mic input cannot change the pack.
  const mount = document.createElement('div')
  try {
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const safeName = (snapshot.name || 'PawTuber').replace(/[\\/:*?"<>|\s]+/g, '_')
    for (const item of EXPRESSION_OPTIONS) {
      render(h(FursonaSvgCanvas, {
        config: snapshot, expression: item.id,
        leftPawDown: false, rightPawDown: false, mouthOpen: 0,
        isTalking: false, isBlinking: false, lookX: 0, lookY: 0,
        cameraFlash: false, boopActive: false, particles: [],
      }), mount)
      const currentSvg = mount.querySelector('svg')
      if (!currentSvg) throw new Error('Missing sticker')
      const blob = await exportSvgElementToPngBlob(currentSvg, 1024)
      zip.file(`${safeName}_${item.id}_${item.en}.png`, blob)
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' })
    triggerBlobDownload(zipBlob, `${safeName}_6Stickers_Pack.zip`)
  } catch {
    exportError.value = t('暂时无法导出贴纸包，请重试或单张保存。', 'Could not create the pack. Retry or save one sticker.')
  } finally {
    render(null, mount)
    isExportingPack.value = false
  }
}

async function copyUrl(kind: 'obs' | 'share') {
  copyFallback.value = ''
  const baseUrl = `${window.location.origin}${window.location.pathname}`
  const url =
    kind === 'obs'
      ? buildShareableStageUrl(baseUrl, config, { stageMode: true, bg: 'transparent' })
      : buildShareableStageUrl(baseUrl, config, { stageMode: false })
  try {
    await navigator.clipboard.writeText(url)
    copiedKind.value = kind
    setTimeout(() => (copiedKind.value = ''), 2200)
  } catch {
    copyFallback.value = url
  }
}

function suspend() {
  stopMic()
  stopTest()
  if (blinkInterval) clearInterval(blinkInterval)
  blinkInterval = null
  if (blinkRelease) clearTimeout(blinkRelease)
  isBlinking.value = false
}

function updateActivity() {
  if (document.hidden) {
    suspend()
    return
  }
  if (blinkInterval) clearInterval(blinkInterval)
  if (motion.matches) {
    lookX.value = lookY.value = 0
    isBlinking.value = false
    return
  }
  blinkInterval = setInterval(() => {
    if (expression.value === 'normal' || expression.value === 'smug') {
      isBlinking.value = true
      if (blinkRelease) clearTimeout(blinkRelease)
      blinkRelease = setTimeout(() => (isBlinking.value = false), 140)
    }
  }, 3600)
}

onMounted(() => {
  window.addEventListener('mousemove', onPointerMove, { passive: true })
  window.addEventListener('keydown', onGlobalKeydown)
  document.addEventListener('visibilitychange', updateActivity)
  window.addEventListener('pagehide', suspend)
  window.addEventListener('pageshow', updateActivity)
  motion.addEventListener('change', updateActivity)
  updateActivity()
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onPointerMove)
  window.removeEventListener('keydown', onGlobalKeydown)
  document.removeEventListener('visibilitychange', updateActivity)
  window.removeEventListener('pagehide', suspend)
  window.removeEventListener('pageshow', updateActivity)
  motion.removeEventListener('change', updateActivity)
  stopTest()
  if (blinkInterval) clearInterval(blinkInterval)
  if (blinkRelease) clearTimeout(blinkRelease)
  if (leftTimer) clearTimeout(leftTimer)
  if (rightTimer) clearTimeout(rightTimer)
  if (flashTimer) clearTimeout(flashTimer)
  if (boopTimer) clearTimeout(boopTimer)
  stopMic()
  ;(['idleUrl', 'talkUrl', 'blinkUrl', 'actionUrl'] as const).forEach((k) => {
    if (pngSlots[k]) URL.revokeObjectURL(pngSlots[k]!)
  })
})
</script>

<template>
  <!-- STAGE / OBS CLEAN OVERLAY MODE -->
  <div
    v-if="stageMode"
    class="fixed inset-0 flex items-center justify-center group"
    :class="stageBgClass"
    @click="triggerPawTap()"
  >
    <div class="w-full h-full max-w-[680px] max-h-[600px] flex items-center justify-center p-4">
      <FursonaSvgCanvas
        v-if="avatarMode === 'vector'"
        ref="mascotCanvasRef"
        :config="config"
        :expression="expression"
        :left-paw-down="leftPawDown"
        :right-paw-down="rightPawDown"
        :mouth-open="effectiveMouthOpen"
        :is-talking="isTalking"
        :is-blinking="isBlinking"
        :look-x="lookX"
        :look-y="lookY"
        :camera-flash="cameraFlash"
        :boop-active="boopActive"
        :particles="particles"
        @boop="triggerBoop"
        @paw-tap="(s) => triggerPawTap(s)"
      />
      <PngTuberStage
        v-else
        :slots="pngSlots"
        :is-talking="isTalking"
        :is-blinking="isBlinking"
        :is-action="leftPawDown || rightPawDown || boopActive"
        :mouth-open="effectiveMouthOpen"
        :look-x="lookX"
        @boop="triggerBoop"
      />
    </div>

    <!-- Subtle Hover-Only Control Strip for Exiting Stage Mode -->
    <div
      class="fixed top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      @click.stop
    >
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/85 text-white text-xs font-bold shadow-lg cursor-pointer"
        @click="toggleMic"
      >
        <Mic v-if="micEnabled" class="w-3.5 h-3.5 text-emerald-400" />
        <MicOff v-else class="w-3.5 h-3.5 text-zinc-400" />
        {{ pendingMic ? t('取消请求', 'Cancel request') : micEnabled ? t('声控中', 'Mic On') : t('开麦声控', 'Mic Off') }}
      </button>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-extrabold shadow-lg cursor-pointer"
        @click="stageMode = false"
      >
        <Minimize2 class="w-3.5 h-3.5" />
        {{ t('退出纯净挂件 (Esc)', 'Exit Stage (Esc)') }}
      </button>
    </div>
  </div>

  <!-- FULL INTERACTIVE STUDIO MODE -->
  <div v-else class="min-h-screen flex flex-col bg-[#faf8f4]">
    <!-- Top Header -->
    <header class="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf8f4]/90 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1 sm:gap-3">
        <div class="flex items-center gap-1 sm:gap-2.5">
          <img :src="LOGO_URL" alt="" class="hidden lg:block w-9 h-9 rounded-xl shadow-xs" />
          <button type="button" class="lg:hidden" :aria-label="t('回到桌宠预览', 'Jump to avatar preview')"
            @click="showPreview">
            <svg v-if="avatarMode === 'vector'" width="66" height="54" viewBox="92 25 416 348" aria-hidden="true">
              <use href="#mascot-art" />
            </svg>
            <img v-else :src="LOGO_URL" alt="" class="w-9 h-9 rounded-xl" />
          </button>
          <div class="leading-tight">
            <div class="flex items-center gap-1.5">
              <span class="font-extrabold text-base tracking-tight text-stone-900">PawTuber</span>
              <span class="hidden sm:block text-[11px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-md">
                v1.2
              </span>
            </div>
            <p class="text-[11px] text-stone-500 hidden sm:block">
              {{ t('毛爪桌宠 & 兽设互动 OBS 直播挂件工坊 · 100% 本地', 'Interactive Bongo Fursona & OBS PNGTuber Studio · Local-Only') }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold shadow-xs transition cursor-pointer"
            @click="stageMode = true"
          >
            <Maximize2 class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">{{ t('OBS 纯净挂件模式', 'OBS Stage Mode') }}</span>
            <span class="sm:hidden">OBS</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 cursor-pointer"
            @click="toggleLocale"
          >
            <Globe class="w-3.5 h-3.5 text-stone-500" />
            {{ isZh ? 'EN' : '中文' }}
          </button>

          <a
            :href="REPO_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700"
          >
            GitHub
            <ExternalLink class="w-3 h-3 text-stone-400" />
          </a>
        </div>
      </div>
    </header>

    <!-- Main 2-Column Studio -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Interactive Mascot Stage + Hotkeys + Voice Bar + Exports -->
      <section class="lg:col-span-7 space-y-4">
        <div
          class="relative rounded-3xl border border-stone-200/80 shadow-lg overflow-hidden min-h-[440px] sm:min-h-[500px] flex flex-col justify-between transition-colors"
          :class="stageBgClass"
          @click="triggerPawTap()"
        >
          <!-- Top Overlay Counters -->
          <div class="relative z-10 p-4 flex flex-wrap items-center justify-between gap-2" @click.stop>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-zinc-900/80 text-white font-mono font-bold backdrop-blur-xs">
                🐾 {{ t('拍爪', 'Taps') }} {{ tapCount }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-rose-500/85 text-white font-mono font-bold backdrop-blur-xs">
                💕 Boops {{ boopCount }}
              </span>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="p-2 rounded-xl bg-zinc-900/75 hover:bg-zinc-900 text-white transition cursor-pointer"
                :title="soundEnabled ? t('关闭拍爪音效', 'Mute SFX') : t('开启拍爪/快门音效', 'Enable SFX')"
                @click="soundEnabled = !soundEnabled"
              >
                <Volume2 v-if="soundEnabled" class="w-4 h-4 text-amber-400" />
                <VolumeX v-else class="w-4 h-4 text-zinc-400" />
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/75 hover:bg-zinc-900 text-white text-xs font-bold transition cursor-pointer"
                data-test-talk @click="triggerTestTalk"
              >
                🗣️ {{ t('试说话', 'Test Talk') }}
              </button>
            </div>
          </div>

          <!-- Mascot Live Viewport -->
          <div class="flex-1 flex items-center justify-center px-4 pb-2">
            <FursonaSvgCanvas
              v-if="avatarMode === 'vector'"
              ref="mascotCanvasRef"
              :config="config"
              :expression="expression"
              :left-paw-down="leftPawDown"
              :right-paw-down="rightPawDown"
              :mouth-open="effectiveMouthOpen"
              :is-talking="isTalking"
              :is-blinking="isBlinking"
              :look-x="lookX"
              :look-y="lookY"
              :camera-flash="cameraFlash"
              :boop-active="boopActive"
              :particles="particles"
              @boop="triggerBoop"
              @paw-tap="(s) => triggerPawTap(s)"
            />
            <PngTuberStage
              v-else
              :slots="pngSlots"
              :is-talking="isTalking"
              :is-blinking="isBlinking"
              :is-action="leftPawDown || rightPawDown || boopActive"
              :mouth-open="effectiveMouthOpen"
              :look-x="lookX"
              @boop="triggerBoop"
            />
          </div>

          <!-- Interactive Hint Strip -->
          <div
            class="px-4 py-2.5 bg-zinc-950/65 text-zinc-200 text-[11px] flex flex-wrap items-center justify-between gap-2 backdrop-blur-xs"
            @click.stop
          >
            <span>
              💡 {{ t('敲任意键盘拍爪 · 点击鼻子 Boop 害羞 · 按 1~6 切换表情 · 眼神自动追随鼠标', 'Press any key to tap · Click nose to Boop · Keys 1–6 change expressions · Eyes track cursor') }}
            </span>
          </div>
        </div>

        <!-- Expression Hotkey Bar + Mic Control -->
        <div class="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-stone-800">
              {{ t('快捷表情切换（键盘 1–6）', 'Expressions (Keys 1–6)') }}
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="exp in EXPRESSION_OPTIONS"
                :key="exp.id"
                type="button"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer"
                :class="
                  expression === exp.id
                    ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-2xs'
                    : 'border-stone-200 text-stone-600 hover:border-stone-300'
                "
                @click="expression = exp.id"
              >
                <span>{{ exp.emoji }}</span>
                <span>{{ t(exp.zh, exp.en) }}</span>
                <span class="text-[10px] font-mono text-stone-400">{{ exp.keyHint }}</span>
              </button>
            </div>
          </div>

          <!-- Local Microphone Voice Control -->
          <div class="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0"
              :class="
                micEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-zinc-900 hover:bg-amber-600 text-white'
              "
              @click="toggleMic"
            >
              <Mic v-if="micEnabled" class="w-4 h-4" />
              <MicOff v-else class="w-4 h-4" />
              {{ pendingMic ? t('取消请求', 'Cancel request') : micEnabled ? t('麦克风声控已开启', 'Voice Mic Active') : t('开启麦克风声控开口', 'Enable Mic Voice Sync') }}
            </button>

            <div class="flex-1 min-w-[160px] space-y-1">
              <div class="flex items-center justify-between text-[11px] font-semibold text-stone-500">
                <span>{{ t('实时声浪 & 开口灵敏度', 'Live Voice Meter & Threshold') }}</span>
                <span class="font-mono">{{ Math.round(micLevel * 100) }}%</span>
              </div>
              <div class="relative h-2.5 rounded-full bg-stone-100 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-75"
                  :class="isTalking ? 'bg-emerald-500' : 'bg-amber-400'"
                  :style="{ width: `${Math.min(100, Math.round(micLevel * 100))}%` }"
                />
                <div
                  class="absolute top-0 bottom-0 w-0.5 bg-rose-500"
                  :style="{ left: `${Math.round(micThreshold * 100)}%` }"
                />
              </div>
            </div>

            <label class="flex items-center gap-1.5 text-[11px] font-bold text-stone-600">
              <span>{{ t('阈值', 'Gate') }}</span>
              <input
                v-model.number="micThreshold"
                type="range"
                min="0.02"
                max="0.35"
                step="0.01"
                class="w-20 accent-amber-600"
              />
            </label>
          </div>
          <p v-if="micError" class="text-xs font-semibold text-rose-600">{{ micError }}</p>
        </div>

        <!-- Sticker & Share Quick Export Strip -->
        <div
          v-if="avatarMode === 'vector'"
          class="rounded-2xl bg-zinc-950 text-white p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-md"
        >
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold transition cursor-pointer"
              data-sticker @click="exportSingleStickerPng"
            >
              <Download class="w-4 h-4" />
              {{ t('导出 1024px 透明表情贴纸', 'Export 1024px PNG Sticker') }}
            </button>
            <button
              type="button"
              :disabled="isExportingPack"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
              data-pack @click="exportAllExpressionsZip"
            >
              <Package class="w-4 h-4 text-amber-400" />
              {{ isExportingPack ? t('正在打包 6 表情...', 'Packing 6 Stickers...') : t('打包全套 6 表情 ZIP', 'Download 6-Sticker ZIP') }}
            </button>
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-indigo-600 text-xs font-bold transition cursor-pointer"
            @click="copyUrl('share')"
          >
            <Check v-if="copiedKind === 'share'" class="w-3.5 h-3.5 text-emerald-400" />
            <Link2 v-else class="w-3.5 h-3.5" />
            {{ copiedKind === 'share' ? t('已复制分享链接！', 'Copied Link!') : t('复制捏脸分享链接', 'Copy Share Link') }}
          </button>
        </div>
        <div v-if="exportError" class="mt-2 text-sm text-red-600" role="alert">{{ exportError }}</div>
        <label v-if="copyFallback" class="block p-2 text-xs">
          {{ t('浏览器未允许复制，请选中下面的链接复制', 'Select and copy this link') }}
          <input :value="copyFallback" class="w-full rounded bg-white p-2 text-stone-900" readonly @focus="($event.target as HTMLInputElement).select()" />
        </label>
      </section>

      <!-- Right: Studio Customizer Panel -->
      <aside class="lg:col-span-5 space-y-4">
        <!-- Mode / Panel Tabs -->
        <div class="grid grid-cols-3 gap-1.5 bg-stone-200/70 p-1 rounded-2xl">
          <button
            type="button"
            class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer"
            :class="activeTab === 'customize' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'"
            @click="
              () => {
                activeTab = 'customize'
                avatarMode = 'vector'
              }
            "
          >
            ✨ {{ t('矢量捏脸', 'Vector Maker') }}
          </button>
          <button
            type="button"
            class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer"
            :class="activeTab === 'pngtuber' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'"
            @click="
              () => {
                activeTab = 'pngtuber'
                avatarMode = 'pngtuber'
              }
            "
          >
            🖼️ {{ t('自传 PNGTuber', 'Custom PNG') }}
          </button>
          <button
            type="button"
            class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer"
            :class="activeTab === 'obs' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'"
            @click="activeTab = 'obs'"
          >
            🎬 {{ t('OBS 挂件', 'OBS Overlay') }}
          </button>
        </div>

        <!-- TAB 1: VECTOR FURSONA STUDIO -->
        <div v-if="activeTab === 'customize'" class="rounded-3xl bg-white border border-stone-200 p-5 shadow-xs space-y-5">
          <!-- Presets & Randomize -->
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-stone-800">
                {{ t('一键套用预设 / 随机捏毛', 'Quick Presets & Randomize') }}
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-extrabold transition cursor-pointer"
                @click="randomizeMascot"
              >
                <Dices class="w-3.5 h-3.5" />
                {{ t('随机捏一只', 'Randomize') }}
              </button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              <button
                v-for="p in FURSONA_PRESETS"
                :key="p.id"
                type="button"
                class="px-2.5 py-2 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/60 text-left text-xs font-bold text-stone-800 transition cursor-pointer truncate"
                @click="applyPreset(p.config)"
              >
                {{ p.emoji }} {{ t(p.zhName, p.enName) }}
              </button>
            </div>
          </div>

          <!-- Name & Species -->
          <div class="space-y-2.5">
            <label class="block space-y-1">
              <span class="text-xs font-extrabold text-stone-700">{{ t('毛毛名字（桌前铭牌）', 'Fursona Nameplate') }}</span>
              <input
                v-model="config.name"
                type="text"
                maxlength="24"
                class="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold focus:border-amber-500 focus:outline-none"
              />
            </label>

            <div class="space-y-1.5">
              <span class="text-xs font-extrabold text-stone-700">{{ t('物种耳型', 'Species') }}</span>
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  v-for="sp in SPECIES_OPTIONS"
                  :key="sp.id"
                  type="button"
                  class="py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                  :class="
                    config.species === sp.id
                      ? 'border-amber-500 bg-amber-50 text-amber-950'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  "
                  :data-species="sp.id"
                  @click="config.species = sp.id"
                >
                  {{ sp.emoji }} {{ t(sp.zh, sp.en) }}
                </button>
              </div>
            </div>
          </div>

          <fieldset class="space-y-1.5 min-w-0">
            <legend class="text-xs font-extrabold text-stone-700">{{ t('嘴型', 'Mouth') }}</legend>
            <div class="grid grid-cols-3 gap-1.5">
              <button v-for="item in MOUTH_OPTIONS" :key="item.id" type="button" :data-mouth-option="item.id"
                class="py-2 px-1 rounded-xl border text-xs font-bold cursor-pointer"
                :aria-pressed="config.mouthStyle === item.id"
                :class="config.mouthStyle === item.id ? 'border-amber-500 bg-amber-50 text-amber-950' : 'border-stone-200 text-stone-600'"
                @click="config.mouthStyle = item.id">{{ t(item.zh, item.en) }}</button>
            </div>
            <p class="text-[11px] text-stone-600">{{ t('随物种会保留兔牙、犬齿或小舌头。试说话时下巴也会跟着动。', 'Species follows the muzzle, teeth and tongue. Try the voice preview to see it move.') }}</p>
          </fieldset>

          <!-- Colors (Supports Heterochromia!) -->
          <div class="space-y-2">
            <span class="text-xs font-extrabold text-stone-700">
              {{ t('毛色与异瞳自定义', 'Fur Colors & Heterochromia') }}
            </span>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold text-stone-600">
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.primaryColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('主毛色', 'Primary') }}</span>
              </label>
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.secondaryColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('脸颊/腹', 'Muzzle') }}</span>
              </label>
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.earInnerColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('耳内/肉垫', 'Inner/Pad') }}</span>
              </label>
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.accentColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('配饰色', 'Accent') }}</span>
              </label>
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.leftEyeColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('左眼色', 'L-Eye') }}</span>
              </label>
              <label class="flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.rightEyeColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('右眼色', 'R-Eye') }}</span>
              </label>
              <label class="col-span-2 flex items-center gap-1.5 p-1.5 rounded-xl border border-stone-200 cursor-pointer">
                <input v-model="config.noseColor" type="color" class="w-6 h-6 rounded-md cursor-pointer" />
                <span>{{ t('鼻子 / 耳尖色', 'Nose / Ear Tips') }}</span>
              </label>
            </div>
          </div>

          <!-- Accessory & Desk Prop -->
          <div class="space-y-3">
            <div class="space-y-1.5">
              <span class="text-xs font-extrabold text-stone-700">{{ t('穿搭配饰', 'Accessory') }}</span>
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  v-for="acc in ACCESSORY_OPTIONS"
                  :key="acc.id"
                  type="button"
                  class="py-1.5 px-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                  :class="
                    config.accessory === acc.id
                      ? 'border-amber-500 bg-amber-50 text-amber-950'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  "
                  @click="config.accessory = acc.id"
                >
                  {{ acc.emoji }} {{ t(acc.zh, acc.en) }}
                </button>
              </div>
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-extrabold text-stone-700">
                {{ t('桌前互动道具（拍爪触发专属特效）', 'Interactive Desk Prop') }}
              </span>
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  v-for="prop in DESK_PROP_OPTIONS"
                  :key="prop.id"
                  type="button"
                  class="py-1.5 px-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                  :class="
                    config.deskProp === prop.id
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-950'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  "
                  @click="config.deskProp = prop.id"
                >
                  {{ prop.emoji }} {{ t(prop.zh, prop.en) }}
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-stone-700">
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="config.showCheekTufts" type="checkbox" class="rounded accent-amber-600" />
                {{ t('毛茸茸脸颊毛', 'Cheek Tufts') }}
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="config.showBlush" type="checkbox" class="rounded accent-amber-600" />
                {{ t('腮红', 'Blush') }}
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="config.showNameplate" type="checkbox" class="rounded accent-amber-600" />
                {{ t('桌前名牌', 'Nameplate') }}
              </label>
            </div>
          </div>
        </div>

        <!-- TAB 2: CUSTOM PNGTUBER UPLOAD -->
        <div v-else-if="activeTab === 'pngtuber'" class="rounded-3xl bg-white border border-stone-200 p-5 shadow-xs space-y-4">
          <div class="space-y-1">
            <h2 class="text-sm font-extrabold text-stone-900">
              🖼️ {{ t('上传自己的兽设 PNG，秒变声控直播 PNGTuber', 'Upload Your Own Fursona PNGs') }}
            </h2>
            <p class="text-xs text-stone-500 leading-relaxed">
              {{ t('所有图片 100% 留在你本地浏览器内存里，绝不上传服务器。最少上传「闭嘴静止」和「张嘴说话」2 张透明底 PNG 即可开播！', '100% local in browser memory. Upload at least Idle + Talking transparent PNGs to animate with your voice!') }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs">
            <div
              v-for="slot in ([
                { key: 'idleUrl', zh: '1. 闭嘴静止 (必填)', en: '1. Idle (Required)' },
                { key: 'talkUrl', zh: '2. 张嘴说话 (必填)', en: '2. Talking (Required)' },
                { key: 'blinkUrl', zh: '3. 眨眼瞬间 (可选)', en: '3. Blinking (Optional)' },
                { key: 'actionUrl', zh: '4. 敲键盘/激动 (可选)', en: '4. Action/Tap (Optional)' },
              ] as const)"
              :key="slot.key"
              class="rounded-2xl border border-stone-200 p-3 space-y-2 bg-stone-50/60"
            >
              <div class="flex items-center justify-between gap-1">
                <span class="font-extrabold text-stone-800 text-[11px]">{{ t(slot.zh, slot.en) }}</span>
                <button
                  v-if="pngSlots[slot.key]"
                  type="button"
                  class="text-[10px] text-rose-600 font-bold hover:underline cursor-pointer"
                  @click="clearPngSlot(slot.key)"
                >
                  {{ t('清除', 'Clear') }}
                </button>
              </div>
              <label class="flex flex-col items-center justify-center h-24 rounded-xl border border-dashed border-stone-300 bg-white hover:border-amber-400 cursor-pointer overflow-hidden">
                <img
                  v-if="pngSlots[slot.key]"
                  :src="pngSlots[slot.key]!"
                  class="w-full h-full object-contain p-1"
                />
                <div v-else class="text-center text-stone-400 space-y-1">
                  <ImagePlus class="w-5 h-5 mx-auto" />
                  <span class="text-[10px] font-bold">{{ t('点击上传 PNG', 'Upload PNG') }}</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="(e) => onUploadPngSlot(slot.key, e)"
                />
              </label>
            </div>
          </div>
        </div>

        <!-- TAB 3: OBS OVERLAY & CHROMA KEY -->
        <div v-else class="rounded-3xl bg-white border border-stone-200 p-5 shadow-xs space-y-4">
          <div class="space-y-1">
            <h2 class="text-sm font-extrabold text-stone-900">
              🎬 {{ t('OBS / B站直播姬 / Discord 挂件配置', 'OBS / Streaming Overlay Setup') }}
            </h2>
            <p class="text-xs text-stone-500 leading-relaxed">
              {{ t('支持直接复制透明底浏览器源链接贴进 OBS，或者切换纯绿幕/蓝幕用窗口采集色度抠像。', 'Paste the transparent Browser Source URL straight into OBS, or use chroma-key green/blue screen.') }}
            </p>
          </div>

          <div class="space-y-2">
            <span class="text-xs font-extrabold text-stone-700">{{ t('舞台背景模式', 'Stage Background') }}</span>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <button
                v-for="bgOpt in ([
                  { id: 'transparent', zh: '🏁 纯透明底 (OBS 推荐)', en: '🏁 Transparent (OBS)' },
                  { id: 'greenscreen', zh: '🟩 纯绿幕 (#00FF00)', en: '🟩 Green Screen' },
                  { id: 'bluescreen', zh: '🟦 纯蓝幕 (#0000FF)', en: '🟦 Blue Screen' },
                  { id: 'studio-dark', zh: '🌙 暗夜直播间', en: '🌙 Dark Studio' },
                  { id: 'cream-desk', zh: '☀️ 暖白桌面风', en: '☀️ Warm Cream' },
                ] as const)"
                :key="bgOpt.id"
                type="button"
                class="py-2 px-3 rounded-xl border font-bold text-left transition cursor-pointer"
                :class="
                  stageBg === bgOpt.id
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-stone-200 text-stone-700 hover:border-stone-300'
                "
                @click="stageBg = bgOpt.id"
              >
                {{ t(bgOpt.zh, bgOpt.en) }}
              </button>
            </div>
          </div>

          <div class="space-y-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs sm:text-sm font-extrabold transition cursor-pointer"
              @click="copyUrl('obs')"
            >
              <Check v-if="copiedKind === 'obs'" class="w-4 h-4" />
              <Copy v-else class="w-4 h-4" />
              {{ copiedKind === 'obs' ? t('已复制 OBS 透明浏览器源链接！', 'Copied OBS Browser Source URL!') : t('一键复制 OBS 透明底浏览器源链接', 'Copy OBS Transparent Browser URL') }}
            </button>

            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition cursor-pointer"
              @click="stageMode = true"
            >
              <Maximize2 class="w-4 h-4" />
              {{ t('立即全屏进入纯净挂件模式', 'Launch Clean Stage Mode Now') }}
            </button>
          </div>

          <div class="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-[11px] text-stone-600 space-y-1 leading-relaxed">
            <p class="font-extrabold text-stone-800">{{ t('📌 OBS 接入 3 步走：', '📌 OBS 3-Step Setup:') }}</p>
            <p>1. {{ t('点击上方按钮复制透明底浏览器源链接（已内置你的捏脸参数）。', 'Copy the transparent Browser Source URL above (encodes your avatar).') }}</p>
            <p>2. {{ t('在 OBS 来源中新建「浏览器」，粘贴链接，建议宽高设为 640 × 560。', 'Add a Browser Source in OBS, paste URL, set size 640 × 560.') }}</p>
            <p>3. {{ t('如需麦克风声控，右键浏览器源 → 交互 → 点击右上角「开麦声控」即可！', 'For mic sync, right-click source → Interact → toggle Mic On.') }}</p>
          </div>
        </div>
      </aside>
    </main>

    <!-- Footer with Feedback & Sister Project Link -->
    <footer class="border-t border-stone-200/80 bg-white/75 mt-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
        <p>
          🐾 <strong class="text-stone-800">PawTuber v1.2</strong> —
          {{ t('免费开源 · MIT License · 100% 浏览器本地运行，音频与贴图绝不上传', 'Free & Open Source · MIT · 100% Local Browser Processing') }}
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <a
            :href="FEEDBACK_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-bold text-amber-700 hover:underline"
          >
            <Sparkles class="w-3.5 h-3.5" />
            {{ t('反馈 Bug / 许愿新物种', 'Feedback / Request Species') }}
          </a>
          <span class="text-stone-300">·</span>
          <a
            :href="DISCUSSIONS_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-semibold text-stone-600 hover:text-stone-900 hover:underline"
          >
            <MessageCircle class="w-3.5 h-3.5" />
            {{ t('晒毛交流区', 'Discussions') }}
          </a>
          <span class="text-stone-300">·</span>
          <a
            :href="HUB_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-semibold text-stone-600 hover:text-amber-700 hover:underline"
          >
            <Camera class="w-3.5 h-3.5" />
            {{ t('全部开源项目总站', 'All Furry Apps Hub') }}
          </a>
        </div>
      </div>
    </footer>
  </div>
</template>
