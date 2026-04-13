<template>
  <div class="relative flex-1 overflow-hidden bg-gray-950">
    <HubPanel
      v-for="panel in connectionsStore.panels"
      :key="panel.id"
      :panel="panel"
    />
    <div
      v-if="connectionsStore.panels.length === 0"
      class="absolute inset-0 flex flex-col items-center justify-center text-gray-600 select-none"
    >
      <div class="text-4xl mb-3">⚡</div>
      <div class="text-sm">點擊「+ 新增 Hub」開始測試 SignalR 連線</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useConnectionsStore } from '../stores/connections'
import HubPanel from './HubPanel/HubPanel.vue'

const connectionsStore = useConnectionsStore()
</script>
