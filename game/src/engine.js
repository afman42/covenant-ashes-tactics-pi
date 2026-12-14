import {TERRAIN,CLASSES,ENEMIES,HERO_NAMES,ABILITIES,MISSIONS,ITEMS} from './data.js';
import {rng,clamp,distance,key} from './rng.js';
export {distance,key};
export const living=u=>u.hp>0;
export const tileAt=(s,x,y)=>s.tiles[y*s.width+x];
export const inside=(s,x,y)=>x>=0&&y>=0&&x<s.width&&y<s.height;
export const unitAt=(s,x,y)=>s.units.find(u=>living(u)&&u.x===x&&u.y===y);
export const neighbors=(s,p)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>({x:p.x+x,y:p.y+y})).filter(p=>inside(s,p.x,p.y));
export function log(s,text,type='info'){s.log.push({text,type,round:s.round});if(s.log.length>90)s.log.shift();}
export function emit(s,type,data={}){s.events.push({type,...data});}
export function createHero(cls,index=0){const d=CLASSES[cls];return {id:`hero-${index}`,name:HERO_NAMES[index%8],cls,team:'hero',...d,maxHp:d.hp,hp:d.hp,x:-1,y:-1,ap:0,facing:1,status:{},cooldowns:{},level:1,xp:0,perks:[],equipment:{},damageDone:0,kills:0,tie:0};}
export function createEnemy(kind,index,difficulty='Standard',wave=1){const d=ENEMIES[kind],scale=difficulty==='Story'?.78:difficulty==='Ashen'?1.22:1;const hp=Math.round(d.hp*scale+(wave-1)*3);return {...d,id:`enemy-${index}`,kind,cls:kind,team:'enemy',hp,maxHp:hp,damage:Math.round(d.damage*scale+(wave-1)),ap:0,facing:3,status:{},cooldowns:{},x:9+index%3,y:1+index*2%7,tie:0,phase:1};}
export function generateMap(seed=7,theme='river',width=12,height=9){const random=rng(seed);const tiles=[];for(let y=0;y<height;y++)for(let x=0;x<width;x++){
 let type='plain',v=random();if(v<.16)type='forest';else if(v<.25)type='hill';else if(v<.30)type='ruins';
 if(theme==='forest'&&v<.34)type='forest';if(theme==='ember'&&v>.76&&x>3)type='lava';if(theme==='ruins'&&v<.25)type='ruins';
 if(theme==='river'&&x===Math.floor(width/2)&&(y<3||y>5))type='water';if(theme==='river'&&x===Math.floor(width/2)&&y>=3&&y<=5)type='bridge';
 if(x<3&&y>1&&y<height-1)type='plain';if(x>=width-3&&y>0&&y<height-1&&type==='water')type='plain';
 tiles.push({x,y,type,oil:false,mine:null,variant:Math.floor(random()*1000)});
 }tiles[Math.floor(height/2)*width+Math.floor(width/2)+1].type='shrine';
 if(width===12&&height===9){for(const [x,y,type] of [[4,1,'forest'],[4,2,'forest'],[5,6,'ruins'],[7,2,'hill'],[8,6,'lava'],[9,6,'lava'],[8,7,'hill'],[3,6,'forest']])tiles[y*width+x].type=type;}
 return tiles;
}
export function newBattle({seed=7,mission=0,mode='campaign',difficulty='Standard',heroes=null,theme=null,objective=null,count=null,width=12,height=9,wave=1}={}){
 const m=MISSIONS[mission%8],s={seed,random:rng(seed),width,height,mission,mode,difficulty,theme:theme||m.theme,objective:objective||m.objective,limit:m.limit||5,wave,tiles:[],units:[],round:1,queue:[],activeId:null,phase:'deploy',result:null,log:[],events:[],hold:0,stats:{damage:0,shots:0,hits:0,kills:0},undo:null,potions:3,revives:1,crystals:[],telegraphs:[],serial:100};
 s.tiles=generateMap(seed,s.theme,width,height);
 s.units=(heroes||Object.keys(CLASSES).slice(0,6).map((c,i)=>createHero(c,i))).slice(0,6).map(u=>({...structuredClone(u),x:-1,y:-1,hp:u.maxHp,ap:0,status:{},cooldowns:{}}));
 const kinds=count?Array.from({length:count},(_,i)=>m.enemies[i%m.enemies.length]):m.enemies;
 for(let i=0;i<kinds.length;i++){const u=createEnemy(kinds[i],i,difficulty,wave);u.x=width-3+i%3;u.y=1+Math.floor(i/3)*2+i%3*2;u.y=1+(u.y-1)%(height-2);while(unitAt(s,u.x,u.y)){u.y=(u.y+1)%height;if(u.y===0)u.x=Math.max(4,u.x-1);}s.units.push(u);tileAt(s,u.x,u.y).type=tileAt(s,u.x,u.y).type==='water'?'plain':tileAt(s,u.x,u.y).type;}
 const random=rng(seed+41);s.units.forEach(u=>u.tie=random());
 if(s.objective==='crystals'){s.crystals=[{x:7,y:1,hp:22},{x:9,y:4,hp:22},{x:7,y:7,hp:22}];s.crystals.forEach(c=>tileAt(s,c.x,c.y).type='ruins');}
 if(s.objective==='escort'){s.units.push({id:'pilgrim',name:'The Lantern Pilgrim',cls:'Pilgrim',icon:'✧',team:'ally',hp:38,maxHp:38,damage:0,armor:1,speed:5,move:3,range:0,x:1,y:4,ap:0,status:{},cooldowns:{},tie:random(),facing:1});}
 log(s,`${m.name} — ${s.difficulty}. Deploy up to six oathbearers.`);return s;
}
export function deploy(s,id,x,y){const u=s.units.find(u=>u.id===id&&u.team==='hero');if(s.phase!=='deploy'||!u||x>2||x<0||y<1||y>=s.height-1||unitAt(s,x,y)||TERRAIN[tileAt(s,x,y)?.type]?.cost>=99)return false;u.x=x;u.y=y;return true;}
export function autoDeploy(s){s.units.filter(u=>u.team==='hero').forEach((u,i)=>{u.x=-1;u.y=-1;});let i=0;for(const u of s.units.filter(u=>u.team==='hero')){let x=1+i%2,y=2+Math.floor(i/2)*2;while(unitAt(s,x,y)){y++;if(y>=s.height-1){y=1;x=0;}}deploy(s,u.id,x,y);i++;}}
export function initiative(s){return s.units.filter(u=>living(u)&&u.x>=0).sort((a,b)=>effectiveSpeed(b)-effectiveSpeed(a)||a.tie-b.tie).map(u=>u.id);}
export function effectiveSpeed(u){return u.speed+(u.status.hasted?4:0)-(u.status.chill?3:0);}
export const active=s=>s.units.find(u=>u.id===s.activeId);
export function beginBattle(s){if(s.phase!=='deploy'||!s.units.some(u=>u.team==='hero'&&u.x>=0))return false;s.units=s.units.filter(u=>u.x>=0);s.phase='battle';s.queue=initiative(s);s.activeId=null;log(s,'The covenant takes the field. Each activation grants two actions.');nextActivation(s);return true;}
export function applyStatus(u,status,turns=3,power=0){if(!status)return;u.status[status]={turns:Math.max(turns,u.status[status]?.turns||0),power:Math.max(power,u.status[status]?.power||0)};}
export function damage(s,target,amount,source=null,reason='hit'){
 if(!living(target))return 0;let n=Math.max(0,Math.round(amount));if(target.status.shield){const shield=target.status.shield,absorb=Math.min(n,shield.power);shield.power-=absorb;n-=absorb;if(shield.power<=0)delete target.status.shield;}
 target.hp=Math.max(0,target.hp-n);emit(s,'damage',{id:target.id,x:target.x,y:target.y,amount:n,reason});
 if(source){source.damageDone=(source.damageDone||0)+n;if(source.team==='hero')s.stats.damage+=n;}
 if(target.hp<=0){log(s,`${target.name} dissolves into ash.`,target.team==='hero'?'bad':'good');emit(s,'death',{id:target.id,x:target.x,y:target.y,team:target.team,cls:target.cls});if(source){source.kills=(source.kills||0)+1;if(source.team==='hero')s.stats.kills++;}}
 return n;
}
export function heal(s,u,n){const a=Math.min(n,u.maxHp-u.hp);u.hp+=a;emit(s,'heal',{id:u.id,x:u.x,y:u.y,amount:a});return a;}
export function tickStatus(s,u){let stunned=!!u.status.stun;if(u.status.burn){damage(s,u,3,null,'burn');log(s,`${u.name} takes 3 burn damage.`,'bad');}if(u.status.poison){damage(s,u,2,null,'poison');log(s,`${u.name} takes 2 poison damage.`,'bad');}
 for(const k of Object.keys(u.status)){u.status[k].turns--;if(u.status[k].turns<=0)delete u.status[k];}return stunned;
}
function roundEnd(s){
 const shrine=s.tiles.find(t=>t.type==='shrine');if(s.objective==='shrine'){const friends=s.units.some(u=>living(u)&&u.team==='hero'&&distance(u,shrine)<=1),enemies=s.units.some(u=>living(u)&&u.team==='enemy'&&distance(u,shrine)<=1);s.hold=friends&&!enemies?s.hold+1:0;if(s.hold)log(s,`The tide shrine answers: ${s.hold}/2 rounds held.`,'good');}
 s.round++;s.telegraphs=[];
 for(const boss of s.units.filter(u=>living(u)&&u.kind==='boss')){
 const phase=boss.hp<boss.maxHp*.32?3:boss.hp<boss.maxHp*.65?2:1;
 if(phase>boss.phase){boss.phase=phase;log(s,`The Hierarch tears his crown apart. Phase ${phase}: the covenant burns!`,'bad');for(let i=0;i<phase;i++){const p=neighbors(s,boss).find(p=>!unitAt(s,p.x,p.y));if(p){const u=createEnemy(i?'skitter':'thrall',s.serial++,s.difficulty,s.wave);Object.assign(u,p);u.tie=s.random();s.units.push(u);}}}
 const targets=s.units.filter(u=>living(u)&&u.team==='hero');const target=targets.sort((a,b)=>a.hp-b.hp)[0];if(target){s.telegraphs.push({x:target.x,y:target.y,radius:phase,due:s.round,boss:boss.id});log(s,'The Hierarch draws a burning sigil. Leave the marked ground before his turn!','bad');}
 }
 if(s.objective==='survive'&&s.round<=s.limit&&s.round%2===0){for(let i=0;i<2;i++){const u=createEnemy(i?'archer':'thrall',s.serial++,s.difficulty,s.wave);u.x=s.width-1;u.y=2+i*4;if(!unitAt(s,u.x,u.y)){u.tie=s.random();s.units.push(u);}}log(s,'More ashbound arrive from the eastern road.','bad');}
 checkObjective(s);emit(s,'round',{round:s.round});
}
export function nextActivation(s){
 if(s.result)return;const old=active(s);if(old&&living(old)){if(tileAt(s,old.x,old.y)?.type==='lava'){damage(s,old,5,null,'lava');log(s,`${old.name} stands in fire: 5 damage.`,'bad');}old.ap=0;}
 s.undo=null;checkObjective(s);if(s.result)return;
 for(let skip=0;skip<100;skip++){
 if(!s.queue.length){roundEnd(s);if(s.result)return;s.queue=initiative(s);}
 const id=s.queue.shift(),u=s.units.find(u=>u.id===id);if(!u||!living(u))continue;s.activeId=id;u.defending=false;u.overwatch=false;u.disengaged=false;u.moved=false;u.acted=false;
 for(const k in u.cooldowns)u.cooldowns[k]=Math.max(0,u.cooldowns[k]-1);
 const stunned=tickStatus(s,u);if(!living(u)){checkObjective(s);if(s.result)return;continue;}
 if(tileAt(s,u.x,u.y).type==='shrine')heal(s,u,4);
 if(stunned){log(s,`${u.name} is stunned and loses the activation.`,'bad');continue;}
 u.ap=2;emit(s,'turn',{id:u.id,name:u.name,team:u.team});return;
 }
}
// Dijkstra with a tiny priority frontier: weighted BFS over at most 192 tiles.
export function reachable(s,u,budget=u.move){const result=new Map([[key(u.x,u.y),{x:u.x,y:u.y,cost:0,path:[]}]]);if(u.status.rooted)return result;const frontier=[result.values().next().value];while(frontier.length){frontier.sort((a,b)=>a.cost-b.cost);const cur=frontier.shift();if(cur.cost!==result.get(key(cur.x,cur.y)).cost)continue;for(const p of neighbors(s,cur)){
 const t=tileAt(s,p.x,p.y),occupant=unitAt(s,p.x,p.y);if(occupant&&occupant.id!==u.id)continue;const cost=cur.cost+(u.fly?1:TERRAIN[t.type].cost);if(cost>budget)continue;const k=key(p.x,p.y),prev=result.get(k);if(!prev||prev.cost>cost){const entry={...p,cost,path:[...cur.path,p]};result.set(k,entry);frontier.push(entry);}
 }}return result;}
