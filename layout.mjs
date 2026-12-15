export function arenaFor(portrait,stageWidth=320,stageHeight=340){
 if(!portrait)return {width:480,height:220,ground:174};
 const width=320,height=Math.max(160,Math.round(stageHeight*width/Math.max(1,stageWidth)));
 return {width,height,ground:height-Math.max(40,Math.round(height*.18)),camera:32};
}
