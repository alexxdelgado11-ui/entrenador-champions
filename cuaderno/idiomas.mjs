export const idiomas=['es','en','fr','de','it','pt-BR','ja','ko','zh-TW']
const tabla=`title|Cuaderno de torneo|Tournament notebook|Carnet de tournoi|Turniernotizen|Quaderno del torneo|Caderno de torneio|大会ノート|대회 노트|賽事筆記
team|Mi equipo|My team|Mon équipe|Mein Team|La mia squadra|Meu time|自分のチーム|내 팀|我的隊伍
games|Combates|Battles|Combats|Kämpfe|Lotte|Batalhas|対戦|배틀|對戰
plans|Planes|Plans|Plans|Pläne|Piani|Planos|作戦|작전|計畫
stats|Estadísticas|Stats|Statistiques|Statistik|Statistiche|Estatísticas|集計|통계|統計
sheet|Hoja de equipo|Team sheet|Fiche d’équipe|Teamliste|Scheda squadra|Ficha do time|チームシート|팀 시트|隊伍表
new|Añadir combate|Add battle|Ajouter un combat|Kampf eintragen|Aggiungi lotta|Adicionar batalha|対戦を追加|배틀 추가|新增對戰
import|Importar|Import|Importer|Importieren|Importa|Importar|読み込む|가져오기|匯入
own|Importar mis combates|Import my battles|Importer mes combats|Meine Kämpfe laden|Importa le mie lotte|Importar minhas batalhas|自分の対戦を読み込む|내 배틀 가져오기|匯入我的對戰
history|Partidas|Match history|Historique|Verlauf|Cronologia|Histórico|対戦履歴|기록|對戰紀錄
obs|Panel OBS|OBS panel|Panneau OBS|OBS-Panel|Pannello OBS|Painel OBS|OBSパネル|OBS 패널|OBS 面板
ec|Combates de la web|Site battles|Combats du site|Website-Kämpfe|Lotte del sito|Batalhas do site|サイト対戦|사이트 배틀|本站對戰
manual|A mano|Manual|Manuel|Manuell|Manuale|Manual|手動|수동|手動
video|Vídeo|Video|Vidéo|Video|Video|Vídeo|動画|영상|影片
alias|Tu nombre en Showdown si hay dudas|Your Showdown name if unclear|Ton pseudo Showdown en cas de doute|Bei Unklarheit dein Showdown-Name|Nome Showdown in caso di dubbio|Seu nome no Showdown em caso de dúvida|判定できない場合はShowdown名|구분이 어려우면 Showdown 이름 입력|無法辨識時填入 Showdown 名稱
links|Pega los enlaces de Showdown|Paste Showdown links|Colle les liens Showdown|Showdown-Links einfügen|Incolla i link Showdown|Cole os links do Showdown|Showdownのリンクを貼る|Showdown 링크 붙여넣기|貼上 Showdown 連結
date|Fecha|Date|Date|Datum|Data|Data|日付|날짜|日期
opponent|Rival|Opponent|Adversaire|Gegner|Avversario|Adversário|相手|상대|對手
rivals|Equipo rival, separado por comas|Opponent’s team, comma-separated|Équipe adverse, séparée par des virgules|Gegnerteam mit Kommas trennen|Squadra avversaria, separata da virgole|Time adversário, separado por vírgulas|相手のチーム（カンマ区切り）|상대 팀 (쉼표로 구분)|對手隊伍（以逗號分隔）
type|Tipo de equipo rival|Opponent archetype|Style adverse|Gegnertyp|Stile avversario|Estilo adversário|相手の構築|상대 팀 유형|對手隊型
lead|Mi salida|My leads|Mes premiers Pokémon|Mein Startduo|Coppia iniziale|Dupla inicial|先発|선발|先發
back|Reservas|Backline|Réserve|Reserve|Riserve|Reservas|控え|후발|後排
mega|Mega|Mega|Méga|Mega|Mega|Mega|メガシンカ|메가진화|超級進化
none|Sin mega|No Mega|Sans Méga|Keine Mega|Nessuna Mega|Sem Mega|なし|없음|無
result|Resultado|Result|Résultat|Ergebnis|Risultato|Resultado|結果|결과|結果
G|Victoria|Win|Victoire|Sieg|Vittoria|Vitória|勝ち|승리|勝
P|Derrota|Loss|Défaite|Niederlage|Sconfitta|Derrota|負け|패배|敗
E|Empate|Draw|Égalité|Unentschieden|Pareggio|Empate|引き分け|무승부|和
pending|Por completar|Incomplete|À compléter|Unvollständig|Da completare|A completar|未入力|미완성|待補
notes|Notas|Notes|Notes|Notizen|Note|Notas|メモ|메모|筆記
turn|Primer turno|Turn one|Premier tour|Erste Runde|Primo turno|Primeiro turno|最初のターン|첫 턴|第一回合
watch|Qué vigilar|Watch out for|À surveiller|Darauf achten|A cosa fare attenzione|Fique de olho|注意点|주의할 점|注意事項
plan|Añadir plan|Add plan|Ajouter un plan|Plan hinzufügen|Aggiungi piano|Adicionar plano|作戦を追加|작전 추가|新增計畫
save|Guardar|Save|Enregistrer|Speichern|Salva|Salvar|保存|저장|儲存
cancel|Cancelar|Cancel|Annuler|Abbrechen|Annulla|Cancelar|キャンセル|취소|取消
edit|Editar|Edit|Modifier|Bearbeiten|Modifica|Editar|編集|편집|編輯
remove|Eliminar|Delete|Supprimer|Löschen|Elimina|Excluir|削除|삭제|刪除
confirm|¿Eliminar del cuaderno?|Delete from notebook?|Retirer du carnet ?|Aus Notizen entfernen?|Eliminare dal quaderno?|Excluir do caderno?|ノートから削除しますか？|노트에서 삭제할까요?|從筆記刪除？
damage|Daño observado|Recorded damage|Dégâts observés|Erfasster Schaden|Danni osservati|Dano observado|記録ダメージ|기록된 피해|記錄傷害
wins|Victorias|Wins|Victoires|Siege|Vittorie|Vitórias|勝利|승리|勝場
chosen|Elegido|Picked|Choisi|Gewählt|Scelto|Escolhido|選出|선택|選出
first|De salida|Led|En tête|Gestartet|In campo|Inicial|先発|선발|先發
pairs|Parejas de salida|Lead pairs|Duos de départ|Startpaare|Coppie iniziali|Duplas iniciais|先発ペア|선발 조합|先發組合
best|Mejor salida|Best lead|Meilleur duo|Bestes Duo|Miglior coppia|Melhor dupla|最高勝率|최고 승률|最佳先發
worst|Peor salida|Worst lead|Duo le moins efficace|Schwächstes Duo|Coppia meno efficace|Pior dupla|最低勝率|최저 승률|最差先發
matchups|Enfrentamientos|Matchups|Confrontations|Begegnungen|Abbinamenti|Confrontos|対面|상성|對局
sample|Pocos datos (menos de 5 resultados)|Small sample (under 5 results)|Peu de données (moins de 5 résultats)|Kleine Stichprobe (unter 5 Ergebnissen)|Pochi dati (meno di 5 risultati)|Poucos dados (menos de 5 resultados)|少数データ（結果5件未満）|표본 부족 (결과 5건 미만)|樣本少於 5 場
uses|Usos|Uses|Utilisations|Einsätze|Utilizzi|Usos|使用数|사용 횟수|使用次數
empty|Aún no hay datos|No data yet|Pas encore de données|Noch keine Daten|Nessun dato|Sem dados ainda|データなし|데이터 없음|尚無資料
addteam|Guarda un equipo o importa una copia|Save a team or import a backup|Enregistre une équipe ou importe une copie|Team speichern oder Sicherung laden|Salva una squadra o importa una copia|Salve um time ou importe uma cópia|チームを保存するかバックアップを読み込んでください|팀을 저장하거나 백업을 불러오세요|請儲存隊伍或匯入備份
backup|Exportar equipo y cuaderno|Export team and notebook|Exporter équipe et carnet|Team und Notizen exportieren|Esporta squadra e quaderno|Exportar time e caderno|チームとノートを書き出す|팀과 노트 내보내기|匯出隊伍和筆記
restore|Importar copia aparte|Restore as a copy|Restaurer à part|Kopie importieren|Importa come copia|Importar como cópia|別のコピーを読み込む|사본으로 가져오기|匯入為副本
saved|Guardado en este dispositivo|Saved on this device|Enregistré sur cet appareil|Auf diesem Gerät gespeichert|Salvato su questo dispositivo|Salvo neste dispositivo|この端末に保存済み|이 기기에 저장됨|已儲存於此裝置
offline|Disponible sin conexión|Available offline|Disponible hors ligne|Offline verfügbar|Disponibile offline|Disponível offline|オフライン対応|오프라인 사용 가능|可離線開啟
failed|Fallos|Failed|Échecs|Fehler|Errori|Falhas|失敗|실패|失敗
added|Importados|Imported|Importés|Importiert|Importati|Importados|読込済み|가져옴|已匯入
repeat|Repetidos|Duplicates|Doublons|Duplikate|Duplicati|Repetidos|重複|중복|重複
url|Enlace no válido|Invalid link|Lien non valide|Ungültiger Link|Link non valido|Link inválido|無効なリンク|잘못된 링크|連結無效
invalid|Datos no válidos|Invalid data|Données invalides|Ungültige Daten|Dati non validi|Dados inválidos|無効なデータ|잘못된 데이터|資料無效
network|Sin acceso a la repetición|Replay unavailable|Replay inaccessible|Replay nicht verfügbar|Replay non disponibile|Replay indisponível|リプレイ取得不可|리플레이 접근 불가|無法取得重播
storage|No se pudo guardar. Exporta una copia y vuelve a abrir el cuaderno.|Could not save. Export a copy and reopen the notebook.|Échec de sauvegarde. Exporte une copie et rouvre le carnet.|Speichern fehlgeschlagen. Kopie exportieren und neu öffnen.|Salvataggio fallito. Esporta una copia e riapri.|Falha ao salvar. Exporte uma cópia e reabra.|保存できません。コピーを書き出して開き直してください|저장 실패. 사본을 내보낸 후 다시 여세요|儲存失敗。請匯出副本後重新開啟
info|Combates terminados aquí desde la actualización y registros de Partidas, incluido OBS. Revisa el equipo antes de importar.|Battles finished here since the update and match history including OBS. Check your team before importing.|Combats terminés ici depuis la mise à jour et historique, dont OBS. Vérifie ton équipe avant l’import.|Hier seit dem Update beendete Kämpfe und Verlauf mit OBS. Team vor Import prüfen.|Lotte concluse qui dopo l’aggiornamento e cronologia con OBS. Controlla la squadra.|Batalhas concluídas aqui após a atualização e histórico com OBS. Confira o time.|更新後にこの端末で終了した対戦とOBSを含む履歴です。チームを確認してください。|업데이트 후 여기서 마친 배틀과 OBS 포함 기록입니다. 팀을 확인하세요.|更新後在此完成的對戰與含 OBS 的紀錄。請確認隊伍。
other|Otro equipo o sin identificar|Other or unknown team|Autre équipe ou inconnue|Anderes oder unbekanntes Team|Altra squadra o sconosciuta|Outro time ou desconhecido|別のチーム・不明|다른 팀 또는 미확인|其他或未知隊伍
print|Imprimir o guardar en PDF|Print or save PDF|Imprimer ou enregistrer en PDF|Drucken oder PDF speichern|Stampa o salva PDF|Imprimir ou salvar PDF|印刷・PDF保存|인쇄 또는 PDF 저장|列印或儲存 PDF
staff|Juez|Staff|Juge|Schiedsrichter|Giudice|Juiz|運営用|심판용|裁判
nature|Naturaleza|Nature|Nature|Wesen|Natura|Natureza|性格|성격|性格
points|Puntos|Points|Points|Punkte|Punti|Pontos|ポイント|포인트|點數
item|Objeto|Item|Objet|Item|Strumento|Item|持ち物|도구|道具
ability|Habilidad|Ability|Talent|Fähigkeit|Abilità|Habilidade|特性|특성|特性
moves|Movimientos|Moves|Capacités|Attacken|Mosse|Golpes|技|기술|招式
player|Nombre completo|Player name|Nom complet|Vollständiger Name|Nome completo|Nome completo|氏名|이름|姓名
trainer|Nombre en el juego|Trainer name|Nom en jeu|Trainername|Nome in gioco|Nome no jogo|ゲーム内の名前|게임 이름|遊戲名稱
birth|Fecha de nacimiento|Date of birth|Date de naissance|Geburtsdatum|Data di nascita|Nascimento|生年月日|생년월일|生日
official|Formulario oficial|Official form|Formulaire officiel|Offizielles Formular|Modulo ufficiale|Formulário oficial|公式用紙|공식 양식|官方表格
review|Comprueba los datos con el juego. Rellena los datos personales a mano.|Check against the game. Fill in personal details by hand.|Vérifie dans le jeu. Complète tes coordonnées à la main.|Im Spiel prüfen. Persönliche Angaben von Hand eintragen.|Verifica nel gioco. Compila i dati personali a mano.|Confira no jogo. Preencha os dados pessoais à mão.|ゲームで確認し、個人情報は手書きしてください。|게임에서 확인 후 개인 정보는 손으로 적으세요.|請核對遊戲資料，並手寫個人資料。
rain|Lluvia|Rain|Pluie|Regen|Pioggia|Chuva|雨|비|雨天
sun|Sol|Sun|Soleil|Sonne|Sole|Sol|晴れ|쾌청|晴天
tr|Espacio Raro|Trick Room|Distorsion|Bizarroraum|Distortozona|Trick Room|トリックルーム|트릭룸|戲法空間
wind|Viento Afín|Tailwind|Vent Arrière|Rückenwind|Ventoincoda|Tailwind|おいかぜ|순풍|順風
filter|Buscar|Search|Rechercher|Suchen|Cerca|Buscar|検索|검색|搜尋
copy|Copia|Copy|Copie|Kopie|Copia|Cópia|コピー|사본|副本
wait|Cargando…|Loading…|Chargement…|Lädt…|Caricamento…|Carregando…|読込中…|불러오는 중…|載入中…
missing|Si falta un dato, completa la ficha. Solo cuentan los resultados conocidos.|Fill gaps in the entry. Only known results count.|Complète les fiches. Seuls les résultats connus comptent.|Lücken ergänzen. Nur bekannte Ergebnisse zählen.|Completa i dati mancanti. Contano solo i risultati noti.|Complete a ficha. Só resultados conhecidos contam.|不足分は入力してください。結果判明分のみ集計。|빈칸을 채워 주세요. 결과가 있는 배틀만 집계합니다.|請補齊缺漏。僅計算已知結果。
reader|Traer partidas del lector de OBS en este PC|Get matches from the OBS reader on this PC|Récupérer les combats du lecteur OBS sur ce PC|Kämpfe vom OBS-Reader auf diesem PC holen|Recupera lotte dal lettore OBS sul PC|Buscar partidas do leitor OBS neste PC|このPCのOBSリーダーから取得|이 PC의 OBS 리더에서 가져오기|從本機 OBS 讀取對戰
readerHint|Con el lector abierto, pulsa aquí y vuelve para importar con «Panel OBS».|With the reader running, open this link and return to import via OBS panel.|Ouvre le lecteur puis ce lien et reviens importer via Panneau OBS.|Reader starten, Link öffnen und danach über OBS-Panel importieren.|Apri il lettore e il link, poi torna e importa dal pannello OBS.|Abra o leitor e o link, depois volte e importe pelo painel OBS.|リーダー起動中に開き、戻ってOBSパネルで読み込んでください。|리더 실행 중 링크를 열고 돌아와 OBS 패널로 가져오세요.|開啟讀取器和連結，再返回以 OBS 面板匯入。
mismatch|Revisa el equipo o tu nombre en Showdown|Check your team or Showdown name|Vérifie ton équipe ou ton pseudo Showdown|Team oder Showdown-Namen prüfen|Controlla squadra o nome Showdown|Confira o time ou o nome no Showdown|チームまたはShowdown名を確認|팀 또는 Showdown 이름 확인|請確認隊伍或 Showdown 名稱`
export function textos(lang){
 const i=idiomas.indexOf(lang)+1
 return Object.fromEntries(tabla.split('\n').map(l=>{const a=l.split('|');return [a[0],a[i]]}))
}
