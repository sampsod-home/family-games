/* Blockhaven Heroes worlds. Each line is one world: colors, scenery, weather, special rule, monsters and boss.
   shade(): makes three close colors from one, so blocks do not look flat. */
const shade=(c,l=.08)=>[0,-l,l].map(d=>{let o=0;for(const s of [16,8,0]){const v=(c>>s)&255;o|=Math.max(0,Math.min(255,Math.round(v*(1+d))))<<s}return o});
const WD=(name,bg,floor,wall,top,pool,deco,prop,wx,gim,mobs,body,boss,moves)=>({name,bg,floor:shade(floor),wall:shade(wall),top,pool,deco,prop,wx,gim,mobs:mobs.split(' '),boss:{body,name:boss,moves:moves.split(' ')}});
const WORLDS=[
 WD('Mossy Ruins',0x1f5c58,0x8fa88a,0x5f8f86,0x6fb552,0x3fb8c9,0xff7f6b,'oak','leaf','','puff puff spit skit','turtle','Old Mossback','slam charge call'),
 WD('Sunny Farm',0x3f8f9a,0xc9a86a,0xa8683f,0xf2c84b,0x4fb6e0,0xe5533d,'hay','leaf','','puff slime skit slime','slime','Jumbo Jelly','hop call hop slam'),
 WD('Pumpkin Patch',0x7a3f22,0xb98a55,0x7d5a3c,0xe08a2c,0x6b8f3a,0xff8a1f,'pumpkin','leaf','','slime bat twig puff','owl','Hoot the Grump','fan gust call'),
 WD('Whispering Woods',0x1d4a3a,0x7f8f62,0x5a4a38,0x3f8f4a,0x2f8f9a,0xb7e36b,'pine','spark','','twig skit twig spit','spider','Queen Threadleg','spiral charge call'),
 WD('Mushroom Hollow',0x3a2a5c,0x9a8fae,0x6b5a8a,0xc95a8f,0x58d0c0,0x6fe3d2,'shroom','spark','','puff puff spit bomb','slime','King Splat','hop ring call hop'),
 WD('Desert Temple',0xb5763a,0xe0c080,0xc99a58,0xe8d29a,0x36b3b0,0x2f9f8f,'cactus','dust','','skit guard twig bomb','beetle','Sandhorn','charge line ring'),
 WD('Palm Beach',0x2a9db5,0xecd9a4,0x5fa8a0,0x7fd06a,0x2fc4e6,0xff8f70,'palm','','','slime skit spit bat','turtle','Captain Shellback','slam rain charge'),
 WD('Crystal Caves',0x2b3a78,0x8088bd,0x4e5aa3,0x86d8f0,0x37e0d0,0xff8ad8,'crystal','spark','','skit spit bomb stone','beetle','Glimmerhorn','ring rain charge spiral'),
 WD('Frozen Peaks',0x6fa3c7,0xd5e6ef,0x7fa8c4,0xffffff,0x5fc8f0,0x3f7fc0,'snowpine','snow','slip','bat twig stone slime','yeti','Brrgor','slam rain call'),
 WD('Ice Palace',0x274f86,0xb4d8ee,0x6fa0d6,0xdff6ff,0x7fe8ff,0xc9a5ff,'ice','snow','slip','guard mage bat guard','dragon','Frostwing','fan gust rain'),
 WD('Jungle Temple',0x1c5238,0x8a9a5c,0x6d7a52,0x45a83f,0x2fb58a,0xff5fa0,'palm','rain','','skit puff twig stone','spider','Vinefang','charge spiral line call'),
 WD('Swampy Bog',0x3a4a2c,0x7d7a52,0x5a5a3c,0x7f9a3a,0x9ac23f,0xc77fe0,'deadtree','','','slime slime spit puff','slime','Muck Mama','hop rain call ring'),
 WD('Old Mine',0x2c2622,0x8c7a68,0x65564a,0x9a7a50,0x3f6f8f,0xffc23d,'crate','dust','dark','stone bomb bat guard','yeti','Rockjaw','slam line rain'),
 WD('Coral Deep',0x115a86,0xd9c79a,0x2f7f9f,0xff8f8a,0x1fd0d8,0xffb03d,'coral','bubble','','spit slime bat bomb','turtle','Reef Titan','ring slam charge spiral'),
 WD('Candy Land',0xd9699a,0xffe0d0,0xe89ac0,0xfff2f7,0x8a5a3c,0x5fd0e8,'candy','spark','','slime puff bomb slime','slime','Sir Gumdrop','hop fan hop ring'),
 WD('Cloud Kingdom',0x5fa8e8,0xd3e3f3,0xa9cdf2,0xffffff,0x7fc8ff,0xffd34d,'cloud','','','bat bat guard mage','owl','Stormfeather','gust fan spiral rain'),
 WD('Clockwork Tower',0x4a3524,0xb09068,0x8a6238,0xd9a441,0x5a9a8f,0xe6c15a,'gear','','','guard bomb stone twig','king','The Gear Baron','line ring slam call'),
 WD('Great Library',0x3b1f2e,0xa8754f,0x6f3f34,0xc99a5a,0x35506f,0x58b0a0,'books','spark','','mage bat guard mage','owl','Professor Inkbeak','spiral fan call gust'),
 WD('Haunted Manor',0x241c3f,0x77708f,0x4b4266,0x8a7ab5,0x5fd08a,0x9df06f,'lantern','spark','dark','bat mage skit stone','spider','Lady Cobweb','spiral line call charge'),
 WD('Cherry Garden',0x9c4f74,0xd8c3a8,0x8a5a5f,0xf7a8c4,0x5fbcd0,0xffc6dc,'blossom','petal','','twig guard twig bat','dragon','Petalwing','fan charge ring gust'),
 WD('Toy Town',0x2766b0,0xf0d9b0,0xe04f45,0xffd23f,0x3fa8e8,0x49b85a,'toy','','','guard bomb slime bomb','king','The Toy King','hop fan call line'),
 WD('Storm Fortress',0x2f3b4d,0x8593a3,0x566577,0x9fb3c4,0x4f8fd0,0xffe14f,'pillar','rain','strike','stone guard mage bat','yeti','Thunderfist','slam line rain charge'),
 WD('Lava Forge',0x5c2230,0xa38078,0x7d4348,0xd9764a,0xff7a1f,0xffd05a,'ember','ash','strike','stone bomb mage skit','king','The Cinder King','fan rain slam ring charge'),
 WD('Star Station',0x15163f,0x9aa3c9,0x545a96,0x7f8ae0,0x9a5fff,0x6ff2ff,'star','spark','dark','mage guard bat stone','dragon','Voidwing','spiral rain gust ring'),
 WD('Dragon Throne',0x4a1420,0xb58a5a,0x6b2f3a,0xf0b93f,0xff5a1f,0xff9a2e,'gold','ash','strike','guard mage stone bat','dragon','Emberlord','fan charge spiral slam rain gust')];
