<template>
  <div class="p-3 border-b border-gray-700 shrink-0" @mousedown.stop>
    <div class="text-xs text-gray-400 font-semibold mb-2">事件訂閱 (on)</div>
    <div class="flex gap-2 mb-2">
      <input
        v-model="newEventName"
        @keyup.enter="addEvent"
        type="text"
        placeholder="event name"
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
      />
      <button
        @click="addEvent"
        class="px-3 py-1 text-xs bg-blue-700 hover:bg-blue-600 text-white rounded transition-colors whitespace-nowrap"
      >
        新增
      </button>
    </div>
    <div v-if="duplicateError" class="text-xs text-red-400 mb-1">{{ duplicateError }}</div>
    <div class="space-y-1 max-h-28 overflow-y-auto">
      <div
        v-for="sub in subscriptions"
        :key="sub.id"
        class="flex items-center gap-2 text-xs"
      >
        <span class="text-green-400 font-mono truncate flex-1">{{ sub.eventName }}</span>
        <span class="text-gray-500 shrink-0">{{ sub.receivedCount }}</span>
        <button
          @click="removeEvent(sub)"
          class="text-gray-600 hover:text-red-400 transition-colors shrink-0"
          title="移除訂閱"
        >✕</button>
      </div>
      <div
        v-for="name in pendingSubscriptions"
        :key="`pending-${name}`"
        class="flex items-center gap-2 text-xs opacity-50"
      >
        <span class="text-yellow-400 font-mono truncate flex-1">{{ name }}</span>
        <span class="text-gray-600 shrink-0 text-xs">待連線</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { EventSubscription } from '../../types'

const props = defineProps<{
  subscriptions: EventSubscription[]
  pendingSubscriptions: string[]
}>()

const emit = defineEmits<{
  add: [eventName: string]
  remove: [subscription: EventSubscription]
}>()

const newEventName = ref('')
const duplicateError = ref('')

function addEvent() {
  const name = newEventName.value.trim()
  if (!name) return

  const isDuplicate =
    props.subscriptions.some((s) => s.eventName === name) ||
    props.pendingSubscriptions.includes(name)

  if (isDuplicate) {
    duplicateError.value = `「${name}」已訂閱`
    setTimeout(() => (duplicateError.value = ''), 2000)
    return
  }

  duplicateError.value = ''
  emit('add', name)
  newEventName.value = ''
}

function removeEvent(sub: EventSubscription) {
  emit('remove', sub)
}
</script>
