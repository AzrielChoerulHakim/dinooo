export function soundPattern(name){
 switch(name){
 case "jump":return [[280,610,.095,0,.13,"square"]];
 case "hit":return [[185,48,.22,0,.18,"sawtooth"],[105,42,.12,.025,.10,"square"]];
 case "milestone":return [[740,740,.065,0,.10,"square"],[988,988,.09,.085,.10,"square"]];
 default:return [];
 }
}

export function crossedMilestone(before,after){return after>before&&Math.floor(after/100)>Math.floor(before/100)}

export function createSfx(factory,initialMuted=false){
 let context=null,master=null,muted=!!initialMuted;
 function unlock(){
  if(muted)return;
  try{
   if(!context){context=factory();if(!context)return;master=context.createGain();master.gain.value=.55;master.connect(context.destination)}
   if(context.state!=="running")context.resume()?.catch(()=>{});
  }catch{context=null;master=null}
 }
 function setMuted(value){muted=!!value;if(master){try{master.gain.cancelScheduledValues(context.currentTime);master.gain.setValueAtTime(muted?0:.55,context.currentTime)}catch{}}}
 function play(name){
  if(muted||!context||!master)return false;
  const tones=soundPattern(name);if(!tones.length)return false;
  try{
   for(const [from,to,duration,delay,volume,type] of tones){
    const start=context.currentTime+delay,osc=context.createOscillator(),gain=context.createGain();
    osc.type=type;osc.frequency.setValueAtTime(from,start);osc.frequency.exponentialRampToValueAtTime(to,start+duration);
    gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.008);gain.gain.exponentialRampToValueAtTime(.001,start+duration);
    osc.connect(gain);gain.connect(master);osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start(start);osc.stop(start+duration+.015);
   }return true;
  }catch{return false}
 }
 return {unlock,play,setMuted,isMuted:()=>muted};
}
