const assets={"BONDAR":["assets/heroes/bondar/frame-0.png","assets/heroes/bondar/frame-1.png","assets/heroes/bondar/frame-2.png","assets/heroes/bondar/frame-3.png","assets/heroes/bondar/frame-4.png","assets/heroes/bondar/frame-5.png","assets/heroes/bondar/frame-6.png","assets/heroes/bondar/frame-7.png"],"PASHA":["assets/heroes/pasha/frame-0.png","assets/heroes/pasha/frame-1.png","assets/heroes/pasha/frame-2.png","assets/heroes/pasha/frame-3.png","assets/heroes/pasha/frame-4.png","assets/heroes/pasha/frame-5.png","assets/heroes/pasha/frame-6.png","assets/heroes/pasha/frame-7.png"]};
const imgs={};for(const name in assets)imgs[name]=assets[name].map(s=>{let i=new Image();i.src=s;return i});
const kladovkaAtlas=new Image();kladovkaAtlas.src='assets/heroes/kladovka/unarmed.png';
const enemySheets={"POLICE":"assets/enemies/police.png","SOLDIER":"assets/enemies/soldier.png","ELITE":"assets/enemies/elite.png","COMMANDO":"assets/enemies/commando.png","BOSS":"assets/enemies/boss.png","CIVILIAN":"assets/enemies/civilian.png"};
const enemyImgs={};for(const name in enemySheets){let i=new Image();i.src=enemySheets[name];enemyImgs[name]=i;}
const armedAssets={"BONDAR":"assets/heroes/bondar/armed.png","PASHA":"assets/heroes/pasha/armed.png","KLADOVKA":"assets/heroes/kladovka/armed.png"};
const armedImgs={};for(const name in armedAssets){const im=new Image();im.src=armedAssets[name];armedImgs[name]=im}
const headspinAtlas=new Image();headspinAtlas.src='assets/heroes/kladovka/headspin.webp';
