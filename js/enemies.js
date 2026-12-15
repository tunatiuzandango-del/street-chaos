// Assign the closest integer to 70% over the whole stage (unmasked final boss is exempt).
let militaryMaskDeck=[],militaryMaskIndex=0,policeSpawnIndex=0,femalePoliceSlot=0;
function resetMilitaryMasks(){
  const total=stage===3?Array.from({length:WAVE_COUNT},(_,i)=>forestWaveSize(i+1)).reduce((a,b)=>a+b,0)-1:WAVE_COUNT*ENEMIES_PER_VAN-BLACK_CLOTHES_WAVES.length-1,masked=Math.round(total*MILITARY_MASK_RATIO);
  militaryMaskDeck=Array.from({length:total},(_,i)=>i<masked);
  for(let i=total-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[militaryMaskDeck[i],militaryMaskDeck[j]]=[militaryMaskDeck[j],militaryMaskDeck[i]];}
  militaryMaskIndex=0;
  policeSpawnIndex=0;femalePoliceSlot=Math.floor(Math.random()*POLICE_COUNT);
}
function createArrivalEnemy(i,x,y){
  const police=i===0,blackClothes=i===BLACK_CLOTHES_SLOT&&BLACK_CLOTHES_WAVES.includes(wave),boss=wave===WAVE_COUNT&&i===4,heavy=i===3||i===4;
  const femalePolice=police&&policeSpawnIndex++===femalePoliceSlot;
  const difficulty=Math.min(wave,3);
  const hp=boss?86:police?30+difficulty*4:heavy?40+difficulty*4:34+difficulty*4;
  return {x,y:streetY(y),hp,max:hp,dir:-1,cd:.65+i*.24,hit:0,atk:0,boss,heavy,police,femalePolice,blackClothes,masked:blackClothes||(!police&&!boss&&!!militaryMaskDeck[militaryMaskIndex++]),variant:i,dead:0,walk:0,arriving:true};
}

