// Original fictional epilogue. No real border route or geographic reconstruction.
const FINALE3_DURATION=43;
const FINALE3_SCENES=[['ascent',0,6],['sunrise',6,12],['memory',12,17],['future',17,21],['gt3',21,26],['family',26,31],['lawn',31,36],['concert',36,43]];
const finaleArt={};
// Separate transparent character sprite atlases, six 64x64 frames each.
const finaleFamilySprites={wife:new Image(),daughter:new Image()};
finaleFamilySprites.wife.src='assets/finale/wife.png?v=0.18.5';
finaleFamilySprites.daughter.src='assets/finale/daughter.png?v=0.18.5';
function f3familySprite(name,frame,x,y,dir=1,scale=1){
 const im=finaleFamilySprites[name];
 if(!im.complete||!im.naturalWidth){f3familyPerson(x,y,name==='daughter',0);return;}
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*scale,scale);
 g.drawImage(im,frame*64,0,64,64,-32,-60,64,64);g.restore();
}
function f3familyWalk(t){return [3,5,4,5][Math.floor(t*7)%4];}
function finaleScene(t){return FINALE3_SCENES.find(s=>t<s[2])||FINALE3_SCENES[FINALE3_SCENES.length-1];}
function f3poly(points,col){g.fillStyle=col;g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath();g.fill();}
function f3line(x,y,x2,y2,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}
function f3disk(x,y,r,col){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));rect(x-w,y+j,w*2+1,1,col);}}
function f3cache(key,draw){return finaleArt[key]||(finaleArt[key]=makeCityLayer(W,H,draw));}
function f3hero(name,x,y,dir,scale=1,walk=-1){
 const im=name==='KLADOVKA'?kladovkaAtlas:imgs[name]?.[walk<0?0:(walk%2?1:2)];
 const k=heroVisualScale(name,armedImgs[name]);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*k.x*scale,k.y*scale);
 if(im&&im.complete&&im.naturalWidth){
  if(name==='KLADOVKA'){const idx=walk<0?0:[1,8,2,8][walk%4];g.drawImage(im,idx%3*64,Math.floor(idx/3)*64,64,64,-32,-60,64,64);}
  else {const art=walk<0?im:walkSprite(im,0,0,64,64,walk%4)||im;g.drawImage(art,-32,-60,64,64);}
 }else{rect(-6,-43,12,13,'#c49472');rect(-12,-30,24,20,'#484f56');rect(-8,-10,6,11,'#363c46');rect(3,-10,6,11,'#363c46');}
 g.restore();
}
function f3sign(x,y,labelText,cross){
 rect(x-2,y-2,4,28,'#686d66');rect(x-1,y-2,1,28,'#b6b8a3');
 rect(x-31,y-17,62,19,'#2f4d62');rect(x-29,y-15,58,15,'#e9e7d0');rect(x-28,y-14,56,13,'#3f6682');
 g.font='bold 8px monospace';g.textAlign='center';g.fillStyle='#fff4d9';g.fillText(labelText,x,y-4);
 if(cross)f3line(x-28,y-1,x+28,y-15,'#c65048',3);
}
function f3mountainArt(){
 return f3cache('mountain',({r,poly,line,hash})=>{
  for(let y=0;y<180;y+=2)r(0,y,W,2,'rgb('+Math.round(95+y*.60)+','+Math.round(145+y*.40)+','+Math.round(175+y*.23)+')');
  for(let i=0;i<7;i++){const x=i*64-38,h=48+hash(i,3)*40;poly([[x-65,105],[x,105-h],[x+79,105]],'#8199a3');poly([[x,105-h],[x+79,105],[x+15,105]],'#607c88');poly([[x,105-h],[x-16,105-h+20],[x-2,105-h+14],[x+16,105-h+24]],'#d5ded5');}
  poly([[0,122],[62,110],[130,99],[200,92],[257,72],[320,77],[320,180],[0,180]],'#788361');
  poly([[0,148],[69,132],[132,120],[199,107],[257,88],[320,91],[320,105],[258,104],[205,124],[140,137],[68,150],[0,167]],'#c4b696');
  for(let i=0;i<620;i++){let x=hash(i,19)*W,y=91+hash(i,23)*89;if(y>151-x*.18){r(x,y,2+i%4,1,['#8b8d6e','#adab87','#657456','#d0c19d'][i%4]);}}
  for(let i=0;i<25;i++){const x=hash(i,5)*W,y=152+hash(i,6)*25;r(x,y,3,1,'#c8c395');line(x,y,x-2,y-6,'#687c4a');line(x,y,x+3,y-4,'#8b9b58');}
 });
}
function f3ascent(t){
 g.drawImage(f3mountainArt(),0,0);
 f3sign(113,122,'УКРАИНА',true);f3sign(222,98,'РУМУНИЯ',false);
 for(let i=2;i>=0;i--){let k=clamp((t-i*.24)/5.5,0,1),x=17-i*27+264*k,y=155-x*.18;
  rect(x-10,y,20,2,'#827b65');f3hero(endingNames[i],x,y,1,.78,k<1?Math.floor(t*10)%4:-1);}
}
function f3sunArt(){
 return f3cache('sun',({r,line,poly,hash})=>{
  for(let y=0;y<180;y+=2)r(0,y,W,2,'rgb('+Math.round(116+y*.55)+','+Math.round(181+y*.26)+','+Math.round(209-y*.03)+')');
  for(let j=-20;j<=20;j++){let w=Math.sqrt(400-j*j);r(245-w,43+j,2*w+1,1,'#fff1a7');}
  for(const [x,y] of [[18,38],[130,25],[285,55]]){poly([[x-20,y+5],[x-13,y],[x,y-3],[x+9,y+1],[x+27,y+5]],'#e1ebe1');}
  poly([[0,100],[45,70],[95,93],[138,75],[195,94],[250,73],[320,89],[320,180],[0,180]],'#91b57c');
  poly([[0,115],[75,91],[130,106],[180,88],[233,108],[320,96],[320,180],[0,180]],'#a1bc76');
  for(let i=0;i<9;i++){let x=i*43-24;poly([[x,115],[x+34,111],[x+99,180],[x+12,180]],['#78a155','#d7c47b','#a0b76a','#c0b36f'][i%4]);}
  poly([[0,161],[117,147],[191,125],[255,112],[320,113],[320,119],[257,121],[194,138],[123,166],[64,180],[0,180]],'#dfcda1');
  for(let i=0;i<430;i++){let x=hash(i,11)*W,y=122+hash(i,12)*58;r(x,y,2,1,i%3===0?'#eee7ac':'#78984f');if(i%11===0)r(x,y-2,2,2,['#f4e3a2','#eead75','#f9e7d2'][i%3]);}
  for(const [x,y] of [[68,109],[92,111],[272,111]]){r(x,y-5,9,6,'#ded6b5');poly([[x-2,y-5],[x+4,y-9],[x+11,y-5]],'#9d6952');r(x+3,y-3,2,4,'#6d8176');}
 });
}
function f3sun(t,walking){
 g.drawImage(f3sunArt(),0,0);
 for(let i=2;i>=0;i--){const k=walking?clamp((t-i*.18)/3.5,0,1):0,x=58+i*49+(walking?150*k:0),y=160-22*k;
  g.save();g.globalAlpha=walking?1-endingEase((k-.86)/.14):1;rect(x-11,y,22,2,'#92956b');f3hero(endingNames[i],x,y,1,.91-.38*k,walking?Math.floor(t*10)%4:-1);g.restore();}
}
function f3darkArt(){
 return f3cache('dark',({r,line,poly,hash})=>{
  for(let y=0;y<180;y+=2)r(0,y,W,2,'rgb('+Math.round(49+y*.32)+','+Math.round(54+y*.16)+','+Math.round(70+y*.07)+')');
  for(let i=0;i<70;i++){let x=hash(i,3)*W,y=hash(i,4)*74;r(x,y,19+i%24,4+i%8,['#3d4354','#515465','#454856'][i%3]);}
  poly([[0,109],[54,86],[100,101],[157,83],[216,100],[280,80],[320,99],[320,180],[0,180]],'#505956');
  for(let i=0;i<27;i++){let x=i*13,h=11+Math.floor(hash(i,5)*31),w=10+i%4;poly([[x,111],[x,111-h],[x+3,114-h],[x+5,111-h],[x+w,116-h],[x+w,111]],'#373e43');for(let j=0;j<4;j++)r(x+2+j%2*4,116-h+Math.floor(j/2)*8,2,3,'#6e6258');}
  poly([[0,136],[100,121],[198,131],[320,122],[320,180],[0,180]],'#6b6e5e');
  for(let i=0;i<220;i++){let x=hash(i,23)*W,y=132+hash(i,18)*48;r(x,y,2+i%3,1,['#52594f','#82816c','#696b59'][i%3]);}
 });
}
function f3dark(t){
 g.drawImage(f3darkArt(),0,0);
 for(let j=0;j<5;j++){const x=25+j*65;for(let i=0;i<9;i++){let k=(i/9+t*.09)%1;g.save();g.globalAlpha=.5*(1-k);f3disk(x+Math.sin(k*5+j)*12+k*18,99-k*66,5+Math.floor(k*12),'#292f3b');g.restore();}rect(x-3,99,5,3,'#bd714d');rect(x,97+Math.round(Math.sin(t*9+j)*2),2,4,'#df9760');}
 for(let i=2;i>=1;i--)f3hero(endingNames[i],147+i*56,160,-1,.88);
 if(t<1.1)f3hero('BONDAR',147,160,-1,.88);else f3bondarGesture(147,160,.88);
}
function f3bondarGesture(x,y,scale){
 // The original punch frame already has a shoulder-connected extended arm.
 // Replace only its fist with a tiny articulated hand at the end of that arm.
 const im=imgs.BONDAR[3],k=heroVisualScale('BONDAR',armedImgs.BONDAR);
 if(!im||!im.complete||!im.naturalWidth){f3hero('BONDAR',x,y,-1,scale);return;}
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(-k.x*scale,k.y*scale);
 g.drawImage(im,0,0,45,64,-32,-60,45,64);
 g.drawImage(im,45,31,19,33,13,-29,19,33);
 // Local sprite coordinates: the wrist is at x=45, y=24, not the torso.
 const px=13,py=-38;
 rect(px-1,py,4,5,'#5c3828');rect(px,py+1,4,3,'#c88d60');
 rect(px+3,py-1,5,6,'#503326');rect(px+4,py,3,4,'#e0aa77');
 rect(px+4,py-6,3,7,'#503326');rect(px+5,py-5,1,6,'#edb482');
 rect(px+7,py+1,2,3,'#b17850');
 g.restore();
}
function f3trackArt(){
 return f3cache('track',({r,poly,line})=>{
  r(0,0,W,H,'#96bac9');r(0,56,W,45,'#b3c1be');r(0,52,W,4,'#e2e4d9');
  for(let i=0;i<8;i++){let x=i*40;r(x,64,37,33,'#777f82');r(x+3,68,31,22,'#4a5f67');for(let j=0;j<3;j++)r(x+5+j*10,70,8,18,'#6e909b');r(x,92,37,4,'#d3d5cd');}
  r(0,98,W,82,'#585e63');r(0,100,W,3,'#dfe0d5');r(0,106,W,8,'#747d80');r(0,116,W,2,'#e5e5da');
  for(let x=0;x<W;x+=24){r(x,118,12,4,'#e1dcd2');r(x+12,118,12,4,'#b34d4d');}
  for(let x=40;x<W;x+=90){line(x,154,x+60,154,'#e6e4d7');line(x,154,x-7,165,'#e6e4d7');}
  r(172,22,5,77,'#555e61');r(171,22,103,5,'#454e53');r(270,22,5,77,'#555e61');r(188,29,70,16,'#333b43');
  for(let i=0;i<5;i++)r(192+i*13,32,9,9,'#6b3539');
 });
}
function f3gt3car(x,y,door,driver){
 const r=(a,b,w,h,c)=>rect(x+a,y+b,w,h,c),p=(pts,c)=>f3poly(pts.map(([a,b])=>[x+a,y+b]),c);
 r(-2,32,151,4,'#3d4649');p([[0,23],[12,15],[37,11],[52,1],[86,0],[108,13],[137,17],[150,25],[146,32],[3,32]],'#27465d');
 p([[4,22],[15,16],[39,13],[55,3],[85,3],[107,15],[137,19],[146,25],[140,29],[5,29]],'#396e91');
 p([[44,13],[56,4],[84,4],[100,15],[45,15]],'#263d4b');r(57,5,26,1,'#91b1b5');r(82,7,2,9,'#869ea0');
 if(driver){r(72,6,8,8,'#dad8c8');r(75,8,5,3,'#425762');}
 p([[10,22],[37,17],[42,19],[30,25],[9,26]],'#f2e6d1');r(5,27,18,2,'#202b36');r(122,19,17,3,'#f2b86f');r(139,26,9,2,'#252d37');
 r(51,18,30,13,'#d9d9cf');r(52,19,28,11,'#eae7d7');text('46',x+66,y+27,'#253544',9,'center');r(86,17,2,13,'#213f53');r(41,30,65,2,'#152b37');
 r(123,5,3,14,'#263b49');r(137,4,3,14,'#263b49');r(114,3,33,4,'#273e4d');
 for(const w of [27,119]){f3disk(x+w,y+30,11,'#242b31');f3disk(x+w,y+30,6,'#869398');f3disk(x+w,y+30,3,'#3e4b51');}
 if(door){p([[51,16],[82,17],[74,32],[43,31]],'#223944');p([[53,16],[44,13],[32,22],[43,31],[73,32],[82,18]],'#4e7790');f3line(x+43,y+22,x+76,y+23,'#d8ded1',1);}
}
function f3gt3(t){
 g.drawImage(f3trackArt(),0,0);
 let k=clamp(t/1.45,0,1),x=25+k*120;
 const seated=t>=2.8,door=t>=1.45&&t<2.8;
 if(!seated){g.save();g.globalAlpha=1-clamp((t-2.2)/.6,0,1);f3hero('BONDAR',x,151-clamp((t-1.5)/1.3,0,1)*12,1,.9,k<1?Math.floor(t*10)%4:-1);g.restore();}
 f3gt3car(141,116,door,seated);
 for(let i=0;i<5;i++)rect(192+i*13,32,9,9,t>=3.05+i*.31?'#ec5b4f':'#6b3539');
 text('GT3',28,89,'#f4e7cd',12); 
}
function f3familyArt(){
 return f3cache('family',({r,poly,line,hash})=>{
  r(0,0,W,H,'#c7b39a');r(0,0,W,19,'#eee1cc');r(0,18,W,3,'#a89983');r(0,105,W,75,'#8d7159');
  for(let x=-30;x<W;x+=24)line(160+(x-160)*.5,105,x,179,'#b08f6e');
  r(15,29,96,76,'#817a70');r(19,33,88,68,'#97b4bb');r(20,71,86,30,'#8ba68c');
  for(let x=23;x<105;x+=26)r(x,33,2,68,'#d2c6b0');
  r(10,25,6,86,'#72635a');r(109,25,6,86,'#72635a');r(119,31,25,34,'#86735d');r(122,34,19,28,'#e6d8b7');poly([[124,59],[130,42],[140,59]],'#718b78');
  r(242,28,64,79,'#a19078');r(245,31,58,73,'#c9b59b');for(let y=47;y<103;y+=18){r(245,y,58,2,'#8d7763');for(let x=249;x<300;x+=7)r(x,y-12,5,12,['#697f78','#9f715f','#d4c29e'][x%3]);}
  r(20,112,152,37,'#514e4d');r(25,98,143,36,'#9e8f7d');r(28,101,137,24,'#b8a995');r(19,128,155,24,'#8d8175');r(16,119,14,30,'#baaa98');r(163,119,14,30,'#baaa98');
  r(213,84,97,53,'#35383b');r(217,88,89,43,'#688d99');r(255,137,10,7,'#3f4443');r(209,144,103,7,'#6e5b48');r(214,151,4,10,'#54473c');r(303,151,4,10,'#54473c');
  r(185,44,3,67,'#7c7160');poly([[172,46],[177,26],[195,26],[201,46]],'#efdbab');r(174,46,25,2,'#c4ae84');
  poly([[38,153],[185,146],[247,176],[30,179]],'#c4af93');for(let i=0;i<4;i++)line(43+i*5,156+i*4,188+i*9,152+i*5,'#a28c77');
 });
}
function f3familyPerson(x,y,child,t){
 const s=child?.65:1;g.save();g.translate(x,y);g.scale(s,s);
 rect(-9,-38,18,23,child?'#b68c5f':'#654c40');rect(-6,-35,14,15,'#d9ad89');rect(-8,-37,16,5,child?'#c09b61':'#796052');
 rect(3,-30,2,2,'#55473d');rect(-6,-17,17,13,child?'#be8c9e':'#7a948a');rect(-9,-16,6,12,child?'#b27e91':'#6f867d');rect(7,-15,5,10,'#d9ad89');
 rect(-5,-5,13,7,'#716d71');rect(4,0,12,4,'#53545a');rect(14,1,6,3,'#393e43');g.restore();
}
function f3family(t){
 g.drawImage(f3familyArt(),0,0);
 // Live TV image, light on screen and independently positioned characters.
 const k=Math.floor(t*2)%3;rect(218,89,87,41,['#789eaa','#829e91','#87a6b3'][k]);f3poly([[218,123],[241,101],[264,120],[280,99],[305,124],[305,130],[218,130]],'#526f77');rect(245+Math.round(Math.sin(t)*8),112,8,8,'#d2c8aa');
 introSeated('KLADOVKA',45,137,1,2,5,0,false);
 // The wife faces the television; daughter sits between her parents.
 f3familySprite('wife',2,129,144,-1,1.04);
 f3familySprite('daughter',2,86,137,1,1);
 // TV remote, animated screen glow, low table and furnishings.
 g.save();g.globalAlpha=.08+.035*Math.sin(t*5);f3poly([[217,88],[306,88],[165,151],[74,151]],'#c4e2ed');g.restore();
 rect(71,153,89,5,'#896f57');rect(76,158,4,9,'#665440');rect(151,158,4,9,'#665440');rect(119,150,14,3,'#dbd1ba');rect(100,149,7,4,'#9b8873');
}
function f3lawnArt(){
 return f3cache('lawn',({r,poly,line,hash})=>{
  for(let y=0;y<115;y+=2)r(0,y,W,2,'rgb('+Math.round(103+y*.85)+','+Math.round(169+y*.42)+','+Math.round(212-y*.03)+')');
  for(const [x,y] of [[34,23],[173,15],[282,27]])poly([[x-23,y+5],[x-13,y],[x-2,y-6],[x+10,y-3],[x+23,y+5]],'#e7ede4');
  r(0,103,W,77,'#79a054');r(0,119,W,61,'#8fb65d');
  // Broad villa, two floors, three gables, stone facade and arched entrance.
  r(60,48,240,67,'#b29c80');r(64,50,232,63,'#e4d0ad');
  for(let y=54;y<112;y+=8){line(64,y,296,y,'#cab89a');for(let x=64+(y%16?10:0);x<296;x+=22)line(x,y,x,y+7,'#d6c3a3');}
  poly([[52,50],[105,19],[158,50]],'#554f58');poly([[126,50],[180,11],[236,50]],'#514c57');poly([[216,50],[259,20],[306,50]],'#554f58');
  for(const [x,y,w] of [[82,37,44],[158,29,45],[240,37,38]]){poly([[x-8,y+13],[x+w/2,y-10],[x+w+8,y+13]],'#b6a48d');poly([[x,y+12],[x+w/2,y-5],[x+w,y+12]],'#e8d6b7');}
  r(154,38,52,77,'#d9c4a4');r(158,43,44,70,'#ebd8b7');
  function window(x,y,w,h){r(x-2,y-2,w+4,h+4,'#b7a488');r(x,y,w,h,'#496c7a');r(x+2,y+2,w-4,h-4,'#8bb0b8');r(x+w/2-1,y,2,h,'#514f4e');r(x,y+h/2, w,2,'#514f4e');line(x+3,y+3,x+w-4,y+8,'#c7d8ce');}
  for(let x of [77,119,220,263]){window(x,57,23,20);window(x,87,23,20);}
  window(169,49,22,21);r(163,83,34,31,'#8e765e');r(166,79,28,35,'#57483f');r(170,83,9,25,'#8ca4a2');r(183,83,8,25,'#8ca4a2');r(179,82,2,32,'#c5a679');
  r(155,114,50,3,'#c5b8a3');r(149,117,62,3,'#d9c9b0');r(144,120,72,3,'#b1a38c');
  poly([[144,123],[216,123],[248,137],[112,137]],'#c8bda4');
  for(let x of [55,148,211,304]){r(x-2,105,5,10,'#6e654d');poly([[x-10,108],[x,75],[x+10,108]],'#46704b');poly([[x-7,105],[x,82],[x+6,105]],'#6b9154');}
  // Lawn, flowers, garden trees and warm sunlit grass.
  for(let i=0;i<540;i++){const x=hash(i,71)*W,y=125+hash(i,72)*55;r(x,y,2+i%3,1,['#648a49','#aac773','#97b961','#c5d38a'][i%4]);}
  for(let x of [10,32,279,306]){r(x-10,119,20,8,'#557845');for(let j=0;j<10;j++)r(x-9+hash(j,x)*18,114+hash(j,x+1)*9,3,3,['#e8c8ac','#e8a3a8','#efe2b0'][j%3]);}
  r(13,36,9,90,'#806b4a');r(14,44,3,70,'#a48b60');
  for(let i=0;i<33;i++){const x=hash(i,80)*60-5,y=hash(i,81)*45;r(x,y,15+i%9,10+i%8,['#527c4b','#739650','#94b35d'][i%3]);}
 });
}
function f3lawn(t){
 g.drawImage(f3lawnArt(),0,0);
 const x=52+t*25,y=155+Math.round(Math.sin(t*.9)*2);
 for(const [dx,w] of [[0,20],[36,14],[68,17]])rect(x+dx-w/2,y+1,w,2,'#658348');
 f3hero('KLADOVKA',x,y,1,.93,Math.floor(t*8)%4);
 f3familySprite('daughter',f3familyWalk(t+.18),x+36,y-Math.round(Math.abs(Math.sin(t*7)) *2),1,1);
 f3familySprite('wife',f3familyWalk(t+.38),x+68,y,1,1);
}
function f3concertArt(){
 return f3cache('concert',({r,poly,line,hash})=>{
  r(0,0,W,H,'#242237');r(0,108,W,72,'#4c4052');for(let x=0;x<W;x+=20)line(x,111,x+14,152,'#69596b');
  r(0,14,W,5,'#656575');r(0,24,W,4,'#515464');for(let x=0;x<W;x+=24){line(x,19,x+12,24,'#90909a');line(x+12,24,x+24,19,'#90909a');}
  for(const x of [20,65,123,197,255,300]){r(x-7,27,14,8,'#464652');r(x-5,33,10,3,'#d7bfc7');}
  for(const x of [12,53,250,284]){r(x,71,27,47,'#282833');r(x+2,74,23,41,'#3c3c49');for(let y=79;y<108;y+=15){r(x+5,y,17,13,'#242630');r(x+8,y+3,11,7,'#4c4c58');}}
  r(207,100,32,18,'#63556a');r(211,91,24,13,'#9a6f77');r(207,88,31,3,'#d2b2a1');line(214,90,210,119,'#85818a');line(230,90,236,119,'#85818a');
 });
}
function f3concert(t){
 g.drawImage(f3concertArt(),0,0);
 for(let i=0;i<6;i++){let x=[20,65,123,197,255,300][i],z=160+Math.sin(t*1.7+i)*105;g.save();g.globalAlpha=.19;f3poly([[x-4,35],[x+4,35],[z+32,145],[z-32,145]],['#eb8e78','#8a9deb','#c39ce2'][i%3]);g.restore();}
 const x=160+Math.round(Math.sin(t*3)*3),y=133;
 f3hero('PASHA',x,y,1,1.2);
 f3line(x-5,y-49,x+10,y-18,'#2b2932',2);
 f3poly([[x-13,y-25],[x-8,y-29],[x-2,y-24],[x+5,y-27],[x+10,y-19],[x+6,y-11],[x-4,y-11],[x-12,y-16]],'#b87147');
 rect(x-7,y-23,9,9,'#e1bb92');f3line(x+2,y-21,x+36,y-38,'#bd9872',5);f3line(x+2,y-22,x+36,y-39,'#e0cfac',1);rect(x+35,y-42,8,5,'#a17b60');rect(x+38,y-44,2,2,'#ddd4bd');
 f3line(x-12,y-33,x-5,y-21+Math.round(Math.sin(t*18)*4),'#b99779',5);f3line(x+11,y-32,x+23,y-31,'#c6a080',5);
 rect(181,67,2,58,'#88828e');rect(175,66,10,4,'#b0a4a9');rect(173,125,17,2,'#85808b');
 for(let i=0;i<15;i++){let x=i*23+6,yy=151+Math.round(Math.sin(t*6+i)*3);f3disk(x,yy,7,['#2b2639','#393044','#242435'][i%3]);rect(x-8,yy+5,16,26,'#242335');if(i%3===0){f3line(x-5,yy+10,x-11,yy-11,'#423449',4);f3line(x+5,yy+10,x+12,yy-8,'#423449',4);}}
}
function drawFinale3(){
 const t=ending.t,[id,start,end]=finaleScene(t),local=t-start;
 if(id==='ascent')f3ascent(local);else if(id==='sunrise')f3sun(local,false);else if(id==='memory')f3dark(local);else if(id==='future')f3sun(local,true);else if(id==='gt3')f3gt3(local);else if(id==='family')f3family(local);else if(id==='lawn')f3lawn(local);else f3concert(local);
 if(id!=='family'&&id!=='lawn'){rect(0,0,W,12,'#1b2028');rect(0,168,W,12,'#1b2028');
 const caption={ascent:'ВЕРШИНА',sunrise:'РУМУНИЯ',memory:'ВЗГЛЯД НАЗАД',future:'ВПЕРЁД',gt3:'BONDAR',family:'KLADOVKA',concert:'PASHA'}[id];
 text(caption,160,176,'#f0e2c6',7,'center');}
 let fade=0;if(t<.55)fade=1-t/.55;if(id==='future'&&local>3.1)fade=(local-3.1)/.9;if(id==='gt3'&&local<.45)fade=1-local/.45;if((id==='family'||id==='lawn')&&local<.45)fade=1-local/.45;if(id==='family'&&local>4.55)fade=(local-4.55)/.45;if(t>FINALE3_DURATION-2)fade=(t-(FINALE3_DURATION-2))/2;
 if(fade>0){g.save();g.globalAlpha=clamp(fade,0,1);rect(0,0,W,H,'#10131b');g.restore();}
 if(ending.paused){rect(89,69,142,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}
