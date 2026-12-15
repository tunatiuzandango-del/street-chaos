function start(name,level=1,carriedScore=0){stage=level;stopIntroBeat();stopCombatBeat();stopFinaleMusic();resetSkyDrone();intro=null;ending=null;arrival=null;parkedVehicles=[];resetMilitaryMasks();resetWaveQuips();resetEnemyQuips();resetCivilianQuip();resetCivilianEncounter();hero={name,x:45,y:148,dir:1,hp:100,energy:40,atk:0,kind:'',jump:0,hit:0,walk:0,move:false,inv:0,hitDone:false,combo:0,comboNext:0,comboWindow:0,queuedAttack:false,attackLength:.27};foes=[];particles=[];drops=[];wave=0;camera=0;score=carriedScore;nextWave=0;gate=0;state='play';keys.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'));spawn();beep(330,.12)}
const heroBodyMetrics={};
function measureHeroBody(name,im){
  if(heroBodyMetrics[name])return heroBodyMetrics[name];
  const c=document.createElement('canvas');c.width=96;c.height=76;
  const q=c.getContext('2d');q.drawImage(im,0,0,96,76,0,0,96,76);
  const data=q.getImageData(0,0,96,76).data;
  let top=76,bottom=-1;
  const rows=[];
  for(let y=0;y<76;y++){
    let left=58,right=-1,n=0;
    for(let x=24;x<58;x++)if(data[(y*96+x)*4+3]>180){n++;left=Math.min(left,x);right=x;}
    if(n>=3){top=Math.min(top,y);bottom=y;rows.push({y,width:right-left+1});}
  }
  const h=bottom-top+1;
  const torso=rows.filter(r=>r.y>=top+h*.30&&r.y<=top+h*.62).map(r=>r.width).sort((a,b)=>a-b);
  const width=torso.length?torso[Math.floor(torso.length/2)]:28;
  const result={height:h>=30&&h<=65?h:50,width:width>=10&&width<=34?width:28};
  heroBodyMetrics[name]=result;return result;
}
function heroVisualScale(name,im){
  const bondar=armedImgs.BONDAR;
  if(!im||!im.complete||im.naturalWidth!==384||!bondar||!bondar.complete||bondar.naturalWidth!==384)
    return {x:name==='PASHA'?.86:name==='KLADOVKA'?.79:1,y:name==='KLADOVKA'?KLADOVKA_BODY_PX/50:1};
  const base=measureHeroBody('BONDAR',bondar),body=measureHeroBody(name,im);
  const k=BONDAR_BODY_PX/base.height;
  if(name==='BONDAR')return {x:k,y:k};
  const desiredWidth=base.width*k*(name==='PASHA'?.86:.79);
  return {x:desiredWidth/body.width,y:name==='KLADOVKA'?KLADOVKA_BODY_PX/body.height:1};
}
