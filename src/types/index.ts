export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export type MessageDirection = 'receive' | 'send' | 'system'

export interface Message {
  id: string
  timestamp: string
  direction: MessageDirection
  eventName: string
  payload: string
  collapsed: boolean
}

export interface EventSubscription {
  id: string
  eventName: string
  receivedCount: number
}

export interface HubPanelConfig {
  id: string
  serverUrl: string
  hub: string
  token: string
  useCookieAuth: boolean
  skipNegotiation: boolean
  position: { x: number; y: number }
  size: { width: number; height: number }
}

export interface HubPanelState extends HubPanelConfig {
  status: ConnectionStatus
  errorMessage: string
  messages: Message[]
  subscriptions: EventSubscription[]
  pendingSubscriptions: string[]
}