export function opportunityEnemies(s,u,from,to){if(u.disengaged||u.status.stealth)return[];return s.units.filter(e=>living(e)&&(e.team==='enemy')!==(u.team==='enemy')&&distance(e,from)===1&&distance(e,to)>1&&e.range<=2);}
export function spendAP(s,u,n){if(s.phase!=='battle'||s.result||!living(u)||u.id!==s.activeId||u.ap<n)return false;u.ap-=n;return true;}
export function moveUnit(s,u,x,y){if(u.id!==s.activeId||u.ap<1||u.status.rooted)return false;const p=reachable(s,u).get(key(x,y));if(!p||!p.path.length)return false;
 const snapshot={id:u.id,x:u.x,y:u.y,facing:u.facing,ap:u.ap};let unsafe=false;spendAP(s,u,1);
 const visualPath=[{x:u.x,y:u.y}];for(const step of p.path){const from={x:u.x,y:u.y};const enemies=opportunityEnemies(s,u,from,step);if(enemies.length)unsafe=true;for(const e of enemies){const n=Math.max(1,e.damage-u.armor-2);damage(s,u,n,e,'opportunity');log(s,`${e.name} catches ${u.name} leaving reach: ${n}.`,'bad');if(!living(u))break;}if(!living(u))break;
 u.facing=facingToward(u,step);u.x=step.x;u.y=step.y;visualPath.push(step);const tile=tileAt(s,u.x,u.y);
 if(tile.type==='lava'){unsafe=true;damage(s,u,5,null,'lava');log(s,`${u.name} enters a fissure: 5 damage.`,'bad');}
 if(tile.mine&&tile.mine!==u.team){unsafe=true;tile.mine=null;damage(s,u,9,null,'mine');applyStatus(u,'stun',1);log(s,`A hidden mine catches ${u.name}.`,'good');}
 for(const e of s.units.filter(e=>living(e)&&e.overwatch&&(e.team==='enemy')!==(u.team==='enemy')&&distance(e,u)<=attackRange(s,e))){unsafe=true;e.overwatch=false;resolveAttack(s,e,u,null,true);if(!living(u))break;}
 if(!living(u))break;
 }
 emit(s,'move',{id:u.id,path:visualPath});u.moved=true;s.undo=!unsafe&&!u.acted?snapshot:null;log(s,`${u.name} moves ${p.cost} paces.`);checkObjective(s);return true;
}
export function undoMove(s){const v=s.undo,u=active(s);if(!v||!u||u.id!==v.id||u.acted||!living(u))return false;Object.assign(u,{x:v.x,y:v.y,facing:v.facing,ap:v.ap,moved:false});s.undo=null;log(s,`${u.name} reconsiders the move.`);emit(s,'undo');return true;}
export function facingToward(a,b){const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?2:0);}
export function flank(attacker,defender){const dir=facingToward(defender,attacker),diff=(dir-defender.facing+4)%4;return diff===2?'back':diff%2===1?'side':'front';}
export function cover(s,u){let c=TERRAIN[tileAt(s,u.x,u.y).type].cover+(u.defending?20:0);if(s.units.some(a=>living(a)&&a.team===u.team&&a.cls==='Warden'&&a.id!==u.id&&distance(a,u)<=1))c+=10;return c;}
export function attackRange(s,u){return u.range+(u.range>2&&TERRAIN[tileAt(s,u.x,u.y).type].height>0?1:0);}
export function forecast(s,a,b,abilityId=null){const ability=ABILITIES[abilityId],terrainA=TERRAIN[tileAt(s,a.x,a.y).type],terrainB=TERRAIN[tileAt(s,b.x,b.y).type];const position=flank(a,b),mods=[];let hit=85,crit=8,power=ability?.power??a.damage;const cv=cover(s,b);
 if(cv){hit-=cv;mods.push(`Cover −${cv}%`);}if(terrainA.height>terrainB.height){hit+=10;power+=2;mods.push('High ground +10% / +2 damage');}
 if(position==='back'){hit+=15;crit+=20;mods.push('Rear flank +15% / +20% crit');if(a.cls==='Shadow'){power+=6;mods.push('Backstab +6 damage');}}
 else if(position==='side'){hit+=8;crit+=8;mods.push('Side flank +8% / +8% crit');}
 if(b.status.marked){hit+=10;mods.push('Marked +10%');if(a.cls==='Ranger'){power+=4;mods.push('Hunter +4 damage');}}
 if(a.status.stealth){hit+=15;mods.push('Stealth +15%');}if(a.status.hasted){power+=2;mods.push('Battle song +2 damage');}
 if(b.status.chill){power+=4;mods.push('Shatter +4 damage');}if(abilityId==='lunge'){hit+=10;mods.push('Needle lunge +10%');}
 if(tileAt(s,b.x,b.y).oil&&(abilityId==='fire'||a.cls==='Pyromancer')){power+=6;mods.push('Oil ignition +6 damage');}
 power=Math.max(1,power-(b.armor||0));if(b.armor)mods.push(`Armor −${b.armor}`);
 const range=ability?.range??attackRange(s,a),valid=distance(a,b)<=range&&((a.team==='enemy')!==(b.team==='enemy'));
 return {hit:clamp(hit,15,98),crit:clamp(crit,0,65),min:Math.max(1,power-2),max:power+2,damage:power,flank:position,mods,valid,range,status:ability?.status||null,counter:b.cls==='Duelist'&&distance(a,b)<=1?5:0};
}
export function resolveAttack(s,a,b,abilityId=null,reaction=false){const f=forecast(s,a,b,abilityId);if(!reaction&&!f.valid)return false;const hit=s.random()*100<f.hit,critical=s.random()*100<f.crit;let n=0;
 if(a.team==='hero')s.stats.shots++;emit(s,'attack',{from:{x:a.x,y:a.y},to:{x:b.x,y:b.y},ranged:distance(a,b)>2,flavor:abilityId||(a.cls==='Pyromancer'?'fire':'attack')});
 if(hit){n=Math.max(1,f.min+Math.floor(s.random()*(f.max-f.min+1)));if(critical)n=Math.ceil(n*1.5);damage(s,b,n,a,critical?'critical':'hit');if(a.team==='hero')s.stats.hits++;if(b.status.chill){delete b.status.chill;log(s,'Rime shatters into a thousand silver needles.','good');}if(ABILITIES[abilityId]?.status&&living(b))applyStatus(b,ABILITIES[abilityId].status,ABILITIES[abilityId].status==='stun'?1:3);if(a.ai==='hex')applyStatus(b,'poison',3);if(a.ai==='hex')applyStatus(b,'chill',2);
 const tile=tileAt(s,b.x,b.y);if(tile.oil&&(abilityId==='fire'||a.cls==='Pyromancer')){tile.oil=false;tile.type='lava';applyStatus(b,'burn',3);log(s,'Oil catches: the earth becomes a burning fissure.','bad');}
 log(s,`${a.name} ${critical?'critically strikes':'hits'} ${b.name} for ${n}${abilityId?' · '+ABILITIES[abilityId].name:''}.`,a.team==='hero'?'good':'bad');
 }else{emit(s,'miss',{x:b.x,y:b.y,amount:'MISS'});log(s,`${a.name} misses ${b.name} (${f.hit}%).`);}
 if(hit&&f.counter&&living(b)&&!reaction){damage(s,a,f.counter,b,'riposte');log(s,`${b.name} ripostes for ${f.counter}.`,'good');}
 a.facing=facingToward(a,b);delete a.status.stealth;a.acted=true;s.undo=null;return true;
}
export function attack(s,a,b){if(a.id!==s.activeId||!forecast(s,a,b).valid||!spendAP(s,a,1))return false;resolveAttack(s,a,b);checkObjective(s);return true;}
export function aoeTiles(s,origin,target,shape='single',radius=1){let tiles=[];if(shape==='single')tiles=[target];else if(shape==='line'){let dx=target.x-origin.x,dy=target.y-origin.y;if(Math.abs(dx)>=Math.abs(dy)){dx=Math.sign(dx)||1;dy=0;}else{dy=Math.sign(dy);dx=0;}for(let i=1;i<=radius;i++)tiles.push({x:origin.x+dx*i,y:origin.y+dy*i});}else for(let y=target.y-radius;y<=target.y+radius;y++)for(let x=target.x-radius;x<=target.x+radius;x++){const d=Math.abs(x-target.x)+Math.abs(y-target.y);if(shape==='cross'?(x===target.x||y===target.y):d<=radius)tiles.push({x,y});}return tiles.filter(p=>inside(s,p.x,p.y));}
export function pushUnit(s,u,from,steps=2){let dx=Math.sign(u.x-from.x),dy=Math.sign(u.y-from.y);if(Math.abs(u.x-from.x)>=Math.abs(u.y-from.y))dy=0;else dx=0;for(let i=0;i<steps;i++){let x=u.x+dx,y=u.y+dy;if(!inside(s,x,y)||TERRAIN[tileAt(s,x,y).type].cost>=99||unitAt(s,x,y)){damage(s,u,6,null,'collision');log(s,`${u.name} collides with stone: 6 damage.`,'good');break;}const start={x:u.x,y:u.y};u.x=x;u.y=y;emit(s,'move',{id:u.id,path:[start,{x,y}]});if(tileAt(s,x,y).type==='lava'){damage(s,u,5,null,'lava');log(s,`${u.name} is thrown into fire!`,'good');}}}
export function abilityTargets(s,u,id,target){const a=ABILITIES[id];const center=a.range===0?u:target;return aoeTiles(s,u,center,a.shape,a.radius||1);}
export function canAbility(s,u,id,target){const a=ABILITIES[id];if(!a||!u.abilities?.includes(id)||u.cooldowns[id]>0||u.ap<a.ap||u.id!==s.activeId||s.result)return false;if(a.range&&distance(u,target)>a.range)return false;if(!inside(s,target.x,target.y))return false;const occupant=unitAt(s,target.x,target.y);if(['teleport','turret'].includes(a.kind)&&(occupant||TERRAIN[tileAt(s,target.x,target.y).type].cost>=99))return false;if(['damage','status'].includes(a.kind)&&a.shape==='single'&&(!occupant||occupant.team===u.team))return false;return true;}
export function useAbility(s,u,id,target){const a=ABILITIES[id];if(!canAbility(s,u,id,target)||!spendAP(s,u,a.ap))return false;const tiles=abilityTargets(s,u,id,target);u.cooldowns[id]=a.cd;u.acted=true;s.undo=null;emit(s,'aoe',{tiles,flavor:a.kind});log(s,`${u.name} invokes ${a.name}.`,'good');
 const affected=s.units.filter(v=>living(v)&&tiles.some(t=>v.x===t.x&&v.y===t.y));
 if(a.kind==='teleport'){const start={x:u.x,y:u.y};Object.assign(u,{x:target.x,y:target.y});applyStatus(u,'stealth',2);emit(s,'move',{id:u.id,path:[start,target],teleport:true});}
 else if(a.kind==='disengage'){u.disengaged=true;applyStatus(u,'hasted',2);}
 else if(a.kind==='turret'){const v={...createHero('Ranger',s.serial++),id:`sentry-${s.serial}`,name:'Clockwork Sentry',cls:'Sentry',icon:'♜',hp:18,maxHp:18,damage:8,speed:5,move:0,range:5,abilities:[],x:target.x,y:target.y};s.units.push(v);s.queue.push(v.id);}
 else if(a.kind==='oil'){tiles.forEach(t=>tileAt(s,t.x,t.y).oil=true);}
 else if(a.kind==='repair'){const v=unitAt(s,target.x,target.y);if(v&&v.team===u.team)heal(s,v,a.power);else tileAt(s,target.x,target.y).mine=u.team;}
 else for(const v of affected){const friend=(v.team==='enemy')===(u.team==='enemy');if(['heal','shield','haste'].includes(a.kind)){if(friend){if(a.kind==='heal')heal(s,v,a.power);else applyStatus(v,a.status,3,a.power);}}else if(!friend){if(a.kind==='status')applyStatus(v,a.status,3);else{const oldRange=a.range;
 resolveAttack(s,u,v,id,true);if(a.kind==='push'&&living(v))pushUnit(s,v,u,2);void oldRange;}}}
 if(a.kind==='haste')s.queue.sort((a,b)=>effectiveSpeed(s.units.find(u=>u.id===b))-effectiveSpeed(s.units.find(u=>u.id===a)));
 checkObjective(s);return true;
}
export function defend(s,u){if(!spendAP(s,u,1))return false;u.defending=true;u.acted=true;s.undo=null;log(s,`${u.name} braces: +20 cover until next activation.`);return true;}
export function overwatch(s,u){if(!spendAP(s,u,1))return false;u.overwatch=true;u.ap=0;u.acted=true;s.undo=null;log(s,`${u.name} watches the approach. First enemy in range triggers a reaction shot.`);return true;}
export function useItem(s,u,kind='potion',target=u){if(!living(target)||target.team==='enemy'||distance(u,target)>2)return false;if(kind==='potion'){if(s.potions<=0||!spendAP(s,u,1))return false;s.potions--;heal(s,target,18);log(s,`${u.name} drinks a tideglass tonic: +18 health.`,'good');}else return false;u.acted=true;s.undo=null;return true;}
export function revive(s,u,target){if(!target||living(target)||target.team!=='hero'||distance(u,target)>2||s.revives<=0||unitAt(s,target.x,target.y)||!spendAP(s,u,2))return false;s.revives--;target.hp=Math.ceil(target.maxHp*.5);target.status={};log(s,`${u.name} calls ${target.name} back from the ash.`,'good');emit(s,'heal',{x:target.x,y:target.y,amount:target.hp});return true;}
export function attackCrystal(s,u,c){if(c.hp<=0||distance(u,c)>attackRange(s,u)||!spendAP(s,u,1))return false;const n=u.damage+3;c.hp=Math.max(0,c.hp-n);emit(s,'damage',{x:c.x,y:c.y,amount:n});emit(s,'attack',{from:u,to:c,ranged:distance(u,c)>2});u.acted=true;s.undo=null;log(s,`${u.name} shatters bloodglass for ${n}.`,'good');checkObjective(s);return true;}
export function checkObjective(s){if(s.result)return s.result;const heroes=s.units.filter(u=>u.team==='hero'&&living(u)&&u.x>=0),enemies=s.units.filter(u=>u.team==='enemy'&&living(u));let won=false,lost=heroes.length===0;
 if(s.objective==='rout')won=enemies.length===0;
 if(s.objective==='shrine')won=s.hold>=2;
 if(s.objective==='survive')won=s.round>s.limit;
 if(s.objective==='crystals')won=s.crystals.length>0&&s.crystals.every(c=>c.hp<=0);
 if(s.objective==='escort'){const p=s.units.find(u=>u.id==='pilgrim');lost=lost||!p||!living(p);won=!!p&&living(p)&&p.x>=s.width-2;}
 if(s.objective==='boss')won=!enemies.some(u=>u.kind==='boss');
 if(lost||won){s.result=lost?'defeat':'victory';s.phase='result';s.stars=lost?0:Math.max(1,3-(s.units.some(u=>u.team==='hero'&&!living(u))?1:0)-(s.round>9?1:0));log(s,lost?'The covenant falls. But an oath may be spoken again.':'The covenant endures. The valley remembers your names.',lost?'bad':'good');emit(s,s.result);}
 return s.result;
}
export function grantXP(u,amount){u.xp+=amount;let levels=0;while(u.xp>=u.level*50){u.xp-=u.level*50;u.level++;u.maxHp+=3;u.hp=Math.min(u.maxHp,u.hp+3);u.pendingPerks=(u.pendingPerks||0)+1;levels++;}return levels;}
export function choosePerk(u,index){if(!u.pendingPerks||!CLASSES[u.cls])return false;const perk=CLASSES[u.cls].perks[index];if(!perk)return false;u.perks.push(perk[0]);if(index===1)u.damage+=2;else if(['Duelist','Shadow','Bard'].includes(u.cls))u.move++;else if(u.cls==='Ranger')u.range++;else{u.maxHp+=8;u.hp+=8;}u.pendingPerks--;return true;}
export function equip(u,id){const item=ITEMS[id];if(!item)return false;const old=ITEMS[u.equipment[item.slot]];for(const stat of ['damage','range','armor','maxHp','speed']){u[stat]-=old?.[stat]||0;u[stat]+=item[stat]||0;}u.equipment[item.slot]=id;u.hp=Math.min(u.hp,u.maxHp);return true;}
export function createCampaign(seed=7){return {seed,unlocked:0,cleared:{},gold:90,potions:3,revives:1,roster:Object.keys(CLASSES).map((c,i)=>({...createHero(c,i),recruited:i<6})),squad:['hero-0','hero-1','hero-2','hero-3','hero-4','hero-5'],inventory:['charm'],permadeath:false,difficulty:'Standard',battles:0};}
export function completeMission(c,s){if(s.result!=='victory')return false;c.battles++;c.cleared[s.mission]=Math.max(c.cleared[s.mission]||0,s.stars);c.unlocked=Math.min(7,Math.max(c.unlocked,s.mission+1));c.gold+=55+s.stars*15+(s.units.some(u=>u.cls==='Engineer'&&living(u))?15:0);c.potions=s.potions;c.revives=s.revives;const loot=Object.keys(ITEMS)[(s.mission+s.seed)%Object.keys(ITEMS).length];c.inventory.push(loot);
 for(const hero of c.roster){const field=s.units.find(u=>u.id===hero.id);if(field){if(!living(field)&&c.permadeath){hero.dead=true;hero.recruited=false;c.squad=c.squad.filter(id=>id!==hero.id);}else{hero.wounded=!living(field);grantXP(hero,40+s.mission*10);hero.hp=hero.wounded?Math.ceil(hero.maxHp*.6):hero.maxHp;}}}return loot;}
export function saveCampaign(c,battle=null){const safe=battle?{...battle,rngState:battle.random.state(),random:undefined,events:[]}:null;return JSON.stringify({version:1,campaign:c,battle:safe});}
export function loadCampaign(raw){try{const v=JSON.parse(raw);if(v.version!==1||!Array.isArray(v.campaign?.roster))return null;if(v.battle){const s=v.battle;s.random=rng(s.rngState??s.seed);s.events=[];}return v;}catch{return null;}}
