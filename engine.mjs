import { LEVELS, RELICS } from "./levels.mjs";
export {LEVELS, RELICS};
export const POINTS={diamond:100,nugget:250,relic:500,finish:500,time:2};
export const MAX_CHARGES=3;
export const SAVE_KEY="boulder-pocket-save-v1";
export function newCampaign(){return {version:1,next:0,score:0,collection:[]};}
export function normalizeCampaign(value){
  if(!value||value.version!==1||!Number.isInteger(value.next)||value.next<0||value.next>LEVELS.length||!Number.isSafeInteger(value.score)||value.score<0)return null;
  const collection=Array.isArray(value.collection)?[...new Set(value.collection)].filter(id=>RELICS.some(r=>r.id===id)):[];
  return {version:1,next:value.next,score:value.score,collection};
}
export function newGame(level=LEVELS[0]) {
  const grid=level.map.map(r=>Array.from(r));
  let player,total=0;
  grid.forEach((row,y)=>row.forEach((v,x)=>{
    if(v==="P"){player={x,y};grid[y][x]=" ";}
    if(v==="*")total++;
  }));
  const targets=new Set();grid.forEach((row,y)=>row.forEach((v,x)=>{if(v==="T"){targets.add(key(x,y));row[x]=" ";}}));
  return {targets,remaining:targets.size,grid,player,total,gems:0,nuggets:0,charges:0,relic:null,score:0,level,status:"playing",reason:null,falling:new Set(),steps:0,timeLeft:level.time??null};
}
const key=(x,y)=>x+","+y;
function lose(s,reason){s.status="lost";s.reason=reason;}
export const unlocked=s=>s.gems===s.total&&!s.remaining;
export function move(s,dx,dy){
  if(s.status!=="playing"||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const {grid,player}=s,x=player.x+dx,y=player.y+dy,v=grid[y]?.[x];
  if(v===undefined||v==="#"||v==="B"||v==="X"||v==="E"&&!unlocked(s)||v==="D"&&s.charges>=MAX_CHARGES)return false;
  if(v==="K"){
    const bx=x+dx,by=y+dy;
    if(![" ","."].includes(grid[by]?.[bx]))return false;
    const locked=s.targets.has(key(bx,by));
    grid[by][bx]=locked?"X":"K";
    if(locked)s.remaining--;
  }
  if(v==="o"){
    if(dy||s.targets.has(key(x+dx,y))||grid[y][x+dx]!==" "||s.falling.has(key(x,y)))return false;
    grid[y][x+dx]="o";s.falling.delete(key(x,y));
  }
  if(v==="*"){s.gems++;s.score+=POINTS.diamond;}
  if(v==="+"){s.nuggets++;s.score+=POINTS.nugget;}
  if(v==="C"){s.relic=s.level.relic;s.score+=POINTS.relic;}
  if(v==="D")s.charges++;
  grid[y][x]=" ";player.x=x;player.y=y;s.steps++;
  if(s.level.limit&&s.steps>=s.level.limit&&v!=="E")lose(s,"steps");
  if(v==="G"){lose(s,"gas");}
  if(v==="E"){s.status="won";s.score+=POINTS.finish+(s.timeLeft===null?0:Math.ceil(s.timeLeft)*POINTS.time);}
  return true;
}
export function blast(s,dx,dy){
  if(s.status!=="playing"||s.charges<=0||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const x=s.player.x+dx,y=s.player.y+dy,v=s.grid[y]?.[x];
  if(v!=="o"&&v!=="B")return false;
  s.grid[y][x]=" ";s.falling.delete(key(x,y));s.charges--;return true;
}
export function tickTime(s,seconds){
  if(s.status!=="playing"||s.timeLeft===null||seconds<=0)return;
  s.timeLeft=Math.max(0,s.timeLeft-seconds);
  if(s.timeLeft===0)lose(s,"time");
}
export function finishCampaign(campaign,s){
  if(s.status!=="won"||campaign.next>=LEVELS.length||s.level!==LEVELS[campaign.next])return campaign;
  const collection=[...campaign.collection];if(s.relic&&!collection.includes(s.relic))collection.push(s.relic);
  return {...campaign,next:campaign.next+1,score:campaign.score+s.score,collection};
}
export function gravity(s){
  if(s.status!=="playing")return;
  const {grid,player}=s,next=new Set();
  const free=(x,y)=>!s.targets.has(key(x,y))&&grid[y]?.[x]===" "&&(player.x!==x||player.y!==y);
  const isPlayer=(x,y)=>player.x===x&&player.y===y;
  for(let y=grid.length-2;y>=1;y--)for(let x=1;x<grid[y].length-1;x++){
    if(grid[y][x]!=="o")continue;
    const wasFalling=s.falling.has(key(x,y));
    let nx=x,ny=y;
    if(free(x,y+1)){ny++;}
    else if(isPlayer(x,y+1)&&wasFalling){lose(s,"rock");return;}
    else if(grid[y+1][x]==="o"){
      for(const d of [-1,1])if(free(x+d,y)&&free(x+d,y+1)){nx+=d;ny++;break;}
    }
    if(nx!==x||ny!==y){grid[y][x]=" ";grid[ny][nx]="o";next.add(key(nx,ny));}
  }
  s.falling=next;
}
