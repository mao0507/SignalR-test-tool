## Context

這是一個全新的前端專案，目標是提供開發者一個視覺化的 SignalR 測試工具。技術棧為 Vite + Vue3 + TypeScript + Tailwind CSS，純前端應用，不需後端服務。

目標使用者為 SignalR 後端開發者，需要在開發過程中即時驗證 Hub 的行為，包含連線、訂閱事件、收發訊息。

## Goals / Non-Goals

**Goals:**
- 支援同時連線多個 SignalR Hub（同一 server 的不同 path）
- 提供可拖曳、可縮放的 Panel 介面
- 支援 JWT Bearer Token 與 Cookie 兩種驗證方式
- 手動管理 `on()` 事件訂閱
- Pretty-print 訊息串流，支援折疊
- 全域設定（URL / JWT）可被各 Panel 覆寫

**Non-Goals:**
- 不提供負載 / 壓力測試功能
- 不支援腳本化 / 自動化測試
- 不提供後端 Mock Server
- 不需要持久化儲存（無資料庫）

## Decisions

### D1：State 管理 — Pinia

使用 Pinia 管理全域狀態（connections、events、messages、globalConfig）。

**理由**：Vue3 官方推薦，TypeScript 支援佳，比 Vuex 更輕量。比起純 `reactive()` 更易於 DevTools 除錯。

### D2：可拖曳 Panel — vue-draggable-resizable

使用 `vue-draggable-resizable` 套件實作 Hub Panel 的自由拖曳與縮放。

**理由**：同時提供 drag + resize，API 簡潔，Vue3 支援良好。vue-grid-layout 的網格對齊對本工具過於死板。

**替代方案考慮**：自行實作 `useDraggable` composable — 工作量過大，非核心功能。

### D3：SignalR 連線管理 — HubConnection per Panel

每個 Hub Panel 各自維護一個獨立的 `HubConnection` 實例，儲存於 Pinia store 的 Map 中。

```
connections: Map<panelId, HubConnection>
```

**理由**：SignalR 的 `HubConnection` 是有狀態的物件，各 Hub path 必須有獨立連線。共用連線無法對應多個 Hub path。

### D4：Auth 策略 — 全域 + Panel 覆寫

全域設定（globalConfig）保存 Server URL 與 JWT Token，作為所有 Panel 的預設值。個別 Panel 可設定自訂 URL 或 Token 來覆寫全域設定。

```
effectiveUrl  = panel.customUrl  ?? globalConfig.serverUrl + panel.hubPath
effectiveToken = panel.customToken ?? globalConfig.jwtToken
```

**理由**：同一台 server 的情況下，重複貼 URL / Token 非常繁瑣。覆寫機制保留測試不同環境的彈性。

### D5：訊息顯示 — Pretty-print + 折疊

訊息串流中，JSON payload 使用 `JSON.stringify(data, null, 2)` 格式化。每筆訊息可點擊標題列進行折疊/展開。

**理由**：純字串格式化，零套件依賴，可讀性大幅提升。折疊功能解決訊息量大時的串流雜亂問題。

### D6：元件結構

```
src/
├── components/
│   ├── GlobalConfigBar.vue     ← 頂部全域設定
│   ├── WorkspaceCanvas.vue     ← 拖曳畫布容器
│   ├── HubPanel/
│   │   ├── HubPanel.vue        ← Panel 主元件
│   │   ├── PanelHeader.vue     ← 標題、連線狀態、關閉
│   │   ├── ConnectionConfig.vue ← Hub path / 自訂 URL / Token
│   │   ├── EventRegistry.vue   ← on() 事件訂閱管理
│   │   ├── MessageStream.vue   ← 訊息串流顯示
│   │   └── SendForm.vue        ← 傳送 method + payload
├── stores/
│   ├── globalConfig.ts         ← Server URL, JWT Token
│   └── connections.ts          ← HubConnection 狀態管理
├── composables/
│   └── useHubConnection.ts     ← SignalR 連線邏輯封裝
└── types/
    └── index.ts                ← HubPanel, Message, EventSubscription 型別
```

## Risks / Trade-offs

- **CORS 問題** → 目標 SignalR Server 必須允許工具的 Origin。開發時需設定 `AllowAnyOrigin` 或指定 Origin。說明文件需提示此設定。
- **Cookie 驗證限制** → Cookie 模式依賴瀏覽器自動攜帶，工具本身無法注入 Cookie。使用者需先在同一瀏覽器完成登入。
- **vue-draggable-resizable 的 Vue3 相容性** → 需確認套件版本支援 Vue3，必要時使用社群維護的 fork（`vue-draggable-resizable-next`）。
- **Panel 數量過多** → 過多 Panel 可能導致畫面擁擠。初版不限制數量，留待後續加入上限或管理機制。

## Open Questions

- 是否需要支援「儲存 / 載入設定」（export/import JSON）？初版可暫不實作。
- Panel 佈局是否需要在重整後保留？可考慮 `localStorage` 持久化，非初版必要。
