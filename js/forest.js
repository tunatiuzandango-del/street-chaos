// Stage 3 — entirely fictional woodland; decorative rivers and mountain scenery.
const FOREST_DISTRICTS=[
 ['edge','ЛЕСНАЯ ОПУШКА',0,580],['pine','СОСНОВЫЙ ЛЕС',580,1190],
 ['stream','ЛЕСНЫЕ РУЧЬИ',1190,1790],['deep','ГУСТОЙ ЛЕС',1790,2400],
 ['birch','БЕРЁЗОВАЯ РОЩА',2400,3020],['foothill','ПРЕДГОРЬЯ',3020,3750],
 ['mountain','ГОРЫ',3750,4330]
];
const FOREST_STREAMS=[480,1290,2140,2880,3470];
const FOREST_BUSHES=Array.from({length:Math.floor(WORLD_WIDTH/64)},(_,i)=>({x:32+i*64,y:125,seed:i+17}));
let forestLayers=null,forestBushArt=null;
const forestWaveSize=w=>w%2?5:6;
function buildForestStage(){
 const sky=makeCityLayer(W,H,({r,poly})=>{
  for(let y=0;y<H;y+=2){let t=y/H;r(0,y,W,2,'rgb('+Math.round(106+67*t)+','+Math.round(155+40*t)+','+Math.round(170+12*t)+')');}
  for(const [x,y,w] of [[21,33,48],[144,25,56],[257,42,44]]){poly([[x,y+7],[x+8,y+2],[x+18,y+2],[x+25,y-3],[x+38,y+1],[x+w,y+7]],'#c6d2c8');r(x+8,y+7,w-10,2,'#b0c1b8');}
 });
 const far=makeCityLayer(Math.ceil(WORLD_WIDTH*.55)+W,H,({r,poly,hash})=>{
   const end=3020*.55;for(let i=0;i<9;i++){const x=end-75+i*145,h=64+hash(i,90)*69;poly([[x-115,112],[x,112-h],[x+135,112]],i%2?'#718a91':'#82999b');poly([[x,112-h],[x+135,112],[x+15,112]],'#596f79');if(h>99)poly([[x,112-h],[x-25,112-h+29],[x-4,112-h+20],[x+9,112-h+31],[x+27,112-h+28]],'#dae1d8');}
   for(let i=0;i<Math.ceil((WORLD_WIDTH*.55+W)/17);i++){const x=i*17,h=20+hash(i,16)*45;poly([[x-12,113],[x,113-h],[x+14,113]],i%2?'#4b705e':'#66856d');}
 });
 const street=makeCityLayer(WORLD_WIDTH,H,({r,line,poly,hash})=>{
  const tree=(x,b,h,w,seed,birch)=>{
    r(x-3,b-h+9,7,h-9,birch?'#c6c3a7':'#645b46');r(x+1,b-h+10,3,h-10,birch?'#8f927c':'#443e35');
    if(birch){for(let j=0;j<h-14;j+=8)r(x-3+(j%3),b-h+13+j,5,2,'#5d6256');for(let i=0;i<55;i++){const a=hash(i,seed)*6.28,t=Math.sqrt(hash(i+33,seed));const xx=x+Math.cos(a)*t*w*.5,yy=b-h*.73+Math.sin(a)*t*h*.22;r(xx-3,yy-2,6+i%3,5+i%4,['#3c6445','#537e4b','#729353','#91aa63'][i%4]);}}
    else for(let j=0;j<5;j++){let yy=b-h+j*h*.14,ww=w*(.28+j*.18);poly([[x,yy-9],[x-ww/2,yy+h*.29],[x+ww/2,yy+h*.29]],j%2?'#355643':'#456b4c');poly([[x,yy-7],[x-ww/2,yy+h*.29],[x-3,yy+h*.20]],'#5b7b50');}
  };
  r(0,108,WORLD_WIDTH,25,'#617d4d');
  for(let i=0;i<Math.ceil(WORLD_WIDTH/32);i++){let x=i*32+hash(i,5)*16,h=56+hash(i,7)*53;if(x>3600)h*=.75;tree(x,117,h,35+hash(i,8)*29,i,x>2400&&x<3020?i%3!==0:i%7===0);}
  for(let i=0;i<1300;i++){let x=hash(i,11)*WORLD_WIDTH,y=111+hash(i,12)*21;r(x,y,3+i%3,2,['#486c44','#829959','#a2ae69'][i%3]);if(i%7===0){line(x,y,x-2,y-5,'#4c6a40');line(x,y,x+3,y-6,'#8c9f62');}}
 });
 const road=makeCityLayer(WORLD_WIDTH,H,({r,line,poly,hash})=>{
  r(0,130,WORLD_WIDTH,50,'#788954');
  for(let x=0;x<WORLD_WIDTH;x+=4){let k=Math.sin(x*.013)*3+Math.sin(x*.031)*2;r(x,136+k,4,31-k,'#a69b76');r(x,140+k,4,23-k,'#b4a781');}
  for(let i=0;i<2300;i++){let x=Math.floor(hash(i,51)*WORLD_WIDTH),y=131+Math.floor(hash(i,61)*49);r(x,y,1+i%4,1,y>139&&y<165?['#948763','#c3b38a','#a69a78'][i%3]:['#5d7546','#8f9e5d','#6b824c'][i%3]);}
  for(const x of FOREST_STREAMS){
   for(let y=110;y<H;y++){let xx=x+Math.round(Math.sin(y*.10+x*.02)*8+(y-110)*.28);r(xx-10,y,23,1,'#596f58');r(xx-7,y,17,1,'#688f91');r(xx-4,y,10,1,'#8aafb0');if(y%4===0)r(xx-4,y,6,1,'#bbccc4');}
   // Flat stepping stones, decorative only; no new movement rules.
   for(let j=0;j<4;j++){let y=143+j*6,xx=x+Math.round(Math.sin(y*.10+x*.02)*8+(y-110)*.28);r(xx-6+(j%2)*4,y,10,4,'#727e76');r(xx-5+(j%2)*4,y,8,1,'#a4aa94');}
  }
  for(let x=20;x<WORLD_WIDTH;x+=78){const y=174+Math.round(hash(x,6)*5);r(x,y,12,3,'#5b7547');r(x+2,y-3,5,4,'#91a461');}
 });
 return {sky,far,street,road};
}
function forestBushSprite(){
 if(!forestBushArt)forestBushArt=makeCityLayer(58,35,({r,poly,hash})=>{
  for(let i=0;i<45;i++){const a=hash(i,11)*6.28,t=Math.sqrt(hash(i,22)),x=29+Math.cos(a)*t*25,y=21+Math.sin(a)*t*13;r(x-4,y-3,8+i%4,6+i%3,['#294a35','#375f3e','#4a7445','#638749','#7b9957'][Math.floor(i/9)]);}
  for(let i=0;i<21;i++){let x=8+hash(i,33)*42,y=6+hash(i,44)*21;r(x,y,3,2,'#93a967');}
 });return forestBushArt;
}
function drawForestBackground(){
 if(!forestLayers)forestLayers=buildForestStage();
 const l=forestLayers,cam=Math.round(camera);g.drawImage(l.sky,0,0);g.drawImage(l.far,-Math.round(cam*.55),0);g.drawImage(l.street,-cam,0);g.drawImage(l.road,-cam,0);
 if(state==='play'||state==='pause')drawSkyDrone();
 for(const b of FOREST_BUSHES){const x=b.x-cam;if(x<-35||x>W+35)continue;const active=arrival?.mode==='bush'&&arrival.entries.some(e=>e.bush===b&&e.person?.arriving);const wobble=active?Math.round(Math.sin(arrival.t*28+b.seed)*2):0;g.drawImage(forestBushSprite(),Math.round(x-29+wobble),b.y-35);}
}
function createForestEnemy(i,x,y){
 const boss=wave===WAVE_COUNT&&i===forestWaveSize(wave)-1,heavy=i%4===3;
 const hp=boss?86:heavy?40+Math.min(wave,3)*4:34+Math.min(wave,3)*4;
 return {x,y:streetY(y),hp,max:hp,dir:-1,cd:.65+i*.24,hit:0,atk:0,boss,heavy,police:false,femalePolice:false,blackClothes:false,masked:!boss&&!!militaryMaskDeck[militaryMaskIndex++],variant:i%4,dead:0,walk:0,arriving:true,bushJump:0,bushReveal:0};
}
function startForestArrival(){
 const candidates=FOREST_BUSHES.filter(b=>b.x>=hero.x+40&&b.x<=Math.min(camera+W-14,WORLD_WIDTH-25));
 const list=candidates.length?candidates:[FOREST_BUSHES.reduce((best,b)=>Math.abs(b.x-hero.x-90)<Math.abs(best.x-hero.x-90)?b:best)];
 arrival={mode:'bush',t:0,done:false,passengers:[],entries:Array.from({length:forestWaveSize(wave)},(_,i)=>({bush:list[i%list.length],begin:.65+i*.36,person:null,index:i}))};
}
function updateForestArrival(dt){
 const a=arrival;a.t+=dt;
 for(const entry of a.entries){
   if(a.t<entry.begin)continue;
   const b=entry.bush,i=entry.index,k=clamp((a.t-entry.begin)/.62,0,1);
   if(!entry.person){const e=createForestEnemy(i,b.x,STREET_TOP_Y);entry.person=e;foes.push(e);a.passengers.push(e);if(a.passengers.length===1)beginEnemyQuip(a);}
   const e=entry.person;if(!e.arriving)continue;
   e.x=clamp(b.x-(12+i%3*13)*easeArrival(k),22,WORLD_WIDTH-22);e.y=streetY(STREET_TOP_Y+(7+(i%3)*10)*easeArrival(k));
   e.bushJump=20*Math.sin(k*Math.PI);e.bushReveal=k;e.walk+=dt*9;
   if(k>=1){e.arriving=false;e.bushJump=0;e.bushReveal=1;}
 }
 if(a.entries.every(e=>e.person&&!e.person.arriving)){a.done=true;arrival=null;}
}
