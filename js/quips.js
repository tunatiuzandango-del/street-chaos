// Wave-clear quips. First eight are brief movie catchphrase translations/adaptations;
// the remaining 92 are original action-movie-style lines.
// References: https://www.afi.com/afis-100-years-100-movie-quotes/
// https://nofilmschool.com/100-best-action-movie-one-liners
// https://www.watchmojo.com/suggest/Top%2B10%2BSchwarzenegger%2BOne-Liners
// https://www.imdb.com/title/tt0113492/quotes/
const WAVE_QUIPS=[
  "Аста ла виста, бэйби!",
  "Я вернусь.",
  "Йо-хо-хо, ублюдки!",
  "Это Спарта!",
  "Я — закон!",
  "Вы уволены!",
  "Я соврал.",
  "Считайте это разводом!",
  "Получили, ублюдки!",
  "Ну что, допрыгались?",
  "Отдыхайте, придурки!",
  "Это было разминкой.",
  "Кто тут следующий?",
  "Какой позор.",
  "Не ваш сегодня день.",
  "Слабаки, мать вашу!",
  "Дело сделано.",
  "Ну и клоуны.",
  "Я даже не вспотел.",
  "А я только разогрелся.",
  "Всё, концерт окончен.",
  "Плохая была идея, парни.",
  "Что, уже всё?",
  "Занавес, господа!",
  "Неплохая разминка.",
  "Приятно было познакомиться.",
  "Вот и поговорили.",
  "Салют и до свидания!",
  "Думали, я шучу?",
  "Не получилось, да?",
  "И это всё, на что вы способны?",
  "Вот это я понимаю зарядка!",
  "Скучно, черт возьми.",
  "У кого-нибудь есть план получше?",
  "Счёт не в вашу пользу.",
  "Хороший был вечер.",
  "Отлично повеселились.",
  "Пора двигаться дальше.",
  "Никаких автографов.",
  "Билет в цирк не нужен.",
  "Можете не аплодировать.",
  "Публика сегодня слабовата.",
  "Шоу окончено.",
  "Хорошая попытка. Почти.",
  "Куда делась ваша уверенность?",
  "Кто выключил музыку?",
  "Пять минут моей жизни.",
  "Мне бы теперь кофе.",
  "Вот и вся арифметика.",
  "Неудачный день для понтов.",
  "Улыбнитесь, вы проиграли.",
  "Плохой сценарий, ребята.",
  "Дубль не понадобится.",
  "Режиссёр доволен.",
  "Роль второго плана ваша.",
  "Герой остаётся в кадре.",
  "Финальные титры отменяются.",
  "Снимите это с первого дубля.",
  "Чёрт, даже куртка цела.",
  "Мои поздравления. Вы проиграли.",
  "Давайте без повторов.",
  "А обещали сложности.",
  "Ничего личного, парни.",
  "Надо было остаться дома.",
  "Это был ваш лучший номер?",
  "Счастливого отдыха.",
  "Куда спешим, красавцы?",
  "Где моя медаль?",
  "Здесь вам не кинотеатр.",
  "Час пик закончился.",
  "И снова тишина.",
  "Время для перерыва.",
  "День становится интереснее.",
  "Хватит с меня этого цирка.",
  "Пора менять декорации.",
  "Рабочий день продолжается.",
  "Куртку поправлю и идём.",
  "Мелочь, а приятно.",
  "Понты кончились быстро.",
  "Ну вы и артисты.",
  "Даже жалко своё время.",
  "Было шумно. Стало тихо.",
  "Прекрасная погода для победы.",
  "Один раунд — одна победа.",
  "Дорога свободна.",
  "Опять без сюрпризов.",
  "Тишина — лучшая музыка.",
  "Порядок восстановлен.",
  "Вот это сервис!",
  "Ваш выход отменяется.",
  "Очередь обслужена.",
  "Чек не нужен.",
  "Мелочью не сдаём.",
  "Счёт закрыт.",
  "Урок окончен.",
  "Зачёт не сдан.",
  "Хорошо, что без лекций.",
  "Всем спасибо за участие.",
  "Вот и всё, чёрт возьми!",
  "Пора на следующий раунд."
];
const QUIP_DURATION=2.5, QUIP_FONT_SIZE=10;
let waveQuip=null,quipDeck=[],quipLastWave=0;
function resetWaveQuips(){waveQuip=null;quipLastWave=0;quipDeck=WAVE_QUIPS.slice();}
function updateWaveQuip(dt){
  if(waveQuip){waveQuip.remaining=Math.max(0,waveQuip.remaining-dt);if(waveQuip.remaining<=0)waveQuip=null;}
  if(wave<1||quipLastWave===wave||arrival||foes.some(e=>e.hp>0))return;
  if(civilianEncounterWaves().includes(wave)){quipLastWave=wave;return;}
  if(!quipDeck.length)quipDeck=WAVE_QUIPS.slice();
  const index=Math.floor(Math.random()*quipDeck.length);
  waveQuip={wave,text:quipDeck.splice(index,1)[0],remaining:QUIP_DURATION};
  quipLastWave=wave;
}
function drawWaveQuip(p){
  if(!waveQuip||waveQuip.remaining<=0)return;
  g.save();
  g.font=`${QUIP_FONT_SIZE}px Arial, sans-serif`;g.textAlign='center';g.fillStyle='#000000';
  const rows=[];let row='';
  for(const word of waveQuip.text.split(' ')){
    const next=row?row+' '+word:word;
    if(row&&g.measureText(next).width>170){rows.push(row);row=word;}else row=next;
  }
  if(row)rows.push(row);
  const width=Math.max(...rows.map(s=>g.measureText(s).width),0);
  const x=clamp(p.x-camera,4+width/2,W-4-width/2);
  const z=p.jump>0?Math.sin(p.jump/.65*Math.PI)*24:0;
  const y=Math.max(34,p.y-z-(p.name==='KLADOVKA'?KLADOVKA_BODY_PX:BONDAR_BODY_PX)-15-(rows.length-1)*(QUIP_FONT_SIZE+1));
  for(let i=0;i<rows.length;i++)g.fillText(rows[i],Math.round(x),Math.round(y+i*(QUIP_FONT_SIZE+1)));
  g.restore();
}

