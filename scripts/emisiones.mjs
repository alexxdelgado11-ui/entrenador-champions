import directorio from '../emisiones.js';
const youtube=[];
let consultados=0;
await Promise.allSettled(directorio.canales.map(async([,id])=>{
 const r=await fetch('https://www.youtube.com/@'+id+'/live',{signal:AbortSignal.timeout(12000)});
 if(!r.ok)return;
 const html=await r.text();
 // Solo cuenta el reproductor principal. Ignorar sugerencias y estrenos programados.
 const inicio=html.indexOf('ytInitialPlayerResponse = ');
 if(inicio<0)return;
 const json=html.slice(inicio+26).split('</script>')[0];
 const player=JSON.parse(json.slice(0,json.lastIndexOf('}')+1));
 const live=player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
 if(!player.videoDetails)return;
 consultados++;
 if(live?.isLiveNow===true&&!live.endTimestamp&&player.playabilityStatus?.status==='OK')youtube.push(id)
}));
console.log(JSON.stringify({fecha:Date.now(),consultados,youtube}));
