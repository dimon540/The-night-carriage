export class AudioEngine {
 constructor(){this.context=null;this.master=null;this.nodes=[];this.interval=null;this.ambientTimer=null;this.started=false;this.paused=false;this.heartbeatMode=false;this.musicNodes=[];this.musicGain=null;this.menuNodes=[];this.menuGain=null;this.menuTimer=null;this.menuStarted=false;}
 ensureContext(){
  if(this.context)return true;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return false;
  this.context=new Ctx();this.master=this.context.createGain();this.master.gain.value=.24;this.soundEnabled=true;this.master.connect(this.context.destination);return true;
 }
 startMenuAmbient(){
  if(this.menuStarted||this.started||!this.ensureContext())return;
  const c=this.context;
  if(c.state==='suspended')c.resume();
  this.menuGain=c.createGain();this.menuGain.gain.value=.0001;this.menuGain.connect(this.master);
  this.menuGain.gain.setTargetAtTime(.82,c.currentTime,1.15);
  // A slow, uneasy harmonic bed: bowed low strings, distant glass tones and an irregular pulse.
  // Audible mid-range bowed chord bed; laptop speakers can reproduce these frequencies.
  const layers=[{f:110,type:'sine',g:.24,detune:-5},{f:164.81,type:'triangle',g:.105,detune:4},{f:220,type:'sine',g:.075,detune:-7},{f:329.63,type:'sine',g:.035,detune:8},{f:440,type:'sine',g:.012,detune:-11}];
  layers.forEach((v,i)=>{const o=c.createOscillator(),filter=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type=v.type;o.frequency.value=v.f;o.detune.value=v.detune;filter.type='lowpass';filter.frequency.value=i<2?420:760;g.gain.value=v.g;lfo.frequency.value=.045+i*.013;lg.gain.value=i===0?5:9;lfo.connect(lg);lg.connect(o.detune);o.connect(filter);filter.connect(g);g.connect(this.menuGain);o.start();lfo.start();this.menuNodes.push(o,filter,g,lfo,lg);});
  const bass=c.createOscillator(),bassGain=c.createGain();bass.type='sine';bass.frequency.value=55;bassGain.gain.value=.12;bass.connect(bassGain);bassGain.connect(this.menuGain);bass.start();this.menuNodes.push(bass,bassGain);
  const pulse=c.createOscillator(),pulseGain=c.createGain();pulse.type='sine';pulse.frequency.value=.11;pulseGain.gain.value=.055;pulse.connect(pulseGain);pulseGain.connect(this.menuGain.gain);pulse.start();this.menuNodes.push(pulse,pulseGain);
  const motif=[196,233.08,261.63,220,174.61,207.65];
  let motifIndex=0;
  this.menuTimer=setInterval(()=>{if(!this.menuStarted||this.paused)return;const f=motif[motifIndex++%motif.length];this.menuTone(f,4.8,.052);if(motifIndex%3===0)this.menuTone(f*.5,5.8,.025);},3900);
  this.menuStarted=true;
 }
 menuTone(freq,duration,gain){
  if(!this.context||!this.menuGain||this.paused)return;
  const c=this.context,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sine';o.frequency.value=freq;f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(gain,c.currentTime+1.1);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(f);f.connect(g);g.connect(this.menuGain);o.start();o.stop(c.currentTime+duration+.1);
 }

 setSoundEnabled(value){this.soundEnabled=value;if(!this.ensureContext())return;if(this.context.state==='suspended')this.context.resume();this.master.gain.setTargetAtTime(value?.42:0,this.context.currentTime,.12);}
 start(){
  if(this.started){this.setPaused(false);return;}
  if(!this.ensureContext())return;
  const c=this.context;
  if(c.state==='suspended')c.resume();
  if(this.menuGain){this.menuGain.gain.cancelScheduledValues(c.currentTime);this.menuGain.gain.setTargetAtTime(.0001,c.currentTime,1.5);clearInterval(this.menuTimer);this.menuStarted=false;setTimeout(()=>{this.menuNodes.forEach(n=>{try{if(n.stop)n.stop();}catch(_){}});this.menuNodes=[];},6500);}

  const drone=c.createOscillator(),dg=c.createGain();drone.type='sine';drone.frequency.value=39;dg.gain.value=.018;drone.connect(dg);dg.connect(this.master);drone.start();this.nodes.push(drone,dg);
  const rail=c.createOscillator(),rg=c.createGain(),rf=c.createBiquadFilter();rail.type='triangle';rail.frequency.value=48;rf.type='lowpass';rf.frequency.value=95;rg.gain.value=.025;rail.connect(rf);rf.connect(rg);rg.connect(this.master);rail.start();this.nodes.push(rail,rf,rg);
  const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const windSource=c.createBufferSource(),filter=c.createBiquadFilter(),wind=c.createGain();windSource.buffer=buffer;windSource.loop=true;filter.type='lowpass';filter.frequency.value=310;wind.gain.value=.035;windSource.connect(filter);filter.connect(wind);wind.connect(this.master);windSource.start();this.nodes.push(windSource,filter,wind);
  const gust=c.createOscillator(),gg=c.createGain();gust.frequency.value=.055;gg.gain.value=.025;gust.connect(gg);gg.connect(wind.gain);gust.start();this.nodes.push(gust,gg);
  this.started=true;this.startRailRhythm();this.startMusic();this.scheduleCarriageSounds();
 }
 startMusic(){
  if(!this.context||this.musicGain)return;
  const c=this.context;this.musicGain=c.createGain();this.musicGain.gain.value=.0001;this.musicGain.connect(this.master);
  this.musicGain.gain.setTargetAtTime(.34,c.currentTime,3.5);
  const pad=[55,82.41,110.0];
  pad.forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=i===1?'triangle':'sine';o.frequency.value=hz;o.detune.value=i===2?7:-4;filter.type='lowpass';filter.frequency.value=220;g.gain.value=[.12,.045,.025][i];o.connect(filter);filter.connect(g);g.connect(this.musicGain);o.start();this.musicNodes.push(o,g,filter);});
  const pulse=c.createOscillator(),pg=c.createGain();pulse.type='sine';pulse.frequency.value=.09;pg.gain.value=.035;pulse.connect(pg);pg.connect(this.musicGain.gain);pulse.start();this.musicNodes.push(pulse,pg);
  this.musicTimer=setInterval(()=>{if(!this.paused&&Math.random()<.52){const n=[196,207.65,233.08,311.13][Math.floor(Math.random()*4)];this.tone(n,1.8,'sine',.012);}},5200);
 }
 startRailRhythm(){clearInterval(this.interval);if(this.paused||this.heartbeatMode)return;this.interval=setInterval(()=>{this.tone(92,.045,'triangle',.018);setTimeout(()=>this.tone(58,.065,'sine',.018),95);},720);}
 scheduleCarriageSounds(){if(this.ambientTimer)clearTimeout(this.ambientTimer);if(!this.started||this.paused)return;this.ambientTimer=setTimeout(()=>{if(!this.paused&&Math.random()<.48)this.carriageCreak();this.scheduleCarriageSounds();},6500+Math.random()*5000);}
 tone(freq,duration,type='sine',gain=.1){
  if(!this.context||this.paused)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);g.gain.setValueAtTime(.001,c.currentTime);g.gain.linearRampToValueAtTime(gain,c.currentTime+.006);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+duration+.02);
 }
 noiseBurst(duration=.16,gain=.035,frequency=850){
  if(!this.context||this.paused)return;const c=this.context,b=c.createBuffer(1,Math.floor(c.sampleRate*duration),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=frequency;f.Q.value=.7;g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);s.connect(f);f.connect(g);g.connect(this.master);s.start();s.stop(c.currentTime+duration);
 }
 footsteps(crouched=false){
  if(!this.context||this.paused)return;
  this.tone(crouched?105:82,.105,'sine',crouched?.055:.095);
  this.tone(crouched?185:145,.045,'triangle',.035);
  this.noiseBurst(.075,crouched?.018:.045,crouched?650:520);
 }
 conductorSteps(distance=5){const level=Math.max(.008,.075*(1-distance/14));this.tone(48,.18,'sine',level);setTimeout(()=>this.noiseBurst(.09,level*.5,180),120);}
 whisper(){if(!this.context||this.paused)return;this.noiseBurst(.85,.018,360);this.tone(240,.65,'sine',.008);}
 tensionHit(){this.tone(34,1.4,'sine',.11);this.noiseBurst(.5,.025,190);}
 wheelClack(){this.tone(92,.045,'triangle',.018);setTimeout(()=>this.tone(58,.065,'sine',.018),95);}
 metalRattle(){this.noiseBurst(.18,.035,1250);this.tone(760,.05,'triangle',.018);}
 carriageCreak(){this.tone(155,.7,'sawtooth',.018);this.tone(163,.55,'sine',.018);}
 distantKnock(){this.tone(105,.18,'sine',.055);setTimeout(()=>this.tone(82,.17,'sine',.04),270);}
 composterClick(){this.tone(1450,.045,'square',.07);setTimeout(()=>this.tone(820,.06,'square',.055),90);}
 paper(){this.noiseBurst(.12,.018,2400);this.tone(520,.035,'triangle',.025);}
 scare(){if(!this.context||this.paused)return;this.tone(42,.42,'sawtooth',.2);this.noiseBurst(.25,.1,900);}
 heartbeat(){if(!this.context)return;this.heartbeatMode=true;clearInterval(this.interval);this.interval=setInterval(()=>{this.tone(58,.22,'sine',.16);setTimeout(()=>this.tone(49,.18,'sine',.13),240);},1050);}
 setPaused(value){this.paused=value;if(!this.context)return;if(value){this.context.suspend();clearInterval(this.interval);clearInterval(this.musicTimer);if(this.ambientTimer)clearTimeout(this.ambientTimer);}else{this.context.resume();if(this.heartbeatMode)this.heartbeat();else this.startRailRhythm();if(this.musicGain){this.musicTimer=setInterval(()=>{if(!this.paused&&Math.random()<.52)this.tone([196,207.65,233.08,311.13][Math.floor(Math.random()*4)],1.8,'sine',.012);},5200);}this.scheduleCarriageSounds();}}
 stop(){clearInterval(this.musicTimer);clearInterval(this.interval);if(this.ambientTimer)clearTimeout(this.ambientTimer);if(this.context)this.context.close();this.started=false;}
}