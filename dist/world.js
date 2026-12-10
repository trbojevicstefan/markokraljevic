import{strelnica,greda,jama,sokoGlasnik}from'./zamke.js';
export const W=1280,H=720,GRAVITY=1750;
export const chapters=[
 {name:'I · DRUM JUNAKA',start:0,end:3200,goal:'Oslobodi drum od osmanske straže',message:'Marko, Musini ljudi su zatvorili drum, a putnici čekaju da ih provedeš. Prati naše crvene barjake.'},
 {name:'II · ZATOČENA KAPIJA',start:3200,end:7000,goal:'Porazi čuvare i oslobodi putnike',message:'Štit ne popušta pred lakim udarcem. K razbija gard. L odbija napad u pravom trenutku.'},
 {name:'III · VILINSKI TRAG',start:7000,end:10800,goal:'Probudi tri vilinska kamena · E',message:'Priđi svetlećim kamenovima i pritisni E. Otvoriću ti put. U vazduhu te mogu podići još jednom.'},
 {name:'IV · ŠARČEV ZALET',start:10800,end:24500,goal:'Uzjaši Šarca · E · preskoči srušeni drum',message:'Šarac te čeka! Priđi mu i pritisni E. Drži D za galop, Space za skok. Musini ljudi stoje na drumu: Šarac ih gazi, a štitonošu obori topuzom sa sedla (J).'},
 {name:'V · POSLEDNJI BARJAK',start:24500,end:28000,goal:'Slomi obruč i podigni poslednji barjak',message:'Još jedan odred čuva prilaz Musi. Vino daje snagu — Q. Sačuvaj gutljaj za završni megdan.'},
 {name:'VI · TRI SRCA KAČANIKA',start:28000,end:29900,goal:'Pobedi Musu Kesedžiju',message:'Musa ima tri srca. Posle njegovog napada gard se otvara. L za odbijanje, E za moj bljesak.'}
];
export function chapterAt(x){return Math.max(0,chapters.findIndex(z=>x<z.end));}
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const FOE_HP={shield:125,archer:65,akindzija:80,oklopnik:240,palikuca:70};
export function makeWorld(){
 const platforms=[],enemies=[],items=[],runes=[],barriers=[];let serial=0;
 const floor=(x,w,y=590,kind='stone')=>platforms.push({x,y,w,h:150,kind});
 const enemy=(x,type='sword',zone=chapterAt(x))=>enemies.push({id:serial++,x,y:590,w:36,h:75,hp:FOE_HP[type]??90,maxHp:FOE_HP[type]??90,type,zone,face:-1,mode:'idle',timer:.5+(serial%4)*.23,stun:0,flash:0,alive:true,home:x,attackId:0});
 floor(-200,1100);floor(1030,810);floor(1990,1210);floor(600,160,480);floor(1550,150,465);floor(2400,180,475);
 [1160,1380,1640,2210,2640,2880].forEach((x,i)=>enemy(x,['sword','sword','archer'][i%3]));
 floor(3200,3800);[3550,3890,4230,4610,4980,5260,5590,5940,6300,6650].forEach((x,i)=>enemy(x,['shield','sword','archer','sword'][i%4]));
 [3800,4900,5950].forEach(x=>floor(x,160,460));
 floor(7000,700);floor(7940,820);floor(8900,800);floor(9940,860);
 [7580,8540,9580].forEach((x,i)=>{runes.push({x,y:590,active:false,id:i});platforms.push({x:x+116,y:590,w:248,h:30,kind:'magic',rune:i});});
 floor(7400,100,475);floor(8270,130,465);floor(9320,130,475);floor(10250,150,465);
 [8180,9200,10300].forEach(x=>enemy(x,'archer'));
 [[845,895,140],[1785,1835,160]].forEach(([sx,bx,bw],k)=>{runes.push({x:sx,y:590,active:false,id:3+k,road:true});platforms.push({x:bx,y:590,w:bw,h:30,kind:'magic',rune:3+k});});
 let x=10800,seg=0;while(x<24500){const len=Math.min(900+((x*13)%300),24500-x);floor(x,len);if(seg%2===1&&x+len<24000){const n=enemies.length;enemy(x+len*.42,['sword','shield','sword'][seg%3]);enemy(x+len*.42+110,'sword');for(let k=n;k<enemies.length;k++)enemies[k].road=true;}seg++;if(x+len>=24500)break;barriers.push({x:x+len-310,y:590,w:45,h:65,horse:true});x+=len+190;}floor(24300,200);
 floor(24500,3500);[[2050,'akindzija'],[4400,'oklopnik'],[5750,'palikuca'],[8600,'akindzija'],[9300,'palikuca'],[25350,'oklopnik'],[26700,'palikuca'],[27450,'akindzija']].forEach(([x,t])=>enemy(x,t));[24840,25180,25530,25910,26200,26540,26880,27240,27600].forEach((x,i)=>enemy(x,['sword','shield','archer'][i%3]));
 [25250,26450,27350].forEach(x=>floor(x,150,465));floor(28000,1900);
 [450,1500,2600,3400,4450,5400,6500,7150,8400,10100,11100,15600,20500,24700,25800,27000,28200].forEach((x,i)=>items.push({id:i,x,y:555,type:i%3===0?'wine':'herb',taken:false}));
 [[1600,430],[8350,430],[27400,430]].forEach(([x,y],i)=>items.push({id:100+i,x,y,type:'relic',taken:false}));
 // Turkish cannons with their gunners: chapter II and the last siege before Musa
 const cannons=[[5480,5560],[26080,26160]].map(([x,gx])=>{enemy(gx,'palikuca');enemies[enemies.length-1].gunner=true;return{kind:'top',x,y:590,face:-1};});
 const travelers=['kaluder','putnica','trgovac','starac'].map((who,i)=>({id:i,who,x:250+i*50,home:250+i*50,face:-1,state:'camp',walk:0}));
 return {platforms,enemies,items,runes,barriers,travelers,cannons};
}
// Bodies stand on platform tops. Thin platforms are one-way; `solid` blocks (pohod terrain, towers, crates) also stop
// sideways movement and bump heads. A grounded body climbs low steps (stairs) and stays glued to them going down.
export const STEP_UP=30;
// A slope (the greybox's hills and hollows) is a platform with `surf`: its top every `sx` px from q.x. Bodies walk along that
// top and are glued to it going down; it never stops them sideways. Every other platform is flat at q.y, exactly as before.
export function topAt(q,x){const S=q.surf;if(!S)return q.y;const k=clamp((x-q.x)/q.sx,0,S.length-1),i=Math.floor(k);return i>=S.length-1?S[S.length-1]:S[i]+(S[i+1]-S[i])*(k-i);}
export function integrate(body,dt,platforms,runes=[]){
 const hw=(body.w||34)/2,h=body.h||100,ground=body.grounded,x0=body.x;let feet=body.y;
 body.vy+=GRAVITY*dt;body.wallHit=0;body.wallQ=null;
 let nx=body.x+body.vx*dt;
 if(nx!==body.x){const dir=Math.sign(nx-body.x);
  for(const q of platforms){if(!q.solid||q.off)continue;if(feet<=q.y+1||feet-h>=q.y+q.h)continue;
   const face=dir>0?q.x:q.x+q.w,edge=body.x+dir*hw,next=nx+dir*hw;
   if(dir>0?(edge<=face+.5&&next>face):(edge>=face-.5&&next<face)){
    if(ground&&body.vy>=0&&q.y>=feet-STEP_UP&&!platforms.some(o=>o.solid&&!o.off&&o!==q&&o.y+o.h>q.y-h&&o.y<q.y&&nx+hw>o.x&&nx-hw<o.x+o.w)){feet=q.y;continue;}
    nx=face-dir*hw;body.wallHit=dir;body.wallQ=q;}}}
 body.x=nx;body.y=feet;const old=body.y;body.y+=body.vy*dt;body.grounded=false;
 if(body.vy<0){for(const q of platforms){if(!q.solid||q.off)continue;const bottom=q.y+q.h;if(body.x+hw>q.x+2&&body.x-hw<q.x+q.w-2&&old-h>=bottom-1&&body.y-h<bottom){body.y=bottom+h;body.vy=0;}}}
 if(body.vy>=0){let best=null,top=0;
  for(const q of platforms){if(q.off||(q.kind==='magic'&&!runes[q.rune]?.active)||(body.drop>0&&(body.dropFrom?q===body.dropFrom:!q.solid&&!q.surf))||(body.floorOnly&&q.y<585&&!q.solid))continue;const t=q.surf?topAt(q,body.x):q.y;if(body.x+hw>q.x&&body.x-hw<q.x+q.w&&old<=(q.surf?topAt(q,x0):q.y)+2&&body.y>=t&&(!best||t<top)){best=q;top=t;}}
  if(!best&&ground&&body.vy<320){for(const q of platforms){if(q.off||(q.kind==='magic'&&!runes[q.rune]?.active)||(body.drop>0&&(body.dropFrom?q===body.dropFrom:!q.solid&&!q.surf))||(body.floorOnly&&q.y<585&&!q.solid))continue;const t=q.surf?topAt(q,body.x):q.y;if(body.x+hw>q.x&&body.x-hw<q.x+q.w&&t>body.y&&t-body.y<=STEP_UP-2&&(!best||t<top)){best=q;top=t;}}}
  if(best){body.y=top;body.vy=0;body.grounded=true;body.on=best;}else body.on=null;}
 else body.on=null;
}

