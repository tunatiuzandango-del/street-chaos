// Final in-engine cinematic. Uses the existing station and original hero sprites.
const ENDING_DURATION=11.8, ENDING_DEPARTURE=7.0;
let ending=null;
const endingNames=['BONDAR','PASHA','KLADOVKA'];
const endingEase=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function beginEnding(){
  if(state!=='play'||wave!==WAVE_COUNT||arrival||foes.length)return;
  ending={t:0,paused:false,departed:false,boarded:0,forestEntered:0,type:stage===3?'finale3':'journey'};
  keys.clear();hero.atk=0;hero.jump=0;hero.hit=0;hero.queuedAttack=false;shake=0;
  document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'));
  state='ending';stopCombatBeat();beep(440,.18,'triangle');
}
// Play the real epilogue on demand without completing a level or awarding a win.
function beginFinalePreview(){
  const back=ending?.preview?ending.back:{state:state==='play'?'pause':state,ending};
  stopIntroBeat();stopCombatBeat();stopFinaleMusic();keys.clear();
  document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'));
  ending={type:'finale3',t:0,paused:false,preview:true,back};
  state='ending';if(sound)beep(440,.04,'triangle');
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
  if(ending.type==='finale3'){ending.t=Math.min(FINALE3_DURATION,ending.t+dt);updateFinaleMusic(ending.t);if(ending.t>=FINALE3_DURATION){stopFinaleMusic();keys.clear();if(ending.preview){const back=ending.back;ending=back.ending;state=back.state;}else state='win';}return;}
  ending.t=Math.min(ENDING_DURATION,ending.t+dt);
  if(stage===2){
    ending.forestEntered=endingNames.filter((_,i)=>forestEndingPose(i,ending.t).entered).length;
    if(ending.t>=ENDING_DURATION){start(hero.name,3,score);}
    return;
  }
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
  if(ending.type==='finale3'){drawFinale3();return;}
  if(stage===2){drawForestEnding();return;}
  const t=ending.t, departure=Math.max(0,t-ENDING_DEPARTURE);
  const l=stageCity();
  // Fixed cinematic shot of the first stage railway station.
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
  text('ДОЛГИНЦЕВО / ЖЕЛЕЗНОДОРОЖНЫЙ ВОКЗАЛ',160,11,'#f2ddaf',7,'center');
  if(t<5.8)text('ПОСАДКА',160,175,'#f2ddaf',7,'center');
  else if(t<7)text('ВСЕ НА БОРТУ',160,175,'#f2ddaf',7,'center');
  else text('ПОЕЗД ОТПРАВЛЯЕТСЯ',160,175,'#f2ddaf',7,'center');
  if(t>10.3){g.save();g.globalAlpha=endingEase((t-10.3)/1.3);rect(0,0,W,H,'#141520');g.restore();}
  if(ending.paused){rect(89,69,142,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}

// Stage 2 finale: an entirely fictional woodland, with no railway or vehicles.
let forestEndingArt=null;
function forestEndingPose(i,t){
  const q=t-.45-i*.84,k=clamp(q/7.6,0,1);
  return {x:36-i*29+ (270+i*29)*k,y:151-42*k*k,scale:1-.40*k,
    alpha:1-endingEase((k-.84)/.16),entered:k>=1,walking:q>=0&&k<1,step:Math.floor(Math.max(0,q)*9)%4};
}
function buildForestEnding(){
  const back=makeCityLayer(W,H,({r,line,poly,hash})=>{
    for(let y=0;y<104;y+=2){const k=y/104;r(0,y,W,2,'rgb('+Math.round(83+43*k)+','+Math.round(113+25*k)+','+Math.round(107+13*k)+')');}
    // Layered woodland silhouettes and the last light in the sky.
    for(let i=0;i<46;i++){const x=i*8-10,h=27+Math.round(hash(i,5)*48),base=105;poly([[x-11,base],[x,base-h],[x+13,base]],i%2?'#526b59':'#637b64');r(x-1,base-12,3,12,'#57675a');}
    r(0,104,W,76,'#526247');poly([[0,144],[95,135],[179,119],[242,105],[292,97],[316,98],[268,118],[202,145],[155,166],[0,180]],'#8b8365');
    poly([[0,149],[97,141],[183,124],[244,111],[292,102],[303,102],[262,119],[194,147],[152,169],[0,177]],'#a59a78');
    for(let i=0;i<620;i++){const x=Math.floor(hash(i,41)*W),y=105+Math.floor(hash(i,72)*75);const left= y>149?0:y>124?(149-y)*5:Math.min(290,125+(124-y)*6),right=y>149?155+(169-y)*3:y>124?195+(145-y)*3:268+(118-y)*3;const path=x>=left&&x<=right;r(x,y,1+i%3,1,path?['#93896c','#b0a180','#8b8269'][i%3]:['#46573e','#71815a','#5d7050'][i%3]);}
    const tree=(x,base,h,w,seed)=>{
      r(x-3,base-h+11,7,h-11,'#514f42');r(x-2,base-h+15,2,h-15,'#817563');
      for(let j=0;j<5;j++){const yy=base-h+j*h*.14,ww=w*(.32+j*.17);poly([[x,yy-8],[x-ww/2,yy+h*.25],[x+ww/2,yy+h*.25]],j%2?'#3c5945':'#4c684b');poly([[x,yy-6],[x-ww/2,yy+h*.25],[x-3,yy+h*.19]],'#617b52');}
      for(let j=0;j<24;j++){const xx=x+(hash(j,seed)-.5)*w*.65,yy=base-h+hash(j+40,seed)*h*.69;r(xx,yy,2,1,'#71865c');}
    };
    for(const [x,b,h,w,s] of [[9,135,116,56,2],[55,116,86,46,3],[103,112,96,45,4],[155,109,80,42,5],[198,107,94,48,6],[244,101,78,39,7],[282,99,74,37,8],[316,114,103,53,9]])tree(x,b,h,w,s);
    for(let i=0;i<70;i++){const x=Math.floor(hash(i,81)*W),y=133+Math.floor(hash(i,92)*45);if(x>193||x<13){line(x,y,x-2,y-4,'#526a43');line(x,y,x+3,y-5,'#80905f');}}
  });
  const front=makeCityLayer(W,H,({r,line,poly,hash})=>{
    // Foreground trunks partly hide the heroes as they enter the trees.
    for(const [x,b,h,w] of [[4,180,137,68],[318,180,144,78],[287,140,92,49]]){
      r(x-5,b-h,10,h,'#3b4236');r(x-3,b-h,3,h,'#675d4d');r(x+2,b-h,2,h,'#2d392f');
      for(let j=0;j<5;j++){const y=b-h+j*h*.13,ww=w*(.36+j*.16);poly([[x,y-12],[x-ww/2,y+h*.23],[x+ww/2,y+h*.23]],j%2?'#314b3b':'#3b5942');}
      for(let j=0;j<12;j++){const xx=x-12+j*2;r(xx,b-3-(j%3),4,3,'#495d3e');}
    }
    for(let i=0;i<38;i++){const x=i<19?Math.floor(hash(i,2)*35):270+Math.floor(hash(i,2)*50),y=160+Math.floor(hash(i,7)*20);r(x,y,4+i%5,3,'#42573b');line(x+2,y+1,x,y-5,'#708557');line(x+2,y+1,x+5,y-4,'#596f48');}
  });
  return {back,front};
}
function drawForestEnding(){
  const t=ending.t;
  if(!forestEndingArt)forestEndingArt=buildForestEnding();
  g.drawImage(forestEndingArt.back,0,0);
  for(let i=endingNames.length-1;i>=0;i--){
    const p=forestEndingPose(i,t);if(p.entered)continue;
    g.save();g.globalAlpha=p.alpha;g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.scale,p.scale);
    rect(-11,-1,22,3,'#5d5b47');
    sprite(endingNames[i],p.walking?1:0,0,0,1,p.walking?p.step:-1);
    g.restore();
  }
  g.drawImage(forestEndingArt.front,0,0);
  rect(0,0,W,17,'#1b2028');rect(0,166,W,14,'#1b2028');
  text('ЛЬВОВ / ЛЕС',160,11,'#f2ddaf',8,'center');
  if(t>10.3){g.save();g.globalAlpha=endingEase((t-10.3)/1.3);rect(0,0,W,H,'#141520');g.restore();}
  if(ending.paused){rect(89,69,142,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}