/* Scenery made of blocks: [x,y,z,width,height,depth,color]. */
const PROPS={
 oak:d=>[[0,.5,0,.4,1,.4,0x7a5236],[0,1.4,0,1.3,.8,1.3,d.top],[0,2,0,.8,.5,.8,d.top]],
 pine:d=>[[0,.4,0,.34,.8,.34,0x5f4030],[0,1,0,1.3,.45,1.3,d.top],[0,1.5,0,.95,.5,.95,d.top],[0,2.05,0,.55,.6,.55,d.top]],
 snowpine:d=>[[0,.4,0,.34,.8,.34,0x5f4030],[0,1,0,1.3,.4,1.3,0x3f8f7a],[0,1.24,0,1.1,.1,1.1,0xffffff],[0,1.6,0,.85,.5,.85,0x3f8f7a],[0,2,0,.6,.3,.6,0xffffff]],
 hay:()=>[[0,.4,0,1.05,.8,.9,0xe6b93f],[0,.4,0,1.08,.12,.93,0xb5803a],[.05,1.05,0,.7,.5,.7,0xf0cc5a]],
 pumpkin:()=>[[0,.42,0,.95,.8,.95,0xf08a24],[0,.9,0,.18,.26,.18,0x5f8f3a],[.22,.5,.48,.18,.2,.04,0xffe36b],[-.22,.5,.48,.18,.2,.04,0xffe36b],[0,.24,.48,.5,.12,.04,0xffe36b],[.48,.5,.22,.04,.2,.18,0xffe36b]],
 shroom:d=>[[0,.6,0,.4,1.2,.4,0xf6e8cc],[0,1.35,0,1.35,.4,1.35,d.top],[0,1.65,0,.9,.25,.9,d.top],[.3,1.8,.2,.25,.06,.25,0xffffff],[-.4,1.57,-.4,.3,.06,.3,0xffffff]],
 cactus:()=>[[0,.8,0,.5,1.6,.5,0x4f9a4a],[.45,.9,0,.4,.26,.3,0x4f9a4a],[.55,1.2,0,.26,.5,.3,0x4f9a4a],[-.42,.7,0,.36,.26,.3,0x4f9a4a],[-.5,1,0,.26,.5,.3,0x4f9a4a],[0,1.66,0,.3,.14,.3,0xff7fa8]],
 palm:d=>[[0,.6,0,.3,1.2,.3,0xa87a4a],[.08,1.6,0,.28,.9,.28,0xa87a4a],[.6,2.05,0,1.1,.14,.4,d.top],[-.5,2.05,0,1.1,.14,.4,d.top],[.08,2.05,.6,.4,.14,1.1,d.top],[.08,2.05,-.6,.4,.14,1.1,d.top],[.2,1.85,.2,.22,.22,.22,0x7a5236]],
 crystal:d=>[[0,.7,0,.42,1.5,.42,d.deco],[.35,.45,.2,.3,.95,.3,d.top],[-.32,.35,-.15,.3,.8,.3,d.deco]],
 ice:d=>[[0,.8,0,.55,1.7,.55,0xbfeaff],[.35,.5,.25,.35,1,.35,0xffffff],[-.35,.4,-.2,.35,.85,.35,0x9fd6ff]],
 deadtree:()=>[[0,.7,0,.36,1.4,.36,0x6a5340],[.35,1.3,0,.7,.2,.2,0x6a5340],[-.3,1.6,.1,.2,.6,.2,0x6a5340],[.65,1.6,0,.18,.5,.18,0x6a5340]],
 crate:()=>[[0,.45,0,.9,.9,.9,0xb07a44],[0,.45,0,.94,.16,.94,0x7a5236],[.05,1.15,0,.6,.55,.6,0xc48a50]],
 coral:d=>[[0,.6,0,.34,1.2,.34,d.top],[.35,.9,0,.5,.22,.22,d.top],[.52,1.25,0,.2,.6,.2,d.top],[-.35,.7,.1,.5,.22,.22,d.deco],[-.52,1,.1,.2,.5,.2,d.deco]],
 candy:()=>[[0,.3,0,.28,.6,.28,0xffffff],[0,.75,0,.28,.3,.28,0xe5485f],[0,1.05,0,.28,.3,.28,0xffffff],[0,1.35,0,.28,.3,.28,0xe5485f],[.2,1.62,0,.68,.28,.28,0xffffff],[.46,1.35,0,.26,.3,.28,0xe5485f]],
 cloud:()=>[[0,.5,0,1.1,.7,1.1,0xffffff],[.3,.95,.2,.7,.5,.7,0xffffff],[-.3,1.05,-.2,.6,.6,.6,0xe6f2ff]],
 gear:d=>[[0,.2,0,.7,.4,.7,0x6f4a2a],[0,1.1,0,1.2,.4,.3,d.top],[0,1.1,0,.4,1.2,.3,d.top],[0,1.1,0,.85,.85,.26,d.top],[0,1.1,0,.3,.3,.36,0x4a3524]],
 books:()=>[[0,.95,0,1.05,1.9,.8,0x5a3226],[0,.5,.36,.9,.45,.16,0xc9503f],[0,1.05,.36,.9,.45,.16,0x3f8fa0],[0,1.6,.36,.9,.42,.16,0xe0b04a],[.5,.5,0,.1,.45,.6,0x5a9a5a],[.5,1.05,0,.1,.45,.6,0xe0b04a],[.5,1.6,0,.1,.42,.6,0xc9503f]],
 lantern:d=>[[0,.8,0,.2,1.6,.2,0x2e2745],[0,1.75,0,.5,.55,.5,d.deco],[0,2.08,0,.64,.14,.64,0x2e2745]],
 blossom:()=>[[0,.6,0,.34,1.2,.34,0x6b4038],[.1,1.6,0,1.3,.7,1.2,0xffb3cf],[-.2,2.05,.1,.8,.5,.8,0xffd0e0]],
 toy:()=>[[0,.4,0,.85,.8,.85,0x2f7fe0],[.05,1.1,0,.7,.6,.7,0xffd23f],[0,1.65,0,.5,.5,.5,0xe5483f]],
 pillar:d=>[[0,.15,0,1,.3,1,d.wall[2]],[0,1.1,0,.65,1.7,.65,d.wall[0]],[0,2.05,0,1,.25,1,d.wall[2]],[0,2.4,0,.4,.45,.4,d.deco]],
 ember:d=>[[0,.5,0,.9,1,.9,d.wall[1]],[0,1.05,0,.94,.16,.94,0x3a1c22],[0,1.35,0,.55,.55,.55,d.deco],[0,1.75,0,.3,.4,.3,0xff7a1f]],
 star:d=>[[0,.5,0,.5,1,.5,0x3a3f7a],[0,1.45,0,.8,.8,.8,d.deco],[0,2,0,.3,.4,.3,0xffffff]],
 gold:()=>[[0,.2,0,1.1,.4,1.1,0xf0b93f],[.1,.55,0,.75,.35,.75,0xffd45a],[-.1,.85,.1,.4,.3,.4,0xf0b93f],[.38,.5,.38,.16,.16,.16,0xe5485f],[-.4,.5,.3,.16,.16,.16,0x5fd0e8]]};
/* The people you can play. [name, shirt, hair or hat, scarf, skin, kind, name color] */
const HEROES=[['Finn',0x2f8f86,0x4b2f5c,0xff6a55,0xe8b48c,'cap','#5fd3c6'],['Ruby',0xc2453a,0x5a2a1c,0xffd66b,0xc98a5e,'pony','#ff8577'],['Kit',0x3f5fa8,0xf08a3c,0xffffff,0xffc48a,'ears','#ffab66'],['Axl',0x4a6fd0,0xff9fc0,0x7cf0b4,0xffc9da,'frill','#ff9fc6'],
 ['Bolt',0x7d8b9a,0xb9c6d2,0xffd23f,0x9fb0c0,'robot','#d3e0ea'],['Luna',0x5a3f9a,0xeef2ff,0x6ff2ff,0x8a5a44,'space','#b49cff'],['Moss',0x6b8f3a,0x3f7a35,0xf2c84b,0xb57a52,'leaf','#a4d65e'],['Knox',0xc99a2b,0x6f7f8f,0xc2453a,0xe0a880,'helm','#ffd166']];
