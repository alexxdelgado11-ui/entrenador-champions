// Selección comprobada el 22 de diciembre. Las revisiones de Muse tienen prioridad.
;(()=>{
 const n=window.NOVEDADES
 if(!n||n.regulacion!=='M-D')return
 const canales=[
  {"nombre":"ZagaStarX","enlace":"https://www.youtube.com/@ZagaStarX","pais":""},
  {"nombre":"Senryaku","enlace":"https://www.youtube.com/@senryaku_s8291","pais":""},
  {"nombre":"Akrimlos","enlace":"https://www.youtube.com/@4krimlos","pais":""},
  {"nombre":"NintendJosh","enlace":"https://www.youtube.com/@NintendJosh","pais":""},
  {"nombre":"AndreSanabria","enlace":"https://www.youtube.com/@andresanabria","pais":""},
  {"nombre":"Jeans","enlace":"https://www.youtube.com/@Jeans_YT","pais":""},
  {"nombre":"JoeUX9","enlace":"https://www.youtube.com/@JoeUX9","pais":""},
  {"nombre":"wjbax","enlace":"https://www.youtube.com/@wjbax","pais":""},
  {"nombre":"Hyper Offense","enlace":"https://www.youtube.com/@Hyper.Offense","pais":""},
  {"nombre":"Littleroot Lessons","enlace":"https://www.youtube.com/@LittlerootLessons","pais":""},
  {"nombre":"Bandito","enlace":"https://www.youtube.com/@theloyalbandito","pais":""},
  {"nombre":"Thế Giới Anime","enlace":"https://www.youtube.com/@thegioianime2112","pais":""},
  {"nombre":"OBLK 1.PI.R","enlace":"https://www.youtube.com/@OBLK1PIR","pais":""},
  {"nombre":"ビエラ/ポケモン世界優勝","enlace":"https://www.youtube.com/@SHADEviera","pais":""},
  {"nombre":"じーん","enlace":"https://www.youtube.com/@zeen172M","pais":""},
  {"nombre":"しんしんトレーナー","enlace":"https://www.youtube.com/@%E3%81%97%E3%82%93%E3%81%97%E3%82%93%E3%83%88%E3%83%AC%E3%83%BC%E3%83%8A%E3%83%BC","pais":""},
  {"nombre":"cona","enlace":"https://www.youtube.com/@cona5757","pais":""},
  {"nombre":"やなぎ","enlace":"https://www.youtube.com/@%E3%82%84%E3%81%AA%E3%81%8E-e6p","pais":""},
  {"nombre":"32bitのポケモンライフ","enlace":"https://www.youtube.com/@32bit-pokemon","pais":""},
  {"nombre":"Rin","enlace":"https://www.youtube.com/@rin-pokemon","pais":""},
  {"nombre":"四季卿ch","enlace":"https://www.youtube.com/@%E5%9B%9B%E5%AD%A3%E5%8D%BFch","pais":""},
  {"nombre":"淡夏の○○ちゃんねる","enlace":"https://www.youtube.com/@channel-taNka","pais":""},
  {"nombre":"JuanchoVGC","enlace":"https://www.youtube.com/@juanchoVGC19","pais":""},
  {"nombre":"Pyer","enlace":"https://www.youtube.com/@SoloPyer","pais":""},
  {"nombre":"Pomelozt","enlace":"https://www.twitch.tv/pomelozt","pais":""},
  {"nombre":"IRNemesisTV","enlace":"https://www.twitch.tv/irnemesistv","pais":""},
  {"nombre":"pokefarmsstadium","enlace":"https://www.twitch.tv/pokefarmsstadium","pais":""},
  {"nombre":"HeroicTitan","enlace":"https://www.twitch.tv/heroictitan","pais":""},
  {"nombre":"IlRepe","enlace":"https://www.twitch.tv/ilrepe","pais":""},
  {"nombre":"ArchyX05","enlace":"https://www.twitch.tv/archyx05","pais":""},
  {"nombre":"HM4coach","enlace":"https://www.twitch.tv/hm4coach","pais":""},
  {"nombre":"DevinTLegend","enlace":"https://www.twitch.tv/devintlegend","pais":""},
  {"nombre":"redpandavgc","enlace":"https://www.twitch.tv/redpandavgc","pais":""},
  {"nombre":"Chadweezy95","enlace":"https://www.twitch.tv/chadweezy95","pais":""},
  {"nombre":"IXIStudios","enlace":"https://www.twitch.tv/ixistudios","pais":""},
  {"nombre":"KaiTheProfessor","enlace":"https://www.twitch.tv/kaitheprofessor","pais":""},
  {"nombre":"talonmasterj","enlace":"https://www.twitch.tv/talonmasterj","pais":""},
  {"nombre":"kampfstube","enlace":"https://www.twitch.tv/kampfstube","pais":""},
  {"nombre":"MadMosca","enlace":"https://www.twitch.tv/madmosca","pais":""},
  {"nombre":"iWillTheGamer","enlace":"https://www.twitch.tv/iwillthegamer","pais":""},
  {"nombre":"Polita","enlace":"https://www.twitch.tv/polita","pais":""},
  {"nombre":"BadgeGets","enlace":"https://www.twitch.tv/badgegets","pais":""},
  {"nombre":"prncessdiana","enlace":"https://www.twitch.tv/prncessdiana","pais":""},
  {"nombre":"CaligrafoTV","enlace":"https://www.twitch.tv/caligrafotv","pais":""},
  {"nombre":"Charmi","enlace":"https://www.twitch.tv/charmi","pais":""},
  {"nombre":"inder","enlace":"https://www.twitch.tv/inder","pais":""},
  {"nombre":"StarlightKairi","enlace":"https://www.twitch.tv/starlightkairi","pais":""},
  {"nombre":"星野ねこのこ","enlace":"https://www.twitch.tv/nekonoko23","pais":""},
  {"nombre":"whimszy","enlace":"https://www.twitch.tv/whimszy","pais":""},
  {"nombre":"s0mbrita_","enlace":"https://www.twitch.tv/s0mbrita_","pais":""},
  {"nombre":"Savanofsky","enlace":"https://www.twitch.tv/savanofsky","pais":""},
  {"nombre":"あいらだよよ","enlace":"https://www.twitch.tv/airadayo313","pais":""},
  {"nombre":"llamarizzi","enlace":"https://www.twitch.tv/llamarizzi","pais":""},
  {"nombre":"BluSatire","enlace":"https://www.twitch.tv/blusatire","pais":""},
  {"nombre":"TchaGelado","enlace":"https://www.twitch.tv/tchagelado","pais":""},
  {"nombre":"itsMikel167","enlace":"https://www.twitch.tv/itsmikel167","pais":""},
  {"nombre":"TheSquirtleHermitt","enlace":"https://www.twitch.tv/thesquirtlehermitt","pais":""},
  {"nombre":"KR_Shin","enlace":"https://www.twitch.tv/kr_shin","pais":""},
  {"nombre":"Xevaaan_","enlace":"https://www.twitch.tv/xevaaan_","pais":""},
  {"nombre":"icarusbythesun","enlace":"https://www.twitch.tv/icarusbythesun","pais":""}
 ]
 const videos=[
  {"titulo":"Cómo usar a Terrakion en VGC","canal":"PIMPNITE","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=p_lcZt5LsQM"},
  {"titulo":"Un nuevo dúo para equipos de lluvia","canal":"Riopaser","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=dUtd-s_UEdA"},
  {"titulo":"Pinsir en combates de VGC","canal":"THATSAplusONE","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=aAO3rhYwuug"},
  {"titulo":"El reto de jugar con un solo tipo roca","canal":"SBBerni","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=yIcmbAnm0qk"},
  {"titulo":"Tyranitar y Excadrill frente al metajuego actual","canal":"ZagaStarX","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=ZTE7AuNdsgE"},
  {"titulo":"Dos combates con Mega Emboar","canal":"Senryaku","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=YVwSiRhSIvk"},
  {"titulo":"Posada M-D de Zona Trainer","canal":"Akrimlos","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=XCicvgCFExg"},
  {"titulo":"Por qué Porygon-Z vuelve al equipo","canal":"NintendJosh","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=YJdG873IA38"},
  {"titulo":"Un equipo navideño para VGC","canal":"AndreSanabria","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=8t_PlxhZk4Q"},
  {"titulo":"El equipo de Mega Metagross que ganó un torneo","canal":"Jeans","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=ZpagejBGZ2A"},
  {"titulo":"Qué está cambiando en el metajuego de Champions","canal":"JoeUX9","fecha":"2026-12-22","enlace":"https://www.youtube.com/watch?v=nK-PPhpuVl0"},
  {"titulo":"Análisis del metajuego tras la llegada de M-D","canal":"wjbax","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=c7CRWc-fvBA"},
  {"titulo":"Una nueva estrategia para Terrakion","canal":"Hyper Offense","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=scoI7F0qECA"},
  {"titulo":"Clasificación de Pokémon para la regulación M-D","canal":"Littleroot Lessons","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=UlRxk2IC1Bw"},
  {"titulo":"¿Siguen funcionando los equipos anteriores?","canal":"TheBattleRoom","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=-yi3ISHVBek"},
  {"titulo":"El papel de Mega Floette en Champions","canal":"Bandito","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=O3QVNAnTxJQ"},
  {"titulo":"Virizion en combates de VGC","canal":"Thế Giới Anime","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=FrIY4uLNP1k"},
  {"titulo":"Cómo responder a Vanilluxe en VGC","canal":"OBLK 1.PI.R","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=g7VOTKaCFV8"},
  {"titulo":"Pruebas con un nuevo equipo en rango Campeón","canal":"ビエラ/ポケモン世界優勝","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=ibnvvJqJXJg"},
  {"titulo":"Análisis de los combates del Mundial por equipos","canal":"じーん","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=IOFKU8W8qPY"},
  {"titulo":"Regidrago con Viento Afín y sus cinco compañeros","canal":"しんしんトレーナー","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=2pwDGdCAQKk"},
  {"titulo":"Buscando una combinación para dobles","canal":"cona","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=ocNzLiAAjkI"},
  {"titulo":"Regirock con Semilla Hierba junto a Rillaboom","canal":"やなぎ","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=xRQqnMD_C_k"},
  {"titulo":"Dondozo, Tatsugiri y Flamigo en dobles","canal":"32bitのポケモンライフ","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=CRIShFmwe7o"},
  {"titulo":"Latias y Blaziken en el equipo de Arcana","canal":"Rin","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=V9ubFvC_z_s"},
  {"titulo":"Dragapult con Gafas Elegidas en dobles","canal":"四季卿ch","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=MWE3EdJUs6c"},
  {"titulo":"El camino de un principiante hasta Master Ball en dobles","canal":"淡夏の○○ちゃんねる","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=hxl-SWWthQk"},
  {"titulo":"El equipo de James Katsaros en el desafío de Victory Road","canal":"JuanchoVGC","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=4W42zWj_-8M"},
  {"titulo":"Haize contra Perry en la quinta ronda del League Challenge","canal":"Pyer","fecha":"2026-12-21","enlace":"https://www.youtube.com/watch?v=Ey5sMp-Tx8I"}
 ]
 const torneos=[
  {"nombre":"Pomelo Late Night Practice (M-D)","organiza":"Pomelo","fecha":"2026-12-22T04:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":12,"enlace":"https://play.limitlesstcg.com/tournament/6b29a18c5f0cd3586df6093c/details"},
  {"nombre":"ValkrixVGC Rising Champions League #16","organiza":"Valkrix/ Pokemon Champions VGC","fecha":"2026-12-22T12:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":20,"enlace":"https://play.limitlesstcg.com/tournament/6b1ef0900b0fde77631dd3c2/details"},
  {"nombre":"VGC UmbreNews 22.12.2026 #45 - Champion","organiza":"UmbreNews","fecha":"2026-12-22T16:30:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":12,"enlace":"https://play.limitlesstcg.com/tournament/6b21b651d3a8bbad6366aa95/details"},
  {"nombre":"Beaniest Battle #9 VGC M-D","organiza":"Bean Battles","fecha":"2026-12-22T18:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":26,"enlace":"https://play.limitlesstcg.com/tournament/6b22d8e2d3a8bbad6366b340/details"},
  {"nombre":"DMV USPA 2027 tryout tournament (simulador)","organiza":"Yotam","fecha":"2026-12-22T23:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":8,"enlace":"https://play.limitlesstcg.com/tournament/6b294cc25f0cd3586df6025c/details"},
  {"nombre":"Neme Weekly M-D Tour 🏆 #79","organiza":"IRGamers","fecha":"2026-12-22T23:15:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":14,"enlace":"https://play.limitlesstcg.com/tournament/6b212e910b0fde77631dea2f/details"},
  {"nombre":"VGC: Especial de Navidad","organiza":"MI.Team","fecha":"2026-12-22T23:40:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","apuntados":28,"enlace":"https://play.limitlesstcg.com/tournament/6b24196dd3a8bbad6366bf15/details","inscripcion":"cerrada"},
  {"nombre":"GLORY OF CHAMPIONS #4 - REGULATION M-D","organiza":"TenkiPK","fecha":"2026-12-23T17:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":8,"enlace":"https://play.limitlesstcg.com/tournament/6b240ad7d3a8bbad6366be01/details"},
  {"nombre":"Alpensee Tour (Reg M-D) #89 (simulador)","organiza":"Alpensee eSports e.V.","fecha":"2026-12-23T18:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":59,"enlace":"https://play.limitlesstcg.com/tournament/6afff40aada8eea1c94ce8cc/details"},
  {"nombre":"Sitrus-Series🍋x USPA 2027|MD|#88","organiza":"HM4coach &amp; The Boys","fecha":"2026-12-23T23:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":28,"enlace":"https://play.limitlesstcg.com/tournament/6b1aa02e13afd1a674547dff/details"},
  {"nombre":"Hatterene Series Weekly #17 2027 - 7PM EST - M-D","organiza":"Hatterene Series","fecha":"2026-12-24T00:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":0,"enlace":"https://play.limitlesstcg.com/tournament/6b0877a4ada8eea1c94d32e6/details"},
  {"nombre":"Friday Fight Night 87! $50 Prize & Team Report M-D","organiza":"Team Rainbow Gaming","fecha":"2026-12-25T17:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":34,"enlace":"https://play.limitlesstcg.com/tournament/6b2622ded5f70d6bd1a1c064/details"},
  {"nombre":"Sketch Academy Sunday Regulation M-D Tournament","organiza":"Sketch Academy","fecha":"2026-12-28T02:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":2,"enlace":"https://play.limitlesstcg.com/tournament/6b28f9d3688eccc4e903ef48/details"},
  {"nombre":"Champions Collective #23","organiza":"Champions Collective FR","fecha":"2026-12-28T17:30:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":5,"enlace":"https://play.limitlesstcg.com/tournament/6b180e8910f9412be58b89a1/details"},
  {"nombre":"Champions Collective #24","organiza":"Champions Collective FR","fecha":"2026-12-29T17:30:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":4,"enlace":"https://play.limitlesstcg.com/tournament/6b180f0a13afd1a674546bc8/details"},
  {"nombre":"Hatterene Series Weekly #18 2027 - 7PM UTC - M-D","organiza":"Hatterene Series","fecha":"2026-12-30T19:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":0,"enlace":"https://play.limitlesstcg.com/tournament/6b0877caada8eea1c94d32e7/details"},
  {"nombre":"Sitrus-Series🍋x USPA 2027|MD|#89","organiza":"HM4coach &amp; The Boys","fecha":"2026-12-30T23:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":2,"enlace":"https://play.limitlesstcg.com/tournament/6b254679d5f70d6bd1a1b48a/details"},
  {"nombre":"YGO x PKMN Champions Archetype VGC (GER/ENG) (simulador) (reglas especiales)","organiza":"Lanius da Vinci","fecha":"2026-12-31T17:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":3,"enlace":"https://play.limitlesstcg.com/tournament/6b265a9a688eccc4e903d39a/details"},
  {"nombre":"Talon's FIGHT CLUB #115 POKEMON CHAMPIONS REG M-D","organiza":"TalonMasterJ","fecha":"2027-01-01T00:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":2,"enlace":"https://play.limitlesstcg.com/tournament/6ad8eea18a8383117e3f0bb6/details"},
  {"nombre":"REG. M-D |👑CROWN FIGHT Bo3 TOUR #96👑","organiza":"Kampfstube","fecha":"2027-01-08T17:15:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":3,"enlace":"https://play.limitlesstcg.com/tournament/6ac96b0e115c12b73a5a011b/details"},
  {"nombre":"Pokeball UA Champions League","organiza":"Champions Ukraine","fecha":"2027-01-10T10:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"abierta","apuntados":5,"enlace":"https://play.limitlesstcg.com/tournament/6b169b5110f9412be58b7bb3/details"},
  {"nombre":"The Culture Classic | BHM Pokémon VGC Invitational (por invitación)","organiza":"iClan","fecha":"2027-01-30T16:00:00.000Z","tipo":"online","pais":"Internacional","regulacion":"M-D","inscripcion":"clasif","apuntados":255,"enlace":"https://play.limitlesstcg.com/tournament/6a9efb1ca4272c53be649eb3/details"}
 ]
 const noticias=[
  {"fecha":"2026-12-21","pais":"Internacional","titulo":"Ya se puede recoger a Greninja con Fuerte Afecto","texto":"Si jugaste al menos tres combates del desafío mensual de diciembre, consulta tu clasificación en Torneos en Línea. Recibirás a Greninja y 100 cupones rápidos.","fuente":"Serebii","enlace":"https://www.serebii.net/news/2026/21-December-2026.shtml"},
  {"fecha":"2026-12-21","pais":"Internacional","titulo":"BlankoLOGEL gana la edición 22 de Champions Collective","texto":"BlankoLOGEL terminó con nueve victorias y una derrota entre 56 participantes. Atey quedó segundo y tamarlin, tercero.","fuente":"Limitless","enlace":"https://play.limitlesstcg.com/tournament/6b180e3113afd1a674546bc6/standings"},
  {"fecha":"2026-12-21","pais":"Internacional","titulo":"Wolfey se lleva el torneo monotipo de r/VGC","texto":"Wolfey ganó diez de sus doce combates en un torneo de 94 jugadores. SpaccaGoblin24 y Hari_Om completaron el podio.","fuente":"Limitless","enlace":"https://play.limitlesstcg.com/tournament/6b204b200b0fde77631de125/standings"},
  {"fecha":"2026-12-21","pais":"Internacional","titulo":"mir_merchant gana el torneo benéfico de Navidad de Sketch Academy","texto":"De los 157 participantes, mir_merchant fue el único que alcanzó las once victorias. Kirbygambit quedó segundo y tttangent, tercero.","fuente":"Limitless","enlace":"https://play.limitlesstcg.com/tournament/6b15d5ab13afd1a674545b60/standings"}
 ]
 const torneosFuentes=[
  ["Circuito Victory Road","https://circuit.victoryroad.pro/"],
  ["Play! Pokémon","https://championships.pokemon.com/en-us/events?pillar=vg"],
  ["Resultados VGC","https://play.limitlesstcg.com/tournaments/completed?game=VGC"]
 ]
 const clave=url=>(url||'').replace(/\/$/,'').toLowerCase()
 for(const c of canales){
  const previo=n.canales.find(x=>x.nombre===c.nombre)
  if(previo&&!previo.enlace)previo.enlace=c.enlace
  const mismo=n.canales.find(x=>clave(x.enlace)===clave(c.enlace))
  if(mismo){
   for(const v of videos)if(v.canal===c.nombre)v.canal=mismo.nombre
  }else if(!previo)n.canales.push(c)
 }
 for(const f of torneosFuentes)if(!n.torneosFuentes.some(x=>x[1]===f[1]))n.torneosFuentes.push(f)
 const id=url=>url.match(/\/tournament\/([^/?#]+)/)?.[1]||url
 for(const t of torneos){
  if(Date.parse(t.fecha)>Date.now()&&!n.torneos.some(x=>id(x.enlace)===id(t.enlace)))n.torneos.push(t)
 }
 const video=url=>url.match(/(?:[?&]v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/)?.[1]||url
 n.videos.unshift(...videos.filter(v=>!n.videos.some(x=>video(x.enlace)===video(v.enlace))))
 n.noticias.unshift(...noticias.filter(t=>!n.noticias.some(x=>x.enlace===t.enlace||x.titulo===t.titulo)))
})()
