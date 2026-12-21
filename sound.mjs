// Short synthesized effects. No samples or network requests.
const key="boulder-pocket-sound";
let enabled=true, audio,master;
try{enabled=localStorage.getItem(key)!=="off";}catch{}
function unlock(){
 if(!enabled)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   master=audio.createGain();master.gain.value=.45;master.connect(audio.destination);
  }
  if(audio.state==="suspended"||audio.state==="interrupted")audio.resume().catch(()=>{});
 }catch{}
}
function sweep(start,end,length,volume,type="sine",delay=0){
 const t=audio.currentTime+delay,src=audio.createOscillator(),gain=audio.createGain();
 src.type=type;src.frequency.setValueAtTime(start,t);src.frequency.exponentialRampToValueAtTime(end,t+length);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.005);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 src.connect(gain);gain.connect(master);src.start(t);src.stop(t+length+.01);
}
export function sound(event){
 if(!enabled||!master)return;
 try{
 switch(event){
 case "dig":sweep(170+Math.random()*40,58,.065,.09,"triangle");break;
 case "push":sweep(155,65,.14,.22,"triangle");break;
 case "lock":sweep(310,180,.09,.25,"triangle");sweep(880,920,.25,.16,"sine",.07);break;
 case "gem":sweep(980,1350,.17,.15);sweep(1660,1720,.21,.08,"sine",.045);break;
 case "loot":sweep(570,1020,.18,.2);sweep(1400,1500,.28,.13,"sine",.10);break;
 case "blast":for(let i=0;i<6;i++)sweep(170+Math.random()*290,36,.32,.11,"sawtooth",i*.018);break;
 case "lost":sweep(360,63,.58,.3,"triangle");break;
 case "win": [523,659,784,1047].forEach((f,i)=>sweep(f,f,.38,.20,"sine",i*.095));break;
 }
 }catch{}
}
export function setupSound(){
 const buttons=document.querySelectorAll(".sound");
 function refresh(){
  for(const b of buttons){
   b.textContent=enabled?"🔊":"🔇";b.setAttribute("aria-label",enabled?"Couper le son":"Activer le son");
   b.setAttribute("aria-pressed",String(enabled));
  }
 }
 for(const b of buttons)b.onclick=()=>{
  enabled=!enabled;unlock();if(master)master.gain.value=enabled?.45:0;
  try{localStorage.setItem(key,enabled?"on":"off");}catch{}
  refresh();sound("gem");b.blur();
 };
 for(const type of ["pointerdown","touchend","keydown","click"])window.addEventListener(type,unlock,{capture:true,passive:true});
 refresh();
}
