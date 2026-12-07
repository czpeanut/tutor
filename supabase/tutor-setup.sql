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

-- 可以重複執行：之前跑到一半出錯也沒關係，直接整份重跑

-- 1. 專用登入帳號（已存在就只更新密碼）
do $$
begin
  if not exists (select from pg_roles where rolname = 'tutor_app') then
    create role tutor_app with login;
  end if;
end
$$;
alter role tutor_app with login password '<密碼>';
comment on role tutor_app is '家教平台（tutor）專用，只能存取 tutor 區塊';

-- 2. 讓目前的管理帳號（Supabase 的 postgres）能把區塊交給 tutor_app。
--    Supabase 的 postgres 不是超級使用者，少了這行會出現
--    「must be able to SET ROLE "tutor_app"」。這只讓 postgres 多一個能力，
--    tutor_app 不會因此拿到任何權限
grant tutor_app to current_user with set true, inherit false;

-- 3. 家教平台專用資料區塊（資料表由 prisma migrate deploy 建立）
create schema if not exists tutor authorization tutor_app;

-- 4. 預設只在自己的區塊找資料表
alter role tutor_app set search_path = tutor;


-- ── 檢查（執行完上面再執行這段）─────────────────────────────
-- 列出 tutor_app 真的讀得到的資料表（能進入區塊、又有讀取權限）。正常結果：
--   - tutor 區塊的表（還沒部署時沒有）
--   - net._http_response、net.http_request_queue：Supabase 預設開放給所有帳號，
--     postgres 無法收回，見 docs/DATA-SEPARATION.md「已知例外」
-- 出現其他區塊（特別是 public、auth、storage）就先不要上線
select n.nspname as schema, c.relname as table_name
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('r', 'v', 'm', 'p')
  and n.nspname not in ('pg_catalog', 'information_schema')
  and has_schema_privilege('tutor_app', n.oid, 'USAGE')
  and has_table_privilege('tutor_app', c.oid, 'SELECT')
order by 1, 2;
