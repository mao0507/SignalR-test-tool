import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { HubPanelState, Message, EventSubscription, ConnectionStatus } from '../types'

let panelCounter = 0

function createPanel(offsetIndex: number): HubPanelState {
  return {
    id: `panel-${++panelCounter}`,
    serverUrl: '',
    hub: '',
    token: '',
    useCookieAuth: false,
    skipNegotiation: false,
    position: { x: 40 + offsetIndex * 20, y: 40 + offsetIndex * 20 },
    size: { width: 480, height: 600 },
    status: 'disconnected',
    errorMessage: '',
    messages: [],
    subscriptions: [],
    pendingSubscriptions: [],
  }
}

export const useConnectionsStore = defineStore('connections', () => {
  const panels = ref<HubPanelState[]>([])

  function addPanel() {
    panels.value = [...panels.value, createPanel(panels.value.length)]
  }

  function removePanel(panelId: string) {
    panels.value = panels.value.filter((p) => p.id !== panelId)
  }

  function updatePanelStatus(panelId: string, status: ConnectionStatus, errorMessage = '') {
    panels.value = panels.value.map((p) =>
      p.id === panelId ? { ...p, status, errorMessage } : p,
    )
  }

  function updatePanelConfig(panelId: string, config: Partial<HubPanelState>) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) Object.assign(panel, config)
  }

  function addMessage(panelId: string, message: Omit<Message, 'id' | 'collapsed'>) {
    const newMsg: Message = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      collapsed: false,
    }
    panels.value = panels.value.map((p) =>
      p.id === panelId ? { ...p, messages: [...p.messages, newMsg] } : p,
    )
  }

  function toggleMessageCollapse(panelId: string, messageId: string) {
    panels.value = panels.value.map((p) => {
      if (p.id !== panelId) return p
      return {
        ...p,
        messages: p.messages.map((m) =>
          m.id === messageId ? { ...m, collapsed: !m.collapsed } : m,
        ),
      }
    })
  }

  function clearMessages(panelId: string) {
    panels.value = panels.value.map((p) =>
      p.id === panelId ? { ...p, messages: [] } : p,
    )
  }

  function addSubscription(panelId: string, subscription: EventSubscription) {
    panels.value = panels.value.map((p) =>
      p.id === panelId
        ? { ...p, subscriptions: [...p.subscriptions, subscription] }
        : p,
    )
  }

  function removeSubscription(panelId: string, subscriptionId: string) {
    panels.value = panels.value.map((p) =>
      p.id === panelId
        ? { ...p, subscriptions: p.subscriptions.filter((s) => s.id !== subscriptionId) }
        : p,
    )
  }

  function incrementSubscriptionCount(panelId: string, eventName: string) {
    panels.value = panels.value.map((p) => {
      if (p.id !== panelId) return p
      return {
        ...p,
        subscriptions: p.subscriptions.map((s) =>
          s.eventName === eventName ? { ...s, receivedCount: s.receivedCount + 1 } : s,
        ),
      }
    })
  }

  function addPendingSubscription(panelId: string, eventName: string) {
    panels.value = panels.value.map((p) =>
      p.id === panelId
        ? { ...p, pendingSubscriptions: [...p.pendingSubscriptions, eventName] }
        : p,
    )
  }

  function clearPendingSubscriptions(panelId: string) {
    panels.value = panels.value.map((p) =>
      p.id === panelId ? { ...p, pendingSubscriptions: [] } : p,
    )
  }

  function getPanel(panelId: string): HubPanelState | undefined {
    return panels.value.find((p) => p.id === panelId)
  }

  return {
    panels,
    addPanel,
    removePanel,
    updatePanelStatus,
    updatePanelConfig,
    addMessage,
    toggleMessageCollapse,
    clearMessages,
    addSubscription,
    removeSubscription,
    incrementSubscriptionCount,
    addPendingSubscription,
    clearPendingSubscriptions,
    getPanel,
  }
})
