// Textos dinámicos del ranking y de los controles compartidos.
function completarIdioma(l,d){
 const i=['en','ja','pt-BR','it','fr','de','ko','zh-TW'].indexOf(l)
 if(i<0)return
 const filas=[
 'Sin movimientos publicados|No moves published|技は未公開です|Nenhum golpe publicado|Nessuna mossa pubblicata|Aucune capacité publiée|Keine Attacken veröffentlicht|공개된 기술 없음|尚未公開招式',
 'Movimientos publicados (lista parcial)|Published moves (partial list)|公開されている技（一部）|Golpes publicados (lista parcial)|Mosse pubblicate (elenco parziale)|Capacités publiées (liste partielle)|Veröffentlichte Attacken (Auswahl)|공개된 기술 (일부)|已公開的招式（部分）',
 'Físico|Physical|物理|Físico|Fisica|Physique|Physisch|물리|物理',
 'Especial|Special|特殊|Especial|Speciale|Spéciale|Speziell|특수|特殊',
 '{} Pokémon|{} Pokémon|ポケモン{}匹|{} Pokémon|{} Pokémon|{} Pokémon|{} Pokémon|포켓몬 {}마리|{} 隻寶可夢',
 'Equipo automático|Auto team|自動作成チーム|Equipe automática|Squadra automatica|Équipe automatique|Automatisches Team|자동 생성 팀|自動組隊',
 'Naturaleza de {}|Nature of {}|{}の性格|Natureza de {}|Natura di {}|Nature de {}|Wesen von {}|{}의 성격|{}的性格',
 'Prioridad|Priority|優先度|Prioridade|Priorità|Priorité|Priorität|우선도|優先度',
 'Cargando el Top 100…|Loading the Top 100…|トップ100を読み込み中…|Carregando o Top 100…|Caricamento della Top 100…|Chargement du Top 100…|Top 100 wird geladen…|상위 100명 불러오는 중…|正在載入前 100 名…',
 'No se pudo cargar el ranking.|Could not load the rankings.|ランキングを読み込めませんでした。|Não foi possível carregar o ranking.|Impossibile caricare la classifica.|Impossible de charger le classement.|Rangliste konnte nicht geladen werden.|순위를 불러오지 못했습니다.|無法載入排行榜。',
 'Reintentar|Retry|再試行|Tentar novamente|Riprova|Réessayer|Erneut versuchen|다시 시도|重試',
 'Revisión cada hora|Checked hourly|1時間ごとに確認|Verificação a cada hora|Controllo ogni ora|Vérification toutes les heures|Stündliche Prüfung|매시간 확인|每小時檢查',
 'Sin conexión|Offline|オフライン|Sem conexão|Offline|Hors ligne|Offline|오프라인|離線',
 'Últimos datos disponibles|Latest available data|前回のデータ|Últimos dados disponíveis|Ultimi dati disponibili|Dernières données disponibles|Zuletzt verfügbare Daten|최근 데이터|最新可用資料',
 'Copia de respaldo|Backup data|バックアップデータ|Dados de reserva|Copia di riserva|Copie de secours|Sicherungskopie|백업 데이터|備份資料',
 'Equipos vistos en la última repetición pública clasificatoria disponible. Pueden haber cambiado.|Teams from the latest public ranked replay. They may have changed.|直近の公開ランク戦リプレイで確認したチームです。現在は異なる場合があります。|Equipes do último replay público de batalha ranqueada. Podem ter mudado.|Squadre viste nell’ultimo replay pubblico di una lotta classificata. Potrebbero essere cambiate.|Équipes du dernier replay public en mode classé. Elles ont pu changer.|Teams aus dem letzten öffentlichen Ranglisten-Replay. Sie können sich geändert haben.|최근 공개된 랭크배틀 리플레이의 팀입니다. 현재와 다를 수 있습니다.|隊伍取自最近公開的級別對戰重播，可能已有變動。',
 '{} equipos públicos del Top 100.|{} public teams in the Top 100.|トップ100の公開チーム数：{}|{} equipes públicas no Top 100.|Squadre pubbliche nella Top 100: {}.|Équipes publiques du Top 100 : {}.|Öffentliche Teams in den Top 100: {}.|상위 100명 중 공개 팀 {}개|前 100 名中有 {} 支公開隊伍。',
 'Aún no hay equipos públicos en este Top 100.|No public teams in this Top 100 yet.|トップ100に公開チームはまだありません。|Ainda não há equipes públicas neste Top 100.|Nessuna squadra pubblica in questa Top 100.|Aucune équipe publique dans ce Top 100.|Noch keine öffentlichen Teams in diesen Top 100.|아직 상위 100명 중 공개된 팀이 없습니다.|前 100 名尚無公開隊伍。',
 'La temporada actual todavía no tiene equipos públicos.|No public teams this season yet.|今シーズンの公開チームはまだありません。|Ainda não há equipes públicas nesta temporada.|Ancora nessuna squadra pubblica in questa stagione.|Aucune équipe publique cette saison.|Diese Saison gibt es noch keine öffentlichen Teams.|이번 시즌에 아직 공개된 팀이 없습니다.|本賽季尚無公開隊伍。',
 'Más usados en los {} equipos públicos|Most used across {} public teams|公開チーム{}組の使用率上位|Mais usados nas {} equipes públicas|I più usati nelle {} squadre pubbliche|Les plus joués dans les {} équipes publiques|Am häufigsten in {} öffentlichen Teams|공개 팀 {}개의 사용률 상위 포켓몬|{} 支公開隊伍中最常使用的寶可夢',
 'Buscar en el ranking|Search rankings|ランキングを検索|Buscar no ranking|Cerca in classifica|Rechercher dans le classement|Rangliste durchsuchen|순위 검색|搜尋排行榜',
 'Jugador, puesto o Pokémon|Player, rank or Pokémon|プレイヤー、順位、ポケモン|Jogador, posição ou Pokémon|Giocatore, posizione o Pokémon|Joueur, rang ou Pokémon|Spieler, Rang oder Pokémon|플레이어, 순위 또는 포켓몬|玩家、名次或寶可夢',
 'Jugador o puesto|Player or rank|プレイヤーまたは順位|Jogador ou posição|Giocatore o posizione|Joueur ou rang|Spieler oder Rang|플레이어 또는 순위|玩家或名次',
 'Invertir orden|Reverse order|逆順にする|Inverter ordem|Inverti ordine|Inverser l’ordre|Reihenfolge umkehren|순서 뒤집기|反向排序',
 'Con equipo ({})|With team ({})|チームあり（{}）|Com equipe ({})|Con squadra ({})|Avec équipe ({})|Mit Team ({})|팀 공개 ({})|有隊伍（{}）',
 'Sin equipo público|No public team|チーム非公開|Sem equipe pública|Squadra non pubblica|Équipe non publique|Kein öffentliches Team|팀 비공개|未公開隊伍',
 'No hay coincidencias con estos filtros.|No matches for these filters.|条件に一致する結果がありません。|Nenhum resultado com esses filtros.|Nessun risultato con questi filtri.|Aucun résultat avec ces filtres.|Keine Treffer für diese Filter.|필터에 맞는 결과가 없습니다.|沒有符合篩選條件的結果。',
 'Temporada M-{}|Season M-{}|シーズン M-{}|Temporada M-{}|Stagione M-{}|Saison M-{}|Saison M-{}|시즌 M-{}|賽季 M-{}',
 'Actual|Current|今シーズン|Atual|Attuale|En cours|Aktuell|현재|目前',
 'Final M-{}|Final M-{}|M-{} 最終結果|Final M-{}|Finale M-{}|Final M-{}|Endstand M-{}|M-{} 최종|M-{} 最終排名',
 '{} equipos|{} teams|{}チーム|{} equipes|{} squadre|{} équipes|{} Teams|팀 {}개|{} 支隊伍',
 'Cómo va el Ladder|Ladder overview|ランク戦の状況|Resumo do ranking|Panoramica della classifica|Aperçu du classement|Ranglistenübersicht|랭크 현황|天梯概況',
 'Jugando ahora mismo|Playing now|プレイ中|Jogando agora|In gioco ora|En jeu maintenant|Jetzt im Spiel|현재 플레이 중|正在遊玩',
 'Partidas en directo|Live battles|対戦中の試合|Batalhas ao vivo|Lotte in diretta|Combats en direct|Live-Kämpfe|실시간 배틀|即時對戰',
 'Los 10 más usados|10 most used|使用率トップ10|Os 10 mais usados|I 10 più usati|Les 10 plus joués|Die 10 meistgenutzten|사용률 상위 10마리|使用率前 10 名',
 'Tasa de victoria|Win rate|勝率|Taxa de vitória|Percentuale di vittorie|Taux de victoire|Siegesquote|승률|勝率',
 'Sin datos todavía: juega partidas Ranked y aparecerán aquí|No data yet. Play ranked battles to see results here.|まだデータがありません。ランク戦をプレイするとここに表示されます。|Ainda não há dados. Jogue partidas ranqueadas para ver os resultados aqui.|Ancora nessun dato. Gioca lotte classificate per vedere qui i risultati.|Aucune donnée. Jouez en mode classé pour voir vos résultats ici.|Noch keine Daten. Spiele Ranglistenkämpfe, um hier Ergebnisse zu sehen.|아직 데이터가 없습니다. 랭크배틀을 하면 여기에 표시됩니다.|尚無資料。進行級別對戰後，結果會顯示在這裡。'
 ]
 for(const fila of filas){const v=fila.split('|');d[v[0]]=v[i+1]}
 for(const signo of ['','+','-'])d['Prioridad '+signo+'{}']=d.Prioridad+' '+signo+'{}'
 if(l==='it')Object.assign(d,{'Equipo al azar':'Squadra casuale','Pokédex':'Pokédex','Vida de {}':'PS di {}','Vida en porcentaje de {}':'PS di {} in percentuale','Preguntar a la IA':'Chiedi all’IA','Ataco a muchos':'Attacco più bersagli','Me atacan muchos':'Più avversari mi attaccano'})
 if(l==='ja'){
  for(const k in d)d[k]=d[k].replace(/\bPS\b/g,'HP')
  Object.assign(d,{'Pokémon, jugador o ID':'ポケモン名、 プレイヤー名、 ID','Vida de {}':'{}のHP','Vida en porcentaje de {}':'{}の残りHP（%）','KO de un golpe:':'一撃で倒す確率','KO de un golpe: {}':'一撃で倒す確率 {}','KO de un golpe, seguro.':'確定1発です。','KO seguro en un golpe.':'確定1発です。','PS.':'HP。','PS de daño.':'HPのダメージ。','2 · Recibe':'2 · 防御側','1 · Ataca':'1 · 攻撃側'})
 }
}
