import assert from "node:assert/strict";
import {LEVELS,newGame,move,gravity} from "./engine.mjs";
const s=newGame();
assert.equal(s.total,7);
assert.ok(LEVELS[0].map.every(r=>r.length===15));
assert.equal(move(s,0,-1),false);
assert.equal(move(s,1,0),true);
assert.equal(s.grid[1][2]," ");
const custom=(map)=>newGame({map});
let a=custom(["#####","#Po #","#...#","#####"]);assert.equal(move(a,1,0),true);assert.equal(a.grid[1][3],"o");
a=custom(["#####","# o #","#   #","# P #","#####"]);gravity(a);assert.equal(a.grid[2][2],"o");gravity(a);assert.equal(a.status,"lost");
a=custom(["#####","#P*E#","#####"]);assert.equal(move(a,1,0),true);assert.equal(a.gems,1);assert.equal(move(a,1,0),true);assert.equal(a.status,"won");
a=custom(["#####","#PE*#","#####"]);assert.equal(move(a,1,0),false);
console.log("Moteur : 6 scénarios validés.");
const full=newGame(), path="RDDRRRRURRULLDDLLLLRRRRURRURRRDDLDDLDLLLLLLLDDRRRRRDDRRRRRRD";
const axes={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]};
for(const d of path){assert.ok(move(full,...axes[d]));gravity(full);assert.notEqual(full.status,"lost");}
assert.equal(full.status,"won");assert.equal(full.gems,7);
console.log("Niveau 1 : parcours complet de victoire validé.");
