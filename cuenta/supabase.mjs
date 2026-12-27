// Se importa solo si se elige entrar o se está recuperando la sesión de esta pestaña.
export async function acceso() {
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/+esm')
  // Configuración pública de /salud. El editor no tiene que esperar a que despierte Render.
  // El secreto de OAuth solo lo gestiona Supabase.
  const supabase='https://rffkbjbnfpkteacbilpo.supabase.co'
  const publica='sb_publishable_PcLDOZoHf40piFpRFZ6rpg_APqmDTdY'
  const db=createClient(supabase,publica,{auth:{flowType:'pkce',storage:sessionStorage,
    storageKey:'ec-sesion-editor',detectSessionInUrl:false}})
  const comprobar=({error,data})=>{if(error)throw error;return data}
  const url=new URL(location.href)
  if(url.searchParams.has('cuenta')) {
    const code=url.searchParams.get('code')
    history.replaceState(null,'',url.pathname+'#inicio')
    if(!code)throw Error('Acceso cancelado')
    comprobar(await db.auth.exchangeCodeForSession(code))
  }
  return {
    async entrar(){
      comprobar(await db.auth.signInWithOAuth({provider:'google',options:{
        redirectTo:location.origin+'/?cuenta=1',queryParams:{prompt:'select_account'}
      }}))
    },
    async salir(){comprobar(await db.auth.signOut({scope:'local'}))},
    async sesion(){
      const {user}=comprobar(await db.auth.getUser())
      const uid=user.id
      const tabla=()=>db.from('editor_guardado')
      return {id:uid,nombre:user.email,
        async leer(rev) {
          const consulta=()=>tabla().select('rev,datos').eq('usuario',uid)
          // Si no cambió, no se vuelve a descargar la caja.
          const q=rev?consulta().gt('rev',rev):consulta()
          return comprobar(await q.maybeSingle())
        },
        async escribir(rev,datos) {
          const fila={usuario:uid,rev:rev+1,datos}
          const q=rev?tabla().update({rev:fila.rev,datos}).eq('usuario',uid).eq('rev',rev):tabla().insert(fila)
          const res=await q.select('rev').maybeSingle()
          if(!rev&&res.error?.code==='23505')return false
          return !!comprobar(res)
        }}
    }
  }
}
