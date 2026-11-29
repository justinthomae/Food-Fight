-- Food Fight v9: Friday Night Food Fight (weekly tournament). Run after v8. Safe to re-run.
-- The tournament is the ranked online matches played in tournament rooms (match ids starting 'T') during the weekly
-- window: Saturday 02:00-04:00 UTC (Friday 7-9 pm in Alberta). A match counts once two players' reports agree,
-- exactly like the weekly Grudge Rating. Points per match: one for every cook you finish ahead of.

alter table public.ff_rank_applied add column if not exists finish uuid[];

create or replace function public.ff_report_match(p_mid text, p_finish uuid[]) returns json
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_n int; v_agree int; v_week date := ff_week(); v_r int[]; v_new int[]; i int; j int;
  v_exp numeric; v_k numeric; v_delta numeric;
begin
  if v_uid is null then return json_build_object('ok',false,'reason','signin'); end if;
  v_n := coalesce(array_length(p_finish,1),0);
  if p_mid is null or char_length(p_mid) not between 4 and 40 or v_n < 2 or v_n > 8 then return json_build_object('ok',false,'reason','bad'); end if;
  if not (v_uid = any(p_finish)) then return json_build_object('ok',false,'reason','not_in_match'); end if;
  if (select count(distinct x) from unnest(p_finish) x) <> v_n then return json_build_object('ok',false,'reason','bad'); end if;
  if (select count(*) from ff_rank_reports where reporter = v_uid and created_at > now() - interval '1 minute') >= 6 then
    return json_build_object('ok',false,'reason','too_fast'); end if;
  insert into ff_rank_reports(mid, reporter, finish) values (p_mid, v_uid, p_finish) on conflict do nothing;

  select count(*) into v_agree from ff_rank_reports where mid = p_mid and finish = p_finish and reporter = any(p_finish);
  if v_agree >= 2 and not exists(select 1 from ff_rank_applied where mid = p_mid) then
    insert into ff_rank_applied(mid, week, finish) values (p_mid, v_week, p_finish) on conflict do nothing;
    if found then
      for i in 1..v_n loop insert into ff_ratings(user_id, week) values (p_finish[i], v_week) on conflict do nothing; end loop;
      select array_agg(r.rating order by o.ord) into v_r
        from unnest(p_finish) with ordinality o(uid, ord) join ff_ratings r on r.user_id = o.uid and r.week = v_week;
      v_new := v_r; v_k := 32.0 / (v_n - 1);
      for i in 1..v_n loop
        v_delta := 0;
        for j in 1..v_n loop
          if i <> j then
            v_exp := 1 / (1 + power(10, (v_r[j] - v_r[i]) / 400.0));
            v_delta := v_delta + v_k * ((case when i < j then 1 else 0 end) - v_exp);
          end if;
        end loop;
        v_new[i] := greatest(100, v_r[i] + round(v_delta)::int);
      end loop;
      for i in 1..v_n loop
        update ff_ratings set rating = v_new[i], games = games + 1, wins = wins + case when i = 1 then 1 else 0 end, updated_at = now()
         where user_id = p_finish[i] and week = v_week;
      end loop;
    end if;
  end if;
  return json_build_object('ok', true, 'applied', exists(select 1 from ff_rank_applied where mid = p_mid),
    'rating', (select rating from ff_ratings where user_id = v_uid and week = v_week),
    'games', (select games from ff_ratings where user_id = v_uid and week = v_week));
end $$;


-- start of the tournament window that contains (or most recently started before) p_at
create or replace function public.ff_tourney_start(p_at timestamptz default now()) returns timestamptz language sql stable as $$
  select date_trunc('week', (p_at at time zone 'utc') - interval '5 days 2 hours') at time zone 'utc' + interval '5 days 2 hours';
$$;

create or replace function public.ff_tourney_board(p_start timestamptz default null, p_limit int default 50)
returns table (rank bigint, user_id uuid, name text, points int, wins int, games int, mine boolean)
language sql stable security definer set search_path = public as $$
  with w as (select coalesce(p_start, ff_tourney_start()) s),
  m as (select a.finish from ff_rank_applied a, w
         where a.mid like 'T%' and a.finish is not null and a.applied_at >= w.s and a.applied_at < w.s + interval '2 hours 20 minutes'),
  p as (select f.uid, (array_length(m.finish,1) - f.ord)::int pts, (f.ord = 1)::int win
          from m, unnest(m.finish) with ordinality f(uid, ord)),
  t as (select uid, sum(pts)::int points, sum(win)::int wins, count(*)::int games from p group by uid)
  select row_number() over (order by t.points desc, t.wins desc, t.games asc), t.uid,
         coalesce(nullif(pr.display_name,''), nullif(u.display_name,''), u.username, 'Cook'), t.points, t.wins, t.games, t.uid = auth.uid()
    from t left join users_public u on u.id = t.uid left join gm_app_profiles pr on pr.user_id = t.uid and pr.app = 'foodfight'
   order by t.points desc, t.wins desc, t.games asc
   limit greatest(1, least(coalesce(p_limit,50), 100));
$$;

-- last finished tournament's winner, for the menu
create or replace function public.ff_tourney_champ() returns json language sql stable security definer set search_path = public as $$
  with s as (select case when now() < ff_tourney_start() + interval '2 hours 20 minutes' then ff_tourney_start() - interval '7 days' else ff_tourney_start() end st)
  select json_build_object('name', b.name, 'points', b.points, 'wins', b.wins, 'start', s.st)
    from s, lateral ff_tourney_board(s.st, 1) b limit 1;
$$;

revoke all on function public.ff_tourney_board(timestamptz,int) from public;
revoke all on function public.ff_tourney_champ() from public;
grant execute on function public.ff_tourney_board(timestamptz,int) to anon, authenticated;
grant execute on function public.ff_tourney_champ() to anon, authenticated;
grant execute on function public.ff_tourney_start(timestamptz) to anon, authenticated;
