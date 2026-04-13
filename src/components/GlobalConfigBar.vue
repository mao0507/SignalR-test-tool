<template>
  <header class="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700 shrink-0">
    <span class="text-sm font-bold text-blue-400">SignalR Tester</span>
    <div class="flex-1" />
    <button
      @click="connectionsStore.addPanel()"
      class="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors"
    >
      + 新增 Hub
    </button>
  </header>
</template>

<script setup lang="ts">
import { useConnectionsStore } from '../stores/connections'
const connectionsStore = useConnectionsStore()
</script>
