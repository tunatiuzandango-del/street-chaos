function attack(kind,buffer=false){
  if(state!=='play'||hero.hit>0)return;
  const p=hero;
  if(p.atk>0){if(buffer&&kind==='punch'&&p.kind==='punch')p.queuedAttack=true;return;}
  if(kind==='jump'){if(p.jump<=0){p.jump=.65;beep(240,.1)}return;}
  if(kind==='kick'&&p.name==='KLADOVKA'&&p.jump>0)return;
  if(kind==='special'&&p.energy<SPECIAL_COST)return;
  if(kind==='special')p.energy-=SPECIAL_COST;
  if(kind==='punch'){
    p.combo=p.comboWindow>0?p.comboNext:0;p.comboNext=(p.combo+1)%3;p.comboWindow=.85;
  }else{p.combo=0;p.comboNext=0;p.comboWindow=0;}
  p.queuedAttack=false;p.kind=kind;p.attackLength=kind==='kick'?(p.name==='KLADOVKA'?HEADSPIN_DURATION:.42):kind==='special'?.55:.27;
  p.atk=p.attackLength;p.hitDone=false;if(isHeadspin(p)){p.spinHit=0;p.jump=0;}beep(kind==='kick'?145:90,.09);
}
function burst(x,y,col){for(let i=0;i<8;i++)particles.push({x,y,vx:(Math.random()-.5)*85,vy:(Math.random()-.7)*65,t:.25+Math.random()*.2,col})}
function strike(){let p=hero, kind=p.kind, spin=p.name==='KLADOVKA'&&kind==='kick',range=kind==='special'?63:kind==='kick'?43:HERO_CONFIG[p.name].weaponReach;let dmg=spin?HEADSPIN_DAMAGE:HERO_CONFIG[p.name].weaponDamage+(kind==='kick'?7:kind==='special'?20:0);for(const e of foes){if(e.hp<=0||e.arriving)continue;let dx=e.x-p.x;if(spin?((dx/43)**2+((e.y-p.y)/26)**2<=1):(Math.abs(e.y-p.y)<(kind==='special'?35:17)&&Math.abs(dx)<range&&(kind==='special'||dx*p.dir>-8))){e.hp=Math.max(0,e.hp-dmg);if(e.boss)triggerBossQuip(e);e.hit=.25;e.x+=spin?(dx>=0?4:-4):p.dir*10;burst(e.x,e.y-26,'#ffce78');beep(60,.09,'sawtooth');shake=.09;if(!spin)p.energy=Math.min(100,p.energy+9);if(!e.hp){if(e.civilian)civilianDefeated(e);e.dead=.45;score+=e.boss?500:100;if(Math.random()<.45||e.boss)drops.push({x:e.x,y:e.y,t:9})}}}}
