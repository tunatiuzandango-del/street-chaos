// Final in-engine cinematic. Uses the existing station and original hero sprites.
const ENDING_DURATION=11.8, ENDING_DEPARTURE=7.0;
let ending=null;
const endingNames=['BONDAR','PASHA','KLADOVKA'];
const endingEase=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function beginEnding(){
  if(state!=='play'||wave!==WAVE_COUNT||arrival||foes.length)return;
  ending={t:0,paused:false,departed:false,boarded:0};
  keys.clear();hero.atk=0;hero.jump=0;hero.hit=0;hero.queuedAttack=false;shake=0;
  document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'));
  state='ending';stopCombatBeat();beep(440,.18,'triangle');
}
function endingPose(i,t){
  const start=.55+i*.63, walk=2.8, board=.88;
  const q=t-start, x0=28-i*39;
  const k=clamp(q/walk,0,1), b=clamp((q-walk)/board,0,1);
  const x=x0+(184-x0)*k+9*b;
  const y=145-i*3+(121-(145-i*3))*endingEase(b);
  return {x,y,walking:q>=0&&q<walk+board,boarding:q>=walk&&q<walk+board,
    boarded:q>=walk+board,alpha:1-endingEase(clamp((b-.43)/.57,0,1)),step:Math.floor(Math.max(0,q)*10)%4};
}
function updateEnding(dt){
  if(!ending||ending.paused)return;
  ending.t=Math.min(ENDING_DURATION,ending.t+dt);
  ending.boarded=endingNames.filter((_,i)=>endingPose(i,ending.t).boarded).length;
  if(ending.t>=ENDING_DEPARTURE&&!ending.departed){ending.departed=true;beep(220,.55,'triangle');}
  if(ending.t>=ENDING_DURATION){if(stage===1){beginLvivIntro(hero.name,score);return;}state='win';keys.clear();beep(540,.3);}
}
function endingTrain(x,doorOpen,t){
  // Two passenger cars and locomotive, all original vector/pixel art.
  x=Math.round(x);
  const r=(a,b,w,h,c)=>rect(x+a,b,w,h,c);
  for(const car of [-204,24]){
    r(car,74,222,47,'#293942');r(car+2,76,218,40,'#42677d');
    r(car+4,77,214,3,'#b0c0bc');r(car+3,109,216,5,'#b8a26c');
    r(car+3,114,216,5,'#344c55');r(car+7,71,208,4,'#62797e');
    r(car+12,69,198,3,'#9baaa6');
    for(let i=0;i<8;i++){
      const wx=car+10+i*24;if(car===24&&wx>=165&&wx<=195)continue;
      r(wx,84,19,17,'#263e4b');r(wx+2,85,15,13,'#91afba');
      r(wx+2,85,15,2,'#c5d3cb');r(wx+9,85,1,13,'#536e7b');
      r(wx+3,88,3,8,'#7299a8');
    }
    r(car+158,83,23,33,'#243b45');
    if(!(car===24&&doorOpen)){
      r(car+159,84,21,31,'#67808b');r(car+162,87,15,13,'#a9bdba');
      r(car+169,84,1,31,'#3c535b');r(car+159,114,21,2,'#c5baa0');
    }else{
      r(car+159,84,21,31,'#202c33');r(car+160,112,19,3,'#a6a89a');r(car+162,116,17,3,'#bfc0a9');
    }
    r(car+10,121,202,3,'#272f36');
    for(const wx of [car+27,car+40,car+180,car+193]){
      r(wx-4,119,9,8,'#283039');r(wx-2,121,5,4,'#69797d');
      r(wx+(Math.floor(t*10)%2)-1,122,2,2,'#b1b4aa');
    }
  }
  // Locomotive front, cab, coupler and lights.
  r(247,104,10,9,'#343c41');r(257,77,100,44,'#2b4b60');
  r(259,74,78,5,'#a5b3ae');r(335,80,22,35,'#36596b');
  r(333,82,19,15,'#b5c8c8');r(336,83,14,11,'#486674');
  r(259,105,98,6,'#c6ae73');r(357,95,5,18,'#53696f');
  r(353,99,4,4,'#e9ddb0');r(263,83,55,3,'#678a97');
  for(let i=0;i<8;i++)r(265+i*6,91,3,10,'#203a49');
  for(const wx of [273,286,325,338]){r(wx-4,119,9,8,'#293039');r(wx-2,121,5,4,'#6d7a7b');}
}
function drawEnding(){
  const t=ending.t, departure=Math.max(0,t-ENDING_DEPARTURE);
  const l=stageCity();
  // Fixed cinematic shot; both stages use the same fictional train sequence.
  const shot=3870;
  g.drawImage(l.sky,0,0);g.drawImage(l.far,-Math.round(shot*.55),0);
  g.drawImage(l.street,-shot,0);
  // Platform and rails layered in front of the station.
  rect(0,104,W,29,'#777f7b');rect(0,112,W,2,'#484d50');rect(0,126,W,2,'#484d50');
  for(let x=0;x<W;x+=13)rect(x,111,3,18,'#928570');
  rect(0,113,W,2,'#b4b8af');rect(0,125,W,2,'#b4b8af');
  rect(0,132,W,48,'#a4a99d');rect(0,132,W,3,'#e1cda2');rect(0,135,W,1,'#777c75');
  for(let x=0;x<W;x+=26){rect(x,145,1,20,'#838e88');rect(x,165,26,1,'#87908a');}
  const trainX=Math.round(departure*27+departure*departure*29);
  endingTrain(trainX,t<6.5,departure);
  for(let i=0;i<endingNames.length;i++){
    const p=endingPose(i,t);if(p.boarded)continue;
    g.save();g.globalAlpha=p.alpha;
    if(p.boarding){g.beginPath();g.rect(0,81,W,90);g.clip();}
    else rect(p.x-12,p.y-1,24,3,'#777f78');
    sprite(endingNames[i],p.walking?1:0,p.x,p.y,1,p.walking?p.step:-1);
    g.restore();
  }
  // An unobtrusive cinematic title and closing fade; gameplay HUD is hidden.
  rect(0,0,W,17,'#1b2028');rect(0,166,W,14,'#1b2028');
  text(stage===2?'ЛЬВОВ / ВОКЗАЛ ПОДЗАМЧЕ':'ДОЛГИНЦЕВО / ЖЕЛЕЗНОДОРОЖНЫЙ ВОКЗАЛ',160,11,'#f2ddaf',7,'center');
  if(t<5.8)text('ПОСАДКА',160,175,'#f2ddaf',7,'center');
  else if(t<7)text('ВСЕ НА БОРТУ',160,175,'#f2ddaf',7,'center');
  else text('ПОЕЗД ОТПРАВЛЯЕТСЯ',160,175,'#f2ddaf',7,'center');
  if(t>10.3){g.save();g.globalAlpha=endingEase((t-10.3)/1.3);rect(0,0,W,H,'#141520');g.restore();}
  if(ending.paused){rect(89,69,142,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}
