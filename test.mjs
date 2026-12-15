import {fresh,jump,step,score,format} from './core.mjs';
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
const results=suite({fresh,jump,step,score,format});
for(const r of results)console.log((r.pass?'PASS ':'FAIL ')+r.name);
if(results.some(r=>!r.pass))process.exitCode=1;
