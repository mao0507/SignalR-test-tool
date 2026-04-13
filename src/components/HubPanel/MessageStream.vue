<template>
  <div class="flex flex-col flex-1 min-h-0">
    <div class="flex items-center gap-2 px-3 py-1 shrink-0">
      <div class="flex gap-1">
        <button
          v-for="f in filters"
          :key="f.value"
          @click="activeFilter = f.value"
          class="px-2 py-0.5 text-xs rounded transition-colors"
          :class="activeFilter === f.value
            ? 'bg-gray-600 text-gray-100'
            : 'text-gray-500 hover:text-gray-300'"
        >
          {{ f.label }}
          <span class="ml-1 text-gray-500">{{ count(f.value) }}</span>
        </button>
      </div>
      <button
        @click="emit('clear')"
        class="ml-auto text-xs text-gray-600 hover:text-gray-300 transition-colors"
      >清除</button>
    </div>
    <div
      ref="streamEl"
      @scroll="onScroll"
      @mousedown.stop
      class="flex-1 overflow-y-auto px-3 pb-2 space-y-1 font-mono text-xs select-text cursor-text"
    >
      <template v-for="msg in filteredMessages" :key="msg.id">
        <div
          class="rounded border border-gray-800"
          :class="rowClass(msg.direction)"
        >
          <div
            class="flex items-center gap-2 px-2 py-1 cursor-pointer select-none"
            @click="emit('toggleCollapse', msg.id)"
          >
            <span class="shrink-0 w-24 text-gray-500">{{ msg.timestamp }}</span>
            <span class="shrink-0 font-semibold" :class="directionClass(msg.direction)">
              {{ directionLabel(msg.direction) }}
            </span>
            <span class="truncate" :class="eventNameClass(msg.direction)">{{ msg.eventName }}</span>
            <span class="ml-auto text-gray-600 text-xs">{{ msg.collapsed ? '▶' : '▼' }}</span>
          </div>
          <pre
            v-if="!msg.collapsed"
            class="px-2 pb-2 text-gray-300 whitespace-pre-wrap break-all leading-relaxed"
          >{{ msg.payload }}</pre>
        </div>
      </template>
      <div v-if="filteredMessages.length === 0" class="text-gray-600 text-center py-4">
        尚無訊息
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import type { Message, MessageDirection } from '../../types'

const props = defineProps<{
  messages: Message[]
}>()

const emit = defineEmits<{
  clear: []
  toggleCollapse: [messageId: string]
}>()

type Filter = 'all' | 'receive' | 'send'

const activeFilter = ref<Filter>('all')

const filters: { label: string; value: Filter }[] = [
  { label: '全部', value: 'all' },
  { label: '接收', value: 'receive' },
  { label: '傳送', value: 'send' },
]

const filteredMessages = computed(() => {
  if (activeFilter.value === 'all') return props.messages
  if (activeFilter.value === 'receive') return props.messages.filter((m) => m.direction === 'receive')
  return props.messages.filter((m) => m.direction === 'send')
})

function count(filter: Filter): number {
  if (filter === 'all') return props.messages.length
  if (filter === 'receive') return props.messages.filter((m) => m.direction === 'receive').length
  return props.messages.filter((m) => m.direction === 'send').length
}

const streamEl = ref<HTMLElement | null>(null)
const userScrolled = ref(false)

function onScroll() {
  if (!streamEl.value) return
  const { scrollTop, scrollHeight, clientHeight } = streamEl.value
  userScrolled.value = scrollHeight - scrollTop - clientHeight > 40
}

watch(
  () => filteredMessages.value.length,
  async () => {
    if (userScrolled.value) return
    await nextTick()
    if (streamEl.value) {
      streamEl.value.scrollTop = streamEl.value.scrollHeight
    }
  },
)

function rowClass(direction: MessageDirection): string {
  return { receive: 'bg-gray-900', send: 'bg-gray-900', system: 'bg-gray-950' }[direction]
}

function directionLabel(direction: MessageDirection): string {
  return { receive: '▼ RECV', send: '▲ SEND', system: '⚡ SYS' }[direction]
}

function directionClass(direction: MessageDirection): string {
  return { receive: 'text-green-400', send: 'text-blue-400', system: 'text-yellow-400' }[direction]
}

function eventNameClass(direction: MessageDirection): string {
  return { receive: 'text-green-300', send: 'text-blue-300', system: 'text-yellow-300' }[direction]
}
</script>
