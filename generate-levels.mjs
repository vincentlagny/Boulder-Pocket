// Offline authoring tool. Generates reproducible original mines and proves a winning route.
import {writeFileSync} from "node:fs";
import {FIRST_LEVEL,RELICS} from "./levels.mjs";
import {newGame,move,gravity,blast,tickTime} from "./engine.mjs";
const names=["La grotte oubliée","Le puits du vieux chêne","La galerie des brumes","Les veines de cuivre","La mine des trois pics","Le val de quartz","La faille aux fossiles","Les vieux filons","Le passage du tonnerre","Les arches de sel","Le sanctuaire de jade","Le labyrinthe des braises","La couronne enfouie","Les abysses verts","La crypte gravée","La forge du volcan","L'observatoire d'obsidienne","Les profondeurs d'argent","Le dernier filon","Le cœur de la montagne"];
const dir=[[1,0,"R"],[0,1,"D"],[-1,0,"L"],[0,-1,"U"]];
const axes=Object.fromEntries(dir.map(([x,y,d])=>[d,[x,y]]));
function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};}
function create(n,seed){
 const rand=rng(seed),w=n<5?15:n<9?17:n<13?21:n<17?25:29,h=n<5?13:n<9?15:n<13?17:n<17?19:21;
 const gates=n<9?0:n<14?1:n<20?2:3;
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?"#":"."));
 const barrier=[];
 for(let i=1;i<=gates;i++){let x=Math.floor(i*(w-1)/(gates+1)),y=2+rand(h-4);barrier.push(x);for(let j=1;j<h-1;j++)grid[j][x]="#";grid[y][x]="B";}
 const available=(x,y)=>grid[y]?.[x]==="."&&!(x===1&&y===1)&&!(x===w-2&&y===h-2)&&!barrier.some(b=>Math.abs(x-b)<=1);
 // hand-shaped horizontal/vertical wall fragments, reinforced pillars, and alternating corridors.
 for(let i=0;i<Math.floor(n*.8)+7;i++){
  const x=2+rand(w-4),y=2+rand(h-4),vertical=rand(2),len=2+rand(n<10?3:5);
  for(let j=0;j<len;j++){let xx=x+(vertical?0:j),yy=y+(vertical?j:0);if(available(xx,yy))grid[yy][xx]="#";}
 }
 grid[1][1]="P";grid[h-2][w-2]="E";
 function place(v,n,filter=()=>true){
  const pool=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(available(x,y)&&filter(x,y))pool.push([x,y]);
  for(let i=0;i<n;i++){if(!pool.length)return false;const [x,y]=pool.splice(rand(pool.length),1)[0];grid[y][x]=v;}return true;
 }
 // One charge in each section before its gate; no charge is required in the last section.
 for(let i=0;i<gates;i++){const left=barrier[i-1]??0,right=barrier[i];if(!place("D",1,(x)=>x>left&&x<right))return;}
 const gems=Math.min(7+Math.floor(n/2),17);
 if(!place("*",gems))return;
 if(n>=5&&!place("+",Math.min(1+Math.floor(n/5),4)))return;
 const relic=RELICS.find(r=>r.level===n);if(relic&&!place("C",1))return;
 if(n>=8&&!place("G",Math.min(2+Math.floor((n-8)/3),6)))return;
 if(!place("o",Math.min(6+n,24)))return;
 const boxes=n<3?0:n<9?1:n<15?2:3;
 for(let i=0;i<boxes;i++){
  const lo=barrier[i-1]??0,hi=barrier[i]??w-1;
  if(!place("K",1,(x,y)=>x>lo+1&&x<hi-1&&y>1&&y<h-2))return;
  const y=grid.findIndex((r,j)=>r.some((v,x)=>v==="K"&&x>lo&&x<hi)),x=grid[y].indexOf("K",lo+1);
  if(!place("T",1,(a,b)=>a>lo&&a<hi&&Math.abs(a-x)+Math.abs(b-y)>=3&&Math.abs(a-x)+Math.abs(b-y)<=6&&(n<5||a!==x&&b!==y)))return;
 }
 const level={name:names[n-1],map:grid.map(r=>r.join(""))};
 if([6,10,14,18,20].includes(n))level.time=[0,0,0,0,0,0,110,0,0,0,155,0,0,0,195,0,0,0,230,0,260][n];
 if(relic)level.relic=relic.id;
 return level;
}
// Breadth-first routes on the current grid: avoid gas and all loose rocks; include every gem,
// optional nugget/relic, then use an adjacent charge on mandatory gates. No teleportation.
function solve(level){
 const s=newGame(level),actions=[];
 // Search possible pushes using the space reachable behind each crate.
 function pushes(){
  const q=[],seen=new Set();
  s.grid.forEach((row,y)=>row.forEach((v,x)=>{if(v==="K")q.push({x,y,ox:x,oy:y,px:s.player.x,py:s.player.y,path:""});}));
  for(let i=0;i<q.length&&i<900;i++){
   const {x,y,ox,oy,px,py,path}=q[i],id=[x,y,ox,oy,px,py].join();
   if(seen.has(id))continue;seen.add(id);
   if(s.targets.has(x+","+y))return path;
   if(path.length>75)continue;
   const cell=(a,b)=>a===ox&&b===oy?" ":s.grid[b]?.[a];
   const reach=new Map([[px+","+py,""]]),walk=[[px,py]];
   for(const [a,b] of walk)for(const [dx,dy,d] of dir){
    const u=a+dx,v=b+dy,k=u+","+v;
    if(u===x&&v===y||reach.has(k)||!" .*+CD".includes(cell(u,v)))continue;
    reach.set(k,reach.get(a+","+b)+d);walk.push([u,v]);
   }
   for(const [dx,dy,d] of dir){
    const p=reach.get((x-dx)+","+(y-dy));
    if(p!==undefined&&" .".includes(cell(x+dx,y+dy)))q.push({x:x+dx,y:y+dy,ox,oy,px:x,py:y,path:path+p+d});
   }
  }
 }
 function paths(){
  const q=[{x:s.player.x,y:s.player.y,path:""}],seen=new Set(),out=[];
  for(let i=0;i<q.length;i++){const p=q[i],k=p.x+","+p.y;if(seen.has(k))continue;seen.add(k);out.push(p);
   for(const [dx,dy,d] of dir){const x=p.x+dx,y=p.y+dy,v=s.grid[y]?.[x];if(v&&!"#BoGEKX".includes(v)&&!(v==="D"&&s.charges===3))q.push({x,y,path:p.path+d});}
  }return out;
 }
 function step(d){if(!move(s,...axes[d]))return false;actions.push(d);gravity(s);return s.status!=="lost";}
 for(let i=0;i<300;i++){
  const reachable=paths();
  const target=reachable.find(p=>["*","+","C","D"].includes(s.grid[p.y][p.x]));
  let route=target?.path,op=null;
  if(route===undefined&&s.remaining)route=pushes();
  if(route===undefined){
   if(s.charges>0){for(const p of reachable){const d=dir.find(([dx,dy])=>s.grid[p.y+dy]?.[p.x+dx]==="B");if(d){route=p.path;op="!"+d[2];break;}}}
   if(route===undefined&&s.gems===s.total&&!s.remaining){for(const p of reachable){const d=dir.find(([dx,dy])=>s.grid[p.y+dy]?.[p.x+dx]==="E");if(d){route=p.path+d[2];break;}}}
  }
  if(route===undefined)return null;
  for(const d of route)if(!step(d))return null;
  if(op){if(!blast(s,...axes[op[1]]))return null;actions.push(op);gravity(s);if(s.status==="lost")return null;}
  if(s.status==="won")return actions;
 }
 return null;
}
function replay(level,actions,ticks){
 const s=newGame(level);for(let i=0;i<actions.length;i++){const a=actions[i],ok=a[0]==="!"?blast(s,...axes[a[1]]):move(s,...axes[a]);if(!ok)return null;
  for(let j=0;j<(typeof ticks==="function"?ticks(i):ticks);j++)gravity(s);
  tickTime(s,0.3);if(s.status==="lost")return null;
 }
 return s.status==="won"&&s.gems===s.total&&(!level.relic||s.relic===level.relic)?s:null;
}
const levels=[FIRST_LEVEL[0]],routes=["RDDRRRRURRULLDDLLLLRRRRURRURRRDDLDDLDLLLLLLLDDRRRRRDDRRRRRRD".split("")];
for(let n=2;n<=20;n++){
 let made=false;for(let k=0;k<15000;k++){
  const l=create(n,n*7283+k*1717);if(!l)continue;
  const route=solve(l);if(!route||!replay(l,route,0)||!replay(l,route,1)||!replay(l,route,2)||!replay(l,route,i=>i%3))continue;
  if(route.length<45+n*5)continue;
  if(l.time)l.time=Math.ceil(route.length*(n<12?.65:.54));
  else if([4,7,9,12,15,17,19].includes(n))l.limit=Math.ceil(route.length*(n<8?1.32:1.16));
  levels.push(l);routes.push(route);console.log(n,l.name,l.map[0].length+"x"+l.map.length,route.length,"actions","seed",k);made=true;break;
 }if(!made)throw Error("No robust route for "+n);
}
writeFileSync("levels.mjs","// Cartes originales fixes, générées et validées hors ligne.\nexport const FIRST_LEVEL="+JSON.stringify(FIRST_LEVEL,null,2)+";\nexport const RELICS="+JSON.stringify(RELICS,null,2)+";\nexport const LEVELS=[FIRST_LEVEL[0],..."+JSON.stringify(levels.slice(1),null,2)+"];\n");
writeFileSync("routes.mjs","// Parcours de validation (non chargés en jeu).\nexport const ROUTES="+JSON.stringify(routes)+";\n");
