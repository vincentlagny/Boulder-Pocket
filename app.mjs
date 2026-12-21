import {sound,setupSound} from "./sound.mjs";
import {unlocked,LEVELS,RELICS,POINTS,SAVE_KEY,newCampaign,normalizeCampaign,newGame,move,gravity,blast,tickTime,finishCampaign} from "./engine.mjs";
const $=id=>document.getElementById(id);
const cave=$("cave"),ctx=cave.getContext("2d"),T=24;
let state=null,mode="home",held=null,repeat=null,swipe=null,face=1,index=0,replay=false;
let orientation=[1,0],visual={x:1,y:1,fromX:1,fromY:1,toX:1,toY:1,started:0},camera={x:0,y:0},view={w:15,h:13};
let clock=0,lastFrame=0,ended=false,noticeUntil=0,flash=null,storageOK=true;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const keys={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",z:"up",s:"down",a:"left",q:"left",d:"right"};
function load(){try{return normalizeCampaign(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{return null}}
let campaign=load();
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(campaign));storageOK=true;}catch{storageOK=false;}}
const number=n=>n.toLocaleString("fr-FR");
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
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
function miner(c,x,y,s=24,looking=1,walk=0){
 c.save();c.translate(x,y);c.scale(s/24,s/24);if(looking<0){c.translate(24,0);c.scale(-1,1);}
 const stride=Math.round(Math.sin(walk)*2);const lift=Math.abs(stride);
 rect(c,6+stride,16,5,6-lift,"#27332f");rect(c,13-stride,16,5,6,"#27332f");rect(c,4+stride,21-lift,7,2,"#b8aa89");rect(c,13-stride,21,7,2,"#b8aa89");
 rect(c,6,10,12,8,"#3e8069");rect(c,8,11,3,7,"#76b68e");rect(c,7,4,11,7,"#edb681");rect(c,15,7,2,2,"#172622");
 rect(c,5,2,14,4,"#eab15b");rect(c,3,5,18,3,"#ffcf74");rect(c,16,3,3,3,"#fff6ca");
 rect(c,17,12-stride,3,4,"#edb681");rect(c,19,10-stride,2,10,"#b69164");rect(c,16,9-stride,7,2,"#bac8bd");c.restore();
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
 else if(v==="+"){rock(c,x+3,y+3,18);poly(c,[[x+7,y+6],[x+17,y+5],[x+20,y+13],[x+13,y+19],[x+5,y+14]],"#ddaa45");poly(c,[[x+7,y+6],[x+17,y+5],[x+12,y+11]],"#ffe393");rect(c,x+7,y+9,3,2,"#fff4bf");}
 else if(v==="G"){rect(c,x+1,y+1,22,22,"#3d4d25");for(let k=0;k<6;k++){const a=(k*7+noise)%16,b=(k*11+noise)%16;rect(c,x+3+a,y+3+b,4,4,k%2?"#abc65d":"#708f45");}rect(c,x+10,y+6,3,8,"#e8e8a4");rect(c,x+10,y+17,3,3,"#e8e8a4");}
 else if(v==="B"){rock(c,x,y,24);poly(c,[[x+13,y+2],[x+8,y+10],[x+13,y+11],[x+9,y+20],[x+17,y+11],[x+13,y+8]],"#ffb766");}
 else if(v==="D"){rect(c,x+5,y+7,4,14,"#d95d45");rect(c,x+10,y+5,4,16,"#ed7652");rect(c,x+15,y+7,4,14,"#bc4837");rect(c,x+4,y+12,16,3,"#f1ba6c");rect(c,x+11,y+2,2,4,"#f8e696");}
 else if(v==="C"){rect(c,x+3,y+8,18,13,"#af8645");rect(c,x+3,y+5,18,7,"#e1ba64");rect(c,x+5,y+14,14,5,"#7f593b");rect(c,x+10,y+11,4,6,"#fff2a1");}
 else if(v==="E"){rect(c,x+3,y+2,18,22,open?"#5cbea1":"#667266");rect(c,x+6,y+5,12,19,open?"#224e41":"#25362d");rect(c,x+16,y+14,2,2,open?"#d1fff0":"#a8a78d");if(open)rect(c,x+7,y+6,10,2,"#8af5d2");}
 else{rect(c,x+noise,y+18,2,1,"#243b2c");}
}
function crate(x,y,locked){
 rect(ctx,x+1,y+1,22,22,"#261d1a");
 rect(ctx,x+2,y+2,20,20,locked?"#58d8bd":"#ffb360");
 rect(ctx,x+5,y+5,14,14,locked?"#13675b":"#935130");
 for(let i=0;i<7;i++){
  rect(ctx,x+5+i*2,y+5+i*2,2,2,locked?"#8af5d2":"#ffb360");
  rect(ctx,x+17-i*2,y+5+i*2,2,2,locked?"#8af5d2":"#ffb360");
 }
}
function updateVisual(now){
 const t=reduceMotion?1:clamp((now-visual.started)/110,0,1);
 visual.x=visual.fromX+(visual.toX-visual.fromX)*t;visual.y=visual.fromY+(visual.toY-visual.fromY)*t;
 return t<1?Math.sin(t*Math.PI)*Math.PI*2:0;
}
function draw(now=performance.now()){
 if(!state)return;
 const {grid,player}=state,walk=updateVisual(now);
 const targetX=clamp(visual.x-(view.w-1)/2,0,grid[0].length-view.w),targetY=clamp(visual.y-(view.h-1)/2,0,grid.length-view.h);
 camera.x=targetX;camera.y=targetY;
 const px=Math.round(camera.x*T),py=Math.round(camera.y*T);
 ctx.clearRect(0,0,cave.width,cave.height);ctx.save();ctx.translate(-px,-py);
 for(let y=Math.floor(camera.y);y<Math.min(grid.length,Math.ceil(camera.y+view.h)+1);y++)for(let x=Math.floor(camera.x);x<Math.min(grid[y].length,Math.ceil(camera.x+view.w)+1);x++){
  const v=grid[y][x],a=x*T,b=y*T;
  tile(ctx,v,a,b,x,y,unlocked(state));
  if(v==="K"||v==="X")crate(a,b,v==="X");
  else if(state.targets.has(x+","+y)){
   rect(ctx,a+1,b+1,22,22,"#68caff");rect(ctx,a+3,b+3,18,18,"#173e70");
   rect(ctx,a+8,b+8,8,8,"#68caff");
  }
 }
 miner(ctx,Math.round(visual.x*T),Math.round(visual.y*T),T,face,walk);
 if(state.charges&&state.status==="playing"){
  const tx=player.x+orientation[0],ty=player.y+orientation[1],v=grid[ty]?.[tx];
  if(v==="B"||v==="o"){ctx.strokeStyle="#ffcf74";ctx.lineWidth=2;ctx.strokeRect(tx*T+2,ty*T+2,T-4,T-4);}
 }
 if(flash&&now-flash.time<300){const alpha=1-(now-flash.time)/300;ctx.globalAlpha=alpha;rect(ctx,flash.x*T+2,flash.y*T+2,20,20,"#ffcf74");rect(ctx,flash.x*T+7,flash.y*T+7,10,10,"#fff6ca");ctx.globalAlpha=1;}
 ctx.restore();
}
function updateHUD(){
 $("gem-count").textContent=state.gems+" / "+state.total;
 $("score").textContent=number((campaign?.score??0)+(ended&&state.status==="won"?0:state.score));
 const open=unlocked(state);
 const obj=$("objective"),limit=state.level.limit;
 obj.hidden=!state.targets.size&&!limit;
 obj.textContent=[state.targets.size?"Caisses "+(state.targets.size-state.remaining)+"/"+state.targets.size:"",limit?(limit-state.steps)+" pas restants":""].filter(Boolean).join("  ·  ");
 obj.classList.toggle("low",!!limit&&limit-state.steps<=15);$("exit-state").textContent=open?"Sortie ouverte !":"Sortie fermée";$("exit-state").classList.toggle("open",open);
 $("timer").hidden=state.timeLeft===null;if(state.timeLeft!==null){const sec=Math.ceil(state.timeLeft);$("timer").textContent=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");$("timer").classList.toggle("urgent",sec<=20);}
 $("charges").textContent=state.charges+" / 3";$("blast").disabled=!state.charges||state.status!=="playing";
}
function info(message,ms=2800){$("mine-message").textContent=message;noticeUntil=performance.now()+ms;}
function sparks(){const el=$("result").querySelector(".sparks");el.replaceChildren();if(reduceMotion)return;for(let i=0;i<20;i++){const dot=document.createElement("i");dot.className="spark";const a=i*Math.PI*2/20,r=60+i%5*21;dot.style.setProperty("--dx",Math.round(Math.cos(a)*r)+"px");dot.style.setProperty("--dy",Math.round(Math.sin(a)*r)+"px");dot.style.setProperty("--delay",(i%4)*40+"ms");el.append(dot);}}
function end(){
 if(ended||state.status==="playing")return;
 ended=true;clearInput();const won=state.status==="won";sound(won?"win":"lost");
 $("result").classList.toggle("won",won);
 $("result-icon").textContent=won?"◆":"✹";
 if(won){
  const final=index===LEVELS.length-1&&!replay;
  if(replay){if(state.relic&&!campaign.collection.includes(state.relic)){campaign={...campaign,collection:[...campaign.collection,state.relic],score:campaign.score+POINTS.relic};save();}}
  else{campaign=finishCampaign(campaign,state);save();}
  $("result-title").textContent=final?"Toutes les mines explorées !":replay?"Mine explorée !":"Mine terminée !";
  const item=RELICS.find(r=>r.id===state.relic);
  $("result-text").textContent=item?item.icon+" "+item.name+" trouvé !":final?"Bravo, tu as terminé Boulder Pocket !":"Tous les diamants sont sauvés.";
  $("reward-points").textContent=replay?"Collection mise à jour":"+"+number(state.score)+" points";
  $("again").textContent=final?"Accueil":replay?"Collection":"Mine suivante ▶";
  sparks();
 }else{
  const reason={steps:["Plus de pas !","Essaie de limiter les allers-retours."],gas:["Poche de gaz !","La prochaine fois, contourne les cases vertes."],time:["Temps écoulé !","Réessaie en prenant un chemin plus direct."],rock:["Éboulement !","Un rocher t’a écrasé. Réessaie !"]}[state.reason]??["Défaite","Réessaie !"];
  $("result-title").textContent=reason[0];$("result-text").textContent=reason[1];$("reward-points").textContent="";$("again").textContent="Rejouer";$("result").querySelector(".sparks").replaceChildren();
 }
 $("result").hidden=false;updateHUD();
}
function show(screen){mode=screen;for(const id of ["home","game","album"])$(id).hidden=id!==screen;}
function start(n){
 if(!campaign){campaign=newCampaign();save();}
 index=clamp(n,0,LEVELS.length-1);replay=index<campaign.next;clearInput();state=newGame(LEVELS[index]);ended=false;face=1;orientation=[1,0];flash=null;
 visual={x:state.player.x,y:state.player.y,fromX:state.player.x,fromY:state.player.y,toX:state.player.x,toY:state.player.y,started:0};
 view={w:Math.min(15,state.grid[0].length),h:Math.min(13,state.grid.length)};camera={x:0,y:0};
 cave.width=view.w*T;cave.height=view.h*T;cave.parentElement.style.setProperty("--ratio",view.w/view.h);cave.setAttribute("aria-label","Grotte du niveau "+(index+1));
 $("mine-name").textContent=(index+1)+" / "+LEVELS.length+" · "+state.level.name+(replay?" (revisite)":"");
 $("result").hidden=true;$("result").classList.remove("won");$("result").querySelector(".sparks").replaceChildren();$("blast").hidden=!state.level.map.some(row=>row.includes("D"));
 $("hint").textContent=$("blast").hidden?"Flèches, clavier ou glissement dans la grotte":"Oriente-toi vers une roche fissurée, puis touche 🧨 (Espace).";
 $("mine-message").textContent="";noticeUntil=0;
 const introductions={4:"Les pépites dorées et coffres sont optionnels.",5:"Mine chronométrée : surveille le temps.",7:"Évite les poches de gaz vertes !",8:"Ramasse 🧨 puis détruis les roches fissurées."};
 if(introductions[index])info(introductions[index],5000);
 if(state.targets.size)$("hint").textContent="Pousse chaque caisse orange sur une dalle bleue." + ($("blast").hidden?"":" 🧨 pour les roches fissurées.");
 show("game");clock=lastFrame=performance.now();updateHUD();draw(clock);
}
function home(){clearInput();show("home");$("continue").hidden=!campaign||campaign.next===LEVELS.length;$("progress").hidden=!campaign;
 $("progress").textContent=campaign?campaign.next===LEVELS.length?"20 / 20 mines terminées · "+number(campaign.score)+" pts":"Mine "+(campaign.next+1)+" / 20 · "+number(campaign.score)+" pts":"";
 $("play").textContent=campaign?"Nouvelle partie":"Jouer ▶";$("collection-count").textContent=(campaign?.collection.length??0)+" / "+RELICS.length;$("storage-warning").hidden=storageOK;
}
function album(){clearInput();show("album");const items=campaign?.collection??[];$("album-count").textContent=items.length+" / "+RELICS.length+" objets";
 const list=$("relic-list");list.replaceChildren();
 for(const r of RELICS){const found=items.includes(r.id),unlocked=!!campaign&&r.level-1<=campaign.next;
  const card=document.createElement("article");card.className="relic-card"+(!unlocked?" locked":"");
  const icon=document.createElement("span");icon.className="relic-icon";icon.textContent=found?r.icon:"◇";card.append(icon);
  const info=document.createElement("div");info.className="relic-info";const title=document.createElement("strong");title.textContent=r.name;const desc=document.createElement("small");desc.textContent="Mine "+r.level+" · "+LEVELS[r.level-1].name;info.append(title,desc);card.append(info);
  if(found){const mark=document.createElement("span");mark.className="collect-label";mark.textContent="Trouvé ✓";card.append(mark);}
  else if(unlocked){const btn=document.createElement("button");btn.textContent="Explorer";btn.onclick=()=>start(r.level-1);card.append(btn);}
  else{const mark=document.createElement("span");mark.className="collect-label";mark.textContent="À découvrir";card.append(mark);}
  list.append(card);
 }
}
function act(dir,auto=false){
 if(mode!=="game"||state.status!=="playing")return;
 const [dx,dy]=dirs[dir];orientation=[dx,dy];if(dx)face=dx;const old={gems:state.gems,nuggets:state.nuggets,relic:state.relic,charges:state.charges};
 const now=performance.now();updateVisual(now);
 const cell=state.grid[state.player.y+dy]?.[state.player.x+dx],before=state.remaining,wasOpen=unlocked(state);
 if(auto&&cell==="K"){clearInput();return;}
 if(move(state,dx,dy)){
  if(state.status==="playing")sound(before>state.remaining?"lock":cell==="K"||cell==="o"?"push":cell==="*"?"gem":"+CD".includes(cell)?"loot":cell==="."?"dig":"");
  visual={x:visual.x,y:visual.y,fromX:visual.x,fromY:visual.y,toX:state.player.x,toY:state.player.y,started:now};
  if(unlocked(state)&&!wasOpen)info("Sortie ouverte !");
  else if(before>state.remaining)info("Caisse verrouillée !");
  else if(state.nuggets>old.nuggets)info("+250 pts · Pépite");
  else if(state.relic!==old.relic)info("Objet rare trouvé ! +500 pts");
  else if(state.charges>old.charges)info("Dynamite ramassée");
 }
 updateHUD();end();draw(now);
}
function explode(){
 if(mode!=="game"||state.status!=="playing")return;
 const [dx,dy]=orientation;
 if(blast(state,dx,dy)){sound("blast");flash={x:state.player.x+dx,y:state.player.y+dy,time:performance.now()};info("Passage dégagé !");updateHUD();}
 else if(state.charges)info("Oriente le mineur vers un rocher ou une roche fissurée.");
}
function clearInput(){clearInterval(repeat);repeat=null;held=null;document.querySelectorAll(".dir.active").forEach(b=>b.classList.remove("active"));}
function hold(dir){clearInput();held=dir;act(dir);if(state?.status!=="playing")return;document.querySelector('[data-dir="'+dir+'"]').classList.add("active");repeat=setInterval(()=>act(dir,true),145);}
$("play").onclick=()=>{if(campaign&&!confirm("Commencer une nouvelle partie ? Le score, les mines atteintes et la collection actuels seront réinitialisés."))return;campaign=newCampaign();save();start(0);};
$("continue").onclick=()=>start(campaign.next);$("collection").onclick=album;$("album-back").onclick=home;
$("restart").onclick=()=>start(index);$("back").onclick=home;$("menu").onclick=home;$("blast").onclick=explode;
$("again").onclick=()=>{if(state.status==="lost")start(index);else if(replay)album();else if(campaign.next>=LEVELS.length)home();else start(campaign.next);};
document.querySelectorAll(".dir").forEach(b=>{
 b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(b.dataset.dir);});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(type,clearInput);
 b.addEventListener("click",e=>{if(e.detail===0)act(b.dataset.dir);});
});
window.addEventListener("keydown",e=>{const d=keys[e.key];if(d&&mode==="game"){e.preventDefault();if(!e.repeat)hold(d);}else if(e.key==="Escape"&&mode==="game")home();else if(e.code==="Space"&&mode==="game"&&!e.repeat){e.preventDefault();explode();}});
window.addEventListener("keyup",e=>{if(keys[e.key]===held)clearInput();});
window.addEventListener("blur",clearInput);document.addEventListener("visibilitychange",()=>{clearInput();clock=lastFrame=performance.now();});
cave.addEventListener("pointerdown",e=>{cave.setPointerCapture(e.pointerId);swipe={x:e.clientX,y:e.clientY};});
cave.addEventListener("pointermove",e=>{if(!swipe)return;const x=e.clientX-swipe.x,y=e.clientY-swipe.y;if(Math.max(Math.abs(x),Math.abs(y))<20)return;const dir=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");act(dir);swipe={x:e.clientX,y:e.clientY};});
for(const type of ["pointerup","pointercancel","lostpointercapture"])cave.addEventListener(type,()=>{swipe=null;});
function frame(now){
 if(mode==="game"&&state.status==="playing"&&!document.hidden){
  tickTime(state,Math.max(0,(now-lastFrame)/1000));
  if(now-clock>=200){clock=now;gravity(state);updateHUD();}
  if(noticeUntil&&now>=noticeUntil){$("mine-message").textContent="";noticeUntil=0;}
  end();draw(now);
 }
 lastFrame=now;requestAnimationFrame(frame);
}
const hero=$("hero").getContext("2d");rect(hero,0,0,360,270,"#14231c");
for(let j=0;j<11;j++)for(let i=0;i<15;i++){let d=Math.abs(i-7)+Math.abs(j-5);let v=d>9?"#":d>6?".":" ";tile(hero,v,i*T,j*T,i,j);}
diamond(hero,124,28,58);diamond(hero,230,102,40);rock(hero,57,150,56);rock(hero,254,182,43);miner(hero,132,100,100,1);
setupSound();home();requestAnimationFrame(frame);
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
