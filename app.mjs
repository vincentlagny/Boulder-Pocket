import {LEVELS,newGame,move,gravity} from "./engine.mjs";
const $=id=>document.getElementById(id);
const cave=$("cave"),ctx=cave.getContext("2d"),T=24;
let state=null,mode="home",clock=0,held=null,repeat=null,swipe=null,face=1;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const keys={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",z:"up",s:"down",a:"left",q:"left",d:"right"};
function poly(c,points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function diamond(c,x,y,s=24){
  c.save();c.translate(x,y);c.scale(s/24,s/24);
  poly(c,[[12,1],[22,9],[12,23],[2,9]],"#3eb5a5");
  poly(c,[[12,1],[22,9],[12,10]],"#d8fff1");poly(c,[[2,9],[12,1],[12,10]],"#77ead0");
  poly(c,[[2,9],[12,10],[12,23]],"#458e86");poly(c,[[12,10],[22,9],[12,23]],"#85f7d8");
  rect(c,10,5,3,3,"#fff");c.restore();
}
function rock(c,x,y,s=24){
 c.save();c.translate(x,y);c.scale(s/24,s/24);
 poly(c,[[3,5],[10,2],[19,4],[23,11],[20,20],[10,23],[2,18],[1,11]],"#586b65");
 poly(c,[[3,5],[10,2],[19,4],[15,9],[7,10]],"#9faea3");
 poly(c,[[15,9],[19,4],[23,11],[20,20],[13,17]],"#3e504d");
 poly(c,[[3,5],[7,10],[13,17],[10,23],[2,18],[1,11]],"#697c70");
 rect(c,7,5,4,2,"#c0c6b3");c.restore();
}
function miner(c,x,y,s=24,looking=1){
 c.save();c.translate(x,y);c.scale(s/24,s/24);if(looking<0){c.translate(24,0);c.scale(-1,1);}
 rect(c,6,16,5,6,"#27332f");rect(c,13,16,5,6,"#27332f");rect(c,4,21,7,2,"#b8aa89");rect(c,13,21,7,2,"#b8aa89");
 rect(c,6,10,12,8,"#3e8069");rect(c,8,11,3,7,"#76b68e");rect(c,7,4,11,7,"#edb681");rect(c,15,7,2,2,"#172622");
 rect(c,5,2,14,4,"#eab15b");rect(c,3,5,18,3,"#ffcf74");rect(c,16,3,3,3,"#fff6ca");
 rect(c,17,12,3,4,"#edb681");rect(c,19,10,2,10,"#b69164");rect(c,16,9,7,2,"#bac8bd");c.restore();
}
function tile(c,v,x,y,i,j,open=false){
 rect(c,x,y,T,T,"#12231d");const noise=(i*17+j*31)%13;
 if(v==="#"){
   rect(c,x+1,y+1,22,22,"#394a3d");rect(c,x+2,y+2,20,3,"#637363");
   rect(c,x+2,y+19,20,3,"#25382f");rect(c,x+1,y+9,22,2,"#26392e");rect(c,x+noise+3,y+11,2,8,"#26392e");
 }else if(v==="."){
   rect(c,x,y,T,T,"#634832");rect(c,x+1,y+1,22,22,"#79573c");
   for(let k=0;k<6;k++){let a=(noise*7+k*11)%20,b=(noise*3+k*7)%20;rect(c,x+a+1,y+b+1,2+(k%2),2,k%2?"#97734b":"#503927");}
 }else if(v==="o")rock(c,x,y);
 else if(v==="*")diamond(c,x+2,y+2,20);
 else if(v==="E"){rect(c,x+3,y+2,18,22,open?"#5cbea1":"#667266");rect(c,x+6,y+5,12,19,open?"#224e41":"#25362d");rect(c,x+16,y+14,2,2,open?"#d1fff0":"#a8a78d");if(open)rect(c,x+7,y+6,10,2,"#8af5d2");}
 else{rect(c,x+noise,y+18,2,1,"#243b2c");}
}
function draw(){
 if(!state)return;
 const {grid,player}=state;
 for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++)tile(ctx,grid[y][x],x*T,y*T,x,y,state.gems===state.total);
 miner(ctx,player.x*T,player.y*T,T,face);
 $("score").textContent=state.gems+" / "+state.total;
 const open=state.gems===state.total;$("exit-state").textContent=open?"Sortie ouverte !":"Sortie fermée";$("exit-state").classList.toggle("open",open);
 if(state.status!=="playing"){
  clearInput();const won=state.status==="won";
  $("result-icon").textContent=won?"◆":"✹";$("result-title").textContent=won?"Grotte explorée !":"Éboulement !";
  $("result-text").textContent=won?"Tous les diamants sont sauvés.":"Un rocher t’a écrasé. Réessaie !";$("result").hidden=false;
 }
}
function start(){clearInput();state=newGame();face=1;mode="game";cave.width=state.grid[0].length*T;cave.height=state.grid.length*T;$("home").hidden=true;$("game").hidden=false;$("result").hidden=true;clock=performance.now();draw();}
function home(){clearInput();mode="home";$("game").hidden=true;$("home").hidden=false;}
function act(dir){if(mode!=="game"||state.status!=="playing")return;const [dx,dy]=dirs[dir];if(dx)face=dx;move(state,dx,dy);draw();}
function clearInput(){clearInterval(repeat);repeat=null;held=null;document.querySelectorAll(".dir.active").forEach(b=>b.classList.remove("active"));}
function hold(dir){clearInput();held=dir;act(dir);if(state?.status!=="playing")return;document.querySelector('[data-dir="'+dir+'"]').classList.add("active");repeat=setInterval(()=>act(dir),145);}
$("play").onclick=start;$("restart").onclick=start;$("again").onclick=start;$("back").onclick=home;$("menu").onclick=home;
document.querySelectorAll(".dir").forEach(b=>{
 b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(b.dataset.dir);});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(type,clearInput);
 b.addEventListener("click",e=>{if(e.detail===0)act(b.dataset.dir);});
});
window.addEventListener("keydown",e=>{const d=keys[e.key];if(d&&mode==="game"){e.preventDefault();if(!e.repeat)hold(d);}else if(e.key==="Escape"&&mode==="game")home();});
window.addEventListener("keyup",e=>{if(keys[e.key]===held)clearInput();});
window.addEventListener("blur",clearInput);document.addEventListener("visibilitychange",()=>{clearInput();clock=performance.now();});
cave.addEventListener("pointerdown",e=>{cave.setPointerCapture(e.pointerId);swipe={x:e.clientX,y:e.clientY};});
cave.addEventListener("pointermove",e=>{if(!swipe)return;const x=e.clientX-swipe.x,y=e.clientY-swipe.y;if(Math.max(Math.abs(x),Math.abs(y))<20)return;const dir=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");act(dir);swipe={x:e.clientX,y:e.clientY};});
for(const type of ["pointerup","pointercancel","lostpointercapture"])cave.addEventListener(type,()=>{swipe=null;});
function frame(now){if(mode==="game"&&state.status==="playing"&&!document.hidden&&now-clock>=200){clock=now;gravity(state);draw();}requestAnimationFrame(frame);}requestAnimationFrame(frame);
const hero=$("hero").getContext("2d");rect(hero,0,0,360,270,"#14231c");
for(let j=0;j<11;j++)for(let i=0;i<15;i++){let d=Math.abs(i-7)+Math.abs(j-5);let v=d>9?"#":d>6?".":" ";tile(hero,v,i*T,j*T,i,j);}
diamond(hero,124,28,58);diamond(hero,230,102,40);rock(hero,57,150,56);rock(hero,254,182,43);miner(hero,132,100,100,1);
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
