import * as signalR from '@microsoft/signalr'
import { useConnectionsStore } from '../stores/connections'

const connections = new Map<string, signalR.HubConnection>()

/** 與正式站 SignalRService 對齊：最多重試次數與間隔（ms） */
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_INTERVAL_MS = 5000

function now(): string {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  const ms = String(d.getMilliseconds()).padStart(3, '0')
  return `${hh}:${mm}:${ss}.${ms}`
}

/** 常見 SignalR 連線錯誤時，依是否略過 negotiate 給一行建議 */
function hintForConnectionFailure(message: string, skipNegotiation: boolean): string {
  if (
    !message.includes('connection ID is not present') &&
    !message.includes('could not be found on the server')
  ) {
    return ''
  }
  if (skipNegotiation) {
    return '\n\n建議：關閉「略過 Negotiate」後再試（標準 ASP.NET Core Hub 需先 negotiate）。'
  }
  return '\n\n建議：確認 Hub 路徑與 https/wss；若後端強制純 WebSocket，可勾「略過 Negotiate」。'
}

function formatPayload(data: unknown): string {
  if (data === undefined || data === null) return String(data)
  if (typeof data === 'string') {
    try {
      return JSON.stringify(JSON.parse(data), null, 2)
    } catch {
      return data
    }
  }
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

export function useHubConnection() {
  const connectionsStore = useConnectionsStore()

  async function connect(panelId: string) {
    const panel = connectionsStore.getPanel(panelId)
    if (!panel) return

    const base = panel.serverUrl.trim().replace(/\/$/, '')
    const hub = panel.hub.trim().replace(/^\//, '')
    const url = hub ? `${base}/${hub}` : base

    if (!url) {
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'ERROR',
        payload: '請填入 Server URL',
      })
      return
    }

    connectionsStore.updatePanelStatus(panelId, 'connecting')
    connectionsStore.addMessage(panelId, {
      timestamp: now(),
      direction: 'system',
      eventName: 'SYSTEM',
      payload: `正在連線至 ${url} ...`,
    })

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(url, {
        accessTokenFactory: panel.token.trim() ? () => panel.token.trim() : undefined,
        withCredentials: panel.useCookieAuth,
        ...(panel.skipNegotiation
          ? { skipNegotiation: true, transport: signalR.HttpTransportType.WebSockets }
          : {}),
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          if (retryContext.previousRetryCount < MAX_RECONNECT_ATTEMPTS) {
            return RECONNECT_INTERVAL_MS
          }
          return null
        },
      })
      .configureLogging(signalR.LogLevel.Information)
      .build()

    connection.onclose((err) => {
      connectionsStore.updatePanelStatus(panelId, 'disconnected')
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'SYSTEM',
        payload: err ? `連線關閉（錯誤：${err.message}）` : '連線已關閉',
      })
    })

    connection.onreconnecting((err) => {
      connectionsStore.updatePanelStatus(panelId, 'connecting')
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'SYSTEM',
        payload: `重新連線中...${err ? `（${err.message}）` : ''}`,
      })
    })

    connection.onreconnected(() => {
      connectionsStore.updatePanelStatus(panelId, 'connected')
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'SYSTEM',
        payload: '已重新連線',
      })
      applyPendingSubscriptions(panelId, connection)
    })

    try {
      await connection.start()
      connections.set(panelId, connection)
      connectionsStore.updatePanelStatus(panelId, 'connected')
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'SYSTEM',
        payload: `已連線至 ${url}`,
      })
      applyPendingSubscriptions(panelId, connection)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      const hint = hintForConnectionFailure(msg, panel.skipNegotiation)
      connectionsStore.updatePanelStatus(panelId, 'error', msg)
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'ERROR',
        payload: `連線失敗：${msg}${hint}`,
      })
    }
  }

  async function disconnect(panelId: string) {
    const connection = connections.get(panelId)
    if (connection) {
      await connection.stop()
      connections.delete(panelId)
    }
    connectionsStore.updatePanelStatus(panelId, 'disconnected')
  }

  function subscribeEvent(panelId: string, eventName: string) {
    const connection = connections.get(panelId)
    if (!connection) return
    connection.on(eventName, (...args: unknown[]) => {
      const payload = args.length === 1 ? args[0] : args
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'receive',
        eventName,
        payload: formatPayload(payload),
      })
      connectionsStore.incrementSubscriptionCount(panelId, eventName)
    })
  }

  function unsubscribeEvent(panelId: string, eventName: string) {
    connections.get(panelId)?.off(eventName)
  }

  function applyPendingSubscriptions(panelId: string, connection: signalR.HubConnection) {
    const panel = connectionsStore.getPanel(panelId)
    if (!panel) return
    for (const eventName of panel.pendingSubscriptions) {
      connection.on(eventName, (...args: unknown[]) => {
        const payload = args.length === 1 ? args[0] : args
        connectionsStore.addMessage(panelId, {
          timestamp: now(),
          direction: 'receive',
          eventName,
          payload: formatPayload(payload),
        })
        connectionsStore.incrementSubscriptionCount(panelId, eventName)
      })
    }
    connectionsStore.clearPendingSubscriptions(panelId)
  }

  async function invoke(panelId: string, methodName: string, payload: string) {
    const connection = connections.get(panelId)
    if (!connection) return

    let args: unknown
    try {
      args = JSON.parse(payload)
    } catch {
      args = payload
    }

    const argsArray = Array.isArray(args) ? args : [args]

    connectionsStore.addMessage(panelId, {
      timestamp: now(),
      direction: 'send',
      eventName: methodName,
      payload: formatPayload(args),
    })

    try {
      await connection.invoke(methodName, ...argsArray)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      connectionsStore.addMessage(panelId, {
        timestamp: now(),
        direction: 'system',
        eventName: 'ERROR',
        payload: `Invoke 失敗：${msg}`,
      })
    }
  }

  return { connect, disconnect, subscribeEvent, unsubscribeEvent, invoke }
}
