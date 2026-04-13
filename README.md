# SignalR Test Tool

瀏覽器版 SignalR 手動測試工具，支援同時連線多個 Hub，可即時收發訊息。

## 功能

- **多 Hub 並行** — 可拖曳、可縮放的 Panel，同時監控多個 Hub
- **彈性連線設定** — 每個 Panel 獨立設定 Server URL、Hub 路徑、JWT Token
- **事件訂閱管理** — 手動新增 / 移除 `on()` 監聽，連線前設定連線後自動套用
- **訊息串流** — Pretty-print JSON、折疊/展開、全部/接收/傳送分類篩選
- **Invoke 傳送** — 輸入 method name 與 JSON payload，即時呼叫 Hub 方法
- **Skip Negotiate** — 可選擇略過 HTTP negotiate，直接走 WebSocket

## 快速開始

```bash
npm install
npm run dev
```

開啟瀏覽器至 `http://localhost:5173`（port 可能因占用而不同，請以 terminal 顯示為準）。

## 使用方式

1. 點擊右上角「**+ 新增 Hub**」建立 Panel
2. 填入連線資訊：

   | 欄位 | 說明 | 範例 |
   |------|------|------|
   | Server | SignalR Server 基底 URL | `https://your-server.com` |
   | Hub | Hub 路徑 | `chat/managerhub` |
   | Token | JWT Bearer Token（選填） | `eyJhbGci...` |
   | Skip Negotiate | 略過 negotiate，直接走 WebSocket | 依 Server 決定 |

3. 按「**連線**」
4. 在「**事件訂閱**」區塊輸入 event name 新增監聽（相當於 `on('EventName', ...)`）
5. 在底部「**Send Form**」輸入 method name 與 payload 發送（相當於 `invoke('MethodName', {...})`）

## CORS 問題

若目標 Server 未設定 CORS，瀏覽器會擋下 negotiate 的 HTTP 請求。

**解法一：啟用 Skip Negotiate（推薦）**

勾選 Panel 內的「Skip Negotiate」，直接走 WebSocket，不發 HTTP negotiate 請求。

> 注意：Server 需支援直接 WebSocket 連線。ASP.NET Core SignalR 預設支援。

**解法二：使用內建 Proxy Server**

```bash
# 開另一個 terminal
PROXY_TARGET=https://your-server.com npm run proxy
```

啟動後，Panel 的 Server 欄位填 `http://localhost:8765`，Hub 欄位填 Hub 路徑，即可透過 Proxy 連線。

## 技術棧

- [Vite](https://vite.dev/) + [Vue 3](https://vuejs.org/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [@microsoft/signalr](https://www.npmjs.com/package/@microsoft/signalr)
- [Pinia](https://pinia.vuejs.org/)
- [vue3-draggable-resizable](https://github.com/a7650/vue3-draggable-resizable)

## Scripts

| 指令 | 說明 |
|------|------|
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 建置正式版本 |
| `npm run proxy` | 啟動 CORS Proxy Server（port 8765） |
