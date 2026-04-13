## 1. 專案初始化

- [x] 1.1 使用 Vite 建立 Vue3 + TypeScript 專案（`npm create vite@latest`）
- [x] 1.2 安裝並設定 Tailwind CSS
- [x] 1.3 安裝相依套件：`@microsoft/signalr`、`pinia`、`vue-draggable-resizable`
- [x] 1.4 建立專案目錄結構（`components/`、`stores/`、`composables/`、`types/`）
- [x] 1.5 定義 TypeScript 型別（`HubPanelConfig`、`Message`、`EventSubscription`、`ConnectionStatus`）

## 2. Pinia Store

- [x] 2.1 建立 `globalConfig` store（serverUrl、jwtToken）
- [x] 2.2 建立 `connections` store（panels Map、新增/移除 Panel、連線狀態）
- [x] 2.3 在 `connections` store 中管理每個 Panel 的 messages 陣列
- [x] 2.4 在 `connections` store 中管理每個 Panel 的 eventSubscriptions 陣列

## 3. SignalR 連線邏輯

- [x] 3.1 建立 `useHubConnection` composable，封裝 HubConnectionBuilder 邏輯
- [x] 3.2 實作 effective URL 計算（全域 URL + Hub Path，或 Panel 自訂 URL）
- [x] 3.3 實作 JWT Token accessTokenFactory（全域或 Panel 自訂）
- [x] 3.4 實作 Cookie 模式（`withCredentials: true`）
- [x] 3.5 實作連線狀態追蹤（`onclose`、`onreconnecting`、`onreconnected`）
- [x] 3.6 實作斷線邏輯（`HubConnection.stop()`）

## 4. 全域設定列

- [x] 4.1 建立 `GlobalConfigBar.vue`，包含 Server URL 與 JWT Token 輸入欄
- [x] 4.2 JWT Token 欄位使用 `type="password"` 遮罩顯示
- [x] 4.3 將 GlobalConfigBar 綁定至 `globalConfig` store

## 5. Hub Panel UI

- [x] 5.1 建立 `WorkspaceCanvas.vue`，作為可拖曳畫布容器
- [x] 5.2 建立 `PanelHeader.vue`，顯示 Hub name、連線狀態指示燈、關閉按鈕
- [x] 5.3 建立 `ConnectionConfig.vue`，包含 Hub Path、自訂 URL、自訂 Token、Cookie 模式勾選
- [x] 5.4 建立 `HubPanel.vue`，整合 vue-draggable-resizable，設定最小寬/高
- [x] 5.5 實作「+ 新增 Hub」按鈕，在畫布上新增 Panel
- [x] 5.6 實作 Panel 關閉時自動斷線邏輯

## 6. Event Registry

- [x] 6.1 建立 `EventRegistry.vue`，包含 event name 輸入欄與「新增」按鈕
- [x] 6.2 實作新增訂閱（呼叫 `HubConnection.on()`，或在連線前暫存）
- [x] 6.3 實作連線成功後自動套用暫存的事件訂閱
- [x] 6.4 實作移除訂閱（呼叫 `HubConnection.off()`）
- [x] 6.5 實作重複訂閱防護（顯示錯誤提示）
- [x] 6.6 顯示各事件已接收訊息數量

## 7. 訊息串流與 Send Form

- [x] 7.1 建立 `MessageStream.vue`，顯示訊息列表（RECEIVE / SEND / SYSTEM）
- [x] 7.2 實作 JSON pretty-print（`JSON.stringify(data, null, 2)`）
- [x] 7.3 實作非 JSON payload 的純文字顯示
- [x] 7.4 實作訊息折疊 / 展開（點擊標題列）
- [x] 7.5 實作自動捲動（新訊息到來時捲到底部）
- [x] 7.6 實作手動捲動時暫停自動捲動
- [x] 7.7 實作「清除」按鈕
- [x] 7.8 建立 `SendForm.vue`，包含 method name 輸入欄與 payload textarea
- [x] 7.9 實作傳送邏輯（`HubConnection.invoke()`）
- [x] 7.10 實作未連線時禁止傳送（按鈕 disabled + 提示）
- [x] 7.11 實作 payload JSON 格式驗證（傳送前 JSON.parse 校驗）

## 8. 整合與收尾

- [x] 8.1 整合所有元件至 `App.vue`
- [x] 8.2 處理 CORS 問題說明（在 README 或工具內提示）
- [x] 8.3 基本 RWD 調整（確保在 1280px 以上螢幕正常顯示）
- [ ] 8.4 手動端對端測試（對接本地 SignalR Server 驗證完整流程）