// ---------- campaigns ("pohodi") built from art/world-pack-*/levels.json ----------
const THEME_FOES={azak:['sword','shield','akindzija'],rusevine:['sword'],selo:['sword','archer','sword','akindzija'],klisura:['sword','archer','akindzija','palikuca','shield'],suma:['archer','akindzija','sword','palikuca'],manastir:['shield','sword','oklopnik','archer'],tvrdjava:['oklopnik','palikuca','shield','archer','akindzija'],prevoj:['sword','kopljanik','sword','archer','sword','shield']};
export const LEVEL_ZONE=6;
// What each campaign asks before its end banner counts. use: press E beside it; take: walk over it;
// gate: blocks the road until everything before it is done (guarded gates also wait for nearby foes); finish: art by the banner.
const GATE=['cilj-kapija-zatvorena','cilj-kapija-otvorena'],LEVER=['cilj-poluga','cilj-poluga-povucena'];
const GOAL_PLAN={
 selo:{goals:[{kind:'gate',at:.5,art:GATE,h:290,label:'Oslobodi seosku kapiju',guarded:true},{kind:'finish',art:['cilj-bunar-svetli'],h:170,dx:-210}],finish:'Pronađi put do bunara'},
 klisura:{goals:[{kind:'use',at:.4,art:LEVER,h:120,label:'Povuci polugu uz reku',done:'Lanac je popustio. Prolaz uz reku je otvoren.'},{kind:'gate',at:.62,art:GATE,h:290,label:'Otvori prolaz uz reku'}],finish:'Pređi do kraja klisure'},
 suma:{goals:[.25,.5,.75].map(at=>({kind:'use',at,art:['cilj-vilinski-kamen','cilj-vilinski-kamen-budan'],h:150,label:'Probudi vilinske kamenove',glow:'#9fffe0',gy:.5,done:'Kamen se probudio.'})),finish:'Otkrij skriveno svetilište'},
 manastir:{goals:[{kind:'take',at:.58,trap:'samodreza',art:['cilj-relikvija'],h:110,label:'Pronađi carsku knjigu i presudi',glow:'#ffe39a',gy:.8,done:'Knjige starostavne su u tvojim rukama.'}],finish:'Podigni manastirski barjak'},
 tvrdjava:{goals:[{kind:'use',at:.4,art:['cilj-opsadna-sprava','cilj-opsadna-sprava-srusena'],h:160,label:'Onesposobi opsadnu spravu',done:'Sprava je slomljena.',smash:true},{kind:'gate',at:.66,art:GATE,h:290,label:'Otvori tvrđavsku kapiju'}],finish:'Prođi kroz tvrđavu'},
 prevoj:{goals:[],finish:'Prati barjake do Varadina'},
 pecina:{goals:[{kind:'use',at:.55,art:['cilj-kristal','cilj-kristal-svetli'],h:170,label:'Probudi kristal koji pokazuje put do jezera',glow:'#8ff3ff',gy:.5,done:'Kristal je obasjao put do jezer-vode.'}],finish:'Pođi dalje gorom'},
 podrum:{goals:[],finish:'Nađi izlaz iz podruma'},
 mocvara:{goals:[.2,.4,.6,.8].map(at=>({kind:'use',at,art:['cilj-svetiljka','cilj-svetiljka-upaljena'],h:190,label:'Osvetli trag vezirovih konja',glow:'#ffcf7a',gx:.3,gy:.66,done:'Svetiljka gori: trag vodi dalje kroz goru čarnu.'})),finish:'Stigni vezira nakraj gore čarne'},
 rudnik:{goals:[{kind:'use',at:.45,art:LEVER,h:120,label:'Pronađi polugu starog okna',done:'Negde napred zaškripala je rešetka.'},{kind:'gate',at:'end',art:['cilj-rudarski-izlaz-zatvoren','cilj-rudarski-izlaz-otvoren'],h:260,label:'Otvori rudarski izlaz'}],finish:'Izađi iz rudnika'},
 rusevine:{goals:[],finish:'Ukini svadbarinu na Kosovu'},
 reka:{goals:[{kind:'finish',art:['cilj-vodenica'],h:330,dx:-270}],finish:'Stigni do vodenice'},
 urvina:{goals:[],finish:'Popni se do dve jele i bunara'},
 san:{goals:[],finish:'Prođi četiri odaje i probudi se'},
 azak:{goals:[],finish:'Popni se na vrh kule, do sokola'},azdaja:{goals:[],finish:'Izađi iz pećine'}
};
export const goalArt=L=>[...new Set((GOAL_PLAN[L.id]?.goals||[]).flatMap(g=>g.art))];
export const goalFinish=L=>GOAL_PLAN[L.id]?.finish||'Stigni do barjaka na kraju puta';
function makeGoals(L,floorAt,traps=[]){
 const near=(x,gate)=>{for(let d=0;d<2600;d+=40)for(const s of[1,-1]){const q=floorAt(x+s*d);if(q&&(!gate||[-100,120,240,360,460].every(o=>floorAt(x+s*d+o)===q)))return[x+s*d,q.y];}return gate?near(x):null;};
 return(GOAL_PLAN[L.id]?.goals||[]).map((g,i)=>{const T=g.trap&&traps.find(t=>t.kind===g.trap),want=g.kind==='finish'?L.goal.x+g.dx:g.at==='end'?L.goal.x-190:L.width*g.at,spot=T?[T.knjiga,T.y]:g.kind==='finish'?[want,L.goal.y]:near(want,g.kind==='gate');if(!spot)return null;
  return{id:i,kind:g.kind,x:spot[0],y:spot[1],off:g.art[0],on:g.art[1]||null,h:g.h,label:g.label||'',doneText:g.done||'',glow:g.glow||null,gx:g.gx||0,gy:g.gy||.55,guarded:!!g.guarded,smash:!!g.smash,done:g.kind==='finish',t:9};}).filter(Boolean);
}
// ================= pohod layout: rooms read left to right =================
// Ground is solid and rises and falls by stairs and cliffs. Archers wait on towers and watchtowers that Marko has to
// climb (ladders, ledge grabs); chimneys are climbed by jumping wall to wall. Pits are rare and short.
const RISE=24,RUN=46,LOW=660,KAPIJA_DUB=380;
export const BREAK={sanduk:{w:62,h:60,hp:2,solid:true},bure:{w:50,h:68,hp:2,solid:true},cup:{w:40,h:56,hp:1},korpa:{w:54,h:42,hp:1},kovceg:{w:72,h:52,hp:1},kosnica:{w:46,h:58,hp:1},plast:{w:70,h:62,hp:2},tikve:{w:64,h:40,hp:1},stena:{w:66,h:56,hp:3,solid:true},panj:{w:58,h:46,hp:2},crkva:{w:66,h:54,hp:2,solid:true},barut:{w:48,h:62,hp:1},tobolac:{w:40,h:56,hp:1},santa:{w:62,h:58,hp:2,solid:true},vagon:{w:84,h:64,hp:3,solid:true},zid:{w:74,h:205,hp:4,solid:true}};
// each land breaks its own things
export const LAND_CRATES={selo:['kosnica','plast','tikve'],klisura:['stena'],suma:['kosnica','panj'],manastir:['crkva'],tvrdjava:['barut','tobolac'],prevoj:['plast','stena'],pecina:['santa'],podrum:['barut'],mocvara:['panj'],rudnik:['vagon','stena'],oranje:['plast'],urvina:['stena','panj']};
// Marvels from the songs about Marko, one hidden in each land; each one strengthens him for good.
export const CUDA=[
 {id:'sarceva-potkova',name:'Šarčeva potkova',song:'Šarac, Markov verni konj',perk:'Brži trk',land:'selo'},
 {id:'gusle',name:'Gusle',song:'Guslar peva o Marku',perk:'Bes se puni brže',land:'klisura'},
 {id:'orlovo-pero',name:'Orlovo pero',song:'Marko Kraljević i orao',perk:'Drži skok da lebdiš pri padu',land:'suma'},
 {id:'carska-knjiga',name:'Carska knjiga',song:'Uroš i Mrnjavčevići',perk:'+15 zdravlja',land:'manastir'},
 {id:'oceva-sablja',name:'Očeva sablja',song:'Marko Kraljević poznaje očinu sablju',perk:'Laki udarci jači',land:'tvrdjava'},
 {id:'buzdovan',name:'Buzdovan',song:'Marko Kraljević i Vuča dženeral',perk:'Bačen topuz jači',land:'prevoj'},
 {id:'vilino-pero',name:'Vilino pero',song:'Marko Kraljević i vila brodarica',perk:'Ravijojla se brže vraća',land:'pecina'},
 {id:'pehar-vina',name:'Pehar rujnog vina',song:'Marko pije uz ramazan vino',perk:'Čutura prima još jedno vino',land:'podrum'},
 {id:'tri-kese-dukata',name:'Tri kese dukata',song:'Smrt Marka Kraljevića',perk:'Više dukata',land:'rudnik'},
 {id:'kljuc-kule',name:'Ključ Arapovog blaga',song:'Marko Kraljević ukida svadbarinu',perk:'Kovčezi daju duplo',land:'rusevine'},
 {id:'zlatno-ralo',name:'Zlatno ralo',song:'Oranje Marka Kraljevića',perk:'Teški udarci jači',land:'oranje'},
 {id:'sokolovo-pero',name:'Sokolovo pero',song:'Lov Markov s Turcima',perk:'Vazdušni udarci te duže drže u vazduhu',land:'mocvara'},
 {id:'prelomljeno-koplje',name:'Prelomljeno koplje',song:'Smrt Marka Kraljevića',perk:'Juriš se brže hladi',land:'reka'},
 {id:'musina-sablja',name:'Musina sablja',song:'Marko Kraljević i Musa Kesedžija',perk:'Manje primljene štete',land:'kacanik'},
];
// Each land: a string of rooms. Traps (spikes, crumbling planks, swinging logs, falling rocks, rolling barrels, a lever
// gate on a timer), a chase, and in five lands a champion waiting in an arena at the end.
export const RECIPES={
 selo:'uvod flat breg vasar crates stairs+ watch plate spikes stairs- jaruga ledges cellar sirotinja pillars kljuc crates terrace+ flat terrace- watch bedem ledges crates stairs+ logs flat guslar:mir gap spikes crates tajna tower flat trgovac flat boss:kopljanik',
 // Klisura Ibra, by the song (19. 11.): the slava, the chains (okovi), the megdan before the tavern, Đemo chained, and the long
 // way back through the gorge (longer and harder) with the three towns where Marko gives the treasure back
 klisura:'slava okovi boss:djemo okuj uvala terrace+ ladder+ guslar tower chase flat vrati:vucitrn jaruga chimney lift greda crates guslar:odbrana crumble zid stairs+ watch rocks crates vrati:zvecan tower kuke spikes flat bedem sator crates ledges tajna terrace+ logs chimney spikebed flat trgovac guslar:mir vrati:orid',
 suma:'flat jahanje potera watch crates gnezdo logs uvala plate jaruga watch terrace+ ledges cellar spikes kljuc watch kolo stairs+ greda tajna bedem stairs- chimney flat guslar:mir logs crates spikes ledges flat trgovac flat boss:lovac',
 manastir:'flat breg stairs+ flat stairs+ crates tower lever kljuc bedem cellar greda chimney zvona zid samodreza stairs- vreme jaruga ledges lift stairs+ tower flat sirotinja crumble crates tajna guslar:mir logs ledges branik:kaluderi trgovac flat boss:dzelat',
 // Opsednuta tvrđava, by the song (19. 11.): the Marica, the white tower, the long way through the Sultan's siege camp, the sabre
 // in the camp, the Sultan's guard Hasan-aga, the Sultan's tent
 tvrdjava:'marica breg topnica crates belakula tower barrels plate bedem zid chimney^ flat tower lever kljuc crates sator pillars jaruga ladder+ tower flat vreme top barut stairs+ crates tajna guslar:mir tabor logs bedem flat spikes watch trgovac flat boss:oklopnik cador',
 // Pod Varadinom, by the song (19. 11.): Prilep, the road north through the summer fields, Beograd and the Danube, the field
 // under Varadin, the chase of Vuča to his gate, the dungeon and the three loads of treasure. The first break in the road is a
 // ditch a foe can leap (mechanics-test).
 prevoj:'prilep flat breg crates gap watch stairs+ ledges zid jaruga guslar:mir plate terrace- uvala spikes cellar crates tower stairs- arena greda tajna trgovac dunav varadin breg spikes crates flat boss:vuca tamnica blago',
 // Vilinska pećina, by the song (19. 11.): thirst in the black forest, the long way to the cold lake (longer and harder: hooks,
 // more spikes, falling rocks, a second chimney), the sleeping vila, then her toll
 pecina:'zedj terrace- crates crumble greda crates spikebed chimney jaruga ledges terrace+ cellar flat ogledala pillars zid bedem gap tower crumble crates guslar:mir stairs+ rocks tajna kuke spikebed ledges crumble rocks chimney crates jezerce crates ledges spikebed trgovac flat boss:brodarica',
 // Zaboravljeni podrum, by the song (19. 11.): the edict, the wine, the green dolama and the sabre, the hodža and the hadžija, the
 // kolo with the ladies, the megdan with the aga who burns cellars, the cup of twelve oka under the tent
 podrum:'jasak crates stairs- vino greda barrels plate bedem ladder+ kljuc dolama crates spikebed vino:odze jaruga vreme zid chimney crates stairs+ barrels guslar:mir kadune crumble crates tajna ladder+ logs flat tower crates trgovac flat boss:palikuca kupa',
 // Noćna močvara, by the song (19. 11.): the hunt on the green lake, the long chase through the black forest (longer and
 // harder than it was: more reeds with archers, crumbling planks, pillars, a chimney), Šarac at its edge, vezir Murat and his
 // twelve delije in the field
 mocvara:'jezero bridge watch crumble ferry trska bridge crates trska logs kljuc jaruga spikebed watch ledges uvala flat tajna trska bridge pillars ferry watch crates chimney trska guslar:mir vreme bridge spikes crates jaruga ledges logs crumble watch pillars trska spikebed flat trgovac hajka boss:vezir',
 rudnik:'flat ladder+ crates rocks zid lift ledges jaruga tower lever greda chimney cellar teg crumble ladder+ barrels crates branik:rudari guslar:mir crumble flat tajna bedem kuke rocks vreme ledges spikes crates trgovac flat boss:shield',
 // Ruševine na brdu, by the song „Marko Kraljević ukida svadbarinu” (19. 11.): the water Servana, the angry ride down Kosovo, the
 // Arab's courtyard and tent, the megdan before the tent; then up through the ruins after his forty servants, taking the heads
 // of the Kosovo bridegrooms down from the stakes (two groups in the arena, five on the way), the Arab's treasure, the burial,
 // and the four spared servants sent to the four sides as heralds. Longer and harder than before; no cages (not in the song).
 rusevine:'kosovka jezdi avlija boss:prekomorac flat stairs+ ladder+ chimney^ crates kolci crumble greda stairs+ tower flat bedem spikebed zid kolci jaruga kuke ladder+ crates chimney^ logs kljuc kolci terrace+ ladder+ watch trgovac stairs+ guslar:mir rocks kolci tajna crates lift spikebed chimney^ ledges kolci crumble arapblago flat groblje telali',
 reka:'flat crates pogled bridge breg flat branik:selo jaruga watch ferry sator top stairs+ logs bedem kljuc stairs- plate kuke bridge vreme crumble crates ledges watch guslar:mir logs tajna flat mehana spikes crates tower flat trgovac flat boss:sword',
 san:'flat slova flat jabuke flat drenovina flat gusle flat',
 urvina:'flat stairs+ terrace+ ladder+ flat chimney^ ledges stairs+ crumble terrace+ flat tajna jaruga rocks ladder+ gap stairs+ ledges chimney^ flat bridge terrace+ ladder+ crates rocks stairs+ crumble flat chimney^ terrace+ ladder+ ledges stairs+ flat vrh',
 // Vračeva jaruga (Stefan, 15. 11. 2026: „koristi Vrača za novog bosa i novi nivo"): noćna gora puna senki, na kraju Crni vrač
 vracara:'flat breg watch crates uvala terrace+ ledges cellar spikes jaruga kuke crumble greda chimney flat branik:hodocasnici bedem kljuc zid vreme stairs+ tower crates spikebed crates logs rocks tajna guslar:mir ledges crates trgovac flat boss:vrac',
 oranje:'flat plow crates strela sator plow watch plate stairs+ flat stairs- plow crates jaruga ledges stairs+ sator uvala tajna flat guslar:mir spikes crates watch trgovac flat boss:trio',
 // "Marko Kraljević u Azačkoj tamnici": out of the dungeon and up the tower, where the falcon takes his letter to Solun.
 // The climb is the challenge as much as the fight: a shaft, pillars over the abyss, arrow slits, crumbling planks and
 // moving beams, then a guard post, a hidden cellar and the Arab on top of his tower.
 azak:'guslar:mir uspon ivice predah:300 strelnice krunjenje predah straza tajna boss:arapin',
 azdaja:'flat crates stairs+ crumble pillars crates spikebed flat boss:azdaja',
};
// each champion has his own way of fighting (kit) and his own ground: pillars, planks, a ledge with a banner, a tower
export const BOSSES={oklopnik:{name:'Hasan-aga Oklopnik',hp:1980,kit:'hasan',look:'hasan-aga'},akindzija:{name:'Akindžijski beg',hp:1460,kit:'beg',look:'beg'},vuca:{type:'akindzija',name:'Vuča dženeral',hp:1460,kit:'beg',look:'vuca'},palikuca:{name:'Ognjeni aga',hp:1350,kit:'ognjeni',look:'ognjeni-aga'},shield:{name:'Bajraktar sa štitom',hp:1610,kit:'bajraktar',look:'bajraktar'},sword:{name:'Janičarski aga',hp:1400,kit:'janicar',look:'janicarski-aga'},
 arapin:{name:'Arapin',hp:2340,kit:'arapin',scale:1},prekomorac:{type:'dzelat',name:'Arap prekomorac',hp:2300,kit:'dzelat',look:'arap',scale:1},tufekdzija:{name:'Tufekdžija-baša',hp:1250,kit:'basa',scale:1.3,look:'basa'},vezir:{type:'akindzija',name:'Murat vezir',hp:1750,kit:'beg',look:'vezir'},brodarica:{type:'akindzija',name:'Vila brodarica',hp:1650,kit:'beg',look:'brodarica'},lovac:{name:'Lovac-aga',hp:1350,kit:'lovac',type:'sword',look:'lovac-aga'},
 azdaja:{name:'Aždaja',hp:2860,kit:'azdaja',scale:1},dzelat:{name:'Dželat',hp:2030,kit:'dzelat',scale:1},djemo:{name:'Đemo Brđanin',hp:1820,kit:'djemo',scale:1},
 trio:{name:'Tri janičara',hp:830,kit:'trio',type:'sword',scale:1.15,look:'zlatni-janicar'},vrac:{name:'Crni vrač',hp:1700,kit:'vrac',type:'sword',look:'vrac',scale:1.4},kopljanik:{name:'Kopljanik-baša',hp:2000,kit:'kopljanik',scale:1.3,look:'kopljanik-basa'}};
export const POWERS={oganj:{name:'Ognjeni topuz',color:'#ff8a3a'},grom:{name:'Gromovni topuz',color:'#9fd8ff'},vila:{name:'Vilinski topuz',color:'#9fffe0'}};