// One random phrase per arriving vehicle group, sampled with replacement.
const ENEMY_QUIPS=[
  "Шановний",
  "Ваші військово облікові",
  "Ваші документи",
  "Покажи документи",
  "Стоїте на обліку?",
  "Покажіть документи",
  "Чуєш ти",
  "Покажи резерв",
  "Є резерв?",
  "Є бронь?",
  "У вас є бронь?",
  "Маєте бронювання?",
  "Хапай його",
  "Ось він",
  "За міндіча",
  "Ухилянт"
];
const FOREST_ENEMY_QUIPS=["Ухилянт","Хапай його","Куди тікаеш","Залишатися у концтаборі","Він тікае","Ухилянт нам не побратим"];
function enemyQuipPool(){return stage===3?FOREST_ENEMY_QUIPS:ENEMY_QUIPS;}
const ENEMY_QUIP_DURATION=2.5;
let enemyQuips=[];
function resetEnemyQuips(){enemyQuips=[];}
function beginEnemyQuip(v){
  if(v.groupQuip)return;
  const pool=enemyQuipPool();
  v.groupQuip={text:pool[Math.floor(Math.random()*pool.length)],remaining:ENEMY_QUIP_DURATION};
  enemyQuips.push(v);
}
function updateEnemyQuips(dt){
  for(const v of enemyQuips)v.groupQuip.remaining=Math.max(0,v.groupQuip.remaining-dt);
  enemyQuips=enemyQuips.filter(v=>v.groupQuip.remaining>0&&(!v.done||v.passengers.some(e=>e.hp>0)));
}
function drawEnemyQuips(){
  for(const v of enemyQuips){
    const group=v.passengers.filter(e=>e.hp>0);
    if(!group.length)continue;
    const center=group.reduce((sum,e)=>sum+e.x,0)/group.length-camera;
    const top=Math.min(...group.map(e=>e.y-(e.boss?BOSS_BODY_HEIGHT:HERO_BODY_HEIGHT)));
    g.save();g.font=`${QUIP_FONT_SIZE}px Arial, sans-serif`;g.textAlign='center';g.fillStyle='#000000';
    const rows=[];let row='';
    for(const word of v.groupQuip.text.split(' ')){
      const next=row?row+' '+word:word;
      if(row&&g.measureText(next).width>170){rows.push(row);row=word;}else row=next;
    }
    if(row)rows.push(row);
    const width=Math.max(...rows.map(s=>g.measureText(s).width),0);
    if(center+width/2>=0&&center-width/2<=W){
      const x=clamp(center,4+width/2,W-4-width/2);
      const y=Math.max(43,top-13-(rows.length-1)*(QUIP_FONT_SIZE+1));
      for(let i=0;i<rows.length;i++)g.fillText(rows[i],Math.round(x),Math.round(y+i*(QUIP_FONT_SIZE+1)));
    }
    g.restore();
  }
}

