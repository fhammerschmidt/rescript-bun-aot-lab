import {writeNativeAotGraph} from '../node_modules/one/dist-lib/packages/one-native-engine/src/aot.js'
import {extractNativeBackground} from '../node_modules/one/dist-lib/packages/one-bundler/src/nativeBackground.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
for(const c of [
 {id:'typed.ts',loader:'ts',contents:'export function square(x: number): number { return x * x } console.log(square(Number(process.argv[2])))'},
 {id:'untyped.js',loader:'js',contents:'export function square(x) { return x * x } console.log(square(Number(process.argv[2])))'},
]) {
 const directory=path.resolve(import.meta.dir,'../.one/graph-'+c.loader)
 await fs.mkdir(directory,{recursive:true})
 const entry=await writeNativeAotGraph({entry:c.id,modules:[{...c,dependencies:{}}],define:{}},directory)
 const manifest=JSON.parse(await fs.readFile(directory+'/aot-sources.json','utf8'))
 const packed=await fs.readFile(directory+'/node_modules/one-native-aot/'+manifest.modules[0].file,'utf8')
 assert.equal(manifest.modules[0].loader,c.loader)
 assert.equal(packed.includes('x: number'),c.loader==='ts')
 console.log(c.loader,entry,manifest.modules[0].loader,packed.split('\n')[0])
}
for(const c of [
 {id:'worker.ts',loader:'ts',contents:'export async function square(x: number) { "use background"; return x*x }',supported:true},
 {id:'worker.js',loader:'js',contents:'async function square(x) { "use background"; return x*x }\nexport { square };',supported:false},
 {id:'worker.js',loader:'js',contents:'export async function square(x) { "use background"; return x*x }',supported:true},
]) {
 const extract=()=>extractNativeBackground({...c,dependencies:{}},c.id,import.meta.dir)
 if(c.supported) { const out=await extract(); assert(out.module.contents.includes('__oneBackgroundCall')) }
 else await assert.rejects(extract,/requires a named exported function declaration/)
}
const actual=await fs.readFile(path.resolve(import.meta.dir,'../src/BackgroundProbe.res.mjs'),'utf8')
assert(!actual.includes('use background'),'compiler behavior changed')
assert.equal(await extractNativeBackground({id:'BackgroundProbe.res.mjs',loader:'js',contents:actual,dependencies:{}},'BackgroundProbe.res.mjs',import.meta.dir),undefined)
const inserted=actual.replace('async function square(x) {','async function square(x) { "use background";')
assert.notEqual(inserted,actual)
await assert.rejects(()=>extractNativeBackground({id:'BackgroundProbe.res.mjs',loader:'js',contents:inserted,dependencies:{}},'BackgroundProbe.res.mjs',import.meta.dir),/requires a named exported function declaration/)
