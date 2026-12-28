const idiomas=['es','en','fr','it','de','ja','ko','pt-BR','zh-TW']
const filas=[
'Guardado en este dispositivo. Pendiente de sincronizar.|Saved here. Sync pending.|Enregistré ici. Synchronisation en attente.|Salvato qui. Sincronizzazione in attesa.|Lokal gespeichert. Synchronisierung steht aus.|端末に保存しました。同期待ちです。|기기에 저장했습니다. 동기화 대기 중입니다.|Salvo aqui. Sincronização pendente.|已儲存於本機，等待同步。',
'Hay cambios en otro dispositivo. Se aplicarán al acabar de editar.|Changes from another device will appear when you finish editing.|Les changements de l’autre appareil seront appliqués après la modification.|Le modifiche dell’altro dispositivo saranno applicate a fine modifica.|Änderungen vom anderen Gerät erscheinen nach der Bearbeitung.|別の端末の変更は編集後に反映されます。|다른 기기의 변경 사항은 편집 후 반영됩니다.|As alterações do outro dispositivo aparecerão ao terminar a edição.|編輯完成後會套用其他裝置的變更。',
'No hay espacio. No se ha guardado este cambio.|No space. Change not saved.|Espace insuffisant. Modification non enregistrée.|Spazio insufficiente. Modifica non salvata.|Kein Speicherplatz. Änderung nicht gespeichert.|容量不足で保存できません。|공간 부족으로 저장하지 못했습니다.|Sem espaço. Alteração não salva.|空間不足，未儲存變更。',
'Cambios pendientes. Se volverá a intentar.|Changes pending. Will retry.|Modifications en attente. Nouvel essai prévu.|Modifiche in attesa. Nuovo tentativo previsto.|Änderungen ausstehend. Neuer Versuch folgt.|未同期の変更は再試行します。|변경 사항을 다시 동기화합니다.|Alterações pendentes. Vamos tentar de novo.|變更尚未同步，稍後重試。',
'Guardado local. Se reintentará la sincronización.|Saved locally. Sync will retry.|Sauvegarde locale. Nouvelle tentative à venir.|Salvataggio locale. Nuovo tentativo in seguito.|Lokal gespeichert. Neuer Versuch folgt.|端末に保存しました。同期を再試行します。|기기에 저장했습니다. 동기화를 다시 시도합니다.|Salvo localmente. Vamos sincronizar novamente.|已儲存於本機，稍後重新同步。',
'No se pudo consultar la cuenta. Se reintentará.|Account unavailable. Will retry.|Compte indisponible. Nouvel essai prévu.|Account non disponibile. Riproveremo.|Konto nicht erreichbar. Neuer Versuch folgt.|アカウントに接続できません。再試行します。|계정에 연결할 수 없습니다. 다시 시도합니다.|Conta indisponível. Vamos tentar de novo.|無法連線至帳戶，稍後重試。',
'No se pudo leer la copia de esta cuenta. Se conserva sin modificar. Modo local.|Account copy unreadable. Kept unchanged. Local mode.|Copie du compte illisible et préservée. Mode local.|Copia account illeggibile e invariata. Modalità locale.|Kontokopie nicht lesbar und unverändert. Lokaler Modus.|アカウントのコピーは読み取れません。変更せず端末モードにします。|계정 사본을 읽지 못했습니다. 원본 유지, 로컬 모드입니다.|Cópia da conta ilegível e preservada. Modo local.|無法讀取帳戶備份，已保留原檔並切換至本機模式。',
'Revisa la copia local antes de importarla. No se ha modificado.|Check the local copy before import. It is unchanged.|Vérifiez la copie locale avant import. Elle reste intacte.|Controlla la copia locale prima di importarla. È invariata.|Lokale Kopie vor dem Import prüfen. Sie ist unverändert.|取り込む前に端末のコピーを確認してください。変更はありません。|가져오기 전에 로컬 사본을 확인하세요. 변경되지 않았습니다.|Confira a cópia local antes de importar. Ela está intacta.|匯入前請檢查本機備份，原檔未變更。',
'¿Copiar equipos, Pokémon y favoritos a esta cuenta? Se conservarán los originales.|Copy teams, Pokémon and favorites to this account? Originals will be kept.|Copier équipes, Pokémon et favoris dans ce compte en gardant les originaux ?|Copiare squadre, Pokémon e preferiti in questo account mantenendo gli originali?|Teams, Pokémon und Favoriten in dieses Konto kopieren? Originale bleiben erhalten.|チーム、ポケモン、お気に入りをこのアカウントにコピーしますか？元のデータは残ります。|팀, 포켓몬, 즐겨찾기를 이 계정에 복사할까요? 원본은 유지됩니다.|Copiar times, Pokémon e favoritos para esta conta? Os originais serão mantidos.|要將隊伍、寶可夢和收藏複製到此帳戶嗎？原始資料會保留。',
'Entrar con Google|Sign in with Google|Se connecter avec Google|Accedi con Google|Mit Google anmelden|Google でログイン|Google로 로그인|Entrar com Google|透過 Google 登入',
'Cerrar sesión|Sign out|Se déconnecter|Esci|Abmelden|ログアウト|로그아웃|Sair|登出',
'Solo en este dispositivo|Only on this device|Sur cet appareil uniquement|Solo su questo dispositivo|Nur auf diesem Gerät|この端末のみ|이 기기에서만|Só neste dispositivo|僅限此裝置',
'La sesión ha caducado. Vuelve a entrar con Google.|Session expired. Sign in with Google again.|Session expirée. Reconnectez-vous avec Google.|Sessione scaduta. Accedi di nuovo con Google.|Sitzung abgelaufen. Melde dich erneut mit Google an.|セッションが切れました。Google で再度ログインしてください。|세션이 만료되었습니다. Google로 다시 로그인하세요.|A sessão expirou. Entre novamente com o Google.|工作階段已過期，請重新透過 Google 登入。',
'Sincronizar ahora|Sync now|Synchroniser|Sincronizza ora|Jetzt synchronisieren|今すぐ同期|지금 동기화|Sincronizar agora|立即同步',
'Sincronizado|Synced|Synchronisé|Sincronizzato|Synchronisiert|同期済み|동기화됨|Sincronizado|已同步',
'Recuperando tu cuenta…|Restoring account…|Récupération du compte…|Ripristino account…|Konto wird geladen…|アカウントを復元中…|계정 복원 중…|Restaurando conta…|正在還原帳戶…',
'Conectando…|Connecting…|Connexion…|Connessione…|Verbinden…|接続中…|연결 중…|Conectando…|連線中…',
'Reintentar|Retry|Réessayer|Riprova|Erneut versuchen|再試行|다시 시도|Tentar novamente|重試',
'Sin conexión a la cuenta. Estás en modo local.|Account unavailable. Using local data.|Compte inaccessible. Mode local.|Account non disponibile. Modalità locale.|Konto nicht erreichbar. Lokaler Modus.|接続できません。ローカルモードです。|계정 연결 실패. 로컬 모드입니다.|Conta indisponível. Modo local.|無法連線至帳戶，已切換到本機模式。',
'Importar partidas locales|Import local matches|Importer les parties locales|Importa partite locali|Lokale Spiele importieren|端末の対戦を取り込む|로컬 경기 가져오기|Importar partidas locais|匯入本機對戰',
'¿Copiar las partidas y sus notas a esta cuenta? Se conservarán los originales.|Copy matches and notes to this account? Originals will be kept.|Copier les parties et notes dans ce compte en conservant les originaux ?|Copiare partite e note in questo account mantenendo gli originali?|Spiele und Notizen in dieses Konto kopieren? Originale bleiben erhalten.|対戦とメモをこのアカウントにコピーしますか？元のデータは残ります。|경기와 메모를 이 계정에 복사할까요? 원본은 유지됩니다.|Copiar partidas e notas para esta conta? Os originais serão mantidos.|要將對戰和筆記複製到此帳戶嗎？原始資料會保留。',
'Partidas pendientes. Se conservan aquí. Revisa la conexión y el espacio disponible.|Matches pending. Local copies kept. Check connection and storage.|Parties en attente, conservées ici. Vérifiez la connexion et l’espace libre.|Partite in attesa, salvate qui. Controlla rete e spazio.|Spiele lokal gespeichert. Verbindung und Speicher prüfen.|対戦は端末に保存済みです。接続と空き容量を確認してください。|경기는 기기에 저장되었습니다. 연결과 여유 공간을 확인하세요.|Partidas pendentes salvas aqui. Confira a conexão e o espaço.|對戰已保留在本機，請檢查網路和儲存空間。',
'Unir lo guardado aquí|Merge local data|Fusionner les données locales|Unisci dati locali|Lokale Daten zusammenführen|端末のデータを統合|로컬 데이터 병합|Mesclar dados locais|合併本機資料',
'Cómo se guardan tus equipos|How teams are saved|Sauvegarde des équipes|Salvataggio squadre|So werden Teams gespeichert|チームの保存方法|팀 저장 방식|Como os times são salvos|隊伍儲存方式',
'Hay cambios sin enviar. Quedarán en este dispositivo hasta que vuelvas a entrar con la misma cuenta. ¿Cerrar sesión?|Unsynced changes will stay here until you sign back in. Sign out?|Les changements resteront ici jusqu’à la prochaine connexion au même compte. Se déconnecter ?|Le modifiche restano qui fino al prossimo accesso allo stesso account. Uscire?|Änderungen bleiben bis zur nächsten Anmeldung mit diesem Konto hier. Abmelden?|未同期の変更は同じアカウントで戻るまで端末に残ります。ログアウトしますか？|미동기화 변경 사항은 재로그인까지 기기에 남습니다. 로그아웃할까요?|As alterações ficam aqui até entrar na mesma conta. Sair?|未同步的變更會保留到下次登入同一帳戶。要登出嗎？',
'No se pudo completar. Se conservan los datos de este dispositivo.|Could not finish. Local data kept.|Échec. Données locales conservées.|Operazione non riuscita. Dati locali conservati.|Fehler. Lokale Daten bleiben erhalten.|完了できません。端末のデータは保持されます。|완료하지 못했습니다. 기기 데이터는 유지됩니다.|Falha. Dados locais mantidos.|無法完成，已保留本機資料。'
].map(x=>x.split('|'))
const mapa=new Map(filas.map(f=>[f[0],f]))
export function traducir(t){
 const i=idiomas.indexOf(document.documentElement.lang)
 return mapa.get(t)?.[i]||t
}
export function traducible(panel){
 const claves=new WeakMap()
 const pintar=(n,t)=>{claves.set(n,t);n.textContent=traducir(t)}
 new MutationObserver(()=>{for(const n of panel.children)if(claves.has(n))pintar(n,claves.get(n))})
 .observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 return pintar
}
