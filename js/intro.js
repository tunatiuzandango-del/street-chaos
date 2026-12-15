// Original in-engine opening, inspired by the supplied room photograph.
const INTRO_DURATION=13.4, INTRO_NAMES=['BONDAR','PASHA','KLADOVKA'];
let intro=null,introRoom=null,introHall=null;
function beginIntro(name){stage=1;stopIntroBeat();stopCombatBeat();stopFinaleMusic();intro={t:0,paused:false,name,knocks:0};ending=null;state='intro';keys.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'));beep(280,.09,'triangle');}
function updateIntro(dt){
  if(!intro||intro.paused)return;
  if(intro.level===2){updateLvivIntro(dt);return;}
  intro.t=Math.min(INTRO_DURATION,intro.t+dt);
  updateIntroBeat(intro.t);
  const knocks=[5.2,5.65,6.1,7.0,7.38,7.76];
  while(intro.knocks<knocks.length&&intro.t>=knocks[intro.knocks]){intro.knocks++;beep(58,.12,'triangle');}
  if(intro.t>=INTRO_DURATION){const name=intro.name;intro=null;start(name);}
}
function introPoly(points,col){g.fillStyle=col;g.beginPath();g.moveTo(...points[0]);for(let j=1;j<points.length;j++)g.lineTo(...points[j]);g.closePath();g.fill();}
function buildIntroRoom(){
  return makeCityLayer(W,H,({r,line,poly,label,hash})=>{
    // Grey walls, geometric panels, textured white ceiling, window and blinds.
    r(0,0,W,H,'#666d70');poly([[0,0],[320,0],[320,26],[214,43],[0,37]],'#c0bfb0');
    for(let y=2;y<37;y+=7){line(0,y,214,y+5,'#a9aaa1');for(let x=4;x<214;x+=22){line(x,y,x+9,y+3,'#b4b4aa');line(x+9,y+3,x+15,y,'#d1cfc1');}}
    poly([[214,43],[320,26],[320,145],[214,115]],'#454b50');line(0,37,214,43,'#d1cfc0');line(214,43,319,26,'#d0ccba');
    r(15,47,151,72,'#b0b2a8');r(19,50,143,65,'#d3d3c3');
    for(let j=0;j<3;j++){const x=23+j*46;r(x,54,42,57,'#9faeb0');for(let y=55;y<111;y+=3){r(x,y,42,1,'#e0ddca');r(x,y+1,42,1,'#b5b8b0');}r(x+20,54,1,57,'#a3a69e');}
    r(12,115,158,4,'#d1cdbb');r(21,119,122,15,'#777e7c');for(let x=24;x<141;x+=7)r(x,121,3,12,'#a9aaa0');
    for(const [x,y,col] of [[234,50,'#d5d4c9'],[251,37,'#d6d5ca'],[250,64,'#b9bbb3'],[233,77,'#b0b3ad'],[217,65,'#353f46'],[251,91,'#828a87'],[267,51,'#d9d8cd']]){
      poly([[x,y-11],[x+8,y-5],[x+8,y+6],[x,y+12],[x-8,y+6],[x-8,y-5]],col);
    }
    // Small racing circuit poster and wall-mounted router.
    r(286,43,24,47,'#24292c');r(287,44,22,45,'#363b40');
    for(let y=48;y<84;y+=9){line(289,y,296,y+3,'#9d9f99');line(296,y+3,301,y-1,'#9d9f99');line(301,y-1,306,y+3,'#9d9f99');}
    r(258,96,12,4,'#20272b');line(259,96,254,88,'#20272b');line(267,96,271,86,'#20272b');
    // Television, PC tower, stand, keyboard and speakers.
    r(223,99,39,32,'#20262c');r(225,101,35,27,'#586e78');line(225,102,258,115,'#6e8389');
    r(240,131,5,3,'#272b2c');r(211,134,101,5,'#3e4140');r(216,139,4,22,'#333b3c');r(306,139,4,22,'#333b3c');
    r(271,105,28,32,'#22282e');r(275,108,19,26,'#30363c');for(let y=114;y<131;y+=10){r(280,y,9,8,'#181f26');r(282,y+2,5,4,'#454f58');}r(294,109,2,2,'#a4c98c');
    r(206,114,12,20,'#353e43');r(209,117,6,6,'#242c33');r(209,125,6,6,'#242c33');
    // Warm carpet, sofa and armchair, in the original room's muted burgundy palette.
    poly([[0,137],[214,120],[320,145],[320,180],[0,180]],'#514b43');
    poly([[20,151],[242,142],[285,178],[0,178]],'#88745f');
    for(let i=0;i<7;i++){line(15+i*6,154+i*3,250+i*4,148+i*3,i%2?'#afa081':'#625d50');}
    r(7,103,62,38,'#68545b');r(11,107,54,29,'#8a7477');r(9,133,66,10,'#54474e');r(4,128,12,17,'#675961');
    r(68,94,42,48,'#403b42');r(73,98,34,34,'#986674');r(74,102,5,27,'#c19190');r(64,129,52,14,'#51454d');
    r(123,105,66,33,'#69565b');r(126,108,60,26,'#8a6d71');r(119,132,74,12,'#50454b');
    for(const x of [12,82,133,180])r(x,144,4,6,'#363334');
    r(3,153,23,20,'#b4b3a3');for(let x=5;x<25;x+=4)r(x,154,2,18,'#888e86');
    r(115,158,83,8,'#8d616a');r(118,166,3,10,'#413b3b');r(191,166,3,10,'#413b3b');
    for(let i=0;i<22;i++){const x=120+Math.floor(hash(i,7)*70),y=159+Math.floor(hash(i,8)*5);r(x,y,3,1,'#b18a85');}
  });
}
function buildIntroHall(){
  return makeCityLayer(W,H,({r,line,poly,label,hash})=>{
    r(0,0,W,H,'#686b65');poly([[0,0],[320,0],[264,31],[65,31]],'#a09d8d');
    poly([[0,180],[0,112],[65,92],[264,92],[320,121],[320,180]],'#77746a');
    for(let y=125;y<180;y+=9)line(0,y,319,y,'#555954');
    for(let x=-80;x<400;x+=35)line(160+(x-160)*.35,112,x,179,'#60615a');
    r(0,72,320,40,'#65766c');r(0,72,320,2,'#93968a');
    r(202,25,91,122,'#363b3c');r(207,29,81,114,'#694e43');r(211,34,73,106,'#825e4c');
    r(215,38,64,45,'#75513f');r(215,88,64,45,'#75513f');
    r(215,38,64,2,'#a57c60');r(215,88,64,2,'#a57c60');
    r(220,72,4,4,'#343c3b');r(218,91,12,3,'#c0b68f');r(220,94,3,8,'#554b43');
    r(232,43,20,8,'#b6b0a0');label('17',242,49,6,'#363b3b');
    r(10,33,41,71,'#424b4b');r(14,37,33,65,'#8c8c79');r(30,37,2,65,'#565d59');
    for(let j=0;j<5;j++){r(0,147+j*6,54-j*6,5,'#8d8d80');r(0,151+j*6,54-j*6,1,'#4c5552');}
    r(83,13,39,5,'#3f4847');r(87,14,31,3,'#e0d7ae');r(69,40,15,24,'#4c5653');r(72,43,9,18,'#78847c');
    for(let i=0;i<35;i++){const x=Math.floor(hash(i,1)*320),y=33+Math.floor(hash(i,2)*75);if(x<190)r(x,y,1,1,'#7b8075');}
  });
}
function introBottle(x,y,angle=0){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
  rect(-2,-9,5,10,'#6d5529');rect(-1,-13,3,5,'#715a2d');rect(-1,-14,3,2,'#a8a28a');rect(-2,-6,5,4,'#c6b37a');rect(-1,-9,1,9,'#a88a48');g.restore();
}
function introSmoke(x,y,t){
  for(let i=0;i<5;i++){const k=(t*.75+i*.19)%1;g.save();g.globalAlpha=(1-k)*.35;rect(x+Math.sin(k*6+i)*4,y-k*18,2+k*4,2+k*3,'#d4d7ce');g.restore();}
}
function introSeated(name,x,y,dir,i,t,stand,armed){
  // Reuse authentic unarmed frames, compressed lower body while seated.
  const sit=1-stand,base=y-stand*12;
  g.save();g.translate(x,base);g.scale(dir,1);
  if(armed){g.scale(dir,1);sprite(name,0,0,0,dir);g.restore();return;}
  const im=name==='KLADOVKA'?kladovkaAtlas:imgs[name]?.[0];
  const scale=heroVisualScale(name,armedImgs[name]);
  if(im&&im.complete&&im.naturalWidth){
    g.scale(scale.x,scale.y);
    if(sit>.02){
      // Upper body stays at the original scale, legs bend in front of the seat.
      if(name==='KLADOVKA')g.drawImage(im,0,0,64,44,-32,-55,64,44);
      else g.drawImage(im,0,0,64,44,-32,-55,64,44);
      const pants=i===0?'#9d8d69':i===1?'#454954':'#353b44';
      rect(-12,-15,13,9,pants);rect(-9,-8,17,5,pants);rect(3,-4,8,3,'#242b30');
      rect(-2,-12,12,8,pants);rect(8,-5,8,5,pants);rect(8,0,12,3,'#2b3035');
    }else if(name==='KLADOVKA')g.drawImage(im,0,0,64,64,-32,-60,64,64);
    else g.drawImage(im,-32,-60,64,64);
  }
  g.restore();
  if(t<4.8){
    const sip=Math.max(0,Math.sin(t*2.25+i*1.9))>.45;
    const bx=x+dir*(sip?12:17),by=base-(sip?34:17);
    introBottle(bx,by,sip?-.38*dir:0);
    const sx=x-dir*5,sy=base-41;
    rect(sx,sy,5,1,'#dedacf');rect(sx+4,sy,1,1,'#df9053');introSmoke(sx+4,sy,t+i*.29);
  }
}
function drawIntroRoom(t,after){
  if(!introRoom)introRoom=buildIntroRoom();g.drawImage(introRoom,0,0);
  const stand=after?clamp((t-8.5)/.65,0,1):0;
  const armed=after&&t>=10.7;
  const positions=[[43,143,1],[92,145,1],[160,144,-1]];
  for(let i=0;i<3;i++){const [x,y,dir]=positions[i];introSeated(INTRO_NAMES[i],x,y,dir,i,t,stand,armed);}
  // Low foreground table with bottles and ashtray.
  rect(110,150,82,5,'#6d5053');rect(115,155,4,8,'#3e393b');rect(184,155,4,8,'#3e393b');
  rect(148,147,12,3,'#777b76');rect(151,148,6,1,'#c4c1ad');
  if(!after){introBottle(120,150);introBottle(179,150);}
  else if(t<9.65){for(let i=0;i<3;i++){const k=clamp((t-8.55-i*.13)/.9,0,1);introBottle(positions[i][0]+(35+i*5)*k,113+51*k-31*Math.sin(k*Math.PI),k*5);}}
  else {for(let i=0;i<3;i++){rect(80+i*25,167,6,2,'#696c43');rect(83+i*25,165,2,2,'#9f956a');}}
}
function drawIntroHall(t){
  if(!introHall)introHall=buildIntroHall();
  const hit=[5.2,5.65,6.1,7,7.38,7.76].some(n=>t>=n&&t<n+.10);
  g.save();if(hit)g.translate(Math.sin(t*100)*1.4,0);g.drawImage(introHall,0,0);
  const bodies=[[108,145,1],[155,150,1],[199,143,1]];
  for(let i=0;i<3;i++){const [x,y,dir]=bodies[i];rect(x-12,y,24,2,'#484e4b');sheetSprite('SOLDIER',i===2&&hit?3:0,x,y,dir,50/57,1,-1,false);}
  if(hit){text('ТУК!',211,65,'#e1d3ae',10,'center');}
  g.restore();
}
function drawIntro(){
  if(intro.level===2){drawLvivIntro();return;}
  const t=intro.t,after=t>=8.25;
  if(t<4.8||after)drawIntroRoom(t,after);else drawIntroHall(t);
  rect(0,0,W,15,'#1b2028');rect(0,174,W,6,'#1b2028');
  text(t<4.8?'КРИВОЙ РОГ / КВАРТИРА':after?'STREET CHAOS':'ПОДЪЕЗД',160,10,'#e5d7b6',8,'center');
  const fade=t<.4?1-t/.4:t>12.8?clamp((t-12.8)/.6,0,1):0;
  if(fade>0){g.save();g.globalAlpha=fade;rect(0,0,W,H,'#141520');g.restore();}
  if(intro.paused){rect(90,69,140,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}
