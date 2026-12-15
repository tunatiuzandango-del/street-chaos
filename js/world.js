// v0.5: original pixel-art scenery inspired by Kryvyi Rih street references.
// Decorative composite, not a geographical reconstruction. Game coordinates unchanged.
let cityLayers=null;
// Three non-interactive, fictional two-color flags in world coordinates.
const CITY_FLAGS=[525,2095,3505];
// Ordered districts: [id, HUD name, start, end, original drawing origin].
const CITY_DISTRICTS=[
  [
    "housing",
    "ЖИЛОЙ РАЙОН",
    0,
    285,
    0
  ],
  [
    "market",
    "РЫНОК ЮБИЛЕЙНЫЙ",
    285,
    590,
    245
  ],
  [
    "outskirts",
    "ОКРАИНА",
    590,
    960,
    1390
  ],
  [
    "quarter95",
    "95-Й КВАРТАЛ",
    960,
    1310,
    720
  ],
  [
    "clock",
    "ЦВЕТОЧНЫЕ ЧАСЫ",
    1310,
    1870,
    2940
  ],
  [
    "industrial",
    "ПРОМЫШЛЕННЫЙ РАЙОН",
    1870,
    2240,
    1050
  ],
  [
    "bus",
    "АВТОВОКЗАЛ",
    2240,
    2530,
    465
  ],
  [
    "avenue",
    "СТАРЫЙ ПРОСПЕКТ",
    2530,
    2940,
    1750
  ],
  [
    "theatre",
    "ТЕАТРАЛЬНАЯ ПЛОЩАДЬ",
    2940,
    3300,
    2160
  ],
  [
    "park",
    "ПАРК И НАБЕРЕЖНАЯ",
    3300,
    3730,
    2510
  ],
  [
    "railway",
    "ЖЕЛЕЗНОДОРОЖНЫЙ ВОКЗАЛ ДОЛГИНЦЕВО",
    3730,
    4330,
    3730
  ]
];
const districtOffset=id=>{const d=CITY_DISTRICTS.find(d=>d[0]===id);return d[2]-d[4]};
function cityDistrict(x){const districts=stage===3?FOREST_DISTRICTS:stage===2?LVIV_DISTRICTS:CITY_DISTRICTS;return (districts.find(d=>x<d[3])||districts[districts.length-1])[1]}
// Translate old world positions with their original district, not with the new index.
const LEGACY_DISTRICTS=[[0,245,'housing'],[245,465,'market'],[465,720,'bus'],[720,1050,'quarter95'],[1050,1390,'industrial'],[1390,1750,'outskirts'],[1750,2160,'avenue'],[2160,2510,'theatre'],[2510,2940,'park'],[2940,3500,'clock']];
function remapOldX(x){const d=LEGACY_DISTRICTS.find(d=>x>=d[0]&&x<d[1]);return d?x+districtOffset(d[2]):x;}
function makeCityLayer(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;q.fillStyle=col;q.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const line=(x,y,X,Y,col)=>{x=Math.round(x);y=Math.round(y);X=Math.round(X);Y=Math.round(Y);let dx=Math.abs(X-x),sx=x<X?1:-1,dy=-Math.abs(Y-y),sy=y<Y?1:-1,err=dx+dy;while(true){r(x,y,1,1,col);if(x===X&&y===Y)break;let e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}};
  const poly=(p,col)=>{q.fillStyle=col;q.beginPath();q.moveTo(...p[0]);for(let i=1;i<p.length;i++)q.lineTo(...p[i]);q.closePath();q.fill()};
  const label=(s,x,y,size,col,align='center')=>{q.font='bold '+size+'px monospace';q.textAlign=align;q.fillStyle=col;q.fillText(s,x,y)};
  const hash=(a,b=0)=>{let v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
  draw({r,line,poly,label,hash});return c;
}
function buildCity(){
  const sky=makeCityLayer(320,180,({r,poly})=>{
    for(let y=0;y<112;y+=3){let t=y/112;r(0,y,320,3,'rgb('+Math.round(77+105*t)+','+Math.round(125+70*t)+','+Math.round(169+35*t)+')')}
    for(const [x,y,w] of [[17,31,42],[113,19,36],[225,38,57],[286,12,31]]){
      poly([[x,y+6],[x+5,y+3],[x+13,y+3],[x+17,y],[x+28,y],[x+34,y+4],[x+w,y+4],[x+w,y+8],[x,y+8]],'#a5bec9');
      r(x+8,y+7,w-13,2,'#c4cfd0');
    }
  });
  const far=makeCityLayer(Math.max(2200,Math.ceil((WORLD_WIDTH-W)*.55)+W),180,({r,hash})=>{
    for(let i=0;i<Math.ceil((WORLD_WIDTH*.55+W)/38)+1;i++){
      const x=i*38-13,h=17+Math.floor(hash(i,2)*39),top=95-h,ww=30+Math.floor(hash(i,3)*11);
      r(x,top,ww,h,'#92a2a6');r(x+ww-5,top,5,h,'#7e929a');r(x-1,top-1,ww+2,2,'#aab4b3');
      for(let y=top+5;y<93;y+=7)for(let j=0;j<ww-5;j+=6)if(hash(j+y,i)>.2)r(x+j+2,y,3,3,'#748990');
    }
    for(let i=0;i<Math.ceil((WORLD_WIDTH*.55+W)/11)+1;i++){let x=i*11,y=90-Math.floor(hash(i,11)*15);r(x,y,14,98-y,'#6e896f');r(x+3,y-2,8,5,'#829774')}
  });
  const street=makeCityLayer(WORLD_WIDTH,180,({r:rawR,line:rawLine,poly:rawPoly,label:rawLabel,hash})=>{
    let offset=0;
    const r=(x,...args)=>rawR(x+offset,...args);
    const line=(x,y,X,Y,col)=>rawLine(x+offset,y,X+offset,Y,col);
    const poly=(points,col)=>rawPoly(points.map(([x,y])=>[x+offset,y]),col);
    const label=(s,x,...args)=>rawLabel(s,x+offset,...args);
    const panel=(x,base,w,floors,seed,brick=false)=>{
      const unit=floors>8?7:11,h=floors*unit+6,top=base-h,side=12;
      const wall=brick?'#a78d77':'#b2b4ac',light=brick?'#bf9f85':'#c5c6bb',shade=brick?'#806b61':'#858e90';
      poly([[x+w,top],[x+w+side,top+6],[x+w+side,base],[x+w,base]],shade);
      r(x,top,w,h,wall);r(x,top,3,h,light);r(x,base-3,w,3,'#777e7b');
      r(x-2,top-2,w+4,3,'#666f73');r(x+3,top-4,5,3,'#8a8175');r(x+w-13,top-5,4,4,'#777f7e');
      const cols=Math.max(3,Math.floor(w/12)),cw=Math.floor(w/cols);
      for(let j=0;j<floors;j++){
        const y=top+4+j*unit;r(x+1,y+unit-2,w-2,1,brick?'#977e70':'#949c9a');
        for(let k=0;k<cols;k++){
          let xx=x+3+k*cw,windowW=cw-5,n=hash(seed+j*17,k);
          if(n>.46&&k%3!==2){r(xx-1,y,windowW+2,unit-1,'#767f80');r(xx,y+1,windowW,unit-3,n>.76?'#b1c6c6':'#8ca5ad');r(xx+Math.floor(windowW/2),y+1,1,unit-3,'#d4d2bf');r(xx-2,y+unit-2,windowW+4,2,n>.85?'#a58a77':'#d4d2c6')}
          else{r(xx,y,windowW,unit-3,'#586e79');r(xx+1,y+1,windowW-2,Math.max(1,unit-5),n>.25?'#8aa5af':'#647882');r(xx+Math.floor(windowW/2),y,1,unit-3,'#d5d5c9');r(xx-1,y+unit-3,windowW+2,1,light)}
          if(n>.87)r(xx+windowW,y+unit-4,3,3,'#d4d4c7');
        }
        r(x+w+3,y+3,4,Math.max(2,unit-4),'#63777e');
      }
      if(!brick&&seed%2===0){for(let j=0;j<Math.ceil(h/12);j++){let y=top+j*12;r(x+w-9,y,8,Math.min(11,base-y),['#9caeab','#77959d','#b09a87'][j%3])}}
      r(x+Math.floor(w/2)-4,base-10,9,10,'#536568');r(x+Math.floor(w/2)-6,base-11,13,2,shade);
    };
    const tree=(x,y,h,seed,poplar=false)=>{
      const trunk=Math.max(2,Math.round(h/23));
      r(x-trunk/2,y-h*.62,trunk,h*.62,'#6b6653');r(x-trunk/2,y-h*.53,1,h*.53,'#a19470');
      const cols=['#364c3c','#4a6245','#637c4f','#7d935d','#a0aa70'];
      if(poplar){
        const ww=Math.round(h*.22);
        for(let j=0;j<h*.82;j+=3){let t=j/(h*.82),width=Math.max(2,Math.round(ww*Math.sin(Math.PI*(t*.92+.04))));let xx=x-width/2+Math.sin(j*.42+seed)*1.5;r(xx,y-h+j,width,4,cols[0]);r(xx+2,y-h+j,width-2,3,cols[1]);if(width>4)r(xx+3,y-h+j,width-4,2,cols[2+Math.floor(hash(j,seed)*3)]);}
        for(let i=0;i<27;i++){let yy=y-h+5+hash(i,seed)*h*.69,xx=x+(hash(seed,i+13)-.5)*ww*.73;r(xx,yy,2,2,cols[2+Math.floor(hash(i,seed+1)*3)])}
      }else{
        const ww=h*.85;
        for(let i=0;i<55;i++){let a=hash(i,seed)*Math.PI*2,t=Math.sqrt(hash(i,seed+9)),xx=x+Math.cos(a)*t*ww/2,yy=y-h*.56+Math.sin(a)*t*h*.39,s=4+hash(seed,i)*7;r(xx-s/2,yy-s/2,s,s,cols[i<15?0:i<30?1:i<44?2:3]);if(i>38)r(xx-s/2+1,yy-s/2,3,2,cols[4])}
      }
    };
    const shop=(x,y,w,name,col)=>{
      r(x,y,w,18,'#b6aea0');r(x,y,w,5,col);label(name,x+w/2,y+4,5,'#f4e9d1');
      r(x+3,y+7,w-6,11,'#506b70');for(let j=x+5;j<x+w-4;j+=9)r(j,y+7,1,11,'#c0c4b5');
      r(x+w-11,y+7,7,11,'#414f55');r(x+w-6,y+12,1,2,'#e0cba7');
    };
    const lamp=(x,base=111)=>{
      r(x,base-51,2,51,'#535e5b');r(x,base-51,1,51,'#a1a197');
      line(x+1,base-49,x+9,base-60,'#66706a');line(x+9,base-60,x+14,base-62,'#66706a');r(x+12,base-63,6,3,'#777b70');r(x+13,base-61,4,1,'#d2cbb1');
    };
    const van=(x,y,col,kind='van')=>{
      const ww=kind==='bus'?49:kind==='car'?31:37,hh=kind==='car'?9:14;
      r(x+2,y+1,ww-2,2,'#4f5754');
      poly([[x,y-hh+4],[x+5,y-hh],[x+ww-7,y-hh],[x+ww,y-hh+5],[x+ww,y],[x,y]],col);
      r(x+6,y-hh+2,ww-14,5,'#4f6771');r(x+ww-7,y-hh+3,4,5,'#8fa7ab');for(let j=9;j<ww-7;j+=7)r(x+j,y-hh+2,1,5,'#c2c9c3');
      r(x+1,y-3,ww-2,1,'#c6c5b6');r(x+2,y-1,5,5,'#333d42');r(x+ww-9,y-1,5,5,'#333d42');r(x+3,y,3,3,'#8a9291');r(x+ww-8,y,3,3,'#8a9291');r(x+ww-2,y-5,2,2,'#eee0a5');r(x,y-5,2,2,'#ac655b');
    };
    // housing: original artwork at its new world position.
    offset=districtOffset('housing');
    {
    // Housing district: panel blocks, colored end panels, lawns and tall poplars.
    panel(-14,98,104,9,2);panel(103,98,92,9,4);panel(205,97,75,5,5,true);
    r(0,97,272,14,'#7d8c58');r(0,104,265,3,'#c2bba0');poly([[0,111],[65,99],[70,99],[20,111]],'#b6b49a');
    for(const [x,h,seed] of [[13,77,3],[53,84,9],[89,73,11],[148,83,15],[181,65,8],[230,69,14]])tree(x,104,h,seed,true);
    tree(114,103,30,5);tree(205,106,29,18);
    r(33,101,16,2,'#806b53');r(34,103,2,3,'#595f53');r(47,103,2,3,'#595f53');
    }
    // market: original artwork at its new world position.
    offset=districtOffset('market');
    {
    // Brick apartment storefronts and the low market entrance.
    panel(265,96,82,5,7,true);panel(352,96,66,5,9,true);
    shop(256,78,39,'АПТЕКА','#e9e2c9');label('АПТЕКА',275,82,5,'#995449');
    shop(296,78,47,'МАГАЗИН','#536f75');shop(344,78,50,'КАФЕ','#9b6455');
    r(382,77,111,22,'#c6c0ad');r(379,75,116,3,'#7f9292');
    r(386,81,26,18,'#9f544d');r(389,84,19,9,'#627c82');
    r(462,81,27,18,'#547c97');r(466,85,20,10,'#b9c3b6');
    poly([[410,79],[417,70],[453,70],[461,79]],'#d6cdb5');r(410,79,51,4,'#a69f90');
    r(413,82,5,17,'#e1d7bd');r(453,82,5,17,'#ded4b9');r(418,84,35,15,'#465c53');
    label('ЮВІЛЕЙНИЙ',435,77,6,'#5e6658');label('РИНОК',435,88,5,'#e9d9b8');
    r(423,92,8,6,'#c18a4e');r(442,91,7,7,'#6a9290');
    // Large electronics market immediately to the right of the Jubilee entrance.
    // Keep the existing market sign, flags and road geometry intact.
    r(462,59,88,40,'#c9c9ba');r(461,57,89,3,'#64736d');
    r(465,60,83,17,'#75bd39');r(465,60,83,2,'#a1d65c');r(465,75,83,2,'#478a2e');
    r(512,63,35,11,'#71b938');label('COMFY',529,72,10,'#f7ffe6');
    r(466,79,80,18,'#435e65');r(468,81,76,14,'#7697a0');
    for(let xx=468;xx<545;xx+=13){r(xx,79,2,18,'#c8cec1');line(xx+3,82,xx+9,85,'#acc2c3');}
    // Display windows with TVs and appliances, recessed central doors.
    for(const xx of [471,485,528]){r(xx,86,9,6,'#39494d');r(xx+1,87,7,4,'#a2b8b8');r(xx+4,92,2,2,'#d8ded1');}
    r(508,80,15,19,'#c3c9b9');r(510,82,5,16,'#3e5a60');r(517,82,4,16,'#3e5a60');r(514,90,1,3,'#eee0a8');r(517,90,1,3,'#eee0a8');
    r(462,98,88,2,'#929b91');r(465,100,82,2,'#b9beb0');
    tree(399,98,47,20,true);tree(492,99,52,12,true);
    van(335,108,'#c2b8a6','car');van(449,108,'#e2c9a1');van(492,108,'#caa547','bus');
    }
    // outskirts: original artwork at its new world position.
    offset=districtOffset('outskirts');
    {
    panel(1411,98,87,9,16);panel(1530,97,95,9,18);panel(1650,98,93,5,19,true);
    r(1406,98,344,12,'#798955');r(1420,104,315,3,'#bdb9a0');
    for(const [x,h,seed] of [[1422,63,62],[1497,79,63],[1517,58,64],[1625,71,65],[1734,65,66]])tree(x,105,h,seed,true);
    tree(1588,106,33,68);tree(1699,106,34,69);
    r(1450,88,38,11,'#a8a58f');r(1447,86,44,3,'#7c8b8c');for(let x=1453;x<1488;x+=12){r(x,91,10,8,'#667573');line(x,92,x+8,92,'#a4a795')}
    r(1630,86,24,3,'#607d83');r(1631,89,2,13,'#67756e');r(1650,89,2,13,'#67756e');r(1633,98,15,2,'#9d8265');label('ОСТАНОВКА',1642,85,5,'#414d50');
    shop(1670,80,49,'МАГАЗИН','#8b6355');van(1570,109,'#a5a9a2','car');
    }
    // quarter95: original artwork at its new world position.
    offset=districtOffset('quarter95');
    {
    // A stylized urban square and tall clock-topped landmark.
    panel(727,98,72,12,8);panel(808,96,66,11,10);panel(962,97,85,5,11,true);
    r(730,84,70,13,'#b5b1a0');shop(730,79,69,'ТОРГОВЫЙ ЦЕНТР','#627b86');
    r(817,96,96,13,'#7c8d57');r(837,100,88,3,'#a5ac78');
    r(897,36,12,66,'#d7d7c7');r(909,38,6,64,'#879b9b');r(899,48,5,38,'#536c76');
    for(let j=49;j<85;j+=6)r(900,j,3,2,'#b4c0b8');
    r(894,29,23,18,'#839d9b');r(896,31,19,13,'#e5e3c8');r(901,32,9,10,'#59796d');r(903,34,5,5,'#e6dac1');line(905,36,905,34,'#374f53');line(905,36,907,37,'#374f53');
    r(903,22,2,7,'#aaa89a');r(899,86,7,14,'#c8d0c1');r(876,100,62,4,'#c1c3b1');r(881,104,52,3,'#aab09e');
    shop(956,79,48,'МАГАЗИН','#8e6e5e');shop(1005,79,44,'КАВА','#536f70');
    tree(936,103,36,43);tree(1030,104,40,47);
    van(803,109,'#d2d4bd','car');van(952,109,'#9b605a','car');
    }
    // clock: original artwork at its new world position.
    offset=districtOffset('clock');
    {
    // Flower clock inspired by the city's large slanted planted dial.
    r(2940,94,560,16,'#778d60');panel(2944,94,69,5,36,true);panel(3350,96,140,9,38);
    for(const x of [2950,3010,3280,3324,3468])tree(x,105,48+Math.floor(hash(x,99)*20),x);
    const cx=3160,cy=64,rx=104,ry=35;
    for(let dy=-ry-4;dy<=ry+4;dy++){
      const dx=Math.round((rx+4)*Math.sqrt(Math.max(0,1-(dy/(ry+4))**2)));r(cx-dx,cy+dy,dx*2+1,1,'#4e6465');
    }
    for(let dy=-ry;dy<=ry;dy++){
      const dx=Math.round(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));r(cx-dx,cy+dy,dx*2+1,1,'#6d8757');
      for(let xx=-dx+1;xx<dx;xx+=3){let t=Math.atan2(dy/ry,xx/rx),d=Math.hypot(xx/rx,dy/ry);let col=d>.84?'#c6b851':d<.35?'#af594e':Math.sin(t*4+d*6)>.2?'#b55b50':'#98a871';r(cx+xx,cy+dy,2,1,col);}
    }
    for(let i=0;i<12;i++){let t=i*Math.PI/6,x=cx+Math.round(Math.sin(t)*87),y=cy-Math.round(Math.cos(t)*28);if(i%3===0)label(i===0?'12':String(i),x,y+3,9,'#f0c66e');else r(x-2,y-1,4,3,'#e1c16c');}
    poly([[cx-2,cy+2],[cx-30,cy-22],[cx-23,cy-25],[cx+3,cy-2]],'#ece7d5');
    poly([[cx-3,cy-1],[cx+57,cy+9],[cx+54,cy+15],[cx-1,cy+3]],'#e6e3d3');r(cx-3,cy-3,7,7,'#c7d1c8');
    r(3082,16,156,8,'#445c59');label('КРИВИЙ РІГ',3160,22,7,'#e1dfc9');
    r(3066,101,185,5,'#9eab84');r(3075,106,166,3,'#bfc0a8');
    shop(3390,78,71,'КАФЕ','#697c70');van(3432,108,'#b4c2bb','car');
    }
    // industrial: original artwork at its new world position.
    offset=districtOffset('industrial');
    {
    // New fictional industrial district and outskirts.
    panel(1055,98,96,9,14);panel(1162,98,76,5,15,true);
    r(1050,98,190,11,'#78865a');
    shop(1092,80,49,'ПРОДУКТЫ','#7a6450');shop(1181,79,52,'ШИНОМОНТАЖ','#596e76');
    tree(1073,106,65,54,true);tree(1148,104,72,55,true);tree(1242,103,41,56);
    r(1254,63,126,37,'#969b8e');poly([[1254,63],[1268,52],[1296,63],[1311,52],[1339,63],[1354,52],[1380,63]],'#687d7f');
    r(1254,64,126,3,'#b8b9a7');for(let x=1261;x<1374;x+=16){r(x,72,12,10,'#43585e');r(x+1,73,10,7,'#779096');r(x+6,72,1,10,'#bac0b2')}
    r(1280,85,24,15,'#535f60');r(1338,82,32,18,'#626f6a');label('ЦЕХ',1354,80,6,'#e7dfc6');
    r(1307,29,10,25,'#8c7363');r(1305,27,14,3,'#686e6d');r(1314,29,3,25,'#665f5a');
    r(1382,89,25,11,'#767b73');for(let x=1383;x<1407;x+=4)r(x,88,1,15,'#a1a393');
    van(1220,108,'#a69d7b','car');van(1370,108,'#aaa397');
    }
    // bus: original artwork at its new world position.
    offset=districtOffset('bus');
    {
    // Station: broad blue fascia, glass frontage, square and red cafe awnings.
    panel(509,91,66,7,6);tree(516,100,46,21,true);
    r(536,60,141,39,'#c0c2b9');r(531,59,150,4,'#87969a');r(536,64,141,8,'#426582');label('АВТОВОКЗАЛ',606,70,9,'#e6ddc7');
    r(543,74,127,22,'#4f6c77');
    for(let x=545;x<669;x+=10){r(x,75,7,18,(x%3)?'#78959a':'#63818b');r(x+3,75,1,18,'#c7cbc0')}
    r(543,83,127,1,'#d3cfc0');r(543,94,127,3,'#8c958e');r(594,86,24,13,'#374f5b');r(593,84,27,3,'#3e6079');r(605,88,1,10,'#c1c8be');
    r(532,99,152,5,'#b5b4a5');r(560,105,35,4,'#6f8251');r(566,104,24,2,'#87945b');
    for(let i=0;i<3;i++){let x=674+i*17;poly([[x,83],[x+9,75],[x+20,83]],'#a9574c');r(x+1,82,18,3,'#e0b9a1');r(x+2,85,15,13,'#755d4b');r(x+4,85,11,11,'#c9b799');r(x+2,84,2,15,'#7b5043');r(x+17,84,2,15,'#7b5043')}
    tree(725,102,36,32);van(627,109,'#d5d5bf');van(705,110,'#6d8793','car');
    }
    // avenue: original artwork at its new world position.
    offset=districtOffset('avenue');
    {
    // New fictional scenery, original pixel art based on public architectural photos.
    // Historic avenue: warm plaster facades, arched windows and ornamental cornices.
    const oldHouse=(x,w,base,seed)=>{
      const top=39+(seed%3)*7, wall=seed%2?'#b48f74':'#d0b99a',trim='#e2d2b1';
      r(x,top,w,base-top,wall);r(x,top-3,w,4,'#7b7365');r(x,top+3,w,2,trim);
      for(let yy=top+10;yy<base-22;yy+=15){
        for(let xx=x+7;xx<x+w-8;xx+=15){
          r(xx-1,yy-1,10,11,trim);r(xx,yy,8,9,'#546d75');r(xx+1,yy-2,6,2,'#73878a');r(xx+3,yy,1,9,'#c6c7b7');
          if((xx+seed)%3===0){r(xx-2,yy+10,12,2,'#777972');for(let j=0;j<11;j+=3)r(xx-1+j,yy+7,1,3,'#a7a497')}
        }r(x,yy+12,w,2,trim);
      }
      r(x,base-18,w,18,'#a99d87');for(let xx=x+5;xx<x+w-10;xx+=20){r(xx,base-15,14,12,'#526a6f');r(xx+1,base-14,12,1,'#a4b2ac');}
      const ax=x+Math.floor(w/2)-12;r(ax-2,base-27,28,27,trim);
      poly([[ax,base-1],[ax,base-18],[ax+3,base-23],[ax+8,base-26],[ax+16,base-26],[ax+21,base-23],[ax+24,base-18],[ax+24,base-1]],'#424e50');
      r(ax+2,base-2,20,2,'#797b6e');r(x,base-1,w,2,'#8b8478');
    };
    oldHouse(1752,110,98,1);oldHouse(1871,124,98,2);oldHouse(2004,139,98,3);
    shop(1764,80,46,'КАВА','#926857');shop(1950,80,39,'КНИГИ','#5d7778');
    r(1750,99,405,11,'#b2ae96');for(let x=1755;x<2155;x+=15)r(x,105,12,1,'#9a9987');
    for(const x of [1790,1853,2011,2136])tree(x,103,34,Math.floor(x/11));
    for(const x of [1820,1984,2080]){r(x,103,17,3,'#8f6e50');r(x+2,106,2,4,'#555b54');r(x+13,106,2,4,'#555b54');}
    }
    // theatre: original artwork at its new world position.
    offset=districtOffset('theatre');
    {
    // Theatre-inspired neoclassical facade, with an arched central window and columns.
    panel(2155,96,62,5,32,true);panel(2450,97,63,5,33,true);
    r(2220,53,227,45,'#b8b5a4');r(2217,53,233,4,'#dbd6be');
    poly([[2264,53],[2334,17],[2404,53]],'#777f7b');
    poly([[2268,51],[2334,21],[2400,51]],'#c7c3ae');line(2268,51,2334,21,'#e9e0c7');line(2334,21,2400,51,'#e3ddc5');
    r(2306,47,56,49,'#a6a698');
    poly([[2312,93],[2312,48],[2315,39],[2322,33],[2334,30],[2346,33],[2353,39],[2356,48],[2356,93]],'#e8dec4');
    poly([[2316,88],[2316,49],[2319,42],[2326,36],[2334,34],[2342,36],[2349,42],[2352,49],[2352,88]],'#425c65');
    for(let y=49;y<79;y+=6)r(2317,y,35,1,'#c9bba1');for(let x=2321;x<2352;x+=7)r(x,42,1,38,'#a5aaa0');
    r(2323,81,22,17,'#4f5148');r(2333,82,1,16,'#b5a083');
    for(const x of [2227,2244,2262,2280,2381,2399,2417,2434]){
      r(x-2,57,10,3,'#eee3c8');r(x,60,6,33,'#dfd8c5');r(x+4,60,2,33,'#a3aaa3');r(x-2,93,10,3,'#c3bca8');
    }
    for(let y=98;y<108;y+=3)r(2214-(y-98),y,240+(y-98)*2,2,'#beb9a7');
    label('ТЕАТР',2334,96,6,'#e5dcc5');
    tree(2190,102,38,81);tree(2482,103,44,82);
    }
    // park: original artwork at its new world position.
    offset=districtOffset('park');
    {
    // Riverside park scenery: stylized white colonnade, boat pavilion and broad river.
    r(2512,83,428,27,'#72978f');
    for(let i=0;i<110;i++){let xx=2513+Math.floor(hash(i,84)*425),yy=85+Math.floor(hash(i,93)*22);r(xx,yy,3+Math.floor(hash(i,83)*11),1,i%2?'#8caaa2':'#577e7d');}
    for(let x=2516;x<2940;x+=32)tree(x,84,42+Math.floor(hash(x,90)*26),x);
    r(2603,78,224,5,'#d0c9ad');r(2606,75,218,3,'#e5ddc7');
    r(2623,46,180,5,'#d8d7c4');r(2619,43,188,3,'#e9e2cd');
    for(let x=2625;x<2804;x+=17){r(x,51,5,24,'#ece6d2');r(x+4,51,2,24,'#aaa99c');r(x-2,50,9,2,'#f0e9d6');r(x-1,74,8,2,'#c7c4b2');}
    r(2693,31,39,12,'#d7d1bd');r(2689,28,47,4,'#eee7ce');r(2702,20,21,8,'#e8dfc6');r(2710,7,4,14,'#d8d3bb');r(2711,4,2,4,'#f3e9cb');
    r(2698,52,28,23,'#6b7f76');r(2694,51,5,24,'#efe7d2');r(2726,51,5,24,'#efe7d2');
    for(let y=79;y<88;y+=2)r(2694-(y-79),y,38+(y-79)*2,1,'#d1cbb5');
    for(let i=0;i<4;i++){let x=2641+i*29,y=91+i%2*4;poly([[x,y],[x+17,y],[x+14,y+4],[x+3,y+4]],i%2?'#dab75e':'#bd8052');r(x+6,y-2,5,2,'#e1d8b7');}
    r(2512,106,428,5,'#b6b7a3');for(let x=2515;x<2939;x+=13){r(x,96,1,10,'#686e64');line(x,99,x+13,99,'#9d9d8a');}
    }
    // New fictional railway district. All art is scenery, not a real station plan.
    offset=0;
    {
      const x=CITY_DISTRICTS[10][2];
      // Station square, greenery, platform canopy and distant passenger train.
      r(x,94,600,17,'#88936e');r(x+8,102,584,8,'#b7b4a1');
      r(x+8,89,584,3,'#646d6d');r(x+8,94,584,2,'#61696b');
      for(let a=x+12;a<x+590;a+=12)r(a,89,2,8,'#85806e');
      for(let k=0;k<3;k++){
        const a=x+20+k*90;
        r(a,66,84,23,'#536d83');r(a,65,84,3,'#9baeb2');r(a,82,84,3,'#c1ac73');
        for(let j=0;j<7;j++){r(a+5+j*11,70,8,9,'#3d5665');r(a+6+j*11,70,6,1,'#a8bdc0');}
        r(a+5,87,74,3,'#333d43');
      }
      r(x+10,62,268,4,'#a6aaa2');r(x+9,60,270,2,'#657f86');
      for(let a=x+20;a<x+280;a+=40)r(a,66,2,25,'#737e7a');
      // Main railway building: light plaster, raised centre, blue roof and arched entrance.
      const a=x+168,b=x+432,m=x+300;
      r(a,47,b-a,51,'#c8baa0');r(a,48,5,50,'#e3d1b3');r(b-6,47,6,51,'#9d9685');
      poly([[a-7,47],[a+12,36],[b-12,36],[b+7,47]],'#556e79');
      r(a-5,46,b-a+10,3,'#879b9f');
      for(const ax of [a+9,a+37,a+65,b-78,b-50,b-22]){
        r(ax-2,55,19,24,'#dfcfb2');r(ax,57,15,20,'#45616b');
        r(ax+2,57,11,2,'#a6bab8');r(ax+7,59,1,18,'#bac3ba');r(ax-2,79,19,2,'#9b9483');
      }
      r(m-42,27,84,71,'#d5c7ad');
      poly([[m-48,27],[m,11],[m+48,27]],'#657c83');r(m-46,27,92,3,'#a6ada4');
      r(m-32,34,64,17,'#a5ad9f');r(m-32,34,64,2,'#e6dac0');
      label('ДОВГИНЦЕВЕ',m,44,7,'#3c555d');
      r(m-14,16,28,14,'#d8d1b8');r(m-5,18,10,10,'#61797a');
      r(m-3,19,6,8,'#e5d8b6');line(m,23,m,20,'#42565a');line(m,23,m+3,24,'#42565a');
      for(const ax of [m-35,m+29]){r(ax-2,55,9,3,'#eee2c6');r(ax,58,5,34,'#ece0c4');r(ax+4,58,1,34,'#a8a99b');r(ax-2,92,9,3,'#b6ad98');}
      poly([[m-23,97],[m-23,65],[m-18,58],[m-10,54],[m+10,54],[m+18,58],[m+23,65],[m+23,97]],'#eee1c3');
      poly([[m-18,96],[m-18,66],[m-13,60],[m-7,58],[m+7,58],[m+13,60],[m+18,66],[m+18,96]],'#405961');
      r(m-1,66,2,30,'#b6c4bb');r(m-18,78,36,2,'#a1b1ac');
      r(a-4,97,b-a+8,3,'#a19b8b');r(a-9,100,b-a+18,3,'#c7c2ae');r(a-14,104,b-a+28,3,'#a5a79a');
      // Station-side kiosks, benches and trees at the ends of the square.
      shop(x+12,78,62,'КАСИ','#607c83');shop(x+484,78,76,'КАВА','#947b63');
      tree(x+90,104,43,121);tree(x+460,104,41,123);tree(x+582,104,55,125,true);
      for(const z of [x+106,x+470,x+546]){r(z,104,21,3,'#92785b');r(z+2,107,2,3,'#5f6661');r(z+17,107,2,3,'#5f6661');}
    }
    // Pavement furniture and overhead trolley wires.
    for(let i=0;i<Math.ceil(WORLD_WIDTH/11);i++){let x=i*11+Math.floor(hash(i,4)*6),y=98+Math.floor(hash(i,9)*10);r(x,y,2+Math.floor(hash(i,6)*5),1,['#7c845f','#a2a28a','#b6b29d'][i%3])}
    for(const x of [24,157,288,416,554,695,808,951,1035,1160,1285,1418,1547,1680,1790,1920,2050,2180,2480,2530,2680,2830,2980,3090,3280,3440].map(remapOldX).concat([3780,3930,4100,4260]))lamp(x);
    for(let x=0;x<WORLD_WIDTH;x+=138){line(x,35,x+70,39,'#687d82');line(x+70,39,x+138,35,'#687d82');line(x,41,x+138,43,'#7c8e91')}
    // Fixed scenery flags; two equal horizontal bands, no gameplay effects.
    for(const x of CITY_FLAGS){
      r(x-3,108,8,2,'#777e79');
      r(x,51,2,57,'#59636a');r(x,51,1,57,'#b4bcb9');
      r(x-1,49,4,2,'#a8aaa1');
      r(x+2,52,22,7,'#245fc4');
      r(x+2,59,22,7,'#f0d044');
    }
    r(0,110,WORLD_WIDTH,3,'#c2beb0');r(0,113,WORLD_WIDTH,2,'#858a83');
  });
  const road=makeCityLayer(WORLD_WIDTH,180,({r,line,hash})=>{
    r(0,112,WORLD_WIDTH,68,'#747c7c');r(0,114,WORLD_WIDTH,5,'#818783');r(0,119,WORLD_WIDTH,2,'#6b7474');
    r(0,145,WORLD_WIDTH,35,'#697476');r(0,170,WORLD_WIDTH,10,'#616c6f');
    for(let i=0;i<1500;i++){let x=Math.floor(hash(i,61)*WORLD_WIDTH),y=120+Math.floor(hash(i,74)*60);r(x,y,1+Math.floor(hash(i,77)*3),1,['#626d70','#798181','#828787'][i%3])}
    for(let x=10;x<WORLD_WIDTH;x+=55){r(x,146,29,2,'#b9bcaf');r(x,148,29,1,'#8e9895')}
    for(const x of [83,306,474,646,851,1007,1134,1285,1474,1690]){line(x,157,x+8,153,'#515e63');line(x+8,153,x+13,154,'#515e63');line(x+13,154,x+20,150,'#586367')}
    for(const x of [...CITY_DISTRICTS.slice(1).map(d=>d[2]-5),4210])for(let j=0;j<6;j++){r(x+j*7,120,4,14,'#bbc0b3');r(x+j*7,121,4,1,'#d0cfc2')}
  });
  const trolley=makeCityLayer(76,38,({r,line,poly,label})=>{
    r(4,31,67,3,'#4d5957');poly([[2,14],[7,10],[68,10],[74,16],[74,30],[2,30]],'#d2d5c3');r(3,23,70,6,'#638c79');
    for(let x=7;x<67;x+=9){r(x,13,7,9,'#4e6772');r(x,13,7,1,'#a4b5b7')}
    r(68,14,5,8,'#9eb5b9');r(8,28,7,7,'#303d42');r(60,28,7,7,'#303d42');r(10,30,3,3,'#a7aaa0');r(62,30,3,3,'#a7aaa0');r(72,25,2,2,'#e7d9a0');
    line(36,10,14,1,'#536968');line(42,10,21,0,'#536968');label('КР',35,28,5,'#d8dece');
  });
  // Original pixel art: unoccupied, non-interactive wrecks.
  function wreckArt(kind,burnt){
    const isVan=kind==='van',w=isVan?63:55;
    return makeCityLayer(w,34,({r,line,poly,label,hash})=>{
      const y=25,body=burnt?'#777c78':isVan?'#c0c3b9':'#d2d6ce',shade=burnt?'#494f50':'#84918f';
      r(3,y+3,w-5,3,'#535c5d');r(1,y+5,w-2,1,'#677171');
      if(isVan){
        poly([[2,9],[7,5],[w-13,5],[w-4,12],[w-2,24],[2,24]],'#383f42');
        poly([[3,10],[8,6],[w-14,6],[w-5,13],[w-3,23],[3,23]],body);
        r(5,9,w-19,1,'#e0e0d2');r(4,23,w-8,2,shade);
        for(let x=8;x<w-15;x+=12){r(x,9,10,8,'#252f35');r(x,9,10,1,'#8babae');r(x,10,2,3,'#9bbabe');r(x+8,14,2,3,'#9bbabe');line(x+1,12,x+4,10,'#c2d3d1');r(x+4,16,2,1,'#b8cdca')}
        poly([[w-15,8],[w-8,12],[w-6,17],[w-15,17]],'#273238');r(w-14,9,1,5,'#acc5c3');line(w-10,12,w-8,15,'#a7bbba');
        r(w-17,18,1,6,shade);r(9,18,w-21,6,'#aeb5aa');label('ТЦК',Math.round(w*.48),23,8,'#343f44');
        line(4,19,13,21,'#666f70');line(w-10,19,w-4,23,'#505b5e');r(4,23,5,2,'#777b70');
      }else{
        poly([[2,18],[7,15],[15,14],[21,8],[36,8],[43,14],[w-5,15],[w-2,22],[w-3,25],[3,25]],'#343b40');
        poly([[3,18],[8,16],[16,15],[22,9],[35,9],[42,15],[w-6,16],[w-3,22],[w-4,24],[4,24]],body);
        poly([[17,15],[23,10],[34,10],[40,15]],'#28333b');
        r(27,10,1,5,'#a0aba9');line(19,14,23,11,'#abc3c4');line(35,11,38,14,'#9ab2b5');r(24,14,2,1,'#b6c8c8');
        r(5,18,w-12,3,'#416b96');label('ПОЛІЦІЯ',Math.round(w/2),21,5,'#edf0df');
        r(23,6,12,2,'#303c4b');r(24,5,5,2,'#638cc4');r(30,5,4,2,'#a95652');
        line(3,22,10,23,'#424e50');line(w-12,16,w-5,20,'#464e50');r(w-6,20,4,3,'#5b6260');r(w-3,24,2,2,'#40494b');
      }
      for(const x of [10,w-15]){r(x-1,y-2,9,7,'#2c3338');r(x+1,y,5,4,'#777f7e');r(x+2,y+1,3,2,'#a2a5a0')}
      r(w-5,y-4,3,2,'#beb6a0');r(3,y-4,2,2,'#8b4e49');
      for(let j=0;j<18;j++){let xx=5+Math.floor(hash(j,w)*(w-11)),yy=18+Math.floor(hash(j,w+7)*7);if(isVan&&yy>=18&&xx>12&&xx<w-15)continue;r(xx,yy,1+Math.floor(hash(j,9)*2),1,burnt?'#4c5151':'#79827d')}
      if(burnt){r(w-12,15,8,3,'#4b4c48');r(w-10,13,6,2,'#444a47');r(w-7,18,5,2,'#424644')}
      for(let j=0;j<10;j++){let xx=Math.floor(hash(j,82)*w);r(xx,30+Math.floor(hash(j,55)*3),1+(j%2),1,j%3?'#a7c1c3':'#474f53')}
    });
  }
  const wrecks={police:wreckArt('police',false),burning:wreckArt('police',true),van:wreckArt('van',false)};
  return {sky,far,street,road,trolley,wrecks};
}
// Decorative vehicles along the curb. Their fire is a visual effect only.
const CITY_WRECKS=[
  [112,90,'police'],[263,91,'burning'],[397,91,'van'],[575,90,'police'],
  [729,91,'burning'],[887,90,'van'],[1047,90,'police'],[1178,91,'burning'],
  [1325,90,'van'],[1450,91,'police'],[1577,91,'burning'],[1660,90,'van']
].map(([x,y,kind])=>[remapOldX(x),y,kind]);
function drawWrecks(arts,cam){
  for(const [wx,y,kind] of stageWrecks()){
    const x=wx-cam;if(x<-80||x>W+20)continue;
    if(kind==='burning'){
      // Deterministic rising puffs and embers, no accumulating particles.
      for(let i=7;i>=0;i--){
        const t=((clock*.35+i/8+wx*.003)%1),z=Math.round(t*40),w=Math.round(5+t*16);
        const xx=x+42+Math.round(t*9+Math.sin(clock*1.7+i)*4)-Math.floor(w/2);
        g.globalAlpha=(1-t)*.64;
        rect(xx,y+12-z,w,Math.round(w*.7),i%2?'#464d4e':'#5c6060');
        rect(xx+2,y+10-z,w-3,Math.round(w*.45),'#555a59');
      }
      g.globalAlpha=1;
    }
    g.drawImage(arts[kind],Math.round(x),y);
    if(kind==='burning'){
      for(let i=0;i<7;i++){
        const fx=x+34+i*2,h=5+Math.floor(7*(.5+.5*Math.sin(clock*13+i*2.2+wx)));
        rect(fx,y+18-h,3,h,'#c34d30');rect(fx+1,y+20-Math.floor(h*.7),2,Math.floor(h*.7),'#f5a449');
        rect(fx+1,y+17,2,4,'#ffe096');
      }
      for(let i=0;i<4;i++){let t=(clock*.9+i*.23+wx*.01)%1;rect(x+39+Math.round(Math.sin(i+clock)*5+t*7),y+12-Math.round(t*20),1,1,'#ffcb65')}
    }
  }
}
// v0.13.3: purely decorative masked background pedestrians.
// They animate in groups over the existing stationary, unoccupied scenery vehicles.
const BACKGROUND_OUTFITS=[
 ['#765c72','#383f49','#d0b09a','#333943'],
 ['#475e56','#817665','#bfa38e','#272e36'],
 ['#a18b6e','#4d5963','#d4b79a','#39424a'],
 ['#546b83','#3a414c','#ad8d78','#252b31'],
 ['#8b5551','#696b63','#c0a087','#343940'],
 ['#777c80','#393d50','#d1b49b','#30353c']
];
function backgroundGroupPose(t,roof,carWidth){
  if(t<0||t>=5.1)return null;
  let x,y=0,mode='run';
  if(t<1.65){x=-58+65*t/1.65;}
  else if(t<2.2){const k=(t-1.65)/.55;x=7+(carWidth*.32-7)*k;y=roof*k+Math.sin(k*Math.PI)*9;mode='jump';}
  else if(t<3.35){const k=(t-2.2)/1.15;x=carWidth*(.32+.38*k);y=roof+Math.abs(Math.sin(k*Math.PI*2))*6;mode='hop';}
  else if(t<3.95){const k=(t-3.35)/.6;x=carWidth*.70+(carWidth+8-carWidth*.70)*k;y=roof*(1-k)+Math.sin(k*Math.PI)*9;mode='jump';}
  else{x=carWidth+8+(t-3.95)*45;}
  return {x,y,mode};
}
function drawBackgroundPerson(x,y,dir,outfit,phase,mode){
  const [jacket,pants,skin,mask]=outfit;
  const jumping=mode!=='run',stride=Math.round(Math.sin(phase)*3),bend=jumping?2:0;
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);
  const r=(x,y,w,h,c)=>rect(x,y,w,h,c);
  // Shaded silhouette, hood or cap, visible eye strip and face covering.
  r(-4,-24,8,7,'#343c40');r(-3,-25,6,2,jacket);r(-2,-23,5,4,skin);
  r(-2,-21,6,3,mask);r(0,-23,3,1,'#c9bdb0');
  r(-5,-18,10,10,'#333a40');r(-4,-18,8,9,jacket);r(-3,-17,2,6,'#a0a19a');
  r(0,-17,1,7,'#48525a');r(-3,-9,7,3,pants);
  const arm=jumping?3:stride;
  r(-6,-17+Math.max(0,arm),3,7,'#343b41');r(-5,-16+Math.max(0,arm),2,5,jacket);
  r(4,-17+Math.max(0,-arm),3,6,'#343b41');r(4,-16+Math.max(0,-arm),2,4,jacket);
  r(-3,-7,3,5,pants);r(1,-7,3,5,pants);
  if(jumping){r(-5,-4-bend,5,3,pants);r(2,-4,5,3,pants);r(-6,-2-bend,5,2,'#30373b');r(4,-1,4,2,'#30373b');}
  else{r(-3+stride,-4,3,4,pants);r(1-stride,-4,3,4,pants);r(-4+stride,-1,5,2,'#30373b');r(-stride,-1,5,2,'#30373b');}
  g.restore();
}
function drawBackgroundGroups(cam){
  if(state==='menu')return;
  const wrecks=stageWrecks();
  for(let i=0;i<wrecks.length;i++){
    const [wx,wy,kind]=wrecks[i];
    if(kind==='burning'||wx<cam-160||wx>cam+W+160)continue;
    const width=kind==='van'?63:55,roof=kind==='van'?23:20;
    const period=8.7+(i%3)*.65;
    const t=((clock+i*2.71)%period+period)%period;
    const count=2+(i%2),dir=i%2?-1:1;
    for(let j=0;j<count;j++){
      const pose=backgroundGroupPose(t-j*.34,roof,width);
      if(!pose)continue;
      const x=wx+(dir===1?pose.x:width-pose.x)-cam;
      if(x<-15||x>W+15)continue;
      const y=wy+29-pose.y;
      drawBackgroundPerson(x,y,dir,BACKGROUND_OUTFITS[(i*3+j)%BACKGROUND_OUTFITS.length],(t-j*.34)*15,pose.mode);
    }
  }
}
// Decorative aircraft only; independent of enemies, damage and camera motion.
const SKY_DRONE_INTERVAL=15, SKY_DRONE_DURATION=4.5, SKY_DRONE_SCALE=1.3;
let skyDroneClock=0;
function resetSkyDrone(){skyDroneClock=0;}
function updateSkyDrone(dt){skyDroneClock+=dt;}
function skyDronePose(){
  const pass=Math.floor((skyDroneClock+1e-8)/SKY_DRONE_INTERVAL);
  if(pass<1)return null;
  const elapsed=Math.max(0,skyDroneClock-pass*SKY_DRONE_INTERVAL);
  if(elapsed>=SKY_DRONE_DURATION)return null;
  const dir=pass%2?1:-1,progress=elapsed/SKY_DRONE_DURATION;
  return {x:dir===1?-25+(W+50)*progress:W+25-(W+50)*progress,y:31+Math.round(Math.sin(progress*6.28)*3),dir};
}
function drawSkyDrone(){
  const p=skyDronePose();if(!p)return;
  g.save();g.translate(Math.round(p.x),p.y);g.scale(p.dir,1);
  // Integer pixel edges at the slightly larger scale; no combat behavior.
  const r=(x,y,w,h,col)=>{const s=SKY_DRONE_SCALE,a=Math.round(x*s),b=Math.round(y*s);rect(a,b,Math.round((x+w)*s)-a,Math.round((y+h)*s)-b,col);};
  r(-12,-1,23,2,'#46505a');r(-5,-3,12,4,'#59636a');
  r(-2,-4,7,2,'#899096');r(7,-2,5,2,'#454d55');
  r(-12,-3,3,4,'#46505a');r(-8,1,14,1,'#343f49');
  g.restore();
}
function background(){
  if(stage===3){drawForestBackground();return;}
  const l=stageCity(),cam=Math.round(camera);
  g.drawImage(l.sky,0,0);
  g.drawImage(l.far,-Math.round(cam*.55),0);
  g.drawImage(l.street,-cam,0);
  g.drawImage(l.road,-cam,0);
  const tx=((clock*13+790)%(WORLD_WIDTH+110))-80-cam;
  if(tx>-80&&tx<W)g.drawImage(l.trolley,Math.round(tx),80);
  drawWrecks(l.wrecks,cam);
  drawBackgroundGroups(cam);
  if(state==='play'||state==='pause')drawSkyDrone();
}
