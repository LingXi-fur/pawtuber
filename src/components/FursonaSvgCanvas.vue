<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ExpressionId, FursonaAvatarConfig } from '../core/avatarConfig'

export interface FloatingParticle {
  id: number
  text: string
  x: number
  y: number
  color: string
}

const props = defineProps<{
  config: FursonaAvatarConfig
  expression: ExpressionId
  leftPawDown: boolean
  rightPawDown: boolean
  mouthOpen: number // 0 .. 1 from microphone or tap energy
  isTalking: boolean
  isBlinking: boolean
  lookX: number // -1 .. 1
  lookY: number // -1 .. 1
  cameraFlash: boolean
  boopActive: boolean
  particles: FloatingParticle[]
}>()

const emit = defineEmits<{
  boop: []
  pawTap: [side: 'left' | 'right']
}>()

const svgRef = ref<SVGSVGElement | null>(null)

defineExpose({
  getSvgElement: () => svgRef.value,
})

const headTransform = computed(() => {
  const tilt = props.lookX * 4.5 + (props.leftPawDown ? -2.2 : 0) + (props.rightPawDown ? 2.2 : 0)
  const bobY = props.isTalking ? -props.mouthOpen * 7 : 0
  const boopSquish = props.boopActive ? 'scale(1.04, 0.95)' : props.isTalking ? `scale(${1 + props.mouthOpen * 0.03}, ${1 - props.mouthOpen * 0.02})` : 'scale(1, 1)'
  return `translate(${props.lookX * 6} ${bobY + props.lookY * 4}) rotate(${tilt} 300 265) ${boopSquish}`
})

const earTwitchDeg = computed(() => {
  const talkKick = props.isTalking ? props.mouthOpen * 8 : 0
  const tapKick = props.leftPawDown || props.rightPawDown ? 4 : 0
  const boopKick = props.boopActive ? 12 : 0
  return talkKick + tapKick + boopKick
})

const pupilOffsetX = computed(() => props.lookX * 6.5)
const pupilOffsetY = computed(() => props.lookY * 4.5)

const effectiveExpression = computed<ExpressionId>(() =>
  props.boopActive ? 'blush' : props.expression,
)

const outlineStroke = '#272324'
</script>

