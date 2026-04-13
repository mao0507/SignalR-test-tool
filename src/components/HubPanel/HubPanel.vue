<template>
  <Vue3DraggableResizable
    :initW="panel.size.width"
    :initH="panel.size.height"
    :x="panel.position.x"
    :y="panel.position.y"
    :minW="320"
    :minH="420"
    :draggable="true"
    :resizable="true"
    class-name="hub-panel"
    @drag-end="onDragEnd"
    @resize-end="onResizeEnd"
  >
    <div class="flex flex-col h-full bg-gray-900 border border-gray-700 rounded shadow-xl overflow-hidden">
      <PanelHeader
        :url="panel.serverUrl"
        :hub="panel.hub"
        :status="panel.status"
        @close="handleClose"
      />
      <div class="flex flex-col flex-1 min-h-0 overflow-y-auto">
        <ConnectionConfig
          :serverUrl="panel.serverUrl"
          :hub="panel.hub"
          :token="panel.token"
          :useCookieAuth="panel.useCookieAuth"
          :skipNegotiation="panel.skipNegotiation"
          :status="panel.status"
          :errorMessage="panel.errorMessage"
          @update:serverUrl="(v) => updateConfig({ serverUrl: v })"
          @update:hub="(v) => updateConfig({ hub: v })"
          @update:token="(v) => updateConfig({ token: v })"
          @update:useCookieAuth="(v) => updateConfig({ useCookieAuth: v })"
          @update:skipNegotiation="(v) => updateConfig({ skipNegotiation: v })"
          @connect="handleConnect"
          @disconnect="handleDisconnect"
        />
        <EventRegistry
          :subscriptions="panel.subscriptions"
          :pendingSubscriptions="panel.pendingSubscriptions"
          @add="handleAddSubscription"
          @remove="handleRemoveSubscription"
        />
        <MessageStream
          :messages="panel.messages"
          @clear="connectionsStore.clearMessages(panel.id)"
          @toggleCollapse="(id) => connectionsStore.toggleMessageCollapse(panel.id, id)"
        />
      </div>
      <SendForm
        :status="panel.status"
        @send="handleSend"
      />
    </div>
  </Vue3DraggableResizable>
</template>

<script setup lang="ts">
import _vdr from 'vue3-draggable-resizable'
import 'vue3-draggable-resizable/src/components/index.css'
// CJS interop: 確保拿到 component 本體而非 module 物件
const Vue3DraggableResizable = (_vdr as any).default ?? _vdr
import PanelHeader from './PanelHeader.vue'
import ConnectionConfig from './ConnectionConfig.vue'
import EventRegistry from './EventRegistry.vue'
import MessageStream from './MessageStream.vue'
import SendForm from './SendForm.vue'
import { useConnectionsStore } from '../../stores/connections'
import { useHubConnection } from '../../composables/useHubConnection'
import type { HubPanelState, EventSubscription } from '../../types'

const props = defineProps<{
  panel: HubPanelState
}>()

const connectionsStore = useConnectionsStore()
const hubConnection = useHubConnection()

function updateConfig(config: Partial<HubPanelState>) {
  connectionsStore.updatePanelConfig(props.panel.id, config)
}

function onDragEnd({ x, y }: { x: number; y: number }) {
  connectionsStore.updatePanelConfig(props.panel.id, { position: { x, y } })
}

function onResizeEnd({ w, h }: { w: number; h: number }) {
  connectionsStore.updatePanelConfig(props.panel.id, { size: { width: w, height: h } })
}

async function handleConnect() {
  await hubConnection.connect(props.panel.id)
}

async function handleDisconnect() {
  await hubConnection.disconnect(props.panel.id)
}

async function handleClose() {
  if (props.panel.status === 'connected') {
    await hubConnection.disconnect(props.panel.id)
  }
  connectionsStore.removePanel(props.panel.id)
}

function handleAddSubscription(eventName: string) {
  const sub: EventSubscription = {
    id: `sub-${Date.now()}`,
    eventName,
    receivedCount: 0,
  }

  if (props.panel.status === 'connected') {
    connectionsStore.addSubscription(props.panel.id, sub)
    hubConnection.subscribeEvent(props.panel.id, eventName)
  } else {
    connectionsStore.addSubscription(props.panel.id, sub)
    connectionsStore.addPendingSubscription(props.panel.id, eventName)
  }
}

function handleRemoveSubscription(sub: EventSubscription) {
  connectionsStore.removeSubscription(props.panel.id, sub.id)
  if (props.panel.status === 'connected') {
    hubConnection.unsubscribeEvent(props.panel.id, sub.eventName)
  }
}

async function handleSend(methodName: string, payload: string) {
  await hubConnection.invoke(props.panel.id, methodName, payload)
}
</script>

<style>
.hub-panel {
  position: absolute !important;
}
</style>
