<template>
  <div class="flex items-center gap-2 px-3 py-2 bg-gray-800 border-b border-gray-700 cursor-move select-none shrink-0">
    <span :class="statusDotClass" class="w-2 h-2 rounded-full shrink-0" :title="statusLabel"></span>
    <span class="text-xs font-semibold text-gray-200 truncate flex-1" :title="url">
      {{ label }}
    </span>
    <span class="text-xs text-gray-500 shrink-0">{{ statusLabel }}</span>
    <button
      @click.stop="emit('close')"
      class="text-gray-500 hover:text-red-400 transition-colors text-sm leading-none px-1"
      title="關閉"
    >✕</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ConnectionStatus } from '../../types'

const props = defineProps<{
  url: string
  hub: string
  status: ConnectionStatus
}>()

const emit = defineEmits<{
  close: []
}>()

const label = computed(() => {
  if (props.hub) return props.hub
  if (!props.url) return '(未設定)'
  try {
    return new URL(props.url).hostname
  } catch {
    return props.url
  }
})

const statusDotClass = computed(() => ({
  'bg-gray-500': props.status === 'disconnected',
  'bg-yellow-400 animate-pulse': props.status === 'connecting',
  'bg-green-400': props.status === 'connected',
  'bg-red-400': props.status === 'error',
}))

const statusLabel = computed(() => ({
  disconnected: '未連線',
  connecting: '連線中...',
  connected: '已連線',
  error: '連線錯誤',
}[props.status]))
</script>
