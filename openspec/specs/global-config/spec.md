## ADDED Requirements

### Requirement: 全域 Server URL 設定
系統 SHALL 提供一個全域 Server URL 輸入欄，作為所有 Hub Panel 的預設 Server 基底 URL。

#### Scenario: 設定全域 Server URL
- **WHEN** 使用者在頂部 GlobalConfigBar 輸入 Server URL（例如 `https://my-server.com`）
- **THEN** 系統 SHALL 將此 URL 儲存為全域設定，所有未設定自訂 URL 的 Panel 皆使用此值

### Requirement: 全域 JWT Token 設定
系統 SHALL 提供一個全域 JWT Token 輸入欄，作為所有 Hub Panel 的預設 Bearer Token。

#### Scenario: 設定全域 JWT Token
- **WHEN** 使用者在 GlobalConfigBar 貼上 JWT Token
- **THEN** 系統 SHALL 將此 Token 儲存為全域設定，所有未設定自訂 Token 的 Panel 皆使用此值

#### Scenario: JWT Token 遮罩顯示
- **WHEN** 使用者填入 JWT Token
- **THEN** 系統 SHALL 以密碼輸入框（`type="password"`）形式顯示，避免 Token 外洩

### Requirement: Panel 層級的設定覆寫
每個 Hub Panel SHALL 可選擇性地設定自訂 URL 與自訂 JWT Token，以覆寫全域設定。

#### Scenario: Panel 使用自訂 URL
- **WHEN** Panel 的自訂 URL 欄位有值
- **THEN** 系統 SHALL 使用 Panel 自訂 URL，不拼接 Hub path，不使用全域 URL

#### Scenario: Panel 使用全域 URL 加 Hub Path
- **WHEN** Panel 的自訂 URL 欄位為空
- **THEN** 系統 SHALL 組合全域 Server URL 與 Hub Path 作為連線 URL（`globalUrl.trimEnd('/') + hubPath`）

### Requirement: 全域設定變更不影響已連線的 Panel
已處於 `connected` 狀態的 Panel 在全域設定變更後 SHALL 不受影響。

#### Scenario: 變更全域設定時已連線的 Panel
- **WHEN** 使用者修改全域 Server URL 或 JWT Token
- **THEN** 已連線的 Panel SHALL 維持當前連線不中斷
- **THEN** 只有下次重新連線時才使用新的全域設定
