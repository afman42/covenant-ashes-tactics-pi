import {createCampaign,newBattle,autoDeploy,beginBattle,applyStatus,equip,log,tileAt,initiative} from './engine.js';
import {updateIntents} from './ai.js';
export function prepareShot(app){
 const shot=app.shot;app.campaign=createCampaign(app.seed);const c=app.campaign;c.gold=185;c.potions=5;c.revives=2;c.unlocked=3;c.cleared={0:3,1:3,2:2};c.inventory=['blade','coat','feather'];
 c.roster.forEach((u,i)=>{u.recruited=true;u.level=i<6?3:2;u.xp=22+i*3;});equip(c.roster[0],'coat');equip(c.roster[2],'bow');equip(c.roster[3],'charm');equip(c.roster[4],'feather');c.roster[1].pendingPerks=1;
 app.mission=3;app.battle=newBattle({seed:app.seed,mission:0,theme:'river',objective:'shrine'});const s=app.battle;autoDeploy(s);beginBattle(s);s.events=[];
 const positions=[[3,4],[4,5],[5,3],[3,6],[2,4],[4,2]];s.units.filter(u=>u.team==='hero').forEach((u,i)=>{[u.x,u.y]=positions[i];u.facing=1;});
 const ep=[[8,4],[8,2],[9,5],[9,2]];s.units.filter(u=>u.team==='enemy').forEach((u,i)=>{[u.x,u.y]=ep[i];u.facing=3;});
 const ranger=s.units.find(u=>u.cls==='Ranger');s.activeId=ranger.id;ranger.ap=2;s.round=3;s.queue=initiative(s).filter(id=>id!==ranger.id);ranger.hp=25;
 const quarry=s.units.find(u=>u.id==='enemy-1');applyStatus(quarry,'marked',3);quarry.hp=13;quarry.facing=2;
 const fire=s.units.find(u=>u.cls==='Pyromancer');applyStatus(fire,'shield',3,8);tileAt(s,7,5).oil=true;tileAt(s,8,6).type='lava';tileAt(s,5,3).type='hill';tileAt(s,6,3).type='bridge';
 log(s,'Maren’s tide restores Aldren. The crossing holds.','good');log(s,'Rowan marks the Cult Archer. A clear shot opens from the ridge.','good');log(s,'The shrine answers. Hold the circle for two rounds.');updateIntents(s);app.screen=shot==='play'?'play':shot==='campaign'?'campaign':shot==='roster'?'roster':'title';s.events=[];
}