function seeded(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);h=h||1;return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296;};}
export function buildLayout(L,variant='day'){
 const R=seeded(L.id+'|'+variant),pick=a=>a[Math.floor(R()*a.length)],ri=(a,b)=>Math.floor(a+R()*(b-a+1));
 // the forks draw their sizes from their own dice, so adding one does not reshuffle the rest of the land
 const R2=seeded(L.id+'|raskrsce'),fr=(a,b)=>Math.floor(a+R2()*(b-a+1));
 const platforms=[],ladders=[],breakables=[],spots=[],rewards=[],towers=[],busy=[],plows=[],traps=[],cellars=[],vaults=[],tajne=[],kuke=[],narod=[];let x=0,gy=590,run=null,boss=null,pismo=null;
 const block=(x0,w,top,o={})=>{const q={x:Math.round(x0),y:Math.round(top),w:Math.round(w),h:Math.max(240,840-Math.round(top)),kind:'stone',solid:true,...o};platforms.push(q);return q;};
 // the walkable road; at a cliff the lower floor runs on under the higher one, so its end is hidden
 const ground=len=>{if(run&&run.y===gy&&run.x+run.w===x)run.w+=len;else{let x0=x,w=len;if(run&&run.x+run.w===x){if(gy<run.y)run.w+=50;else{x0-=50;w+=50;}}run=block(x0,w,gy,{ground:true});}x+=len;};
 const loot=()=>{const r=R();return r<.15?{herb:1}:r<.25?{wine:1}:{coins:ri(2,6)};};
 const crate=(bx,kind,o={})=>{const S=BREAK[kind];breakables.push({id:breakables.length,x:Math.round(bx),y:o.y??gy,kind,hp:S.hp,w:S.w,h:S.h,solid:!!S.solid,loot:o.loot||loot()});return S.w;};
 const steps=dir=>{const n=ri(4,7),x0=x,base=gy;busy.push([x0-60,x0+n*RUN+60]);
  if(dir<0){ground(n*RUN);for(let i=0;i<n;i++)block(x0+i*RUN,(n-i)*RUN+40,base-RISE*(i+1),{kind:'step'});gy=base-RISE*n;}
  else{const m=Math.min(n,Math.floor((LOW-base)/RISE));if(m<2)return;for(let i=0;i<m;i++)block(x0-40,(i+1)*RUN+40,base+RISE*(i+1),{kind:'step'});gy=base+RISE*m;run=block(x0-40,m*RUN+40,gy,{ground:true});x+=m*RUN;}};
 // the road never sinks far below the start, so a fall is a pit only where the land has a real gap
 const cliff=d=>{if(gy+d>LOW)return;busy.push([x-60,x+60]);gy+=d;};
 // a slope instead of steps (Stefan, 13. 11.: hills and hollows): the road climbs (d<0) or sinks (d>0) along a ramp that lies
 // on the lower floor. The ramp is a platform with `surf` (its top every 10 px, eased at both ends), as in the greybox.
 const ramp=d=>{const L=Math.round(Math.abs(d)*3.6/10)*10,n=L/10,x0=x,from=gy,to=gy+d,S=[];for(let i=0;i<=n;i++){const k=i/n,e=k*k*(3-2*k);S.push(Math.round(from+(to-from)*e));}
  if(d>0){gy=to;ground(L);}else{ground(L);gy=to;}
  platforms.push({x:x0,y:Math.min(from,to),w:L,h:Math.abs(d)+40,kind:'stone',surf:S,sx:10,noCling:true,padina:true,lo:Math.max(from,to)});busy.push([x0-40,x0+L+40]);};
 const room={
  flat(){const len=ri(440,620),x0=x;ground(len);spots.push({x:x0+len*.55,y:gy});if(R()<.5)crate(x0+len*.2,pick(['cup','korpa','sanduk','cup']));},
  arena(){const len=ri(760,880),x0=x;ground(len);spots.push({x:x0+len*.35,y:gy},{x:x0+len*.68,y:gy});},
  crates(){const len=ri(380,480),x0=x;ground(len);let bx=x0+80;const own=LAND_CRATES[L.id]||[];for(let i=ri(2,4);i>0;i--)bx+=crate(bx,pick(['sanduk','cup','bure','korpa','cup','sanduk',...own,...own]))+ri(16,44);if(R()<.6)spots.push({x:x0+len-70,y:gy});},
  'stairs+'(){steps(-1);ground(ri(160,240));},
  'stairs-'(){steps(1);ground(ri(160,240));},
  'terrace+'(){cliff(-ri(80,104));const x0=x,len=ri(300,420);ground(len);spots.push({x:x0+len*.6,y:gy});},
  'terrace-'(){cliff(ri(80,104));ground(ri(300,400));},
  drop(){cliff(ri(150,230));ground(ri(320,420));},
  'ladder+'(){ground(ri(130,170));const h=ri(190,250),cx=x;cliff(-h);ladders.push({x:cx-24,top:gy,bottom:gy+h,side:1});const x0=x,len=ri(320,420);ground(len);spots.push({x:x0+110,y:gy,perch:true});},
  tower(){ground(ri(160,220));const H=ri(200,240),w=ri(160,190),tx=x;block(tx,w,gy-H,{tower:true});ladders.push({x:tx-22,top:gy-H,bottom:gy,side:1});spots.push({x:tx+w*.6,y:gy-H,perch:true});if(R()<.5)rewards.push({x:tx+w*.3,y:gy-H,prio:1});busy.push([tx-90,tx+w+60]);ground(w);ground(ri(200,280));},
  watch(){const x0=x,len=ri(400,460);ground(len);const cx=x0+len*.55,top=gy-ri(220,245);platforms.push({x:Math.round(cx-85),y:top,w:170,h:18,kind:'deck'});ladders.push({x:Math.round(cx-62),top,bottom:gy,side:0});towers.push({kind:'watch',x:Math.round(cx),top,base:gy});spots.push({x:cx+30,y:top,perch:true});busy.push([cx-130,cx+130]);},
  // an open shaft above the road: jump in, climb wall to wall, a reward waits on top
  chimney(){const x0=x,len=ri(520,600);ground(len);const aw=ri(100,120),gap=ri(150,162),bw=ri(150,180),ax=x0+ri(100,140),top=gy-ri(420,470),low=gy-150;
   block(ax,aw,top,{hang:true,h:low-top});block(ax+aw+gap,bw,top-20,{hang:true,h:low-top+20});rewards.push({x:ax+aw+gap+bw/2,y:top-20,prio:3});busy.push([ax-40,ax+aw+gap+bw+40]);},
  // the road itself climbs: walk under the hanging wall, jump wall to wall, go on from the top of the tower
  'chimney^'(){ground(ri(150,200));const aw=ri(100,120),gap=ri(150,162),bw=ri(180,220),ax=x,H=ri(330,370);
   block(ax,aw,gy-H,{hang:true,h:H-150});ground(aw+gap+bw);const b=block(x-bw,bw,gy-H-20,{tower:true,ground:true});busy.push([ax-40,x+40]);rewards.push({x:b.x+bw*.4,y:b.y,prio:2});gy=b.y;run=null;},
  ledges(){const x0=x,len=ri(480,560);ground(len);const d=R()<.5?1:-1;let px=d>0?x0+60:x0+len-200;for(let i=1;i<=3;i++){platforms.push({x:Math.round(px),y:gy-110*i,w:140,h:18,kind:'plank'});if(i<3)px+=d*ri(150,170);}rewards.push({x:px+70,y:gy-330,prio:2});busy.push([x0,x0+len]);},
  pillars(){const x0=x,len=ri(460,540);ground(len);for(const k of[.3,.68]){const pw=ri(70,90),ph=ri(60,90);block(x0+len*k,pw,gy-ph,{pillar:true});}busy.push([x0+len*.25,x0+len*.8]);spots.push({x:x0+len*.5,y:gy});},
  gap(){busy.push([x-40,x+200]);x+=ri(130,165);run=null;ground(ri(260,340));},
  bridge(){const w=ri(280,340);busy.push([x-40,x+w+40]);platforms.push({x:x-10,y:gy,w:w+20,h:18,kind:'plank',bridge:true});x+=w;run=null;ground(ri(260,340));},
  // Marko's own team waits at the head of the stretch; he plows it to the boundary stone, and there the janissaries meet him
  plow(){const x0=x,len=ri(1300,1420);ground(len);plows.push({x:x0+260,y:gy,x1:x0+len-560});busy.push([x0,x0+len]);},
  // sharpened stakes across the road: jump them, or knock a janissary onto them
  spikes(){const x0=x,len=ri(440,520);ground(len);const w=ri(90,130),sx=Math.round(x0+len*.45);traps.push({kind:'spikes',x:sx,w,y:gy});busy.push([sx-30,sx+w+30]);spots.push({x:x0+len*.85,y:gy});},
  // planks over a pit that give way a moment after Marko steps on them
  crumble(){const w=ri(300,360),n=3,x0=x;busy.push([x-40,x+w+40]);for(let i=0;i<n;i++){const seg=(w-20)/n;platforms.push({x:Math.round(x0+10+i*seg+5),y:gy,w:Math.round(seg-10),h:18,kind:'plank',crumble:true});}x+=w;run=null;ground(ri(260,340));},
  // a log hung on two chains swings across the road
  logs(){const x0=x,len=ri(720,780);ground(len);const beam=[Math.round(x0+40),Math.round(x0+len-40)],ph=R()*6.28;for(const [k,o] of[[.3,0],[.7,Math.PI]])traps.push({kind:'log',x:Math.round(x0+len*k),y:gy,pivot:gy-330,arm:240,amp:.85,phase:ph+o,beam});busy.push([x0,x0+len]);},
  // rocks fall from the cliffs; a shadow on the ground warns where
  rocks(){const x0=x,len=ri(560,660);ground(len);traps.push({kind:'rocks',x0:x0+70,x1:x0+len-70,y:gy,every:1.05});spots.push({x:x0+len*.5,y:gy});},
  // barrels roll down from above: jump them or smash them with a heavy blow
  barrels(){steps(-1);const x0=x;ground(420);traps.push({kind:'barrels',x:x0+380,y:gy,every:2.3});spots.push({x:x0+300,y:gy});},
  // pull the lever, then run: the gate stays open only a few heartbeats
  lever(){const x0=x,len=ri(760,840);ground(len);traps.push({kind:'timed',lever:{x:x0+90,y:gy},gate:{x:x0+len-90,y:gy},time:5.2});block(x0+len*.38,80,gy-80,{pillar:true});traps.push({kind:'spikes',x:Math.round(x0+len*.6),w:90,y:gy});ground(KAPIJA_DUB);busy.push([x0,x0+len+KAPIJA_DUB]);},
  // a boulder (or an avalanche in the snow) rolls after Marko down a course that ends at a ravine
  chase(){const x0=x;ground(360);block(x,80,gy-70,{pillar:true});ground(380);const sx=x;traps.push({kind:'spikes',x:sx+120,w:100,y:gy});ground(420);block(x+60,80,gy-80,{pillar:true});ground(380);const rx=x;busy.push([x0,rx+200]);x+=ri(150,165);run=null;ground(360);traps.push({kind:'boulder',trigger:x0+80,x0,end:rx,y:gy,snow:!!L.zimski});},
  // a heavy iron-bound crate and a stone plate: the gate stays open only while something weighs the plate down
  plate(){const x0=x,len=ri(760,840);ground(len);const bx=x0+150,px=x0+Math.round(len*.52),gx=x0+len-110;platforms.push({x:bx,y:gy-76,w:76,h:76,kind:'teret',solid:true,push:true});traps.push({kind:'plate',x:px,w:84,y:gy,gate:{x:gx,y:gy},vault:vaults.length});vaults.push({door:{x:gx,y:gy}});busy.push([x0,x0+len]);},
  // a cracked wall closes the road: too tall to jump, only heavy blows (K) bring it down; a chest waits behind it
  zid(){const x0=x,len=ri(560,640);ground(len);const wx=x0+Math.round(len*.5);crate(wx,'zid',{loot:{coins:ri(6,10)}});crate(wx+170,'kovceg',{loot:{coins:ri(18,26)}});busy.push([x0,x0+len]);spots.push({x:x0+140,y:gy});},
  // a treasury tower beside the road: its iron-bound door opens only with the key the keeper carries
  kljuc(){const x0=x,len=ri(760,840);ground(len);const dx=x0+Math.round(len*.64),kx=x0+Math.round(len*.3);traps.push({kind:'keydoor',x:dx,y:gy,gate:{x:dx,y:gy},vault:vaults.length,keeper:{x:kx,y:gy}});vaults.push({door:{x:dx,y:gy},key:true});spots.push({x:kx,y:gy});busy.push([x0,x0+len]);},
  // a Turkish tent: Ottomans come out of it while Marko is near, until he tears it down
  topnica(){const x0=x,len=1560;ground(len);traps.push({kind:'topnica',x:x0+190,y:gy,id:traps.length+1,face:1});busy.push([x0,x0+len]);},
  top(){const x0=x,len=ri(1040,1120);ground(len);traps.push({kind:'top',x:x0+len-130,y:gy,face:-1});platforms.push({x:Math.round(x0+len*.4),y:gy-58,w:58,h:58,kind:'teret',solid:true});busy.push([x0+len-300,x0+len]);},
  // a land with its own verse (L.stih) gives it to its quiet guslar; the others sing what game.js knows of their land
  // branik (15. 11.): a wide flat field where Marko defends a group of people against four bands (game.js, updateBranik)
  branik(arg){const x0=x,len=ri(1500,1560);ground(len);traps.push({kind:'branik',who:arg||'putnici',x:x0+Math.round(len*.5),y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  guslar(arg){const big=arg==='odbrana',x0=x,len=big?ri(1500,1560):ri(1100,1180);ground(len);const g={kind:'guslar',x:x0+Math.round(len*(big?.5:.4)),y:gy,x0,x1:x0+len,mir:arg==='mir',odbrana:big};
   if(L.stih&&g.mir)Object.assign(g,{state:'ceka',hp:100,stih:L.stih});traps.push(g);busy.push([x0,x0+len]);},
  gnezdo(){const x0=x,len=ri(920,980);ground(len);traps.push({kind:'gnezdo',x:x0+Math.round(len*.5),y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  // the falcon with a broken wing in the reeds; the reeds where archers lie hidden; a barrel of Ramadan wine
  soko(){const x0=x,len=ri(900,960);ground(len);traps.push({kind:'soko',x:x0+Math.round(len*.42),y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  // the poor by the road: an old woman and an orphan; a quiet room, no Turks in it
  // the dream cave: four chambers, each a memory of a song, each shut by a gate until its riddle is answered
  slova(){const x0=x,len=1050;ground(len);const g=['М','Н','В'],xs=[x0+380,x0+560,x0+740];traps.push({kind:'red',title:'OČINA SABLJA',objs:xs.map((ox,i)=>({x:ox,y:gy,glyph:g[i],h:150})),order:[1,2,0],tablet:{x:x0+160,y:gy},gate:{x:x0+len-50,y:gy},
    clue:'„Na sablji su tri slova rišćanska: jedno slovo Novaka kovača, drugo slovo Vukašina kralja, treće slovo Kraljevića Marka.” Kucni topuzom u kamenove onim redom kojim je sablja išla iz ruke u ruku.',hint:'Tri slova: kovač, kralj, pa sin.',wrong:'SABLJA NIJE TAKO IŠLA',win:'Novak je skova, Vukašin je nosi, Marko je poznade. Odaja se otvara.'});busy.push([x0,x0+len]);},
  jabuke(){const x0=x,len=1500;ground(len);const objs=[];for(let i=0;i<3;i++){objs.push({x:x0+340+i*190,y:gy,sym:'jabuka',h:70});objs.push({x:x0+435+i*190,y:gy,sym:'prsten',h:70});}
   ['МАРКО','ЈАНКО','ПАВЛЕ'].forEach((n,i)=>objs.push({x:x0+990+i*150,y:gy,glyph:n,small:true,h:150}));
   traps.push({kind:'red',title:'MUDRA DEVOJKA',objs,order:[8],tablet:{x:x0+160,y:gy},gate:{x:x0+len-50,y:gy},
    clue:'„Isprosi je Kraljeviću Marko, a preprosi vojevoda Janko, prsten dao Ustupčiću Pavle.” Tri prosca položiše tri zlatne jabuke i tri zlatna prstena, a sirota devojka reče: „Jabuka je dečina zabava, a prsten je junačka belega.” Kucni u ono za čim bi mudra devojka pošla.',hint:'Ni jabuka ni prsten. Za kim je pošla?',wrong:'OBE BIH TI ODSEKAO RUKE',win:'„Ja ću poći za Ustupčić-Pavla.” Nije se mašila ni jabuke ni prstena. Odaja se otvara.'});busy.push([x0,x0+len]);},
  drenovina(){const x0=x,len=1250;ground(len);platforms.push({x:x0+330,y:gy-130,w:130,h:18,kind:'plank'},{x:x0+520,y:gy-250,w:130,h:18,kind:'plank'},{x:x0+710,y:gy-370,w:130,h:18,kind:'plank'},{x:x0+900,y:gy-250,w:130,h:18,kind:'plank'});
   traps.push({kind:'dren',title:'SUVA DRENOVINA',cups:[{x:x0+395,y:gy-130},{x:x0+775,y:gy-370},{x:x0+965,y:gy-250}],dren:{x:x0+len-260,y:gy},tablet:{x:x0+160,y:gy},gate:{x:x0+len-50,y:gy},
    clue:'„Donesi mi suve drenovine sa tavana od devet godina, da ogledam može li što biti.” Tri godine tamnice slomile su mu snagu. „Sjede Marko tri mjeseca dana, dok je život malo povratio”, uz vino i ovnujsko meso. Tek tada iz stegnutog drveta dve kaplje vode iskočiše.',hint:'Stegni suvu drenovinu (drži K). Ako voda ne udari, snaga se još nije vratila.'});busy.push([x0,x0+len]);},
  gusle(){const x0=x,len=1300;ground(len);const seq=[];for(let i=0;i<7;i++){let n=Math.floor(R()*4);if(i&&n===seq[i-1])n=(n+1)%4;seq.push(n);}
   traps.push({kind:'melodija',title:'GUSLE JAVOROVE',objs:[0,1,2,3].map(i=>({x:x0+470+i*170,y:gy})),seq,gusle:{x:x0+290,y:gy},tablet:{x:x0+130,y:gy},gate:{x:x0+len-50,y:gy},
    clue:'„A pred Markom vila Ravijojla, u ruke joj gusli javorove: same gude, same udaraju.” Slušaj šta gusle sviraju, pa istim redom kucni u četiri kamena. Triput će zagusti, svaki put duže.',hint:'Ponovi melodiju gusala na četiri kamena.'});busy.push([x0,x0+len]);},
  // "Marko Kraljević i vila": Šarac waits, then a long clear run after Ravijojla with fallen trunks to leap
  // „Marko Kraljević ukida svadbarinu”: the Kosovo maiden, grey with waiting, by the water at the start (game.js: kosovka)
  kosovka(){const x0=x,y=gy,D=34,rl=Math.round(D*3.6/10)*10;ground(560);const r0=x;ramp(D);ground(240);const r1=x;ramp(-D);ground(1250);
   traps.push({kind:'kosovka',x0,x1:x,y,sarac0:r0-130,dev:r1+rl+330,voda:[r0+Math.round(rl*.3),r1+rl-Math.round(rl*.3)],dno:y+D,nodecor:[[x0+300,x]]});busy.push([x0-40,x]);},
  // „krenu Šarca, ode niz Kosovo”: the long angry ride, the guard who sees him coming (game.js: jezdi)
  jezdi(){const x0=x,len=4200;ground(len);traps.push({kind:'jezdi',x0,x1:x0+len,y:gy,straza:x0+len-380});busy.push([x0+len-700,x0+len]);},
  // the green courtyard round the Arab's tent: the gate the servants come out of, where Marko dismounts, the tent (game.js: avlija)
  avlija(){const x0=x,len=2500;ground(len);traps.push({kind:'avlija',x0,x1:x0+len,y:gy,kapija:x0+520,sjahi:x0+1180,c:x0+1820,nodecor:[[x0+300,x0+len]]});busy.push([x0+260,x0+len]);},
  // a stretch of the courtyard fence with the heads of the Kosovo bridegrooms on the stakes („sva avlija glavam’ nakićena”)
  kolci(){const x0=x,len=ri(600,660);ground(len);traps.push({kind:'kolci',x:x0+Math.round(len*.5),x0,x1:x0+len,y:gy,nodecor:[[x0+40,x0+len-40]]});busy.push([x0+40,x0+len-40]);},
  // „Arapovo blago pokupio”
  arapblago(){const x0=x,len=760;ground(len);traps.push({kind:'arapblago',x:x0+400,x0,x1:x0+len,y:gy,nodecor:[[x0+150,x0+len-100]]});busy.push([x0+150,x0+len-100]);},
  // „pa je glave sahranio lepo, da j’ ne kljuju orli i gavrani”
  groblje(){const x0=x,len=1700;ground(len);traps.push({kind:'groblje',x0,x1:x0+len,y:gy,c:x0+700,ograda:x0+1330,nodecor:[[x0+100,x0+len]]});busy.push([x0+60,x0+len]);},
  // the crossroads: the four spared servants go to the four sides, and all Kosovo comes out, great and small
  telali(){const x0=x,len=2300;ground(len);traps.push({kind:'telali',x0,x1:x0+len,y:gy,c:x0+820,nodecor:[[x0+100,x0+len]]});busy.push([x0+60,x0+len]);},
  // „Marko Kraljević i Vuča dženeral”: the camp under Varadin, the katane in two waves, Miloš out of the dungeon (game.js: varadin)
  varadin(){const x0=x,len=3400;ground(len);const T={kind:'varadin',x0,x1:x0+len,y:gy,logor:x0+900,nodecor:[[x0+500,x0+1500],[x0+len-1000,x0+len]]};traps.push(T);busy.push([x0-40,x0+len]);
   // the walls of Varadin at the end of the field (D99 prop-bedem-stepenice, mirrored, 330 high; prop-bedem-kula 430 high): solid, under the painting
   // whoever walks the top stands 24 px below the gap between the merlons: the merlons are drawn again over him (drawBedemiNapred)
   const ZH=330,zw=Math.round(1307*ZH/780),L=x0+len-650-zw/2,top=gy-Math.round(ZH*655/780)+24,n=12,rise=(gy-top)/n,a=L+zw*.10,b=L+zw*.64;
   const KH=430,kw=Math.round(604*KH/936),kx=L+zw-26,ktop=gy-Math.round(KH*830/936)+24;   // the tower overlaps the wall: no gap
   for(let i=0;i<n;i++){const sx=a+(b-a)*i/n;block(sx,kx+14-sx,Math.round(gy-rise*(i+1)),{kind:'step',slika:true});}
   block(kx+14,kw-28,ktop,{kind:'step',slika:true});
   T.zid={x:L+zw/2,h:ZH};T.kula={x:kx+kw/2,h:KH};rewards.push({x:kx+kw/2,y:ktop,prio:2});spots.push({x:L+zw*.82,y:top,perch:true});},
  // ===== „Marko Kraljević i Đemo Brđanin” (Klisura Ibra): what the song has before and after the chains (19. 11.) =====
  // the slava at Prilep: the long table with the guests, the old mother who will not have him carry arms, Šarac saddled
  slava(){const x0=x,len=2000;ground(len);traps.push({kind:'slava',x0,x1:x0+len,y:gy,sofra:x0+820,majka:x0+1430,sarac:x0+1700,nodecor:[[x0,x0+len]]});busy.push([x0-40,x0+len]);},
  // past the megdan before the tavern: Đemo in his own chains, and Marko sits down to the wine
  okuj(){const x0=x,len=1300;ground(len);traps.push({kind:'okuj',x0,x1:x0+len,y:gy,c:x0+560,nodecor:[[x0+200,x0+1000]]});busy.push([x0-40,x0+len]);},
  // the way back: at Vučitrn, at Zvečan and at Orid the lords offer three loads to have Đemo hanged, and Marko gives them back
  // the three they paid; at Orid the gallows and the fish for the slava
  vrati(arg){const x0=x,or=arg==='orid',len=or?2600:1300;ground(len);traps.push({kind:'vrati',grad:arg,x0,x1:x0+len,y:gy,c:x0+560,...(or?{vjesala:x0+1300,ribe:x0+2050}:{}),nodecor:[[x0+150,x0+len-150]]});busy.push([x0-40,x0+len]);},
  // ===== „Marko Kraljević i vila brodarica” (Vilinska pećina): the rooms of the song, in its order (19. 11.) =====
  // the dry black forest: Marko rides in on Šarac, the wineskin empty; he curses the forest and the vila answers out of it
  zedj(){const x0=x,len=1500;ground(len);traps.push({kind:'zedj',x0,x1:x0+len,y:gy,marko:x0+560,nodecor:[[x0+200,x0+1000]]});busy.push([x0-40,x0+len]);},
  // the cold lake: the bank where Marko drinks and waters Šarac, then the ford past the boat where the vila brodarica sleeps
  // (the water is drawn before whoever wades it), and the far bank
  jezerce(){const x0=x,y=gy,D=44,rl=Math.round(D*3.6/10)*10;ground(1100);const r0=x;ramp(D);ground(1000);const r1=x;ramp(-D);ground(700);
   traps.push({kind:'jezerce',x0,x1:x,y,pije:r0-30,cun:Math.round((r0+r1+rl)/2)+60,voda:[r0+Math.round(rl*.3),r1+rl-Math.round(rl*.3)],dno:y+D,nodecor:[[x0,x]]});busy.push([x0-40,x]);},
  // ===== „Lov Markov s Turcima” (Noćna močvara): the rooms of the song, in its order (19. 11.) =====
  // the green lake in the forest: the bank with vezir Murat, his twelve delije and the green fir, then a ford through the lake
  // (the water is drawn before whoever wades it) and the far bank. Marko's falcon falls under the fir: the `soko` trap is here.
  jezero(){const x0=x,y=gy,D=44,rl=Math.round(D*3.6/10)*10;ground(1250);const r0=x;ramp(D);ground(900);const r1=x;ramp(-D);ground(700);
   traps.push({kind:'jezero',x0,x1:x,y,marko:x0+560,vezir:x0+700,jela:x0+768,voda:[r0+Math.round(rl*.3),r1+rl-Math.round(rl*.3)],dno:y+D,nodecor:[[x0,x]]});
   traps.push({kind:'soko',x:x0+806,y,x0:x0+500,x1:x0+1250});busy.push([x0-40,x]);},
  // the edge of the black forest: Šarac waits; „tada skoči Šarcu na ramena, pak poćera preko gore čarne” (game.js: hajka)
  hajka(){const x0=x,len=3000;ground(len);traps.push({kind:'hajka',x0,x1:x0+len,y:gy,sarac:x0+300,nodecor:[[x0+120,x0+520]]});busy.push([x0,x0+600]);},
  // ===== „Marko pije uz ramazan vino” (Zaboravljeni podrum): the rooms of the song, in its order (19. 11.) =====
  // the Sultan's crier reads the edict before its board: no wine in Ramadan, no green dolamas, no studded sabres, no kolo with the ladies
  jasak(){const x0=x,len=1500;ground(len);traps.push({kind:'jasak',x0,x1:x0+len,y:gy,telal:x0+640,tabla:x0+800,nodecor:[[x0+380,x0+1100]]});busy.push([x0-40,x0+len]);},
  // the tailor's stand with the green dolama and the rack of seized sabres under chain and seal
  dolama(){const x0=x,len=1300;ground(len);traps.push({kind:'dolama',x0,x1:x0+len,y:gy,stalak:x0+520,sablje:x0+860,nodecor:[[x0+300,x0+1080]]});busy.push([x0,x0+len]);},
  // the ladies dance the kolo in a hall of the cellar
  kadune(){const x0=x,len=1500;ground(len);traps.push({kind:'kadune',x0,x1:x0+len,y:gy,c:x0+760,nodecor:[[x0+360,x0+1160]]});busy.push([x0,x0+len]);},
  // past the megdan Marko drinks under his tent, the cup of twelve oka before him; the two young čauši come (game.js: kupa)
  kupa(){const x0=x,len=1900;ground(len);traps.push({kind:'kupa',x0,x1:x0+len,y:gy,c:x0+900,nodecor:[[x0,x0+len]]});busy.push([x0-40,x0+len]);},
  // ===== „Marko Kraljević poznaje očinu sablju” (Opsednuta tvrđava): the rooms of the song, in its order (19. 11.) =====
  // The Marica at dawn: the Turkish girl whitens linen, the water runs muddy and bloody. A ford (a hollow full of water, drawn in
  // front of whoever wades it) and on the far bank the grave of the wounded hero her brother killed for his sabre. No foe here.
  marica(){const x0=x,y=gy,D=46,rl=Math.round(D*3.6/10)*10;ground(820);const r0=x;ramp(D);ground(520);const r1=x;ramp(-D);ground(900);
   traps.push({kind:'marica',x0,x1:x,y,devojka:r0-58,platno:x0+470,voda:[r0+Math.round(rl*.3),r1+rl-Math.round(rl*.3)],dno:y+D,grob:r1+rl+330,nodecor:[[x0,x]]});
   pismo={x:r1+rl+520,y:y-44};busy.push([x0-40,x]);},
  // Mustaf-aga's white tower („pa on ode dvoru bijelome”): painted, with a balcony two men high and a ladder leaning on it; the
  // dead hero's belt of ducats lies up there, and the aga's men keep the door
  belakula(){const x0=x,len=1500,cx=x0+760,by=gy-282;ground(len);platforms.push({x:cx-94,y:by,w:188,h:16,kind:'balkon'});ladders.push({x:cx-124,top:by,bottom:gy,side:1});
   crate(cx+34,'kovceg',{y:by,loot:{coins:30}});Object.assign(breakables[breakables.length-1],{cemer:true});
   traps.push({kind:'belakula',x0,x1:x0+len,y:gy,cx,by,nodecor:[[x0+320,x0+len-280]]});spots.push({x:x0+330,y:gy},{x:x0+len-230,y:gy});busy.push([x0+220,x0+len-160]);},
  // the Sultan's camp: the sabre goes from hand to hand and will not leave its scabbard; in Marko's hand it draws itself, and
  // Mustaf-aga asks for it back (game.js: tabor). The three who tried it and the aga himself are set there by makeLevel.
  tabor(){const x0=x,len=2700;ground(len);traps.push({kind:'tabor',x0,x1:x0+len,y:gy,krug:x0+1180,mujo:x0+1500,nodecor:[[x0+420,x0+2300]]});busy.push([x0-40,x0+len]);},
  // the Sultan's tent, past the megdan: „u čizmama sjede na serdžadu … dok doćera cara do duvara” (game.js: cador)
  cador(){const x0=x,len=1800;ground(len);traps.push({kind:'cador',x0,x1:x0+len,y:gy,c:x0+880,nodecor:[[x0,x0+len]]});busy.push([x0-40,x0+len]);},
  // ===== „Marko Kraljević i Vuča dženeral” (Pod Varadinom): the rooms of the song, in its order (19. 11.) =====
  // Prilep on a Sunday: the white church and its bell, the knjigonoša with Miloš's letter (the land's scroll lies by him),
  // then Marko's tower and four stones to strike in the order he armed himself; the gate of Prilep opens. No foe here.
  prilep(){const x0=x,len=3450;ground(len);const kx=x0+1700;
   traps.push({kind:'prilep',x0,x1:x0+len,y:gy,crkva:x0+560,kula:kx,nodecor:[[x0,x0+len]]});
   narod.push({k:'putnica',x:x0-300,y:gy},{k:'zvoni',x:x0+230,y:gy},{k:'posta',x:x0+930,y:gy,face:-1},{k:'starica',x:x0+1090,y:gy,face:-1},{k:'seljanka',x:x0+1230,y:gy,face:-1},{k:'decak',x:x0+1360,y:gy,face:-1});
   pismo={x:x0+990,y:gy-44};crate(kx+345,'bure',{loot:{wine:1}});
   traps.push({kind:'red',title:'OPREMA ZA MEGDAN',objs:['ТОПУЗ','САБЉА','ТУЛУМ','КОПЉЕ'].map((g,i)=>({x:kx+640+i*160,y:gy,glyph:g,small:true,h:130})),order:[1,3,2,0],tablet:{x:kx+480,y:gy},gate:{x:x0+len-480,y:gy},
    clue:'„Pa pripasa sablju okovanu, i prigrnu ćurak od kurjaka; pa uzimlje koplje ubojito, pa se spušta u podrume Šarcu; pa natoči tuluminu vina, objesi je o unkaš Šarinu, s desne strane tešku topuzinu, da ne kriva ni tamo ni amo.” Kucni topuzom u kamenove onim redom kojim se Marko opremao za megdan.',
    hint:'Kucni u četiri kamena redom kojim se Marko opremao. Zapis je kod kule.',wrong:'NIJE SE TAKO OPREMAO',win:'Sablja, koplje, tulum vina i teška topuzina: Marko je opremljen za megdan. Kapija Prilepa se otvara.'});
   busy.push([x0-40,x0+len]);},
  // Beograd and the Danube: the tavern where he „uvrati se, te se napi vina”, Šarac tied before it, the bank with the dock and
  // the fisherman, the ferry moored on the far side. The river is a hollow (two slopes and a bed) filled with water in front of
  // whoever is in it: Šarac wades it up to his belly. On foot nobody crosses (game.js: dunav).
  dunav(){const x0=x,y=gy,D=72,rl=Math.round(D*3.6/10)*10;ground(1400);const r0=x;ramp(D);ground(1000);const r1=x;ramp(-D);ground(240);
   traps.push({kind:'dunav',x0,x1:x,y,kuca:x0+360,sto:x0+215,sarac:x0+655,obala:r0,voda:[r0+Math.round(rl*.26),r1+rl-Math.round(rl*.26)],dno:y+D,skela:r1-190,nodecor:[[x0,x]]});
   narod.push({k:'trgovac',x:x0+60,y},{k:'starac',x:x0+1010,y},{k:'ribar',x:r0-60,y,face:1});busy.push([x0-40,x]);},
  // the dungeon of Varadin in the town wall by the road: a barred arch, „voda do koljena, a junačke kosti do ramena”. The
  // three voivodes stand behind the bars until Vuča has fallen and Marko opens it with his keys; the land's marvel lies in the
  // cell and is kept out of reach until then (game.js: tamnica)
  tamnica(){const x0=x,len=1500,c=x0+760;ground(len);rewards.push({x:c-60,y:gy,prio:5});
   traps.push({kind:'tamnica',x0,x1:x0+len,y:gy,c,w:372,nodecor:[[x0,x0+len]]});busy.push([x0-40,x0+len]);},
  // „i podaj im tri tovara blaga”: the ransom of Vuča and Velimir stands by the road to the last banner
  blago(){const x0=x,len=1300;ground(len);for(const k of[820,980,1140]){crate(x0+k,'kovceg',{loot:{coins:40}});Object.assign(breakables[breakables.length-1],{tovar:true,w:88,h:76});}
   traps.push({kind:'blago',x0,x1:x0+len,y:gy,karuce:x0+345,nodecor:[[x0,x0+len]]});narod.push({k:'gradjanin',x:x0+670,y:gy,face:1},{k:'klice',x:x0+len-50,y:gy,face:-1});busy.push([x0-40,x0+len]);},
  // „Marko Kraljević i Filip Madžarin”: the new tavern in Karlovac, Šarac tied at the door; Filip comes after the cup (game.js: mehana)
  mehana(){const x0=x,len=2400;ground(len);traps.push({kind:'mehana',x0,x1:x0+len,y:gy,kuca:x0+1150,sto:x0+1430,sarac:x0+1700,nodecor:[[x0+700,x0+1950]]});busy.push([x0-40,x0+len]);},
  // „Marko Kraljević i Đemo Brđanin”: Marko led in chains past three gallows (Orid, Vučitrn, Zvečan) to Janja's tavern (game.js: okovi)
  okovi(){const x0=x,len=4200;ground(len);traps.push({kind:'okovi',x0,x1:x0+len,y:gy,stanice:[x0+1100,x0+1950,x0+2800],mehana:x0+3750,nodecor:[[x0+940,x0+1440],[x0+1790,x0+2290],[x0+2640,x0+3140],[x0+3450,x0+4100]]});busy.push([x0-40,x0+len]);},
  // the white church of Samodreža: the books of old before it, and the yard around which the king chases his son (game.js)
  samodreza(){const x0=x,len=2100;ground(len);traps.push({kind:'samodreza',x0,x1:x0+len,y:gy,crkva:x0+1150,knjiga:x0+520,gate:{x:x0+len-40,y:gy},nodecor:[[x0+840,x0+1460]]});busy.push([x0-40,x0+len]);},
  // the horse fair in Kosovsko selo: four horses, one of them the scabby piebald foal that will be Šarac (game.js: vašar)
  // the quiet road into Kosovsko selo (18. 11.): no foe; a mother with her child and an old man greet Marko while the guslar
  // tells where he is (game.js: seljani). No random draw here, so the land after it is laid out as it was, 900 further on.
  uvod(){const x0=x,len=900;ground(len);traps.push({kind:'seljani',x0,x1:x0+len,y:gy,ljudi:[{x:x0-170,k:'putnica'},{x:x0+440,k:'starac'}]});},
  vasar(){const x0=x,len=1500;ground(len);traps.push({kind:'vasar',x0,x1:x0+len,y:gy,cuvar:x0+190,konji:[x0+350,x0+530,x0+710,x0+880],gate:{x:x0+len-40,y:gy}});busy.push([x0-40,x0+len]);},
  // „Marko Kraljević i vila”: the two sworn brothers ride over Miroč side by side; the song, the arrows and the dismount (game.js)
  // 18. 11.: the ride lasts as long as its verses (fifty seconds at a walk), then the song: 12400 instead of 5200, nine trunks to leap
  jahanje(){const x0=x,len=12400;ground(len);traps.push({kind:'jahanje',x0,x1:x0+len,y:gy,logs:[700,1700,2700,3700,4700,5700,6700,7700,8700].map(d=>x0+d)});busy.push([x0-40,x0+len]);},
  potera(){const x0=x,len=4300;ground(len);const bars=[];for(let bx=x0+950;bx<x0+len-950;bx+=ri(440,580))bars.push(bx);traps.push({kind:'potera',x0,x1:x0+len,y:gy,sx:x0+280,bars,gate:{x:x0+len-50,y:gy}});busy.push([x0,x0+len]);},
  // the top of Urvina: two firs and the well, Šarac, the stone where the sabre breaks, and the cliff over the sea
  vrh(){const x0=x,len=1900;ground(len);traps.push({kind:'vrh',x0,x1:x0+len+520,y:gy,bunar:x0+520,sarac:x0+1020,sablja:x0+1480,more:x0+len+240});busy.push([x0,x0+len+520]);},
  // "Marko Kraljević i Alil-aga": the aga stands in the road; the match is shot along the open stretch behind him
  strela(){const x0=x,len=1500;ground(len);traps.push({kind:'strela',x:x0+260,y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  // "Marko Kraljević i Ljutica Bogdan": Bogdan on his mare bars the road by his vineyard
  pogled(){const x0=x,len=900;ground(len);traps.push({kind:'pogled',x:x0+Math.round(len*.6),y:gy,x0,x1:x0+len,gate:{x:x0+len-50,y:gy}});busy.push([x0,x0+len]);},
  trgovac(){const x0=x,len=ri(520,580);ground(len);traps.push({kind:'trgovac',x:x0+Math.round(len*.45),y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  sirotinja(){const x0=x,len=ri(560,620);ground(len);traps.push({kind:'sirotinja',x:x0+Math.round(len*.55),y:gy,x0,x1:x0+len});busy.push([x0,x0+len]);},
  trska(){const x0=x,len=ri(640,720);ground(len);traps.push({kind:'trska',x:x0,w:len,y:gy});busy.push([x0,x0+len]);},
  // vino:odze = the barrel by which a hodža and a hadžija sit („još nagoni odže i adžije da i oni s njime piju vino”)
  vino(arg){const od=arg==='odze',x0=x,len=od?ri(1180,1240):ri(820,900);ground(len);const bx=x0+Math.round(len*(od?.3:.42));traps.push({kind:'bacva',x:bx,y:gy,x0,x1:x0+len,kraj:arg==='kraj',...(od?{odze:bx+250,nodecor:[[bx+120,bx+480]]}:{})});busy.push([x0,x0+len]);},
  svatovi(){const x0=x,len=ri(560,620);ground(len);traps.push({kind:'kavez',x:x0+Math.round(len*.55),y:gy,hp:4});busy.push([x0+len*.3,x0+len*.8]);},
  sator(){const x0=x,len=ri(700,780);ground(len);const tx=x0+Math.round(len*.62);traps.push({kind:'tent',x:tx,y:gy});busy.push([x0,x0+len]);spots.push({x:x0+150,y:gy});},
  // a wall with a low gap at its foot: too low to walk through — crouch (S) or slide (S while running) under it
  greda(){const x0=x,len=ri(620,700);ground(len);const wx=x0+Math.round(len*.45),ww=170;platforms.push({x:wx,y:gy-1300,w:ww,h:1300-72,kind:'lintel',solid:true,lintel:true});crate(wx+ww+150,'kovceg',{loot:{coins:ri(14,20)}});busy.push([x0,x0+len]);spots.push({x:x0+90,y:gy});},
  // a cracked slab over a hidden cellar: only a blow from above breaks it; a chest and a ladder wait below
  cellar(){const x0=x,len=ri(560,640);const cx=x0+Math.round(len*.5),w=130,deep=170;ground(cx-x0);run=null;x=cx+w;ground(x0+len-x);
   platforms.push({x:cx,y:gy,w,h:26,kind:'cracked',solid:true});block(cx-20,w+40,gy+deep,{cellar:true});ladders.push({x:cx+w-26,top:gy,bottom:gy+deep,side:1,skriven:true});
   crate(cx+40,'kovceg',{y:gy+deep,loot:{coins:ri(24,32)}});cellars.push({x:cx+w/2,y:gy+deep});busy.push([cx-60,cx+w+60]);spots.push({x:x0+len*.85,y:gy});},
  // a bed of stakes too wide to jump: fall on it with a blow from above and bounce off (like a pogo)
  spikebed(){const x0=x,len=ri(700,780);ground(len);const w=ri(300,330),sx=Math.round(x0+len*.5-w/2);traps.push({kind:'spikes',x:sx,w,y:gy,bed:true});busy.push([sx-60,sx+w+60]);},
  // a cliff with no ladder: pull the lever, step on the lift, ride it up
  lift(){ground(ri(320,380));const H=ri(290,330),cx=x,lx=cx-140;platforms.push({x:lx,y:gy,w:122,h:18,kind:'lift',base:gy,top:gy-H,state:'down',t:0});traps.push({kind:'lift',lever:{x:cx-270,y:gy},x:lx+61});busy.push([cx-330,cx+60]);cliff(-H);ground(ri(320,400));spots.push({x:x-150,y:gy});},
  // a raft carries Marko over dark water, back and forth
  ferry(){const w=ri(420,470),x0=x;busy.push([x-60,x+w+60]);platforms.push({x:x0+6,y:gy,w:176,h:18,kind:'raft',a:x0+6,b:x0+w-182,t:R()*6});x+=w;run=null;ground(ri(280,340));traps.push({kind:'water',x:x0,w,y:gy});},
  // ===== puzzles made by hand: once in a land Marko has to stop and think =====
  // three bells at three heights; the fresco by the road tells the order; rung right the gate opens, rung wrong the guard hears
  zvona(){const x0=x,len=900;ground(len);const B=[[x0+215,gy-140],[x0+450,gy-280],[x0+665,gy-140]];
   platforms.push({x:x0+150,y:gy-140,w:130,h:18,kind:'plank'},{x:x0+315,y:gy-210,w:100,h:18,kind:'plank'},{x:x0+395,y:gy-280,w:120,h:18,kind:'plank'},{x:x0+600,y:gy-140,w:130,h:18,kind:'plank'});
   const order=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]];}if(order.join()==='0,1,2')order.reverse();
   traps.push({kind:'bells',bells:B.map(([bx,by])=>({x:bx,y:by})),order,tablet:{x:x0+70,y:gy},gate:{x:x0+len-50,y:gy}});ground(KAPIJA_DUB);busy.push([x0,x0+len+KAPIJA_DUB]);},
  // a shaft of sunlight and three bronze mirrors; strike a mirror to turn it; the beam must reach the crystal
  ogledala(){const x0=x,len=900;ground(len);const lo=gy-60,hi=gy-300;
   platforms.push({x:x0+300,y:gy-130,w:120,h:18,kind:'plank'},{x:x0+290,y:gy-245,w:150,h:18,kind:'plank'},{x:x0+590,y:gy-245,w:150,h:18,kind:'plank'},{x:x0+445,y:gy-190,w:90,h:18,kind:'plank'});
   traps.push({kind:'mirrors',src:{x:x0+30,y:lo},m:[{x:x0+260,y:lo,s:0},{x:x0+260,y:hi,s:0},{x:x0+560,y:hi,s:1}],target:{x:x0+560,y:gy},gate:{x:x0+len-50,y:gy}});ground(KAPIJA_DUB);busy.push([x0,x0+len+KAPIJA_DUB]);},
  // two pans on one rope: weigh the left one down with the iron crate and the right one lifts Marko to the ledge
  teg(){const x0=x,base=gy-100;ground(600);block(x0+50,160,base,{});platforms.push({x:x0+90,y:base-76,w:76,h:76,kind:'teret',solid:true,push:true});
   const L={x:x0+215,y:base,w:120,h:18,kind:'pan',base,side:-1},P2={x:x0+455,y:base,w:120,h:18,kind:'pan',base,side:1};platforms.push(L,P2);
   const t=block(x,260,gy-305,{tower:true,ground:true});traps.push({kind:'scale',pans:[L,P2],pulley:{x:x0+395,y:gy-420}});busy.push([x0,x+260]);x+=260;gy=t.y;run=null;},
  // the fairy ring: fireflies light the stones in an order; step on them the same way and a bridge of light crosses the chasm
  kolo(){const x0=x,len=760;ground(len);const S=[0,1,2,3,4].map(i=>({x:x0+130+i*120,y:gy}));const order=[];while(order.length<4){const k=Math.floor(R()*5);if(k!==order[order.length-1])order.push(k);}
   const gx=x;x+=640;run=null;const bridge={x:gx-10,y:gy,w:660,h:18,kind:'plank',off:true,kolo:true};platforms.push(bridge);ground(ri(300,360));
   traps.push({kind:'kolo',stones:S,order,bridge,gap:{x0:gx,x1:gx+640}});busy.push([x0,gx+640]);},
  // an iron door no blow can break, a keg of powder, a brazier on the beam above: push, climb, knock it down — and stand clear
  barut(){const x0=x,len=900;ground(len);platforms.push({x:x0+560,y:gy-150,w:150,h:18,kind:'plank'},{x:x0+130,y:gy-62,w:56,h:62,kind:'teret',solid:true,push:true,keg:true});
   traps.push({kind:'powder',brazier:{x:x0+690,y:gy-150},gate:{x:x0+len-90,y:gy}});ground(KAPIJA_DUB);busy.push([x0,x0+len+KAPIJA_DUB]);},
  // ===== two roads: places where the road forks and joins again, so a pohod is not one line =====
  // a long wall with a gallery through it: the low road goes through the dark under the arch, where a guard and a chest wait;
  // the high road climbs the ladder and runs over the rampart, past the archers, to the better reward
  bedem(){ground(fr(230,270));const w=fr(900,1040),H=fr(330,360),bx=x,top=gy-H;block(bx,w,top,{hang:true,h:H-170,bedem:true});ladders.push({x:bx-22,top,bottom:gy,side:1});ground(w);
   spots.push({x:bx+w*.42,y:top,perch:true},{x:bx+w*.82,y:top,perch:true},{x:bx+w*.5,y:gy});rewards.push({x:bx+w*.63,y:top,prio:2});crate(bx+w*.76,'kovceg',{loot:{coins:fr(14,20)}});
   busy.push([bx-90,bx+w+60]);ground(fr(250,310));},
  // a ravine under a rotten bridge: over the planks, every other one of which gives way, or down the ladder and along the
  // bottom, where a chest lies and a ladder leads out on the far side. Whoever falls through lands below, not in a pit.
  jaruga(){const w=fr(640,740),deep=Math.max(150,Math.min(fr(205,230),800-gy)),x0=x,n=5,seg=(w-20)/n;busy.push([x0-60,x0+w+60]);
   for(let i=0;i<n;i++)platforms.push({x:Math.round(x0+10+i*seg+5),y:gy,w:Math.round(seg-10),h:18,kind:'plank',bridge:true,crumble:i%2===1,jaruga:i===0});
   block(x0-20,w+40,gy+deep,{cellar:true});ladders.push({x:x0+24,top:gy,bottom:gy+deep,side:-1},{x:x0+w-26,top:gy,bottom:gy+deep,side:1});
   crate(x0+w*.55,'kovceg',{y:gy+deep,loot:{coins:fr(20,28)}});rewards.push({x:x0+w*.3,y:gy+deep,prio:1});spots.push({x:x0+w*.72,y:gy+deep});
   x+=w;run=null;ground(fr(280,340));},
  // a hill: up a slope, along its top, down the other side. A hollow: down into a dip and up again. Their own dice (fr).
  breg(){const h=fr(84,112);ground(fr(120,160));ramp(-h);const len=fr(300,420),x0=x;ground(len);run.hum=true;run.humLo=gy+h;spots.push({x:x0+len*.5,y:gy});ramp(h);ground(fr(140,200));},
  uvala(){const d=Math.min(fr(84,110),LOW-gy);ground(fr(120,160));if(d<50){ground(fr(300,400));return;}ramp(d);const len=fr(320,440),x0=x;ground(len);spots.push({x:x0+len*.5,y:gy});ramp(-d);ground(fr(140,200));},
  // a gate on a clock, too far from its lever to reach at a run: it is passed with the vila's trace (V by the gate, back to
  // the lever, pull it, V again). The same timed gate as `lever`, with a longer road and a shorter clock. Its own dice (fr).
  vreme(){const x0=x,len=fr(1160,1240);ground(len);traps.push({kind:'timed',vreme:true,lever:{x:x0+110,y:gy},gate:{x:x0+len-120,y:gy},time:2.6});ground(KAPIJA_DUB);busy.push([x0,x0+len+KAPIJA_DUB]);spots.push({x:x0+len*.32,y:gy});},
  // a ravine with no bridge: two silver hooks hang over it for Ravijojla's chain (C); or down the ladder, along the bottom
  // past its guard and up the ladder on the far side. Nobody falls into a pit here.
  kuke(){const w=fr(720,780),deep=Math.max(150,Math.min(fr(205,230),800-gy)),x0=x;busy.push([x0-60,x0+w+60]);
   block(x0-20,w+40,gy+deep,{cellar:true});ladders.push({x:x0+24,top:gy,bottom:gy+deep,side:-1},{x:x0+w-26,top:gy,bottom:gy+deep,side:1});
   kuke.push({x:x0+Math.round(w*.34),y:gy-250},{x:x0+Math.round(w*.74),y:gy-250});
   crate(x0+w*.5,'kovceg',{y:gy+deep,loot:{coins:fr(18,26)}});spots.push({x:x0+w*.7,y:gy+deep});
   x+=w;run=null;ground(fr(280,340));},
  // ===== the climb of a tower (Azačka kula): fixed measures, each piece asks one move of Marko =====
  // Measures from game.js: a jump rises 126 px and carries ~200 px; a wall jump adds ~120 px; Marko catches an edge
  // whose top is 84–266 px above the ground he jumped from (the hands reach it), and W or Space pulls him up.
  // The shaft: walk under the hanging wall, then jump wall to wall (Space against a wall) up to the top of the tower.
  uspon(){ground(260);const ax=x,aw=110,gap=150,bw=240,H=480;block(ax,aw,gy-H,{hang:true,h:H-150});ground(aw+gap+bw);
   const b=block(x-bw,bw,gy-H-20,{tower:true,ground:true});busy.push([ax-60,x+40]);gy=b.y;run=null;},
  // Stone pillars over the abyss, each one higher than a jump: jump at its face and catch the edge. A fall is the
  // ordinary pit: Ravijojla brings Marko back to the last pillar he stood on.
  ivice(){ground(220);const base=gy;let px=x;const P=[[110,100,150],[120,100,300],[150,110,230],[110,100,380]];
   const pillars=P.map(([gap,w,up])=>{px+=gap;const q=block(px,w,base-up,{});px+=w;return q;});
   // DUPLI SKOK (opciona gornja putanja): a plank 300 px over the last pillar, its left edge right above the pillar's
   // right end, and a higher one beyond it with a chest of ducats. Stand at the end of the pillar facing on, jump, jump
   // again in the air, and the hands catch the edge on the way down. One jump with the edge reaches only 266 px, so the
   // main road never needs it; today Ravijojla's lift (E in the air) is that second jump, the double jump will be
   // another. Marked `tajna`: no letter of МАРКО is ever placed up here.
   const top=pillars[3],s1={x:top.x+top.w-10,y:top.y-300,w:150,h:18,kind:'plank',tajna:true},s2={x:s1.x+s1.w+70,y:s1.y-40,w:170,h:18,kind:'plank',tajna:true};
   platforms.push(s1,s2);crate(s2.x+90,'kovceg',{y:s2.y,loot:{coins:ri(34,42)}});
   busy.push([x-40,px+170]);x=px+130;run=null;gy=base-330;ground(160);},
  // A corridor under two arrow slits, stakes on its floor. The wall at its end shoots along it: crouch (S) under the
  // high arrow, jump the low one, or roll (Shift) through both; then catch the top of the wall between two shots.
  // The wall is not ground: no banner is raised on it, the next one waits past the crumbling planks.
  strelnice(){const x0=x,len=1000;ground(len);for(const k of[.3,.6])traps.push({kind:'spikes',x:Math.round(x0+len*k),w:90,y:gy});
   const H=200,wall=block(x,220,gy-H,{tower:true});traps.push(strelnica({x,y:gy-84,gy}),strelnica({x,y:gy-26,gy,phase:.5}));
   busy.push([x0,x+260]);x+=220;gy=wall.y;run=null;},
  // A pit with stakes at the bottom: two planks that give way (a running jump from edge to edge lands on the next one),
  // a stone post to wait on, a beam that slides and a beam that rises to the far bank. Stakes hurt as everywhere; then
  // Ravijojla lifts Marko back to where he set off: the edge, or the post (by the wall a ladder leads out, too).
  krunjenje(){const x0=x,W=1290,base=gy,floor=gy+300,post=[550,120];busy.push([x0-60,x0+W+60]);
   block(x0-10,W+20,floor,{});ladders.push({x:x0+26,top:base,bottom:floor,side:-1});
   for(const [a,b] of[[150,post[0]-10],[post[0]+post[1]+10,W-10]])traps.push({kind:'spikes',x:x0+a,w:b-a,y:floor,pit:true});
   for(const px of[90,320])platforms.push({x:x0+px,y:base,w:140,h:18,kind:'plank',crumble:true});
   const p3=block(x0+post[0],post[1],base,{pillar:true,h:300});
   const b1={x:x0+760,y:base,w:140,h:18,kind:'plank'},b2={x:x0+1110,y:base-130,w:140,h:18,kind:'plank'};platforms.push(b1,b2);
   traps.push(greda(b1,{ax:x0+760,bx:x0+900,period:5}),greda(b2,{ay:base+40,by:base-130,period:5,phase:.5}),
    jama({x0,x1:p3.x,y:floor,back:{x:x0-70,y:base}}),jama({x0:p3.x+p3.w,x1:x0+W,y:floor,back:{x:p3.x+p3.w/2,y:base},safe:0}));
   x=x0+W;run=null;gy=base-140;ground(320);},
  // a quiet stretch to catch breath: game.js raises a banner on the first quiet ground far enough from the last one
  predah(arg){ground(+arg||700);},
  // the guard post: three of the king's men on open ground
  straza(){const x0=x,len=1000;ground(len);for(const k of[.2,.55,.9])spots.push({x:x0+len*k,y:gy});},
  // the hidden room: a cracked slab gives way only to a blow from above (S + J in the air). Below: the heart piece (at the
  // middle less 40, as everywhere), the lore scroll right of it, then a chest of ducats; the ladder out is on the left.
  tajna(){const x0=x,len=680,w=230,deep=180,cx=x0+250;ground(cx-x0);run=null;x=cx+w;ground(x0+len-x);
   platforms.push({x:cx,y:gy,w,h:26,kind:'cracked',solid:true});block(cx-20,w+40,gy+deep,{cellar:true});ladders.push({x:cx+26,top:gy,bottom:gy+deep,side:-1,skriven:true});
   crate(cx+190,'kovceg',{y:gy+deep,loot:{coins:ri(36,44)}});cellars.push({x:cx+w/2,y:gy+deep});tajne.push({x:cx+132,y:gy+deep-44});busy.push([cx-60,cx+w+60]);},
  boss(type){const x0=x,len=type==='vezir'||type==='prekomorac'?1500:type==='brodarica'?1300:ri(1000,1080)+(type==='kopljanik'?280:0),g0=gy;ground(len);boss={type,x:Math.round(x0+len*.68),y:g0,gy:g0,x0,x1:x0+len};busy.push([x0,x0+len]);
   const plank=(k,dy,w=150)=>platforms.push({x:Math.round(x0+len*k-w/2),y:g0-dy,w,h:18,kind:'plank',arena:true});
   ({oklopnik(){for(const k of[.13,.87])block(x0+len*k-35,70,g0-95,{pillar:true});plank(.5,175);for(const k of[.33,.67])platforms.push({x:Math.round(x0+len*k-28),y:g0-62,w:56,h:62,kind:'teret',solid:true,push:true,megdanBure:true});},   // he rams the pillars
     akindzija(){plank(.3,140);plank(.7,140);},vezir(){plank(.22,140);plank(.5,180);plank(.78,140);},brodarica(){plank(.25,140);plank(.5,175);plank(.75,140);},                                                    // jump up as the rider passes
     palikuca(){plank(.2,120);plank(.5,195);plank(.8,120);},                                       // the floor burns, the planks do not
     shield(){const b=block(x0+len-250,250,g0-100,{});boss.flag={x:Math.round(b.x+150),y:b.y};plank(.45,150,130);},
     sword(){plank(.16,150);plank(.4,265,140);plank(.64,150);plank(.86,240,140);},
     arapin(){block(x0+len*.5,120,g0-115,{});block(x0+len*.64,120,g0-230,{});const t=block(x0+len-260,260,g0-345,{tower:true});Object.assign(boss,{x:Math.round(t.x+150),y:t.y,top:t.y,topX:Math.round(t.x+150)});},
     tufekdzija(){for(const k of[.3,.52])block(x0+len*k,64,g0-72,{pillar:true});const dx=Math.round(x0+len-170),top=g0-255;platforms.push({x:dx-90,y:top,w:180,h:18,kind:'deck'});ladders.push({x:dx-70,top,bottom:g0,side:0});towers.push({kind:'watch',x:dx,top,base:g0});Object.assign(boss,{x:dx+20,y:top,deck:top,deckX:dx+20});},
     lovac(){plank(.35,150);plank(.65,150);},
     azdaja(){block(x0+len*.2,70,g0-110,{pillar:true});block(x0+len*.45,70,g0-110,{pillar:true});plank(.32,170,130);plank(.68,175,170);boss.x=Math.round(x0+len*.8);},   // stones for cover, planks up to her head
     dzelat(){plank(.25,140);plank(.5,140);plank(.75,140);plank(.38,260,120);plank(.62,260,120);},   // he splits the planks with his axe
     djemo(){plank(.3,150);plank(.7,150);},
     prekomorac(){plank(.34,150);plank(.66,150);for(const k of[.17,.83])traps.push({kind:'kolci',x:Math.round(x0+len*k),x0,x1:x0+len,y:g0,arena:true});},   // the megdan before the tent, under the stakes
     trio(){plank(.5,160,170);},
     kopljanik(){plank(.35,150);plank(.65,150);}})[type]?.();},
 };
 ground(ri(600,680));const spawn={x:80,y:590};
 for(const name of(RECIPES[L.id]||'flat crates stairs+ watch flat stairs- ledges flat tower flat').split(' ')){const [r,arg]=name.split(':');room[r]?.(arg);}
 if(!boss&&!L.peace)room.arena();const x0=x;ground(520);const goal={x:x0+380,y:gy};const width=x;
 // a land whose song ends with a bird on the wing (L.soko) lets it fly off from beside the end banner
 if(L.soko)traps.push(sokoGlasnik({x:goal.x+60,y:goal.y,text:L.soko}));
 // Stefan, 9. 12. 2026: „možeš da postaviš neke još platforme na koje možemo da skačemo”. On the open stretches of Kosovsko
 // selo stands a hay cart or a pile of chests to jump on (a plank with `rekvizit`: game.js draws the thing under it), and
 // from it planks lead up to a jug or a chest. Their own dice, so the rest of the land stays as it was.
 if(L.id==='selo'){const R3=seeded(L.id+'|skakalice'),r3=(a,b)=>Math.floor(a+R3()*(b-a+1));let n=0;
  const mid=x*.5,zauzeto=(a,b,q)=>busy.some(([c,d])=>b>c&&a<d)||breakables.some(o=>o.x>a-30&&o.x<a+215&&Math.abs(o.y-q.y)<4)||traps.some(t=>{const c=t.x0??t.x,d=t.x1??(t.x+(t.w||0));return b>c-60&&a<d+60;})||ladders.some(l=>l.x>a-70&&l.x<b+70)||platforms.some(o=>o!==q&&o.x<b+30&&o.x+o.w>a-30&&o.y<q.y+200&&o.y>q.y-420)||(boss&&b>boss.x0-320)||b>goal.x-300||(b>mid-700&&a<mid+700);
  const pl=(px,py,w,o={})=>{const s={x:Math.round(px),y:Math.round(py),w,h:18,kind:'plank',...o};platforms.push(s);return s;};
  for(const q of platforms.filter(q=>q.ground&&!q.tower&&!q.hum).sort((a,b)=>a.x-b.x))for(let a=Math.max(q.x+60,1560);a+360<q.x+q.w-60;a+=20){if(zauzeto(a,a+360,q))continue;const g=q.y,t=n++%3;
   if(t===0){pl(a+18,g-103,120,{rekvizit:'prop-kola-seno',rekX:a+101,rh:120,gy:g});const s=pl(a+215,g-206,130);crate(s.x+65,'cup',{y:s.y,loot:{coins:r3(6,9)}});}
   else if(t===1){pl(a+56,g-104,82,{rekvizit:'prop-sanduci',rekX:a+102,rh:110,gy:g});pl(a+195,g-200,110);const s=pl(a+245,g-302,115);crate(s.x+58,'kovceg',{y:s.y,loot:{coins:r3(12,18)}});}
   else{pl(a+20,g-105,130);const s=pl(a+205,g-205,140);crate(s.x+70,'korpa',{y:s.y,loot:{coins:r3(3,6)}});}
   busy.push([a,a+360]);a+=r3(500,800);}}
 // the best reward hides the land's marvel, the others become chests
 rewards.sort((a,b)=>b.prio-a.prio);const cudo=CUDA.find(c=>c.land===L.id);
 rewards.forEach((r,i)=>{if(i===0&&cudo)r.cudo=cudo.id;else crate(r.x,'kovceg',{y:r.y,loot:{coins:ri(14,22)}});});
 if(cudo&&!rewards.length)rewards.push({x:goal.x-260,y:goal.y,cudo:cudo.id});
 // each vault: a vaulted room high above the land, reached through the gate the plate opens
 const top=Math.min(...platforms.map(q=>q.y));vaults.forEach((v,k)=>{const vy=top-760-k*560,x0=Math.round(v.door.x-300),w=600;Object.assign(v,{x0,w,y:vy});
  platforms.push({x:x0-90,y:vy,w:w+180,h:140,kind:'stone',solid:true,vault:true},{x:x0-90,y:vy-420,w:90,h:420,kind:'stone',solid:true,vault:true},{x:x0+w,y:vy-420,w:90,h:420,kind:'stone',solid:true,vault:true});
  let bx=x0+190;for(const kind of['cup','kovceg','cup','kovceg','korpa'])bx+=crate(bx,kind,{y:vy,loot:kind==='kovceg'?{coins:ri(16,24)}:{coins:ri(3,7)}})+ri(26,44);});
 // places worth reaching: the five letters М-А-Р-К-О and a power orb go to the best of them along the road
 const cands=[],grounds=platforms.filter(q=>q.ground).sort((a,b)=>a.x-b.x),taken=r=>rewards.some(o=>Math.abs(o.x-r.x)<90&&Math.abs(o.y-r.y)<90);
 for(const q of platforms){if(q.kind==='plank'&&!q.bridge&&!q.tajna&&!q.move)cands.push({x:q.x+q.w/2,y:q.y-44,s:2});else if(q.kind==='deck')cands.push({x:q.x+q.w*.75,y:q.y-44,s:2});else if(q.hang)cands.push({x:q.x+q.w/2,y:q.y-44,s:3});else if(q.tower&&!q.ground)cands.push({x:q.x+q.w*.75,y:q.y-44,s:2});else if(q.pillar)cands.push({x:q.x+q.w/2,y:q.y-80,s:1});}
 for(const t of traps)if(t.kind==='spikes'&&!t.pit)cands.push({x:t.x+t.w/2,y:t.y-(t.bed?230:150),s:t.bed?3:2});for(const c of cellars)cands.push({x:c.x+30,y:c.y-44,s:3});
 for(let i=1;i<grounds.length;i++){const a=grounds[i-1],b=grounds[i],g=b.x-(a.x+a.w);if(g>60&&Math.abs(a.y-b.y)<30)cands.push({x:a.x+a.w+g/2,y:Math.min(a.y,b.y)-140,s:2});}
 for(let cx=700;cx<goal.x-300;cx+=650){const q=grounds.find(q=>cx>q.x+30&&cx<q.x+q.w-30);if(q)cands.push({x:cx,y:q.y-175,s:1});}
 const end=boss?boss.x0:goal.x-150,free=cands.filter(c=>!taken(c)&&c.x>500&&c.x<end),letters=[];
 for(let i=0;i<5;i++){const a=500+(end-500)*i/5,b=500+(end-500)*(i+1)/5,bin=free.filter(c=>c.x>=a&&c.x<b).sort((u,v)=>v.s-u.s||u.x-v.x);const c=bin[Math.floor(R()*Math.min(2,bin.length))];if(c){letters.push({...c,i});free.splice(free.indexOf(c),1);}}
 const mid=free.filter(c=>c.x>end*.35&&c.x<end*.75).sort((u,v)=>v.s-u.s)[0];
 // the heart piece hides in the first treasury (or the cellar, or the hardest place left); the scroll waits on the way
 const hv=vaults[0],rest=free.filter(c=>c!==mid).sort((u,v)=>v.s-u.s||v.x-u.x);
 const heart=hv?{x:hv.x0+hv.w-110,y:hv.y-44}:cellars[0]?{x:cellars[0].x-40,y:cellars[0].y-44}:rest[0]||null;
 // a land with a hidden room (tajna) keeps its lore scroll there
 const zapis=pismo||tajne[0]||rest.filter(c=>c!==heart&&c.x<end*.6).sort((u,v)=>v.s-u.s||u.x-v.x)[0]||rest.find(c=>c!==heart)||null;
 return{platforms,ladders,breakables,spots,rewards,towers,busy,plows,traps,vaults,kuke,narod,letters,heart,zapis,power:mid||null,boss,spawn,goal,width,y0:Math.min(...platforms.map(q=>q.y)),pitY:Math.max(...platforms.filter(q=>q.ground).map(q=>q.y))+300};
}
export const EXTRA_LEVELS=[{id:'san',name:'San Kraljevića Marka',vista:'pecina',width:7000,spawn:{x:80,y:590},goal:{x:6800,y:590},palette:'san u vilinskoj pećini',peace:true,secret:true,
 layers:[{id:'san-sky',speed:.04},{id:'san-far',speed:.16},{id:'san-mid',speed:.38},{id:'san-near',speed:.72}],
 fallbackLayers:[{id:'pecina-sky',speed:.04},{id:'pecina-far',speed:.16},{id:'pecina-mid',speed:.38},{id:'pecina-near',speed:.72}],ground:'pecina',props:[],
 design:{goal:'Prođi četiri odaje i probudi se'}},{id:'urvina',name:'Urvina planina',width:9000,spawn:{x:80,y:590},goal:{x:8800,y:590},palette:'nedelja pre sunca, kraj mora',peace:true,
 layers:[{id:'urvina-sky',speed:.04},{id:'urvina-far',speed:.16},{id:'urvina-mid',speed:.38},{id:'urvina-near',speed:.72}],
 fallbackLayers:[{id:'rusevine-sky',speed:.04},{id:'rusevine-far',speed:.16},{id:'rusevine-mid',speed:.38},{id:'rusevine-near',speed:.72}],ground:'rusevine',props:[],
 design:{goal:'Popni se na vrh Urvine'}},{id:'oranje',name:'Oranje drumova',width:7000,spawn:{x:80,y:590},goal:{x:6860,y:590},palette:'letnje podne nad Prilepom',
 layers:[{id:'oranje-sky',speed:.04},{id:'oranje-far',speed:.16},{id:'oranje-mid',speed:.38},{id:'oranje-near',speed:.72}],
 nightLayers:[{id:'oranje-sky-night',speed:.04},{id:'oranje-far-night',speed:.16},{id:'oranje-mid-night',speed:.38},{id:'oranje-near-night',speed:.72}],stormLayers:[{id:'oranje-sky-storm',speed:.04},{id:'oranje-far-storm',speed:.16},{id:'oranje-mid-storm',speed:.38},{id:'oranje-near-storm',speed:.72}],
 fallbackLayers:[{id:'selo-sky',speed:.04},{id:'selo-far',speed:.16},{id:'selo-mid',speed:.38},{id:'selo-near',speed:.72}],ground:'selo',
 props:[{id:'prop-plast-sena',x:700,y:590,height:150},{id:'prop-kruska',x:1500,y:590,height:300},{id:'prop-medjas',x:2100,y:590,height:70},{id:'prop-kola-seno',x:2700,y:590,height:170},{id:'prop-krst-raskrsce',x:3400,y:590,height:190},{id:'prop-turski-sator',x:4100,y:590,height:200},{id:'prop-plast-sena',x:4800,y:590,height:150},{id:'prop-kruska',x:5500,y:590,height:300},{id:'prop-taraba-ravna',x:6000,y:590,height:140}],
 design:{goal:'Zaori careve drumove i uzmi tri tovara blaga'}},
 // A climbing pohod in the manner of platformers where the road itself is the challenge (the measures are in buildLayout:
 // uspon, ivice, strelnice, krunjenje). It stands apart from the journey (izazov): open from the start, and Marko
 // knows every move in it, as in the dream. The double-jump secret above the pillars is described at `ivice`.
 {id:'azdaja',name:'Aždajino jezero',vista:'pecina',width:6400,spawn:{x:80,y:590},goal:{x:6200,y:590},palette:'jezero pod planinom, plavi kristali',izazov:true,
 layers:[{id:'pecina-sky',speed:.04},{id:'pecina-far',speed:.16},{id:'pecina-mid',speed:.38},{id:'pecina-near',speed:.72}],nightLayers:[{id:'pecina-sky-night',speed:.04},{id:'pecina-far-night',speed:.16},{id:'pecina-mid-night',speed:.38},{id:'pecina-near-night',speed:.72}],stormLayers:[{id:'pecina-sky-storm',speed:.04},{id:'pecina-far-storm',speed:.16},{id:'pecina-mid-storm',speed:.38},{id:'pecina-near-storm',speed:.72}],
 ground:'pecina',props:[],design:{goal:'Iz jezera pod planinom izlazi aždaja. Ovde nema pesme: samo megdan.'}},
 {id:'azak',name:'Azačka kula',vista:'tvrdjava',width:10970,spawn:{x:80,y:590},goal:{x:10830,y:-580},palette:'sumrak nad Azakom, kula od kamena',
 izazov:true,bossHp:.6,soko:'Sivi soko je poneo knjigu ka Solunu, Dojčilu.',stih:['Pa dozivlje sivoga sokola:','„O sokole, pust mi ne ostao!','Nosi knjigu ka gradu Solunu.”'],
 layers:[{id:'tvrdjava-sky',speed:.04},{id:'tvrdjava-far',speed:.16},{id:'tvrdjava-mid',speed:.38},{id:'tvrdjava-near',speed:.72}],
 nightLayers:[{id:'tvrdjava-sky-night',speed:.04},{id:'tvrdjava-far-night',speed:.16},{id:'tvrdjava-mid-night',speed:.38},{id:'tvrdjava-near-night',speed:.72}],stormLayers:[{id:'tvrdjava-sky-storm',speed:.04},{id:'tvrdjava-far-storm',speed:.16},{id:'tvrdjava-mid-storm',speed:.38},{id:'tvrdjava-near-storm',speed:.72}],
 ground:'tvrdjava',props:[{id:'prop-baklja-drzac',x:420,y:590,height:120},{id:'prop-sanduci',x:560,y:590,height:120},{id:'prop-strassarnica',x:7300,y:590,height:180},{id:'prop-baklja-drzac',x:7700,y:590,height:120},{id:'prop-sanduci',x:8350,y:590,height:120}],
 design:{goal:'Iz tamnice uz kulu, od zida do zida i od ivice do ivice. Na vrhu čeka soko da odnese knjigu Dojčilu u Solun.'}},{id:'vracara',name:'Vračeva jaruga',width:9400,spawn:{x:80,y:590},goal:{x:9200,y:590},palette:'noć u Skopskoj Crnoj Gori, magla i senke',
 layers:[{id:'suma-sky-night',speed:.04},{id:'suma-far-night',speed:.16},{id:'suma-mid-night',speed:.38},{id:'suma-near-night',speed:.72}],
 nightLayers:[{id:'suma-sky-night',speed:.04},{id:'suma-far-night',speed:.16},{id:'suma-mid-night',speed:.38},{id:'suma-near-night',speed:.72}],
 stormLayers:[{id:'suma-sky-storm',speed:.04},{id:'suma-far-storm',speed:.16},{id:'suma-mid-storm',speed:.38},{id:'suma-near-storm',speed:.72}],
 fallbackLayers:[{id:'suma-sky',speed:.04},{id:'suma-far',speed:.16},{id:'suma-mid',speed:.38},{id:'suma-near',speed:.72}],ground:'suma',
 props:[{id:'prop-krst-raskrsce',x:600,y:590,height:190}],
 design:{goal:'Pređi Vračevu jarugu i pobedi Crnog vrača'}}];
export function makeLevel(L,index,variant='day',opts={}){
 const zone=LEVEL_ZONE+index,B=buildLayout(L,variant),enemies=[],items=[],platforms=B.platforms;
 const mix=L.design?.enemyMix,base=THEME_FOES[L.id]||(mix?.length?(mix.includes('sword')?mix:[...mix,'sword']):['sword','archer','akindzija']);
 const pool=L.id==='rusevine'?['sword']:[...base,...(opts.extraFoes||[]).filter(t=>!base.includes(t)&&t!=='tufekdzija')];
 const floorAt=x=>{let best=null;for(const q of platforms)if(q.ground&&x>q.x+40&&x<q.x+q.w-40&&(!best||q.y<best.y))best=q;return best;};
 const foe=(type,x,y,o={})=>{const hp=FOE_HP[type]??90;enemies.push({id:5000+index*100+enemies.length,x:Math.round(x),y,vx:0,vy:0,w:36,h:75,hp,maxHp:hp,type,zone,face:-1,mode:'idle',timer:.5+(enemies.length%4)*.23,stun:0,flash:0,alive:true,home:x,attackId:0,grounded:true,...o});};
 const quiet=B.traps.filter(t=>['sirotinja','kosovka','jezdi','avlija','arapblago','groblje','telali'].includes(t.kind));if(quiet.length)B.spots=B.spots.filter(s=>!quiet.some(t=>s.x>t.x0-120&&s.x<t.x1+120));
 let k=0,lastX=-1e9,thin=0;for(const s of B.spots.sort((a,b)=>a.x-b.x)){if(L.peace)break;if(Math.abs(s.x-B.spawn.x)<480)continue;
  if(s.perch){if(L.id==='rusevine')continue;foe(opts.extraFoes?.includes('tufekdzija')&&k%3===2?'tufekdzija':'archer',s.x,s.y,{perch:true});k++;continue;}   // the Arab's servants carry sabres, not bows
  // fewer and tougher (Stefan, 13. 11.): every third man of the road is left out; those who stay carry more health and work in pairs (game.js)
  if(s.x-lastX<450)continue;lastX=s.x;if(thin++%3===2&&L.id!=='rusevine')continue;const type=pool[k%pool.length];foe(type,s.x,s.y);
  if(variant==='storm'&&k%2===0){const t2=pool[(k+1)%pool.length];foe(t2,s.x+85,s.y);}k++;}
 for(const t of B.traps)if(t.kind==='top')foe('palikuca',t.x+80,t.y,{gunner:true});
 // the Arab's men guard each cage of wedding guests
 // the fire-raisers setting the eagle's beech alight
 for(const t of B.traps)if(t.kind==='gnezdo'){foe('palikuca',t.x-130,t.y,{gnezdo:true});foe('palikuca',t.x+140,t.y,{gnezdo:true});foe('sword',t.x+320,t.y,{gnezdo:true});}
 // the Turks who broke the falcon's wing hunt him in the reeds; archers lie hidden in the reeds until Marko is close
 for(const t of B.traps)if(t.kind==='soko'){foe('pas',t.x+250,t.y);foe('archer',t.x+430,t.y);foe('sword',t.x-260,t.y);}
 for(const t of B.traps)if(t.kind==='trska'){foe('archer',t.x+t.w*.45,t.y,{skriven:true});foe('archer',t.x+t.w*.8,t.y,{skriven:true});}
 for(const t of B.traps)if(t.kind==='kolci'&&!t.arena){foe('sword',t.x-200,t.y);foe('sword',t.x+200,t.y);}   // two of the Arab's servants keep each stretch of stakes
 for(const t of B.traps)if(t.kind==='kavez'){foe('sword',t.x-170,t.y);foe(pool.includes('shield')?'shield':'sword',t.x+170,t.y);}
 let j=0;for(let x=900;x<B.width-300;x+=1300){const q=floorAt(x);if(q&&!B.traps.some(t=>t.kind==='dunav'&&x>t.voda[0]-60&&x<t.voda[1]+60))items.push({id:7000+index*50+j,x,y:q.y-35,type:j%2||(L.id==='pecina'&&x<(B.traps.find(t=>t.kind==='jezerce')?.pije??0))?'herb':'wine',taken:false});j++;}
 // the eagle's and the falcon's feathers are theirs to give: each waits in its hiding place only if the bird is not saved
 for(const r of B.rewards){if(!r.cudo||r.cudo==='oceva-sablja')continue;const nest=r.cudo==='orlovo-pero'&&B.traps.find(t=>t.kind==='gnezdo');if(nest){nest.pero={x:r.x,y:r.y-46};continue;}const soko=r.cudo==='sokolovo-pero'&&B.traps.find(t=>t.kind==='soko');if(soko){soko.pero={x:r.x,y:r.y-46};continue;}items.push({id:7040+index,x:r.x,y:r.y-46,type:'cudo',cudo:r.cudo,taken:false});}
 // "Marko Kraljević poznaje očinu sablju": in the Turkish camp a young Turk wears Marko's father's sabre
 if(L.id==='tvrdjava'){const tb=B.traps.find(t=>t.kind==='tabor');
  if(tb){foe('sword',tb.mujo,tb.y,{look:'mladi-turcin',hp:820,maxHp:820,sablja:true,scale:1.06});for(const dx of[-150,0,150])foe('sword',tb.krug+dx,tb.y,{tabor:true});}
  else{const t=B.traps.find(t=>t.kind==='tent')||{x:B.width*.55,y:590};const q=floorAt(t.x+150);if(q)foe('sword',t.x+150,q.y,{look:'mladi-turcin',hp:560,maxHp:560,sablja:true,scale:1.06});}}
 for(const c of B.letters)items.push({id:7060+index*10+c.i,x:Math.round(c.x),y:Math.round(c.y),type:'slovo',i:c.i,taken:false});
 const powerIds=Object.keys(POWERS);if(B.power)items.push({id:7055+index,x:Math.round(B.power.x),y:Math.round(B.power.y),type:'moc',power:powerIds[index%3],taken:false});
 if(B.heart)items.push({id:7600+index*2,x:Math.round(B.heart.x),y:Math.round(B.heart.y),type:'srce',land:L.id,taken:false});
 if(B.zapis)items.push({id:7601+index*2,x:Math.round(B.zapis.x),y:Math.round(B.zapis.y),type:'zapis',land:L.id,taken:false});
 // the keeper of each treasury key: the nearest foe, a little tougher
 for(const t of B.traps){if(t.kind!=='keydoor')continue;let h=enemies.filter(e=>!e.perch&&!e.champion&&!e.keyHolder&&e.type!=='pas'&&Math.abs(e.x-t.keeper.x)<380).sort((a,b)=>Math.abs(a.x-t.keeper.x)-Math.abs(b.x-t.keeper.x))[0];
  if(!h){const q=floorAt(t.keeper.x);foe(pool.find(k=>k!=='pas')||'sword',t.keeper.x,q?q.y:t.y);h=enemies[enemies.length-1];}h.keyHolder=true;h.hp=h.maxHp=Math.round(h.maxHp*1.4);t.holder=h.id;}
 // „Arap ima četrdeset slugu”: every foe of the ruins is one of them (their own look, tougher than a soldier of the road)
 if(L.id==='rusevine')for(const e of enemies){e.look='arap-sluga';e.sluga=true;e.hp=e.maxHp=Math.round(e.maxHp*1.4);}
 if(B.boss?.type==='trio'){const A=B.boss,S=BOSSES.trio;for(const dx of[-130,130])foe('sword',A.x+dx,A.y,{trioMate:true,elite:true,scale:S.scale,hp:S.hp,maxHp:S.hp,w:44,h:90,look:S.look});}
 // a land may soften its champion (bossHp): in a climbing pohod the climb is half the fight
 if(B.boss){const S=BOSSES[B.boss.type],A=B.boss,hp=Math.round(S.hp*(.62+.38*Math.min(1,index/9))*(L.bossHp??1));foe(S.type||A.type,A.x,A.y,{champion:true,scale:S.scale??1.35,hp,maxHp:hp,name:S.name,kit:S.kit,look:S.look,w:50,h:100,arena:{x0:A.x0,x1:A.x1,y:A.gy,flag:A.flag,top:A.top,topX:A.topX,deck:A.deck,deckX:A.deckX}});}
 // the artist's props stand on the new road; props that would sit on stairs, towers or shafts are left out
 const sx=B.width/(L.width||6240),props=[];for(const pr of L.props||[]){if(pr.id.startsWith('prop-barjak-srpski'))continue;const x=pr.x*sx,q=floorAt(x);if(!q||B.busy.some(([a,b])=>x>a-60&&x<b+60))continue;props.push({...pr,x,y:q.y});}
 props.push({id:'prop-barjak-srpski',x:B.spawn.x+90,y:B.spawn.y,height:175},{id:'prop-barjak-srpski',x:B.goal.x,y:B.goal.y,height:175});
 const L2={...L,width:B.width,spawn:B.spawn,goal:B.goal,props};
 chapters[zone]={name:`POHOD ${index+1} · ${L.name.toUpperCase()}${variant==='night'?' · NOĆ':variant==='storm'?' · OLUJA':''}`,start:0,end:B.width,goal:goalFinish(L),message:''};
 const goals=makeGoals(L2,x=>B.busy.some(([a,b])=>x>a-80&&x<b+80)?null:floorAt(x),B.traps);
 // the artist's props give way to what the pohod is about: no shrine drawn across a fairy stone
 for(const g of goals)for(let i=props.length-1;i>=0;i--)if(!props[i].id.startsWith('prop-barjak')&&Math.abs(props[i].x-g.x)<(g.kind==='gate'?300:190))props.splice(i,1);
 // nothing breakable stands inside a gate's passage
 for(const g of goals)if(g.kind==='gate')for(let i=B.breakables.length-1;i>=0;i--)if(B.breakables[i].x>g.x-140&&B.breakables[i].x<g.x+470&&Math.abs(B.breakables[i].y-g.y)<90)B.breakables.splice(i,1);
 // a guarded gate always has its guards
 for(const g of goals)if(g.guarded){const near=enemies.filter(e=>e.x>g.x-1100&&e.x<g.x+220&&!e.perch).length;for(let n=near,dx=260;n<2;n++,dx+=220){const q=floorAt(g.x-dx);if(q)foe(pool[n%pool.length],g.x-dx,q.y);}}
 return{platforms,enemies,items,runes:[],barriers:[],goals,level:L2,ladders:B.ladders,breakables:B.breakables,towers:B.towers,plows:B.plows,traps:B.traps,cannons:B.traps.filter(t=>t.kind==='top'),guns:B.traps.filter(t=>t.kind==='topnica'),vaults:B.vaults,kuke:B.kuke,narod:B.narod,y0:B.y0,pitY:B.pitY,busy:B.busy};
}
// the greybox (?greybox) builds its own rooms; game.js reaches them through this one name
export * as greybox from './greybox.js';
