// Stage 2: original pixel-art composite inspired by public architectural photographs.
// Not a geographic reconstruction. Shared combat coordinates remain unchanged.
const LVIV_DISTRICTS=[
 ['station','ЛЬВОВ / ГЛАВНЫЙ ВОКЗАЛ',0,285],
 ['levandivka','ЛЕВАНДОВКА',285,590],
 ['horodotska','ГОРОДОЦКАЯ',590,960],
 ['frankivsk','ФРАНКОВСКИЙ РАЙОН',960,1310],
 ['opera','ПРОСПЕКТ СВОБОДЫ / ОПЕРА',1310,1870],
 ['lychakiv','ЛЫЧАКОВ',1870,2240],
 ['sykhiv','СЫХОВ',2240,2530],
 ['novy','НОВЫЙ ЛЬВОВ / СНОПКОВ',2530,2940],
 ['shevchenko','ШЕВЧЕНКОВСКИЙ РАЙОН',2940,3300],
 ['industrial','ПОДЗАМЧЕ',3300,3730],
 ['terminal','ВОКЗАЛ ПОДЗАМЧЕ',3730,4330]
];
const LVIV_FLAGS=[210,720,1180,1590,2140,2470,2790,3650];
const LVIV_WRECKS=[[320,90,'police'],[470,91,'burning'],[660,91,'van'],[850,90,'police'],[1080,91,'burning'],[1240,90,'van'],[1450,90,'police'],[1810,91,'burning'],[2010,90,'van'],[2320,91,'police'],[3100,91,'burning'],[3480,90,'van']];
let lvivLayers=null,lvivCabin=null;
function stageCity(){
 if(stage===2){if(!lvivLayers)lvivLayers=buildLvivCity();return lvivLayers;}
 if(!cityLayers)cityLayers=buildCity();return cityLayers;
}
function stageWrecks(){return stage===2?LVIV_WRECKS:CITY_WRECKS;}
function buildLvivCity(){
 // Keep the existing original sky, vehicle art and road height.
 const base=cityLayers||(cityLayers=buildCity());
 const far=makeCityLayer(Math.ceil(WORLD_WIDTH*.55)+W,180,({r,poly,hash})=>{
   for(let x=0;x<WORLD_WIDTH*.55+W;x+=5){const h=25+Math.round(12*Math.sin(x*.013)+8*Math.cos(x*.031));r(x,90-h,5,h,'#80917c');}
   for(let i=0;i<75;i++){const x=i*38,h=16+Math.floor(hash(i,22)*34);r(x,92-h,32,h,'#9ca7a3');poly([[x-2,92-h],[x+15,82-h],[x+34,92-h]],'#8a8580');for(let j=0;j<3;j++)r(x+5+j*9,98-h,4,6,'#778b91');}
 });
 const street=makeCityLayer(WORLD_WIDTH,H,({r,line,poly,label,hash})=>{
   const roof=(x,y,w,col)=>poly([[x-3,y],[x+8,y-10],[x+w-8,y-10],[x+w+3,y]],col);
   const arch=(x,y,w,h,frame='#d7cbb4',glass='#48636b')=>{
     poly([[x,y+h],[x,y+5],[x+3,y+1],[x+Math.floor(w/2),y-2],[x+w-3,y+1],[x+w,y+5],[x+w,y+h]],frame);
     r(x+2,y+5,w-4,h-6,glass);r(x+4,y+2,w-8,5,glass);r(x+Math.floor(w/2),y+3,1,h-4,'#b0b7a9');r(x+2,y+Math.floor(h*.55),w-4,1,'#a6b2ae');
   };
   const house=(x,w,top,seed,style='old')=>{
     const old=style==='old',brick=style==='brick';
     const walls=old?['#c3ae8c','#b6bd9e','#c9b4a1','#a9aab1','#d0bd97','#b49e87']:brick?['#a57d66','#ae8b71','#937467']:['#b6b8af','#c2bdb0','#a5aeaa'];
     const col=walls[seed%walls.length],trim=old?'#e2d4b8':brick?'#c9aa90':'#d1d0bf';
     r(x,top,w,98-top,col);r(x+w-4,top,4,98-top,'#8c8980');r(x,top,2,98-top,trim);
     if(old||brick)roof(x,top,w,old?['#875c50','#746c62','#8f7261'][seed%3]:'#6b7374');else{r(x-1,top-3,w+2,3,'#737c7d');r(x+4,top-5,9,2,'#9c9d92');}
     const step=old?14:brick?15:10;
     for(let yy=top+5;yy<79;yy+=step){
       for(let xx=x+5;xx<x+w-9;xx+=old?14:12){
         if(old){arch(xx,yy,8,9,trim,'#4b6269');r(xx-1,yy+9,10,2,'#998a76');if((xx+seed)%4===0){r(xx-2,yy+10,13,2,'#676d69');for(let j=0;j<12;j+=3)r(xx-2+j,yy+6,1,4,'#6c6a62');}}
         else {r(xx,yy,8,7,'#627b84');r(xx+1,yy+1,6,5,'#93a9ad');r(xx+4,yy,1,7,trim);if(!brick&&hash(xx,yy)>.55){r(xx-1,yy+6,10,2,'#dad6c7');r(xx-1,yy+2,1,5,'#9c9c91');}}
       }r(x+1,yy+step-2,w-5,1,trim);
     }
     if(old){r(x,80,w,18,'#a8a08f');for(let xx=x+5;xx<x+w-12;xx+=19)arch(xx,82,12,15,'#cfc4af','#4b6266');r(x,79,w,2,trim);}
     else {r(x+Math.floor(w/2)-6,86,12,12,'#53615e');r(x+Math.floor(w/2)-8,85,16,2,trim);}
   };
   const tree=(x,base,h,seed)=>{
     r(x-1,base-h*.7,3,h*.7,'#695f4c');
     for(let i=0;i<48;i++){const a=hash(i,seed)*Math.PI*2,t=Math.sqrt(hash(i+50,seed)),xx=x+Math.cos(a)*t*h*.38,yy=base-h*.57+Math.sin(a)*t*h*.36,s=3+Math.floor(hash(seed,i)*6);r(xx-s/2,yy-s/2,s,s,['#405943','#587449','#78945d','#93a56e'][Math.floor(i/12)]);}
   };
   const lamp=(x)=>{r(x,60,2,49,'#515b58');r(x,60,1,49,'#a5a89a');line(x,61,x+9,55,'#56615c');r(x+8,53,6,4,'#656d66');r(x+9,54,4,2,'#d5c6a4');};
   const bench=x=>{r(x,103,17,3,'#9b7954');r(x,100,17,2,'#a38560');r(x+2,105,2,5,'#5b6560');r(x+13,105,2,5,'#5b6560');};
   const shop=(x,w,name,color)=>{r(x,81,w,18,'#b9ae9c');r(x,80,w,6,color);label(name,x+w/2,85,5,'#f4e7cc');r(x+3,88,w-6,10,'#536f73');for(let a=x+7;a<x+w-4;a+=9)r(a,88,1,10,'#c4c5b8');};
   const dome=(x,y,w,h,col)=>{for(let j=0;j<h;j++){const t=j/h,ww=Math.max(2,Math.round(w*Math.sqrt(1-(1-t)**2)));r(x-ww/2,y+j,ww,1,col);if(j%4===0)r(x-Math.floor(ww/4),y+j,1,1,'#b2b2a1');}r(x-2,y-7,4,8,'#787d76');r(x-1,y-10,2,3,'#b8b6a2');};
   const station=(x,w,main)=>{
     const m=x+w/2,top=main?48:60;
     r(x,top,w,98-top,'#c9c4b2');r(x,top,w,3,'#e1d6be');r(x,top+14,w,3,'#b3b1a4');r(x,96,w,3,'#928e83');
     for(let a=x+7;a<x+w-12;a+=17){arch(a,top+5,11,10);arch(a,top+22,11,24);r(a-2,top+3,2,44,'#ded6c0');}
     r(m-32,top-12,64,110-top,'#d5cbb7');r(m-35,top-13,70,4,'#e5dac3');
     dome(m,main?11:35,main?62:40,main?25:12,'#8b9691');
     if(main){dome(m-65,32,25,15,'#8b9691');dome(m+65,32,25,15,'#8b9691');}
     arch(m-19,top+10,38,38,'#e7dcc5','#425760');r(m-22,top+2,44,6,'#b5b5a7');label(main?'ЛЬВІВ':'ПІДЗАМЧЕ',m,top+7,7,'#43555c');
     r(x-5,99,w+10,3,'#b6b4a8');r(x-9,102,w+18,3,'#9a9e95');
   };
   const factory=(x,w,seed)=>{r(x,64,w,34,'#a58470');for(let a=x;a<x+w;a+=32){poly([[a,64],[a+13,52],[Math.min(a+32,x+w),64]],'#6a797c');r(a+4,72,20,13,'#495f65');for(let j=0;j<20;j+=6)r(a+4+j,72,1,13,'#b5b4a4');}r(x+17,32,9,30,'#8d6f61');r(x+15,30,13,3,'#6b706e');r(x+3,95,w-6,3,'#776e65');};
   r(0,94,WORLD_WIDTH,16,'#849268');
   for(let i=0;i<LVIV_DISTRICTS.length;i++){
     const [id,,a,b]=LVIV_DISTRICTS[i],w=b-a;
     if(id==='station'){station(a+25,235,true);r(a,104,w,6,'#b9b9ae');for(let x=a;x<b;x+=13)r(x,106,6,2,'#9da59e');bench(a+11);bench(a+235);}
     else if(id==='levandivka'){for(let x=a+4,j=0;x<b-55;x+=72,j++)house(x,65,j%2?55:44,j+1,j%2?'brick':'panel');factory(b-62,59,1);for(let x=a+30;x<b;x+=100)tree(x,104,38,x);}
     else if(id==='horodotska'){for(let x=a+2,j=0;x<b-45;x+=62,j++)house(x,59,32+(j%3)*7,j+2);shop(a+35,50,'КАВА','#82665d');shop(a+162,54,'КРАМНИЦЯ','#6b817e');}
     else if(id==='frankivsk'){for(let x=a+4,j=0;x<b-50;x+=70,j++)house(x,65,25+(j%3)*12,j+3,j%2?'old':'panel');for(let x=a+28;x<b;x+=98)tree(x,104,41,x);}
     else if(id==='opera'){
       for(let x=a+2,j=0;x<a+132;x+=63,j++)house(x,60,34+j*4,j+1);
       const x=a+142,m=x+116;
       r(x,50,232,48,'#c8bca2');r(x-3,49,238,4,'#e0d6be');dome(m,7,83,37,'#7f9391');
       poly([[x+21,49],[m,24],[x+211,49]],'#a9a18c');poly([[x+29,47],[m,29],[x+203,47]],'#dfd4bb');
       for(let j=0;j<7;j++)r(m-30+j*10,40-j%2,5,5,'#a89e88');
       for(let k=0;k<3;k++)arch(x+31+k*68,56,38,40,'#e1d5bb','#435b61');
       for(const k of [10,72,82,140,150,212]){r(x+k,53,8,40,'#ebe0c7');r(x+k+5,54,3,39,'#a9a89b');r(x+k-2,92,12,3,'#b0a895');}
       r(x-6,97,244,4,'#b7ae9c');r(x-12,101,256,4,'#d0c4ae');
       for(const k of [-55,0,55]){r(m+k-3,22,6,6,'#667e71');r(m+k-1,18,3,5,'#748e7a');}
       r(m-31,105,62,4,'#7b8882');r(m-25,103,50,3,'#73999d');r(m-1,96,2,8,'#b7cbd0');
       for(let xx=x+250,j=0;xx<b-45;xx+=63,j++)house(xx,59,36+j%2*7,j+5);
     }else if(id==='lychakiv'){for(let x=a+5,j=0;x<b-50;x+=67,j++)house(x,62,43+(j%3)*8,j+2);for(let x=a+36;x<b;x+=82)tree(x,105,50,x);}
     else if(id==='sykhiv'){for(let x=a+4,j=0;x<b-55;x+=91,j++){house(x,85,12+j%2*11,j,'panel');r(x+5,16+j%2*11,13,62,'#a67562');for(let y=20+j%2*11;y<77;y+=10)r(x+8,y,7,5,'#bfc2b9');}for(let x=a+30;x<b;x+=100)tree(x,105,29,x);}
     else if(id==='novy'){for(let x=a+2,j=0;x<b-45;x+=84,j++){house(x,58,56+j%3*5,j);tree(x+67,104,45,x);}for(let x=a+40;x<b;x+=110)bench(x);}
     else if(id==='shevchenko'){for(let x=a+3,j=0;x<b-55;x+=84,j++)house(x,79,22+j%3*9,j,j%2?'old':'panel');for(let x=a+40;x<b;x+=110)tree(x,104,34,x);}
     else if(id==='industrial'){factory(a+4,190,3);factory(a+210,145,5);for(let x=a+15;x<b;x+=17)r(x,99,2,9,'#717c75');r(a,101,w,1,'#aab0a0');}
     else if(id==='terminal'){factory(a+4,125,2);station(a+160,270,false);house(a+455,91,47,4,'brick');for(let x=a+80;x<b;x+=160)tree(x,104,39,x);}
     for(let x=a+18;x<b;x+=115)lamp(x);
     if(i%2===0)for(let x=a+65;x<b;x+=130)bench(x);
   }
   // Tram contact wires, curb, three decorative flags.
   for(let x=0;x<WORLD_WIDTH;x+=138){line(x,34,x+69,37,'#6f8184');line(x+69,37,x+138,34,'#6f8184');}
   for(const x of LVIV_FLAGS){r(x-3,108,8,2,'#777e79');r(x,51,2,57,'#59636a');r(x,51,1,57,'#b4bcb9');r(x-1,49,4,2,'#a8aaa1');r(x+2,52,22,7,'#245fc4');r(x+2,59,22,7,'#f0d044');}
   r(0,110,WORLD_WIDTH,3,'#c2beb0');r(0,113,WORLD_WIDTH,2,'#858a83');
 });
 const road=makeCityLayer(WORLD_WIDTH,H,({r,line,hash})=>{
   r(0,112,WORLD_WIDTH,68,'#777c78');r(0,145,WORLD_WIDTH,35,'#697371');r(0,170,WORLD_WIDTH,10,'#626d6c');
   for(let i=0;i<1800;i++){const x=Math.floor(hash(i,1)*WORLD_WIDTH),y=117+Math.floor(hash(i,2)*61);r(x,y,2+i%3,1,['#65706f','#898d85','#777e7a'][i%3]);}
   for(const [id,,a,b] of LVIV_DISTRICTS){if(['horodotska','opera','lychakiv','industrial'].includes(id)){for(let y=117;y<180;y+=5){for(let x=a+(y%2)*4;x<b;x+=10){r(x,y,8,4,['#777e79','#818781','#747d79'][Math.floor(hash(x,y)*3)]);}}}else for(let x=a+10;x<b-25;x+=55)r(x,146,29,2,'#b9bcaf');}
 });
 const trolley=makeCityLayer(76,38,({r,line,poly,label})=>{
   r(3,31,70,3,'#535c56');poly([[2,15],[8,10],[68,10],[74,16],[74,30],[2,30]],'#d8bc62');r(3,24,70,5,'#80584c');
   for(let x=7;x<67;x+=9){r(x,13,7,10,'#4c6772');r(x,13,7,1,'#a8baba');}r(34,13,2,17,'#8b8070');r(8,28,7,7,'#333c40');r(60,28,7,7,'#333c40');line(36,10,20,1,'#536968');line(40,10,51,1,'#536968');label('ЛЬВІВ',38,28,5,'#e9d9b0');
 });
 return {...base,far,street,road,trolley};
}
const LVIV_INTRO_DURATION=12.4;
function beginLvivIntro(name,carriedScore){
 stopIntroBeat();stopCombatBeat();stage=2;ending=null;
 intro={t:0,paused:false,name,level:2,carriedScore,knocks:0};
 state='intro';keys.clear();beep(220,.12,'triangle');
}
function updateLvivIntro(dt){
 if(intro.paused)return;
 intro.t=Math.min(LVIV_INTRO_DURATION,intro.t+dt);
 if(intro.t<4.8)updateIntroBeat(intro.t);else stopIntroBeat();
 if(intro.t>=LVIV_INTRO_DURATION){const {name,carriedScore}=intro;start(name,2,carriedScore);}
}
function buildLvivCabin(){
 return makeCityLayer(W,H,({r,line,poly})=>{
  r(0,0,W,H,'#b5a68d');poly([[0,0],[320,0],[290,35],[30,35]],'#d9d2ba');
  r(80,12,160,5,'#b9b5a2');r(113,13,94,3,'#efe1b3');
  r(88,39,144,76,'#665e50');r(92,43,136,68,'#7c9da7');r(96,47,128,60,'#9fbac0');
  r(154,44,4,68,'#c0b8a1');r(85,114,151,4,'#d7c7a8');
  for(const x of [0,247]){r(x,36,73,12,'#74675b');r(x,48,73,6,'#d0bda2');r(x,54,73,53,'#927b65');r(x,104,73,27,'#6c6973');r(x+3,108,67,21,'#8b8391');r(x,131,73,11,'#565963');}
  r(0,142,320,38,'#6e6b61');for(let y=146;y<180;y+=8)line(0,y,319,y,'#817e71');
  for(const x of [22,57,263,298])r(x,142,4,18,'#4c514f');
  r(78,119,164,5,'#d7c5a5');r(154,124,10,43,'#8c8676');r(134,165,50,4,'#706d61');
 });
}
function drawLvivIntro(){
 const t=intro.t;
 if(t<4.8){
  if(!lvivCabin)lvivCabin=buildLvivCabin();g.drawImage(lvivCabin,0,0);
  g.save();g.beginPath();g.rect(96,47,128,60);g.clip();
  rect(96,47,128,60,'#a1b8bb');
  for(let i=0;i<12;i++){const x=96+((i*32-t*68)%160+160)%160-16;rect(x,78,15,29,'#718875');rect(x+6,67,4,35,'#667e69');rect(x-4,74,24,11,'#829778');}
  rect(96,99,128,8,'#7e8c70');g.restore();rect(154,44,4,68,'#c0b8a1');
  for(let i=0;i<3;i++){const [x,y,dir]=[[43,141,1],[85,143,1],[261,143,-1]][i];introSeated(INTRO_NAMES[i],x,y,dir,i,t,0,false);}
  rect(110,129,105,5,'#c9b99a');rect(155,134,8,28,'#827b6a');introBottle(126,129);introBottle(190,129);
 }else{
  const l=stageCity();g.drawImage(l.sky,0,0);g.drawImage(l.far,0,0);g.drawImage(l.street,0,0);
  rect(0,104,W,29,'#777f7b');rect(0,112,W,2,'#484d50');rect(0,126,W,2,'#484d50');
  for(let x=0;x<W;x+=13)rect(x,111,3,18,'#928570');
  rect(0,113,W,2,'#b4b8af');rect(0,125,W,2,'#b4b8af');rect(0,132,W,48,'#a4a99d');rect(0,132,W,3,'#e1cda2');
  for(let x=0;x<W;x+=26){rect(x,145,1,20,'#838e88');rect(x,165,26,1,'#87908a');}
  if(t<8.1){const p=clamp((t-4.8)/1.8,0,1);endingTrain(-340*(1-endingEase(p)),t>=6.6,t);}
  else{
   // Cut from platform to station forecourt; no interruption or combat until intro ends.
   g.drawImage(l.sky,0,0);g.drawImage(l.far,0,0);g.drawImage(l.street,0,0);g.drawImage(l.road,0,0);
   for(let i=0;i<3;i++){const p=clamp((t-8.1-i*.4)/2.8,0,1),x=178-i*44+p*45,y=109+p*43;rect(x-12,y,24,2,'#555e5d');sprite(INTRO_NAMES[i],p<1?1:0,x,y,1,p<1?Math.floor(t*10)%4:-1);}
  }
  if(t>=6.6&&t<8.1){for(let i=0;i<3;i++){const p=clamp((t-6.6-i*.27)/.72,0,1);if(p>0)sprite(INTRO_NAMES[i],1,193+p*(25+i*16),121+p*25,1,Math.floor(t*10)%4);}}
 }
 rect(0,0,W,15,'#1b2028');rect(0,166,W,14,'#1b2028');
 text(t<4.8?'ПОЕЗД / КУПЕ':'ЛЬВОВ / ГЛАВНЫЙ ВОКЗАЛ',160,10,'#e5d7b6',8,'center');
 text(t<4.8?'В ДОРОГЕ':t<8.1?'ПРИБЫТИЕ':'STAGE 2 / LVIV',160,175,'#e5d7b6',8,'center');
 if(t<.4||t>12){g.save();g.globalAlpha=t<.4?1-t/.4:clamp((t-12)/.4,0,1);rect(0,0,W,H,'#141520');g.restore();}
 if(intro.paused){rect(90,69,140,35,'#252236');text('PAUSED',160,90,'#ffcf7c',15,'center');}
}
