const spriteBody=["0000000001111110","0000000011111111","0000000011011111","0000000011111111","0000000011100000","0000000011111100","1000000111100000","1100001111111000","1110011111100000","0111111111100000","0011111111000000","0001111110000000"];
const legs=[[[4,5,7,8],[4,5,8],[4,5,8,9]],[[3,4,7,8],[2,3,8,9,10],[2,3,4]],[[4,5,7,8],[4,5,6,8,9],[4,5,6]],[[4,5,7,8],[3,4,5,8,9],[8,9,10]],[[4,5,7,8],[4,5,6,7,8],[7,8,9]],[[4,5,7,8],[3,4,5,8,9,10],[]]];
export function drawDino(g,x,y,scale,color,phase=0,dead=false){
 g.fillStyle=color;
 spriteBody.forEach((line,row)=>[...line].forEach((p,col)=>{if(p==="1")g.fillRect(x+col*scale,y+row*scale,scale,scale)}));
 (legs[phase]||legs[0]).forEach((cols,row)=>cols.forEach(col=>g.fillRect(x+col*scale,y+(row+12)*scale,scale,scale)));
 if(dead){g.fillStyle="#a14e32";g.fillRect(x+10*scale,y+2*scale,scale,scale)}
}
export function poseFor(state,mode){if(mode!=="running")return 0;if(state.y>0)return 5;return 1+Math.floor(state.distance/22)%4}
