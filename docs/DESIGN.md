# 介面設計：Light Crysis HUD

沿用 AUTO-STUDY 的「淺色戰術 HUD」版型，色調配合學時光標誌（深藍 `#151F38`、金 `#EBC77B`、古銅 `#97651E`）。樣式寫在 `app/globals.css`，共用元件放在 `components/hud.tsx`。新頁面請用這些元件，不要自己另寫一套卡片。

## 原則

- **底色**：暖白 `#F4F2EC`，上面疊 40px 的淡深藍格線（寫在 `body`）。
- **面板**：白底，2px `sky-600/35` 框線；編號標籤深藍底、金色數字；頁尾是金色斜紋。**沒有圓角**（`@theme` 已把 radius 設為 0；只有小圓點用 `rounded-full`）。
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

  `app/globals.css` 直接覆寫了 Tailwind 的兩組色階，所以頁面上寫 `sky-*`、`orange-*` 實際出來的是標誌的顏色：

  | 類別 | 實際顏色 | 用途 |
  |---|---|---|
  | `sky-*` | 深藍（`sky-800` = 標誌深藍） | 主色、按鈕、選中、框線、連結 |
  | `orange-*` | 金到古銅（`orange-300` = 金、`orange-600` = 古銅） | 強調、待處理、提醒（DIRECTIVE）、重點字 |
  | emerald | 綠 | 完成、通過、上課中 |
  | violet | 紫 | 次要統計 |
  | rose | 紅 | 錯誤、取消、停權 |
  | slate | 灰 | 停用、已結束 |

- **按鈕**：`btn-gold`（金底深藍字）用在最主要的行動，例如「開始找老師」「免費註冊」；`btn-primary`（深藍）用在一般送出；`btn-secondary`（白底框線）用在次要動作。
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
| `HudDivider` | 深藍到金的漸層分隔線。 |
| `BrandMark` | 學時光標誌（`public/logo.png`），品牌文字在 `lib/brand.ts`，網站圖示在 `app/icon.png`。 |

`card`、`btn-primary`、`btn-gold`、`btn-secondary`、`btn-danger`、`btn-dark`、`input`、`label`、`badge` 這些類別也已經套用 HUD 外觀，表單可以直接用。

## 版面

- 頂部有兩列：
  - 遙測條：系統名稱和目前身分（`STUDENT ACCESS` 等）。
  - 選單列：選單項目置中，不鋪滿到兩側。
- 內容最寬 `max-w-6xl`。
- 分頁（`components/tabs.tsx`）用分段切換樣式。手機上會隱藏英文代號，讓分頁都排得下。
- 視訊教室外框一樣用 HUD 樣式，標題列有 `LIVE` 標記。裡面的 LiveKit 控制列維持深色主題。
- 每個頁面都檢查過寬度 1440 和 390，不會出現橫向捲動。
