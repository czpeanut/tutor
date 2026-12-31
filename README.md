# 學時光 — [AI]線上個指中心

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
| 老師 | 註冊／登入、填寫個人檔案（照片、就讀高中與大學、教學科目、時薪、教學特色、學經歷；學測成績、電話與選填的通訊地址只有管理員看得到）、新增可上課時段（可每週重複）、查看預約、取消預約、進入教室 |
| 管理員 | 總覽（老師／學生數、課程數、待審核清單）、老師列表（依狀態／科目篩選、搜尋姓名或 Email，含上課與時段統計）、老師詳細資料（完整檔案、預約與上課紀錄）、審核老師（核准／退件／停權）、預覽未核准老師的公開頁 |

規則：

- 老師要經管理員核准才會出現在老師列表，被退件的老師修改檔案後會自動重新送審。
- 老師照片在瀏覽器裁成正方形、縮成 600px 後存進資料庫（`TeacherPhoto` 表），不需要另外的檔案儲存服務；未核准老師的照片只有本人和管理員看得到。
- 同一時段只能被一位學生預約（資料庫層級的條件式更新，不會重複預約）。
- 開始上課前，學生與老師都可以取消；取消後時段會重新開放。
- 教室在**上課前 10 分鐘到下課後 15 分鐘**開放，只有該堂課的老師與學生能進入；LiveKit token 由伺服器簽發，有效期限只到教室關閉為止。
- 所有時間都以台灣時間（UTC+8）輸入與顯示。
- Email 通知：學生預約時通知老師與學生；一方取消時通知另一方；老師審核通過或審核中被退件時通知老師（已核准的老師被停權不寄信）。寄信失敗只記錄錯誤，不影響預約。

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

### 1. 資料庫

照 `docs/DATA-SEPARATION.md` 的「第一次設定」在 Supabase 執行 `supabase/tutor-setup.sql`，組出 `DATABASE_URL`、`DIRECT_URL`。

### 2. 視訊（LiveKit Cloud）

1. 到 [cloud.livekit.io](https://cloud.livekit.io) 註冊，建立一個專案。
2. 專案的 **Settings → API Keys** → 建立一組金鑰。
3. 記下三個值：`LIVEKIT_URL`（`wss://` 開頭）、`LIVEKIT_API_KEY`、`LIVEKIT_API_SECRET`（只會顯示一次）。

### 3. 寄信

內測用 Gmail 最快，不需要網域：

1. Google 帳戶 → **安全性** → 開啟**兩步驟驗證**。
2. 同一頁搜尋「**應用程式密碼**」，建立一組，會得到 16 個字母的密碼。
3. 設定：`SMTP_HOST=smtp.gmail.com`、`SMTP_PORT=465`、`SMTP_USER=你的 Gmail`、`SMTP_PASS=那 16 個字母（不含空格）`、`MAIL_FROM=學時光 <你的 Gmail>`。

Gmail 一天大約只能寄 500 封，正式上線前改用 [Resend](https://resend.com) 之類的寄信服務並驗證自己的網域：`SMTP_HOST=smtp.resend.com`、`SMTP_USER=resend`、`SMTP_PASS=Resend 的 API Key`，程式不用改。

### 4. Vercel

1. 到 [vercel.com](https://vercel.com) 用 GitHub 帳號登入 → **Add New… → Project** → 選 `czpeanut/tutor` → **Import**。
2. 展開 **Environment Variables**，加入：

   | 名稱 | 值 |
   |---|---|
   | `DATABASE_URL`、`DIRECT_URL` | 第 1 步組出的兩個網址 |
   | `AUTH_SECRET` | 用本機開發第 4 步的指令再產生一組新的，不要跟本機共用 |
   | `LIVEKIT_URL`、`LIVEKIT_API_KEY`、`LIVEKIT_API_SECRET` | 第 2 步的三個值 |
   | `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASS`、`MAIL_FROM` | 第 3 步的值 |

3. 按 **Deploy**。`vercel-build` 會自動執行 `prisma migrate deploy` 在 `tutor` 區塊建立資料表；`vercel.json` 已把主機固定在東京（`hnd1`），跟 Supabase 同區，不要改。
4. Vercel 正式網址部署的是 repo 的 `main` 分支。程式還在其他分支時，先合併到 `main`。
5. 部署完回 Supabase 再跑一次 `tutor-setup.sql` 最下面的「檢查」，應該多出 `tutor` 區塊的表。

### 5. 建立管理員

在本機把 `.env` 的 `DATABASE_URL`、`DIRECT_URL` 暫時改成正式的網址，執行 `npm run create-admin -- <email> <密碼>`，再改回來。

> Vercel 的免費方案（Hobby）只限非商業使用。內測可以用免費方案，開始收費營運前要升級 Pro。

## 專案結構

```
app/
  actions/              Server Actions（auth、profile、slots、bookings、admin）
  register/ login/      註冊、登入
  teachers/             老師列表與老師個人頁（含預約）
  dashboard/            我的課程、個人檔案、開課時段（老師）
  admin/                管理後台（總覽、老師列表、老師詳細資料與審核）
  classroom/[bookingId] 視訊教室
components/hud.tsx      HUD 共用元件（面板、卡片、標籤、提醒）
lib/                    db、session、時間工具、LiveKit token、寄信與通知內容
prisma/schema.prisma    資料模型
supabase/tutor-setup.sql 共用 Supabase 上的專用帳號與 tutor 區塊
docs/DATA-SEPARATION.md 和 student-app、AUTO-STUDY 的資料分隔與搬遷
docs/DESIGN.md          介面設計（Light Crysis HUD）與共用元件
docker-compose.yml      本機開發用的資料庫與 LiveKit
scripts/create-admin.ts 建立管理員帳號
```

## 之後可以做

- 白板（tldraw，透過 LiveKit data channel 同步）、上課錄影
- 上課前提醒（需要排程）、LINE 通知、忘記密碼、Email 驗證
- 評價系統
- 金流（綠界 / TapPay）與老師撥款
- 登入失敗次數限制
