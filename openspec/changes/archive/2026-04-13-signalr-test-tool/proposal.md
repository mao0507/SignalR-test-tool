## Why

開發 SignalR 後端時，缺乏一個能夠同時連接多個 Hub、手動訂閱事件並即時收發訊息的視覺化測試工具。現有工具（如 Postman）不支援 SignalR 協議，導致開發與除錯效率低落。

## What Changes

- 全新建立 SignalR 測試工具 Web App（Vite + Vue3 + TypeScript + Tailwind）
- 支援同時開啟多個可拖曳、可縮放的 Hub Panel
- 每個 Panel 可獨立連線至不同 Hub path，支援 JWT / Cookie 驗證
- 手動管理 `on()` 事件訂閱清單，即時接收並顯示 Hub 推送訊息
- 提供傳送介面，輸入 method name 與 JSON payload 呼叫 Hub method
- 訊息串流以 pretty-print 純文字顯示，支援折疊

## Capabilities

### New Capabilities

- `hub-connection`: 管理 SignalR HubConnection 的建立、連線、斷線與認證（JWT / Cookie）
- `hub-panel`: 可拖曳縮放的 Hub 面板 UI，包含連線設定、事件訂閱、訊息串流與傳送表單
- `event-registry`: 手動新增 / 移除 `on()` 事件訂閱，動態綁定訊息處理器
- `message-stream`: 即時顯示收發訊息串流，pretty-print JSON，支援折疊
- `global-config`: 全域 Server URL 與 JWT Token 設定，各 Panel 可繼承或覆寫

### Modified Capabilities

（無，這是全新專案）

## Impact

- 新增專案：Vite + Vue3 + TypeScript + Tailwind CSS
- 新增相依套件：`@microsoft/signalr`、`vue-draggable-resizable`、`pinia`
- 純前端應用，無後端服務
- 需要目標 SignalR Server 允許 CORS（開發環境）
