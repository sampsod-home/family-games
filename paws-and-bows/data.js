/* Paws and Bows: animals, clothes, people and the city map. Change words and prices here. */
'use strict';
const ATLAS={"home2":[[65,227,391,481],[538,42,395,666]],"deco":[[24,86,253,134],[334,76,232,156],[668,32,166,238],[947,63,206,184],[34,352,231,203],[360,330,181,245],[658,344,184,217],[974,344,152,217],[53,646,193,210],[381,636,137,229],[631,658,239,188],[962,643,177,215]],"badge":[[13,13,194,194],[233,13,194,194],[453,14,194,193],[673,14,194,193],[893,13,194,194],[13,233,194,194],[233,233,194,194],[453,233,194,194],[673,233,194,194],[893,233,194,194],[13,453,194,194],[233,453,194,194],[453,453,194,194],[673,453,194,194],[893,453,194,194],[13,673,194,194],[233,673,194,194],[453,673,194,194],[673,673,194,194],[893,673,194,194],[13,893,194,194],[233,893,194,194],[453,893,194,194],[673,893,194,194],[893,893,194,194]],"mayor":[[63,66,357,544],[448,63,370,551]],"extra":[[50,79,240,184],[402,86,217,170],[756,80,189,182],[1086,64,208,214],[96,397,147,226],[389,394,243,233],[750,393,199,234],[1109,392,163,236],[69,733,203,235],[401,741,219,219],[772,732,190,236],[1086,757,208,188]],"vet":[[68,78,421,414]],"build2":[[55,195,343,419],[478,171,358,433],[913,223,354,381],[1342,185,344,429],[53,717,352,415],[489,738,344,397],[909,711,357,421],[1346,778,354,365]],"goods":[[90,59,160,225],[414,50,194,242],[765,61,170,222],[1111,54,170,235],[77,417,186,187],[388,393,245,236],[757,412,186,197],[1061,394,259,233],[58,738,225,225],[383,754,255,193],[744,744,213,213],[1066,768,248,165]],"acc2":[[35,60,186,158],[291,60,186,158],[551,41,178,178],[812,55,167,150],[46,307,164,155],[277,320,214,130],[544,304,192,162],[813,292,166,185],[24,580,208,120],[303,541,162,199],[557,541,166,199],[802,559,188,163],[35,830,186,129],[300,808,168,177],[551,817,178,155],[804,855,184,86]],"acc3":[[26,98,204,72],[282,90,203,84],[538,98,204,73],[794,95,204,75],[25,328,206,112],[283,340,202,88],[536,334,208,100],[794,334,204,97],[39,565,178,151],[294,558,180,170],[534,579,212,124],[813,556,166,173],[43,837,170,117],[309,805,150,185],[557,827,166,139],[794,840,205,114]],"build":[[55,275,344,339],[478,232,358,372],[923,205,355,399],[1380,166,296,448],[61,761,344,382],[481,742,358,401],[905,752,382,390],[1348,712,351,430]],"props":[[61,46,219,251],[388,50,243,243],[759,46,182,252],[1080,78,220,188],[47,398,247,229],[389,394,241,236],[780,395,140,234],[1115,401,149,222],[135,720,91,262],[388,759,244,185],[724,752,253,197],[1077,748,227,207]],"acc":[[34,60,187,159],[290,60,187,159],[547,60,186,159],[787,77,218,125],[32,308,192,152],[320,290,128,189],[537,311,206,146],[793,300,206,168],[25,596,206,89],[281,597,206,86],[536,591,207,99],[793,601,206,78],[37,845,182,102],[296,817,176,157],[542,838,196,117],[818,822,156,148]],"folk":[[101,85,228,532],[546,39,223,578],[988,75,214,542],[1437,143,192,474],[104,713,230,562],[550,734,215,541],[985,697,221,578],[1429,697,233,578]],"girl":[[106,44,129,274],[447,44,135,275],[782,44,136,275],[106,386,132,272],[441,386,142,274],[781,386,142,274],[95,729,138,271],[436,728,145,270],[775,729,148,270]]};
const TALL=[473,546,377,451,481,515,544,378,427,475,518,457,445,345,442,418,349,345,356,344,387,355,363,401];
/* name, kind, lively (1) or calm (0), home it needs, safe food, eyes [x1,x2,y], top of head, neck (sheet pixels) */
const SPECIES=[
['Golden retriever','dog',1,'yard','dog biscuits',[178,258,218],135,322],
['Great Dane','dog',0,'yard','dog biscuits',[618,695,134],60,262],
['Chihuahua','dog',1,'quiet','tiny dog biscuits',[1050,1137,363],283,434],
['Corgi','dog',1,'yard','dog biscuits',[1491,1573,296],216,402],
['Poodle','dog',1,'quiet','dog biscuits',[179,257,913],784,1012],
['Dalmatian','dog',1,'yard','dog biscuits',[616,697,830],746,946],
['Husky','dog',1,'yard','dog biscuits',[1052,1135,858],772,978],
['Pug','dog',0,'quiet','dog biscuits',[1480,1583,970],884,1064],
['Persian cat','cat',0,'quiet','cat food with fish',[186,270,277],188,382],
['Sphynx cat','cat',1,'quiet','cat food with fish',[624,704,265],194,350],
['Maine Coon','cat',0,'quiet','cat food with fish',[1040,1121,235],152,342],
['Siamese cat','cat',1,'quiet','cat food with fish',[1484,1569,262],185,352],
['Orange tabby','cat',0,'quiet','cat food with fish',[180,267,870],785,974],
['Black kitten','cat',1,'quiet','kitten food',[623,701,963],884,1038],
['Calico cat','cat',1,'quiet','cat food with fish',[1042,1127,873],793,964],
['Scottish Fold','cat',0,'quiet','cat food with fish',[1480,1565,868],781,966],
['Axolotl','sea',0,'water','worms',[165,270,336],254,420],
['Turtle','sea',0,'water','leafy greens',[609,704,316],233,394],
['Lop bunny','small',0,'quiet','hay',[1046,1142,321],235,408],
['Hamster','small',1,'quiet','seeds',[1490,1576,324],244,412],
['Parrot','bird',1,'quiet','bird seeds',[171,258,849],786,926],
['Duckling','bird',1,'water','peas',[613,701,869],780,946],
['Hedgehog','small',0,'quiet','hedgehog food',[1050,1139,888],800,962],
['Kangaroo joey','hop',1,'yard','grass and hay',[1484,1560,854],780,924]
].map((a,i)=>{const fam=['dogs','cats','zoo'][i>>3],c=i%4,r=(i%8)>>2,base={dogs:[602,1257],cats:[598,1196],zoo:[575,1114]}[fam][r],X=x=>x-438*c+51,Y=y=>y-base+575;
return{i,name:a[0],kind:a[1],lively:a[2],home:a[3],food:a[4],fam,sx:c*548,sy:r*620,h:TALL[i],ex:(X(a[5][0])+X(a[5][1]))/2,ey:Y(a[5][2]),d:a[5][1]-a[5][0],top:Y(a[6]),neck:Y(a[7])}});
/* where each neck really is: left edge, right edge, height at the sides, height in the middle */
const NECKS=[[183,355,282,312],[194,345,232,263],[212,326,397,412],[169,370,355,378],[195,343,314,321],[196,344,253,284],[176,362,265,306],[179,360,355,387],[146,411,345,369],[211,336,326,344],[134,375,316,341],[187,338,311,329],[171,379,335,355],[207,344,403,417],[163,357,330,352],[153,366,335,375],[199,340,414,418],[203,338,386,400],[179,360,406,412],[162,377,416,417],[181,351,372,390],[195,345,396,408],[176,365,396,412],[204,314,374,388]];
const HOMES={yard:'Needs a big yard',water:'Needs clean water to swim in',quiet:'Needs a calm, cozy home'};
/* Everything a pet can wear. p = price in the store (0 = in the closet from the start).
   Newer pictures say which sheet (s) and how to sit: side = clip by the ear, hat, eyes, neck. */
