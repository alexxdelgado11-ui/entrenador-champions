-- Usa la misma cola de revisión y las mismas bajas y denuncias que el top 200.
begin;
create function public.ec_resultado(accion text, clave uuid default null, datos jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare yo uuid; valor jsonb;
begin
 if auth.uid() is null or accion is distinct from 'submit' then raise exception 'login'; end if;
 if not coalesce(jsonb_array_length(datos->'mons')=6
  and (select count(distinct m) from jsonb_array_elements_text(datos->'mons') m where length(m) between 1 and 60)=6
  and datos->>'rank' ~ '^[1-9][0-9]{0,6}$' and length(trim(datos->>'player')) between 1 and 50
  and datos->>'reg' ~ '^M-[A-Z]$' and length(datos->>'event') between 1 and 120
  and datos->>'lang' in ('es','en','fr','it','pt-br','ja','ko','zh-tw','de'),false)
  or datos::text ~* '(https?://|www\.|@)' then raise exception 'invalid'; end if;
 insert into ec_aportes.autores(uid) values(auth.uid()) on conflict do nothing;
 select alias into strict yo from ec_aportes.autores where uid=auth.uid() and not bloqueado for update;
 if exists(select from ec_aportes.equipos where autor=yo and estado in ('review','public')
  and ficha->>'event'=datos->>'event' and ficha->>'reg'=datos->>'reg'
  and ficha->>'resultado'='true' and id is distinct from clave) then raise exception 'duplicate'; end if;
 update ec_aportes.autores set ultimo=now() where alias=yo and (ultimo is null or ultimo<now()-interval '1 minute');
 if not found or (clave is null and (select count(*) from ec_aportes.equipos where autor=yo and estado<>'public')>=5)
  then raise exception 'limit'; end if;
 valor:=jsonb_build_object('event',datos->>'event','reg',datos->>'reg','rank',(datos->>'rank')::int,
  'player',trim(datos->>'player'),'lang',datos->>'lang','mons',datos->'mons','resultado',true,
  'body','','notes',jsonb_build_array('','','','','',''));
 if clave is null then insert into ec_aportes.equipos(autor,ficha) values(yo,valor);
 else
  update ec_aportes.equipos set ficha=valor,estado='review',fecha=now()
  where autor=yo and id=clave and estado<>'public' and ficha->>'resultado'='true';
  if not found then raise exception 'invalid'; end if;
 end if;
 return 'true';
end $$;
revoke all on function public.ec_resultado(text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.ec_resultado(text,uuid,jsonb) to authenticated;
commit;
