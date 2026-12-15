export function fresh(){return {y:0,v:0,distance:0,speed:210,next:560,obstacles:[],dead:false}}

export function jump(s){if(!s.dead&&s.y===0){s.v=385;s.y=.01}}

export function step(s,dt,random=Math.random){
 if(s.dead)return;
 s.speed=Math.min(365,210+s.distance/110);
 s.v-=1050*dt;s.y=Math.max(0,s.y+s.v*dt);if(!s.y)s.v=0;
 const travel=s.speed*dt;s.distance+=travel;s.next-=travel;
 if(s.next<=0){const w=random()<.33?24:14;const h=18+Math.floor(random()*12);s.obstacles.push({x:500,w,h});s.next=s.speed*(.95+random()*.75)+w;}
 for(const o of s.obstacles){o.x-=travel;if(o.x+o.w>52&&o.x<78&&s.y+2<o.h&&s.y+27>0)s.dead=true}
 s.obstacles=s.obstacles.filter(o=>o.x+o.w>0);
}

export function score(s){return Math.floor(s.distance/12)}

export function format(n){return String(Math.max(0,Math.floor(n)||0)).padStart(6,"0")}