/* heads, in the same order as SPECIES: half width of the skull, brow line and skull top (measured from the eyes) */
const HEADS=[[78,-42,-85],[62,-38,-75],[66,-34,-81],[78,-38,-80],[84,-66,-134],[74,-41,-85],[84,-42,-88],[80,-44,-88],[92,-38,-91],[68,-38,-72],[82,-40,-85],[77,-40,-77],[89,-40,-87],[74,-38,-84],[86,-39,-82],[92,-42,-88],[88,-42,-82],[80,-40,-83],[84,-44,-96],[82,-40,-85],[74,-36,-92],[82,-44,-96],[92,-56,-116],[54,-34,-82]];
/* hats: x = middle of the opening, o = opening width, r = edge that touches the head (all in picture pixels), w = opening / skull width,
   f = where the edge goes (0 brow, 1 top of skull), cut = [left x, left y, middle y, right x, outline] trims the inside of the hat, band = y where a headband starts to bend down */
const HATS={
flow:{x:109,o:218,r:122,w:1.16,f:0,z:.64,back:62},party:{x:64,o:128,r:180,w:.66,f:.62},cap:{x:82,o:164,r:134,w:1.06,f:-.05,z:.9},
bean:{x:83,o:166,r:159,w:1.08,f:0,z:.86,cut:[0,177,159,166,'#8a3413']},cow:{x:107,o:214,r:128,w:1.4,f:.12},chef:{x:96,o:120,r:135,w:.84,f:.22,cut:[35,150,135,157,'#6b7688']},
prop:{x:89,o:178,r:151,w:1.06,f:.05},santa:{x:80,o:160,r:138,w:1.1,f:.05},bun:{x:83,o:134,r:102,w:1,f:1,band:125},top:{x:94,o:188,r:158,w:1.14,f:.12},
pir:{x:104,o:208,r:97,w:1.36,f:.05,cut:[26,106,97,182,'#141c33']},frog:{x:84,o:168,r:81,w:1.08,f:.1,cut:[2,126,81,166,'#2f5c2c']},crown:{x:96,o:160,r:148,w:.86,f:.4},
wiz:{x:103,o:206,r:164,w:1.34,f:.12},tiar:{x:93,o:186,r:98,w:1,f:.3,cut:[4,113,98,182,'#6b7688']},uni:{x:81,o:134,r:92,w:1,f:1,band:125},halo:{x:92,o:184,r:84,w:.86,f:1.35}};
const THINGS=[
{id:'bow1',slot:'head',tab:'Bows',a:0,p:0,n:'Pink bow'},{id:'bow2',slot:'head',tab:'Bows',a:1,p:0,n:'Blue bow'},{id:'bow4',slot:'head',tab:'Bows',s:'acc2',a:0,p:0,n:'Purple sparkle bow',m:'side',w:1.45},{id:'bow5',slot:'head',tab:'Bows',s:'acc2',a:1,p:0,n:'Plaid bow',m:'side',w:1.45},{id:'sunf',slot:'head',tab:'Bows',s:'acc2',a:2,p:0,n:'Sunflower clip',m:'side',w:1.05},{id:'tie',slot:'neck',tab:'Bows',a:12,p:0,n:'Bow tie'},{id:'berry',slot:'head',tab:'Bows',s:'acc2',a:3,p:15,n:'Strawberry clip',m:'side',w:.95},{id:'bow3',slot:'head',tab:'Bows',a:2,p:25,n:'Rainbow bow'},
{id:'flow',slot:'head',tab:'Hats',a:3,p:0,n:'Flower crown'},{id:'party',slot:'head',tab:'Hats',a:5,p:0,n:'Party hat'},{id:'cap',slot:'head',tab:'Hats',s:'acc2',a:4,p:0,n:'Blue cap',m:'hat',w:1.75,k:.5},{id:'bean',slot:'head',tab:'Hats',s:'acc2',a:7,p:0,n:'Winter beanie',m:'hat',w:1.75,k:.5},{id:'cow',slot:'head',tab:'Hats',s:'acc2',a:5,p:20,n:'Cowboy hat',m:'hat',w:2.4,k:.42},{id:'chef',slot:'head',tab:'Hats',s:'acc2',a:6,p:20,n:'Chef hat',m:'hat',w:1.75,k:.3},{id:'prop',slot:'head',tab:'Hats',s:'acc2',a:14,p:25,n:'Propeller hat',m:'hat',w:1.7,k:.42},{id:'santa',slot:'head',tab:'Hats',a:6,p:30,n:'Red winter hat'},{id:'bun',slot:'head',tab:'Hats',s:'acc2',a:10,p:30,n:'Bunny ears',m:'hat',w:1.75,k:.8},{id:'top',slot:'head',tab:'Hats',s:'acc2',a:11,p:35,n:'Top hat',m:'hat',w:1.75,k:.3},{id:'pir',slot:'head',tab:'Hats',s:'acc2',a:8,p:35,n:'Captain hat',m:'hat',w:2.4,k:.45},{id:'frog',slot:'head',tab:'Hats',s:'acc2',a:13,p:35,n:'Froggy hat',m:'hat',w:1.75,k:.36,cut:86},{id:'crown',slot:'head',tab:'Hats',a:4,p:40,n:'Gold crown'},{id:'wiz',slot:'head',tab:'Hats',a:7,p:40,n:'Wizard hat'},{id:'tiar',slot:'head',tab:'Hats',s:'acc2',a:12,p:45,n:'Princess tiara',m:'hat',w:1.75,k:.5},{id:'uni',slot:'head',tab:'Hats',s:'acc2',a:9,p:45,n:'Unicorn horn',m:'hat',w:1.75,k:.8},{id:'halo',slot:'head',tab:'Hats',s:'acc2',a:15,p:50,n:'Angel halo',m:'hat',w:1.7,k:-.2},
{id:'g1',slot:'face',tab:'Glasses',a:8,p:0,n:'Heart glasses'},{id:'g2',slot:'face',tab:'Glasses',a:9,p:0,n:'Round glasses'},{id:'g5',slot:'face',tab:'Glasses',s:'acc3',a:0,p:0,n:'Blue glasses',m:'eyes',e:92,arm:[.2,'#3a6fb5','#0f2f66']},{id:'g6',slot:'face',tab:'Glasses',s:'acc3',a:1,p:0,n:'Green sunglasses',m:'eyes',e:104},{id:'g7',slot:'face',tab:'Glasses',s:'acc3',a:7,p:20,n:'Movie glasses',m:'eyes',e:106,y:-16,arm:[.5,'#f4f2f2','#77777f']},{id:'g4',slot:'face',tab:'Glasses',a:11,p:25,n:'Cool shades'},{id:'g8',slot:'face',tab:'Glasses',s:'acc3',a:2,p:25,n:'Rainbow glasses',m:'eyes',e:98,arm:[.2,'#f0803c','#8c2430']},{id:'g9',slot:'face',tab:'Glasses',s:'acc3',a:4,p:25,n:'Swim goggles',m:'eyes',e:92},{id:'g3',slot:'face',tab:'Glasses',a:10,p:30,n:'Star glasses'},{id:'g10',slot:'face',tab:'Glasses',s:'acc3',a:6,p:30,n:'Daisy glasses',m:'eyes',e:109},{id:'g11',slot:'face',tab:'Glasses',s:'acc3',a:3,p:30,n:'Cat-eye glasses',m:'eyes',e:96,arm:[.2,'#a56cc4','#4a2470']},{id:'g12',slot:'face',tab:'Glasses',s:'acc3',a:5,p:30,n:'Hero mask',m:'eyes',e:94},
{id:'band',slot:'neck',tab:'Collars',a:13,p:0,n:'Paw bandana'},{id:'band2',slot:'neck',tab:'Collars',s:'acc3',a:8,p:0,n:'Dotty bandana',m:'neck',w:1.04,r:40,z:1},{id:'tag',slot:'neck',tab:'Collars',s:'acc3',a:12,p:0,n:'Bone tag collar',m:'neck',w:1.02,r:36,z:.95},{id:'scarf',slot:'neck',tab:'Collars',s:'acc3',a:9,p:0,n:'Yellow scarf',m:'neck',w:1.06,r:44,z:.95},{id:'bell',slot:'neck',tab:'Collars',a:15,p:20,n:'Bell collar'},{id:'ntie',slot:'neck',tab:'Collars',s:'acc3',a:13,p:20,n:'Striped tie',m:'neck',w:.98,r:42,z:.9},{id:'lace',slot:'neck',tab:'Collars',s:'acc3',a:15,p:25,n:'Lace collar',m:'neck',w:1.2,r:53,z:.9},{id:'lei',slot:'neck',tab:'Collars',s:'acc3',a:10,p:30,n:'Flower necklace',m:'neck',w:1.12,r:62,z:.85},{id:'locket',slot:'neck',tab:'Collars',s:'acc3',a:14,p:30,n:'Heart necklace',m:'neck',w:.94,r:70,z:.9},{id:'pearl',slot:'neck',tab:'Collars',a:14,p:35,n:'Pearls'},{id:'medal',slot:'neck',tab:'Collars',s:'acc3',a:11,p:40,n:'Star medal',m:'neck',w:.92,r:66,z:.9},
{id:'b1',slot:'body',tab:'Outfits',b:1,p:0,n:'Rainbow sweater'},{id:'b2',slot:'body',tab:'Outfits',b:2,p:0,n:'Raincoat'},{id:'b5',slot:'body',tab:'Outfits',b:5,p:0,n:'Cloud pajamas'},{id:'b6',slot:'body',tab:'Outfits',b:6,p:0,n:'Overalls'},{id:'b7',slot:'body',tab:'Outfits',b:7,p:30,n:'Snowflake sweater'},{id:'b3',slot:'body',tab:'Outfits',b:3,p:50,n:'Hero cape'},{id:'b4',slot:'body',tab:'Outfits',b:4,p:50,n:'Ballet tutu'},{id:'b10',slot:'body',tab:'Outfits',b:10,p:60,n:'Bumblebee suit'},{id:'b8',slot:'body',tab:'Outfits',b:8,p:60,n:'Princess gown'},{id:'b9',slot:'body',tab:'Outfits',b:9,p:70,n:'Space suit'}];
/* Things that get used up, and upgrades she keeps. */
const GOODS={
food:[{id:'f1',n:'Small bag of food',t:'5 meals',p:10,a:0,g:{food:5}},{id:'f2',n:'Big bag of food',t:'12 meals',p:20,a:1,g:{food:12}},{id:'t1',n:'Pack of treats',t:'5 treats',p:8,a:2,g:{treats:5}},{id:'t2',n:'Jar of treats',t:'12 treats',p:16,a:3,g:{treats:12}},{id:'leash',n:'Longer leash',t:'Lead 5 animals at a time, not 3',p:40,a:8,up:1}],
toy:[{id:'y1',n:'Bouncy ball',t:'3 play times',p:8,a:4,g:{toys:3}},{id:'y2',n:'Rope toy',t:'5 play times',p:12,a:5,g:{toys:5}},{id:'y3',n:'Rubber duck',t:'8 play times',p:18,a:6,g:{toys:8}},{id:'y4',n:'Toy box',t:'15 play times',p:30,a:7,g:{toys:15}}],
clothes:[{id:'shoes',n:'Fast sneakers',t:'Walk faster around the city',p:50,a:9,up:1}],hats:[]};
/* why a pet needs the vet: what is wrong, and which picture and name the cure has */
const ILLS=[['has a cold',10,'Medicine'],['has a tummy ache',10,'Medicine'],['has a sore paw',11,'Bandage'],['has a little fever',10,'Medicine'],['has a scratch on the leg',11,'Bandage']];
const FEE=15,TRASH_PAY=2,WALK_PAY=8;
const STORES={
vet:{n:'Animal Clinic',bg:'svet'},
home:{n:"Evanna's Pet Shop"},
food:{n:'Pet Food Store',say:'Hello! Hungry pets at home?',bg:'sfood',who:4,x:800,cut:566,tabs:0},
toy:{n:'Toy Store',say:'Welcome! Toys make pets happy.',bg:'stoy',who:1,x:785,cut:606,tabs:0},
clothes:{n:'Pet Clothes Store',say:'Hi! Buy an outfit once and use it on all your pets.',bg:'sclo',who:0,x:822,cut:560,tabs:['Outfits']},
hats:{n:'Hat and Bow Shop',say:'Come in! We have hats, bows, glasses and collars.',bg:'shat',who:5,x:762,cut:598,tabs:['Bows','Hats','Glasses','Collars']}};
const NAMES='Biscuit Mochi Peanut Luna Waffles Coco Pickle Daisy Noodle Olive Pepper Honey Ziggy Clover Bubbles Marble Tofu Sunny Pebble Maple Gizmo Rosie Bean Cookie Star Pumpkin Mango Willow Button Nugget Poppy Dumpling'.split(' ');
const PEOPLE=[['Rosa','I love a warm friend by my chair.'],['Marcus','I have wanted a pet for a long time!'],['Lin','I take care of people at work. Now I want a pet to love.'],['Theo','My dad is right outside. He said yes!'],['Walt','My house has been too quiet lately.'],['Mia','I did all my chores to get ready for this!'],['Ravi','My whole family voted. We want a pet!'],['Kate','I am looking for a new best friend.']];
/* What a visitor does or says. ok = good sign, no = worry sign. */
const BEATS={
ball:{b:'Play ball',ok:s=>s.lively?'{P} throws the ball softly. {N} runs, jumps and brings it back!':'{P} rolls the ball slowly. {N} likes it nice and calm.',no:()=>'{P} throws the ball way too hard. {N} hides from it.'},
cuddle:{b:'Cuddle',ok:()=>'{P} sits down and waits. {N} comes over for a big cuddle!',no:()=>'{P} grabs {N} too fast. {N} wiggles away.'},
snack:{b:'Snack time',ok:s=>'{P} asks what is safe to eat. "'+s.food[0].toUpperCase()+s.food.slice(1)+'? Got it!"',no:()=>'{P} says, "I will just share my chocolate and candy." Uh-oh. That makes pets sick!'},
home:{b:'Ask about home',ok:s=>({yard:'"We have a big yard with a fence, and I walk every day."',water:'"I have a big, clean water home all ready."',quiet:'"My home is calm and cozy. I have a soft bed ready."'})[s.home],no:s=>({yard:'"I have one tiny room and no time for walks."',water:'"Can it just live in a little cup?"',quiet:'"My home is super loud, all day and all night!"'})[s.home]}};

