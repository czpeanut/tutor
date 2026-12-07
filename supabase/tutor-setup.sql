-- ────────────────────────────────────────────────────────────
-- 家教平台（tutor）在共用 Supabase 專案裡的專用帳號與資料區塊
-- 在 Supabase → SQL Editor 執行一次。執行前把 <密碼> 換成自己產生的強密碼
-- （只用英數字，避免連線網址要另外編碼）
--
-- 執行後：
--   - 家教平台所有資料表都在 tutor 區塊，由 tutor_app 帳號擁有
--   - tutor_app 讀不到 student-app、AUTO-STUDY 的任何資料表與登入帳號
--   - tutor 區塊不在 Supabase Data API 的公開清單上，前端金鑰也讀不到
-- 不會修改 student-app、AUTO-STUDY 的任何東西
-- ────────────────────────────────────────────────────────────

-- 1. 專用登入帳號
create role tutor_app with login password '<密碼>';
comment on role tutor_app is '家教平台（tutor）專用，只能存取 tutor 區塊';

-- 2. 家教平台專用資料區塊（資料表由 prisma migrate deploy 建立）
create schema tutor authorization tutor_app;
comment on schema tutor is '家教平台（tutor）資料，與 student-app、AUTO-STUDY 無任何關聯';

-- 3. 預設只在自己的區塊找資料表
alter role tutor_app set search_path = tutor;


-- ── 檢查（執行完上面再執行這段）─────────────────────────────
-- 列出 tutor_app 讀得到的資料表。應該只有 tutor 區塊的表
-- （剛建好、還沒部署時是空的）；出現其他區塊的表就先不要上線
select n.nspname as schema, c.relname as table_name
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('r', 'v', 'm', 'p')
  and n.nspname not in ('pg_catalog', 'information_schema')
  and has_table_privilege('tutor_app', c.oid, 'SELECT')
order by 1, 2;
