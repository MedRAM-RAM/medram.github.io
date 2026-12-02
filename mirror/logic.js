// خلف المرآة — pure game logic, shared by the page and the offline level solver.
(function(root){
const DIRS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
// Tiles: '#' wall, '.' floor, 'o' void, 'p' plate, 'd' door, 'i' inverter, 'g' goal
// Markers: '@' start, '*' goal, 'b' stone, 'B' stone on plate
function parse(lv){
  const worlds=[lv.a,lv.b].map(rows=>{
    const H=rows.length,W=rows[0].length,t=[],stones=[];let start=null,goal=null;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=rows[y][x]||'#';
      if(c==='@'){start=[x,y];c='.'}else if(c==='*'){goal=[x,y];c='g'}
      else if(c==='b'){stones.push([x,y]);c='.'}else if(c==='B'){stones.push([x,y]);c='p'}
      t.push(c)}
    return {W,H,t,start,goal};
  });
  const st=[lv.a,lv.b].map(rows=>{const r=[];rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='b'||c==='B')r.push([x,y])}));return r});
  return {worlds,init:{p:[worlds[0].start.slice(),worlds[1].start.slice()],st,m:1,dead:-1,f:[[],[]]}};
}
function tile(L,s,wi,x,y){const w=L.worlds[wi];if(x<0||y<0||x>=w.W||y>=w.H)return '#';
  const c=w.t[y*w.W+x];if(c==='o'&&s.f[wi].some(q=>q[0]===x&&q[1]===y))return '.';return c}
const stoneAt=(s,wi,x,y)=>s.st[wi].findIndex(b=>b[0]===x&&b[1]===y);
function plateDown(L,s,wi){const w=L.worlds[wi];
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++)if(w.t[y*w.W+x]==='p'&&((s.p[wi][0]===x&&s.p[wi][1]===y)||stoneAt(s,wi,x,y)>=0))return true;
  return false}
// Doors in world wi are open while a plate in the OTHER world is held down.
const doorsOpen=(L,s,wi)=>plateDown(L,s,1-wi);
function move(L,s,dir){
  if(s.dead>=0)return null;
  const [dx,dy]=DIRS[dir],open=[doorsOpen(L,s,0),doorsOpen(L,s,1)];
  const n={p:s.p.map(q=>q.slice()),st:s.st.map(a=>a.map(b=>b.slice())),m:s.m,dead:-1,f:s.f.map(a=>a.slice())};
  const ev={moved:[false,false],push:[false,false],fill:[null,null],inv:0,dirs:[]};
  for(let wi=0;wi<2;wi++){
    const mx=wi===1&&s.m?-dx:dx,[x,y]=s.p[wi],tx=x+mx,ty=y+dy;ev.dirs[wi]=[mx,dy];
    const pass=(cx,cy)=>{const c=tile(L,n,wi,cx,cy);return c!=='#'&&!(c==='d'&&!open[wi])};
    if(!pass(tx,ty))continue;
    const si=stoneAt(n,wi,tx,ty);
    if(si>=0){const bx=tx+mx,by=ty+dy;if(!pass(bx,by)||stoneAt(n,wi,bx,by)>=0)continue;
      if(tile(L,n,wi,bx,by)==='o'){n.st[wi].splice(si,1);n.f[wi].push([bx,by]);ev.fill[wi]=[bx,by]}
      else n.st[wi][si]=[bx,by];
      ev.push[wi]=true}
    n.p[wi]=[tx,ty];ev.moved[wi]=true;
    const c=tile(L,n,wi,tx,ty);
    if(c==='o'&&n.dead<0)n.dead=wi;
    if(c==='i'){n.m=1-n.m;ev.inv++}
  }
  return {s:n,ev};
}
function won(L,s){const g=L.worlds.map(w=>w.goal);return s.dead<0&&s.p[0]+''===g[0]+''&&s.p[1]+''===g[1]+''}
const key=s=>s.p.join(';')+'|'+s.st.map(a=>a.map(b=>b+'').sort().join(';')).join('/')+'|'+s.m+'|'+s.f.map(a=>a.map(b=>b+'').sort().join(';')).join('/');
function solve(lv,limit=600000){const L=parse(lv),q=[L.init],prev=new Map([[key(L.init),null]]);let h=0;
  while(h<q.length){const s=q[h++];
    if(won(L,s)){const path=[];let k=key(s);while(prev.get(k)){const [pk,d]=prev.get(k);path.push(d);k=pk}return path.reverse().join('')}
    if(prev.size>limit)return null;
    for(const d of 'URDL'){const r=move(L,s,d);if(!r||r.s.dead>=0)continue;const k=key(r.s);if(!prev.has(k)){prev.set(k,[key(s),d]);q.push(r.s)}}}
  return false}
root.MirrorLogic={parse,move,won,solve,doorsOpen,tile,key,DIRS};
if(typeof module!=='undefined')module.exports=root.MirrorLogic;
})(typeof window!=='undefined'?window:globalThis);
