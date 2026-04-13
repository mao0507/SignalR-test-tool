## ADDED Requirements

### Requirement: Hub Panel 建立
系統 SHALL 允許使用者新增 Hub Panel，每個 Panel 代表一個獨立的 SignalR Hub 連線。

#### Scenario: 新增 Panel
- **WHEN** 使用者點擊「+ 新增 Hub」按鈕
- **THEN** 系統 SHALL 在畫布上建立一個新的 Hub Panel，預設位置為畫布中央偏移處，狀態為 `disconnected`

### Requirement: Hub Panel 可拖曳
系統 SHALL 允許使用者在畫布上自由拖曳 Hub Panel 至任意位置。

#### Scenario: 拖曳 Panel
- **WHEN** 使用者拖曳 Panel 標題列
- **THEN** Panel SHALL 跟隨滑鼠移動，放開後停留於新位置

### Requirement: Hub Panel 可縮放
系統 SHALL 允許使用者透過拖曳 Panel 邊框或角落來調整 Panel 大小。

#### Scenario: 縮放 Panel
- **WHEN** 使用者拖曳 Panel 的邊框或角落
- **THEN** Panel SHALL 調整至新尺寸，最小寬度 320px，最小高度 400px

### Requirement: Hub Panel 關閉
系統 SHALL 允許使用者關閉 Hub Panel。

#### Scenario: 關閉已連線的 Panel
- **WHEN** 使用者點擊 Panel 的關閉按鈕，且 Panel 處於 `connected` 狀態
- **THEN** 系統 SHALL 先斷線，再從畫布移除該 Panel

#### Scenario: 關閉未連線的 Panel
- **WHEN** 使用者點擊 Panel 的關閉按鈕，且 Panel 處於 `disconnected` 狀態
- **THEN** 系統 SHALL 直接移除該 Panel

### Requirement: Panel 連線設定
每個 Hub Panel SHALL 提供以下連線設定欄位：
- Hub Path（必填，例如 `/chatHub`）
- 自訂 Server URL（選填，覆寫全域設定）
- 自訂 JWT Token（選填，覆寫全域設定）
- Cookie 驗證模式（勾選框）

#### Scenario: 填入 Hub Path 後連線
- **WHEN** 使用者填入 Hub Path 並點擊「連線」按鈕
- **THEN** 系統 SHALL 使用 effective URL（全域或自訂）建立 HubConnection 並開始連線

### Requirement: Panel 連線狀態視覺指示
Panel 標題列 SHALL 顯示當前連線狀態的視覺指示。

#### Scenario: 顯示連線狀態
- **WHEN** Panel 的連線狀態改變
- **THEN** 標題列 SHALL 更新狀態指示（`disconnected` 灰色、`connecting` 黃色動畫、`connected` 綠色、`error` 紅色）
