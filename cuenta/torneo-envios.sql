-- Alta manual solo tras verificar al organizador y la hora límite.
-- El id coincide con el de la ficha de Limitless o con una clave propia.
begin;
create schema ec_torneos;
revoke all on schema ec_torneos from public, anon, authenticated;
create table ec_torneos.convocatorias(
 id text primary key check(length(id) between 1 and 90),
 nombre text not null check(length(nombre) between 1 and 180),
 organiza text not null check(length(organiza) between 1 and 100),
 responsable uuid not null references auth.users(id) on delete cascade,
 cierre timestamptz not null,
 inicio timestamptz not null check(cierre<=inicio),
 reg text not null check(reg ~ '^M-[A-Z]$'),
 activa boolean not null default false
);
create table ec_torneos.inscritos(
 evento text references ec_torneos.convocatorias(id) on delete cascade,
 autor uuid references auth.users(id) on delete cascade,
 jugador text not null check(length(jugador) between 1 and 40),
 equipo jsonb not null check(jsonb_array_length(equipo)=6 and octet_length(equipo::text)<=10000),
 fecha timestamptz not null default clock_timestamp(),
 primary key(evento,autor)
);
alter table ec_torneos.convocatorias enable row level security;
alter table ec_torneos.inscritos enable row level security;
revoke all on all tables in schema ec_torneos from public,anon,authenticated;

create function public.ec_torneo(accion text, evento_id text default null, datos jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 yo uuid:=auth.uid();
 c ec_torneos.convocatorias;
 ficha jsonb;
 anterior timestamptz;
 alias_j text:=trim(datos->>'jugador');
begin
 if yo is null then raise exception 'login'; end if;
 if accion='agenda' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',v.id,'nombre',v.nombre,
   'organiza',v.organiza,'reg',v.reg,'cierre',v.cierre,'enviado',i.fecha,
   'organizador',v.responsable=yo,'cerrado',v.cierre<=clock_timestamp()) order by v.cierre)
   from ec_torneos.convocatorias v left join ec_torneos.inscritos i on i.evento=v.id and i.autor=yo
   where v.activa and (v.cierre>clock_timestamp() or (v.inicio>now()-interval '30 days'
   and (v.responsable=yo or i.autor is not null)))),'[]'::jsonb);
 end if;
 select * into c from ec_torneos.convocatorias where id=evento_id and activa for share;
 if not found or c.inicio<now()-interval '30 days' then raise exception 'inactive'; end if;
 if accion='recibir' then
  if c.responsable<>yo then raise exception 'private'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('jugador',jugador,'equipo',equipo,'fecha',fecha)
   order by fecha) from ec_torneos.inscritos where evento=c.id),'[]'::jsonb);
 end if;
 if accion='mi_envio' then
  return (select jsonb_build_object('jugador',jugador,'equipo',equipo,'fecha',fecha)
   from ec_torneos.inscritos where evento=c.id and autor=yo);
 end if;
 perform pg_advisory_xact_lock(hashtext(yo::text),hashtext(c.id));
 if clock_timestamp()>=c.cierre then raise exception 'closed'; end if;
 select fecha into anterior from ec_torneos.inscritos where evento=c.id and autor=yo;
 if anterior is distinct from (datos->>'version')::timestamptz then raise exception 'changed'; end if;
 if accion='retirar' then
  delete from ec_torneos.inscritos where evento=c.id and autor=yo;
  return 'true';
 end if;
 ficha:=datos->'equipo';
 if accion is distinct from 'enviar' or c.reg is distinct from datos->>'reg'
   or alias_j is null or length(alias_j) not between 1 and 40 or alias_j ~ '[[:cntrl:]]'
   or jsonb_typeof(ficha) is distinct from 'array' or jsonb_array_length(ficha)<>6
   or octet_length(ficha::text)>10000 or datos::text ~* '(https?://|www\.)'
   or exists(select from jsonb_array_elements(ficha) m where jsonb_typeof(m)<>'string'
     or length(m#>>'{}') not between 20 and 1200 or position(E'\nAbility: ' in (m#>>'{}'))=0
     or position(E'\n- ' in (m#>>'{}'))=0)
   or (select count(distinct m) from jsonb_array_elements(ficha) m)<>6 then raise exception 'invalid'; end if;
 if anterior>clock_timestamp()-interval '5 seconds' then raise exception 'limit'; end if;
 if clock_timestamp()>=c.cierre then raise exception 'closed'; end if;
 insert into ec_torneos.inscritos(evento,autor,jugador,equipo) values(c.id,yo,alias_j,ficha)
 on conflict (evento,autor) do update set equipo=excluded.equipo,jugador=excluded.jugador,fecha=excluded.fecha;
 return 'true';
end $$;
revoke all on function public.ec_torneo(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.ec_torneo(text,text,jsonb) to authenticated;
commit;
