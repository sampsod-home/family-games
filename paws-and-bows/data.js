/* Paws and Bows: animals, clothes, people and the city map. Change words and prices here. */
'use strict';
const ATLAS={"build":[[55,275,344,339],[478,232,358,372],[923,205,355,399],[1380,166,296,448],[61,761,344,382],[481,742,358,401],[905,752,382,390],[1348,712,351,430]],"props":[[61,46,219,251],[388,50,243,243],[759,46,182,252],[1080,78,220,188],[47,398,247,229],[389,394,241,236],[780,395,140,234],[1115,401,149,222],[135,720,91,262],[388,759,244,185],[724,752,253,197],[1077,748,227,207]],"acc":[[34,60,187,159],[290,60,187,159],[547,60,186,159],[787,77,218,125],[32,308,192,152],[320,290,128,189],[537,311,206,146],[793,300,206,168],[25,596,206,89],[281,597,206,86],[536,591,207,99],[793,601,206,78],[37,845,182,102],[296,817,176,157],[542,838,196,117],[818,822,156,148]],"folk":[[101,85,228,532],[546,39,223,578],[988,75,214,542],[1437,143,192,474],[104,713,230,562],[550,734,215,541],[985,697,221,578],[1429,697,233,578]],"girl":[[106,44,129,274],[447,44,135,275],[782,44,136,275],[106,386,132,272],[441,386,142,274],[781,386,142,274],[95,729,138,271],[436,728,145,270],[775,729,148,270]]};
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
/* slot, label, picture number, price (0 = free from the start) */
const THINGS=[
{id:'bow1',slot:'head',tab:'Bows',a:0,p:0,n:'Pink bow'},{id:'bow2',slot:'head',tab:'Bows',a:1,p:0,n:'Blue bow'},{id:'bow3',slot:'head',tab:'Bows',a:2,p:25,n:'Rainbow bow'},{id:'tie',slot:'neck',tab:'Bows',a:12,p:0,n:'Bow tie'},
{id:'flow',slot:'head',tab:'Hats',a:3,p:0,n:'Flower crown'},{id:'party',slot:'head',tab:'Hats',a:5,p:0,n:'Party hat'},{id:'crown',slot:'head',tab:'Hats',a:4,p:40,n:'Gold crown'},{id:'santa',slot:'head',tab:'Hats',a:6,p:30,n:'Red winter hat'},{id:'wiz',slot:'head',tab:'Hats',a:7,p:40,n:'Wizard hat'},
{id:'g1',slot:'face',tab:'Glasses',a:8,p:0,n:'Heart glasses'},{id:'g2',slot:'face',tab:'Glasses',a:9,p:0,n:'Round glasses'},{id:'g3',slot:'face',tab:'Glasses',a:10,p:30,n:'Star glasses'},{id:'g4',slot:'face',tab:'Glasses',a:11,p:25,n:'Cool shades'},
{id:'band',slot:'neck',tab:'Collars',a:13,p:0,n:'Paw bandana'},{id:'bell',slot:'neck',tab:'Collars',a:15,p:20,n:'Bell collar'},{id:'pearl',slot:'neck',tab:'Collars',a:14,p:35,n:'Pearls'},
{id:'b1',slot:'body',tab:'Outfits',b:1,p:0,n:'Rainbow sweater'},{id:'b2',slot:'body',tab:'Outfits',b:2,p:0,n:'Raincoat'},{id:'b3',slot:'body',tab:'Outfits',b:3,p:50,n:'Hero cape'},{id:'b4',slot:'body',tab:'Outfits',b:4,p:50,n:'Ballet tutu'}];
const UPS=[{id:'leash',n:'Longer leash',t:'Lead 5 animals at a time, not 3.',p:40},{id:'shoes',n:'Fast sneakers',t:'Walk faster around the city.',p:50},{id:'bag',n:'Big treat bag',t:'Carry 10 treats, not 5.',p:30}];
const NAMES='Biscuit Mochi Peanut Luna Waffles Coco Pickle Daisy Noodle Olive Pepper Honey Ziggy Clover Bubbles Marble Tofu Sunny Pebble Maple Gizmo Rosie Bean Cookie Star Pumpkin Mango Willow Button Nugget Poppy Dumpling'.split(' ');
const PEOPLE=[['Rosa','I love a warm friend by my chair.'],['Marcus','I have wanted a pet for a long time!'],['Lin','I take care of people at work. Now I want a pet to love.'],['Theo','My dad is right outside. He said yes!'],['Walt','My house has been too quiet lately.'],['Zoe','I did all my chores to get ready for this!'],['Ravi','My whole family voted. We want a pet!'],['Kate','I am looking for a new best friend.']];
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
const BUILD=[[3,70,555],[1,410,555],[4,810,555],[0,1205,555],[2,1800,555],[7,2200,555],[5,2590,555],[6,2980,555],[3,2000,1352],[5,2308,1352],[5,1960,2132],[6,2342,2132],[3,2830,2132]].map(([k,x,y])=>{const a=ATLAS.build[k];return{k,x,y,w:a[2]*1.02,h:a[3]*1.02}});
/* kind of prop, x, y, size. 0 tree 1 blossom 2 pine 3 bush 4 bench 5 fountain 6 hydrant 7 mailbox 8 lamp 9 bins 10 tulips 11 box */
const PROPS=[[5,800,1230,1.15],[0,130,1080,1],[1,360,1080,1],[0,1390,1075,1],[1,1170,1085,1],[1,230,1350,1],[0,1440,1345,1],[4,560,1080,.7],[4,1010,1340,.7],[10,620,1330,.7],[10,980,1050,.7],[3,470,1335,.75],[3,1240,1330,.75],[3,90,1240,.75],
[6,1600,640,.4],[7,1730,625,.5],[8,390,645,.85],[8,1190,645,.85],[8,2190,645,.85],[8,2970,645,.85],[9,780,585,.55],[11,2560,600,.5],[9,3340,585,.55],[8,1590,1465,.85],[8,1850,1465,.85],[8,700,1735,.85],[8,2300,1735,.85],
[0,2860,1080,1],[1,3240,1090,1],[3,3060,1010,.75],[11,2960,1300,.5],[9,3250,1320,.55],[3,2820,1335,.75],[10,3120,1190,.7],[11,1935,1320,.5],
[2,110,1980,1.1],[2,270,1860,1],[0,150,2280,1],[1,420,2200,1],[2,120,2500,1.1],[0,560,2520,1],[1,900,2525,1],[2,1240,2520,1.1],[0,1450,1890,1],[1,1420,2230,1],[3,330,2440,.8],[3,1120,2470,.8],[3,560,1880,.75],[3,1310,2150,.75],[4,1000,1895,.7],[10,760,1870,.6],[10,1150,2330,.6],
[0,1760,2480,1],[1,2140,2470,1],[2,2560,2490,1.1],[0,2960,2480,1],[1,3300,2470,1],[3,1950,2390,.8],[3,2350,2400,.8],[3,2780,2390,.8],[3,3130,2380,.8],[9,2330,2175,.55],[11,2790,2190,.5],[7,1900,2170,.5],[0,1740,1960,1],[1,3270,1960,1],[3,1760,2150,.75],[6,2300,1400,.4],[0,2760,1880,.9]].map(([k,x,y,s])=>({k,x,y,s,hide:k===3||k===9||k===11}));
const ZONES=[[80,590,3240,50],[80,860,1500,50],[1830,860,1500,50],[80,1400,1500,60],[1830,1400,1500,60],[80,1670,3240,60],[120,960,1360,380],[2800,960,520,390],[1700,2170,1620,320],[130,1800,1350,130],[200,2350,1200,150]];
const PARK=[[120,960,1360,380],[2800,960,520,390],[130,1800,1350,130],[200,2350,1200,150],[1700,2280,1620,210]];
