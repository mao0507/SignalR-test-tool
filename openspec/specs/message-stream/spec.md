## ADDED Requirements

### Requirement: 訊息串流顯示
每個 Hub Panel SHALL 顯示一個即時訊息串流，記錄所有收發訊息與系統事件。

#### Scenario: 接收訊息顯示
- **WHEN** Hub 推送訊息至已訂閱的事件
- **THEN** 訊息串流 SHALL 新增一筆記錄，包含：時間戳記（HH:mm:ss.SSS）、方向標示（`▼ RECEIVE`）、event name、以及 pretty-print 的 payload

#### Scenario: 傳送訊息顯示
- **WHEN** 使用者透過 SendForm 成功傳送訊息
- **THEN** 訊息串流 SHALL 新增一筆記錄，包含：時間戳記、方向標示（`▲ SEND`）、method name、以及 pretty-print 的 payload

#### Scenario: 系統事件顯示
- **WHEN** 連線狀態發生變化（連線成功、斷線、連線錯誤）
- **THEN** 訊息串流 SHALL 新增一筆系統記錄（`⚡ SYSTEM`），說明狀態變化內容

### Requirement: JSON Payload Pretty-print
訊息串流中的 JSON payload SHALL 使用縮排格式顯示（`JSON.stringify(data, null, 2)`）。

#### Scenario: 顯示 JSON payload
- **WHEN** 接收或傳送的 payload 為有效 JSON 物件或陣列
- **THEN** 系統 SHALL 以 2 格縮排的 pretty-print 格式顯示

#### Scenario: 非 JSON payload 的處理
- **WHEN** payload 為純字串或無法 JSON.parse 的內容
- **THEN** 系統 SHALL 直接顯示原始字串，不進行格式化

### Requirement: 訊息折疊
每筆訊息 SHALL 支援折疊 / 展開功能。

#### Scenario: 折疊訊息
- **WHEN** 使用者點擊訊息的標題列（時間戳記 + 方向 + event name 那一行）
- **THEN** 系統 SHALL 隱藏 payload 內容，只保留標題列

#### Scenario: 展開訊息
- **WHEN** 訊息處於折疊狀態，使用者再次點擊標題列
- **THEN** 系統 SHALL 展開顯示 payload 內容

### Requirement: 訊息串流自動捲動
訊息串流 SHALL 在新訊息加入時自動捲動至最底部。

#### Scenario: 新訊息加入時自動捲動
- **WHEN** 新訊息被加入串流，且使用者當前位置在串流底部附近
- **THEN** 串流 SHALL 自動捲動至最新訊息

#### Scenario: 使用者手動捲動時不自動捲動
- **WHEN** 使用者主動向上捲動查看歷史訊息
- **THEN** 串流 SHALL 停止自動捲動，保持使用者當前位置

### Requirement: 清除訊息串流
系統 SHALL 提供清除訊息串流的功能。

#### Scenario: 清除所有訊息
- **WHEN** 使用者點擊「清除」按鈕
- **THEN** 系統 SHALL 清空該 Panel 的所有訊息記錄

### Requirement: Send Form
每個 Hub Panel SHALL 提供傳送表單，包含 method name 輸入欄與 JSON payload 編輯區。

#### Scenario: 傳送訊息
- **WHEN** 使用者填入 method name 與 payload，點擊「Send」
- **THEN** 系統 SHALL 呼叫 `HubConnection.invoke(methodName, ...args)` 並將傳送記錄寫入訊息串流

#### Scenario: 未連線時傳送
- **WHEN** 使用者嘗試傳送訊息，但 Panel 未處於 `connected` 狀態
- **THEN** 系統 SHALL 顯示錯誤提示，禁止傳送

#### Scenario: Payload 為無效 JSON
- **WHEN** 使用者輸入無法 JSON.parse 的 payload 並點擊「Send」
- **THEN** 系統 SHALL 顯示 JSON 格式錯誤提示，不傳送訊息
