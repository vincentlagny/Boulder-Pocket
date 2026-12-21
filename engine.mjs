export const LEVELS = [{
  name: "La grotte oubliée",
  map: [
    "###############",
    "#P..o...*.....#",
    "#..###...#....#",
    "#.*....o.#.*..#",
    "#...o....#....#",
    "#.###.###..o..#",
    "#......*......#",
    "#..o..###.##..#",
    "#.*.....o.....#",
    "#....#...##...#",
    "#.o..#.*....*.#",
    "#............E#",
    "###############"
  ]
}];

export function newGame(level=LEVELS[0]) {
  const grid=level.map.map(r=>Array.from(r));
  let player, total=0;
  grid.forEach((row,y)=>row.forEach((v,x)=>{
    if(v==="P"){player={x,y};grid[y][x]=" ";}
    if(v==="*")total++;
  }));
  return {grid,player,total,gems:0,status:"playing",falling:new Set(),steps:0};
}
const key=(x,y)=>x+","+y;
export function move(s,dx,dy){
  if(s.status!=="playing" || Math.abs(dx)+Math.abs(dy)!==1)return false;
  const {grid,player}=s, x=player.x+dx,y=player.y+dy,v=grid[y]?.[x];
  if(v===undefined||v==="#"||v==="E"&&s.gems<s.total)return false;
  if(v==="o"){
    if(dy||grid[y][x+dx]!==" "||s.falling.has(key(x,y)))return false;
    grid[y][x+dx]="o";s.falling.delete(key(x,y));
  }
  if(v==="*")s.gems++;
  if(v==="E")s.status="won";
  grid[y][x]=" ";player.x=x;player.y=y;s.steps++;
  return true;
}
export function gravity(s){
  if(s.status!=="playing")return;
  const {grid,player}=s, next=new Set();
  const free=(x,y)=>grid[y]?.[x]===" "&&(player.x!==x||player.y!==y);
  const isPlayer=(x,y)=>player.x===x&&player.y===y;
  for(let y=grid.length-2;y>=1;y--)for(let x=1;x<grid[y].length-1;x++){
    if(grid[y][x]!=="o")continue;
    const wasFalling=s.falling.has(key(x,y));
    let nx=x,ny=y;
    if(free(x,y+1)){ny++;}
    else if(isPlayer(x,y+1)&&wasFalling){s.status="lost";return;}
    else if(grid[y+1][x]==="o"){
      for(const d of [-1,1])if(free(x+d,y)&&free(x+d,y+1)){nx+=d;ny++;break;}
    }
    if(nx!==x||ny!==y){grid[y][x]=" ";grid[ny][nx]="o";next.add(key(nx,ny));}
  }
  s.falling=next;
}
