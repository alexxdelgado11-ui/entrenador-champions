// Formato de presentación. Las fichas y los archivos de origen conservan sus referencias.
const VistaEC=(()=>{
 const idiomas=['es','en','fr','de','it','pt','ja','ko','zh']
 const frases={
  mios:'Mis equipos|My teams|Mes équipes|Meine Teams|Le mie squadre|Meus times|マイチーム|내 팀|我的隊伍',
  caja:'Mi caja|My box|Ma boîte|Meine Box|Il mio box|Minha box|マイボックス|내 박스|我的盒子',
  vacio:'Aún no tienes equipos guardados.|You have no saved teams yet.|Tu n’as pas encore d’équipe enregistrée.|Du hast noch keine Teams gespeichert.|Non hai ancora salvato squadre.|Você ainda não salvou nenhum time.|保存したチームはまだありません。|아직 저장한 팀이 없습니다.|尚未儲存任何隊伍。',
  primero:'Crear mi primer equipo|Create my first team|Créer ma première équipe|Erstes Team erstellen|Crea la mia prima squadra|Criar meu primeiro time|最初のチームを作る|첫 팀 만들기|建立第一支隊伍',
  sinCaja:'Tu caja está vacía.|Your box is empty.|Ta boîte est vide.|Deine Box ist leer.|Il tuo box è vuoto.|Sua box está vazia.|ボックスは空です。|박스가 비어 있습니다.|盒子是空的。',
  anadir:'Añadir mi primer Pokémon|Add my first Pokémon|Ajouter mon premier Pokémon|Erstes Pokémon hinzufügen|Aggiungi il primo Pokémon|Adicionar meu primeiro Pokémon|最初のポケモンを追加|첫 포켓몬 추가|加入第一隻寶可夢',
  dato:'Datos del|Data for|Données du|Stand|Dati del|Dados de|集計日|집계일|資料日期',
  equipos:'equipos|teams|équipes|Teams|squadre|times|チーム|팀|支隊伍',
  torneos:'torneos|tournaments|tournois|Turniere|tornei|torneios|大会|개 대회|場賽事',
  jugadores:'jugadores|players|joueurs|Spieler|giocatori|jogadores|人|명|位玩家',
  liga:'Simulador|Simulator|Simulateur|Simulator|Simulatore|Simulador|シミュレーター|시뮬레이터|模擬器',
  torneo:'Torneo|Tournament|Tournoi|Turnier|Torneo|Torneio|大会|대회|賽事',
  comunidad:'Comunidad|Community|Communauté|Community|Community|Comunidade|コミュニティ|커뮤니티|社群',
  pegar:'Texto o enlace del equipo|Team text or link|Texte ou lien de l’équipe|Teamtext oder Link|Testo o link della squadra|Texto ou link do time|チームのテキストまたはリンク|팀 텍스트 또는 링크|隊伍文字或連結',
  traer:'Importar todos mis equipos|Import all my teams|Importer toutes mes équipes|Alle Teams importieren|Importa tutte le mie squadre|Importar todos os meus times|全チームを読み込む|모든 팀 가져오기|匯入所有隊伍',
  llevar:'Exportar al simulador|Export to simulator|Exporter vers le simulateur|In den Simulator exportieren|Esporta nel simulatore|Exportar para o simulador|シミュレーターに書き出す|시뮬레이터로 내보내기|匯出至模擬器',
  copia:'En el creador de equipos, pulsa «Backup/Restore all teams».|Select “Backup/Restore all teams” in the team builder.|Dans le créateur, choisis « Backup/Restore all teams ».|Wähle im Teambuilder „Backup/Restore all teams“.|Nel creatore scegli “Backup/Restore all teams”.|No criador, escolha “Backup/Restore all teams”.|チーム作成画面で「Backup/Restore all teams」を選びます。|팀 빌더에서 “Backup/Restore all teams”를 누르세요.|在組隊頁選擇「Backup/Restore all teams」。',
  marcador:'Guarda el marcador y ábrelo en el simulador.|Save the bookmark and open it in the simulator.|Enregistre ce favori et ouvre-le dans le simulateur.|Speichere das Lesezeichen und öffne es im Simulator.|Salva il segnalibro e aprilo nel simulatore.|Salve o favorito e abra no simulador.|ブックマークを保存し、シミュレーターで開きます。|북마크를 저장하고 시뮬레이터에서 여세요.|儲存書籤後在模擬器中開啟。',
  formato:'Crea un equipo en el simulador con este formato.|Create a team in the simulator using this format.|Crée une équipe dans ce format sur le simulateur.|Erstelle im Simulator ein Team in diesem Format.|Crea una squadra nel simulatore con questo formato.|Crie um time no simulador com este formato.|この形式でチームを作成します。|이 형식으로 팀을 만드세요.|用此格式在模擬器中建立隊伍。',
  sinCopia:'No se han encontrado equipos.|No teams found.|Aucune équipe trouvée.|Keine Teams gefunden.|Nessuna squadra trovata.|Nenhum time encontrado.|チームが見つかりません。|팀을 찾을 수 없습니다.|找不到隊伍。',
  entrar:'Pulsa «Apuntarme» e inicia sesión o crea una cuenta.|Select Register and sign in or create an account.|Inscris-toi et connecte-toi ou crée un compte.|Wähle Anmelden und logge dich ein oder erstelle ein Konto.|Iscriviti e accedi o crea un account.|Inscreva-se e entre ou crie uma conta.|参加登録を選び、ログインまたはアカウントを作成します。|참가 신청을 누르고 로그인하거나 가입하세요.|點選報名並登入或建立帳號。',
  confirmar:'Si hay «check-in», confirma tu plaza antes de empezar.|If required, check in before the start.|Si nécessaire, confirme ta présence avant le début.|Falls nötig, bestätige vor Beginn deine Teilnahme.|Se richiesto, conferma la presenza prima di iniziare.|Se necessário, faça o check-in antes do início.|必要な場合は開始前にチェックインしてください。|필요한 경우 시작 전에 체크인하세요.|如有要求，請在開始前報到。',
  motor:'El simulador aplica las reglas de Champions.|The simulator uses Champions rules.|Le simulateur suit les règles de Champions.|Der Simulator nutzt die Champions-Regeln.|Il simulatore usa le regole di Champions.|O simulador usa as regras de Champions.|シミュレーターはChampionsのルールを使用します。|시뮬레이터는 Champions 규칙을 따릅니다.|模擬器採用 Champions 規則。'
 }
 const lang=()=>document.documentElement.lang||'es'
 const t=k=>frases[k].split('|')[Math.max(0,idiomas.indexOf(lang().split('-')[0]))]
 const marca=/(?:agent\s*rotom|victory\s*road(?:\s*vgc)?|pikalytics|limitless(?:tcg)?|(?:pok[eé]mon\s*)?showdown|pok[eé]\s*feed|pok[eé]paste|vr\s*pastes|champteams|guildmeta|labmaus|munchstats|vgc\s*pastes|sucker\s*punch(?:\s*eventos)?|poch\.ms)\b/i
 const mencion=s=>marca.test(s||'')
 // Solo textos editoriales y nombres de eventos. Nunca aplicar a apodos, autores ni jugadores.
 function texto(s){
  if(!mencion(s))return s
  return s.replace(/Victory Road publica los resultados de(l)?/gi,'Resultados de$1')
   .replace(/Victory Road publishes (?:the )?results/gi,'Results')
   .replace(/(?: de| en| según| via| on| from| by| at) (?:Pokémon )?(?:Victory Road|Showdown|Limitless|PokeFeed|Agent Rotom|Pikalytics)\b/gi,'')
   .replace(new RegExp(marca,'gi'),'').replace(/\s+([,.:;])/g,'$1').replace(/\s+/g,' ').replace(/^[ ·|–—:-]+|[ ·|–—:-]+$/g,'').trim()||t('torneo')
 }
 function linea(d,n,tipo='equipos'){
  const fecha=d&&new Date(String(d).length===10?d+'T12:00Z':d)
  const partes=[]
  if(fecha&&Number.isFinite(fecha.getTime()))partes.push(t('dato')+' '+fecha.toLocaleDateString(lang(),{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}))
  if(Number.isInteger(n)&&n>0)partes.push(n.toLocaleString(lang())+' '+t(tipo))
  return partes.length?'<small class="fu ec-muestra" data-nt>'+partes.join(' · ')+'</small>':''
 }
 const pie={"en":"Entrenador Champions is a fan site. It is not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company. Pokémon and Pokémon names are trademarks of their respective owners.","de":"Entrenador Champions ist eine Fanseite. Sie ist weder mit Nintendo, Game Freak oder The Pokémon Company verbunden noch wird sie von ihnen unterstützt. Pokémon und die Namen der Pokémon sind Marken ihrer jeweiligen Inhaber.","it":"Entrenador Champions è un sito amatoriale. Non è affiliato né sostenuto da Nintendo, Game Freak o The Pokémon Company. Pokémon e i nomi dei Pokémon sono marchi dei rispettivi proprietari.","pt-BR":"Entrenador Champions é um site de fãs. Não tem vínculo nem conta com o apoio da Nintendo, da Game Freak ou da The Pokémon Company. Pokémon e os nomes dos Pokémon são marcas de seus respectivos proprietários.","ja":"Entrenador Champions はファンサイトです。任天堂、ゲームフリーク、株式会社ポケモンとの提携や各社からの公認はありません。ポケモンおよび各ポケモンの名前は各権利者の商標です。","fr":"Entrenador Champions est un site de fans. Il n’est ni affilié à Nintendo, Game Freak ou The Pokémon Company, ni soutenu par ces sociétés. Pokémon et les noms des Pokémon sont des marques de leurs propriétaires respectifs.","zh-TW":"Entrenador Champions 是粉絲網站，與 Nintendo、GAME FREAK 或 The Pokémon Company 並無隸屬關係，也未獲其背書。寶可夢和各寶可夢的名稱均為其所有權人的商標。","ko":"Entrenador Champions는 팬 사이트이며 Nintendo, Game Freak 또는 The Pokémon Company와 제휴 관계가 없으며 이들의 후원을 받지 않습니다. 포켓몬 및 포켓몬의 이름은 각 소유자의 상표입니다."}
 return {t,mencion,texto,linea,pie}
})()
