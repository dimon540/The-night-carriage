export class AudioEngine {
 constructor(){this.context=null;this.master=null;this.nodes=[];this.interval=null;this.ambientTimer=null;this.started=false;this.paused=false;this.heartbeatMode=false;this.musicNodes=[];this.musicGain=null;this.menuNodes=[];this.menuGain=null;this.menuTimer=null;this.menuStarted=false;this.menuScheduler=null;this.nextMenuBeat=0;this.menuBeat=0;this.soundEnabled=true;}
 ensureContext(){
  if(this.context)return true;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return false;
  this.context=new Ctx();this.master=this.context.createGain();this.master.gain.value=.42;this.master.connect(this.context.destination);return true;
 }
 startMenuAmbient(){
  if(this.menuStarted||this.started||!this.ensureContext())return;
  const c=this.context;if(c.state==='suspended')c.resume();
  this.menuGain=c.createGain();this.menuGain.gain.value=.0001;this.menuGain.connect(this.master);
  this.menuGain.gain.setTargetAtTime(.78,c.currentTime,1.8);
  // Original four-bar piano-and-strings score in D minor, 56 BPM.
  const reverb=c.createDelay(1.8),feedback=c.createGain(),wet=c.createGain();
  reverb.delayTime.value=.42;feedback.gain.value=.22;wet.gain.value=.17;
  reverb.connect(feedback);feedback.connect(reverb);reverb.connect(wet);wet.connect(this.menuGain);
  this.menuNodes.push(reverb,feedback,wet);
  this.menuPadGain=c.createGain();this.menuPadGain.gain.value=.17;this.menuPadGain.connect(this.menuGain);
  const pad=[{f:73.42,d:-5},{f:110,d:4},{f:146.83,d:-3},{f:220,d:7}];
  pad.forEach((v,i)=>{const o=c.createOscillator(),filter=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type=i===1?'triangle':'sine';o.frequency.value=v.f;o.detune.value=v.d;filter.type='lowpass';filter.frequency.value=380;g.gain.value=[.11,.055,.027,.012][i];lfo.frequency.value=.07+i*.025;lg.gain.value=3;lfo.connect(lg);lg.connect(o.detune);o.connect(filter);filter.connect(g);g.connect(this.menuPadGain);o.start();lfo.start();this.menuNodes.push(o,filter,g,lfo,lg);});
  this.menuBeat=0;this.nextMenuBeat=c.currentTime+.15;
  this.menuScheduler=setInterval(()=>this.scheduleMenuScore(),100);
  this.menuStarted=true;
 }
 scheduleMenuScore(){
  if(!this.context||!this.menuStarted||this.paused||!this.menuGain)return;
  const c=this.context,beat=60/56;
  const melody=[
   [0,293.66,1.65,.20],[2,349.23,.8,.13],[3,392,.95,.15],[5,349.23,1.5,.16],
   [8,311.13,1.8,.19],[10,349.23,.85,.13],[11,415.30,1.25,.15],[13,349.23,1.6,.15],
   [16,293.66,1.5,.18],[18,261.63,.9,.14],[19,233.08,1.4,.14],[22,261.63,1.8,.15],
   [24,277.18,1.7,.18],[26,311.13,.9,.13],[27,349.23,1.4,.14],[30,293.66,2.2,.17]
  ];
  const chords=[
   [146.83,174.61,220,261.63],
   [116.54,146.83,174.61,220],
   [110,146.83,174.61,220],
   [130.81,164.81,196,233.08]
  ];
  while(this.nextMenuBeat<c.currentTime+.32){
   const b=this.menuBeat%32,bar=Math.floor(b/8),when=this.nextMenuBeat;
   if(b%8===0)chords[bar].forEach((f,i)=>this.menuScoreNote(f,when,beat*7.6,[.045,.027,.018,.009][i],'pad'));
   const note=melody.find(n=>n[0]===b);
   if(note)this.menuScoreNote(note[1],when,beat*note[2],note[3],'piano');
   if(b===0||b===16)this.menuScoreNote(55,when,beat*3.5,.11,'bass');
   this.menuBeat++;this.nextMenuBeat+=beat;
  }
 }
 menuScoreNote(freq,when,duration,volume,kind='piano'){
  const c=this.context;if(!c||!this.menuGain)return;
  const out=c.createGain();out.gain.setValueAtTime(.0001,when);
  if(kind==='piano'){
   out.gain.exponentialRampToValueAtTime(volume,when+.012);
   out.gain.exponentialRampToValueAtTime(volume*.42,when+.18);
   out.gain.exponentialRampToValueAtTime(volume*.12,when+Math.min(1.1,duration*.58));
   out.gain.exponentialRampToValueAtTime(.0001,when+duration);
  }else{
   out.gain.setValueAtTime(.0001,when);
   out.gain.linearRampToValueAtTime(volume,when+.9);
   out.gain.setTargetAtTime(.0001,when+duration*.68,.55);
  }
  const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=kind==='piano'?2350:620;filter.Q.value=.55;
  filter.connect(out);out.connect(this.menuGain);
  if(kind==='piano'){
   // Hammer-like transient gives the notes a recognizable felt-piano attack.
   const length=Math.max(1,Math.floor(c.sampleRate*.045)),buffer=c.createBuffer(1,length,c.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/length,3);
   const noise=c.createBufferSource(),ng=c.createGain(),nf=c.createBiquadFilter();noise.buffer=buffer;nf.type='bandpass';nf.frequency.value=1900;nf.Q.value=.8;ng.gain.setValueAtTime(volume*.12,when);ng.gain.exponentialRampToValueAtTime(.0001,when+.045);noise.connect(nf);nf.connect(ng);ng.connect(filter);noise.start(when);
   [1,2.003,3.009,4.02].forEach((partial,i)=>{
    const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(freq*partial,when);o.detune.setValueAtTime((i%2?1:-1)*1.5,when);
    const level=volume*[1,.29,.105,.035][i];g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(level,when+.009+i*.004);g.gain.exponentialRampToValueAtTime(.0001,when+duration*(1-i*.13));o.connect(g);g.connect(filter);o.start(when);o.stop(when+duration+.04);
   });
   const reverb=this.menuNodes[0];if(reverb)out.connect(reverb);
  }else{
   const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(freq,when);o.detune.value=-2;o.connect(filter);o.start(when);o.stop(when+duration+.1);
  }
 }
 setSoundEnabled(value){this.soundEnabled=value;if(!this.ensureContext())return;if(this.context.state==='suspended')this.context.resume();this.master.gain.setTargetAtTime(value ? 0.42 : 0,this.context.currentTime,.12);}
 start(){
  if(this.started){this.setPaused(false);return;}
  if(!this.ensureContext())return;
  const c=this.context;if(c.state==='suspended')c.resume();
  if(this.menuGain){this.menuGain.gain.cancelScheduledValues(c.currentTime);this.menuGain.gain.setTargetAtTime(.0001,c.currentTime,1.5);clearInterval(this.menuScheduler);this.menuStarted=false;setTimeout(()=>{this.menuNodes.forEach(n=>{try{if(n.stop)n.stop();}catch(_){}});this.menuNodes=[];},6500);}
  const drone=c.createOscillator(),dg=c.createGain();drone.type='sine';drone.frequency.value=39;dg.gain.value=.018;drone.connect(dg);dg.connect(this.master);drone.start();this.nodes.push(drone,dg);
  const rail=c.createOscillator(),rg=c.createGain(),rf=c.createBiquadFilter();rail.type='triangle';rail.frequency.value=48;rf.type='lowpass';rf.frequency.value=95;rg.gain.value=.025;rail.connect(rf);rf.connect(rg);rg.connect(this.master);rail.start();this.nodes.push(rail,rf,rg);
  const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const windSource=c.createBufferSource(),filter=c.createBiquadFilter(),wind=c.createGain();windSource.buffer=buffer;windSource.loop=true;filter.type='lowpass';filter.frequency.value=310;wind.gain.value=.035;windSource.connect(filter);filter.connect(wind);wind.connect(this.master);windSource.start();this.nodes.push(windSource,filter,wind);
  const gust=c.createOscillator(),gg=c.createGain();gust.frequency.value=.055;gg.gain.value=.025;gust.connect(gg);gg.connect(wind.gain);gust.start();this.nodes.push(gust,gg);
  this.started=true;this.startRailRhythm();this.startMusic();this.scheduleCarriageSounds();
 }
 startMusic(){
  if(!this.context||this.musicGain)return;
  const c=this.context;this.musicGain=c.createGain();this.musicGain.gain.value=.0001;this.musicGain.connect(this.master);this.musicGain.gain.setTargetAtTime(.34,c.currentTime,3.5);
  [55,82.41,110].forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=i===1?'triangle':'sine';o.frequency.value=hz;o.detune.value=i===2?7:-4;filter.type='lowpass';filter.frequency.value=220;g.gain.value=[.12,.045,.025][i];o.connect(filter);filter.connect(g);g.connect(this.musicGain);o.start();this.musicNodes.push(o,g,filter);});
  const pulse=c.createOscillator(),pg=c.createGain();pulse.type='sine';pulse.frequency.value=.09;pg.gain.value=.035;pulse.connect(pg);pg.connect(this.musicGain.gain);pulse.start();this.musicNodes.push(pulse,pg);
  this.musicTimer=setInterval(()=>{if(!this.paused&&Math.random()<.52){const n=[196,207.65,233.08,311.13][Math.floor(Math.random()*4)];this.tone(n,1.8,'sine',.012);}},5200);
 }
 startRailRhythm(){clearInterval(this.interval);if(this.paused||this.heartbeatMode)return;this.interval=setInterval(()=>{this.tone(92,.045,'triangle',.018);setTimeout(()=>this.tone(58,.065,'sine',.018),95);},720);}
 scheduleCarriageSounds(){if(this.ambientTimer)clearTimeout(this.ambientTimer);if(!this.started||this.paused)return;this.ambientTimer=setTimeout(()=>{if(!this.paused&&Math.random()<.48)this.carriageCreak();this.scheduleCarriageSounds();},6500+Math.random()*5000);}
 tone(freq,duration,type='sine',gain=.1){if(!this.context||this.paused)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);g.gain.setValueAtTime(.001,c.currentTime);g.gain.linearRampToValueAtTime(gain,c.currentTime+.006);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+duration+.02);}
 noiseBurst(duration=.16,gain=.035,frequency=850){if(!this.context||this.paused)return;const c=this.context,b=c.createBuffer(1,Math.floor(c.sampleRate*duration),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=frequency;f.Q.value=.7;g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);s.connect(f);f.connect(g);g.connect(this.master);s.start();s.stop(c.currentTime+duration);}
 footsteps(crouched=false){if(!this.context||this.paused)return;this.tone(crouched?105:82,.105,'sine',crouched?.055:.095);this.tone(crouched?185:145,.045,'triangle',.035);this.noiseBurst(.075,crouched?.018:.045,crouched?650:520);}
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
 setPaused(value){this.paused=value;if(!this.context)return;if(value){this.context.suspend();clearInterval(this.interval);clearInterval(this.musicTimer);clearInterval(this.menuScheduler);if(this.ambientTimer)clearTimeout(this.ambientTimer);}else{this.context.resume();if(this.menuStarted){this.nextMenuBeat=this.context.currentTime+.1;this.menuScheduler=setInterval(()=>this.scheduleMenuScore(),100);}if(this.heartbeatMode)this.heartbeat();else this.startRailRhythm();if(this.musicGain)this.musicTimer=setInterval(()=>{if(!this.paused&&Math.random()<.52)this.tone([196,207.65,233.08,311.13][Math.floor(Math.random()*4)],1.8,'sine',.012);},5200);this.scheduleCarriageSounds();}}
 fadeOut(duration=4){if(!this.context||!this.master)return;const now=this.context.currentTime;this.master.gain.cancelScheduledValues(now);this.master.gain.setTargetAtTime(.0001,now,Math.max(.08,duration/4));clearInterval(this.interval);clearInterval(this.musicTimer);clearInterval(this.menuScheduler);if(this.ambientTimer)clearTimeout(this.ambientTimer);}
 stop(){clearInterval(this.musicTimer);clearInterval(this.interval);clearInterval(this.menuScheduler);if(this.ambientTimer)clearTimeout(this.ambientTimer);if(this.context)this.context.close();this.started=false;}
}