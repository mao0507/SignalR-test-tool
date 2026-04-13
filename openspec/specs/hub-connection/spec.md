## ADDED Requirements

### Requirement: 建立 HubConnection
系統 SHALL 使用 `@microsoft/signalr` 的 `HubConnectionBuilder` 為每個 Panel 建立獨立的 `HubConnection` 實例，連線目標為 Panel 的 effective URL（全域 Server URL + Hub path，或 Panel 自訂 URL）。

#### Scenario: 使用全域設定建立連線
- **WHEN** Panel 未設定自訂 URL，且全域 Server URL 已填寫
- **THEN** 系統 SHALL 組合全域 Server URL 與 Panel 的 Hub path 作為連線 URL

#### Scenario: 使用 Panel 自訂 URL 建立連線
- **WHEN** Panel 設定了自訂 URL
- **THEN** 系統 SHALL 使用 Panel 自訂 URL，忽略全域 Server URL

### Requirement: JWT Bearer Token 驗證
系統 SHALL 支援在 HubConnection 建立時透過 `accessTokenFactory` 傳入 JWT Bearer Token。

#### Scenario: 使用全域 JWT Token
- **WHEN** Panel 未設定自訂 Token，且全域 JWT Token 已填寫
- **THEN** 系統 SHALL 使用全域 JWT Token 作為 `accessTokenFactory` 的回傳值

#### Scenario: 使用 Panel 自訂 Token
- **WHEN** Panel 設定了自訂 JWT Token
- **THEN** 系統 SHALL 使用 Panel 自訂 Token，忽略全域 Token

#### Scenario: 無 Token 時連線
- **WHEN** 全域與 Panel 皆未設定 JWT Token
- **THEN** 系統 SHALL 不帶 Token 建立連線（適用無驗證或 Cookie 驗證的 Hub）

### Requirement: Cookie 驗證模式
系統 SHALL 支援 `withCredentials: true` 模式，允許瀏覽器自動攜帶 Cookie。

#### Scenario: 啟用 Cookie 模式
- **WHEN** Panel 勾選「使用 Cookie 驗證」
- **THEN** 系統 SHALL 在 `withUrl` 選項中設定 `withCredentials: true`

### Requirement: 連線狀態追蹤
系統 SHALL 追蹤每個 Panel 的連線狀態，狀態值包含：`disconnected`、`connecting`、`connected`、`error`。

#### Scenario: 連線成功
- **WHEN** `HubConnection.start()` resolve
- **THEN** 系統 SHALL 將 Panel 狀態更新為 `connected`

#### Scenario: 連線失敗
- **WHEN** `HubConnection.start()` reject
- **THEN** 系統 SHALL 將 Panel 狀態更新為 `error`，並記錄錯誤訊息至訊息串流

#### Scenario: 連線中斷
- **WHEN** `HubConnection.onclose` 事件觸發
- **THEN** 系統 SHALL 將 Panel 狀態更新為 `disconnected`

### Requirement: 手動斷線
系統 SHALL 提供手動斷線功能，呼叫 `HubConnection.stop()`。

#### Scenario: 使用者點擊斷線
- **WHEN** 使用者點擊 Panel 的「斷線」按鈕
- **THEN** 系統 SHALL 呼叫 `HubConnection.stop()` 並將狀態更新為 `disconnected`

#### Scenario: 關閉 Panel 時自動斷線
- **WHEN** 使用者關閉 Hub Panel
- **THEN** 系統 SHALL 自動呼叫 `HubConnection.stop()` 後移除 Panel
