# 介面設計：Light Crysis HUD

跟 AUTO-STUDY 同一套「淺色戰術 HUD」外觀。樣式寫在 `app/globals.css`，共用元件放在 `components/hud.tsx`。新頁面請用這些元件，不要自己另寫一套卡片。

## 原則

- **底色**：`#EEF3F8`，上面疊 40px 的淡藍格線（寫在 `body`）。
- **面板**：白底，2px `sky-600/35` 框線。**沒有圓角**（`@theme` 已把 radius 設為 0；只有小圓點用 `rounded-full`）。
- **斜切角**：
  - 卡片切右上和左下角（`chamfer-card`）。
  - 按鈕切右上角（`chamfer-btn`），滑過會往右推 3px。
  - 面板的編號標籤切右下角（`select-badge`）。
- **字型**：
  - 中文用 Noto Sans TC。
  - 英文代號用 Rajdhani（`font-hud`）。
  - 數字和時間用 JetBrains Mono（`font-mono-num`）。
- **標題**：英文代號 + ` // ` + 中文，例如 `SCHEDULE // 即將上課`。
- **顏色**：

  | 色調 | 用途 |
  |---|---|
  | sky | 主色、連結、選中 |
  | emerald | 完成、通過、上課中 |
  | orange | 待處理、提醒（DIRECTIVE） |
  | violet | 次要統計 |
  | rose | 錯誤、取消、停權 |
  | slate | 停用、已結束 |

- **動畫**：面板進場淡入（`animate-hud`），`radar-spin` 可用於載入中的雷達圖示。使用者開啟「減少動態效果」時全部關閉。

## 元件（`components/hud.tsx`）

| 元件 | 用途 |
|---|---|
| `HudPanel` | 頁面主區塊。左上是 `SELECT 01` 編號標籤，接標題列，底部是斜紋頁尾（`footer` 可放統計）。 |
| `HudCard` | 小卡片，左側 4px 色條加斜切角，`tone` 決定顏色。 |
| `HudTag` | 狀態或科目的小標籤。 |
| `HudLabel` | 小標：`CODE // 中文`。 |
| `HudStat` | 數字指標卡（管理後台用）。 |
| `Directive` | 橘色提醒橫幅（審核中、教室已開放、待審核）。 |
| `HudEmpty` | 空狀態：細格底加虛線框。 |
| `HudDivider` | 藍到紫的漸層分隔線。 |
| `BrandMark` | 學時光標誌（`public/logo.png`），品牌文字在 `lib/brand.ts`，網站圖示在 `app/icon.png`。 |

`card`、`btn-primary`、`btn-secondary`、`btn-danger`、`btn-dark`、`input`、`label`、`badge` 這些類別也已經套用 HUD 外觀，表單可以直接用。

## 版面

- 頂部有兩列：
  - 遙測條：系統名稱和目前身分（`STUDENT ACCESS` 等）。
  - 選單列：選單項目置中，不鋪滿到兩側。
- 內容最寬 `max-w-6xl`。
- 分頁（`components/tabs.tsx`）用分段切換樣式。手機上會隱藏英文代號，讓分頁都排得下。
- 視訊教室外框一樣用 HUD 樣式，標題列有 `LIVE` 標記。裡面的 LiveKit 控制列維持深色主題。
- 每個頁面都檢查過寬度 1440 和 390，不會出現橫向捲動。
