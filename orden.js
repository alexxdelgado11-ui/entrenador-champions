window.Orden=(()=>{
 const idiomas=['es','en','ja','pt','it','fr','de','ko','zh']
 const textos={
  local:'Tus equipos se guardan en este navegador.|Teams are saved in this browser.|チームはこのブラウザに保存されます。|Times salvos neste navegador.|Le squadre restano in questo browser.|Équipes enregistrées dans ce navigateur.|Teams bleiben in diesem Browser.|팀은 이 브라우저에 저장돼요.|隊伍儲存在此瀏覽器。',
  cerrar:'Cerrar aviso|Dismiss|閉じる|Fechar|Chiudi|Fermer|Schließen|닫기|關閉',
  jugar:'Juega con tu equipo|Play with your team|チームで対戦|Jogue com seu time|Gioca con la squadra|Joue avec ton équipe|Mit deinem Team spielen|내 팀으로 대전|使用隊伍對戰',
  revisar:'Revisa una partida|Review a match|対戦を振り返る|Revise uma partida|Rivedi una partita|Revois un match|Spiel auswerten|경기 복기|回顧對戰',
  hoy:'Ver el meta de hoy|Today’s meta|今日の環境を見る|Meta de hoje|Meta di oggi|Méta du jour|Heutiges Meta|오늘의 메타|查看今日環境',
  vaciar:'¿Vaciar la selección?|Clear selection?|選択を解除しますか？|Limpar seleção?|Svuotare la selezione?|Vider la sélection ?|Auswahl leeren?|선택을 지울까요?|清除選擇？',  puntos:'Reparte hasta 66 puntos entre las seis estadísticas. Máximo 32 por cada una.|Spend up to 66 points across six stats, up to 32 per stat.|6つの能力に合計66ポイント、各能力に最大32まで振れます。|Distribua até 66 pontos, no máximo 32 por atributo.|Distribuisci 66 punti, massimo 32 per statistica.|Répartis 66 points, 32 maximum par statistique.|Verteile 66 Punkte, höchstens 32 pro Wert.|능력치 6개에 총 66점까지, 하나당 최대 32점을 배분하세요.|六項能力共可分配66點，每項最多32點。',
  guardado:'Guardado ✓|Saved ✓|保存済み ✓|Salvo ✓|Salvato ✓|Enregistré ✓|Gespeichert ✓|저장됨 ✓|已儲存 ✓',
  completos:'Con movimientos y objetos|With moves and items|技・持ち物あり|Com golpes e itens|Con mosse e strumenti|Avec capacités et objets|Mit Attacken und Items|기술과 도구 포함|含招式與道具',
  antes:'Revisa los movimientos y objetos. El ID puede caducar.|Check moves and items. IDs can expire.|技と持ち物を確認。IDには期限があります。|Confira golpes e itens. O ID pode expirar.|Controlla mosse e strumenti. L’ID può scadere.|Vérifie les capacités et objets. L’ID peut expirer.|Prüfe Attacken und Items. IDs können ablaufen.|기술과 도구를 확인하세요. ID는 만료될 수 있어요.|請確認招式和道具。ID可能會過期。',
  ajustes:'Ajustes|Settings|設定|Ajustes|Opzioni|Réglages|Optionen|설정|設定',
  uso:'El % indica cuántos equipos incluyen a ese Pokémon de cada 100.|% of teams that include this Pokémon.|このポケモンを採用しているチームの割合です。|% de times com este Pokémon.|% di squadre con questo Pokémon.|% des équipes avec ce Pokémon.|Anteil der Teams mit diesem Pokémon.|이 포켓몬을 포함한 팀의 비율이에요.|使用這隻寶可夢的隊伍比例。',
  muestra:'Muestra pequeña (menos de 100 equipos)|Small sample (under 100 teams)|少数のサンプル（100チーム未満）|Amostra pequena (menos de 100 times)|Campione ridotto (meno di 100 squadre)|Petit échantillon (moins de 100 équipes)|Kleine Stichprobe (unter 100 Teams)|표본이 작음 (100팀 미만)|樣本較少（少於100隊）',
  reiniciar:'¿Reiniciar el cálculo y borrar los ajustes?|Reset this calculation and clear settings?|計算と設定をリセットしますか？|Reiniciar o cálculo e limpar ajustes?|Azzerare il calcolo e le impostazioni?|Réinitialiser le calcul et les réglages ?|Berechnung und Einstellungen zurücksetzen?|계산과 설정을 초기화할까요?|重設計算與設定？',
  total:'Junto al nombre, el total. En la barra, los puntos (0–32).|Total by the stat name. Slider shows points (0–32).|能力名の横は合計、バーはポイント（0～32）。|Total ao lado do nome. Barra de pontos (0–32).|Totale accanto al nome. Barra dei punti (0–32).|Total près du nom. Barre des points (0–32).|Gesamtwert beim Namen. Regler für Punkte (0–32).|이름 옆은 합계, 막대는 포인트(0~32)예요.|名稱旁為總值，滑桿顯示點數（0–32）。',
  mods:'Modificadores|Modifiers|能力変化|Modificadores|Modificatori|Modificateurs|Wertänderungen|능력치 변화|能力變化',
  retry:'Reintentar|Retry|再試行|Tentar novamente|Riprova|Réessayer|Erneut versuchen|다시 시도|重試',
  conexion:'Conectando con la sala de combate…|Connecting to the battle room…|対戦ルームに接続中…|Conectando à sala de batalha…|Connessione alla sala lotte…|Connexion au salon de combat…|Verbindung zum Kampfraum…|대전방 연결 중…|正在連線至對戰室…',
  tiempo:'El servidor puede tardar un minuto en arrancar.|The server may take a minute to start.|起動には約1分かかることがあります。|O servidor pode levar um minuto para iniciar.|Il server può impiegare un minuto ad avviarsi.|Le serveur peut mettre une minute à démarrer.|Der Serverstart kann eine Minute dauern.|서버 시작에 1분 정도 걸릴 수 있어요.|伺服器啟動可能需要一分鐘。',
  sala:'Juega contra la máquina o con un amigo. Después eliges el equipo.|Play the computer or a friend. Choose your team next.|コンピューターか友達と対戦。次にチームを選びます。|Jogue contra a máquina ou um amigo. Depois escolha seu time.|Sfida il computer o un amico. Poi scegli la squadra.|Joue contre l’ordinateur ou un ami. Choisis ensuite ton équipe.|Spiele gegen den Computer oder Freunde. Wähle dann dein Team.|컴퓨터나 친구와 대전해요. 다음에 팀을 선택하세요.|與電腦或朋友對戰。接著選擇隊伍。',
  azar:'Sin equipo guardado puedes jugar con uno al azar.|No saved team? Play with a random one.|保存したチームがなくてもランダムで遊べます。|Sem time salvo, jogue com um aleatório.|Puoi giocare con una squadra casuale.|Sans équipe enregistrée, joue avec une équipe aléatoire.|Ohne eigenes Team kannst du ein Zufallsteam nutzen.|저장한 팀이 없어도 무작위 팀으로 플레이할 수 있어요.|沒有已儲存的隊伍也可以使用隨機隊伍。',
  avatars:'Ver avatares|Show avatars|アバターを表示|Ver avatares|Mostra avatar|Voir les avatars|Avatare anzeigen|아바타 보기|查看頭像',
  analizar:'Sube un vídeo o apunta un combate para revisar tus decisiones.|Upload a video or log a battle to review your decisions.|動画や対戦記録で判断を振り返ります。|Envie um vídeo ou registre uma partida para rever suas decisões.|Carica un video o registra la lotta per rivedere le tue scelte.|Importe une vidéo ou note un combat pour revoir tes choix.|Lade ein Video hoch oder erfasse einen Kampf, um deine Entscheidungen zu prüfen.|영상이나 대전 기록으로 결정을 복기하세요.|上傳影片或記錄對戰，檢視決策。',
  rank:'Busca un jugador del Top 100 y abre su equipo si es público.|Find a top 100 player and open their team if it’s public.|上位100人のプレイヤーを検索し、公開チームを確認できます。|Encontre um jogador do Top 100 e veja o time público.|Cerca un giocatore della Top 100 e apri la squadra se è pubblica.|Trouve un joueur du top 100 et consulte son équipe publique.|Suche Spieler der Top 100 und öffne öffentliche Teams.|상위 100명의 선수를 찾고 공개된 팀을 확인하세요.|搜尋前100名玩家並查看公開隊伍。',
  ediciones:'Otras ediciones|Other editions|ほかの開催回|Outras edições|Altre edizioni|Autres éditions|Weitere Ausgaben|다른 회차|其他場次',
  album:'Álbum de cartas|Card album|カードアルバム|Álbum de cartas|Album di carte|Album de cartes|Kartenalbum|카드 앨범|卡片相簿',
  foto:'Descargar foto|Download photo|写真を保存|Baixar foto|Scarica foto|Télécharger la photo|Bild speichern|사진 저장|下載照片',
  zoom:'Toca una carta para ampliarla o editarla.|Select a card to enlarge or edit it.|カードを選んで拡大・編集。|Toque numa carta para ampliar ou editar.|Tocca una carta per ingrandirla o modificarla.|Touche une carte pour l’agrandir ou la modifier.|Karte zum Vergrößern oder Bearbeiten auswählen.|카드를 눌러 확대하거나 편집하세요.|點選卡片以放大或編輯。',

 }
 const t=k=>textos[k].split('|')[Math.max(0,idiomas.indexOf(document.documentElement.lang.split('-')[0]))]
 return {t}
})()


import('./personalizar.js?v=2')
