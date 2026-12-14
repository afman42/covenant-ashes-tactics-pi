// All rules, names and encounters are original to Covenant of Ashes.
export const VERSION = '1.0.0';
export const TERRAIN = {
 plain:{name:'Ash meadow',cost:1,cover:0,height:0,color:'#414b42',note:'Open ground. Move 1.'},
 forest:{name:'Blackpine grove',cost:2,cover:20,height:0,color:'#29473d',note:'20 cover. Move 2.'},
 hill:{name:'Cinder ridge',cost:2,cover:5,height:1,color:'#686653',note:'+10 accuracy and +1 ranged reach. Move 2.'},
 water:{name:'Stillwater',cost:99,cover:0,height:-1,color:'#244b56',note:'Impassable to ground units.'},
 ruins:{name:'Old covenant',cost:2,cover:30,height:1,color:'#676b65',note:'30 cover. Elevated. Move 2.'},
 lava:{name:'Ember fissure',cost:1,cover:0,height:0,color:'#693e32',note:'5 damage on entry and at end of activation.'},
 bridge:{name:'Timber crossing',cost:1,cover:0,height:0,color:'#74634c',note:'Safe crossing over the river.'},
 shrine:{name:'Tide shrine',cost:1,cover:10,height:0,color:'#3e6962',note:'Heal 4 at the start of your activation.'}
};
export const ABILITIES = {
 brace:{name:'Oathguard',icon:'◇',ap:1,cd:3,range:0,shape:'radius',radius:1,kind:'shield',power:8,status:'shield',desc:'Cross your spears. Nearby allies gain an 8-point shield for 3 turns.'},
 thrust:{name:'Sundering line',icon:'↟',ap:2,cd:2,range:3,shape:'line',radius:3,kind:'damage',power:13,status:'rooted',desc:'Pierce a line of foes for 13 damage and root them.'},
 lunge:{name:'Needle lunge',icon:'⚔',ap:1,cd:2,range:2,shape:'single',kind:'damage',power:14,status:'marked',desc:'An accurate thrust that exposes the target.'},
 disengage:{name:'Silken step',icon:'↝',ap:1,cd:2,range:0,shape:'single',kind:'disengage',power:0,desc:'Ignore opportunity attacks and gain haste for this activation.'},
 mark:{name:'Quarry mark',icon:'◎',ap:1,cd:2,range:7,shape:'single',kind:'status',power:0,status:'marked',desc:'Mark an enemy for 3 turns. Arrows deal +4 damage to marked foes.'},
 volley:{name:'Briar volley',icon:'⋔',ap:2,cd:3,range:6,shape:'cross',radius:1,kind:'damage',power:11,status:'poison',desc:'Five poison-tipped arrows. A cross of tiles receives poison.'},
 fire:{name:'Cinder bloom',icon:'✹',ap:2,cd:3,range:5,shape:'radius',radius:1,kind:'damage',power:12,status:'burn',desc:'A diamond of flame. Burns foes and ignites oil.'},
 oil:{name:'Black rain',icon:'♨',ap:1,cd:2,range:5,shape:'cross',radius:1,kind:'oil',power:0,desc:'Oil a cross of ground. Fire ignites oil for extra damage.'},
 heal:{name:'Mending tide',icon:'✚',ap:1,cd:2,range:5,shape:'radius',radius:1,kind:'heal',power:13,desc:'Restore 13 health to allies in a small tide.'},
 wave:{name:'Winter undertow',icon:'≈',ap:2,cd:3,range:4,shape:'line',radius:3,kind:'push',power:7,status:'chill',desc:'Push a line of foes 2 tiles and chill them. Collisions deal 6.'},
 blink:{name:'Between shadows',icon:'⌁',ap:1,cd:2,range:4,shape:'single',kind:'teleport',power:0,desc:'Teleport to an empty tile and vanish into stealth.'},
 backstab:{name:'Last whisper',icon:'†',ap:2,cd:2,range:1,shape:'single',kind:'damage',power:22,status:'poison',desc:'A vicious close-range strike. Back attacks are especially deadly.'},
 turret:{name:'Clockwork sentry',icon:'♜',ap:2,cd:4,range:2,shape:'single',kind:'turret',power:0,desc:'Deploy a friendly bow sentry. It activates with your allies.'},
 repair:{name:'Fieldcraft',icon:'⚒',ap:1,cd:2,range:3,shape:'single',kind:'repair',power:15,desc:'Repair an ally for 15, or place a stunning mine on empty ground.'},
 anthem:{name:'Song of return',icon:'♫',ap:1,cd:3,range:0,shape:'radius',radius:2,kind:'haste',power:0,status:'hasted',desc:'Nearby allies gain +4 speed and +2 damage for 3 turns.'},
 discord:{name:'Dissonance',icon:'♬',ap:2,cd:3,range:4,shape:'cross',radius:1,kind:'damage',power:8,status:'stun',desc:'A shattering chord that stuns a cross of enemies.'}
};
export const CLASSES = {
 Warden:{icon:'♜',color:'#b9c9b2',hp:42,damage:10,armor:3,speed:7,move:4,range:2,weapon:'Ashwood spear',passive:'Oathbound: adjacent allies gain 10 cover.',abilities:['brace','thrust'],perks:[['Iron oath','+8 maximum health'],['Long vigil','+2 damage']]},
 Duelist:{icon:'⚔',color:'#ddbe9a',hp:31,damage:12,armor:1,speed:12,move:5,range:1,weapon:'Silver rapier',passive:'Riposte: counter adjacent attacks for 5 damage.',abilities:['lunge','disengage'],perks:[['Featherstep','+1 movement'],['True edge','+2 damage']]},
 Ranger:{icon:'➶',color:'#9cc4a1',hp:29,damage:11,armor:1,speed:11,move:5,range:5,weapon:'Blackpine longbow',passive:'Hunter: +4 damage against marked enemies.',abilities:['mark','volley'],perks:[['Far sight','+1 attack range'],['Broadheads','+2 damage']]},
 Pyromancer:{icon:'✹',color:'#e9a274',hp:26,damage:10,armor:0,speed:8,move:4,range:4,weapon:'Cinder staff',passive:'Kindling: fire on oil deals +6 and ignites the tile.',abilities:['fire','oil'],perks:[['Warm heart','+8 maximum health'],['White flame','+2 damage']]},
 Tidecaller:{icon:'≈',color:'#89c9c6',hp:30,damage:8,armor:1,speed:9,move:4,range:3,weapon:'Tidal crook',passive:'Rime: hitting a chilled enemy shatters for +4 damage.',abilities:['heal','wave'],perks:[['Deep reservoir','+8 maximum health'],['Undertide','+2 damage']]},
 Shadow:{icon:'†',color:'#b8a5ce',hp:25,damage:13,armor:0,speed:14,move:6,range:1,weapon:'Obsidian knives',passive:'Backstab: +6 damage from behind. Stealth grants +15 hit.',abilities:['blink','backstab'],perks:[['Mistwalker','+1 movement'],['Night edge','+2 damage']]},
 Engineer:{icon:'⚒',color:'#d0b57d',hp:33,damage:9,armor:2,speed:6,move:4,range:3,weapon:'Rivet launcher',passive:'Salvager: surviving battles grants 15 extra gold.',abilities:['turret','repair'],perks:[['Riveted coat','+8 maximum health'],['Siege bolts','+2 damage']]},
 Bard:{icon:'♫',color:'#cc9eac',hp:28,damage:8,armor:1,speed:10,move:5,range:3,weapon:'War lute',passive:'Resonance: hasted allies gain +2 damage.',abilities:['anthem','discord'],perks:[['Road song','+1 movement'],['Battle verse','+2 damage']]}
};
export const HERO_NAMES=['Aldren','Isolde','Rowan','Vesper','Maren','Nyx','Orin','Lyra'];
export const ENEMIES={
 thrall:{name:'Ash Thrall',icon:'†',hp:19,damage:7,armor:0,speed:6,move:4,range:1,ai:'rush'},
 archer:{name:'Cult Archer',icon:'➶',hp:18,damage:8,armor:0,speed:9,move:4,range:5,ai:'ranged'},
 brute:{name:'Cinder Brute',icon:'♜',hp:36,damage:12,armor:2,speed:4,move:3,range:1,ai:'rush'},
 hexer:{name:'Hexer',icon:'⌁',hp:21,damage:7,armor:0,speed:8,move:4,range:4,ai:'hex'},
 skitter:{name:'Skitter',icon:'⋔',hp:16,damage:8,armor:0,speed:14,move:6,range:1,ai:'flank'},
 golem:{name:'Basalt Golem',icon:'⬟',hp:46,damage:13,armor:5,speed:3,move:3,range:1,ai:'rush'},
 wraith:{name:'Wraith',icon:'♧',hp:22,damage:9,armor:0,speed:12,move:5,range:2,ai:'flank',fly:true},
 priest:{name:'Pyre Priest',icon:'✚',hp:25,damage:6,armor:1,speed:7,move:4,range:4,ai:'heal'},
 imp:{name:'Siege Imp',icon:'✹',hp:20,damage:9,armor:1,speed:8,move:4,range:5,ai:'aoe'},
 boss:{name:'Ashen Hierarch',icon:'♛',hp:130,damage:15,armor:3,speed:9,move:3,range:4,ai:'boss'}
};
export const MISSIONS=[
 {name:'The Quiet Crossing',sub:'I · A promise in the ash',objective:'rout',theme:'river',enemies:['thrall','thrall','archer','skitter'],story:'The bells at Stillwater have fallen silent. Six strangers cross the old bridge, each carrying a promise they cannot afford to keep.'},
 {name:'Bells Beneath the Pines',sub:'II · The first covenant',objective:'shrine',theme:'forest',enemies:['thrall','archer','hexer','skitter','priest'],story:'A tide shrine still remembers the rain. Hold its sacred stones for two rounds; let the valley hear its bells again.'},
 {name:'The Ember Vigil',sub:'III · Until the dawn',objective:'survive',theme:'ember',limit:5,enemies:['brute','archer','imp','thrall','hexer'],story:'Ash falls like snow. Keep one oathbearer standing until dawn while the Hierarch’s procession passes through the valley.'},
 {name:'Three Broken Vows',sub:'IV · Shatter the silence',objective:'crystals',theme:'ruins',enemies:['golem','hexer','archer','wraith','thrall'],story:'Three bloodglass crystals bind the old city to its tyrant. Break them, even if the streets must burn.'},
 {name:'A Lantern for the Lost',sub:'V · Walk beside me',objective:'escort',theme:'river',enemies:['skitter','wraith','archer','brute','priest'],story:'A pilgrim carries the last living ember east. Clear the road and guide her lantern to the far edge of the valley.'},
 {name:'The Hollow Court',sub:'VI · No crown of cinders',objective:'rout',theme:'ruins',enemies:['golem','priest','imp','hexer','wraith','archer','brute'],story:'The court has traded its faces for masks of basalt. Leave none standing to speak the Hierarch’s name.'},
 {name:'Where Rivers Burn',sub:'VII · The final prayer',objective:'shrine',theme:'ember',enemies:['golem','imp','priest','hexer','wraith','skitter','brute'],story:'At the burning confluence, the covenant must be renewed. Take the shrine. Hold it against all that remains.'},
 {name:'A Crown of Ashes',sub:'VIII · The oath endures',objective:'boss',theme:'ember',enemies:['boss','priest','golem','archer','imp'],story:'He waits beneath an empty sun. The Ashen Hierarch will break the world before surrendering it. Write a different ending.'}
];
export const OBJECTIVES={rout:'Defeat every enemy',shrine:'Hold the tide shrine for 2 rounds',survive:'Survive until round 5',crystals:'Destroy all 3 bloodglass crystals',escort:'Escort the pilgrim to the eastern gate',boss:'Defeat the Ashen Hierarch'};
export const ITEMS={
 blade:{name:'Ember-forged edge',slot:'weapon',damage:3,price:65,desc:'+3 damage'},
 bow:{name:'Moonstring',slot:'weapon',range:1,price:70,desc:'+1 range'},
 coat:{name:'Covenant mail',slot:'armor',armor:2,price:60,desc:'+2 armor'},
 charm:{name:'Tideglass charm',slot:'trinket',maxHp:8,price:50,desc:'+8 maximum health'},
 feather:{name:'Ashwing token',slot:'trinket',speed:2,price:55,desc:'+2 initiative'}
};
export const STATUS={burn:{icon:'♨',name:'Burn',desc:'3 damage at activation start'},poison:{icon:'†',name:'Poison',desc:'2 damage at activation start'},chill:{icon:'❄',name:'Chill',desc:'−3 speed; next hit shatters for +4'},stun:{icon:'✦',name:'Stun',desc:'Lose next activation'},shield:{icon:'◇',name:'Shield',desc:'Absorbs incoming damage'},marked:{icon:'◎',name:'Marked',desc:'+10 hit; Ranger deals +4 damage'},hasted:{icon:'♫',name:'Haste',desc:'+4 speed and +2 damage'},rooted:{icon:'⌘',name:'Rooted',desc:'Cannot move'},stealth:{icon:'⌁',name:'Stealth',desc:'+15 hit on next attack'}};
