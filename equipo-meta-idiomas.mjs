// Las especies, tipos, movimientos, habilidades y objetos se leen del idioma activo.
const idiomas=['es','en','fr','it','de','pt-BR','ja','ko','zh-TW']
export const textos={
 cobertura:'Cobertura|Coverage|Couverture|Copertura|Abdeckung|Cobertura|攻撃範囲|공격 범위|打點',
 filtro:'Puntos ciegos|Blind spots|Angles morts|Punti ciechi|Lücken|Pontos cegos|弱点を突けない|약점을 못 찌름|打不到弱點',
 leyenda:'Sin ataque supereficaz|No super-effective move|Aucune attaque super efficace|Nessuna mossa superefficace|Keine sehr effektive Attacke|Sem golpe supereficaz|効果抜群の技なし|효과가 굉장한 기술 없음|沒有絕佳效果的招式',
 bien:'Supereficaz|Super effective|Super efficace|Superefficace|Sehr effektiv|Supereficaz|効果抜群|효과가 굉장함|效果絕佳',
 neutro:'Neutro|Neutral|Neutre|Neutro|Neutral|Neutro|等倍|보통|一般',
 mal:'Poco o nada|Resisted or immune|Résisté ou immunisé|Resistito o immune|Resistenz oder immun|Resiste ou imune|半減以下|반감 또는 무효|抵抗或免疫',
 dobles:'Tipos dobles|Dual types|Doubles types|Doppi tipi|Doppeltypen|Tipos duplos|複合タイプ|복합 타입|雙屬性',
 ninguno:'Sin ataques de daño|No damaging moves|Aucune attaque offensive|Nessuna mossa di danno|Keine Schadensattacken|Sem golpes de dano|攻撃技なし|공격 기술 없음|沒有攻擊招式',
 defensa:'Daño recibido por tipo · habilidades y objetos activos|Damage by type · active abilities and items|Dégâts par type · talents et objets actifs|Danni per tipo · abilità e strumenti attivi|Schaden nach Typ · aktive Fähigkeiten und Items|Dano por tipo · habilidades e itens ativos|タイプ別の被ダメージ・特性と持ち物込み|타입별 받는 피해 · 특성과 도구 반영|各屬性承受傷害・含特性和道具',
 aproximado:'~ Datos estimados|~ Estimated values|~ Valeurs estimées|~ Valori stimati|~ Geschätzte Werte|~ Valores estimados|~ 推定値|~ 추정치|~ 估計值',
 sin:'Sin datos suficientes de esta regulación|Not enough data for this regulation|Données insuffisantes pour ce règlement|Dati insufficienti per questo regolamento|Zu wenig Daten für dieses Regelwerk|Dados insuficientes para este regulamento|現レギュレーションのデータ不足|현재 레귤레이션 데이터 부족|目前規則的資料不足',
 criterios:'Por daño, respuestas y uso. El set completo más repetido de cada especie. Toca un golpe para calcularlo.|Ranked by damage, counters and usage. Most frequent complete set per species. Tap a move to calculate.|Selon les dégâts, les réponses et l’usage. Set complet le plus fréquent par espèce. Touche une attaque pour calculer.|Per danni, risposte e utilizzo. Set completo più comune per specie. Tocca una mossa per il calcolo.|Nach Schaden, Antworten und Nutzung. Häufigstes vollständiges Set pro Art. Für die Berechnung Attacke antippen.|Por dano, respostas e uso. Conjunto completo mais comum por espécie. Toque no golpe para calcular.|ダメージ・対策・使用率順。各種の最多の完全な構成を使用。技をタップして計算。|피해량, 대응 수단, 사용률 순. 종별로 가장 흔한 완성 세트를 사용합니다. 기술을 눌러 계산하세요.|依傷害、應對方式和使用率排序。每種採用最常見的完整配置。點招式計算。',
 sets:'Sets completos|Complete sets|Sets complets|Set completi|Vollständige Sets|Conjuntos completos|完全な構成|완성 세트|完整配置',
 recibes:'Recibes|Taken|Reçus|Subiti|Erhalten|Recebido|受ける|받는 피해|受到',
 haces:'Haces|Dealt|Infligés|Inflitti|Verursacht|Causado|与える|주는 피해|造成',
 tabla:'Tabla de velocidades|Speed tiers|Paliers de Vitesse|Fasce di Velocità|Initiativestufen|Faixas de Velocidade|素早さ一覧|스피드 표|速度表',
 aviso:'Objeto repetido. Solo se permite un Pañuelo por equipo.|Duplicate item. Only one Choice Scarf per team.|Objet en double. Un seul Mouchoir Choix par équipe.|Strumento ripetuto. Una sola Stolascelta per squadra.|Doppeltes Item. Nur ein Wahlschal pro Team.|Item repetido. Só um Choice Scarf por equipe.|持ち物重複。こだわりスカーフはチームに1個まで。|도구 중복. 팀당 구애스카프는 하나만 가능합니다.|道具重複。每隊限用一條講究圍巾。',
 global:'Afecta a los dos equipos con la misma prioridad|Applies to both teams at equal priority|Pour les deux équipes à priorité égale|Per entrambe le squadre a parità di priorità|Für beide Teams bei gleicher Priorität|Para os dois times com a mesma prioridade|同じ優先度で両チームに適用|같은 우선도에서 양쪽에 적용|相同優先度時雙方都適用',
 reinicia:'Restablecer|Reset|Réinitialiser|Ripristina|Zurücksetzen|Redefinir|リセット|초기화|重設',
 todos:'Todo el panel|Entire side|Tout le groupe|Intero gruppo|Ganze Seite|Todo o painel|全員|전체|整隊',
 normal:'Objetos originales|Original items|Objets d’origine|Strumenti originali|Ursprüngliche Items|Itens originais|元の持ち物|기존 도구|原有道具',
 niveles:'Cambios de velocidad|Speed stages|Crans de Vitesse|Livelli di Velocità|Initiativestufen|Estágios de Velocidade|素早さランク|스피드 랭크|速度階級',
 clima:'Arena|Sandstorm|Tempête de sable|Terrempesta|Sandsturm|Tempestade de areia|すなあらし|모래바람|沙暴',
 empate:'Empate|Speed tie|Égalité|Parità|Gleichstand|Empate|同速|동속|同速',
 orden:'Orden de movimiento|Move order|Ordre des actions|Ordine di azione|Zugreihenfolge|Ordem de ação|行動順|행동 순서|行動順序',
 detalle:'Ver los demás cruces|Other matchups|Autres duels|Altri confronti|Weitere Duelle|Outros confrontos|他の対面|다른 대결|其他對戰',
}
export function idioma(l){
 const i=Math.max(0,idiomas.indexOf(l))
 return Object.fromEntries(Object.entries(textos).map(([k,v])=>[k,v.split('|')[i]]))
}
