export class AudioEngine {
 constructor(){this.context=null;this.master=null;this.nodes=[];this.interval=null;this.ambientTimer=null;this.started=false;this.paused=false;}
 start(){
  if(this.started){this.setPaused(false);return;}
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  this.context=new Ctx();const c=this.context;
  this.master=c.createGain();this.master.gain.value=.30;this.master.connect(c.destination);
  // Deep carriage resonance, a steady mechanical pulse and low rail vibration.
  const drone=c.createOscillator(),droneGain=c.createGain();drone.type='sawtooth';drone.frequency.value=43;droneGain.gain.value=.035;drone.connect(droneGain);droneGain.connect(this.master);drone.start();this.nodes.push(drone,droneGain);
  const sub=c.createOscillator(),subGain=c.createGain();sub.type='sine';sub.frequency.value=27;subGain.gain.value=.105;sub.connect(subGain);subGain.connect(this.master);sub.start();this.nodes.push(sub,subGain);
  const railOsc=c.createOscillator(),railGain=c.createGain(),railFilter=c.createBiquadFilter();
  railOsc.type='triangle';railOsc.frequency.value=54;railFilter.type='lowpass';railFilter.frequency.value=115;railGain.gain.value=.055;
  railOsc.connect(railFilter);railFilter.connect(railGain);railGain.connect(this.master);railOsc.start();this.nodes.push(railOsc,railFilter,railGain);
  // Wind buffeting the outside of the carriage.
  const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.7;
  const noise=c.createBufferSource();noise.buffer=buffer;noise.loop=true;
  const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;
  const wind=c.createGain();wind.gain.value=.105;noise.connect(filter);filter.connect(wind);wind.connect(this.master);noise.start();this.nodes.push(noise,filter,wind);
  const gust=c.createOscillator(),gustGain=c.createGain();gust.type='sine';gust.frequency.value=.075;gustGain.gain.value=.07;gust.connect(gustGain);gustGain.connect(wind.gain);gust.start();this.nodes.push(gust,gustGain);
  const lfo=c.createOscillator(),lfoGain=c.createGain();lfo.frequency.value=.13;lfoGain.gain.value=45;lfo.connect(lfoGain);lfoGain.connect(filter.frequency);lfo.start();this.nodes.push(lfo,lfoGain);
  // A soft, irregular metal rattle layered over the regular rail rhythm.
  this.started=true;
  this.interval=setInterval(()=>this.wheelClack(),540);
  this.scheduleCarriageSounds();
 }
 scheduleCarriageSounds(){
  if(this.ambientTimer)clearTimeout(this.ambientTimer);
  if(!this.started||this.paused)return;
  const wait=2600+Math.random()*3300;
  this.ambientTimer=setTimeout(()=>{
   if(!this.paused){
    const choice=Math.random();
    if(choice<.38)this.metalRattle();
    else if(choice<.72)this.carriageCreak();
    else this.distantKnock();
   }
   this.scheduleCarriageSounds();
  },wait);
 }
 tone(freq,duration,type='sine',gain=.12){
  if(!this.context||this.paused)return;
  const c=this.context,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);
  g.gain.setValueAtTime(.001,c.currentTime);g.gain.linearRampToValueAtTime(gain,c.currentTime+.008);
  g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);
  o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+duration+.02);
 }
 noiseBurst(duration=.35,gain=.08,frequency=850){
  if(!this.context||this.paused)return;
  const c=this.context,buffer=c.createBuffer(1,Math.floor(c.sampleRate*duration),c.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const source=c.createBufferSource();source.buffer=buffer;
  const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.8;
  const amp=c.createGain();amp.gain.setValueAtTime(gain,c.currentTime);amp.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);
  source.connect(filter);filter.connect(amp);amp.connect(this.master);source.start();source.stop(c.currentTime+duration);
 }
 wheelClack(){
  this.tone(72,.075,'triangle',.065);setTimeout(()=>this.tone(48,.11,'sine',.055),65);
  if(Math.random()<.36)setTimeout(()=>this.tone(115,.045,'square',.018),130);
 }
 metalRattle(){this.noiseBurst(.22,.07,1450);this.tone(930,.055,'square',.022);setTimeout(()=>this.tone(680,.08,'triangle',.025),85);}
 carriageCreak(){this.tone(185,.8,'sawtooth',.025);this.tone(192,.65,'sine',.03);this.noiseBurst(.5,.025,360);}
 distantKnock(){this.tone(95,.24,'sine',.11);setTimeout(()=>this.tone(80,.2,'sine',.075),260);setTimeout(()=>this.tone(95,.24,'sine',.08),690);}
 composterClick(){this.tone(1450,.045,'square',.07);setTimeout(()=>this.tone(820,.06,'square',.055),90);}
 paper(){this.noiseBurst(.12,.018,2400);this.tone(520,.035,'triangle',.025);this.tone(690,.045,'triangle',.018);}
 footsteps(){this.tone(68,.13,'triangle',.055);this.noiseBurst(.09,.025,380);}
 scare(){
  if(!this.context||this.paused)return;const c=this.context,now=c.currentTime;
  const hit=c.createOscillator(),hitGain=c.createGain();hit.type='sawtooth';hit.frequency.setValueAtTime(92,now);hit.frequency.exponentialRampToValueAtTime(24,now+.34);
  hitGain.gain.setValueAtTime(.34,now);hitGain.gain.exponentialRampToValueAtTime(.001,now+.42);hit.connect(hitGain);hitGain.connect(this.master);hit.start(now);hit.stop(now+.44);
  this.noiseBurst(.32,.17,1100);
  const scream=c.createOscillator(),sg=c.createGain();scream.type='square';scream.frequency.setValueAtTime(520,now);scream.frequency.exponentialRampToValueAtTime(1450,now+.11);scream.frequency.exponentialRampToValueAtTime(210,now+.48);
  sg.gain.setValueAtTime(.001,now);sg.gain.linearRampToValueAtTime(.12,now+.025);sg.gain.exponentialRampToValueAtTime(.001,now+.5);scream.connect(sg);sg.connect(this.master);scream.start(now);scream.stop(now+.52);
 }
 heartbeat(){
  if(!this.context)return;clearInterval(this.interval);
  this.interval=setInterval(()=>{this.tone(58,.22,'sine',.2);setTimeout(()=>this.tone(49,.18,'sine',.16),240);},1050);
 }
 setPaused(value){
  this.paused=value;if(!this.context)return;
  if(value){this.context.suspend();clearInterval(this.interval);if(this.ambientTimer)clearTimeout(this.ambientTimer);}
  else{this.context.resume();if(!this.interval)this.interval=setInterval(()=>this.wheelClack(),540);this.scheduleCarriageSounds();}
 }
 stop(){clearInterval(this.interval);if(this.ambientTimer)clearTimeout(this.ambientTimer);if(this.context)this.context.close();this.started=false;}
}