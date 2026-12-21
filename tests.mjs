import assert from "node:assert/strict";
import {LEVELS,RELICS,POINTS,newGame,move,gravity,blast,tickTime,newCampaign,normalizeCampaign,finishCampaign} from "./engine.mjs";
import {ROUTES} from "./routes.mjs";
const axes={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]};
const custom=(map,extra={})=>newGame({map,...extra});
let a=custom(["#####","#Po #","#...#","#####"]);assert.equal(move(a,1,0),true);assert.equal(a.grid[1][3],"o");
a=custom(["#####","# o #","#   #","# P #","#####"]);gravity(a);assert.equal(a.grid[2][2],"o");gravity(a);assert.equal(a.reason,"rock");
a=custom(["#####","#P*E#","#####"]);assert.equal(move(a,1,0),true);assert.equal(a.score,100);assert.equal(move(a,1,0),true);assert.equal(a.score,600);assert.equal(a.status,"won");
a=custom(["#####","#PE*#","#####"]);assert.equal(move(a,1,0),false);
a=custom(["#####","#PGE#","#####"]);move(a,1,0);assert.equal(a.reason,"gas");
a=custom(["#####","#P.E#","#####"],{time:1});tickTime(a,1);assert.equal(a.reason,"time");
a=custom(["#########","#PDDDDBE#","#########"]);for(let i=0;i<3;i++)assert.ok(move(a,1,0));assert.equal(a.charges,3);assert.equal(move(a,1,0),false);
a=custom(["######","#PDBE#","######"]);assert.equal(blast(a,1,0),false);assert.ok(move(a,1,0));assert.equal(move(a,1,0),false);assert.ok(blast(a,1,0));assert.equal(a.charges,0);assert.ok(move(a,1,0));assert.ok(move(a,1,0));assert.equal(a.status,"won");
a=custom(["######","#P+CE#","######"],{relic:"compass"});move(a,1,0);move(a,1,0);assert.equal(a.score,750);assert.equal(a.relic,"compass");
console.log("Mécaniques : gravité, score, sortie, gaz, temps, charges et objets validés.");
assert.equal(LEVELS.length,20);assert.equal(new Set(LEVELS.map(l=>l.name)).size,20);assert.equal(RELICS.length,8);
let campaign=newCampaign();let totalPoints=0;
for(let i=0;i<LEVELS.length;i++){
 const l=LEVELS[i],route=ROUTES[i];
 assert.ok(l.map.every(row=>row.length===l.map[0].length));
 assert.ok(l.map[0].split("").every(v=>v==="#")&&l.map.at(-1).split("").every(v=>v==="#"));
 assert.ok(l.map.every(row=>row[0]==="#"&&row.at(-1)==="#"));
 for(const v of ["P","E"])assert.equal(l.map.join("").split(v).length-1,1);
 let winner;const schedules=i===0?[1,2,i=>i%3]:[0,1,2,i=>i%3];
 for(const t of schedules){
  const s=newGame(l);
  for(let j=0;j<route.length;j++){
    const op=route[j],ok=op[0]==="!"?blast(s,...axes[op[1]]):move(s,...axes[op]);
    assert.ok(ok,"Mine "+(i+1)+" action "+j+" impossible "+op);
    for(let k=0;k<(typeof t==="function"?t(j):t);k++)gravity(s);
    tickTime(s,0.3);assert.notEqual(s.status,"lost","Mine "+(i+1)+" perdue "+j);
    assert.ok(s.charges<=3);
  }
  assert.equal(s.status,"won");assert.equal(s.gems,s.total);
  assert.equal(s.nuggets,l.map.join("").split("+").length-1,"Pépites accessibles mine "+(i+1));
  assert.equal(s.relic,l.relic??null);winner=s;
 }
 if(i>=8){const gates=l.map.join("").split("B").length-1;assert.ok(gates>=1&&gates<=3);assert.equal(route.filter(a=>a.startsWith("!")).length,gates);
  // A single breach through each vertical wall, all gates are structurally mandatory.
  for(let x=1;x<l.map[0].length-1;x++){const col=l.map.map(row=>row[x]);if(col.includes("B"))assert.equal(col.filter(v=>v!=="#").length,1);}
 }
 const old=campaign;campaign=finishCampaign(campaign,winner);totalPoints+=winner.score;assert.equal(campaign.next,i+1);assert.equal(campaign.score,totalPoints);assert.equal(finishCampaign(campaign,winner),campaign);
 assert.equal(normalizeCampaign(JSON.parse(JSON.stringify(campaign))).next,i+1);
 console.log("Mine "+(i+1)+": "+l.name+" — "+route.length+" actions, "+schedules.length+" cadences vérifiées.");
}
assert.equal(campaign.collection.length,8);assert.equal(normalizeCampaign({version:1,next:21,score:0,collection:[]}),null);
console.log("Campagne complète : 20 victoires, score sauvegardable, 8 objets, "+totalPoints+" points.");
a=custom(["#######","#P.KTE#","#.....#","#######"]);
assert.ok(move(a,1,0));assert.ok(move(a,1,0));assert.equal(a.remaining,0);assert.equal(a.grid[1][4],"X");assert.ok(!move(a,1,0));
a=custom(["######","#PEKT#","######"]);assert.ok(!move(a,1,0));
a=custom(["#####","#P.E#","#####"],{limit:1});move(a,1,0);assert.equal(a.reason,"steps");
a=custom(["#####","#P.E#","#####"],{limit:2});move(a,1,0);move(a,1,0);assert.equal(a.status,"won");
assert.equal(normalizeCampaign({version:1,next:8,score:4000,collection:["compass"]}).next,8);
assert.equal(LEVELS.filter(l=>l.limit).length,7);
assert.equal(LEVELS.filter(l=>l.time).length,5);
console.log("Caisses, limites de pas et reprise V0.2 validées.");
