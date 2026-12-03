// صدى الأمس — pure rules + solver, shared by the page and the level verifier.
// Every loop starts from the same moment. Past loops replay exactly as recorded ("echoes").
// Tiles: '#' wall, '.' floor, '@' start, '*' exit, 'a'/'b'/'c' plates,
//        'A'/'B'/'C' doors (open while a matching plate is held),
//        '1'/'2'/'3' inverse doors (closed while plate a/b/c is held), '~' fragile floor (collapses when left).
(function(root){
const DIR={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],W:[0,0]};
function parse(lv){const g=lv.g,H=g.length,W=g[0].length,t=[];let start,exit;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=g[y][x]||'#';if(c==='@'){start=[x,y];c='.'}if(c==='*')exit=[x,y];t.push(c)}
  return {W,H,t,start,exit,T:lv.T,L:lv.L}}
const at=(L,x,y)=>x<0||y<0||x>=L.W||y>=L.H?'#':L.t[y*L.W+x];
// agents: [{x,y,on}] ; holes: Set of tile indices
function init(L,n){return {a:Array.from({length:n},()=>({x:L.start[0],y:L.start[1],on:true})),holes:new Set(),tick:0}}
function pressed(L,s){const p={a:false,b:false,c:false};for(const g of s.a)if(g.on){const c=at(L,g.x,g.y);if(c==='a'||c==='b'||c==='c')p[c]=true}return p}
function passable(L,s,p,x,y){const c=at(L,x,y);if(c==='#')return false;if(s.holes.has(y*L.W+x))return false;
  if(c==='A'||c==='B'||c==='C')return p[c.toLowerCase()];
  if(c==='1'||c==='2'||c==='3')return !p['abc'[+c-1]];return true}
// acts[i] in U D L R W (wait) X (echo fades) ; returns new state + per-agent moved flags
function step(L,s,acts){
  const p=pressed(L,s),n={a:s.a.map(g=>({...g})),holes:new Set(s.holes),tick:s.tick+1},moved=[],left=[];
  s.a.forEach((g,i)=>{const act=acts[i]||'X';moved[i]=false;if(!g.on)return;
    if(act==='X'){n.a[i].on=false;left.push(g.y*L.W+g.x);return}
    const [dx,dy]=DIR[act];if(!dx&&!dy)return;const tx=g.x+dx,ty=g.y+dy;
    if(passable(L,s,p,tx,ty)){n.a[i].x=tx;n.a[i].y=ty;moved[i]=true;left.push(g.y*L.W+g.x)}});
  const fell=[];
  for(const k of left)if(L.t[k]==='~'&&!n.a.some(g=>g.on&&g.y*L.W+g.x===k)){n.holes.add(k);fell.push(k)}
  return {s:n,moved,fell};
}
const onExit=(L,g)=>g.on&&g.x===L.exit[0]&&g.y===L.exit[1];
// Solver: all loops' inputs are free, so the level is solvable with k loops iff k agents acting together can get one onto the exit
// within T ticks. Agents are identical and pass through each other, so states are canonicalised by sorting.
function solve(lv,maxStates=1.5e6){const L=parse(lv);
  for(let k=1;k<=L.L;k++){const r=bfs(L,k,maxStates);if(r===null)return null;if(r)return {loops:k,ticks:r.ticks,plan:r.plan}}
  return false}
function bfs(L,k,maxStates){
  const key=s=>s.a.map(g=>g.on?g.y*L.W+g.x:-1).sort((a,b)=>a-b).join(',')+'|'+[...s.holes].sort((a,b)=>a-b).join(',');
  const s0=init(L,k),seen=new Map([[key(s0),null]]);let frontier=[s0];
  const acts='UDLRWX',combos=[];(function rec(i,cur){if(i===k){combos.push(cur.slice());return}for(const c of acts){cur.push(c);rec(i+1,cur);cur.pop()}})(0,[]);
  for(let d=0;d<L.T;d++){const next=[];
    for(const s of frontier){const ks=key(s);
      for(const c of combos){if(c.some((a,i)=>!s.a[i].on&&a!=='X'))continue;
        const r=step(L,s,c),kk=key(r.s);if(seen.has(kk))continue;seen.set(kk,[ks,c,s]);
        if(r.s.a.some(g=>onExit(L,g))){// rebuild plan
          const plan=Array.from({length:k},()=>[]);let cur=kk;const chain=[];while(seen.get(cur)){const [pk,cc]=seen.get(cur);chain.push(cc);cur=pk}
          chain.reverse().forEach(cc=>cc.forEach((a,i)=>plan[i].push(a)));return {ticks:d+1,plan}}
        next.push(r.s);if(seen.size>maxStates)return null}}
    frontier=next;if(!frontier.length)break}
  return false}
root.EchoLogic={parse,init,step,pressed,passable,onExit,solve,at,DIR};
if(typeof module!=='undefined')module.exports=root.EchoLogic;
})(typeof window!=='undefined'?window:globalThis);
