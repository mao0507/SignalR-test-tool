<template>
  <div class="p-3 border-t border-gray-700 shrink-0 space-y-2" @mousedown.stop>
    <div class="flex items-center gap-2">
      <label class="text-xs text-gray-400 w-16 shrink-0">Method</label>
      <input
        v-model="methodName"
        type="text"
        placeholder="SendMessage"
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
      />
    </div>
    <div class="flex items-start gap-2">
      <label class="text-xs text-gray-400 w-16 shrink-0 pt-1">Payload</label>
      <textarea
        v-model="payload"
        rows="3"
        placeholder='{"key": "value"}'
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none font-mono"
        :class="{ 'border-red-500': jsonError }"
      ></textarea>
    </div>
    <div class="flex items-center justify-between">
      <span v-if="jsonError" class="text-xs text-red-400">{{ jsonError }}</span>
      <span v-else-if="!isConnected" class="text-xs text-gray-500">請先連線</span>
      <span v-else class="text-xs text-gray-600"></span>
      <button
        @click="send"
        :disabled="!isConnected"
        class="px-4 py-1 text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded transition-colors"
      >
        Send
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ConnectionStatus } from '../../types'

const props = defineProps<{
  status: ConnectionStatus
}>()

const emit = defineEmits<{
  send: [methodName: string, payload: string]
}>()

const methodName = ref('')
const payload = ref('')
const jsonError = ref('')

const isConnected = computed(() => props.status === 'connected')

function send() {
  if (!isConnected.value) return

  const raw = payload.value.trim()
  if (raw) {
    try {
      JSON.parse(raw)
    } catch {
      jsonError.value = 'Payload 不是有效的 JSON'
      return
    }
  }

  jsonError.value = ''
  emit('send', methodName.value, raw || '{}')
}

</script>