/* ---------- City map ---------- */
const W=3400,H=2540;
const ROADS=[[0,660,W,160],[0,1480,W,160],[1640,820,160,660]];
const WALKS=[[0,550,W,110],[0,820,1640,110],[1800,820,W-1800,110],[0,1370,1640,110],[1800,1370,W-1800,110],[0,1640,W,110],[1530,820,110,660],[1800,820,110,660],[1850,2130,1500,110],[1530,1750,110,790]];
const PATHS=[[[60,1150],[620,1150]],[[980,1150],[1530,1150]],[[800,930],[800,1040]],[[800,1270],[800,1370]],[[1530,1950],[1330,1980],[1250,2330],[900,2400],[420,2330],[380,1950],[700,1850],[1100,1840],[1330,1980]]];
const POND=[850,2110,370,165];
/* picture sheet, picture number, x, y, and the store it is */
const BUILD=[['build2',3,45,555],['build2',0,410,555,'food'],['build2',1,810,555,'clothes'],['build',0,1205,555,'home'],['build',2,1800,555,'toy'],['build2',2,2200,555,'hats'],['vet',0,2590,555,'vet'],['build',6,2980,555],['build',3,2000,1352],['build2',7,2308,1352],['build',4,1960,2132],['build2',6,2342,2132],['build2',4,2830,2132]].map(([s,k,x,y,store])=>{const a=ATLAS[s][k];const z=s==='vet'?.83:1.02;return{s,k,x,y,store,w:a[2]*z,h:a[3]*z}});
/* name boards: words, height above the ground, colour */
const SIGNS={build20:['Pet Food',190,'#f2a33a'],build21:['Pet Clothes',190,'#b48ad6'],build0:["Evanna's Pets",190,'#e9604f'],build2:['Toy Store',176,'#2aa79b'],build22:['Hats and Bows',190,'#f08bb0'],vet0:['Animal Clinic',190,'#4f9bd6'],build23:['Pizza',190,'#e9604f'],build6:['Flowers',170,'#6aa84f'],build4:['Books',232,'#8a5a83'],build26:['Candy',170,'#e0568f'],build24:['Music',170,'#2f8fa8']};
/* the fenced pet park: x, y, width, height; and its gate */
const PEN=[2740,975,580,365],GATE={id:'park',x:3030,y:925},PLAYT=45;
const DOORS=[{id:'home',x:1432,y:560},{id:'food',x:638,y:560},{id:'clothes',x:1042,y:560},{id:'toy',x:1957,y:560},{id:'hats',x:2430,y:560},{id:'vet',x:2812,y:560}];
/* kind of prop, x, y, size. 0 tree 1 blossom 2 pine 3 bush 4 bench 5 fountain 6 hydrant 7 mailbox 8 lamp 9 bins 10 tulips 11 box */
const PROPS=[[5,800,1230,1.15],[0,130,1080,1],[1,360,1080,1],[0,1390,1075,1],[1,1170,1085,1],[1,230,1350,1],[0,1440,1345,1],[4,560,1080,.7],[4,1010,1340,.7],[10,620,1330,.7],[10,980,1050,.7],[3,470,1335,.75],[3,1240,1330,.75],[3,90,1240,.75],
[9,1120,905,.5],[9,1990,1395,.5],[9,480,1705,.5],[6,1600,640,.4],[7,1730,625,.5],[8,390,645,.85],[8,1190,645,.85],[8,2190,645,.85],[8,2970,645,.85],[9,780,585,.55],[11,2560,600,.5],[9,3340,585,.55],[8,1590,1465,.85],[8,1850,1465,.85],[8,700,1735,.85],[8,2300,1735,.85],
[9,2690,1398,.55],[11,1935,1320,.5],
[2,110,1980,1.1],[2,270,1860,1],[0,150,2280,1],[1,420,2200,1],[2,120,2500,1.1],[0,560,2520,1],[1,900,2525,1],[2,1240,2520,1.1],[0,1450,1890,1],[1,1420,2230,1],[3,330,2440,.8],[3,1120,2470,.8],[3,560,1880,.75],[3,1310,2150,.75],[4,1000,1895,.7],[10,760,1870,.6],[10,1150,2330,.6],
[0,1760,2480,1],[1,2140,2470,1],[2,2560,2490,1.1],[0,2960,2480,1],[1,3300,2470,1],[3,1950,2390,.8],[3,2350,2400,.8],[3,2780,2390,.8],[3,3130,2380,.8],[9,2330,2175,.55],[11,2790,2190,.5],[7,1900,2170,.5],[0,1740,1960,1],[1,3270,1960,1],[3,1760,2150,.75],[6,2300,1400,.4],[0,2760,1880,.9]].map(([k,x,y,s])=>({k,x,y,s,hide:k===3||k===9||k===11}));
const ZONES=[[80,590,3240,50],[80,860,1500,50],[1830,860,1500,50],[80,1400,1500,60],[1830,1400,1500,60],[80,1670,3240,60],[120,960,1360,380],[1700,2170,1620,320],[130,1800,1350,130],[200,2350,1200,150]];
const PARK=[[120,960,1360,380],[130,1800,1350,130],[200,2350,1200,150],[1700,2280,1620,210]];