// Two separate fictional encounters after waves 1 and 5.
const CIVILIAN_HP=57, CIVILIAN_DAMAGE=6/2;
const CIVILIAN_ENCOUNTER_WAVES=[1,5], LVIV_CIVILIAN_ENCOUNTER_WAVES=[1,4,6], CIVILIAN_ENTRY_DELAY=1.5, LVIV_CIVILIAN_ENTRY_DELAY=1.5;
function civilianEntryDelay(){return stage===2?LVIV_CIVILIAN_ENTRY_DELAY:CIVILIAN_ENTRY_DELAY;}
function civilianEncounterWaves(){return stage===3?[]:stage===2?LVIV_CIVILIAN_ENCOUNTER_WAVES:CIVILIAN_ENCOUNTER_WAVES;}
function civilianEncounterSize(){return stage===3?0:stage===2?2:1;}
const civilianEncounterSpawned=new Set();
let civilianEncounterDelay=0;
function resetCivilianEncounter(){civilianEncounterSpawned.clear();civilianEncounterDelay=0;}
function civilianEncounterPending(){return civilianEncounterWaves().includes(wave)&&!civilianEncounterSpawned.has(wave);}
function spawnCivilianEncounter(){
  if(!civilianEncounterPending()||arrival||foes.some(e=>e.hp>0))return false;
  civilianEncounterSpawned.add(wave);civilianEncounterDelay=0;
  const hp=CIVILIAN_HP;
  for(let i=0;i<civilianEncounterSize();i++){
    const person={civilian:true,x:clamp(hero.x+135+i*28,0,WORLD_WIDTH-22),y:STREET_TOP_Y+i*24,hp,max:hp,dir:-1,cd:.65,hit:0,atk:0,boss:false,heavy:false,police:false,femalePolice:false,blackClothes:false,masked:false,variant:0,dead:0,walk:i*.55,arriving:false};
    foes.push(person);beginCivilianQuip(person);
  }
  return true;
}
function updateCivilianEncounter(dt){
  if(!civilianEncounterPending()||arrival||foes.some(e=>e.hp>0))return;
  civilianEncounterDelay+=dt;
  if(civilianEncounterDelay>=civilianEntryDelay())spawnCivilianEncounter();
}
function updateEnemies(dt,p){for(const e of foes){if(e.hp<=0){e.dead-=dt;continue}if(e.arriving)continue;e.cd-=dt;e.hit-=dt;e.atk-=dt;if(e.hit>0)continue;let ex=p.x-e.x,ey=p.y-e.y;e.dir=ex>=0?1:-1;if(Math.abs(ex)>23||Math.abs(ey)>11){let speed=e.boss?24:36;e.x+=Math.sign(ex)*Math.min(Math.abs(ex),speed*dt);e.y=streetY(e.y+Math.sign(ey)*Math.min(Math.abs(ey),speed*.7*dt));e.walk+=dt*9}else if(e.cd<=0){e.atk=.23;e.cd=e.boss?.9:1.35;if(p.inv<=0&&p.jump<=0){p.hp=Math.max(0,p.hp-(e.civilian?CIVILIAN_DAMAGE:e.boss?13:6));p.hit=.19;p.inv=.85;burst(p.x,p.y-25,'#f66c64');beep(55,.12);if(!p.hp)state='lose'}}}for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){let a=foes[i],b=foes[j];if(a.hp<=0||b.hp<=0||a.arriving||b.arriving)continue;let dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<15&&Math.abs(dy)<10){let d=(10-Math.abs(dy))*.15,sign=dy>=0?1:-1;a.y=streetY(a.y-d*sign);b.y=streetY(b.y+d*sign)}}foes=foes.filter(e=>e.hp>0||e.dead>0);}
function enemySheetName(e){return e.civilian?'CIVILIAN':e.boss?'BOSS':e.blackClothes?'BLACK_CLOTHES':e.police?(e.femalePolice?'POLICE_FEMALE':'POLICE'):e.heavy?'ELITE':e.variant===2?'COMMANDO':'SOLDIER'}
function enemyFrame(e){
  if(e.civilian){if(e.hp<=0)return 7;if(e.hit>0)return 6;if(e.atk>0)return Math.floor(clock*14)%2?3:4;const moving=hero&&(Math.abs(hero.x-e.x)>23||Math.abs(hero.y-e.y)>11);return moving?(civilianGaitPhase(e.walk)%2?2:1):(Math.floor(clock*7)%2?0:5);}
  if(e.hp<=0||e.hit>0)return 6;
  if(e.atk>0)return e.police?4:(e.boss||e.heavy?4:3);
  let moving=hero&&(Math.abs(hero.x-e.x)>23||Math.abs(hero.y-e.y)>11);
  if(e.arriving||moving)return gaitPhase(e.walk)<2?1:2;
  return 0;
}
// Match the visible standing height of both heroes (50 px), not the 64 px tile.
const HERO_BODY_HEIGHT=50;
const ENEMY_BODY_BOUNDS={CIVILIAN:{height:60,bottom:59},BOSS:{height:56,bottom:60},BLACK_CLOTHES:{height:59,bottom:61},POLICE:{height:59,bottom:61},POLICE_FEMALE:{height:59,bottom:61},SOLDIER:{height:57,bottom:60},ELITE:{height:58,bottom:61},COMMANDO:{height:56,bottom:60}};
// Face-covering patches in original 64px cells: preserve every pixel outside the lower face.
const MASK_FACE_REGIONS={
 SOLDIER:[[31,14,39,18],[31,14,39,18],[32,15,41,19],[27,13,35,17],[24,13,32,17],[30,12,39,16],[20,10,29,15],[29,13,37,18]],
 COMMANDO:[[26,12,38,16],[26,12,39,16],[27,12,39,16],[23,12,35,16],[18,11,30,15],[27,10,38,15],[18,10,27,15],[27,12,37,16]],
 ELITE:[[31,13,39,17],[31,13,40,17],[32,13,41,17],[27,13,35,17],[24,13,31,17],[32,10,40,14],[20,10,28,15],[29,11,38,15]]
};
const maskedEnemyCache=new Map();
function maskedEnemyFrame(name,idx,im,sx,sy,sw,sh,walking,step){
  const region=MASK_FACE_REGIONS[name]?.[idx];if(!region)return null;
  const key=name+':'+idx+':'+step;if(maskedEnemyCache.has(key))return maskedEnemyCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=64;
  const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;
  if(walking)q.drawImage(walking,0,0);else q.drawImage(im,sx,sy,sw,sh,0,0,64,64);
  const frame=q.getImageData(0,0,64,64),d=frame.data;
  const [left,top,right,bottom]=region;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    // Taper the covering around the cheek and jaw; keep transparency and black outlines.
    if(y===bottom-1&&(x===left||x===right-1))continue;
    const p=(y*64+x)*4,r=d[p],g=d[p+1],b=d[p+2];if(d[p+3]<80||r+g+b<65)continue;
    const lum=(r*3+g*5+b*2)/10;
    const shade=Math.round(19+lum*.24+(y===top?6:0));
    d[p]=shade;d[p+1]=shade+3;d[p+2]=shade+4;
  }
  q.putImageData(frame,0,0);maskedEnemyCache.set(key,c);return c;
}
// Distinct fictional black-clothed opponent, derived from the cap-wearing animation silhouette.
// The original police atlas remains unchanged. All animation frames have a dark cap,
// jacket, trousers and face covering. No visible uniform colors or insignia.
const blackClothesCache=new Map();
const BLACK_FACE_BOXES=[[25,7,42,21],[26,7,44,21],[29,7,46,21],[25,7,43,20],[24,5,42,20],[30,5,47,20],[13,7,34,23],[24,5,44,20]];
function blackClothesFrame(idx,im,sx,sy,sw,sh,walking,step){
  const key=idx+':'+step;if(blackClothesCache.has(key))return blackClothesCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=64;
  const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;
  if(walking)q.drawImage(walking,0,0);else q.drawImage(im,sx,sy,sw,sh,0,0,64,64);
  const img=q.getImageData(0,0,64,64),d=img.data;
  const box=BLACK_FACE_BOXES[idx];
  const warm=(r,g,b)=>r>95&&r>g+11&&g>b+8;
  // Detect the visible face within the upper part of each original animation cell.
  let top=64,bottom=-1,left=64,right=-1;
  for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){
    const p=(y*64+x)*4;if(d[p+3]>80&&warm(d[p],d[p+1],d[p+2])){top=Math.min(top,y);bottom=Math.max(bottom,y);left=Math.min(left,x);right=Math.max(right,x);}
  }
  const maskY=top<=bottom?top+Math.max(2,Math.floor((bottom-top+1)*.38)):box[1]+6;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const p=(y*64+x)*4;if(d[p+3]<1)continue;
    const R=d[p],G=d[p+1],B=d[p+2],lum=(R*3+G*5+B*2)/10;
    const face=x>=left&&x<=right&&y>=top&&y<=bottom;
    const skin=warm(R,G,B);
    const hand=skin&&y>=19&&y<45&&(x<19||x>43);
    if(skin&&((face&&y<maskY)||hand))continue;
    const mask=face&&y>=maskY;
    const shade=mask?Math.round(13+lum*.12):Math.round(8+lum*.24);
    d[p]=shade;d[p+1]=shade+2;d[p+2]=shade+4;
  }
  q.putImageData(img,0,0);blackClothesCache.set(key,c);return c;
}
// Alternate fictional police officer: use original motion frames, new facial pixels
// and a tied-back hairstyle. Original atlas and every other NPC stay unchanged.
const femalePoliceCache=new Map();
const FEMALE_HEAD_HINTS=[[32,12],[34,12],[37,12],[34,12],[33,12],[40,12],[22,14],[34,12]];
function femalePoliceFrame(idx,im,sx,sy,sw,sh,walking,step){
  const key=idx+':'+step;if(femalePoliceCache.has(key))return femalePoliceCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=64;
  const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;
  if(walking)q.drawImage(walking,0,0);else q.drawImage(im,sx,sy,sw,sh,0,0,64,64);
  const frame=q.getImageData(0,0,64,64),d=frame.data;
  const [hx,hy]=FEMALE_HEAD_HINTS[idx];let left=64,right=-1,top=64,bottom=-1;
  for(let y=Math.max(0,hy-7);y<Math.min(25,hy+10);y++)for(let x=Math.max(0,hx-11);x<Math.min(64,hx+11);x++){
    const p=(y*64+x)*4,R=d[p],G=d[p+1],B=d[p+2];
    if(d[p+3]>128&&R>110&&R>G+9&&G>B+7){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  }
  if(right-left<3||bottom-top<3){femalePoliceCache.set(key,c);return c;}
  // Redraw the lower face and preserve the cap and eye line.
  const cheekY=top+Math.max(2,Math.floor((bottom-top+1)*.48));
  const cheekX=Math.round((left+right)/2);
  for(let y=cheekY;y<=bottom;y++)for(let x=left;x<=right;x++){
    const p=(y*64+x)*4,R=d[p],G=d[p+1],B=d[p+2];
    if(d[p+3]<128)continue;
    if((R>95&&R>G+8&&G>B+6)||(x>=cheekX&&y>=bottom-2&&R<100&&G<90&&B<85&&R>=B)){
      const shade=Math.max(0,Math.min(3,Math.floor((R+G+B)/130)));
      const tones=[[137,83,65],[176,111,83],[210,151,111],[239,190,147]],a=tones[shade];
      d[p]=a[0];d[p+1]=a[1];d[p+2]=a[2];
    }
  }
  q.putImageData(frame,0,0);
  // Auburn ponytail at the rear of the cap, animated subtly with walking poses.
  const hairX=Math.max(1,left-5),hairY=Math.max(2,top-2),sway=step===1||step===3?1:0;
  const r=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h);};
  r(hairX+1,hairY+1,6,5,'#29232b');r(hairX+1,hairY+3,4,7,'#34272b');
  r(hairX-1-sway,hairY+7,5,7,'#39292a');r(hairX-sway,hairY+8,3,5,'#88543d');
  r(hairX+2,hairY+2,2,6,'#79503e');r(hairX+3,hairY+5,2,2,'#b28359');
  // Small hair tie and a soft highlight distinguish the silhouette.
  r(hairX+1,hairY+6,3,1,'#637080');r(hairX-sway,hairY+12,2,2,'#4f352c');
  femalePoliceCache.set(key,c);return c;
}
// Four real stride phases: alternating planted and lifted feet.
// Only the lower body is rebuilt for walking; all other frames are original.
const CIVILIAN_GAIT=[
  {far:[24,32,29,37,31,44],near:[20,31,13,36,9,40],upper:1},
  {far:[24,32,23,38,23,44],near:[20,31,25,35,28,40],upper:2},
  {far:[24,32,15,36,10,40],near:[20,31,28,37,32,44],upper:1},
  {far:[24,32,27,35,29,40],near:[20,31,21,38,21,44],upper:2}
];
const civilianGaitPhase=walk=>Math.floor(walk*1.4)%4;
const civilianWalkCache=new Map();
function civilianWalkSprite(im,step){
  if(civilianWalkCache.has(step))return civilianWalkCache.get(step);
  const pose=CIVILIAN_GAIT[step],c=document.createElement('canvas');c.width=c.height=48;
  const q=c.getContext('2d');q.imageSmoothingEnabled=false;
  const sw=Math.floor(im.naturalWidth/3),sh=Math.floor(im.naturalHeight/3);
  // Retain every pixel of the original head, shirt, hands and waist.
  q.drawImage(im,pose.upper*sw,0,sw,sh*29/48,0,0,48,29);
  const px=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(Math.round(x),Math.round(y),w,h);};
  function segment(ax,ay,bx,by,width,col){
    const count=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1);
    for(let k=0;k<=count;k++){
      const u=k/count;px(ax+(bx-ax)*u-width/2,ay+(by-ay)*u-width/2,width,width,col);
    }
  }
  function leg(points,near){
    const [hx,hy,kx,ky,fx,fy]=points;
    segment(hx,hy,kx,ky,8,'#2b3245');segment(kx,ky,fx,fy-2,6,'#2b3245');
    segment(hx,hy,kx,ky,6,near?'#627b91':'#38476a');segment(kx,ky,fx,fy-2,4,near?'#627b91':'#38476a');
    segment(hx-1,hy,kx-1,ky,2,near?'#8393a4':'#53637d');
    px(kx-1,ky,3,2,near?'#c39b72':'#977657');
    px(fx-3,fy-3,7,4,'#211e25');px(fx-2,fy-2,7,2,'#a99d8b');px(fx-3,fy,9,1,'#ded1b9');
  }
  leg(pose.far,false);leg(pose.near,true);
  q.drawImage(im,pose.upper*sw,sh*27/48,sw,sh*3/48,0,27,48,3);
  civilianWalkCache.set(step,c);return c;
}
function sheetSprite(name,frame,x,y,dir,scale=1,alpha=1,step=-1,masked=false){
  const im=enemyImgs[name==='BLACK_CLOTHES'||name==='POLICE_FEMALE'?'POLICE':name];
  if(!im||!im.complete||!im.naturalWidth)return;
  const cols=3,rows=3,sw=Math.floor(im.naturalWidth/cols),sh=Math.floor(im.naturalHeight/rows);
  const idx=Math.max(0,Math.min(7,frame));
  const sx=(idx%cols)*sw, sy=Math.floor(idx/cols)*sh;
  const dw=Math.round(64*scale), dh=Math.round(64*scale);
  const bottom=ENEMY_BODY_BOUNDS[name].bottom;
  const anchorY=Math.round((bottom+1)*dh/64);
  g.save();
  g.globalAlpha=alpha;
  g.translate(Math.round(x),Math.round(y));
  g.scale(dir*(name==='POLICE_FEMALE'?.87:1),name==='POLICE_FEMALE'?.94:1);
  const walking=step<0||name==='BOSS'?null:name==='CIVILIAN'?civilianWalkSprite(im,step):walkSprite(im,sx,sy,sw,sh,step);
  const art=name==='POLICE_FEMALE'?femalePoliceFrame(idx,im,sx,sy,sw,sh,walking,step):name==='BLACK_CLOTHES'?blackClothesFrame(idx,im,sx,sy,sw,sh,walking,step):masked?maskedEnemyFrame(name,idx,im,sx,sy,sw,sh,walking,step)||walking:walking;
  if(art)g.drawImage(art,-Math.round(dw/2),-anchorY,dw,dh);
  else g.drawImage(im,sx,sy,sw,sh,-Math.round(dw/2),-anchorY,dw,dh);
  g.restore();
}
function guard(e){
  const x=e.x-camera,y=e.y,name=enemySheetName(e),scale=(e.boss?BOSS_BODY_HEIGHT:HERO_BODY_HEIGHT)/ENEMY_BODY_BOUNDS[name].height,alpha=e.hp>0?1:Math.max(0,e.dead/.45);
  rect(x-12,y,24,3,'#2e293c');
  const frame=enemyFrame(e),emerging=stage===3&&e.arriving&&e.bushReveal!==undefined;
  if(emerging){g.save();g.beginPath();g.rect(x-45,y-90,90,90*clamp(e.bushReveal+.2,0,1));g.clip();}
  sheetSprite(name,frame,x,y-(emerging?e.bushJump:0),e.dir,scale,alpha,frame===1||frame===2?(e.civilian?civilianGaitPhase(e.walk):gaitPhase(e.walk)):-1,e.masked);
  if(emerging)g.restore();
  if(e.hp>0&&!emerging){
    const barY=y-(e.boss?BOSS_BODY_HEIGHT+6:55),barW=e.boss?38:22;
    rect(x-barW/2,barY,barW,3,'#22202e');
    rect(x-barW/2,barY,barW*e.hp/e.max,3,e.police?'#80b6ff':e.boss?'#f19c6e':'#b6c479');
  }
}
