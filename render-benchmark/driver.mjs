import {create,update} from "./generated/js/Scene.mjs";
import renderer from "./renderer.cjs";
const [count=2000,frames=120,fps=60,seed=42]=process.argv.slice(2).map(Number);
if (![count,frames,fps,seed].every(Number.isSafeInteger)||count<1||count>100000||frames<1||frames>100000||fps<0||fps>240||seed<0||seed>1023) throw Error("invalid inputs");
const points=create(count), packed=new Int32Array(count*2), frameMs=[];
let first=0,last=0,input=false;
renderer.open(fps);
try {
  for(let f=0;f<frames&&!renderer.shouldClose();f++){
    const t=performance.now();
    update(points,count,f,seed);
    packed.set(points); // Batch bridge: one native buffer, no per-particle FFI.
    const result=renderer.frame(packed);
    frameMs.push(performance.now()-t);
    last=result&0x7fffffff;
    if(f===0){first=last;console.log("FIRST "+first);}
    if(result>>>31&&!input){input=true;console.log("INPUT_RENDERED");}
  }
} finally {renderer.close();}
console.log("RESULT "+JSON.stringify({frames:frameMs.length,first,last,input,frameMs}));
if(frameMs.length!==frames)process.exitCode=1;
