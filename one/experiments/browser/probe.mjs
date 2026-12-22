import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const root=path.resolve(import.meta.dirname,'../../dist/assets')
const server=http.createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname))
 if(!file.startsWith(root+'/')) return res.writeHead(403).end()
 try {const bytes=await fs.readFile(file); const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json'}[path.extname(file)]??'application/octet-stream';res.writeHead(200,{'content-type':type}).end(bytes)}catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await puppeteer.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true})
try {
 const page=await browser.newPage()
 const errs=[]
 page.on('pageerror', e=>errs.push(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle0'})
 await page.waitForFunction(()=>document.querySelector('button')?.textContent==='Spring 0')
 await page.click('button')
 await page.waitForFunction(()=>document.querySelector('button')?.textContent==='Spring 1',{timeout:10000})
 await page.waitForFunction(()=>Math.abs(Number([...document.querySelectorAll('div')].find(x=>x.textContent.startsWith('Drag me: ')&&x.children.length===0)?.textContent.split(': ')[1])-100)<0.2,{timeout:10000})
 const sprung=await page.evaluate(()=>[...document.querySelectorAll('div')].find(x=>x.textContent.startsWith('Drag me: ')&&x.children.length===0)?.textContent)
 const reset=await page.$$('button');await reset[1].click()
 await page.waitForFunction(()=>[...document.querySelectorAll('div')].some(x=>x.textContent==='Drag me: 0'))
 const box=await page.evaluate(()=>{const e=[...document.querySelectorAll('div')].find(x=>x.textContent==='Drag me: 0');const r=e.getBoundingClientRect();return{x:r.x+10,y:r.y+10}})
 await page.mouse.move(box.x,box.y);await page.mouse.down();await page.mouse.move(box.x+50,box.y,{steps:10});await page.mouse.up()
 await page.waitForFunction(()=>[...document.querySelectorAll('div')].some(x=>x.children.length===0&&x.textContent.startsWith('Drag me: ')&&Number(x.textContent.split(': ')[1])>20),{timeout:10000})
 const dragged=await page.evaluate(()=>[...document.querySelectorAll('div')].find(x=>x.textContent.startsWith('Drag me: ')&&x.children.length===0)?.textContent)
 assert.deepEqual(errs,[])
 console.log(JSON.stringify({version:await browser.version(),sprung,dragged,errors:errs}))
}finally{await browser.close(); server.close()}