<template>
  <svg
    ref="svgRef"
    viewBox="0 0 600 520"
    class="w-full h-full max-w-[600px] max-h-[520px] select-none overflow-visible"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <filter id="paw-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#09090B" flood-opacity="0.16" />
      </filter>
      <linearGradient id="desk-surface" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFBEB" />
        <stop offset="100%" stop-color="#F5EDE0" />
      </linearGradient>
    </defs>

    <!-- Main Mascot Body & Head Group -->
    <g filter="url(#paw-soft-shadow)">
      <!-- Fluffy Tail peeking behind right side -->
      <g
        class="transition-transform duration-200 origin-[410px_360px]"
        :style="{ transform: `rotate(${isTalking ? 8 + mouthOpen * 12 : leftPawDown ? 7 : -3}deg)` }"
      >
        <path
          d="M398 370 C470 355 516 290 486 244 C465 212 426 238 418 282 C412 312 390 342 378 358 Z"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="6"
          stroke-linejoin="round"
        />
        <path
          d="M478 242 C460 226 436 244 430 272 C450 278 468 274 484 260 Z"
          :fill="config.secondaryColor"
        />
      </g>

      <!-- Shoulders / Torso behind desk -->
      <path
        d="M174 405 C178 326 220 296 300 296 C380 296 422 326 426 405 Z"
        :fill="config.primaryColor"
        :stroke="outlineStroke"
        stroke-width="6.5"
        stroke-linejoin="round"
      />
      <!-- Belly chest fluff -->
      <path
        d="M245 402 C250 342 270 326 300 326 C330 326 350 342 355 402 Z"
        :fill="config.secondaryColor"
      />

      <!-- Animated Head Group -->
      <g class="transition-transform duration-100 ease-out" :transform="headTransform">
        <!-- SPECIES EARS & HORNS -->
        <!-- 1. FOX: Tall pointed fluffy ears -->
        <g v-if="config.species === 'fox'">
          <g :transform="`rotate(${-earTwitchDeg} 210 175)`">
            <path
              d="M188 188 L152 62 L252 132 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M192 174 L169 92 L236 138 Z" :fill="config.earInnerColor" />
            <path d="M158 84 L152 62 L175 78 Z" :fill="config.noseColor" opacity="0.85" />
          </g>
          <g :transform="`rotate(${earTwitchDeg} 390 175)`">
            <path
              d="M412 188 L448 62 L348 132 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M408 174 L431 92 L364 138 Z" :fill="config.earInnerColor" />
            <path d="M442 84 L448 62 L425 78 Z" :fill="config.noseColor" opacity="0.85" />
          </g>
        </g>

        <!-- 2. WOLF: Broad fluffy wolf ears with outer notch -->
        <g v-else-if="config.species === 'wolf'">
          <g :transform="`rotate(${-earTwitchDeg} 210 175)`">
            <path
              d="M182 195 L148 80 L205 104 L256 132 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M188 178 L166 105 L234 138 Z" :fill="config.earInnerColor" />
          </g>
          <g :transform="`rotate(${earTwitchDeg} 390 175)`">
            <path
              d="M418 195 L452 80 L395 104 L344 132 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M412 178 L434 105 L366 138 Z" :fill="config.earInnerColor" />
          </g>
        </g>

        <!-- 3. SHIBA: Soft rounded triangular dog ears -->
        <g v-else-if="config.species === 'shiba'">
          <g :transform="`rotate(${-earTwitchDeg * 0.8} 210 175)`">
            <path
              d="M184 192 Q158 102 188 86 Q216 74 252 134 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M192 176 Q178 122 195 110 Q212 104 236 140 Z" :fill="config.earInnerColor" />
          </g>
          <g :transform="`rotate(${earTwitchDeg * 0.8} 390 175)`">
            <path
              d="M416 192 Q442 102 412 86 Q384 74 348 134 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M408 176 Q422 122 405 110 Q388 104 364 140 Z" :fill="config.earInnerColor" />
          </g>
        </g>

        <!-- 4. CAT: Crisp perky kitty ears -->
        <g v-else-if="config.species === 'cat'">
          <g :transform="`rotate(${-earTwitchDeg} 215 170)`">
            <path
              d="M186 192 L172 86 L254 136 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M194 176 L186 112 L238 142 Z" :fill="config.earInnerColor" />
          </g>
          <g :transform="`rotate(${earTwitchDeg} 385 170)`">
            <path
              d="M414 192 L428 86 L346 136 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
              stroke-linejoin="round"
            />
            <path d="M406 176 L414 112 L362 142 Z" :fill="config.earInnerColor" />
          </g>
        </g>

        <!-- 5. BUNNY: Long adorable upright/tilted bunny ears -->
        <g v-else-if="config.species === 'bunny'">
          <g :transform="`rotate(${-10 - earTwitchDeg} 235 150)`">
            <ellipse
              cx="230"
              cy="92"
              rx="28"
              ry="78"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
            />
            <ellipse cx="230" cy="96" rx="14" ry="54" :fill="config.earInnerColor" />
          </g>
          <g :transform="`rotate(${14 + earTwitchDeg} 365 150)`">
            <ellipse
              cx="370"
              cy="92"
              rx="28"
              ry="78"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6.5"
            />
            <ellipse cx="370" cy="96" rx="14" ry="54" :fill="config.earInnerColor" />
          </g>
        </g>

        <!-- 6. DRAGON: Curved horns + swept fin ears -->
        <g v-else-if="config.species === 'dragon'">
          <!-- Swept side dragon ears -->
          <g :transform="`rotate(${-earTwitchDeg * 0.7} 185 205)`">
            <path
              d="M195 190 L118 158 L142 204 L188 220 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6"
              stroke-linejoin="round"
            />
            <path d="M186 196 L136 174 L152 202 Z" :fill="config.earInnerColor" />
          </g>
          <g :transform="`rotate(${earTwitchDeg * 0.7} 415 205)`">
            <path
              d="M405 190 L482 158 L458 204 L412 220 Z"
              :fill="config.primaryColor"
              :stroke="outlineStroke"
              stroke-width="6"
              stroke-linejoin="round"
            />
            <path d="M414 196 L464 174 L448 202 Z" :fill="config.earInnerColor" />
          </g>
          <!-- Horns -->
          <path
            d="M232 140 C216 96 198 66 226 52 C240 82 252 106 262 134 Z"
            :fill="config.accentColor"
            :stroke="outlineStroke"
            stroke-width="6"
            stroke-linejoin="round"
          />
          <path
            d="M368 140 C384 96 402 66 374 52 C360 82 348 106 338 134 Z"
            :fill="config.accentColor"
            :stroke="outlineStroke"
            stroke-width="6"
            stroke-linejoin="round"
          />
        </g>

        <!-- 7. SNOW LEOPARD: Plush rounded big-cat ears with charcoal back rim -->
        <g v-else-if="config.species === 'snowleopard'">
          <g :transform="`rotate(${-earTwitchDeg * 0.8} 205 168)`">
            <ellipse cx="204" cy="146" rx="40" ry="38" :fill="config.primaryColor" :stroke="outlineStroke" stroke-width="6.5" />
            <ellipse cx="206" cy="150" rx="22" ry="20" :fill="config.earInnerColor" />
            <path d="M172 132 C180 112 204 108 220 114" fill="none" :stroke="config.noseColor" stroke-width="7" stroke-linecap="round" opacity="0.7" />
          </g>
          <g :transform="`rotate(${earTwitchDeg * 0.8} 395 168)`">
            <ellipse cx="396" cy="146" rx="40" ry="38" :fill="config.primaryColor" :stroke="outlineStroke" stroke-width="6.5" />
            <ellipse cx="394" cy="150" rx="22" ry="20" :fill="config.earInnerColor" />
            <path d="M428 132 C420 112 396 108 380 114" fill="none" :stroke="config.noseColor" stroke-width="7" stroke-linecap="round" opacity="0.7" />
          </g>
        </g>

        <!-- 8. RED PANDA: Iconic white-rimmed round ears -->
        <g v-else-if="config.species === 'redpanda'">
          <g :transform="`rotate(${-earTwitchDeg * 0.85} 202 162)`">
            <circle cx="196" cy="142" r="42" :fill="config.secondaryColor" :stroke="outlineStroke" stroke-width="6.5" />
            <circle cx="200" cy="146" r="26" :fill="config.primaryColor" />
          </g>
          <g :transform="`rotate(${earTwitchDeg * 0.85} 398 162)`">
            <circle cx="404" cy="142" r="42" :fill="config.secondaryColor" :stroke="outlineStroke" stroke-width="6.5" />
            <circle cx="400" cy="146" r="26" :fill="config.primaryColor" />
          </g>
        </g>

        <!-- Optional Headband Headphones (behind/over crown) -->
        <g v-if="config.accessory === 'headphones'">
          <path
            d="M168 232 C164 106 436 106 432 232"
            fill="none"
            :stroke="config.accentColor"
            stroke-width="14"
            stroke-linecap="round"
          />
          <path
            d="M168 232 C164 106 436 106 432 232"
            fill="none"
            :stroke="outlineStroke"
            stroke-width="4"
            stroke-linecap="round"
            opacity="0.35"
          />
        </g>

        <!-- Head Main Silhouette -->
        <path
          v-if="config.showCheekTufts"
          d="M174 226 C174 148 228 124 300 124 C372 124 426 148 426 226 L444 252 L420 268 C412 316 364 334 300 334 C236 334 188 316 180 268 L156 252 Z"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="6.5"
          stroke-linejoin="round"
        />
        <!-- Species Forehead Markings (Snow Leopard rosettes / Red Panda white brows) -->
        <g v-if="config.species === 'snowleopard'" opacity="0.55">
          <ellipse cx="268" cy="156" rx="9" ry="7" fill="none" :stroke="config.noseColor" stroke-width="4" />
          <ellipse cx="300" cy="148" rx="8" ry="6" fill="none" :stroke="config.noseColor" stroke-width="4" />
          <ellipse cx="332" cy="156" rx="9" ry="7" fill="none" :stroke="config.noseColor" stroke-width="4" />
        </g>
        <g v-else-if="config.species === 'redpanda'">
          <ellipse cx="252" cy="182" rx="14" ry="9" :fill="config.secondaryColor" />
          <ellipse cx="348" cy="182" rx="14" ry="9" :fill="config.secondaryColor" />
        </g>
        <ellipse
          v-else
          cx="300"
          cy="229"
          rx="126"
          ry="105"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="6.5"
        />

        <!-- Forehead hair tuft -->
        <path
          d="M276 128 Q296 104 312 126 Q326 108 334 130"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Lower Cheek / Muzzle Light Fur Mask -->
        <path
          d="M192 254 C204 228 248 224 272 246 C286 238 314 238 328 246 C352 224 396 228 408 254 C402 308 358 328 300 328 C242 328 198 308 192 254 Z"
          :fill="config.secondaryColor"
        />

        <!-- Shiba Eyebrow Dots -->
        <g v-if="config.species === 'shiba'">
          <ellipse cx="250" cy="186" rx="11" ry="7" :fill="config.secondaryColor" />
          <ellipse cx="350" cy="186" rx="11" ry="7" :fill="config.secondaryColor" />
        </g>

        <!-- Cat Whiskers -->
        <g v-if="config.species === 'cat'" :stroke="outlineStroke" stroke-width="3.5" stroke-linecap="round" opacity="0.7">
          <line x1="158" y1="252" x2="196" y2="258" />
          <line x1="162" y1="274" x2="198" y2="270" />
          <line x1="442" y1="252" x2="404" y2="258" />
          <line x1="438" y1="274" x2="402" y2="270" />
        </g>

        <!-- Headphone Ear Cups -->
        <g v-if="config.accessory === 'headphones'">
          <rect
            x="148"
            y="206"
            width="32"
            height="64"
            rx="14"
            :fill="config.accentColor"
            :stroke="outlineStroke"
            stroke-width="5.5"
          />
          <rect
            x="420"
            y="206"
            width="32"
            height="64"
            rx="14"
            :fill="config.accentColor"
            :stroke="outlineStroke"
            stroke-width="5.5"
          />
          <rect x="158" y="220" width="8" height="36" rx="4" fill="#FFFFFF" opacity="0.55" />
          <rect x="434" y="220" width="8" height="36" rx="4" fill="#FFFFFF" opacity="0.55" />
        </g>

        <!-- Ribbon Bow Accessory -->
        <g v-if="config.accessory === 'bow'" transform="translate(362 132) rotate(18)">
          <path
            d="M0 0 L-26 -16 L-22 18 Z M0 0 L26 -16 L22 18 Z"
            :fill="config.accentColor"
            :stroke="outlineStroke"
            stroke-width="4.5"
            stroke-linejoin="round"
          />
          <circle cx="0" cy="1" r="8" :fill="config.earInnerColor" :stroke="outlineStroke" stroke-width="4" />
        </g>

        <!-- Rosy Blush Cheeks -->
        <g v-if="config.showBlush || effectiveExpression === 'blush' || effectiveExpression === 'happy'">
          <ellipse
            cx="216"
            cy="258"
            rx="22"
            ry="11"
            fill="#FB7185"
            :opacity="effectiveExpression === 'blush' ? 0.58 : 0.3"
          />
          <ellipse
            cx="384"
            cy="258"
            rx="22"
            ry="11"
            fill="#FB7185"
            :opacity="effectiveExpression === 'blush' ? 0.58 : 0.3"
          />
        </g>

        <!-- EYES (6 Expressions + Auto-Blink + Cursor Tracking + Heterochromia!) -->
        <!-- Blinking or Sleepy -->
        <g v-if="isBlinking || effectiveExpression === 'sleepy'" :stroke="outlineStroke" stroke-width="6" stroke-linecap="round" fill="none">
          <path d="M228 228 Q248 242 268 228" />
          <path d="M332 228 Q352 242 372 228" />
          <text
            v-if="effectiveExpression === 'sleepy'"
            x="408"
            y="164"
            font-size="30"
            font-weight="900"
            fill="#64748B"
            stroke="none"
          >
            Zzz
          </text>
        </g>

        <!-- Happy Sparkle ^ ^ -->
        <g v-else-if="effectiveExpression === 'happy'" :stroke="outlineStroke" stroke-width="6.5" stroke-linecap="round" fill="none">
          <path d="M226 234 Q248 206 270 234" />
          <path d="M330 234 Q352 206 374 234" />
          <!-- Sparkles -->
          <path d="M190 176 L196 162 L202 176 L216 182 L202 188 L196 202 L190 188 L176 182 Z" fill="#FBBF24" stroke="none" />
          <path d="M406 166 L410 156 L414 166 L424 170 L414 174 L410 184 L406 174 L396 170 Z" fill="#FBBF24" stroke="none" />
        </g>

        <!-- Blush UwU Eyes -->
        <g v-else-if="effectiveExpression === 'blush'" :stroke="outlineStroke" stroke-width="6.5" stroke-linecap="round" fill="none">
          <path d="M228 222 Q248 246 268 222" />
          <path d="M332 222 Q352 246 372 222" />
        </g>

        <!-- Open Expressive Eyes (Normal, Shocked, Smug) -->
        <g v-else>
          <!-- Left Eye -->
          <g>
            <ellipse
              cx="248"
              cy="224"
              :rx="effectiveExpression === 'shocked' ? 24 : 22"
              :ry="effectiveExpression === 'shocked' ? 28 : 25"
              fill="#FFFFFF"
              :stroke="outlineStroke"
              stroke-width="5"
            />
            <g :transform="`translate(${pupilOffsetX} ${pupilOffsetY})`">
              <ellipse
                cx="248"
                cy="225"
                :rx="effectiveExpression === 'shocked' ? 11 : 15"
                :ry="effectiveExpression === 'shocked' ? 13 : 18"
                :fill="config.leftEyeColor"
              />
              <circle cx="248" cy="226" :r="effectiveExpression === 'shocked' ? 5 : 8" fill="#18181B" />
              <circle cx="254" cy="217" r="5.5" fill="#FFFFFF" />
              <circle cx="241" cy="233" r="2.6" fill="#FFFFFF" />
            </g>
            <!-- Smug eyelid -->
            <path
              v-if="effectiveExpression === 'smug'"
              d="M222 204 L274 214 L274 194 L222 194 Z"
              :fill="config.primaryColor"
            />
            <line
              v-if="effectiveExpression === 'smug'"
              x1="224"
              y1="207"
              x2="272"
              y2="216"
              :stroke="outlineStroke"
              stroke-width="5.5"
              stroke-linecap="round"
            />
          </g>

          <!-- Right Eye (Supports Heterochromia!) -->
          <g>
            <ellipse
              cx="352"
              cy="224"
              :rx="effectiveExpression === 'shocked' ? 24 : 22"
              :ry="effectiveExpression === 'shocked' ? 28 : 25"
              fill="#FFFFFF"
              :stroke="outlineStroke"
              stroke-width="5"
            />
            <g :transform="`translate(${pupilOffsetX} ${pupilOffsetY})`">
              <ellipse
                cx="352"
                cy="225"
                :rx="effectiveExpression === 'shocked' ? 11 : 15"
                :ry="effectiveExpression === 'shocked' ? 13 : 18"
                :fill="config.rightEyeColor"
              />
              <circle cx="352" cy="226" :r="effectiveExpression === 'shocked' ? 5 : 8" fill="#18181B" />
              <circle cx="358" cy="217" r="5.5" fill="#FFFFFF" />
              <circle cx="345" cy="233" r="2.6" fill="#FFFFFF" />
            </g>
            <!-- Smug eyelid -->
            <path
              v-if="effectiveExpression === 'smug'"
              d="M326 214 L378 204 L378 194 L326 194 Z"
              :fill="config.primaryColor"
            />
            <line
              v-if="effectiveExpression === 'smug'"
              x1="328"
              y1="216"
              x2="376"
              y2="207"
              :stroke="outlineStroke"
              stroke-width="5.5"
              stroke-linecap="round"
            />
          </g>
        </g>

        <!-- Cool Sunglasses Accessory -->
        <g v-if="config.accessory === 'sunglasses'">
          <rect x="212" y="202" width="76" height="44" rx="14" fill="#18181B" fill-opacity="0.88" :stroke="config.accentColor" stroke-width="4.5" />
          <rect x="312" y="202" width="76" height="44" rx="14" fill="#18181B" fill-opacity="0.88" :stroke="config.accentColor" stroke-width="4.5" />
          <line x1="288" y1="218" x2="312" y2="218" :stroke="config.accentColor" stroke-width="5.5" />
          <line x1="226" y1="214" x2="246" y2="234" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.45" />
          <line x1="326" y1="214" x2="346" y2="234" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.45" />
        </g>

        <!-- BOOPABLE NOSE -->
        <g class="cursor-pointer" @click.stop="emit('boop')">
          <title>Boop!</title>
          <path
            d="M288 258 Q300 250 312 258 Q306 271 300 272 Q294 271 288 258 Z"
            :fill="config.noseColor"
            :stroke="outlineStroke"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <ellipse cx="297" cy="259" rx="4" ry="2" fill="#FFFFFF" opacity="0.55" />
        </g>

        <!-- VOICE-REACTIVE MOUTH -->
        <g v-if="isTalking || mouthOpen > 0.14 || effectiveExpression === 'shocked'">
          <ellipse
            cx="300"
            :cy="288 + mouthOpen * 6"
            :rx="effectiveExpression === 'shocked' ? 14 : 16 + mouthOpen * 8"
            :ry="effectiveExpression === 'shocked' ? 17 : Math.max(8, mouthOpen * 22)"
            fill="#9F1239"
            :stroke="outlineStroke"
            stroke-width="5"
          />
          <!-- Cute tongue -->
          <ellipse
            cx="300"
            :cy="294 + mouthOpen * 10"
            :rx="10 + mouthOpen * 4"
            :ry="Math.max(4, mouthOpen * 9)"
            fill="#FB7185"
          />
          <!-- Little fang! -->
          <path d="M288 279 L292 287 L296 279 Z" fill="#FFFFFF" />
        </g>
        <!-- Closed cute ":3" / w mouth -->
        <g v-else fill="none" :stroke="outlineStroke" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M278 282 Q289 294 300 282 Q311 294 322 282" />
        </g>
      </g>

      <!-- NECK ACCESSORIES (Scarf / Bell Collar) -->
      <g v-if="config.accessory === 'scarf'">
        <path
          d="M208 320 Q300 352 392 320 L398 354 Q300 382 202 354 Z"
          :fill="config.accentColor"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linejoin="round"
        />
        <path d="M248 334 L256 364 M300 342 L300 370 M352 334 L344 364" stroke="#FFFFFF" stroke-width="8" opacity="0.55" />
        <path
          d="M344 344 L376 348 L384 398 L348 394 Z"
          :fill="config.accentColor"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linejoin="round"
        />
      </g>

      <g v-else-if="config.accessory === 'bell-collar'">
        <path
          d="M214 328 Q300 356 386 328"
          fill="none"
          :stroke="config.accentColor"
          stroke-width="14"
          stroke-linecap="round"
        />
        <path
          d="M214 328 Q300 356 386 328"
          fill="none"
          :stroke="outlineStroke"
          stroke-width="4.5"
          stroke-linecap="round"
        />
        <circle cx="300" cy="354" r="14" fill="#FBBF24" :stroke="outlineStroke" stroke-width="4.5" />
        <circle cx="300" cy="356" r="3.5" :fill="outlineStroke" />
        <line x1="291" y1="358" x2="309" y2="358" :stroke="outlineStroke" stroke-width="3" />
      </g>

      <!-- DESK SURFACE -->
      <path
        d="M24 388 L576 388 L592 504 L8 504 Z"
        fill="url(#desk-surface)"
        :stroke="outlineStroke"
        stroke-width="6.5"
        stroke-linejoin="round"
      />
      <line x1="24" y1="406" x2="576" y2="406" stroke="#E7DCCB" stroke-width="5" />

      <!-- DESK PROP LAYER -->
      <!-- 1. Mechanical Keyboard + Mouse -->
      <g v-if="config.deskProp === 'keyboard'">
        <path
          d="M156 416 L418 416 L432 478 L142 478 Z"
          fill="#27272A"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linejoin="round"
        />
        <!-- Keycaps row 1 & 2 (highlight when paws tap!) -->
        <g>
          <rect
            v-for="k in 8"
            :key="`r1-${k}`"
            :x="164 + (k - 1) * 30"
            y="426"
            width="23"
            height="16"
            rx="4"
            :fill="(leftPawDown && k <= 4) || (rightPawDown && k > 4) ? config.accentColor : '#F4F4F5'"
          />
          <rect
            v-for="k in 7"
            :key="`r2-${k}`"
            :x="176 + (k - 1) * 32"
            y="448"
            width="25"
            height="16"
            rx="4"
            :fill="(leftPawDown && k === 2) || (rightPawDown && k === 6) ? '#FBBF24' : '#E4E4E7'"
          />
        </g>
        <!-- Mouse -->
        <ellipse cx="476" cy="454" rx="26" ry="20" fill="#FFFFFF" :stroke="outlineStroke" stroke-width="5" />
        <line x1="476" y1="436" x2="476" y2="452" :stroke="outlineStroke" stroke-width="3.5" />
      </g>

      <!-- 2. DSLR Camera (Fursuit Photographer Special!) -->
      <g
        v-else-if="config.deskProp === 'camera'"
        class="transition-transform duration-100"
        :transform="leftPawDown || rightPawDown ? 'translate(0 -18) rotate(-3 300 440)' : 'translate(0 0)'"
      >
        <rect x="216" y="400" width="168" height="82" rx="16" fill="#27272A" :stroke="outlineStroke" stroke-width="5.5" />
        <path d="M256 400 L272 380 L328 380 L344 400 Z" fill="#27272A" :stroke="outlineStroke" stroke-width="5.5" stroke-linejoin="round" />
        <rect x="234" y="390" width="20" height="10" rx="4" :fill="config.accentColor" />
        <circle cx="300" cy="442" r="32" fill="#18181B" :stroke="outlineStroke" stroke-width="5" />
        <circle cx="300" cy="442" r="22" fill="#0EA5E9" fill-opacity="0.35" stroke="#94A3B8" stroke-width="4" />
        <circle cx="292" cy="434" r="6" fill="#FFFFFF" opacity="0.7" />
        <!-- Camera Flash Burst! -->
        <g v-if="cameraFlash" opacity="0.92">
          <circle cx="300" cy="442" r="78" fill="#FEF08A" opacity="0.45" />
          <path d="M300 356 L312 414 L370 426 L312 438 L300 496 L288 438 L230 426 L288 414 Z" fill="#FFFFFF" />
        </g>
      </g>

      <!-- 3. Drawing Display Tablet -->
      <g v-else-if="config.deskProp === 'tablet'">
        <path
          d="M168 408 L432 408 L448 486 L152 486 Z"
          fill="#1E293B"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linejoin="round"
        />
        <path d="M188 418 L412 418 L424 476 L176 476 Z" fill="#F8FAFC" />
        <!-- Little glowing doodle on tablet -->
        <path
          d="M240 456 Q268 432 300 448 T360 442"
          fill="none"
          :stroke="config.accentColor"
          stroke-width="6"
          stroke-linecap="round"
        />
      </g>

      <!-- 4. Gamepad Controller -->
      <g
        v-else-if="config.deskProp === 'gamepad'"
        class="transition-transform duration-100"
        :transform="leftPawDown ? 'rotate(-5 300 446)' : rightPawDown ? 'rotate(5 300 446)' : ''"
      >
        <path
          d="M216 420 C216 404 244 402 266 410 L334 410 C356 402 384 404 384 420 L396 468 C398 484 374 492 362 478 L342 456 L258 456 L238 478 C226 492 202 484 204 468 Z"
          fill="#27272A"
          :stroke="outlineStroke"
          stroke-width="5.5"
          stroke-linejoin="round"
        />
        <rect x="242" y="424" width="26" height="8" rx="3" :fill="leftPawDown ? config.accentColor : '#A1A1AA'" />
        <rect x="251" y="415" width="8" height="26" rx="3" :fill="leftPawDown ? config.accentColor : '#A1A1AA'" />
        <circle cx="348" cy="422" r="5.5" :fill="rightPawDown ? '#F472B6' : '#38BDF8'" />
        <circle cx="360" cy="434" r="5.5" :fill="rightPawDown ? '#FBBF24' : '#34D399'" />
        <circle cx="336" cy="434" r="5.5" fill="#A78BFA" />
      </g>

      <!-- 5. Con Boba Tea + Pin Badge -->
      <g v-else-if="config.deskProp === 'boba'">
        <path d="M270 404 L330 404 L322 480 L278 480 Z" fill="#FDE68A" :stroke="outlineStroke" stroke-width="5" stroke-linejoin="round" />
        <rect x="264" y="394" width="72" height="14" rx="7" fill="#FFFFFF" :stroke="outlineStroke" stroke-width="4.5" />
        <line x1="306" y1="364" x2="296" y2="412" :stroke="config.accentColor" stroke-width="9" stroke-linecap="round" />
        <circle cx="288" cy="466" r="5.5" fill="#292524" />
        <circle cx="302" cy="470" r="5.5" fill="#292524" />
        <circle cx="314" cy="464" r="5.5" fill="#292524" />
        <!-- Round Con Pin Badge -->
        <circle cx="380" cy="454" r="24" :fill="config.accentColor" :stroke="outlineStroke" stroke-width="5" />
        <circle cx="380" cy="454" r="10" fill="#FFFFFF" opacity="0.85" />
      </g>

      <!-- LEFT PAW (Interactive Bongo Paw!) -->
      <g
        class="cursor-pointer transition-transform duration-75"
        :transform="leftPawDown ? 'translate(22 52) rotate(12 180 390)' : 'translate(0 0) rotate(-14 168 355)'"
        @click.stop="emit('pawTap', 'left')"
      >
        <ellipse
          cx="176"
          cy="376"
          rx="42"
          ry="32"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="6"
        />
        <!-- Cute colored pawpads visible when raised! -->
        <g v-if="!leftPawDown">
          <ellipse cx="176" cy="384" rx="14" ry="10" :fill="config.earInnerColor" />
          <circle cx="158" cy="368" r="5.5" :fill="config.earInnerColor" />
          <circle cx="176" cy="362" r="5.5" :fill="config.earInnerColor" />
          <circle cx="194" cy="368" r="5.5" :fill="config.earInnerColor" />
        </g>
      </g>

      <!-- RIGHT PAW (Interactive Bongo Paw + Optional Stylus for Tablet!) -->
      <g
        class="cursor-pointer transition-transform duration-75"
        :transform="
          config.deskProp === 'tablet'
            ? `translate(${-16 + lookX * 36} ${rightPawDown ? 48 : 30 + lookY * 14}) rotate(${-8 + lookX * 14} 420 390)`
            : rightPawDown
              ? 'translate(-22 52) rotate(-12 420 390)'
              : 'translate(0 0) rotate(14 432 355)'
        "
        @click.stop="emit('pawTap', 'right')"
      >
        <!-- Stylus when drawing on tablet -->
        <line
          v-if="config.deskProp === 'tablet'"
          x1="406"
          y1="398"
          x2="452"
          y2="342"
          :stroke="config.accentColor"
          stroke-width="11"
          stroke-linecap="round"
        />
        <ellipse
          cx="424"
          cy="376"
          rx="42"
          ry="32"
          :fill="config.primaryColor"
          :stroke="outlineStroke"
          stroke-width="6"
        />
        <g v-if="!rightPawDown && config.deskProp !== 'tablet'">
          <ellipse cx="424" cy="384" rx="14" ry="10" :fill="config.earInnerColor" />
          <circle cx="406" cy="368" r="5.5" :fill="config.earInnerColor" />
          <circle cx="424" cy="362" r="5.5" :fill="config.earInnerColor" />
          <circle cx="442" cy="368" r="5.5" :fill="config.earInnerColor" />
        </g>
      </g>

      <!-- Optional Desk Nameplate -->
      <g v-if="config.showNameplate && config.name.trim()">
        <rect
          x="212"
          y="482"
          width="176"
          height="32"
          rx="16"
          fill="#18181B"
          :stroke="config.accentColor"
          stroke-width="3"
        />
        <text
          x="300"
          y="503"
          text-anchor="middle"
          font-size="16"
          font-weight="800"
          fill="#FFFFFF"
          font-family="system-ui, -apple-system, 'PingFang SC', sans-serif"
        >
          🐾 {{ config.name }}
        </text>
      </g>
    </g>

    <!-- Floating Action Particles (Keycaps, Hearts, Photos, Sparkles) -->
    <g pointer-events="none">
      <text
        v-for="p in particles"
        :key="p.id"
        :x="p.x"
        :y="p.y"
        text-anchor="middle"
        font-size="24"
        font-weight="900"
        :fill="p.color"
        font-family="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {{ p.text }}
      </text>
    </g>
  </svg>
</template>
