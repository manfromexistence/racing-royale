// Idle and redline RPM, power pulses per revolution, filter cutoff, tone and noise.
const sounds = {
  pedal:[0,0,0,750,'sine',.018],
  three_wheeler:[1250,6900,1,2100,'sawtooth',.012],
  motorcycle:[1650,14000,2,3800,'triangle',.014],
  f1:[3700,15500,3,5400,'sawtooth',.018],
  supercar:[900,8650,4,2200,'sawtooth',.022],
  sedan:[790,6200,2,780,'triangle',.008],
  suv:[675,5850,4,630,'sawtooth',.014],
  heavy_truck:[520,2450,3,380,'square',.028],
  plane:[4600,14000,5,3400,'sine',.12],
  boat:[0,0,0,650,'sine',.035],
  'zodiac-boat':[960,6200,2,1350,'triangle',.02],
  speedboat:[640,5450,4,510,'sawtooth',.032]
};
// Four-stroke firing events per crank revolution, including flat and inline engines.
function firingOrder(id) {
  if (/lamborghini/.test(id)) return 6;
  if (/audi/.test(id)) return 5;
  if (/porsche|nissan/.test(id)) return 3;
  if (/ariel-atom-3|radical/.test(id)) return 2;
  return 4;
}

export function createFleetAudio(ctx,mix) {
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),air=ctx.createGain(),band=ctx.createBiquadFilter();
  filter.type='lowpass';
  band.type='bandpass';
  band.Q.value=.52;
  gain.gain.value=air.gain.value=0;
  filter.connect(gain).connect(mix);
  band.connect(air).connect(mix);
  const cycle=ctx.createOscillator(),bass=ctx.createOscillator(),noise=ctx.createBufferSource();
  bass.type='triangle';
  const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  noise.buffer=buffer;
  noise.loop=true;
  noise.connect(band);
  cycle.connect(filter);
  bass.connect(filter);
  const upper=ctx.createOscillator(),twin=ctx.createOscillator();
  const harmonics=ctx.createGain(),rumble=ctx.createGain(),roar=ctx.createBiquadFilter();
  upper.type='sine';
  twin.type='triangle';
  harmonics.gain.value=.26;
  upper.connect(harmonics).connect(filter);
  twin.connect(harmonics);
  roar.type='lowpass';
  roar.frequency.value=190;
  rumble.gain.value=0;
  noise.connect(roar).connect(rumble).connect(mix);
  const sources=[cycle,bass,noise,upper,twin];
  const transients=new Set();
  function pulse(at,hz,level,duration,type='sine'){
    const src=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='noise')src.buffer=buffer;
    else {src.type=type;src.frequency.value=hz;}
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(.00001,at);
    envelope.gain.exponentialRampToValueAtTime(level,at+.003);
    envelope.gain.exponentialRampToValueAtTime(.00001,at+duration);
    src.connect(envelope).connect(mix);
    transients.add(src);
    src.onended=()=>{transients.delete(src);src.disconnect();envelope.disconnect();};
    src.start(at);
    src.stop(at+duration+.005);
  }
  for(const node of sources)node.start();
  let nextSplash=0,previous=0,last='',hissUntil=0,lastGear=0,nextClick=0,spool=0,lastTime=0,lastThrottle=0;
  return {
    horn(kind){
      const now=ctx.currentTime;
      if(kind==='pedal'){
        // Two brass strikes with inharmonic partials and unequal decay.
        for(const [delay,hz] of [[0,1470],[.165,1120]]){
          pulse(now+delay,hz,.19,.98);
          pulse(now+delay,hz*2.67,.078,.49);
          pulse(now+delay,hz*4.11,.036,.23);
          pulse(now+delay,0,.038,.018,'noise');
        }
      }else{
        for(const hz of [594,766])pulse(now,hz,.085,.32,'square');
      }
    },
    update(entity,keys,time) {
      const f=entity.fleet;
      const kind=entity.type==='boat'?(f?.id??'speedboat'):f?.sound;
      const spec=sounds[kind],now=ctx.currentTime;
      const speed=Math.abs(entity.speedMps??entity.speed??0);
      const throttle=keys.forward||keys.backward?1:0;
      const dt=Math.min(.25,now-lastTime);
      lastTime=now;
      if(kind!=='plane')rumble.gain.setTargetAtTime(0,now,.08);
      if(!spec){
        gain.gain.setTargetAtTime(0,now,.04);
        air.gain.setTargetAtTime(0,now,.04);
        last='';
        return;
      }
      const [idle,limit,pulses,cutoff,type,amount]=spec;
      const voice=f?.id??kind;
      if(last!==voice){cycle.type=type;last=voice;nextSplash=now;previous=speed;hissUntil=0;lastGear=0;lastThrottle=0;spool=0;nextClick=now;}
      const load=Math.min(1,speed/(kind==='zodiac-boat'?18:kind==='plane'?95:kind==='three_wheeler'?18:35)+.23*throttle);
      if(kind==='pedal'){
        gain.gain.setTargetAtTime(0,now,.012);
        band.frequency.setTargetAtTime(740,now,.05);
        air.gain.setTargetAtTime(Math.min(.047,speed*.004),now,.05);
        if(speed>.25){
          nextClick=Math.max(nextClick,now);
          while(nextClick<now+.1){
            pulse(nextClick,throttle?1550:2400,throttle ? .024 : .015,.017,'triangle');
            nextClick+=1/Math.min(38,2+speed*(throttle?1.3:2.4));
          }
        }
        return;
      }
      if(kind==='plane'){
        const demand=Math.min(1,.15+.6*throttle+.25*load+.16*(keys.up?1:0));
        spool+=(demand-spool)*(1-Math.exp(-dt*(demand>spool?1.45:.72)));
        const fan=38+spool*86;
        bass.frequency.setTargetAtTime(fan,now,.12);
        twin.frequency.setTargetAtTime(fan*1.025,now,.16);
        cycle.frequency.setTargetAtTime(510+spool*1560,now,.16);
        upper.frequency.setTargetAtTime(524+spool*1590,now,.19);
        filter.frequency.setTargetAtTime(1800+spool*2600,now,.1);
        gain.gain.setTargetAtTime(.013+.026*spool,now,.11);
        rumble.gain.setTargetAtTime(.22+spool*.6,now,.15);
        band.frequency.setTargetAtTime(340+spool*840,now,.12);
        air.gain.setTargetAtTime(.05+.22*spool,now,.1);
        return;
      }
      if(kind==='boat'){
        gain.gain.setTargetAtTime(0,now,.02);
        const stroke=Math.max(0,Math.sin(time*4.5));
        band.frequency.setTargetAtTime(340+stroke*420,now,.06);
        air.gain.setTargetAtTime(.008+.005*speed+.06*stroke*throttle,now,.08);
        if(throttle && stroke>.65 && now>=nextSplash){
          pulse(now,0,.046,.32,'noise');
          pulse(now+.09,0,.024,.21,'noise');
          nextSplash=now+1;
        }
        return;
      }
      const gear=entity.gear??0;
      if(kind==='f1'||kind==='supercar'){
        if(lastGear>0 && gear>0 && gear!==lastGear){
          pulse(now,95,.14,.11,'triangle');
          pulse(now,0,.087,.055,'noise');
          if(gear<lastGear)pulse(now+.085,0,.065,.045,'noise');
        }
        if(kind==='f1' && speed>7 && lastThrottle && !throttle)hissUntil=now+.22;
      }
      lastGear=gear;
      lastThrottle=throttle;
      const revs=entity.engineRpm>0 && entity.type==='car' ? Math.min(1,Math.max(0,(entity.engineRpm-850)/5750)) : load;
      const rpm=idle+(limit-idle)*Math.max(load*.65,revs);
      const firing=kind==='supercar'?firingOrder(f.id):pulses;
      const fundamental=rpm*firing/60;
      upper.frequency.setTargetAtTime(Math.max(1,kind==='heavy_truck'?210+load*910:fundamental*(kind==='f1'?3.7:2.02)),now,.06);
      twin.frequency.setTargetAtTime(Math.max(1,fundamental*.503),now,.065);
      cycle.frequency.setTargetAtTime(Math.max(1,rpm*firing/60),now,.07);
      bass.frequency.setTargetAtTime(Math.max(1,rpm/30),now,.09);
      filter.frequency.setTargetAtTime(kind==='heavy_truck'?460+load*980:cutoff*(.45+load),now,.075);
      const putter=kind==='three_wheeler'?1+.32*Math.sin(34*time):1;
      gain.gain.setTargetAtTime((.026+.037*load)*putter,now,.035);
      if(kind==='heavy_truck' && now>=hissUntil && previous-speed>3.5*dt && previous>1)
        hissUntil=now+.38;
      previous=speed;
      const hiss=now<hissUntil;
      band.frequency.setTargetAtTime(hiss?4400:240+rpm*.15,now,.04);
      air.gain.setTargetAtTime(hiss ? .16:amount*(.4+load),now,.045);
    },
    dispose(){
      for(const src of transients)src.stop();
      for(const node of sources){node.stop();node.disconnect();}
      for(const node of [gain,filter,air,band,harmonics,rumble,roar])node.disconnect();
    }
  };
}