// Each encounter opponent has a separate shout, independent of other dialogue.
const CIVILIAN_QUIPS=[
  "Чому не на фронті",
  "Чому не державною",
  "МОВАААА",
  "Кордони 91 го",
  "Чому не в окопі",
  "До останнього українця",
  "Зеленський наш президент",
  "Чому не донатиш",
  "Армія мова віра",
  "Ухилянт"
];
let civilianQuips=[];
function resetCivilianQuip(){civilianQuips=[];}
function civilianDefeated(person){
  civilianQuips=civilianQuips.filter(q=>q.person!==person);
  if(foes.some(e=>e.civilian&&e.hp>0))return;
  waveQuip={wave,text:stage===2?'Ебанутые':'Ебанутая',remaining:QUIP_DURATION};
}
function beginCivilianQuip(person){
  const pool=CIVILIAN_QUIPS.filter(t=>!civilianQuips.some(q=>q.text===t));
  civilianQuips.push({person,text:pool[Math.floor(Math.random()*pool.length)],remaining:ENEMY_QUIP_DURATION,lane:civilianQuips.length});
}
function updateCivilianQuip(dt){
  for(const q of civilianQuips)q.remaining-=dt;
  civilianQuips=civilianQuips.filter(q=>q.remaining>0&&q.person.hp>0);
}
function drawCivilianQuip(){
  for(const civilianQuip of civilianQuips){
  if(civilianQuip.person.hp<=0)continue;
  const p=civilianQuip.person,center=p.x-camera;
  g.save();g.font=`${QUIP_FONT_SIZE}px Arial, sans-serif`;g.textAlign='center';g.fillStyle='#000000';
  const rows=[];let row='';
  for(const word of civilianQuip.text.split(' ')){
    const next=row?row+' '+word:word;
    if(row&&g.measureText(next).width>170){rows.push(row);row=word;}else row=next;
  }
  if(row)rows.push(row);
  const width=Math.max(...rows.map(s=>g.measureText(s).width),0);
  if(center+width/2>=0&&center-width/2<=W){
    const x=clamp(center,4+width/2,W-4-width/2),y=Math.max(34,p.y-HERO_BODY_HEIGHT-15-(rows.length-1)*(QUIP_FONT_SIZE+1)+(stage===2?civilianQuip.lane*10:0));
    for(let i=0;i<rows.length;i++)g.fillText(rows[i],Math.round(x),Math.round(y+i*(QUIP_FONT_SIZE+1)));
  }
  g.restore();
  }
}

// Mid-fight dialogue for the fictional final boss, once per encounter.
const BOSS_QUIP='25 тисяч євро за відстрочку';
function triggerBossQuip(e){
  if(!e.boss||e.hp<=0||e.hp>e.max*.5||e.midFightSpoken)return;
  e.midFightSpoken=true;e.midFightRemaining=QUIP_DURATION;
  e.midFightText=stage===3?FOREST_ENEMY_QUIPS[Math.floor(Math.random()*FOREST_ENEMY_QUIPS.length)]:BOSS_QUIP;
}
function updateBossQuip(dt){
  for(const e of foes)if(e.midFightRemaining>0)e.midFightRemaining=e.hp>0?Math.max(0,e.midFightRemaining-dt):0;
}
function drawBossQuip(){
  const e=foes.find(e=>e.boss&&e.hp>0&&e.midFightRemaining>0);
  if(!e)return;
  const center=e.x-camera;
  g.save();g.font=`${QUIP_FONT_SIZE}px Arial, sans-serif`;g.textAlign='center';g.fillStyle='#000000';
  const rows=[];let row='';
  for(const word of (e.midFightText||BOSS_QUIP).split(' ')){
    const next=row?row+' '+word:word;
    if(row&&g.measureText(next).width>170){rows.push(row);row=word;}else row=next;
  }
  if(row)rows.push(row);
  const width=Math.max(...rows.map(s=>g.measureText(s).width),0);
  if(center+width/2>=0&&center-width/2<=W){
    const x=clamp(center,4+width/2,W-4-width/2);
    const y=Math.max(34,e.y-BOSS_BODY_HEIGHT-15-(rows.length-1)*(QUIP_FONT_SIZE+1));
    for(let i=0;i<rows.length;i++)g.fillText(rows[i],Math.round(x),Math.round(y+i*(QUIP_FONT_SIZE+1)));
  }
  g.restore();
}
