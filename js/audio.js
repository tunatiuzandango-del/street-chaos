function beep(freq=110,d=.08,type='square'){if(!sound)return;try{audio ||=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();let o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.55,audio.currentTime+d);a.gain.setValueAtTime(.035,audio.currentTime);a.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(a);a.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}

/* Original 92 BPM dark hip-hop instrumental for the apartment cinematic.
   All sounds synthesized locally; no recordings, external files or network. */
const INTRO_BEAT_STEP=60/92/4;
let introBeatBus=null,introBeatIndex=-1,introBeatNoise=null,introBeatContext=null;
function introBeatInRoom(t){return t<4.8||(t>=8.25&&t<12.8);}
function stopIntroBeat(){
  if(introBeatBus){try{introBeatBus.gain.cancelScheduledValues(audio.currentTime);introBeatBus.gain.setValueAtTime(0,audio.currentTime);introBeatBus.disconnect();}catch{}}
  introBeatBus=null;introBeatIndex=-1;
}
function introBeatTone(time,dur,from,to,volume,type='sine',bus=introBeatBus){
  const o=audio.createOscillator(),v=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(from,time);o.frequency.exponentialRampToValueAtTime(to,time+dur);
  v.gain.setValueAtTime(.0001,time);v.gain.linearRampToValueAtTime(volume,time+.006);
  v.gain.exponentialRampToValueAtTime(.0001,time+dur);
  o.connect(v);v.connect(bus);o.start(time);o.stop(time+dur+.01);
}
function introBeatPerc(time,dur,volume,frequency,type,bus=introBeatBus){
  if(!introBeatNoise||introBeatContext!==audio){
    const n=audio.createBuffer(1,Math.floor(audio.sampleRate*.30),audio.sampleRate),data=n.getChannelData(0);
    let seed=1297;for(let j=0;j<data.length;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[j]=seed/2147483648-1;}
    introBeatNoise=n;introBeatContext=audio;
  }
  const s=audio.createBufferSource(),filter=audio.createBiquadFilter(),v=audio.createGain();
  s.buffer=introBeatNoise;filter.type=type;filter.frequency.value=frequency;
  v.gain.setValueAtTime(volume,time);v.gain.exponentialRampToValueAtTime(.0001,time+dur);
  s.connect(filter);filter.connect(v);v.connect(bus);s.start(time);s.stop(time+dur+.01);
}
function updateIntroBeat(t){
  if(!sound||!introBeatInRoom(t)){stopIntroBeat();return;}
  try{
    if(!audio||audio.state!=='running')return;
    const step=Math.floor(t/INTRO_BEAT_STEP+1e-7);
    if(!introBeatBus){introBeatBus=audio.createGain();introBeatBus.gain.value=.47;introBeatBus.connect(audio.destination);introBeatIndex=-1;}
    if(step===introBeatIndex)return;
    introBeatIndex=step;
    const s=step%16,bar=Math.floor(step/16)%4,now=audio.currentTime+.006;
    if([0,3,6,10,14].includes(s))introBeatTone(now,.16,145,42,.43);
    if(s===4||s===12){introBeatPerc(now,.16,.24,1400,'bandpass');introBeatTone(now,.075,175,85,.10,'triangle');}
    if(s%2===0||s===7||s===15)introBeatPerc(now,s===14?.09:.045,s%4===0?.095:.052,6900,'highpass');
    if([0,3,6,8,10,14].includes(s)){
      const roots=[46.25,41.2,43.65,38.89],hz=roots[bar]*(s===14?1.5:1);
      introBeatTone(now,.26,hz,hz*.99,.22,'triangle');
    }
    if([0,6,11].includes(s)){
      const root=[138.59,123.47,130.81,116.54][bar];
      introBeatTone(now,.19,root,root*.995,.045,'triangle');
      introBeatTone(now,.20,root*1.498,root*1.49,.027,'triangle');
    }
  }catch{stopIntroBeat();}
}

