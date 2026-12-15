// v0.4.1: animate leg depth and position without reflecting any shoe pixels.
const walkCache=new WeakMap();
function walkSprite(im,sx,sy,sw,sh,step){
  if(!im||!im.complete||!im.naturalWidth)return null;
  let cache=walkCache.get(im);if(!cache){cache=new Map();walkCache.set(im,cache)}
  const key=[sx,sy,sw,sh,step].join(':');if(cache.has(key))return cache.get(key);
  const source=document.createElement('canvas');source.width=64;source.height=64;
  const sg=source.getContext('2d',{willReadFrequently:true});sg.imageSmoothingEnabled=false;
  sg.drawImage(im,sx,sy,sw,sh,0,0,64,64);
  const out=document.createElement('canvas');out.width=64;out.height=64;
  const og=out.getContext('2d');og.imageSmoothingEnabled=false;
  if(step===0){og.drawImage(source,0,0);cache.set(key,out);return out}
  const pixels=sg.getImageData(0,0,64,64).data;
  const cut=42, shoeY=52;
  const opaque=(x,y)=>pixels[(y*64+x)*4+3]>90;
  function bounds(y,min,max){let lo=max,hi=-1;for(let x=min;x<max;x++)if(opaque(x,y)){lo=Math.min(lo,x);hi=x}return hi<lo?null:[lo,hi+1]}
  const waist=bounds(cut,0,64)||[22,42],axis=Math.round((waist[0]+waist[1])/2);
  function splitAt(y){
    let split=axis,best=99;
    if(y>=46)for(let x=Math.max(1,axis-8);x<=Math.min(63,axis+8);x++){
      if(!opaque(x,y)&&!opaque(x-1,y)&&Math.abs(x-axis)<best){best=Math.abs(x-axis);split=x}
    }
    return split;
  }
  const left=bounds(shoeY,0,axis),right=bounds(shoeY,axis,64);
  if(!left||!right){cache.set(key,source);return source}
  og.drawImage(source,0,0,64,cut,0,0,64,cut);
  if(step===2){
    // The near leg now leads and the far leg trails. Reuse the two original
    // stride contours, exchanging trouser detail from left to right with
    // positive-width sampling. Keep both original boot silhouettes exactly.
    og.drawImage(source,0,cut,64,64-cut,0,cut,64,64-cut);
    const frame=og.getImageData(0,0,64,64);
    for(let y=cut;y<shoeY;y++){
      const split=splitAt(y),l=bounds(y,0,split),r=bounds(y,split,64);
      if(!l||!r)continue;
      const blend=Math.min(1,(y-cut+1)/3);
      for(const [from,to] of [[l,r],[r,l]]){
        for(let x=to[0];x<to[1];x++){
          const dst=(y*64+x)*4;
          if(pixels[dst+3]<=90)continue;
          const sample=from[0]+Math.min(from[1]-from[0]-1,Math.floor((x-to[0])*(from[1]-from[0])/(to[1]-to[0])));
          const src=(y*64+sample)*4;
          if(pixels[src+3]<=90)continue;
          for(let c=0;c<3;c++)frame.data[dst+c]=Math.round(pixels[dst+c]*(1-blend)+pixels[src+c]*blend);
        }
      }
    }
    // Swap depth shading gently; keep the shape and direction of each boot.
    for(let y=shoeY;y<64;y++){
      const split=splitAt(y);
      for(let x=0;x<64;x++){
        const i=(y*64+x)*4;if(!frame.data[i+3])continue;
        const shade=x<split?.83:1.12;
        for(let c=0;c<3;c++)frame.data[i+c]=Math.min(255,Math.round(frame.data[i+c]*shade));
      }
    }
    og.putImageData(frame,0,0);
  }else{
    // Passing poses: independently translate the original legs toward the
    // hips. The entire foot moves as a rigid patch (no flip or compression).
    const span=(right[0]+right[1]-left[0]-left[1])/2;
    const shift=Math.round(span*.32);
    const nearLeads=step===3;
    for(const side of (nearLeads?[-1,1]:[1,-1])){
      const lift=(nearLeads?side===1:side===-1)?3:0;
      for(let y=cut;y<64;y++){
        const t=Math.min(1,(y-cut)/(shoeY-cut));
        const split=splitAt(y),min=side===-1?0:split,max=side===-1?split:64;
        const dx=Math.round(-side*shift*t),dy=-Math.round(lift*t);
        og.drawImage(source,min,y,max-min,1,min+dx,y+dy,max-min,1);
      }
    }
  }
  cache.set(key,out);return out;
}
function gaitPhase(walk){return Math.floor(walk)%4;}
// Three arcade animation sequences per hero; based on the approved sprite atlas.
const COMBO_FRAMES={
  BONDAR:[[5,6,7,8],[8,7,6,5],[0,8,8,0]],
  PASHA:[[5,6,7,8],[8,7,6,5],[5,7,6,8]],
  KLADOVKA:[[5,6,7,8],[8,7,6,5],[6,7,8,5]]
};
let bondarThrustArt=null;
function weaponPose(frame,step,progress,name,combo=0){
  if(frame===3){const i=Math.min(3,Math.max(0,Math.floor(progress*4)));return (COMBO_FRAMES[name]||COMBO_FRAMES.BONDAR)[combo][i];}
  if(frame===6)return 9;if(frame===5)return 10;if(frame===7)return 11;
  if(step>=0)return 1+(step%4);
  return 0;
}
function makeBondarThrust(im){
  const c=document.createElement('canvas');c.width=96;c.height=76;
  const q=c.getContext('2d');q.imageSmoothingEnabled=false;
  q.drawImage(im,0,152,96,76,0,0,96,76);
  q.clearRect(54,39,42,25);
  const fill=(color,points)=>{q.fillStyle=color;q.beginPath();q.moveTo(...points[0]);for(let j=1;j<points.length;j++)q.lineTo(...points[j]);q.closePath();q.fill();};
  fill('#242631',[[50,47],[85,46],[92,48],[86,51],[50,51]]);
  fill('#e6e7dc',[[54,48],[84,47],[89,48],[84,49],[54,50]]);
  q.fillStyle='#b5bdc1';q.fillRect(55,50,28,1);
  q.fillStyle='#a98b49';q.fillRect(52,45,2,9);
  return c;
}
function comboStreak(name,combo,progress){
  if(combo!==2||progress<.25||progress>=.76)return;
  const p=(progress-.25)/.51;g.globalAlpha=Math.max(.2,1-p*.65);
  g.strokeStyle=name==='KLADOVKA'?'#e7ba76':'#e5e9ef';g.lineWidth=1;
  g.beginPath();
  if(name==='BONDAR'){g.moveTo(12,-19);g.lineTo(46,-19);g.moveTo(20,-16);g.lineTo(40,-16);}
  else if(name==='PASHA'){g.moveTo(15,-34);g.lineTo(35,-17);g.moveTo(14,-16);g.lineTo(35,-33);}
  else{g.ellipse(6,-25,31,12,0,.12,Math.PI*1.8);}
  g.stroke();g.globalAlpha=1;
}
function armedSprite(name,frame,x,y,dir,step=-1,progress=0,combo=0){
  const im=armedImgs[name];if(frame===4||!im||!im.complete||im.naturalWidth!==384)return false;
  const idx=weaponPose(frame,step,progress,name,combo);
  const phase=Math.min(3,Math.floor(progress*4));
  const k=heroVisualScale(name,im);
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*k.x,k.y);
  if(frame===3&&combo===2&&name==='BONDAR'&&(phase===1||phase===2)){
    if(!bondarThrustArt)bondarThrustArt=makeBondarThrust(im);
    g.drawImage(bondarThrustArt,-44,-66,96,76);
  }else if(frame===3&&combo===2&&name==='KLADOVKA'&&phase===1){
    g.save();g.scale(-1,1);g.drawImage(im,(idx%4)*96,Math.floor(idx/4)*76,96,76,-48,-66,96,76);g.restore();
  }else g.drawImage(im,(idx%4)*96,Math.floor(idx/4)*76,96,76,-48,-66,96,76);
  if(frame===3)comboStreak(name,combo,progress);
  g.restore();return true;
}
const isHeadspin=p=>p.name==='KLADOVKA'&&p.kind==='kick'&&p.atk>0;
function drawHeadspin(x,y,dir,progress){
  if(!headspinAtlas.complete||headspinAtlas.naturalWidth!==192||headspinAtlas.naturalHeight!==96)return false;
  const idx=Math.min(7,Math.max(0,Math.floor(progress*HEADSPIN_DURATION*16)%8));
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);
  g.drawImage(headspinAtlas,(idx%4)*48,Math.floor(idx/4)*48,48,48,-29,-55,58,58);
  g.restore();return true;
}
function sprite(name,frame,x,y,dir,step=-1,progress=0,combo=0){if(armedSprite(name,frame,x,y,dir,step,progress,combo))return;if(name==='KLADOVKA'){const im=kladovkaAtlas;if(!im.complete||im.naturalWidth!==192)return;const idx=step>=0?[1,8,2,8][step]:frame;const k=heroVisualScale(name,armedImgs[name]);g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*k.x,k.y);g.drawImage(im,(idx%3)*64,Math.floor(idx/3)*64,64,64,-32,-60,64,64);g.restore();return}const im=imgs[name][frame];if(!im||!im.complete||!im.naturalWidth)return;const art=step<0?im:walkSprite(im,0,0,64,64,step)||im;const k=heroVisualScale(name,armedImgs[name]);g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*k.x,k.y);g.drawImage(art,-32,-60);g.restore()}
