# 資料分隔與搬遷

家教平台（tutor）暫時和 student-app（Codex Study）、AUTO-STUDY 共用同一個 Supabase 專案（東京）。這份文件說明家教平台怎麼和另外兩邊分開，以及之後怎麼整組搬到獨立專案。

## 分隔規則

| 項目 | 家教平台的做法 | 和 student-app、AUTO-STUDY 的關係 |
|---|---|---|
| 資料表 | 全部放在獨立的 `tutor` 區塊（Postgres schema），不放 `public` | 沒有任何外鍵、觸發器、檢視表跨區塊 |
| 資料庫帳號 | 專用帳號 `tutor_app`，只擁有 `tutor` 區塊 | `tutor_app` 讀不到 `public`、`auth` 的任何資料表，也不能在 `public` 建東西 |
| 登入帳號 | 自己的 `tutor."User"` 表（bcrypt 密碼雜湊） | **不使用** Supabase Auth，不碰 `auth.users` |
| Data API | `tutor` 區塊不加進 Supabase 的 Exposed schemas | 前端公開金鑰（anon key）讀不到家教平台資料 |
| 檔案空間 | 目前沒有；之後要用時 bucket 一律 `tutor-` 開頭 | — |

開發時要守的：
- 不在 `tutor` 區塊加任何指向其他區塊的外鍵。要關聯 student-app 的資料，存成普通文字欄位。
- 不改 student-app、AUTO-STUDY 的表、函式、RLS 規則、bucket，也不改 Supabase Auth 設定。
- 不要把 `tutor` 加進 Supabase 的 Exposed schemas。
- `prisma migrate dev` 只在本機跑；共用專案上只跑 `prisma migrate deploy`（Vercel 部署時自動執行）。

## 已知例外：`net` 區塊（pg_net）

Supabase 預設讓資料庫裡的**所有帳號**（包括 `tutor_app`）讀得到 `net.http_request_queue` 和 `net._http_response`。這不是家教平台的設定造成的：

- 權限由 Supabase 系統帳號 `supabase_admin` 開給所有帳號（`net` 的權限清單裡有 `=U/supabase_admin`），SQL Editor 用的 `postgres` 不是擁有者也不是授權者，收不回來。
- 這兩張表是資料庫對外發 HTTP 請求（Database Webhook、`net.http_post`）的佇列和回應。佇列送出就刪，回應預設保留 6 小時。
- 要讀到內容，前提是 `tutor_app` 的密碼外洩；這組密碼只放在 Vercel 伺服器的環境變數。

2026-12-07 查證（唯讀）：`net.http_request_queue` 0 筆、`net._http_response` 1 筆、使用 Database Webhook 的觸發器 0 個。student-app 目前沒有透過 Webhook 送學生或家長資料。

**以下任一情況發生前，把家教平台搬到獨立的 Supabase 專案**（步驟見最下方「整組搬遷」）：
- student-app 開始用 Database Webhook 或 `net.http_post` 送資料（例如 `docs/parent-app-handoff.md` 規劃的家長通知）
- 家教平台結束內測、正式對外開放

## 預留：與 Codex Study 帳號連結（尚未啟用）

`tutor."StudentProfile"` 已預留兩個欄位，目前一律是空值，也沒有任何畫面或程式會寫入：

| 欄位 | 用途 |
|---|---|
| `codexStudentId` | 連結的 student-app 學生 id（`students.id`），存成文字、不設外鍵，唯一 |
| `codexLinkedAt` | 連結時間 |

之後要啟用時的規劃（內測結束後再決定）：
- 連結方式用「綁定碼」：學生在 Codex Study 產生一次性代碼，回家教平台輸入。仿照 student-app 既有的 `guardian_binding_codes`（只存雜湊、有效期限、嘗試次數）。
- `tutor_app` 仍不開放讀 student-app 的表，只開放 `execute` 一個兌換代碼的函式，函式只回傳學生 id。
- 是否把學習資料（例如弱點摘要）分享給家教老師另外決定；學生是未成年人，需要家長同意。

## 第一次設定（在共用的 Supabase 專案上）

1. 產生一組只含英數字的強密碼（例如 `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`）。
2. Supabase → SQL Editor：把 `supabase/tutor-setup.sql` 的 `<密碼>` 換成剛剛的密碼後執行。
3. 執行檔案最下面的「檢查」查詢：應該只列出 `net` 的兩張表（見下方「已知例外」）；部署後再加上 `tutor` 區塊的表。
4. 到 Supabase 專案頁上方的 **Connect**，看 Connection pooler 的主機名稱（像 `aws-0-ap-northeast-1.pooler.supabase.com`）和專案代號（project ref），組出兩個網址填到 Vercel：

   ```
   DATABASE_URL="postgresql://tutor_app.<專案代號>:<密碼>@<pooler 主機>:6543/postgres?pgbouncer=true&connection_limit=1&schema=tutor"
   DIRECT_URL="postgresql://tutor_app.<專案代號>:<密碼>@<pooler 主機>:5432/postgres?schema=tutor"
   ```

   - `DATABASE_URL` 走 6543 埠（交易模式連線池），給網站平常使用。
   - `DIRECT_URL` 走同一台主機的 5432 埠（工作階段模式），給建立資料表使用。不要用 `db.<專案代號>.supabase.co` 那個直連網址，它只支援 IPv6，Vercel 連不上。

## 整組搬遷到獨立專案（之後要做時）

家教平台的資料全在 `tutor` 區塊，不需要挑表，也不用搬登入帳號（帳號就在 `tutor."User"` 裡，密碼雜湊一起搬，使用者不用重設密碼）。

1. **新專案**：建好新的 Supabase 專案（東京），執行 `supabase/tutor-setup.sql` 建立帳號和空的 `tutor` 區塊。
2. **資料**：用 `pg_dump --schema=tutor` 匯出舊專案的 `tutor` 區塊，匯入新專案，再把所有物件的擁有者改成 `tutor_app`。確切指令到時候再寫好並先在測試資料庫跑過。
3. **切換**：Vercel 的 `DATABASE_URL`、`DIRECT_URL` 換成新專案的網址，重新部署。
4. **清舊資料**（確認新專案正常後）：舊專案執行 `drop schema tutor cascade; drop role tutor_app;`。這一步會永久刪除舊資料，先給使用者看過再執行。
