import {fresh,jump,step,score,format} from './core.mjs';
const $=id=>document.getElementById(id);
const canvas=$('game'),ctx=canvas.getContext('2d');
const W=480,H=220,ground=174;
const paper='#f2f0e5',ink='#343c30',rust='#a14e32';
const sprite=[
'0000000001111110',
'0000000011111111',
'0000000011011111',
'0000000011111111',
'0000000011100000',
'0000000011111100',
'1000000111100000',
'1100001111111000',
'1110011111100000',
'0111111111100000',
'0011111111000000',
'0001111110000000',
'0000110110000000',
'0000110010000000',
'0000110011000000'];
function dino(g,x,y,scale,color,phase=0,dead=false){
 g.fillStyle=color;
 sprite.forEach((line,row)=>[...line].forEach((p,col)=>{if(p==='1')g.fillRect(x+col*scale,y+row*scale,scale,scale)}));
 if(phase){g.fillStyle=color;g.fillRect(x+(phase===1?4:7)*scale,y+15*scale,3*scale,scale)}
 if(dead){g.fillStyle=rust;g.fillRect(x+10*scale,y+2*scale,scale,scale)}
}
let state=fresh(),mode='ready',best=0,last=0,acc=0;
try{best=Math.max(0,Number(localStorage.getItem('dinooo.best'))||0)}catch{}
$('best').textContent=format(best);
function draw(){
 const night=Math.floor(score(state)/350)%2===1;
 const bg=night?'#252c2c':paper,fg=night?'#e9e5d4':ink,dim=night?'#687470':'#a9ac98';
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const shift=state.distance*.13;
 ctx.fillStyle=dim;
 for(let i=0;i<7;i++){let x=((i*93-shift)%540+540)%540-30;let y=49+(i*37)%44; if(night){ctx.fillRect(x,y,2,2);ctx.fillRect(x+1,y-1,1,4)}else{ctx.fillRect(x,y,20,2);ctx.fillRect(x+5,y-3,9,3)}}
 ctx.fillStyle=night?'#e9e5d4':'#c9ae7e';ctx.fillRect(409,27,22,22);if(night){ctx.fillStyle=bg;ctx.fillRect(417,23,18,19)}
 ctx.fillStyle=dim;for(let i=0;i<13;i++){let x=((i*46-state.distance*.38)%600+600)%600-40;let y=162-(i*11)%19;ctx.fillRect(x,y,25,174-y);ctx.fillRect(x+5,y-3,12,3)}
 ctx.fillStyle=fg;ctx.fillRect(0,ground,W,1);
 for(let i=0;i<25;i++){const x=((i*31-state.distance)%780+780)%780;ctx.fillRect(x,ground+8+i%4*4,3+i%5,1)}
 dino(ctx,48,ground-30-Math.round(state.y),2,fg,mode==='running'&&state.y===0?1+Math.floor(state.distance/14)%2:0,state.dead);
 for(const o of state.obstacles){ctx.fillStyle=fg;const x=Math.round(o.x),y=ground-o.h;ctx.fillRect(x+Math.floor(o.w/2)-2,y,5,o.h);ctx.fillRect(x,y+7,4,Math.max(5,o.h/2));ctx.fillRect(x,y+Math.floor(o.h/2),o.w/2,3);ctx.fillRect(x+o.w-4,y+4,4,Math.max(5,o.h/2));ctx.fillRect(x+o.w/2,y+Math.floor(o.h/2)-3,o.w/2,3)}
}
function setMessage(show,text,label){$('message').hidden=!show;$('status').textContent=text;$('play').firstChild.textContent=label+' '}
function start(){state=fresh();mode='running';acc=0;$('score').textContent=format(0);$('actions').hidden=true;$('notice').textContent='';$('hint').textContent='SPACE / TAP TO JUMP';setMessage(false,'','');jump(state)}
function action(){if(mode==='running')jump(state);else start()}
function finish(){mode='dead';const n=score(state);if(n>best){best=n;try{localStorage.setItem('dinooo.best',String(n))}catch{}}
 $('best').textContent=format(best);$('actions').hidden=false;$('hint').textContent='EXTINCT AGAIN.';setMessage(true,'EXTINCTION EVENT #'+format(n),'TRY AGAIN');}
function loop(t){const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(mode==='running'){acc+=dt;while(acc>=1/120&&mode==='running'){step(state,1/120);acc-=1/120;if(state.dead)finish()}$('score').textContent=format(score(state));draw()}requestAnimationFrame(loop)}
document.addEventListener('keydown',e=>{if(!['Space','ArrowUp'].includes(e.code)||e.repeat||e.target.closest('button,a'))return;e.preventDefault();action()});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;action()});
$('play').addEventListener('click',()=>{start();canvas.focus({preventScroll:true})});
document.addEventListener('visibilitychange',()=>{last=0;acc=0});
function card(){const c=document.createElement('canvas');c.width=1080;c.height=720;const g=c.getContext('2d');g.fillStyle=paper;g.fillRect(0,0,1080,720);g.fillStyle=ink;g.font='bold 45px monospace';g.fillText('dinooo.',60,85);g.textAlign='right';g.font='24px monospace';g.fillText('$DINOOO',1020,82);g.textAlign='center';dino(g,476,118,8,ink);g.font='bold 26px monospace';g.fillText('I SURVIVED',540,322);g.font='bold 130px monospace';g.fillText(format(score(state)),540,459);g.font='28px monospace';g.fillText('BEAT MY SCORE.',540,512);g.fillStyle=rust;g.fillRect(60,558,960,3);g.font='bold 45px monospace';g.fillText('JUST JUMP.',540,628);g.fillStyle=ink;g.font='20px monospace';g.fillText(location.host+location.pathname,540,672);return c}
function blob(){return new Promise((resolve,reject)=>card().toBlob(b=>b?resolve(b):reject(new Error('PNG export failed')),'image/png'))}
function save(b,name){const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function exportScore(share){if(mode!=='dead')return;const n=score(state),name='dinooo-'+format(n)+'.png';try{const b=await blob();const f=new File([b],name,{type:'image/png'});if(share&&navigator.share&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Dinooo — Just Jump.',text:'I survived '+n+' points. Beat my score!'});return}catch(e){if(e.name==='AbortError')return}}save(b,name);$('notice').textContent='Score card saved. Share it anywhere.'}catch{$('notice').textContent='Could not export score. Try again.'}}
$('save').addEventListener('click',()=>exportScore(false));$('share').addEventListener('click',()=>exportScore(true));
draw();requestAnimationFrame(loop);
