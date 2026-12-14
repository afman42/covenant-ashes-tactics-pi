import {TERRAIN,CLASSES,ENEMIES} from './data.js';
import {rng} from './rng.js';
import {tileAt,living,active,reachable,key,attackRange,distance,abilityTargets} from './engine.js';
export class Painter{
 constructor(canvas,app){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.app=app;this.time=0;this.effects=[];this.moves=new Map();this.hover=null;this.cursor={x:2,y:4};this.last=0;this.fixed=!!app.shot;this.layout();new ResizeObserver(()=>{this.layout();this.draw();}).observe(canvas);}
 layout(){const r=this.canvas.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.w=r.width;this.h=r.height;this.dpr=d;this.scale=Math.min(this.w/1040,this.h/670);this.ox=this.w/2;this.oy=(this.h-620*this.scale)/2+100*this.scale;}
 project(x,y,elevation=0){return{x:this.ox+(x-y)*43*this.scale-64*this.scale,y:this.oy+(x+y)*24*this.scale-elevation*7*this.scale};}
 point(e){const r=this.canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;let closest=null,best=Infinity;const s=this.app.battle;for(const t of s?.tiles||[]){const p=this.project(t.x,t.y,TERRAIN[t.type].height),v=Math.abs((px-p.x)/(43*this.scale))+Math.abs((py-p.y)/(24*this.scale));if(v<1.05&&v<best){best=v;closest=t;}}return closest;}
 poly(points,fill,stroke=null,width=1){const c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
 line(points,color,width=1){const c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
 ellipse(x,y,rx,ry,fill,stroke=null){const c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
 text(text,x,y,size=12,color='#e5dcc6',align='center',font='Georgia'){const c=this.ctx;c.font=`${size}px ${font}`;c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y);}
 background(){const c=this.ctx,w=this.w,h=this.h,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#18252b');g.addColorStop(.55,'#263338');g.addColorStop(1,'#101e25');c.fillStyle=g;c.fillRect(0,0,w,h);
 const r=rng(91);for(let layer=0;layer<3;layer++){let points=[[0,h]];for(let x=-50;x<=w+70;x+=65)points.push([x,h*(.20+layer*.09)-r()*h*.16]);points.push([w,h]);this.poly(points,['#28373b','#223237','#1e2e33'][layer]);}
 c.globalAlpha=.22;for(let i=0;i<14;i++){const x=(i*137+49)%w,y=h*.08+(i%4)*22;this.line([[x,y+70],[x,y],[x+15,y-7],[x+15,y+72]],'#7c867d',3);this.line([[x-6,y+5],[x+22,y+5]],'#7c867d',4);}c.globalAlpha=1;
 // A pale broken sun and drifting cinders frame the board without obscuring it.
 this.ellipse(w*.82,h*.13,28,28,'#6b655030');this.ellipse(w*.82,h*.13,20,20,'#bba46d19');
 for(let i=0;i<45;i++){const x=(i*173.1+(this.fixed?0:this.time*6*(1+i%3)))%w,y=(i*97.3-(this.fixed?0:this.time*8)+h*99)%h;c.globalAlpha=.12+(i%4)*.07;c.fillStyle=i%5===0?'#edb073':'#abb6a9';c.fillRect(x,y,i%3?1:2,i%3?2:3);}c.globalAlpha=1;
 }
 tile(t,s,moves,attackTiles,aoe){const c=this.ctx,sz=this.scale,p=this.project(t.x,t.y,TERRAIN[t.type].height),x=p.x,y=p.y,W=42*sz,H=23*sz,v=t.variant;const col=TERRAIN[t.type].color;
 this.poly([[x-W,y],[x,y+H],[x+W,y],[x+W,y+8*sz],[x,y+H+8*sz],[x-W,y+8*sz]],'#26342f','#1c2929');
 this.poly([[x-W,y],[x,y-H],[x+W,y],[x,y+H]],col,'#87958236',.8);
 c.save();c.translate(x,y);c.scale(sz,sz);
 // Each terrain glyph is hand-constructed, with its own silhouette.
 if(t.type==='plain'||t.type==='forest'){for(let i=0;i<5;i++){let a=(v*(i+3)%53)-26,b=(v*(i+7)%19)-8;this.line([[a,b],[a-2,b-4],[a+1,b-1],[a+3,b-5]],i%2?'#86906a55':'#b7ab7350',1);}}
 if(t.type==='forest'){for(const [a,b,h] of [[-12,-1,27],[10,-5,32],[1,7,24]]){this.ellipse(a+4,b+4,13,5,'#172b2b77');this.line([[a,b+5],[a,b-h]],'#6f6951',3);for(let j=0;j<3;j++)this.poly([[a,b-h+j*7],[a-10-j*2,b-h+17+j*7],[a+10+j*2,b-h+17+j*7]],['#23463d','#31564a','#395c4b'][j],'#78927c33');}}
 if(t.type==='hill'){this.poly([[-27,7],[-5,-19],[9,-10],[22,9]],'#7d7b64','#a7a18360');this.poly([[-5,-19],[-1,-1],[22,9],[9,-10]],'#5a6155');this.line([[-22,10],[-2,4],[15,12]],'#9b9674',1);}
 if(t.type==='water'){for(let i=0;i<4;i++)this.line([[-23+i*5,-6+i*5],[-11+i*5,-8+i*5],[4+i*5,-6+i*5]],'#89b6ad55',1);}
 if(t.type==='bridge'){for(let i=-3;i<=3;i++){const a=i*8;this.poly([[a-17,-11-a*.20],[a-11,-14-a*.20],[a+19,6-a*.20],[a+13,9-a*.20]],i%2?'#877354':'#9b8560','#342f27',1);}this.line([[-30,-2],[21,-15]],'#c2a477',2);this.line([[-21,16],[30,3]],'#c2a477',2);for(const a of [-25,25])this.line([[a,2-a*.3],[a,-11-a*.3]],'#b89d6d',3);}
 if(t.type==='ruins'){this.poly([[-23,8],[-23,-13],[-11,-18],[-11,2]],'#969a85','#bec0a240');this.poly([[-11,-18],[5,-9],[5,10],[-11,2]],'#6e786c');this.poly([[-23,-13],[-11,-18],[5,-9],[-7,-4]],'#acac94');this.line([[-18,-8],[-14,-4],[-20,0]],'#4a5951',1);this.poly([[12,9],[12,-2],[23,-7],[23,3]],'#9b9c85');this.poly([[-11,15],[1,9],[14,15],[2,21]],'#858c79');}
 if(t.type==='lava'){this.line([[-30,3],[-15,-4],[-3,2],[7,-5],[26,2]],'#ea813e',3);this.line([[-3,2],[-2,12],[7,16]],'#f1b763',2);this.line([[7,-5],[6,-14]],'#d47237',2);for(let i=0;i<3;i++)this.ellipse(-14+i*12,-8-i*3,1.5,2,'#e9a85b');}
 if(t.type==='shrine'){this.ellipse(0,2,25,12,'#80cfbf18','#9acdb780');this.ellipse(0,1,19,9,'#738c7a','#c2ccb0');this.poly([[-10,0],[-10,-15],[0,-20],[10,-15],[10,0],[0,5]],'#8aa99b','#c1d8bf');this.poly([[-10,-15],[0,-20],[10,-15],[0,-10]],'#c5d5b5');this.ellipse(0,-19,6,3,'#bdedce');this.line([[0,-17],[0,-35]],'#82d9be90',2);this.text('✧',0,-30,22,'#b9efce');}
 if(t.oil)this.ellipse(0,4,24,8,'#17232dc0','#6d729164');if(t.mine){this.ellipse(0,0,7,4,'#d1b066','#eff2cb');this.text('×',0,1,10,'#392f23');}
 if(TERRAIN[t.type].height>0)this.text('↑1',26,4,8,'#ded8ba');
 c.restore();
 const k=key(t.x,t.y);if(s.phase==='deploy'&&t.x<=2&&t.y>0&&t.y<s.height-1)this.diamond(x,y,W-2,H-2,'#69bda51e','#82b79a66');
 if(moves?.has(k))this.diamond(x,y,W-3,H-3,'#60bbbe1e','#79bdc24a');
 if(attackTiles?.has(k))this.diamond(x,y,W-5,H-5,'#e9975512','#d4965840');
 if(aoe?.has(k))this.diamond(x,y,W-2,H-2,'#e4aa5950','#f6c37d');
 if(s.telegraphs?.some(v=>distance(v,t)<=v.radius)){this.diamond(x,y,W-3,H-3,'#dc624747','#eb956b');this.text('!',x,y+4,14*sz,'#ffc19a');}
 if((this.hover?.x===t.x&&this.hover?.y===t.y)||(this.app.screen==='play'&&this.cursor.x===t.x&&this.cursor.y===t.y))this.diamond(x,y,W-1,H-1,'#f6e4b417','#f5ddb2');
 }
 diamond(x,y,w,h,fill,stroke){this.poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],fill,stroke);}
 figure(u,p=null,scale=1){const c=this.ctx,sz=this.scale*scale,cls=CLASSES[u.cls],enemy=u.team==='enemy',color=enemy?'#d18a6d':cls?.color||'#d6d3b3';p=p||this.project(u.x,u.y,TERRAIN[tileAt(this.app.battle,u.x,u.y).type].height);let x=p.x,y=p.y;const move=this.moves.get(u.id);if(move&&!this.fixed){const age=this.time-move.start,t=Math.min(1,age/.36)*(move.path.length-1),i=Math.min(move.path.length-2,Math.floor(t)),f=t-i;const a=this.project(move.path[i].x,move.path[i].y),b=this.project(move.path[i+1].x,move.path[i+1].y);x=a.x+(b.x-a.x)*f;y=a.y+(b.y-a.y)*f;if(t>=move.path.length-1)this.moves.delete(u.id);}
 c.save();c.translate(x,y);c.scale(sz,sz);this.ellipse(2,5,19,8,'#09161bb0');if(u.id===this.app.battle?.activeId){this.ellipse(0,3,23,12,'#cfc49112',enemy?'#d59872':'#b5e0c7');this.ellipse(0,3,27,14,'#00000000',enemy?'#d5987240':'#b5e0c740');}
 if(u.status?.shield){this.ellipse(0,-15,23,29,'#a6d8d815','#a6d8d890');}
 if(u.status?.stealth)c.globalAlpha=.6;
 // Cloak, boots, articulated arms, hair and steel make each token a tiny painted figure.
 this.poly([[-8,-22],[-16,0],[-7,4],[0,1],[9,5],[16,0],[8,-22]],enemy?'#693f39':u.cls==='Pyromancer'?'#90513b':u.cls==='Shadow'?'#51485e':u.cls==='Bard'?'#754f63':'#405f55','#13292a',1.5);
 this.line([[-5,-1],[-6,6]],'#b6b4a0',4);this.line([[5,-1],[7,6]],'#8d988c',4);
 this.poly([[-8,-23],[7,-23],[10,-8],[0,-3],[-10,-9]],color,'#203335',1.5);this.line([[-6,-19],[4,-16],[-4,-9]],'#ffffff30',1);
 this.line([[-8,-20],[-14,-11]],color,5);this.line([[8,-19],[13,-10]],color,5);
 this.ellipse(0,-29,7,8,enemy?'#b6a28c':'#ddc6a2','#203335');this.poly([[-7,-30],[-6,-37],[2,-39],[8,-32],[4,-31],[0,-34],[-4,-30]],enemy?'#565653':u.cls==='Ranger'?'#456453':u.cls==='Pyromancer'?'#9f6244':'#7a7770');
 this.line([[-3,-29],[-1,-29]],'#263630',1);this.line([[3,-29],[4,-29]],'#263630',1);
 const type=u.cls;
 if(type==='Warden'||u.kind==='golem'||u.kind==='brute'){this.poly([[-19,-20],[-10,-23],[-5,-17],[-9,-3],[-17,-7]],'#809895','#d9d6b1',1.5);this.line([[-12,-20],[-13,-7]],'#e4d5a8',1);this.line([[16,3],[19,-42]],'#b4aa80',2);this.poly([[16,-38],[20,-49],[23,-37]],'#e6dcc0','#344545');}
 else if(type==='Ranger'||u.kind==='archer'){c.beginPath();c.arc(13,-16,17,-1.3,1.3);c.strokeStyle='#d6b783';c.lineWidth=2;c.stroke();this.line([[17,-32],[17,0]],'#d2d6b7',1);this.line([[7,-18],[25,-18]],'#e2dac0',1);}
 else if(type==='Pyromancer'||type==='Tidecaller'||u.kind==='hexer'||u.kind==='priest'||u.kind==='boss'){this.line([[15,2],[15,-38]],'#ad9570',3);this.ellipse(15,-41,5,6,type==='Tidecaller'?'#9fe3d2':'#eea16a','#e8d4a4');this.text(type==='Tidecaller'?'≈':'✦',15,-38,11,'#fff0b9');if(u.kind==='boss'){this.poly([[-10,-34],[-11,-47],[-4,-42],[0,-51],[5,-42],[11,-46],[9,-34]],'#c4a274','#f2d193');}}
 else if(type==='Bard'){this.ellipse(10,-12,8,11,'#b99869','#e7cc91');this.line([[9,-14],[15,-32]],'#d5b273',3);this.line([[9,-18],[12,-4]],'#483d37',1);}
 else if(type==='Engineer'||type==='Sentry'||u.kind==='imp'){this.poly([[6,-20],[23,-23],[24,-16],[7,-14]],'#7e8c86','#d6c597');this.ellipse(17,-18,3,3,'#dfaa65');this.line([[-8,-22],[-12,-36]],'#b3a27e',4);}
 else{this.line([[12,-7],[21,-34]],'#e7dfcb',2);this.line([[10,-12],[18,-10]],'#d8b17c',2);if(type==='Shadow')this.line([[-13,-7],[-23,-25]],'#d9cfbe',2);}
 // Facing chevron and health pedestal.
 const directions=[[0,-1],[1,0],[0,1],[-1,0]],d=directions[u.facing||0];this.poly([[d[0]*23+d[1]*3,7+d[1]*10-d[0]*3],[d[0]*29,7+d[1]*15],[d[0]*23-d[1]*3,7+d[1]*10+d[0]*3]],color);
 c.globalAlpha=1;c.fillStyle='#122127';c.fillRect(-18,11,36,4);c.fillStyle=enemy?'#c98565':'#8dc3a5';c.fillRect(-18,11,36*Math.max(0,u.hp/u.maxHp),4);c.strokeStyle='#c7b58b55';c.strokeRect(-18,11,36,4);
 if(u.status?.marked)this.text('◎',-23,-28,15,'#ecc182');if(u.status?.burn)this.text('♨',-23,-14,13,'#ee985e');if(u.status?.poison)this.text('†',23,-6,12,'#accb87');if(u.status?.chill)this.text('❄',-23,-14,13,'#abe0da');if(u.overwatch)this.text('◉',23,-25,13,'#c6d7b9');
 if(enemy){this.ellipse(0,-53,10,9,'#1c2a2b','#a97858');this.text(u.intent||'◎',0,-49,12,'#e8ad7b');}else{this.ellipse(-16,-38,8,8,'#223b38','#8caa91');this.text(cls?.icon||'✧',-16,-35,10,'#e2dcc2');}
 c.restore();
 }
 consume(events){for(const e of events){if(e.type==='move')this.moves.set(e.id,{...e,start:this.time});else this.effects.push({...e,start:this.time});if(e.type==='victory')for(let i=0;i<55;i++)this.effects.push({type:'ember',start:this.time+i*.012,index:i});}events.length=0;}
 draw(){const app=this.app,s=app.battle;if(!s)return;const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);this.background();let moveTiles=null,attackTiles=new Set(),aoe=null;const u=active(s);
 if(app.screen==='play'&&u?.team==='hero'&&s.phase==='battle'){moveTiles=u.ap>0?reachable(s,u):null;for(const t of s.tiles)if(distance(u,t)<=attackRange(s,u))attackTiles.add(key(t.x,t.y));if(app.action&&app.action!=='attack'&&this.hover){aoe=new Set(abilityTargets(s,u,app.action,this.hover).map(t=>key(t.x,t.y)));}}
 const tiles=[...s.tiles].sort((a,b)=>a.x+a.y-b.x-b.y||a.x-b.x);for(const t of tiles)this.tile(t,s,moveTiles,attackTiles,aoe);
 if(app.screen==='play'&&this.hover&&moveTiles?.has(key(this.hover.x,this.hover.y))){const p=moveTiles.get(key(this.hover.x,this.hover.y)).path;if(p.length){c.save();c.setLineDash([4,5]);this.line([{x:u.x,y:u.y},...p].map(p=>{const v=this.project(p.x,p.y);return[v.x,v.y];}),'#e4d7a5',2);c.restore();}}
 for(const crystal of s.crystals||[]){if(crystal.hp<=0)continue;const p=this.project(crystal.x,crystal.y);const z=this.scale;this.ellipse(p.x,p.y+3*z,19*z,7*z,'#122128b0');this.poly([[p.x,p.y-44*z],[p.x-12*z,p.y-17*z],[p.x-7*z,p.y],[p.x+7*z,p.y-3*z],[p.x+11*z,p.y-25*z]],'#ac5d68','#e2a6a1');this.line([[p.x,p.y-41*z],[p.x+2*z,p.y-8*z]],'#e9bbb0',2);this.text(`${crystal.hp}`,p.x,p.y+15*z,10*z,'#e3b3a1');}
 for(const v of s.units.filter(v=>living(v)&&v.x>=0).sort((a,b)=>a.x+a.y-b.x-b.y))this.figure(v);
 for(const e of this.effects){const age=this.time-e.start,life=e.type==='death'?1.2:e.type==='turn'?1.7:.85;if(age<0)continue;const p=e.x!==undefined?this.project(e.x,e.y):null;
 c.save();c.globalAlpha=Math.max(0,1-age/life);
 if(['damage','heal','miss'].includes(e.type)&&p){this.text(e.type==='heal'?`+${e.amount}`:`${e.amount}`,p.x,p.y-40-age*35,22*this.scale,e.type==='heal'?'#b8edbe':e.reason==='critical'?'#ffc283':'#ffe2bc');}
 if(e.type==='attack'){const a=this.project(e.from.x,e.from.y),b=this.project(e.to.x,e.to.y),t=Math.min(1,age/.32);if(e.ranged){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t-65*Math.sin(t*Math.PI);this.line([[x-10,y+3],[x,y]],e.flavor==='fire'?'#ffb367':'#e5dfbf',3);this.ellipse(x,y,3,2,'#ffe4ba');}else this.line([[b.x-15+age*50,b.y-34],[b.x+13+age*20,b.y-12]],'#ffe5bb',3);}
 if(e.type==='aoe')for(const t of e.tiles){const v=this.project(t.x,t.y);this.diamond(v.x,v.y,39*this.scale,21*this.scale,e.flavor==='heal'?'#b8efd640':'#efa46450','#eac696');}
 if(e.type==='death'&&p)for(let i=0;i<18;i++){const v=(i*37)%31;this.ellipse(p.x+Math.sin(i)*age*45,p.y-20-age*(12+v),2,2,'#b7ad95');}
 if(e.type==='turn'&&app.screen==='play'&&age<1.4){const y=this.h*.17;c.fillStyle='#16262cdd';c.fillRect(this.w*.3,y-21,this.w*.4,40);this.text(`${e.name} · ${e.team==='enemy'?'ASHBOUND':'YOUR TURN'}`,this.w*.5,y+5,15,'#dfcfaa');}
 if(e.type==='ember'){const x=(e.index*97)%this.w,y=this.h-age*190-(e.index*53)%300;this.ellipse(x+Math.sin(age*2+e.index)*40,y,3,5,'#f3b76a');}
 c.restore();}
 this.effects=this.effects.filter(e=>this.time-e.start<(e.type==='turn'?1.7:e.type==='death'?1.2:e.type==='ember'?4:.85));
 if(app.screen==='play'){this.text('N',57,this.h-75,13,'#b2b89f');this.line([[57,this.h-66],[57,this.h-40]],'#9eaa94',1);this.line([[45,this.h-53],[69,this.h-53]],'#9eaa94',1);this.text('STILLWATER MARCHES',this.w/2,this.h-20,10,'#8d9e95');}
 }
 frame(ms){const dt=Math.min(.05,(ms-(this.last||ms))/1000);this.last=ms;if(!this.fixed)this.time+=dt;this.draw();requestAnimationFrame(t=>this.frame(t));}
}
