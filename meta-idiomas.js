// Cada fila sigue el orden de idiomas de la web. Los nombres vienen del juego.
const MetaIdioma=(()=>{
 const idiomas=['es','en','ja','pt-BR','it','fr','de','ko','zh-TW'];
 const filas={
  equipos:'equipos|teams|チーム|equipes|squadre|équipes|Teams|팀|支隊伍',
  reg:'Regulación|Regulation|レギュレーション|Regulamento|Regolamento|Règlement|Regelwerk|레귤레이션|規則',
  uso:'Pokémon más usados|Most used Pokémon|使用率ランキング|Pokémon mais usados|Pokémon più usati|Pokémon les plus joués|Meistgenutzte Pokémon|많이 쓰는 포켓몬|熱門寶可夢',
  buscar:'Buscar Pokémon|Search Pokémon|ポケモンを検索|Buscar Pokémon|Cerca Pokémon|Chercher un Pokémon|Pokémon suchen|포켓몬 검색|搜尋寶可夢',
  tipos:'Todos los tipos|All types|全タイプ|Todos os tipos|Tutti i tipi|Tous les types|Alle Typen|모든 타입|所有屬性',
  mas:'Ver más|Show more|もっと見る|Ver mais|Mostra altro|Voir plus|Mehr anzeigen|더 보기|顯示更多',
  vacio:'Sin resultados|No results|該当なし|Sem resultados|Nessun risultato|Aucun résultat|Keine Ergebnisse|결과 없음|沒有結果',
  cerrar:'Cerrar|Close|閉じる|Fechar|Chiudi|Fermer|Schließen|닫기|關閉',
  ficha:'Ficha de Pokémon|Pokémon stats|ポケモン詳細|Dados do Pokémon|Scheda Pokémon|Fiche Pokémon|Pokémon-Details|포켓몬 상세|寶可夢詳情',
  ver:'Ver equipos|View teams|チームを見る|Ver equipes|Vedi squadre|Voir les équipes|Teams ansehen|팀 보기|查看隊伍',
  dano:'Daño|Damage|ダメージ|Dano|Danni|Dégâts|Schaden|데미지|傷害',
  crear:'Crear equipo|Build a team|チームを作る|Criar equipe|Crea squadra|Créer une équipe|Team erstellen|팀 만들기|組建隊伍',
  objetos:'Objetos más usados|Most used items|持ち物ランキング|Itens mais usados|Strumenti più usati|Objets les plus joués|Häufigste Items|많이 쓰는 도구|熱門道具',
  socios:'Compañeros más frecuentes|Top teammates|よく組むポケモン|Parceiros frequentes|Compagni più frequenti|Partenaires fréquents|Häufigste Partner|자주 쓰는 동료|常見隊友',
  habilidad:'Habilidades|Abilities|特性|Habilidades|Abilità|Talents|Fähigkeiten|특성|特性',
  naturaleza:'Naturalezas|Natures|性格|Naturezas|Nature|Natures|Wesen|성격|性格',
  movimientos:'Movimientos|Moves|技|Movimentos|Mosse|Capacités|Attacken|기술|招式',
  puntos:'Repartos de puntos|Stat spreads|能力ポイント配分|Distribuições de pontos|Distribuzioni punti|Répartitions des points|Punkteverteilung|포인트 분배|能力點數分配',
  dato:'Equipos con este dato|Teams with this field|公開データのあるチーム|Equipes com este dado|Squadre con questo dato|Équipes avec cette donnée|Teams mit dieser Angabe|정보가 있는 팀|有此資料的隊伍',
  minimo:'Porcentajes a partir de 30 equipos|Percentages from 30 teams|30チーム以上で割合を表示|Porcentagens a partir de 30 equipes|Percentuali da 30 squadre|Pourcentages dès 30 équipes|Prozentwerte ab 30 Teams|30팀 이상일 때 비율 표시|滿 30 隊才顯示百分比',
  tendencias:'Tendencias semanales|Weekly trends|週間トレンド|Tendências semanais|Tendenze settimanali|Tendances hebdomadaires|Wochentrends|주간 동향|每週趨勢',
  sube:'Sube|Rising|上昇|Subindo|In salita|En hausse|Steigt|상승|上升',
  mucho:'Sube mucho|Rising fast|急上昇|Em alta forte|In forte salita|Forte hausse|Steigt stark|급상승|大幅上升',
  baja:'Baja|Falling|下降|Caindo|In calo|En baisse|Sinkt|하락|下降',
  cae:'Baja mucho|Falling fast|急下降|Em queda forte|In forte calo|Forte baisse|Sinkt stark|급하락|大幅下降',
  megas:'Combinaciones de megas|Mega combinations|メガシンカの組み合わせ|Combinações de Megas|Combinazioni di mega|Combinaisons de Méga|Mega-Kombinationen|메가 조합|超級進化組合',
  sola:'Una sola mega|Single Mega|メガ1匹のみ|Uma única Mega|Una sola mega|Une seule Méga|Ein einzelnes Mega|메가 한 마리|單一超級進化',
  pareja:'Parejas de megas|Mega pairs|メガのペア|Duplas de Megas|Coppie di mega|Duos de Méga|Mega-Paare|메가 페어|超級進化搭檔',
  completas:'Equipos con los seis objetos publicados|Teams with all six items listed|持ち物が6匹分公開されたチーム|Equipes com os seis itens divulgados|Squadre con tutti e sei gli strumenti pubblicati|Équipes avec les six objets connus|Teams mit sechs bekannten Items|도구 6개가 모두 공개된 팀|已公開六件道具的隊伍',
  formas:'Equipos con las seis formas identificadas|Teams with all six forms identified|6匹のフォルムが判明したチーム|Equipes com as seis formas identificadas|Squadre con sei forme note|Équipes avec les six formes connues|Teams mit sechs bekannten Formen|모든 형태가 확인된 팀|六隻形態皆已確認的隊伍',
  nucleos:'Núcleos más repetidos|Most common cores|よく使われる組み合わせ|Núcleos mais comuns|Nuclei più frequenti|Noyaux les plus fréquents|Häufigste Teamkerne|자주 쓰는 조합|常用核心組合',
  ganadores:'Equipos ganadores|Winning teams|優勝チーム|Equipes campeãs|Squadre vincitrici|Équipes gagnantes|Siegerteams|우승 팀|冠軍隊伍',
  llevan:'Quién lo lleva|Top holders|持たせたポケモン|Quem usa|Chi lo usa|Qui le porte|Häufigste Träger|사용 포켓몬|常用此道具的寶可夢',
  pendiente:'Pendiente|Unknown|未公開|Pendente|Da confermare|À confirmer|Unbekannt|미공개|未公開',
  bloques:'Ir a…|Jump to…|移動…|Ir para…|Vai a…|Aller à…|Gehe zu…|이동…|跳至…',
  todos:'Muestra completa|Full sample|全期間|Amostra completa|Campione completo|Échantillon complet|Gesamte Stichprobe|전체 표본|全部樣本',
  cambio:'Semana anterior → última semana|Previous week → latest week|前週 → 直近の週|Semana anterior → última semana|Settimana precedente → ultima settimana|Semaine précédente → dernière semaine|Vorwoche → letzte Woche|지난주 → 최근 일주일|前一週 → 最近一週'
 };
 return lg=>Object.fromEntries(Object.entries(filas).map(([k,f])=>[k,f.split('|')[idiomas.indexOf(lg)]||f.split('|')[1]]))
})();
