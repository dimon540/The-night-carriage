export class AudioEngine {
 constructor(){this.context=null;this.master=null;this.nodes=[];this.interval=null;this.started=false;this.paused=false;}
 start(){
  if(this.started){this.setPaused(false);return;}
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  this.context=new Ctx();const c=this.context;this.master=c.createGain();this.master.gain.value=.22;this.master.connect(c.destination);
  const drone=c.createOscillator(),droneGain=c.createGain();drone.type='sawtooth';drone.frequency.value=43;droneGain.gain.value=.055;drone.connect(droneGain);droneGain.connect(this.master);drone.start();this.nodes.push(drone,droneGain);
  const sub=c.createOscillator(),subGain=c.createGain();sub.type='sine';sub.frequency.value=27;subGain.gain.value=.12;sub.connect(subGain);subGain.connect(this.master);sub.start();this.nodes.push(sub,subGain);
  const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.22;
  const noise=c.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=430;const wind=c.createGain();wind.gain.value=.12;noise.connect(filter);filter.connect(wind);wind.connect(this.master);noise.start();this.nodes.push(noise,filter,wind);
  const lfo=c.createOscillator(),lfoGain=c.createGain();lfo.frequency.value=.13;lfoGain.gain.value=90;lfo.connect(lfoGain);lfoGain.connect(filter.frequency);lfo.start();this.nodes.push(lfo,lfoGain);
  this.started=true;this.interval=setInterval(()=>this.wheelClack(),620);
 }
 tone(freq,duration,type='sine',gain=.12){
  if(!this.context||this.paused)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+duration);
 }
 wheelClack(){this.tone(68,.09,'triangle',.08);this.tone(42,.14,'sine',.06);}
 composterClick(){this.tone(1450,.045,'square',.07);setTimeout(()=>this.tone(820,.06,'square',.055),90);}
 paper(){this.tone(520,.035,'triangle',.025);this.tone(690,.045,'triangle',.018);}
 scare(){if(!this.context||this.paused)return;const c=this.context,now=c.currentTime;const hit=c.createOscillator(),hitGain=c.createGain();hit.type='sawtooth';hit.frequency.setValueAtTime(92,now);hit.frequency.exponentialRampToValueAtTime(24,now+.34);hitGain.gain.setValueAtTime(.34,now);hitGain.gain.exponentialRampToValueAtTime(.001,now+.42);hit.connect(hitGain);hitGain.connect(this.master);hit.start(now);hit.stop(now+.44);const scream=c.createOscillator(),sg=c.createGain();scream.type='square';scream.frequency.setValueAtTime(520,now);scream.frequency.exponentialRampToValueAtTime(1450,now+.11);scream.frequency.exponentialRampToValueAtTime(210,now+.48);sg.gain.setValueAtTime(.001,now);sg.gain.linearRampToValueAtTime(.12,now+.025);sg.gain.exponentialRampToValueAtTime(.001,now+.5);scream.connect(sg);sg.connect(this.master);scream.start(now);scream.stop(now+.52);const n=c.createBufferSource(),buf=c.createBuffer(1,Math.floor(c.sampleRate*.32),c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);n.buffer=buf;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=650;const ng=c.createGain();ng.gain.setValueAtTime(.001,now);ng.gain.linearRampToValueAtTime(.17,now+.018);ng.gain.exponentialRampToValueAtTime(.001,now+.3);n.connect(f);f.connect(ng);ng.connect(this.master);n.start(now);n.stop(now+.32);}
 heartbeat(){if(!this.context)return;clearInterval(this.interval);this.interval=setInterval(()=>{this.tone(58,.22,'sine',.2);setTimeout(()=>this.tone(49,.18,'sine',.16),240);},1050);}
 setPaused(value){this.paused=value;if(!this.context)return;if(value)this.context.suspend();else this.context.resume();}
 stop(){clearInterval(this.interval);if(this.context)this.context.close();this.started=false;}
}