/* Original 104 BPM fight instrumental: syncopated drums, low bass, dark synth hook. */
const COMBAT_BEAT_STEP=60/104/4;
let combatBeatBus=null,combatBeatIndex=-1;
function stopCombatBeat(){
  if(combatBeatBus){try{combatBeatBus.gain.cancelScheduledValues(audio.currentTime);combatBeatBus.gain.setValueAtTime(0,audio.currentTime);combatBeatBus.disconnect();}catch{}}
  combatBeatBus=null;combatBeatIndex=-1;
}
function updateCombatBeat(t){
  if(!sound||state!=='play'){stopCombatBeat();return;}
  try{
    if(!audio||audio.state!=='running')return;
    const step=Math.floor(t/COMBAT_BEAT_STEP+1e-7);
    if(!combatBeatBus){combatBeatBus=audio.createGain();combatBeatBus.gain.value=.32;combatBeatBus.connect(audio.destination);combatBeatIndex=-1;}
    if(step===combatBeatIndex)return;
    combatBeatIndex=step;
    const s=step%16,bar=Math.floor(step/16)%8,now=audio.currentTime+.006,bus=combatBeatBus;
    const kicks=bar%2?[0,3,7,10,13,15]:[0,2,6,8,11,14];
    if(kicks.includes(s)){introBeatTone(now,.13,154,43,.48,'sine',bus);introBeatTone(now,.035,98,55,.09,'triangle',bus);}
    if(s===4||s===12){introBeatPerc(now,.12,.30,1750,'bandpass',bus);introBeatTone(now,.065,185,105,.12,'triangle',bus);}
    if(s%2===0||s===7||s===11||s===15)introBeatPerc(now,s===14?.105:.035,s%4===0?.10:.058,7200,'highpass',bus);
    if(s===15&&bar%2)introBeatPerc(now+COMBAT_BEAT_STEP*.5,.025,.045,8200,'highpass',bus);
    const root=[41.20,41.20,36.71,38.89,41.20,49.00,36.71,38.89][bar];
    if(kicks.includes(s)){const hz=root*(s===15?1.5:1);introBeatTone(now,.21,hz,hz*.995,.31,'sine',bus);introBeatTone(now,.14,hz*2,hz*1.98,.055,'triangle',bus);}
    if([0,5,10,14].includes(s)){const hz=root*4*[1,1.1892,1.4983,1.3348][[0,5,10,14].indexOf(s)];introBeatTone(now,.15,hz,hz*.997,.075,'triangle',bus);introBeatTone(now,.11,hz*2,hz*1.99,.022,'triangle',bus);}
  }catch{stopCombatBeat();}
}

/* Original orchestral-style synthesized epilogue, no external recordings.
   Major-key horn/strings motif, minor-coloured memory scene, bright reprise. */
const FINALE_BEAT=60/100;
let finaleBus=null,finaleNote=-1;
function stopFinaleMusic(){
 if(finaleBus){try{finaleBus.gain.cancelScheduledValues(audio.currentTime);finaleBus.gain.setValueAtTime(0,audio.currentTime);finaleBus.disconnect();}catch{}}
 finaleBus=null;finaleNote=-1;
}
function finaleTone(t,d,midi,amp,type,bus,attack=.045){
 const o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+attack);v.gain.setValueAtTime(amp*.72,t+d*.65);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(v);v.connect(bus);o.start(t);o.stop(t+d+.015);
}
function updateFinaleMusic(t){
 if(!sound||state!=='ending'||ending?.type!=='finale3'||ending.paused||t>=FINALE3_DURATION){stopFinaleMusic();return;}
 try{
  if(!audio||audio.state!=='running')return;
  if(!finaleBus){finaleBus=audio.createGain();finaleBus.gain.value=.38;finaleBus.connect(audio.destination);finaleNote=-1;}
  finaleBus.gain.value=.38*(t>FINALE3_DURATION-2?clamp((FINALE3_DURATION-t)/2,0,1):1);
  const step=Math.floor(t/(FINALE_BEAT/2)+1e-7);if(step===finaleNote)return;finaleNote=step;
  const s=step%8,bar=Math.floor(step/8),now=audio.currentTime+.008;
  const dark=t>=12&&t<17,rock=t>=36;
  const chords=dark?[[50,53,57],[46,50,53],[48,51,55],[45,48,52]]:[[50,54,57],[47,50,54],[43,47,50],[45,49,52]];
  const chord=chords[bar%4],root=chord[0];
  if(s%2===0)finaleTone(now,.49,root-12,.15,'triangle',finaleBus,.018);
  if(s===0||s===4)for(const n of chord){finaleTone(now,1.12,n,.045,'triangle',finaleBus,.09);finaleTone(now,1.10,n+12,.017,'sine',finaleBus,.12);}
  const melody=dark?[69,65,62,60,65,62,60,57]:[69,71,74,78,76,74,71,69];
  if([0,2,3,4,6].includes(s)){const n=melody[(s+bar*2)%8];finaleTone(now,s===0?.56:.25,n,.09,rock?'sawtooth':'triangle',finaleBus,.025);finaleTone(now,.23,n-12,.035,'triangle',finaleBus,.02);}
  if(s===0||s===4)introBeatTone(now,.18,rock?125:95,35,.27,'sine',finaleBus);
  if(s===2||s===6)introBeatPerc(now,.12,.12,rock?2100:950,'bandpass',finaleBus);
  if(rock&&s%2===0)introBeatPerc(now,.045,.055,6900,'highpass',finaleBus);
 }catch{stopFinaleMusic();}
}
