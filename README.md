# 好學家教 — 線上一對一家教平台

學生找老師、預約時段，時間到了直接在網頁上視訊上課。

- **框架**：Next.js 16（App Router、Server Actions）+ TypeScript + Tailwind CSS 4
- **資料庫**：PostgreSQL + Prisma
- **登入**：Email + 密碼（bcrypt 雜湊，JWT 存在 httpOnly cookie）
- **視訊**：LiveKit（`@livekit/components-react`，含視訊、麥克風、螢幕分享、文字聊天）
- **部署**：Vercel

## 功能（Phase 1）

| 角色 | 功能 |
|---|---|
| 學生 | 註冊／登入、填寫個人檔案、依科目或關鍵字找老師、預約時段（可留言給老師）、取消預約、進入教室 |
| 老師 | 註冊／登入、填寫個人檔案（科目、時薪、自介）、新增可上課時段（可每週重複）、查看預約、取消預約、進入教室 |
| 管理員 | 總覽（老師／學生數、課程數、待審核清單）、老師列表（依狀態／科目篩選、搜尋姓名或 Email，含上課與時段統計）、老師詳細資料（完整檔案、預約與上課紀錄）、審核老師（核准／退件／停權）、預覽未核准老師的公開頁 |

規則：

- 老師要經管理員核准才會出現在老師列表，被退件的老師修改檔案後會自動重新送審。
- 同一時段只能被一位學生預約（資料庫層級的條件式更新，不會重複預約）。
- 開始上課前，學生與老師都可以取消；取消後時段會重新開放。
- 教室在**上課前 10 分鐘到下課後 15 分鐘**開放，只有該堂課的老師與學生能進入；LiveKit token 由伺服器簽發，有效期限只到教室關閉為止。
- 所有時間都以台灣時間（UTC+8）輸入與顯示。

## 本機開發（在自己電腦上跑起來）

### 1. 先安裝兩個工具（只需做一次）

- [Node.js](https://nodejs.org) 20 以上（選 LTS 版）
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)：用來跑資料庫和視訊伺服器，裝好後打開它

### 2. 下載程式並安裝套件

```bash
git clone https://github.com/czpeanut/tutor.git
cd tutor
git checkout claude/festive-ptolemy-6ou4lc
npm install
```

### 3. 啟動資料庫與視訊伺服器

```bash
docker compose up -d
```

### 4. 建立設定檔

把 `.env.example` 複製一份改名成 `.env`（Windows 可用 `copy .env.example .env`，Mac / Linux 用 `cp .env.example .env`），
再執行下面指令產生一串亂碼，貼到 `.env` 的 `AUTH_SECRET=""` 引號中：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 5. 建立資料表與管理員帳號

```bash
npx prisma migrate deploy
npm run create-admin -- admin@example.com 你的管理員密碼
```

### 6. 啟動網站

```bash
npm run dev
```

打開 http://localhost:3000 就能使用。

### 怎麼試一堂課

1. 用 `admin@example.com` 登入 →「管理後台」
2. 開另一個瀏覽器（或無痕視窗）註冊一個**老師**，填好個人檔案，到「開課時段」新增一個幾分鐘後開始的時段
3. 回管理後台 →「老師」→ 點這位老師 →「核准」
4. 再開一個視窗註冊**學生** →「找老師」→ 預約剛剛的時段
5. 老師、學生各自在「我的課程」按「進入教室」，就能互相視訊

下次要再開，只需要 `docker compose up -d` 和 `npm run dev`；關掉用 `Ctrl + C` 和 `docker compose down`。

## 部署到 Vercel

資料庫和 student-app（Codex Study）、AUTO-STUDY 共用同一個 Supabase 專案，但家教平台只用自己的 `tutor` 區塊和專用帳號，讀不到另外兩邊的資料。詳見 [docs/DATA-SEPARATION.md](docs/DATA-SEPARATION.md)。

1. **資料庫**：照 `docs/DATA-SEPARATION.md` 的「第一次設定」在 Supabase 執行 `supabase/tutor-setup.sql`，組出 `DATABASE_URL`、`DIRECT_URL`。
2. **LiveKit**：在 [LiveKit Cloud](https://cloud.livekit.io) 建專案，於 Settings → Keys 取得 URL、API Key、API Secret。
3. **Vercel**：匯入這個 GitHub repo，在 Environment Variables 設定：
   - `DATABASE_URL`、`DIRECT_URL`
   - `AUTH_SECRET`（用上面第 4 步的指令再產生一組新的，不要跟本機共用）
   - `LIVEKIT_URL`（例如 `wss://xxx.livekit.cloud`）
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
4. 部署。`vercel-build` 會自動執行 `prisma migrate deploy` 在 `tutor` 區塊建立資料表；`vercel.json` 已把主機固定在東京（`hnd1`），跟 Supabase 同區，不要改。
5. 建立管理員：在本機把 `.env` 的 `DATABASE_URL`、`DIRECT_URL` 暫時改成正式的網址，執行 `npm run create-admin -- <email> <密碼>`，再改回來。

## 專案結構

```
app/
  actions/              Server Actions（auth、profile、slots、bookings、admin）
  register/ login/      註冊、登入
  teachers/             老師列表與老師個人頁（含預約）
  dashboard/            我的課程、個人檔案、開課時段（老師）
  admin/                管理後台（總覽、老師列表、老師詳細資料與審核）
  classroom/[bookingId] 視訊教室
lib/                    db、session、時間工具、LiveKit token
prisma/schema.prisma    資料模型
supabase/tutor-setup.sql 共用 Supabase 上的專用帳號與 tutor 區塊
docs/DATA-SEPARATION.md 和 student-app、AUTO-STUDY 的資料分隔與搬遷
docker-compose.yml      本機開發用的資料庫與 LiveKit
scripts/create-admin.ts 建立管理員帳號
```

## 之後可以做

- 白板（tldraw，透過 LiveKit data channel 同步）、上課錄影
- Email／LINE 上課提醒、忘記密碼、Email 驗證
- 評價系統
- 金流（綠界 / TapPay）與老師撥款
- 登入失敗次數限制
