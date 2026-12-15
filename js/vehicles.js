// v0.11: separate fictional vehicle arrivals; parked vehicles persist in world space.
let arrival=null,parkedVehicles=[];
const easeArrival=t=>t*t*(3-2*t);
function makeVehicle(kind){
  const isVan=kind==='van',width=isVan?ARRIVAL_VAN_WIDTH:kind==='suv'?SUV_WIDTH:POLICE_CAR_WIDTH;
  let stop=clamp(camera+W-width-7,0,WORLD_WIDTH-width);
  if(isVan){
    const car=arrival&&arrival.car;
    if(car&&stop<car.x+POLICE_CAR_WIDTH+8&&stop+width+8>car.x){
      const left=car.x-width-8;
      if(left>=camera+5)stop=left;
    }
  }
  const from=camera+W+8;
  return {kind,t:0,from,stop,x:from,y:kind==='police'?118:kind==='van'?142:138,door:false,done:false,created:0,passengers:[]};
}
function spawn(){
  wave++;nextWave=0;gate=0;
  camera=clamp(hero.x-105,0,WORLD_WIDTH-W);
  if(stage===3){startForestArrival();return;}
  const hasPolice=wave%2===0;
  arrival={t:0,hasPolice,delay:hasPolice?2+Math.random()*3:0,car:null,van:null};
  if(hasPolice)arrival.car=makeVehicle('police');else arrival.van=makeVehicle('suv');
}
function updateVehicle(v,dt){
  if(v.done)return;
  v.t+=dt;
  if(v.t<ARRIVE_TIME){
    v.x=v.from+(v.stop-v.from)*easeArrival(clamp(v.t/ARRIVE_TIME,0,1));return;
  }
  v.x=v.stop;
  const isVan=v.kind==='van',isSUV=v.kind==='suv',count=isSUV?5:isVan?ENEMIES_PER_VAN:2;
  const end=ARRIVE_TIME+.25+(count-1)*UNLOAD_GAP+EXIT_TIME+.24;
  v.door=v.t<end;
  const doorX=v.stop+(isVan?35*ARRIVAL_VAN_SCALE:isSUV?60:42),doorY=v.y-(isVan||isSUV?8:2);
  const spots=isSUV?[[4,12],[28,25],[57,14],[84,29],[106,19]]:isVan?[[6,10],[37,24],[65,14],[95,29]]:[[30,22],[65,30]];
  for(let j=0;j<count;j++){
    const begin=ARRIVE_TIME+.25+j*UNLOAD_GAP;
    if(v.t<begin)break;
    if(v.created<=j){
      const e=createArrivalEnemy(isSUV?j:isVan?j+1:0,doorX,doorY);foes.push(e);v.passengers.push(e);v.created++;if(v.created===1)beginEnemyQuip(v);
    }
    const e=v.passengers[j];
    if(e&&e.arriving&&e.hp>0){
      const t=clamp((v.t-begin)/EXIT_TIME,0,1),k=easeArrival(t);
      e.x=doorX+(v.stop+spots[j][0]-doorX)*k;e.y=streetY(doorY+(v.y+spots[j][1]-doorY)*k);
      e.walk+=dt*9;
      if(t>=1)e.arriving=false;
    }
  }
  if(v.t>=end){v.done=true;v.door=false;parkedVehicles.push(v);}
}
function updateArrival(dt){
  if(arrival?.mode==='bush'){updateForestArrival(dt);return;}
  const a=arrival;a.t+=dt;
  if(a.car)updateVehicle(a.car,dt);
  if(!a.van&&a.t>=ARRIVE_TIME+a.delay)a.van=makeVehicle('van');
  if(a.van)updateVehicle(a.van,dt);
  if(a.van&&a.van.done&&(!a.car||a.car.done))arrival=null;
}
// Two cached pixel-art states of the cinematic minibus, with moving wheels.
let arrivalVanArt=null;
function makeArrivalVan(open){
  return makeCityLayer(76,38,({r,line,poly,label})=>{
    r(3,32,68,3,'#495354');
    poly([[2,24],[5,17],[12,8],[66,8],[72,12],[74,29],[69,32],[3,32]],'#343c41');
    poly([[3,23],[6,18],[13,9],[65,9],[71,13],[72,28],[68,30],[4,30]],'#c7cdc7');
    r(13,9,50,2,'#e2e5da');r(5,25,67,3,'#9aa7a5');
    poly([[7,18],[14,11],[24,11],[24,20],[6,20]],'#496773');
    line(10,17,15,12,'#91aab1');r(15,12,7,1,'#b7c6c7');
    r(27,11,15,10,'#425961');r(44,11,12,10,'#435a63');r(58,11,10,10,'#435a63');
    for(const x of [27,44,58])r(x,11,x===27?15:x===44?12:10,1,'#a3b6b9');
    r(3,22,4,2,'#e9dfab');r(69,22,3,4,'#b25a4b');r(3,28,7,2,'#535c60');
    r(25,10,1,18,'#788681');r(43,10,1,18,'#788681');r(55,22,3,1,'#636e70');
    if(open){
      r(26,11,19,19,'#29363c');r(27,12,2,16,'#586768');r(29,28,16,2,'#a7ada6');
      r(46,10,17,19,'#b0bcb7');r(47,11,14,10,'#506b74');r(47,11,14,1,'#91a8ac');
      r(59,23,3,1,'#63716f');
    }
    // Fixed side-panel pixel lettering, visible with either door state.
    r(46,22,18,7,'#e0e4db');
    const letters=[['111','010','010','010','010','000'],['1010','1010','1010','1010','1111','0001'],['101','110','100','110','101','000']];
    let lx=48;
    for(const glyph of letters){
      for(let gy=0;gy<glyph.length;gy++)for(let gx=0;gx<glyph[gy].length;gx++){
        if(glyph[gy][gx]==='1')r(lx+gx,22+gy,1,1,'#343f44');
      }
      lx+=glyph[0].length+1;
    }
    r(11,30,9,5,'#2e363b');r(57,30,9,5,'#2e363b');
  });
}
let arrivalPoliceArt=null;
function makeArrivalPolice(open){
  return makeCityLayer(90,48,({r,line,poly,label})=>{
    r(5,39,78,4,'#465255');
    poly([[2,27],[10,22],[23,20],[32,11],[59,11],[70,20],[82,22],[88,31],[87,38],[4,38]],'#303b43');
    poly([[4,28],[12,23],[24,21],[33,12],[58,12],[69,21],[81,23],[86,31],[85,36],[5,36]],'#d8ddd7');
    poly([[27,21],[34,14],[45,14],[45,22]],'#456370');
    poly([[48,14],[57,14],[66,22],[48,22]],'#456370');
    r(46,14,2,9,'#abbab9');line(30,20,35,15,'#92abb0');line(49,15,57,15,'#a1b8ba');
    r(7,28,76,5,'#416b96');label('ПОЛІЦІЯ',48,32,6,'#edf0df');
    r(24,22,1,14,'#88928e');r(47,23,1,12,'#88928e');r(68,22,1,13,'#88928e');
    r(50,25,5,1,'#647577');r(4,29,5,3,'#f0e2b1');r(82,26,4,4,'#b7675a');
    r(37,9,20,3,'#394a53');r(39,8,7,3,'#648ec5');r(48,8,7,3,'#b96b63');
    if(open){
      r(30,23,18,13,'#34454e');
      poly([[46,23],[59,20],[63,24],[63,37],[46,36]],'#b8c1bd');
      r(49,24,11,4,'#597782');r(49,29,11,4,'#416b96');
    }
  });
}
let arrivalSUVArt=null;
function makeArrivalSUV(open){
  return makeCityLayer(132,66,({r,line,poly})=>{
    r(8,57,116,5,'#465255');
    poly([[3,36],[11,29],[25,26],[38,13],[104,13],[119,24],[128,29],[130,47],[125,55],[6,55]],'#343f46');
    poly([[5,37],[13,31],[27,28],[40,15],[103,15],[117,26],[126,31],[128,46],[123,53],[8,53]],'#e2e6df');
    r(42,15,60,2,'#f4f6ed');r(8,47,119,5,'#aeb9b7');
    r(44,11,58,3,'#667475');r(49,9,4,4,'#87918e');r(94,9,4,4,'#87918e');
    poly([[29,28],[41,18],[55,18],[55,29]],'#4a6872');
    r(59,18,20,11,'#496771');r(83,18,19,11,'#4b6874');
    poly([[106,19],[116,27],[116,29],[106,29]],'#496771');
    line(33,27,42,20,'#a8bfc1');r(60,19,18,1,'#9cafb1');r(84,19,17,1,'#9cafb1');
    r(56,17,2,32,'#9ba6a4');r(80,17,2,32,'#9ba6a4');r(104,17,2,31,'#9ba6a4');
    r(70,33,7,2,'#667678');r(93,33,7,2,'#667678');
    r(6,37,8,5,'#e5d9ad');r(122,32,5,7,'#bd625b');r(4,48,14,4,'#68777b');
    r(21,30,5,5,'#596b71');r(10,43,22,2,'#c4ceca');r(111,46,16,3,'#758186');
    if(open){
      r(57,18,24,31,'#283a42');r(58,20,3,26,'#53666c');
      poly([[80,21],[94,17],[100,21],[100,49],[80,50]],'#c7d0cd');
      r(84,22,12,9,'#4b6874');r(84,22,12,1,'#9cafb1');r(92,36,5,2,'#788688');
    }
    r(20,46,22,8,'#536268');r(97,46,22,8,'#536268');
  });
}
function drawArrivalVehicle(v){
  const x=Math.round(v.x-camera);
  if(x<-ARRIVAL_VAN_WIDTH||x>W+8)return;
  if(v.kind==='van'){
    if(!arrivalVanArt)arrivalVanArt=[makeArrivalVan(false),makeArrivalVan(true)];
    const k=ARRIVAL_VAN_SCALE,y=Math.round(v.y-34*k);
    g.drawImage(arrivalVanArt[v.door?1:0],x,y,ARRIVAL_VAN_WIDTH,ARRIVAL_VAN_HEIGHT);
    const part=(px,py,w,h,col)=>rect(x+px*k,y+py*k,w*k,h*k,col);
    for(const cx of [15,61]){
      part(cx-4,29,9,8,'#30373b');part(cx-2,31,5,4,'#7c898a');
      const spin=v.t<ARRIVE_TIME?Math.floor(v.t*18)%2:0;
      part(cx-1+spin,31,2,4,'#b7bcb6');
    }
  }else if(v.kind==='suv'){
    if(!arrivalSUVArt)arrivalSUVArt=[makeArrivalSUV(false),makeArrivalSUV(true)];
    const y=Math.round(v.y-54);
    g.drawImage(arrivalSUVArt[v.door?1:0],x,y,SUV_WIDTH,SUV_HEIGHT);
    for(const cx of [31,108]){
      rect(x+cx-10,y+45,21,19,'#303a40');rect(x+cx-8,y+47,17,15,'#424d50');
      rect(x+cx-5,y+50,11,9,'#a0aba9');rect(x+cx-2+(v.t<ARRIVE_TIME?Math.floor(v.t*18)%2:0),y+51,4,7,'#657378');
    }
  }else{
    if(!arrivalPoliceArt)arrivalPoliceArt=[makeArrivalPolice(false),makeArrivalPolice(true)];
    const y=Math.round(v.y-39);
    g.drawImage(arrivalPoliceArt[v.door?1:0],x,y,POLICE_CAR_WIDTH,POLICE_CAR_HEIGHT);
    for(const cx of [18,72]){
      rect(x+cx-6,y+32,13,12,'#30373b');rect(x+cx-3,y+35,7,6,'#7c898a');
      rect(x+cx-1+(v.t<ARRIVE_TIME?Math.floor(v.t*18)%2:0),y+35,2,6,'#b7bcb6');
    }
    if(!v.done){const blink=Math.floor(clock*8)%2;rect(x+39+(blink?9:0),y+8,7,3,blink?'#f7a39a':'#a2d5ff');}
  }
}
function drawArrivalVan(){
  if(stage===3)return;
  const vehicles=parkedVehicles.slice();
  if(arrival){for(const v of [arrival.car,arrival.van])if(v&&!v.done)vehicles.push(v);}
  vehicles.sort((a,b)=>a.y-b.y);
  for(const v of vehicles)drawArrivalVehicle(v);
}
