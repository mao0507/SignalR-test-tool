<template>
  <div class="p-3 border-b border-gray-700 space-y-2 shrink-0" @mousedown.stop>
    <div class="flex items-center gap-2">
      <label class="text-xs text-gray-400 w-12 shrink-0">Server</label>
      <input
        :value="serverUrl"
        @input="emit('update:serverUrl', ($event.target as HTMLInputElement).value)"
        type="text"
        placeholder="https://your-server.com"
        :disabled="isConnected"
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
      />
    </div>
    <div class="flex items-center gap-2">
      <label class="text-xs text-gray-400 w-12 shrink-0">Hub</label>
      <input
        :value="hub"
        @input="emit('update:hub', ($event.target as HTMLInputElement).value)"
        type="text"
        placeholder="chat/managerhub"
        :disabled="isConnected"
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
      />
    </div>
    <div class="flex items-center gap-2">
      <label class="text-xs text-gray-400 w-12 shrink-0">Token</label>
      <input
        :value="token"
        @input="emit('update:token', ($event.target as HTMLInputElement).value)"
        type="password"
        placeholder="JWT Bearer Token（選填）"
        :disabled="isConnected"
        class="flex-1 px-2 py-1 text-xs bg-gray-900 border border-gray-600 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
      />
    </div>
    <div class="flex items-center gap-3">
      <label class="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
        <input
          :checked="useCookieAuth"
          @change="emit('update:useCookieAuth', ($event.target as HTMLInputElement).checked)"
          type="checkbox"
          :disabled="isConnected"
          class="accent-blue-500"
        />
        Cookie 驗證
      </label>
      <label class="flex items-center gap-2 text-xs cursor-pointer" :class="skipNegotiation ? 'text-yellow-400' : 'text-gray-400'">
        <input
          :checked="skipNegotiation"
          @change="emit('update:skipNegotiation', ($event.target as HTMLInputElement).checked)"
          type="checkbox"
          :disabled="isConnected"
          class="accent-yellow-500"
        />
        Skip Negotiate
      </label>
      <div class="ml-auto flex gap-2">
        <button
          v-if="!isConnected"
          @click="emit('connect')"
          :disabled="status === 'connecting'"
          class="px-3 py-1 text-xs bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white rounded transition-colors"
        >
          {{ status === 'connecting' ? '連線中...' : '連線' }}
        </button>
        <button
          v-else
          @click="emit('disconnect')"
          class="px-3 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded transition-colors"
        >
          斷線
        </button>
      </div>
    </div>
    <div v-if="errorMessage" class="text-xs text-red-400 break-all">{{ errorMessage }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ConnectionStatus } from '../../types'

const props = defineProps<{
  serverUrl: string
  hub: string
  token: string
  useCookieAuth: boolean
  skipNegotiation: boolean
  status: ConnectionStatus
  errorMessage: string
}>()

const emit = defineEmits<{
  'update:serverUrl': [value: string]
  'update:hub': [value: string]
  'update:token': [value: string]
  'update:useCookieAuth': [value: boolean]
  'update:skipNegotiation': [value: boolean]
  connect: []
  disconnect: []
}>()

const isConnected = computed(() => props.status === 'connected')
</script>
