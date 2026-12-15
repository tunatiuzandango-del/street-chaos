// Assign the closest integer to 70% over the whole seven-wave stage.
let militaryMaskDeck=[],militaryMaskIndex=0;
function resetMilitaryMasks(){
  const total=WAVE_COUNT*ENEMIES_PER_VAN,masked=Math.round(total*MILITARY_MASK_RATIO);
  militaryMaskDeck=Array.from({length:total},(_,i)=>i<masked);
  for(let i=total-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[militaryMaskDeck[i],militaryMaskDeck[j]]=[militaryMaskDeck[j],militaryMaskDeck[i]];}
  militaryMaskIndex=0;
}
function createArrivalEnemy(i,x,y){
  const police=i===0,boss=wave===WAVE_COUNT&&i===4,heavy=i===3||i===4;
  const difficulty=Math.min(wave,3);
  const hp=boss?86:police?30+difficulty*4:heavy?40+difficulty*4:34+difficulty*4;
  return {x,y:streetY(y),hp,max:hp,dir:-1,cd:.65+i*.24,hit:0,atk:0,boss,heavy,police,masked:!police&&!!militaryMaskDeck[militaryMaskIndex++],variant:i,dead:0,walk:0,arriving:true};
}

function updateEnemies(dt,p){for(const e of foes){if(e.hp<=0){e.dead-=dt;continue}if(e.arriving)continue;e.cd-=dt;e.hit-=dt;e.atk-=dt;if(e.hit>0)continue;let ex=p.x-e.x,ey=p.y-e.y;e.dir=ex>=0?1:-1;if(Math.abs(ex)>23||Math.abs(ey)>11){let speed=e.boss?24:36;e.x+=Math.sign(ex)*Math.min(Math.abs(ex),speed*dt);e.y=streetY(e.y+Math.sign(ey)*Math.min(Math.abs(ey),speed*.7*dt));e.walk+=dt*9}else if(e.cd<=0){e.atk=.23;e.cd=e.boss?.9:1.35;if(p.inv<=0&&p.jump<=0){p.hp=Math.max(0,p.hp-(e.boss?13:6));p.hit=.19;p.inv=.85;burst(p.x,p.y-25,'#f66c64');beep(55,.12);if(!p.hp)state='lose'}}}for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){let a=foes[i],b=foes[j];if(a.hp<=0||b.hp<=0||a.arriving||b.arriving)continue;let dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<15&&Math.abs(dy)<10){let d=(10-Math.abs(dy))*.15,sign=dy>=0?1:-1;a.y=streetY(a.y-d*sign);b.y=streetY(b.y+d*sign)}}foes=foes.filter(e=>e.hp>0||e.dead>0);}
function enemySheetName(e){return e.police?'POLICE':e.heavy?'ELITE':e.variant===2?'COMMANDO':'SOLDIER'}
function enemyFrame(e){
  if(e.hp<=0||e.hit>0)return 6;
  if(e.atk>0)return e.police?4:(e.boss||e.heavy?4:3);
  let moving=hero&&(Math.abs(hero.x-e.x)>23||Math.abs(hero.y-e.y)>11);
  if(e.arriving||moving)return gaitPhase(e.walk)<2?1:2;
  return 0;
}
// Match the visible standing height of both heroes (50 px), not the 64 px tile.
const HERO_BODY_HEIGHT=50;
const ENEMY_BODY_BOUNDS={POLICE:{height:59,bottom:61},SOLDIER:{height:57,bottom:60},ELITE:{height:58,bottom:61},COMMANDO:{height:56,bottom:60}};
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
function sheetSprite(name,frame,x,y,dir,scale=1,alpha=1,step=-1,masked=false){
  const im=enemyImgs[name];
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
  g.scale(dir,1);
  const walking=step<0?null:walkSprite(im,sx,sy,sw,sh,step);
  const art=masked?maskedEnemyFrame(name,idx,im,sx,sy,sw,sh,walking,step)||walking:walking;
  if(art)g.drawImage(art,-Math.round(dw/2),-anchorY,dw,dh);
  else g.drawImage(im,sx,sy,sw,sh,-Math.round(dw/2),-anchorY,dw,dh);
  g.restore();
}
function guard(e){
  const x=e.x-camera,y=e.y,name=enemySheetName(e),scale=HERO_BODY_HEIGHT/ENEMY_BODY_BOUNDS[name].height,alpha=e.hp>0?1:Math.max(0,e.dead/.45);
  rect(x-12,y,24,3,'#2e293c');
  const frame=enemyFrame(e);
  sheetSprite(name,frame,x,y,e.dir,scale,alpha,frame===1||frame===2?gaitPhase(e.walk):-1,e.masked);
  if(e.hp>0){
    rect(x-11,y-55,22,3,'#22202e');
    rect(x-11,y-55,22*e.hp/e.max,3,e.police?'#80b6ff':e.boss?'#f19c6e':'#b6c479');
  }
}
