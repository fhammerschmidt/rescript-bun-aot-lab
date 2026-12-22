import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

for(const [pagePath,prefix] of [['index.html','./'],['core/index.html','../'],['macro/index.html','../'],['jetstream/index.html','../']]){
 const page = new URL(pagePath, import.meta.url);
 let html = await readFile(page, 'utf8');
 for (const name of ['atlas.css', 'favicon.svg']) {
  const content = await readFile(new URL(name, import.meta.url));
  const version = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const old = 'href="'+prefix+name;
  if (!html.includes(old)) throw new Error('Missing asset link: '+pagePath+' / '+name);
  html=html.replace(/href="[^"]*"/g,link=>link.startsWith(old)?old+'?v='+version+'"':link);
 }
 await writeFile(page, html);
}

// The independent developer-tooling design uses its own versioned CSS and JS.
const toolingPage=new URL("tooling/index.html",import.meta.url);
let toolingHTML=await readFile(toolingPage,"utf8");
for(const name of ["tooling.css","tooling.js"]){
 const content=await readFile(new URL("tooling/"+name,import.meta.url));
 const version=createHash("sha256").update(content).digest("hex").slice(0,12);
 toolingHTML=toolingHTML.replace(new RegExp("(href|src)=\"\\./"+name.replace(".","\\.")+"(?:\\?v=[a-f0-9]+)?\""),(_,attr)=>attr+"=\"./"+name+"?v="+version+"\"");
}
await writeFile(toolingPage,toolingHTML);
