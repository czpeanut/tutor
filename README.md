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

## 本機開發

需要 Node.js 20+ 與 PostgreSQL。

```bash
npm install
cp .env.example .env   # 填入資料庫、AUTH_SECRET、LiveKit 金鑰
npx prisma migrate dev
npm run create-admin -- admin@example.com <密碼>
npm run dev
```

打開 http://localhost:3000。

LiveKit 開發時可以直接用 LiveKit Cloud 的免費專案，或在本機執行 `livekit-server --dev`（金鑰為 `devkey` / `secret`，`LIVEKIT_URL=ws://localhost:7880`）。

## 部署到 Vercel

1. **資料庫**：在 [Neon](https://neon.tech) 或 Vercel Marketplace 建一個 Postgres，取得連線字串。
2. **LiveKit**：在 [LiveKit Cloud](https://cloud.livekit.io) 建專案，於 Settings → Keys 取得 URL、API Key、API Secret。
3. **Vercel**：匯入這個 GitHub repo，在 Environment Variables 設定：
   - `DATABASE_URL`
   - `AUTH_SECRET`（`openssl rand -base64 32` 產生）
   - `LIVEKIT_URL`（例如 `wss://xxx.livekit.cloud`）
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
4. 部署。`vercel-build` 指令會自動執行 `prisma migrate deploy` 建立資料表。
5. 建立管理員：在本機把 `DATABASE_URL` 指向正式資料庫後執行 `npm run create-admin -- <email> <密碼>`。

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
scripts/create-admin.ts 建立管理員帳號
```

## 之後可以做

- 白板（tldraw，透過 LiveKit data channel 同步）、上課錄影
- Email／LINE 上課提醒、忘記密碼、Email 驗證
- 評價系統
- 金流（綠界 / TapPay）與老師撥款
- 登入失敗次數限制
