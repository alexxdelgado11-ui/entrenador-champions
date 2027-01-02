# Torneos y resultados

Los dos scripts de cuenta ya se aplicaron en el proyecto gratuito. No los ejecutes otra vez. El calendario se alimenta de las fuentes existentes. La inscripción de terceros sigue en su propia web.

## Habilitar la entrega de equipos

Solo el administrador puede habilitar una convocatoria. Confirma la identidad del organizador, su cuenta de Entrenador Champions y su plazo real antes de hacerlo. El responsable verá las entregas de esa convocatoria desde Mis equipos. No uses la cuenta de otro torneo. Para eventos externos sin acuerdo conserva únicamente la inscripción externa.

Ejemplo parametrizado para SQL Editor. Sustituye todos los campos entre ángulos. La hora debe incluir el desfase o estar en UTC.

```sql
insert into ec_torneos.convocatorias
(id,nombre,organiza,responsable,cierre,inicio,reg,activa)
values ('<id de edición>', '<nombre>', '<organizador>',
 '<UUID verificado>'::uuid, '<plazo con zona>'::timestamptz,
 '<inicio con zona>'::timestamptz, '<regulación>', true);
```

Antes de empezar revisa el horario, el responsable y la regulación. Para suspender la recepción y el acceso del organizador cambia activa a false para esa edición concreta. El servidor permite reemplazar o retirar solo antes del cierre. Los equipos no se publican. El acceso desde la web caduca 30 días después del inicio. La caducidad de acceso no borra los registros. Revisa y elimina desde administración los datos que ya no se necesiten.

## Revisar resultados

El formulario breve y las aportaciones detalladas comparten la cola privada. Para cada resultado comprueba la competición, regulación, puesto, apodo y seis especies en la fuente del torneo. Rechaza duplicados, suplantaciones, publicidad o datos de contacto. No apruebes filas que hayan cambiado desde la revisión.

```sql
select id,fecha,ficha from ec_aportes.equipos
where estado='review' and ficha->>'resultado'='true' order by fecha;
-- Solo tras verificar. Para rechazar, cambia public por rejected.
-- update ec_aportes.equipos set estado='public'
-- where id='<UUID>' and fecha='<fecha exacta con zona>' and estado='review'
-- and ficha->>'resultado'='true' returning id;
```

Si no se devuelve la fila, vuelve a leerla. Al reabrir el listado se consultan los resultados aprobados. Los límites son un resultado por edición y cuenta en revisión o aprobado, un envío por minuto y cinco envíos sin publicar por autor, contando la cola compartida.

## Formato de uso

La preferencia se guarda en el navegador en ec-formato-uso. La fuente de individuales es Pokémon Champions Battle Data, con la misma temporada y fecha que la de dobles. Si falla la consulta se indica la fecha y el enlace del top 30 de reserva.
