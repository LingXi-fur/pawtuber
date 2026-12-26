import { computed, ref } from 'vue'

export type Locale = 'zh' | 'en'

const locale = ref<Locale>('zh')

export function useLocale() {
  const isZh = computed(() => locale.value === 'zh')

  function toggleLocale() {
    locale.value = locale.value === 'zh' ? 'en' : 'zh'
  }

  function t(zh: string, en: string): string {
    return locale.value === 'zh' ? zh : en
  }

  return {
    locale,
    isZh,
    toggleLocale,
    t,
  }
}
