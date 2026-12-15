import {fresh,jump,step,score,format} from './core.mjs';
import {drawDino,poseFor} from './sprite.mjs';
import {arenaFor} from './layout.mjs';
function suite(api){
 const {fresh,jump,step,score,format}=api;
 const checks=[
 ["starts on ground",()=>fresh().y===0],
 ["jump takes off",()=>{let s=fresh();jump(s);step(s,1/120,()=>0.5);return s.y>0}],
 ["no double jump",()=>{let s=fresh();jump(s);step(s,1/120,()=>.5);let v=s.v;jump(s);return s.v===v}],
 ["lands after jump",()=>{let s=fresh();jump(s);for(let i=0;i<130;i++)step(s,1/120,()=>.5);return s.y===0&&s.v===0}],
 ["collision ends run",()=>{let s=fresh();s.obstacles=[{x:58,w:14,h:22}];step(s,1/120,()=>.5);return s.dead}],
 ["jump clears obstacle",()=>{let s=fresh();s.y=55;s.obstacles=[{x:58,w:14,h:22}];step(s,1/120,()=>.5);return !s.dead}],
 ["score increases",()=>{let s=fresh();for(let i=0;i<100;i++)step(s,1/120,()=>.5);return score(s)>0}],
 ["dead score stays fixed",()=>{let s=fresh();s.dead=true;step(s,1/120,()=>.5);return score(s)===0}],
 ["speed bounded",()=>{let s=fresh();s.distance=1e6;step(s,1/120,()=>.5);return s.speed===365}],
 ["format score",()=>format(42)==="000042"],
 ["spawn spacing",()=>{let s=fresh();s.speed=365;s.distance=1e6;s.next=0;step(s,1/120,()=>.5);return s.next>=365*.95}]
 ];
 return checks.map(([name,fn])=>{try{return {name,pass:!!fn()}}catch{return {name,pass:false}}});
}
function gaitSuite(drawDino,poseFor){
 function raster(phase){const pixels=new Set();drawDino({fillStyle:"",fillRect(x,y,w,h){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)pixels.add(i+","+j)}},0,0,1,"#333",phase);return pixels}
 const feet=p=>[...p].filter(x=>x.endsWith(",14")).map(x=>Number(x.split(",")[0])).sort((a,b)=>a-b);
 const rows=p=>[...p].map(x=>Number(x.split(",")[1]));
 const checks=[
 ["grounded feet never extend below sprite",()=>[1,2,3,4].every(f=>Math.max(...rows(raster(f)))===14)],
 ["left support and right support alternate",()=>feet(raster(1)).every(x=>x<=5)&&feet(raster(3)).every(x=>x>=7)],
 ["four unique silhouettes",()=>new Set([1,2,3,4].map(f=>[...raster(f)].sort().join(";"))).size===4],
 ["jump tucks both feet above ground",()=>Math.max(...rows(raster(5)))===13],
 ["idle keeps both feet grounded",()=>feet(raster(0)).some(x=>x<=5)&&feet(raster(0)).some(x=>x>=7)],
 ["running phase cycles with distance",()=>[0,22,44,66,88].map(distance=>poseFor({distance,y:0},"running")).join(",")==="1,2,3,4,1"],
 ["airborne pose independent of run cycle",()=>poseFor({distance:50,y:12},"running")===5],
 ["death freezes in idle pose",()=>poseFor({distance:50,y:12},"dead")===0]
 ];
 return checks.map(([name,fn])=>{try{return {name,pass:!!fn()}}catch{return {name,pass:false}}});
}
function viewportSuite({arenaFor}){return [
["portrait larger character",()=>arenaFor(true).width<arenaFor(false).width],
["portrait taller arena",()=>arenaFor(true).height>arenaFor(false).height],
["desktop unchanged",()=>JSON.stringify(arenaFor(false))===JSON.stringify({width:480,height:220,ground:174})],
["portrait jump and ground room",()=>arenaFor(true).ground>190&&arenaFor(true).height-arenaFor(true).ground>=45],
["portrait warning distance",()=> (arenaFor(true).width+arenaFor(true).camera-78)/365>=.75]
].map(([name,fn])=>({name,pass:fn()}))}
function mobileSuite(arenaFor){const checks=[
["portrait zooms in further",()=>arenaFor(true,390,460).width===320],
["tall phones use their available stage",()=>arenaFor(true,390,460).height===Math.round(460*320/390)],
["short screens keep adequate vertical play space",()=>arenaFor(true,390,120).ground>=120],
["camera keeps obstacle warning time",()=>{const a=arenaFor(true,390,460);return (a.width+a.camera-78)/365>=.75}],
["player remains on screen",()=>48-arenaFor(true,390,460).camera>=12],
["desktop dimensions unchanged",()=>JSON.stringify(arenaFor(false,800,400))===JSON.stringify({width:480,height:220,ground:174})],
["responsive height increases on tall phones",()=>arenaFor(true,390,600).height>arenaFor(true,390,320).height]
];return checks.map(([name,f])=>({name,pass:f()}))}
const results=[...mobileSuite(arenaFor),...viewportSuite({arenaFor}),...suite({fresh,jump,step,score,format}),...gaitSuite(drawDino,poseFor)];
for(const r of results)console.log((r.pass?'PASS ':'FAIL ')+r.name);
if(results.some(r=>!r.pass))process.exitCode=1;
