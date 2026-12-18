export function createSound(){
 let ctx,noise,gain,enabled=false;
 async function setEnabled(value){
  enabled=value;
  if(!value){if(ctx)await ctx.suspend();return false}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC){enabled=false;return false}
  if(!ctx){ctx=new AC();const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.35;
   noise=ctx.createBufferSource();noise.buffer=b;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;gain=ctx.createGain();gain.gain.value=.008;noise.connect(filter).connect(gain).connect(ctx.destination);noise.start();}
  await ctx.resume();cue('start');return true;
 }
 function cue(kind='step'){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;osc.type='sine';osc.frequency.setValueAtTime(kind==='start'?660:440,now);osc.frequency.exponentialRampToValueAtTime(150,now+.28);g.gain.setValueAtTime(.035,now);g.gain.exponentialRampToValueAtTime(.0001,now+.32);osc.connect(g).connect(ctx.destination);osc.start();osc.stop(now+.35);
 }
 function activity(on,water=false){if(gain&&ctx)gain.gain.setTargetAtTime(enabled&&on?(water?.022:.011):.003,ctx.currentTime,.2)}
 async function visibility(hidden){if(!ctx||!enabled)return;try{if(hidden)await ctx.suspend();else await ctx.resume()}catch{}}
 return {setEnabled,cue,activity,visibility};
}
