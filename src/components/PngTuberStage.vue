<script setup lang="ts">
import { computed } from 'vue'

export interface CustomPngSlots {
  idleUrl: string | null
  talkUrl: string | null
  blinkUrl: string | null
  actionUrl: string | null
}

const props = defineProps<{
  slots: CustomPngSlots
  isTalking: boolean
  isBlinking: boolean
  isAction: boolean
  mouthOpen: number
  lookX: number
}>()

const emit = defineEmits<{
  boop: []
}>()

const activeSrc = computed(() => {
  if (props.isAction && props.slots.actionUrl) return props.slots.actionUrl
  if (props.isTalking && props.slots.talkUrl) return props.slots.talkUrl
  if (props.isBlinking && props.slots.blinkUrl) return props.slots.blinkUrl
  return props.slots.idleUrl || props.slots.talkUrl || null
})

const motionStyle = computed(() => {
  const bounceY = props.isTalking ? -Math.min(24, props.mouthOpen * 26) : props.isAction ? -10 : 0
  const scaleX = props.isTalking ? 1 + props.mouthOpen * 0.05 : props.isAction ? 1.04 : 1
  const scaleY = props.isTalking ? 1 - props.mouthOpen * 0.03 : props.isAction ? 0.96 : 1
  const tilt = props.lookX * 3.5
  return {
    transform: `translateY(${bounceY}px) scale(${scaleX}, ${scaleY}) rotate(${tilt}deg)`,
  }
})
</script>

<template>
  <div
    class="w-full h-full flex items-center justify-center p-4 select-none cursor-pointer"
    @click="emit('boop')"
  >
    <img
      v-if="activeSrc"
      :src="activeSrc"
      alt="Custom PNGTuber Fursona"
      class="max-h-[460px] max-w-full object-contain transition-transform duration-75 ease-out drop-shadow-xl"
      :style="motionStyle"
    />
    <div
      v-else
      class="rounded-3xl border-2 border-dashed border-amber-400/50 bg-zinc-900/60 text-zinc-200 px-8 py-12 text-center space-y-2 max-w-md"
    >
      <p class="text-2xl">🖼️</p>
      <p class="text-sm font-extrabold">请先在右侧上传你的兽设 PNG 贴图</p>
      <p class="text-xs text-zinc-400">
        最少只需上传「闭嘴静止」和「张嘴说话」2 张透明底 PNG，即可立刻变身随麦克风声浪弹跳的 OBS 直播 PNGTuber！
      </p>
    </div>
  </div>
</template>
