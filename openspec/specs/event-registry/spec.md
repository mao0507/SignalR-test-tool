## ADDED Requirements

### Requirement: 新增事件訂閱
系統 SHALL 允許使用者為每個 Hub Panel 手動新增 `on()` 事件訂閱，指定要監聽的 event name。

#### Scenario: 新增事件訂閱
- **WHEN** 使用者在 Event Registry 輸入 event name 並點擊「新增」
- **THEN** 系統 SHALL 呼叫 `HubConnection.on(eventName, handler)` 並在訂閱清單中顯示該事件
- **THEN** handler 接收到訊息時 SHALL 將訊息寫入訊息串流

#### Scenario: 連線前新增訂閱
- **WHEN** 使用者在 Panel 尚未連線時新增事件訂閱
- **THEN** 系統 SHALL 儲存訂閱設定，並在成功連線後自動套用所有已設定的訂閱

### Requirement: 移除事件訂閱
系統 SHALL 允許使用者移除已訂閱的事件。

#### Scenario: 移除事件訂閱
- **WHEN** 使用者點擊訂閱清單中某事件的「移除」按鈕
- **THEN** 系統 SHALL 呼叫 `HubConnection.off(eventName)` 並從清單中移除該事件

### Requirement: 訂閱清單顯示
Panel SHALL 顯示目前已訂閱的事件清單。

#### Scenario: 顯示訂閱清單
- **WHEN** 使用者查看 Event Registry 區塊
- **THEN** 系統 SHALL 顯示所有已訂閱的 event name 清單，以及各事件的收訊狀態（收到幾筆訊息）

### Requirement: 重複訂閱防護
系統 SHALL 防止同一 Panel 重複訂閱相同的 event name。

#### Scenario: 新增已存在的 event name
- **WHEN** 使用者輸入一個已在訂閱清單中的 event name
- **THEN** 系統 SHALL 顯示錯誤提示「該事件已訂閱」，不重複新增
