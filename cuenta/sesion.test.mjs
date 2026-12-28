import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'

test('el proveedor conserva PKCE, recupera sesión y cierra únicamente este dispositivo',async()=>{
 const codigo=await readFile(new URL('./supabase.mjs',import.meta.url),'utf8')
 let opciones,salida,canje,retorno,renovada=false,parada=false
 const auth={
  async signInWithOAuth({options}){retorno=options.redirectTo;return {}},
  async exchangeCodeForSession(code){canje=code;return {}},
  async getSession(){renovada=true;return {data:{session:{}}}},
  async getUser(){assert.ok(renovada);return {data:{user:{id:'uno',email:'ejemplo'}}}},
  async stopAutoRefresh(){parada=true},
  async signOut({scope}){salida=scope;return {}}
 }
 const ctx=vm.createContext({localStorage:{},URL,location:{href:'http://localhost:18328/?cuenta=1&code=abc'},
  history:{replaceState(){}},sdk:{createClient(url,key,o){opciones=o.auth;return {auth}}}})
 vm.runInContext(codigo.replace('export async','async').replace(/await import\([^)]+\)/,'sdk'),ctx)
 const acceso=await ctx.acceso()
 assert.equal(canje,'abc')
 assert.equal(opciones.storage,ctx.localStorage)
 assert.equal(opciones.flowType,'pkce')
 assert.ok(opciones.persistSession&&opciones.autoRefreshToken)
 assert.equal((await acceso.sesion()).id,'uno')
 await acceso.entrar()
 assert.equal(retorno,'http://localhost:18328/?cuenta=1')
 await acceso.salir()
 assert.ok(parada)
 assert.equal(salida,'local')
})
test('cada frase del panel tiene nueve versiones',async()=>{
 const codigo=await readFile(new URL('./textos.mjs',import.meta.url),'utf8')
 const filas=codigo.split('\n').filter(l=>l.startsWith("'"))
 assert.ok(filas.length>12)
 for(const f of filas)assert.equal(f.split('|').length,9,f)
})
