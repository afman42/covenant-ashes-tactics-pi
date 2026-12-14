import {active,living,distance,reachable,attackRange,forecast,attack,moveUnit,defend,overwatch,nextActivation,heal,damage,applyStatus,aoeTiles,log,unitAt,tileAt,emit,checkObjective} from './engine.js';
export function targetScore(s,u,t){const f=forecast(s,u,t);return(f.damage>=t.hp?80:0)+(1-t.hp/t.maxHp)*25+f.hit*.2+f.damage*.5+(f.flank==='back'?12:0)-(t.id==='pilgrim'?-16:0)-distance(u,t)*2+(s.objective==='shrine'&&tileAt(s,t.x,t.y).type==='shrine'?20:0);}
export function planAI(s,u){
 if(!u||!living(u))return{type:'end'};
 if(u.team==='ally'){const reach=reachable(s,u);const spots=[...reach.values()].sort((a,b)=>b.x-a.x||Math.abs(a.y-4)-Math.abs(b.y-4));return spots[0]?.cost?{type:'move',...spots[0]}:{type:'end'};}
 const targets=s.units.filter(t=>living(t)&&t.team!=='enemy'&&!t.status.stealth);
 if(!targets.length)return{type:'defend'};
 if(u.ai==='heal'){const friend=s.units.filter(t=>living(t)&&t.team==='enemy'&&distance(u,t)<=4&&t.hp<t.maxHp-7).sort((a,b)=>(b.maxHp-b.hp)-(a.maxHp-a.hp))[0];if(friend)return{type:'heal',target:friend};}
 if(u.ai==='boss'){const tele=s.telegraphs.find(t=>t.boss===u.id);if(tele)return{type:'eruption',tele};}
 const ranged=targets.filter(t=>distance(u,t)<=attackRange(s,u)).sort((a,b)=>targetScore(s,u,b)-targetScore(s,u,a));
 if(ranged.length){if(u.ai==='aoe')return{type:'aoe',target:ranged[0]};return{type:'attack',target:ranged[0]};}
 let best=null,score=-Infinity;const shrine=s.tiles.find(t=>t.type==='shrine');
 for(const p of reachable(s,u).values()){if(!p.cost)continue;const proxy={...u,x:p.x,y:p.y};const target=targets.reduce((best,t)=>!best||distance(proxy,t)<distance(proxy,best)?t:best,null);let v=-distance(proxy,target)*5+(distance(proxy,target)<=attackRange(s,u)?35:0)-p.cost*.2;
 v+=forecast(s,proxy,target).hit*.1;if(u.ai==='flank')v+=forecast(s,proxy,target).flank==='back'?14:0;if(tileAt(s,p.x,p.y).type==='lava')v-=28;if(s.objective==='shrine')v-=distance(proxy,shrine)*1.2;
 if(v>score){score=v;best=p;}}
 return best?{type:'move',...best}:{type:'defend'};
}
export function updateIntents(s){for(const u of s.units.filter(u=>living(u)&&u.team==='enemy')){const p=planAI(s,u);u.intent=p.type==='heal'?'✚':p.type==='eruption'||u.kind==='boss'?'✹':u.ai==='hex'?'⌁':u.ai==='flank'?'↝':u.ai==='aoe'?'✹':'◎';u.intentTarget=p.target?.name|| (p.type==='move'?'Advance on the covenant':p.type==='eruption'?'Burn the marked tiles':'Hold the line');}}
export function aiStep(s){const u=active(s);if(!u||s.result)return false;if(u.team==='hero')return false;if(u.ap<=0){nextActivation(s);updateIntents(s);return true;}const p=planAI(s,u);
 if(p.type==='attack')attack(s,u,p.target);
 else if(p.type==='move'){if(!moveUnit(s,u,p.x,p.y))u.ap=0;}
 else if(p.type==='heal'){u.ap--;heal(s,p.target,12);applyStatus(p.target,'shield',2,4);log(s,`${u.name} mends ${p.target.name} and binds a pyre shield.`,'bad');emit(s,'aoe',{tiles:[p.target],flavor:'heal'});}
 else if(p.type==='eruption'){u.ap--;s.telegraphs=s.telegraphs.filter(t=>t!==p.tele);const tiles=aoeTiles(s,u,p.tele,'radius',p.tele.radius);emit(s,'aoe',{tiles,flavor:'damage'});for(const t of s.units.filter(t=>living(t)&&t.team!=='enemy'&&tiles.some(p=>p.x===t.x&&p.y===t.y))){damage(s,t,16+u.phase*2,u,'eruption');applyStatus(t,'burn',3);}log(s,'The Hierarch’s sigil erupts. The valley screams.','bad');}
 else if(p.type==='aoe'){u.ap--;const tiles=aoeTiles(s,u,p.target,'cross',1);emit(s,'aoe',{tiles,flavor:'damage'});for(const t of s.units.filter(t=>living(t)&&t.team!=='enemy'&&tiles.some(p=>p.x===t.x&&p.y===t.y))){damage(s,t,Math.max(1,u.damage-t.armor),u,'siege');applyStatus(t,'burn',2);}log(s,`${u.name} lobs an ember mortar.`,'bad');}
 else if(p.type==='defend'){defend(s,u);u.ap=0;}
 else u.ap=0;
 checkObjective(s);updateIntents(s);return true;
}