/* 25 badges: name, what to do, how many, what is counted */
const BADGES=[
['First Friend','Rescue 1 lost pet',1,'rescue'],['Rescue Helper','Rescue 10 pets',10,'rescue'],['Rescue Hero','Rescue 30 pets',30,'rescue'],['Animal Finder','Find 8 kinds of animals',8,'kinds'],['Animal Expert','Find 16 kinds of animals',16,'kinds'],
['Full Album','Find all 24 kinds',24,'kinds'],['First Home','Find 1 pet a home',1,'homes'],['Happy Homes','Find 10 pets a home',10,'homes'],['Home Hero','Find 25 pets a home',25,'homes'],['A Home for All','Find a home for all 24 kinds',24,'allhomes'],
['Bubble Master','Give 15 baths',15,'baths'],['Good Cook','Feed pets 20 times',20,'feed'],['Water Helper','Give water 10 times',10,'water'],['Play Pal','Play with pets 10 times',10,'play'],['Dog Walker','Finish 3 dog walks for people',3,'jobs'],
['Walk Leader','Take 10 of your pets for a walk',10,'walk'],['Park Friend','Let 8 pets play at the Pet Park',8,'park'],['Pet Nurse','Help 5 sick pets at the clinic',5,'heal'],['Style Star','Dress up 10 pets',10,'dress'],['Big Closet','Buy 12 things to wear',12,'closet'],
['Trash Buster','Throw away 25 pieces of trash',25,'trash'],['City Cleaner','Throw away 75 pieces of trash',75,'trash'],['Sparkling City','Make the city sparkle',1,'sparkle'],['Shop Builder','Get 5 upgrades for your shop',5,'shop'],['Dream Shop','Get all 10 upgrades',10,'shop']];
/* upgrades for the pet shop: id, name, what it does, price, picture */
const UPS=[['rug','Cozy rug','Pets feel calm and ask for things less often',100,0],['garden','Flower garden','Families pay 3 more coins for each pet',150,4],['lights','Party lights','Visitors come more often',200,-1],['fountain','Water fountain','Pets are never thirsty',300,3],['bed','Soft pet beds','Room for 2 more pets',400,1],
['tower','Play tower','Playing does not use up toys',500,2],['spa','Bubble spa','Each bath earns 10 coins, not 5',600,10],['window','Bigger window','4 pets can sit in the window',800,-2],['floor','Second floor','A bigger building with room for 2 more pets',1200,-3],['gold','Golden palace','Families pay 10 more coins for each pet',2500,-4]];
/* how clean the city is, from very messy to sparkling */
const CITY=[
{n:'Very messy',c:'#a8794a',up:'',down:'The city is very dirty. People are moving out and shops are closing!',say:['My neighbors moved away. It is too dirty here.','It smells bad on this street.','Will someone clean our city?']},
{n:'Messy',c:'#d99a3d',up:'It looks a little better. Some shops are open again!',down:'The city is getting dirty. People are starting to move out. Pick up some trash!',say:['There is so much trash. I may move away.','Can someone clean this up?','The music store closed. I miss it.']},
{n:'Okay',c:'#e8c23a',up:'Good work! People are moving back, and all the shops are open.',down:'There is more trash now. Let us keep the city clean!',say:['It would be nice to see less trash.','Thank you for picking up trash!','Trash cans are for trash!']},
{n:'Clean',c:'#7cc24f',up:'The city is clean! New people are moving in, and the shops have flowers.',down:'The city is still nice, but it does not sparkle now.',say:['Keeping the city clean makes people want to live here.','The flowers look so pretty!','I just moved here. What a nice city!']},
{n:'Sparkling',c:'#2aa79b',up:'The city sparkles! Everyone wants to live here. The shops put up flags!',down:'',say:['This is the cleanest city ever!','I told all my friends to move here!','Evanna, you made our city beautiful!']}];
/* where boards go when a shop closes: left, right (part of the width), and the level it closes at */
const SHUT={build24:[.1,.5,1],build26:[.38,.8,1],build23:[.11,.5,0],build4:[.07,.3,0],build6:[.38,.74,0]};
