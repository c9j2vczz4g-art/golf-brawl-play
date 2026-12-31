/* Saturday Rivals - original college football for Game Clash. Built from agFB/src. */
(function(){'use strict';
/* ===== Saturday Rivals: original cartoon college football (window.__saturdayRivals) =====
   College programs with simulated players, game-specific conferences and schedules. */
const SRV={};
/* v1 teams (until v10) are kept only to migrate old saves; the live list is filled from f_teams.js (FT_TEAMS) in f_ftbase.js */
const TEAMS_V1=[
 {c:'Ohio State',n:'Buckeyes',a:'OSU',slot:'CLB',p:'#bb0000',s:'#a7b1b7',h:'#c9ced2',lg:['shield','OS'],r:[88,86,84]},
 {c:'Michigan',n:'Wolverines',a:'MICH',slot:'AAG',p:'#00274c',s:'#ffcb05',h:'#00274c',lg:['shield','MI'],r:[87,85,84]},
 {c:'Alabama',n:'Crimson Tide',a:'BAMA',slot:'TUS',p:'#9e1b32',s:'#ffffff',h:'#9e1b32',lg:['shield','BA'],r:[89,85,90]},
 {c:'Georgia',n:'Bulldogs',a:'UGA',slot:'ATH',p:'#ba0c2f',s:'#111111',h:'#ba0c2f',lg:['shield','UG'],r:[86,84,90]},
 {c:'Texas',n:'Longhorns',a:'TEX',slot:'AUS',p:'#bf5700',s:'#ffffff',h:'#ffffff',lg:['shield','TE'],r:[85,86,82]},
 {c:'LSU',n:'Tigers',a:'LSU',slot:'BTR',p:'#461d7c',s:'#fdd023',h:'#fdd023',lg:['shield','LS'],r:[84,90,85]},
 {c:'Notre Dame',n:'Fighting Irish',a:'ND',slot:'SBG',p:'#0c2340',s:'#c99700',h:'#c99700',lg:['shield','ND'],r:[83,82,86]},
 {c:'Oregon',n:'Ducks',a:'ORE',slot:'EUG',p:'#154733',s:'#fee123',h:'#154733',lg:['shield','OR'],r:[86,92,79]},
 {c:'Oklahoma',n:'Sooners',a:'OU',slot:'NOR',p:'#841617',s:'#fdf9d8',h:'#841617',lg:['shield','OU'],r:[90,84,80]},
 {c:'Clemson',n:'Tigers',a:'CLEM',slot:'UPS',p:'#f56600',s:'#522d80',h:'#f56600',lg:['shield','CL'],r:[84,85,85]},
 {c:'Penn State',n:'Nittany Lions',a:'PSU',slot:'HVB',p:'#041e42',s:'#ffffff',h:'#ffffff',lg:['shield','PS'],r:[80,80,88]},
 {c:'Florida State',n:'Seminoles',a:'FSU',slot:'TAL',p:'#782f40',s:'#ceb888',h:'#ceb888',lg:['shield','FS'],r:[83,88,82]},
 {c:'USC',n:'Trojans',a:'USC',slot:'LAC',p:'#990000',s:'#ffc72c',h:'#990000',lg:['shield','US'],r:[85,84,79]},
 {c:'Florida',n:'Gators',a:'FLA',slot:'GNV',p:'#0021a5',s:'#fa4616',h:'#0021a5',lg:['shield','FL'],r:[82,86,81]},
 {c:'Nebraska',n:'Cornhuskers',a:'NEB',slot:'LIN',p:'#e41c38',s:'#f5f1e7',h:'#ffffff',lg:['shield','NE'],r:[78,80,83]},
 {c:'Tennessee',n:'Volunteers',a:'TENN',slot:'KNX',p:'#ff8200',s:'#ffffff',h:'#ffffff',lg:['shield','TE'],r:[82,82,82]}
];
const TEAMS=[];
const BOWLS=['Frosted Pastry Bowl','Cheddar Crunch Bowl'];
const tName=t=>t.c+' '+t.n;
/* ---------- seeded RNG ---------- */
function mkRng(seed){let s=(seed|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,PI=Math.PI;
/* ---------- formations: [L (offense's right +), D (downfield +)] relative to the ball ---------- */
const OL_POS={LT:[-2.7,-0.75],LG:[-1.35,-0.7],C:[0,-0.55],RG:[1.35,-0.7],RT:[2.7,-0.75]};
const FORMS={
 I:{n:'I-Form',QB:[0,-1.25],RB:[0,-7],S:[0,-4.6],X:[-19,-0.8],Z:[19,-1.1],TE:[4.1,-0.9]},
 SG:{n:'Shotgun',QB:[0,-5],RB:[2,-5.2],S:[-11,-1.2],X:[-20,-0.8],Z:[19,-1.1],TE:[4.1,-0.9]},
 SB:{n:'Singleback',QB:[0,-1.25],RB:[0,-6.2],S:[-10,-1.2],X:[-19,-0.8],Z:[19,-1.1],TE:[4.1,-0.9]},
 GL:{n:'Goal Line',QB:[0,-1.25],RB:[0,-6],S:[0,-4.2],X:[-9,-0.8],Z:[9,-1.1],TE:[4.1,-0.9]}
};
const OKEYS=['QB','RB','X','Z','S','TE','LT','LG','C','RG','RT'];
/* routes: points [o,d] relative to the receiver; o = toward his sideline (+) or inside (-). end: 'go' keep running, 'set' settle */
const RT={
 go:{p:[[0,8],[0.5,45]],e:'go'},slant:{p:[[0,1.6],[-6,7],[-14,14]],e:'go'},hitch:{p:[[0,6],[0.3,5.2]],e:'set'},
 curl:{p:[[0,11],[-1.2,9.6]],e:'set'},out:{p:[[0,9.5],[4,10],[14,10]],e:'go'},dig:{p:[[0,12],[-5,12.5],[-22,12.5]],e:'go'},
 post:{p:[[0,11],[-5,19],[-12,40]],e:'go'},corner:{p:[[0,11],[5,18],[10,32]],e:'go'},flat:{p:[[2.5,0.8],[8,2.5],[13,3.5]],e:'go'},
 drag:{p:[[-1.5,2],[-12,4.5],[-28,5.5]],e:'go'},drag2:{p:[[-1.5,4],[-12,6.5],[-28,7.5]],e:'go'},seam:{p:[[0,9],[-1,30],[-1.5,46]],e:'go'},
 wheel:{p:[[4,-0.5],[9,4],[9.5,40]],e:'go'},swing:{p:[[3,-1.2],[8,-0.3],[12,2]],e:'go'},comeback:{p:[[0,14],[2.5,11.5]],e:'set'},
 screen:{p:[[3.5,-1.6],[7,-2.2],[8,-1.6]],e:'set'},check:{p:[[2,0],[3,4],[3,6]],e:'set'},fade:{p:[[1.5,10],[4,40]],e:'go'},
 hook:{p:[[0,7],[-0.5,6]],e:'set'}
};
/* offense playbook */
const PLAYS_O=[
 {id:'dive',n:'HB Dive',k:'run',f:'I',d:'Hand it to the back straight up the middle.',run:{c:'RB',p:[[0.6,-3.5],[0.8,-0.6],[0.9,4]],h:0.55},blk:{S:'lead'}},
 {id:'toss',n:'Toss Sweep',k:'run',f:'I',d:'Pitch it outside and race the edge.',run:{c:'RB',p:[[3,-5.6],[5.8,-3.4],[6.8,-0.4],[7.4,6]],h:0.25,toss:1},blk:{S:'lead'}},
 {id:'power',n:'Power Off-Tackle',k:'run',f:'SB',d:'Downhill run behind the left tackle.',run:{c:'RB',p:[[-1,-4],[-3.2,-0.8],[-3.6,4]],h:0.6},blk:{S:'lead'}},
 {id:'zone',n:'Inside Zone',k:'run',f:'SG',d:'Shotgun handoff, find the cut-back lane.',run:{c:'RB',p:[[0.8,-4.6],[1.2,-1],[1.5,4]],h:0.45},blk:{}},
 {id:'sneak',n:'QB Sneak',k:'run',f:'GL',d:'Short yardage. The QB pushes behind the center.',run:{c:'QB',p:[[0.3,-0.5],[0.4,2.5]],h:0},blk:{S:'lead'}},
 {id:'slants',n:'Slants',k:'pass',f:'SG',d:'Quick throw. Hit a receiver cutting inside.',r:{X:'slant',Z:'slant',S:'slant',TE:'hook',RB:'blk'},drop:0,quick:1},
 {id:'curlflat',n:'Curl Flats',k:'pass',f:'SB',d:'Curls outside, a back in the flat underneath.',r:{X:'curl',Z:'curl',S:'flat',TE:'seam',RB:'swing'},drop:3},
 {id:'mesh',n:'Mesh',k:'pass',f:'SG',d:'Two crossing drags rub off each other.',r:{X:'drag',Z:'drag2',S:'corner',TE:'dig',RB:'flat'},drop:0},
 {id:'verts',n:'Four Verticals',k:'pass',f:'SG',d:'Everybody goes deep. Take a shot.',r:{X:'go',Z:'go',S:'seam',TE:'seam',RB:'check'},drop:2},
 {id:'postcorner',n:'Post Corner',k:'pass',f:'SB',d:'Deep post and corner to stretch the safeties.',r:{X:'post',Z:'corner',S:'out',TE:'hook',RB:'blk'},drop:5},
 {id:'smash',n:'Smash',k:'pass',f:'SB',d:'Hitch underneath, corner over the top.',r:{X:'hitch',Z:'hitch',S:'corner',TE:'corner',RB:'check'},drop:3},
 {id:'screen',n:'HB Screen',k:'pass',f:'SG',d:'Linemen let the rush in, then lead the back.',r:{X:'go',Z:'go',S:'curl',TE:'blk',RB:'screen'},drop:3,screen:1},
 {id:'paboot',n:'PA Boot',k:'pass',f:'I',d:'Fake the handoff, roll right, throw deep.',r:{X:'post',Z:'comeback',S:'flat',TE:'drag2',RB:'fake'},drop:5,pa:1,boot:1},
 {id:'fg',n:'Field Goal',k:'fg',f:'FG',d:'Kick it through the uprights for 3.'},
 {id:'punt',n:'Punt',k:'punt',f:'PU',d:'Flip the field.'},
 {id:'kneel',n:'Kneel',k:'kneel',f:'I',d:'Take a knee and run the clock.'}
];
/* defensive roles in order: DE_L DT_L DT_R DE_R LB_W LB_M LB_S CB_L CB_R FS SS (all in the offense's L frame) */
const DKEYS=['DEL','DTL','DTR','DER','LBW','LBM','LBS','CBL','CBR','FS','SS'];
const D_BASE={DEL:[-3.6,0.9],DTL:[-1,0.9],DTR:[1,0.9],DER:[3.6,0.9],LBW:[-4,4.6],LBM:[0,4.8],LBS:[4,4.6],CBL:['X',6.5],CBR:['Z',6.5],FS:[-7,13],SS:[7,12]};
const R_='rush';
const PLAYS_D=[
 {id:'c2',n:'Cover 2',d:'Corners sit in the flats, two safeties split the deep field.',a:{LBW:['z',-8,8],LBM:['z',0,10],LBS:['z',8,8],CBL:['z',-16,5],CBR:['z',16,5],FS:['z',-11,19],SS:['z',11,19]},al:{FS:[-10,14],SS:[10,14],CBL:['X',4],CBR:['Z',4]}},
 {id:'c3',n:'Cover 3',d:'Three deep zones, four underneath. Safe against the deep ball.',a:{LBW:['z',-13,6],LBM:['z',0,9],LBS:['z',7,9],CBL:['z',-16,17],CBR:['z',16,17],FS:['z',0,21],SS:['z',13,6]},al:{FS:[0,15],SS:[8,8]}},
 {id:'c1',n:'Cover 1 Man',d:'Press man on everyone, one free safety deep.',a:{CBL:['m','X'],CBR:['m','Z'],SS:['m','TE'],LBW:['m','S'],LBS:['m','RB'],LBM:['z',0,8],FS:['z',0,21]},al:{CBL:['X',1.6],CBR:['Z',1.6],SS:[5,7],LBW:['S',4]}},
 {id:'c0',n:'Cover 0 Blitz',d:'Send six. All man, nobody deep. Get home fast.',a:{CBL:['m','X'],CBR:['m','Z'],SS:['m','S'],LBS:['m','TE'],FS:['m','RB'],LBW:[R_,-2],LBM:[R_,0.6]},al:{CBL:['X',1.6],CBR:['Z',1.6],SS:['S',4],FS:[0,8],LBW:[-2.2,3],LBM:[0.6,3]}},
 {id:'fire',n:'Fire Zone',d:'Two linebackers blitz, an end drops into coverage.',a:{DER:['z',12,6],LBW:[R_,-2],LBM:[R_,1],LBS:['z',6,9],SS:['z',-7,9],CBL:['z',-16,17],CBR:['z',16,17],FS:['z',0,21]},al:{LBW:[-2.5,3.2],LBM:[1,3.2]}},
 {id:'gl',n:'Goal Line',d:'Load the box and stuff the run.',a:{CBL:['m','X'],CBR:['m','Z'],SS:['m','TE'],FS:['m','S'],LBW:[R_,-3],LBM:[R_,0],LBS:['m','RB']},al:{CBL:['X',1.5],CBR:['Z',1.5],LBW:[-3,2.6],LBM:[0,2.8],LBS:[3,3.2],SS:[5,4],FS:[0,6]}},
 {id:'c4',n:'Cover 4',d:'Four deep quarters. Rally to anything short.',a:{LBW:['z',-12,6],LBM:['z',0,9],LBS:['z',12,6],CBL:['z',-15,18],CBR:['z',15,18],FS:['z',-5,18],SS:['z',5,18]},al:{FS:[-6,13],SS:[6,13]}},
 {id:'prev',n:'Prevent',d:'Three rush, everybody else deep. Keep it in front.',a:{DTR:['z',0,12],LBW:['z',-10,14],LBM:['z',0,16],LBS:['z',10,14],CBL:['z',-17,24],CBR:['z',17,24],FS:['z',-7,30],SS:['z',7,30]},al:{CBL:['X',10],CBR:['Z',10],FS:[-7,20],SS:[7,20],LBW:[-6,8],LBM:[0,9],LBS:[6,8]}}
];
const PEN={fs:['False Start',5,'off'],off:['Offsides',5,'def'],hold:['Holding',10,'off'],dpi:['Pass Interference',15,'def'],dog:['Delay of Game',5,'off']};
/* College teams. Internal IDs preserve previous saves and rivalry links. */

/* ---------- conferences ---------- */
// Football membership for the 2026 season, including football-only members.
// Source: https://site.api.espn.com/apis/v2/sports/football/college-football/standings?season=2026
const FT_CONFS=[
 {"id": "sec", "n": "Southeastern Conference", "sh": "SEC", "c": "#154f94", "rg": "2026 · 16 in game", "schools": ["ARK", "AUB", "BAMA", "FLA", "LSU", "MISS", "MIZ", "MSST", "OU", "SC", "TAMU", "TENN", "TEX", "UGA", "UK", "VAN"]},
 {"id": "bigten", "n": "Big Ten Conference", "sh": "Big Ten", "c": "#0076ae", "rg": "2026 · 18 in game", "schools": ["ILL", "IOWA", "IU", "MD", "MICH", "MINN", "MSU", "NEB", "NU", "ORE", "OSU", "PSU", "PUR", "RUT", "UCLA", "USC", "UW", "WIS"]},
 {"id": "big12", "n": "Big 12 Conference", "sh": "Big 12", "c": "#aa122a", "rg": "2026 · 16 in game", "schools": ["ARIZ", "ASU", "BAY", "BYU", "CIN", "CU", "HOU", "ISU", "KSU", "KU", "OKST", "TCU", "TTU", "UCF", "UTAH", "WVU"]},
 {"id": "acc", "n": "Atlantic Coast Conference", "sh": "ACC", "c": "#16294e", "rg": "2026 · 17 in game", "schools": ["BC", "CAL", "CLEM", "DUKE", "FSU", "GT", "LOU", "MIA", "NCSU", "PITT", "SMU", "STAN", "SYR", "UNC", "UVA", "VT", "WAKE"]},
 {"id": "pac-12", "n": "Pac-12 Conference", "sh": "Pac-12", "c": "#124467", "rg": "2026 · 8 in game", "schools": ["BSU", "CSU", "FRES", "ORST", "SDSU", "TXST", "USU", "WSU"]},
 {"id": "american", "n": "American Conference", "sh": "American", "c": "#9d1735", "rg": "2026 · 14 in game", "schools": ["ARMY", "CLT", "ECU", "FAU", "MEM", "NAVY", "RICE", "TEM", "TLSA", "TULN", "UAB", "UNT", "USF", "UTSA"]},
 {"id": "mountainwest", "n": "Mountain West Conference", "sh": "Mountain West", "c": "#502a84", "rg": "2026 · 10 in game", "schools": ["AF", "HAW", "NDSU", "NEV", "NIU", "SJSU", "UNLV", "UNM", "UTEP", "WYO"]},
 {"id": "sunbelt", "n": "Sun Belt Conference", "sh": "Sun Belt", "c": "#103c60", "rg": "2026 · 14 in game", "schools": ["APP", "ARST", "CCU", "GASO", "GAST", "JMU", "LT", "MRSH", "ODU", "TROY", "UL", "ULM", "USA", "USM"]},
 {"id": "mac", "n": "Mid-American Conference", "sh": "MAC", "c": "#244785", "schools": ["AKR", "BALL", "BGSU", "BUFF", "CMU", "EMU", "KENT", "M-OH", "MASS", "OHIO", "SAC", "TOL", "WMU"], "rg": "2026 · 13 in game"},
 {"id": "cusa", "n": "Conference USA", "sh": "CUSA", "c": "#a42c33", "schools": ["DEL", "FIU", "JXST", "KENN", "LIB", "MOST", "MTSU", "NMSU", "SHSU", "WKU"], "rg": "2026 · 10 in game"},
 {"id": "ind", "n": "FBS Independents", "sh": "Independent", "c": "#866220", "rg": "2026 · 2 in game", "schools": ["CONN", "ND"]}
];
const ftLeague=abbr=>FT_CONFS.find(c=>c.schools.includes(abbr)).id;
/* [id, city, nickname, abbr, primary, secondary, accent, prestige 1-6, mascot, badge shape, logo style, stadium, capacity, home-field vibe]
   Stable ids retain the previous save order. */
const FT_RAW={
 mag:[
  ['aub','Auburn','Tigers','AUB','#0c2340','#e87722','#f4f1e8',5,'cat','shield','mascot','Plains Oak Field',88000,'A war-cry flyover before kickoff and rolled oaks after every win'],
  ['oxf','Ole Miss','Rebels','MISS','#ce1126','#14213d','#13294b',4,'bear','crest','mascot','Magnolia Grove Stadium',64000,'Bow ties, sundresses and tailgates under ten thousand tents'],
  ['stk','Mississippi State','Bulldogs','MSST','#660000','#c1c6c8','#ffffff',3,'hound','shield','mascot','Prairie Bell Field',61000,'Cowbells. So many cowbells. You will hear them in your sleep'],
  ['fay','Arkansas','Razorbacks','ARK','#9d2235','#ffffff','#ffffff',4,'boar','circle','mascot','Ozark Ridge Stadium',76000,'A whole state hollering the hog call in unison'],
  ['cola','South Carolina','Gamecocks','SC','#73000a','#000000','#f4f1e8',4,'rooster','shield','mascot','Congaree Yard',80000,'A crowing anthem before kickoff and a stadium that sways'],
  ['hat','Southern Miss','Golden Eagles','USM','#101820','#ffab00','#ffffff',2,'eagle','crest','mascot','Longleaf Rock',36000,'Pine-woods grit and a gold-clad student section'],
  ['mob','South Alabama','Jaguars','USA','#00205b','#bf0d3e','#ffffff',2,'cougar','hex','mascot','Bayfront Field',25000,'Gulf breeze, brass horns and a scrappy young program'],
  ['try','Troy','Trojans','TROY','#8a2432','#b1b3b3','#1d1f24',2,'gladiator','shield','mascot','Pike County Field',30000,'Shields up: a small-town crowd that plays giant-killer']],
 sat:[
  ['mia','Miami','Hurricanes','MIA','#005030','#f47321','#ffffff',5,'cyclone','circle','mascot','Biscayne Storm Bowl',65000,'Swagger, smoke and a tunnel run straight out of a hurricane'],
  ['tpa','South Florida','Bulls','USF','#006747','#cfc493','#ffffff',3,'bull','shield','mascot','Bayshore Field',65000,'Afternoon thunderstorms and a bull-horn salute on every big stop'],
  ['orl','UCF','Knights','UCF','#121212','#ffc904','#ffffff',4,'knight','crest','mascot','Lake Nona Castle Field',45000,'Theme-park town with a moat-deep home-field edge'],
  ['atl','Georgia Tech','Yellow Jackets','GT','#003057','#b3a369','#ffffff',4,'hornet','hex','mascot','Midtown Hive',55000,'Downtown skyline, a buzzing whistle and a vintage car on the sideline'],
  ['boc','Florida Atlantic','Owls','FAU','#003366','#cc0000','#ffffff',2,'owl','circle','mascot','Seabreeze Stadium',30000,'Ocean breeze, palm trees and night games that stay warm'],
  ['sbo','Georgia Southern','Eagles','GASO','#011e41','#ffffff','#e2a92b',2,'eagle','shield','combo','Swamp Pine Field',25000,'Old-school option offense and an eagle flight before kickoff'],
  ['grn','East Carolina','Pirates','ECU','#592a8a','#fdc82f','#ffffff',3,'sailor','shield','mascot','Tobacco Dock Stadium',51000,'A cannon blast after every score and a crowd that loves an upset'],
  ['boo','App State','Mountaineers','APP','#151515','#ffcc00','#ffffff',3,'lumberjack','crest','mascot','Mountain Rock Field',30000,'Mile-high cold, a black-and-gold crowd and a famous giant-killing streak']],
 brl:[
  ['chh','North Carolina','Tar Heels','UNC','#7bafd4','#13294b','#ffffff',4,'ram','circle','mascot','Pine Hollow Stadium',50000,'Sky-blue Saturdays among the tall pines'],
  ['ral','NC State','Wolfpack','NCSU','#cc0000','#ffffff','#ffffff',4,'wolf','shield','mascot','Capital Den',57000,'A howling student section and a defense that hunts in packs'],
  ['dur','Duke','Blue Devils','DUKE','#003087','#ffffff','#ffffff',3,'devil','shield','mascot','Tobacco Road Field',40000,'A crowd better known for hoops that still brings the heat'],
  ['bla','Virginia Tech','Hokies','VT','#861f41','#e5751f','#ffffff',4,'turkey','shield','mascot','Ridgeback Valley Stadium',66000,'Sixty thousand fans jumping in unison when the heavy-metal intro hits'],
  ['cvl','Virginia','Cavaliers','UVA','#232d4b','#e57200','#ffffff',3,'knight','shield','mascot','Lawn Hill Stadium',61000,'Sport coats, sabres and a polished college-town crowd'],
  ['lou','Louisville','Cardinals','LOU','#ad0000','#111111','#e6b33a',4,'cardinal','circle','mascot','Derby City Field',60000,'Horse-country hats and fireworks over the river'],
  ['mgt','West Virginia','Mountaineers','WVU','#002855','#eaaa00','#ffffff',4,'lumberjack','shield','mascot','Hilltop Holler Stadium',60000,'A sing-along country anthem and a couch-burning reputation'],
  ['pit','Pitt','Panthers','PITT','#003594','#ffb81c','#ffffff',4,'cougar','crest','mascot','Steel Bluff Field',68000,'Steel-town toughness with a big-city stadium']],
 lks:[
  ['mad','Wisconsin','Badgers','WIS','#c5050c','#ffffff','#2b2d33',5,'badger','shield','mascot','Lakeside Isthmus Stadium',80000,'The whole stadium jumps between the third and fourth quarters'],
  ['eln','Michigan State','Spartans','MSU','#18453b','#ffffff','#ffffff',4,'gladiator','shield','mascot','Red Cedar Coliseum',75000,'Bronze-statue pride and a cold-weather, smash-mouth defense'],
  ['mpl','Minnesota','Golden Gophers','MINN','#7a0019','#ffcc33','#ffffff',3,'gopher','circle','mascot','Mississippi Bluff Field',50000,'Ski-pole tailgates and a battle for an old wooden axe'],
  ['wla','Purdue','Boilermakers','PUR','#171717','#ceb888','#ffffff',3,'engineer','crest','mascot','Wabash Works Field',61000,'A giant bass drum and a habit of wrecking top-five teams'],
  ['evn','Northwestern','Wildcats','NU','#4e2a84','#ffffff','#ffffff',3,'cat','shield','mascot','Lakefront Ivy Field',47000,'Brainy and stubborn: a quiet crowd that gets loud late'],
  ['cpk','Maryland','Terrapins','MD','#e03a3e','#ffd520','#24272d',3,'turtle','hex','mascot','Beltway Shell Stadium',51000,'Crab-shack tailgates and a flag-pattern student section'],
  ['pis','Rutgers','Scarlet Knights','RUT','#cc0033','#ffffff','#ffffff',2,'knight','shield','combo','Raritan Bank Field',52000,'The oldest game in the sport started near here, and they never let you forget it'],
  ['cin','Cincinnati','Bearcats','CIN','#131313','#e00122','#ffffff',3,'bear','circle','mascot','Riverbend Bowl',40000,'A bowl dug into the city hills with skyline views']],
 bpr:[
  ['stw','Oklahoma State','Cowboys','OKST','#fe5c00','#111111','#ffffff',4,'cowboy','shield','mascot','Prairie Ranch Stadium',60000,'Orange-out Saturdays, horse-drawn wagon and a pistol-fired kickoff'],
  ['mhk','Kansas State','Wildcats','KSU','#512888','#d1d1d1','#ffffff',3,'cat','crest','mascot','Flint Hills Field',50000,'A purple-clad farm town where everyone knows the fight song'],
  ['law','Kansas','Jayhawks','KU','#0051ba','#e8000d','#ffffff',3,'hawk','circle','mascot','Kaw River Field',47000,'A slow, eerie chant rolls down the hill and gives visitors chills'],
  ['ame','Iowa State','Cyclones','ISU','#c8102e','#f1be48','#ffffff',3,'cyclone','shield','mascot','Prairie Wind Stadium',61000,'Corn-belt loyalty: they sell out even when the wind howls'],
  ['icy','Iowa','Hawkeyes','IOWA','#111111','#ffcd00','#ffffff',4,'hawk','shield','mascot','Cornfield Canyon Stadium',69000,'Black-and-gold stripes in the stands and a wave to the kids next door'],
  ['tul','Tulsa','Golden Hurricane','TLSA','#002d72','#c5b783','#c8102e',2,'cyclone','hex','mascot','Oil Derrick Field',30000,'A small private-school crowd with a big-storm attitude'],
  ['bou','Colorado','Buffaloes','CU','#171717','#cfb87c','#a7b1b7',3,'bison','shield','mascot','Flatirons Field',50000,'A live bison sprint before kickoff with the mountains behind'],
  ['far','North Dakota State','Bison','NDSU','#006a31','#ffc72c','#ffffff',3,'bison','crest','mascot','Red River Dome',19000,'Indoors, sold out and the loudest little dome on the plains']],
 lst:[
  ['lbk','Texas Tech','Red Raiders','TTU','#cc0000','#111111','#c0c8ce',4,'horse','shield','mascot','Caprock Field',60000,'Tortillas fly and a masked rider charges across the field'],
  ['wac','Baylor','Bears','BAY','#154734','#ffb81c','#ffffff',4,'bear','shield','mascot','Brazos Riverfront Stadium',45000,'A riverside stadium where fans boat in for kickoff'],
  ['ftw','TCU','Horned Frogs','TCU','#4d1979','#a3a9ac','#ffffff',4,'frog','crest','mascot','Cowtown Field',45000,'Cowtown cool with a purple, hard-hitting defense'],
  ['cst','Texas A&M','Aggies','TAMU','#500000','#ffffff','#ffffff',5,'hound','shield','combo','Brazos Bonfire Field',102000,'Midnight yell practice and a hundred thousand standing for four quarters'],
  ['hou','Houston','Cougars','HOU','#c8102e','#ffffff','#ffffff',3,'cougar','circle','mascot','Bayou Pride Stadium',40000,'An air-raid offense and a big-city, big-play crowd'],
  ['dal','SMU','Mustangs','SMU','#0033a0','#c8102e','#ffffff',3,'horse','shield','mascot','Boulevard Field',32000,'Big-money tailgates on the boulevard and a horse running the sideline'],
  ['den','North Texas','Mean Green','UNT','#00853e','#ffffff','#ffffff',2,'eagle','circle','mascot','Denton Square Field',30000,'A green wave crowd that yells louder than its size'],
  ['smc','Texas State','Bobcats','TXST','#501214','#8d734a','#ffffff',2,'cougar','hex','mascot','River Spring Field',30000,'Hill-country springs and a rising young program']],
 smt:[
  ['boi','Boise State','Broncos','BSU','#0033a0','#d64309','#ffffff',4,'horse','crest','mascot','Snake River Field',36000,'A legendary blue-tinted field and trick plays on the big stage'],
  ['pro','BYU','Cougars','BYU','#002e5d','#ffffff','#ffffff',4,'cougar','shield','mascot','Wasatch Mountain Field',63000,'A mountain bowl with a giant letter on the hillside'],
  ['slc','Utah','Utes','UTAH','#cc0000','#111111','#ffffff',4,'hawk','circle','mascot','Red Butte Field',51000,'A third-down stomp that rattles the whole canyon'],
  ['lar','Wyoming','Cowboys','WYO','#492f24','#ffc425','#ffffff',2,'cowboy','shield','mascot','High Plains Bowl',29000,'Seven thousand feet up, snow in October and a bucking-bronco pride'],
  ['fco','Colorado State','Rams','CSU','#1e4d2b','#c8c372','#ffffff',2,'ram','shield','mascot','Canyon Gate Stadium',36000,'An on-campus bowl with Rocky Mountain sunsets'],
  ['abq','New Mexico','Lobos','UNM','#ba0c2f','#a7a8aa','#c0c8ce',2,'wolf','hex','mascot','Sandia Pit',39000,'Green-chile smoke and a sunken bowl called the pit'],
  ['cos','Air Force','Falcons','AF','#003087','#8a8d8f','#ffffff',3,'hawk','crest','combo','Front Range Field',46000,'Jet flyovers, a falcon flight and a triple-option offense'],
  ['lgn','Utah State','Aggies','USU','#0f2439','#a2aaad','#ffffff',2,'bull','circle','mascot','Cache Valley Field',25000,'A student section that jumps on the bleachers all game']],
 pac:[
  ['sea','Washington','Huskies','UW','#4b2e83','#b7a57a','#ffffff',5,'wolf','shield','mascot','Lakeside Sound Stadium',70000,'Boats tailgating on the lake and the loudest roof in the West'],
  ['pul','Washington State','Cougars','WSU','#981e32','#a2aaad','#ffffff',3,'cougar','shield','mascot','Palouse Field',32000,'A wheat-country crowd that flies a flag at every pregame show'],
  ['cor','Oregon State','Beavers','ORST','#dc4405','#111111','#ffffff',3,'beaver','circle','mascot','Willamette Lodge Field',35000,'Rain, sawdust and orange-out nights in the valley'],
  ['brk','California','Golden Bears','CAL','#003262','#fdb515','#ffffff',4,'bear','shield','mascot','Strawberry Canyon Field',63000,'A hillside bowl with a bay view and a notoriously wild band'],
  ['wwd','UCLA','Bruins','UCLA','#2774ae','#ffd100','#ffffff',4,'bear','circle','mascot','Arroyo Bowl',88000,'Sunset over the mountains and an eight-clap chant'],
  ['tem','Arizona State','Sun Devils','ASU','#8c1d40','#ffc627','#ffffff',4,'devil','shield','mascot','Desert Butte Stadium',53000,'Night games that start at a hundred degrees and a pitchfork salute'],
  ['tuc','Arizona','Wildcats','ARIZ','#0c234b','#ab0520','#ffffff',3,'cat','crest','mascot','Saguaro Bowl',50000,'Desert sunsets and a student section in red, white and blue'],
  ['fre','Fresno State','Bulldogs','FRES','#db0032','#002e6d','#ffffff',2,'hound','shield','mascot','Valley Dog Field',41000,'A farm-valley crowd that loves to beat a power-conference visitor']],
 extra:[
  ["fbs2636", "UTSA", "Roadrunners", "UTSA", "#0c2340", "#f15a22", "#ffffff", 3, "bull", "shield", "mono", "Alamodome", 65000, "Alamodome"],
  ["fbs235", "Memphis", "Tigers", "MEM", "#004991", "#8e908f", "#ffffff", 4, "bull", "shield", "mono", "Simmons Bank Liberty Stadium", 58000, "Simmons Bank Liberty Stadium"],
  ["fbs349", "Army", "Black Knights", "ARMY", "#000000", "#d3bc8d", "#ffffff", 3, "bull", "shield", "mono", "Michie Stadium", 38000, "Michie Stadium"],
  ["fbs5", "UAB", "Blazers", "UAB", "#1a5632", "#fdb913", "#ffffff", 2, "bull", "shield", "mono", "Protective Stadium", 47000, "Protective Stadium"],
  ["fbs2655", "Tulane", "Green Wave", "TULN", "#006747", "#418fde", "#ffffff", 4, "bull", "shield", "mono", "Yulman Stadium", 30000, "Yulman Stadium"],
  ["fbs2426", "Navy", "Midshipmen", "NAVY", "#00225b", "#b5a67c", "#ffffff", 3, "bull", "shield", "mono", "Navy-Marine Corps Memorial Stadium", 34000, "Navy-Marine Corps Memorial Stadium"],
  ["fbs218", "Temple", "Owls", "TEM", "#a41e35", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Lincoln Financial Field", 69000, "Lincoln Financial Field"],
  ["fbs242", "Rice", "Owls", "RICE", "#00205b", "#c1c6c8", "#ffffff", 2, "bull", "shield", "mono", "Rice Stadium", 47000, "Rice Stadium"],
  ["fbs2429", "Charlotte", "49ers", "CLT", "#005035", "#a49665", "#ffffff", 2, "bull", "shield", "mono", "Jerry Richardson Stadium", 15000, "Jerry Richardson Stadium"],
  ["fbs154", "Wake Forest", "Demon Deacons", "WAKE", "#ceb888", "#2c2a29", "#ffffff", 3, "bull", "shield", "mono", "Allegacy Federal Credit Union Stadium", 31000, "Allegacy Federal Credit Union Stadium"],
  ["fbs24", "Stanford", "Cardinal", "STAN", "#8c1515", "#ffffff", "#ffffff", 3, "bull", "shield", "mono", "Stanford Stadium", 50000, "Stanford Stadium"],
  ["fbs103", "Boston College", "Eagles", "BC", "#8c2232", "#dbcca6", "#ffffff", 3, "bull", "shield", "mono", "Alumni Stadium", 44500, "Alumni Stadium"],
  ["fbs183", "Syracuse", "Orange", "SYR", "#000e54", "#ff431b", "#ffffff", 3, "bull", "shield", "mono", "JMA Wireless Dome", 43000, "JMA Wireless Dome"],
  ["fbs84", "Indiana", "Hoosiers", "IU", "#970310", "#ffffff", "#ffffff", 6, "bull", "shield", "mono", "Memorial Stadium", 53000, "Memorial Stadium"],
  ["fbs356", "Illinois", "Fighting Illini", "ILL", "#ff5f05", "#13294b", "#ffffff", 4, "bull", "shield", "mono", "Memorial Stadium", 60670, "Memorial Stadium"],
  ["fbs2335", "Liberty", "Flames", "LIB", "#0a254e", "#b72025", "#ffffff", 3, "bull", "shield", "mono", "Williams Stadium", 25000, "Williams Stadium"],
  ["fbs55", "Jacksonville State", "Gamecocks", "JXST", "#cc0000", "#000000", "#ffffff", 3, "bull", "shield", "mono", "AmFirst Stadium", 24000, "AmFirst Stadium"],
  ["fbs2393", "Middle Tennessee", "Blue Raiders", "MTSU", "#036eb7", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Floyd Stadium", 31000, "Floyd Stadium"],
  ["fbs338", "Kennesaw State", "Owls", "KENN", "#fdbb30", "#0b1315", "#ffffff", 2, "bull", "shield", "mono", "Fifth Third Stadium", 11000, "Fifth Third Stadium"],
  ["fbs48", "Delaware", "Blue Hens", "DEL", "#00539f", "#ffd200", "#ffffff", 2, "bull", "shield", "mono", "Delaware Stadium", 18000, "Delaware Stadium"],
  ["fbs2229", "Florida International", "Panthers", "FIU", "#091f3f", "#c3993f", "#ffffff", 2, "bull", "shield", "mono", "Pitbull Stadium", 20000, "Pitbull Stadium"],
  ["fbs98", "Western Kentucky", "Hilltoppers", "WKU", "#e13a3e", "#ffffff", "#ffffff", 3, "bull", "shield", "mono", "Houchens Industries–L.T. Smith Stadium", 22000, "Houchens Industries–L.T. Smith Stadium"],
  ["fbs2623", "Missouri State", "Bears", "MOST", "#5e0009", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Plaster Stadium", 17500, "Plaster Stadium"],
  ["fbs166", "New Mexico State", "Aggies", "NMSU", "#7e141b", "#231f20", "#ffffff", 2, "bull", "shield", "mono", "Aggie Memorial Stadium", 28000, "Aggie Memorial Stadium"],
  ["fbs2534", "Sam Houston", "Bearkats", "SHSU", "#f56423", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Bowers Stadium", 14000, "Bowers Stadium"],
  ["fbs41", "UConn", "Huskies", "CONN", "#0c2340", "#a2aaad", "#ffffff", 3, "bull", "shield", "mono", "Rentschler Field", 40000, "Rentschler Field"],
  ["fbs2649", "Toledo", "Rockets", "TOL", "#0b2240", "#ffcd00", "#ffffff", 3, "bull", "shield", "mono", "Glass Bowl", 26000, "Glass Bowl"],
  ["fbs193", "Miami (OH)", "RedHawks", "M-OH", "#c41230", "#ffffff", "#ffffff", 3, "bull", "shield", "mono", "Yager Stadium", 24000, "Yager Stadium"],
  ["fbs195", "Ohio", "Bobcats", "OHIO", "#154734", "#ffffff", "#ffffff", 3, "bull", "shield", "mono", "Peden Stadium", 24000, "Peden Stadium"],
  ["fbs2084", "Buffalo", "Bulls", "BUFF", "#005bbb", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "UB Stadium", 29000, "UB Stadium"],
  ["fbs2711", "Western Michigan", "Broncos", "WMU", "#532e1f", "#f1c500", "#ffffff", 3, "bull", "shield", "mono", "Waldo Stadium", 30000, "Waldo Stadium"],
  ["fbs113", "Massachusetts", "Minutemen", "MASS", "#881c1c", "#ffffff", "#ffffff", 1, "bull", "shield", "mono", "McGuirk Alumni Stadium", 17000, "McGuirk Alumni Stadium"],
  ["fbs2117", "Central Michigan", "Chippewas", "CMU", "#4c0027", "#fbab18", "#ffffff", 2, "bull", "shield", "mono", "Kelly/Shorts Stadium", 30000, "Kelly/Shorts Stadium"],
  ["fbs2199", "Eastern Michigan", "Eagles", "EMU", "#006938", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Rynearson Stadium", 30000, "Rynearson Stadium"],
  ["fbs189", "Bowling Green", "Falcons", "BGSU", "#fd5000", "#4f2c1d", "#ffffff", 2, "bull", "shield", "mono", "Doyt Perry Stadium", 24000, "Doyt Perry Stadium"],
  ["fbs2309", "Kent State", "Golden Flashes", "KENT", "#002664", "#eaab00", "#ffffff", 1, "bull", "shield", "mono", "Dix Stadium", 25000, "Dix Stadium"],
  ["fbs2050", "Ball State", "Cardinals", "BALL", "#ba0c2f", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Scheumann Stadium", 22000, "Scheumann Stadium"],
  ["fbs2006", "Akron", "Zips", "AKR", "#041e42", "#c5b783", "#ffffff", 1, "bull", "shield", "mono", "InfoCision Stadium", 30000, "InfoCision Stadium"],
  ["fbs16", "Sacramento State", "Hornets", "SAC", "#00573C", "#cdb97d", "#ffffff", 2, "bull", "shield", "mono", "Hornet Stadium", 21000, "Hornet Stadium"],
  ["fbs2439", "UNLV", "Rebels", "UNLV", "#cf0a2c", "#cac8c8", "#ffffff", 4, "bull", "shield", "mono", "Allegiant Stadium", 65000, "Allegiant Stadium"],
  ["fbs2440", "Nevada", "Wolf Pack", "NEV", "#041e42", "#8a8d8f", "#ffffff", 2, "bull", "shield", "mono", "Mackay Stadium", 27000, "Mackay Stadium"],
  ["fbs23", "San José State", "Spartans", "SJSU", "#0038a8", "#ffb81a", "#ffffff", 2, "bull", "shield", "mono", "CEFCU Stadium", 18000, "CEFCU Stadium"],
  ["fbs62", "Hawai'i", "Rainbow Warriors", "HAW", "#005737", "#000000", "#ffffff", 3, "bull", "shield", "mono", "Clarence T.C. Ching Athletics Complex", 17000, "Clarence T.C. Ching Athletics Complex"],
  ["fbs2459", "Northern Illinois", "Huskies", "NIU", "#c8102e", "#000000", "#ffffff", 3, "bull", "shield", "mono", "Huskie Stadium", 23000, "Huskie Stadium"],
  ["fbs2638", "UTEP", "Miners", "UTEP", "#ff8200", "#041e42", "#ffffff", 2, "bull", "shield", "mono", "Sun Bowl", 46000, "Sun Bowl"],
  ["fbs21", "San Diego State", "Aztecs", "SDSU", "#a6192e", "#000000", "#ffffff", 3, "bull", "shield", "mono", "Snapdragon Stadium", 35000, "Snapdragon Stadium"],
  ["fbs96", "Kentucky", "Wildcats", "UK", "#0033a0", "#ffffff", "#ffffff", 4, "bull", "shield", "mono", "Kroger Field", 61000, "Kroger Field"],
  ["fbs142", "Missouri", "Tigers", "MIZ", "#f1b82d", "#000000", "#ffffff", 4, "bull", "shield", "mono", "Faurot Field", 62000, "Faurot Field"],
  ["fbs238", "Vanderbilt", "Commodores", "VAN", "#000000", "#cfae70", "#ffffff", 4, "bull", "shield", "mono", "FirstBank Stadium", 40000, "FirstBank Stadium"],
  ["fbs256", "James Madison", "Dukes", "JMU", "#450084", "#cbb677", "#ffffff", 4, "bull", "shield", "mono", "Bridgeforth Stadium", 25000, "Bridgeforth Stadium"],
  ["fbs276", "Marshall", "Thundering Herd", "MRSH", "#00b140", "#000000", "#ffffff", 3, "bull", "shield", "mono", "Joan C. Edwards Stadium", 38000, "Joan C. Edwards Stadium"],
  ["fbs2247", "Georgia State", "Panthers", "GAST", "#0039a6", "#ffffff", "#ffffff", 2, "bull", "shield", "mono", "Center Parc Stadium", 25000, "Center Parc Stadium"],
  ["fbs324", "Coastal Carolina", "Chanticleers", "CCU", "#006f71", "#a27752", "#ffffff", 3, "bull", "shield", "mono", "Brooks Stadium", 21000, "Brooks Stadium"],
  ["fbs295", "Old Dominion", "Monarchs", "ODU", "#003768", "#a1d2f1", "#ffffff", 3, "bull", "shield", "mono", "S.B. Ballard Stadium", 22000, "S.B. Ballard Stadium"],
  ["fbs309", "Louisiana", "Ragin' Cajuns", "UL", "#ce181e", "#000000", "#ffffff", 3, "bull", "shield", "mono", "Cajun Field", 30000, "Cajun Field"],
  ["fbs2348", "Louisiana Tech", "Bulldogs", "LT", "#003087", "#cb333b", "#ffffff", 2, "bull", "shield", "mono", "Joe Aillet Stadium", 28000, "Joe Aillet Stadium"],
  ["fbs2032", "Arkansas State", "Red Wolves", "ARST", "#cc092f", "#000000", "#ffffff", 2, "bull", "shield", "mono", "Centennial Bank Stadium", 30000, "Centennial Bank Stadium"],
  ["fbs2433", "UL Monroe", "Warhawks", "ULM", "#840029", "#fdb913", "#ffffff", 2, "bull", "shield", "mono", "Malone Stadium", 30000, "Malone Stadium"]
 ]
};
/* rivalries [a, b, game, trophy]: mirror real regional pairings with original trophy names. The first pair per team sets team.rival; extra pairs are trophy games only. */
const FT_RIVALS=[
 ['fbs349','fbs2426','Army–Navy Game','Thompson Cup'],
 ['fbs84','wla','Indiana–Purdue','Old Oaken Bucket'],
 ['fbs356','evn','Illinois–Northwestern','Land of Lincoln Trophy'],
 ['fbs24','brk','Big Game','Stanford Axe'],
 ['fbs96','lou','Kentucky–Louisville','Governor’s Cup'],
 ['oxf','stk','The Magnolia Brawl','The Magnolia Bell'],['aub','try','The Alabama Plains Game',''],['fay','cola','The Ozark-Palmetto Game',''],['hat','mob','The Gulf Pines Game',''],['aub','cola','The Iron Gin Classic','The Iron Gin'],
 ['tpa','orl','The I-4 Clash','The Citrus Cannon'],['sbo','boo','The Old Hate','The Longleaf Lantern'],['mia','boc','The Gold Coast Game',''],['atl','grn','The Piedmont Pirate Game',''],
 ['bla','cvl','The Shenandoah Showdown','The Shenandoah Cup'],['mgt','pit','The Backyard Bash','The Coal Lantern'],['chh','ral','The Triangle Game',''],['dur','lou','The Bluegrass Devil Game',''],
 ['mad','mpl','The Northwoods War','The Northwoods Axe'],['eln','wla','The Iron Rail Game','The Iron Rail'],['cpk','pis','The Turnpike Game',''],['evn','cin','The Lake-River Game',''],
 ['mhk','law','The Sunflower Scrap','The Wheat Sheaf'],['ame','icy','The Corn Crib Clash','The Golden Corn Crib'],['stw','tul','The Turnpike Tussle',''],['bou','far','The Herd Game',''],
 ['ftw','dal','The Trinity Feud','The Brass Spur'],['lbk','wac','The Caprock Classic','The Caprock Lantern'],['cst','hou','The Gulf Coast Game',''],['den','smc','The I-35 Game',''],
 ['pro','slc','The Wasatch War','The Wasatch Bell'],['lar','fco','The Border Feud','The Iron Spur'],['boi','lgn','The Snake River Game',''],['abq','cos','The High Desert Game',''],
 ['sea','pul','The Evergreen Clash','The Orchard Cup'],['tem','tuc','The Territorial Feud','The Saguaro Cup'],['brk','wwd','The Golden State Game',''],['cor','fre','The Valley Game','']
];
/* old (v1 module) team ids -> new ids, by city where possible, else the nearest program in the same region */
const FT_IDMAP={aus:'smc',ftw:'ftw',hou:'hou',dal:'dal',sat:'smc',elp:'abq',okc:'stw',tul:'tul',ath:'atl',atl:'atl',sav:'sbo',mac:'aub',col:'cola',cha:'chh',ral:'ral',aug:'cola',
 tpa:'tpa',mia:'mia',gnv:'orl',tal:'orl',mob:'mob',bir:'aub',nol:'hat',jxn:'stk',knx:'boo',nas:'lou',mem:'oxf',lex:'lou',lou:'lou',cht:'boo',roa:'bla',chs:'mgt',
 cle:'pit',det:'eln',chi:'evn',mil:'mad',dul:'mpl',ind:'wla',tol:'cin',grr:'eln',oma:'ame',wic:'mhk',kc:'law',dsm:'ame',fsd:'far',top:'mhk',stl:'law',far:'far',
 den:'bou',slc:'slc',boi:'boi',bzm:'lgn',chy:'lar',abq:'abq',tuc:'tuc',rno:'boi',sea:'sea',por:'cor',sac:'brk',sdg:'wwd',sfo:'brk',lax:'wwd',eug:'cor',spk:'pul'};
const FT_TEAMS=[];const FT_BYID={};
(function(){for(const r of Object.values(FT_RAW).flat()){const t={id:r[0],city:r[1],nick:r[2],abbr:r[3],colors:[r[4],r[5],r[6]],prestige:r[7],
  logo:{ms:r[8],sh:r[9],st:r[10],mono:r[3].length<=2?r[3]:r[3].slice(0,1)},stadium:{name:r[11],cap:r[12]},vibe:r[13],conf:ftLeague(r[3]),rival:'',rivalry:null,trophies:[]};
  t.uni=ftDefaultUni(t);FT_TEAMS.push(t);FT_BYID[t.id]=t}
 for(const rv of FT_RIVALS){const a=FT_BYID[rv[0]],b=FT_BYID[rv[1]];if(!a||!b)continue;
  if(rv[3]){a.trophies.push({vs:b.id,name:rv[2],trophy:rv[3]});b.trophies.push({vs:a.id,name:rv[2],trophy:rv[3]})}
  if(a.rival||b.rival)continue;a.rival=b.id;b.rival=a.id;const info={name:rv[2],trophy:rv[3]};a.rivalry=Object.assign({vs:b.id},info);b.rivalry=Object.assign({vs:a.id},info)}})();
function ftDefaultUni(t){const p=t.colors[0],s=t.colors[1];return{helmet:ftLum(p)<0.18&&ftLum(s)>0.3?'s':'p',jersey:'p',pants:ftLum(s)>0.55?'s':'w',mask:ftLum(p)<0.25?'g':'k',stripe:'single'}}
const ftTeam=id=>FT_BYID[id]||ftCustomList().find(t=>t.id===id)||null;
const ftName=t=>t.city+' '+t.nick;
const ftConf=id=>FT_CONFS.find(c=>c.id===id)||null;
const ftConfTeams=id=>TEAMS.slice(0,FT_BASE).map(t=>t.ftT).filter(t=>t.conf===id);

/* ---------- colour helpers ---------- */
function ftRgb(h){h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const c=parseInt(h,16)||0;return[c>>16&255,c>>8&255,c&255]}
function ftHex(a){return'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function ftLum(h){const c=ftRgb(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]}
function ftContrast(a,b){const x=ftLum(a),y=ftLum(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
function ftMix(a,b,t){const x=ftRgb(a),y=ftRgb(b);return ftHex(x.map((v,i)=>v+(y[i]-v)*t))}
const ftHexOk=c=>/^#[0-9a-f]{6}$/i.test(String(c||''));
function ftRng(seed){let s=(seed|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ftHash(str){let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const ftEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- vector path tools ----------
   Mascots are authored in a 100-unit box centred on 0,0 (y down). A half outline ("h") starts and ends
   on the centre line and is mirrored into one closed symmetric silhouette (no seam). Parts:
   m = drawn on the right and mirrored on the left, d = drawn once. Only M L Q C in half outlines. */
function ftMirror(s){const tk=s.match(/[MLQC]|-?\d*\.?\d+/g);const seg=[];let i=0,cmd='';
 while(i<tk.length){if(/[MLQC]/.test(tk[i]))cmd=tk[i++];const n=cmd==='C'?6:cmd==='Q'?4:2;seg.push({c:cmd,p:tk.slice(i,i+n).map(Number)});i+=n;if(cmd==='M')cmd='L'}
 const end=k=>{const p=seg[k].p;return[p[p.length-2],p[p.length-1]]};let out=s.trim();
 for(let k=seg.length-1;k>=1;k--){const S0=end(k-1),q=seg[k],p=q.p;const f=(x,y)=>(-x)+' '+y;
  if(q.c==='L')out+=' L'+f(S0[0],S0[1]);else if(q.c==='Q')out+=' Q'+f(p[0],p[1])+' '+f(S0[0],S0[1]);else out+=' C'+f(p[2],p[3])+' '+f(p[0],p[1])+' '+f(S0[0],S0[1])}
 return out+' Z'}
const FT_PC={};
function ftP(s){return FT_PC[s]||(FT_PC[s]=new Path2D(s))}

/* eyes and brows shared by many heads (right side; mirrored) */
const FT_EYE='M6 -4 L18 -9 C18.5 -3 15 1 11 1 C8 1 6 -1 6 -4 Z',FT_BROW='M3 -9.5 L20 -15.5 L21 -12 L4 -6 Z';
/* colour keys: f = mascot fill, lt = light of fill, dk = dark of fill, ink, p = field primary, t = accent, w = white, hn = horn ivory, sk = skin, rd = tongue red */
const FT_MASCOTS={
 bull:{n:'Bull',h:'M0 -22 C6 -24 12 -25 18 -24 C28 -22 38 -28 46 -44 C49 -30 43 -16 29 -12 L37 -8 C35 -1 27 2 20 1 C20 12 17 22 18 30 C19 40 10 45 0 45',
  parts:[{m:'M16 -24 C28 -22 38 -28 46 -44 C49 -30 43 -16 29 -12 C24 -13 20 -15 16 -18 Z',f:'hn',ol:1},{m:'M22 -6 L34 -7 C32 -3 28 -1 24 -1 Z',f:'dk',fine:1},
   {d:'M-15 30 C-15 22 15 22 15 30 C16 41 9 45 0 45 C-9 45 -16 41 -15 30 Z',f:'lt'},{m:'M4 33 C7 30 11 32 10 36 C8 39 4 38 4 33 Z',f:'ink'},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'},
   {d:'M-7 -23 L-3 -15 L0 -22 L3 -15 L7 -23 Z',f:'dk',fine:1}]},
 steer:{n:'Steer',h:'M0 -18 C6 -20 12 -21 16 -20 C26 -20 36 -22 44 -30 C48 -34 51 -32 49 -27 C46 -18 36 -12 26 -12 L34 -6 C32 0 26 2 20 1 C19 12 15 24 16 32 C17 41 9 46 0 46',
  parts:[{m:'M14 -20 C26 -20 36 -22 44 -30 C48 -34 51 -32 49 -27 C46 -18 36 -12 26 -12 C22 -13 18 -14 14 -15 Z',f:'hn',ol:1},
   {d:'M-6 -18 L6 -18 L4 22 L-4 22 Z',f:'lt'},{d:'M-14 32 C-14 25 14 25 14 32 C15 42 8 46 0 46 C-8 46 -15 42 -14 32 Z',f:'lt'},{m:'M4 35 C7 32 10 34 9 38 C7 40 4 39 4 35 Z',f:'ink'},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 hound:{n:'Hound',h:'M0 -32 C10 -33 18 -30 22 -26 C32 -30 42 -24 44 -8 C46 8 42 22 34 26 C30 22 28 14 28 8 C30 18 28 30 22 37 C15 44 6 45 0 44',
  parts:[{m:'M21 -26 C32 -30 42 -24 44 -8 C46 8 42 22 34 26 C29 20 27 10 28 2 C27 -8 25 -18 21 -26 Z',f:'dk',ol:1},
   {d:'M-22 22 C-24 10 -12 6 0 8 C12 6 24 10 22 22 C24 32 18 38 10 38 C6 42 -6 42 -10 38 C-18 38 -24 32 -22 22 Z',f:'lt'},
   {d:'M-10 12 C-10 7 10 7 10 12 C10 17 4 20 0 20 C-4 20 -10 17 -10 12 Z',f:'ink'},{d:'M0 20 L0 26 M-14 29 C-6 32 6 32 14 29',ln:2.6},{m:'M8 30 L12 30 L11 23.5 Z',f:'w',ol:1,fine:1},
   {m:'M6 -7 L17 -11 C18 -5 15 -1 11 -1 C8 -1 6 -3 6 -7 Z',f:'ink'},{m:'M3 -12 L18 -17 L19 -13.5 L4 -8.5 Z',f:'ink'},{d:'M-8 -24 C-4 -26 4 -26 8 -24 M-10 -19 C-4 -21 4 -21 10 -19',ln:1.8,c:'dk',fine:1}]},
 gator:{n:'Gator',full:'M-46 14 C-47 -6 -38 -20 -20 -22 C-12 -23 -8 -31 1 -31 C9 -31 13 -25 19 -22 L44 -14 C50 -12 51 -2 47 2 C49 8 47 14 40 15 L-2 20 C-22 26 -45 28 -46 14 Z',
  parts:[{d:'M-38 16 C-20 11 0 8 46 4 C48 9 46 14 40 15 L-2 20 C-18 25 -34 25 -38 16 Z',f:'lt'},{d:'M40 1.4 L37.5 7 L35 1.8 Z M31 2.4 L28.5 8 L26 2.8 Z M22 3.2 L19.5 9 L17 3.6 Z M35.5 1.6 L33.5 -3.5 L31.5 1.9 Z M26.5 2.6 L24.5 -2.5 L22.5 2.9 Z',f:'w',fine:1},
   {d:'M47 1 C30 2 16 4 4 4 C-2 4 -6 1 -9 -4',ln:2.6},{d:'M-5 -23 C1 -28 10 -27 10 -20 C6 -18 0 -18 -5 -23 Z',f:'ink'},{d:'M-8 -25 L12 -29 L12 -25 L-6 -21 Z',f:'ink'},
   {d:'M40 -12 C42 -13.5 45 -12 43.5 -9.5 C41.5 -9.5 40 -10.5 40 -12 Z',f:'ink'},{d:'M-40 -7 L-36 -15 L-32 -9 L-28 -18 L-24 -11 L-20 -19 L-15 -13 Z',f:'dk',fine:1}]},
 eagle:{n:'Eagle',full:'M-40 44 C-40 22 -36 4 -28 -10 C-20 -24 -4 -30 12 -28 L20 -24 C32 -24 42 -18 46 -8 C49 0 48 8 43 14 C42 8 38 5 33 4 L22 6 C16 8 10 14 6 22 L-1 18 L-5 32 L-13 24 L-19 40 L-25 30 L-33 44 Z',
  parts:[{d:'M18 -25 C32 -25 42 -18 46 -8 C49 0 48 8 43 14 C42 8 38 5 33 4 L22 6 C18 0 17 -14 18 -25 Z',f:'bk',ol:1},{d:'M22 2 C28 0 36 1 42 8',ln:2.4},
   {d:'M0 -14 L13 -17 C13 -11 9 -8 5 -8 C2 -8 0 -11 0 -14 Z',f:'ink'},{d:'M-7 -16 L15 -23.5 L15.5 -18.5 L-5 -12 Z',f:'ink'},{d:'M-30 10 L-16 4 M-30 22 L-14 14 M-22 32 L-8 24',ln:2,c:'dk',fine:1}]},
 hawk:{n:'Hawk',flip:1,full:'M-44 34 L-36 22 L-47 14 L-34 7 L-45 -3 L-31 -9 C-24 -22 -6 -30 12 -28 L20 -24 C32 -24 42 -18 46 -8 C49 0 48 8 43 14 C42 8 38 5 33 4 L22 6 C14 10 8 18 4 30 C-12 36 -30 38 -44 34 Z',
  parts:[{d:'M18 -25 C32 -25 42 -18 46 -8 C49 0 48 8 43 14 C42 8 38 5 33 4 L22 6 C18 0 17 -14 18 -25 Z',f:'bk',ol:1},{d:'M22 2 C28 0 36 1 42 8',ln:2.4},
   {d:'M-7 -5 C-1 -3 1 5 -1 17 L-8 16 C-8 8 -10 2 -13 -2 Z',f:'dk'},{d:'M0 -14 L13 -17 C13 -11 9 -8 5 -8 C2 -8 0 -11 0 -14 Z',f:'ink'},{d:'M-7 -16 L15 -23.5 L15.5 -18.5 L-5 -12 Z',f:'ink'}]},
 bear:{n:'Bear',h:'M0 -30 C6 -31 12 -31 17 -29 C19 -41 33 -45 37 -35 C40 -27 35 -21 31 -19 C39 -8 41 9 35 21 C29 34 16 42 0 42',
  parts:[{m:'M21 -30 C23 -37 31 -38 33 -33 C34 -29 31 -26 28 -25 Z',f:'dk'},{d:'M-17 22 C-19 10 -8 6 0 6 C8 6 19 10 17 22 C17 33 8 39 0 39 C-8 39 -17 33 -17 22 Z',f:'lt'},
   {d:'M-8.5 12 C-8.5 7.5 8.5 7.5 8.5 12 C8.5 17 3 19.5 0 19.5 C-3 19.5 -8.5 17 -8.5 12 Z',f:'ink'},{d:'M0 19 L0 26 C-4 30 -9 29 -11 26 M0 26 C4 30 9 29 11 26',ln:2.4},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 wolf:{n:'Wolf',h:'M0 -22 C4 -24 8 -26 12 -28 L26 -48 C31 -36 33 -26 31 -16 L43 -11 L35 -3 L44 5 L33 9 L37 18 L24 21 C19 30 10 40 0 44',
  parts:[{m:'M15 -27 L25 -42 C28 -34 29 -27 28 -20 Z',f:'dk'},{d:'M-12 10 C-10 4 -4 2 0 2 C4 2 10 4 12 10 L15 24 C11 34 5 42 0 43 C-5 42 -11 34 -15 24 Z',f:'lt'},
   {d:'M-6 -22 L0 -8 L6 -22 C2 -24 -2 -24 -6 -22 Z',f:'dk',fine:1},{d:'M-6 30 C-6 27 6 27 6 30 C6 34 2 36.5 0 36.5 C-2 36.5 -6 34 -6 30 Z',f:'ink'},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 cat:{n:'Tiger',h:'M0 -30 C8 -31 14 -31 18 -29 C21 -40 33 -45 38 -37 C41 -31 38 -25 35 -21 C41 -13 43 -2 41 7 L47 13 L37 17 L41 25 L28 27 C20 37 10 42 0 42',
  parts:[{m:'M21 -30 C24 -37 31 -39 34 -35 C35 -31 33 -28 31 -26 Z',f:'dk'},{m:'M9 -29 L14 -18 L5 -24 Z M31 -11 L21 -7 L32 -4 Z M35 3 L24 6 L36 9 Z',f:'ink',fine:1},{d:'M-3.5 -30 L3.5 -30 L0 -19 Z',f:'ink',fine:1},
   {d:'M-16 22 C-18 12 -8 8 0 10 C8 8 18 12 16 22 C15 32 8 37 0 37 C-8 37 -15 32 -16 22 Z',f:'lt'},{d:'M-6.5 13 L6.5 13 L0 20 Z',f:'ink'},{d:'M0 20 L0 24 C-3 28 -8 27 -10 24 M0 24 C3 28 8 27 10 24',ln:2.3},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 cougar:{n:'Cougar',h:'M0 -28 C8 -30 13 -30 17 -29 L28 -44 C33 -36 34 -28 33 -22 C40 -14 41 -2 38 8 C36 18 30 24 24 28 C18 38 10 42 0 42',
  parts:[{m:'M19 -28 L27 -39 C30 -34 31 -29 30 -24 Z',f:'dk'},{m:'M8 2 C10 8 12 12 15 15 L12.5 16 C9 12 7 8 6.5 3 Z',f:'dk',fine:1},
   {d:'M-15 22 C-17 12 -8 9 0 11 C8 9 17 12 15 22 C14 32 8 37 0 37 C-8 37 -14 32 -15 22 Z',f:'lt'},{d:'M-6.5 14 L6.5 14 L0 21 Z',f:'ink'},{d:'M0 21 L0 25 C-3 29 -8 28 -10 25 M0 25 C3 29 8 28 10 25',ln:2.3},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 horse:{n:'Horse',full:'M-24 46 C-22 30 -20 20 -14 10 C-18 -4 -14 -22 -6 -34 L-8 -48 L2 -39 C10 -38 18 -30 24 -20 L40 6 C46 14 46 24 38 28 C32 31 26 28 20 26 C12 24 6 26 2 32 C0 38 2 42 4 46 Z',
  parts:[{d:'M-6 -36 L-16 -30 L-14 -24 L-26 -20 L-20 -12 L-32 -6 L-24 0 L-34 8 L-26 12 L-34 22 L-26 26 L-32 36 L-24 46 C-22 30 -20 20 -14 10 C-18 -4 -14 -22 -6 -34 Z',f:'t',ol:1},
   {d:'M-5 -44 L-2 -37 L-6 -35 Z',f:'dk',fine:1},{d:'M4 -19 L16 -16 C15 -11 11 -9.5 8 -10.5 C5.5 -11.5 4 -15 4 -19 Z',f:'ink'},{d:'M-1 -23.5 L18 -18.5 L17 -15 L-1 -19.5 Z',f:'ink'},
   {d:'M33 14 C36 11 40 13 39.5 17 C37 19 33 17 33 14 Z',f:'ink'},{d:'M43 23 C38 26 32 26.5 27 25',ln:2.2},{d:'M3 30 C3 19 12 12 21 16',ln:1.8,c:'dk',fine:1}]},
 ram:{n:'Ram',h:'M0 -30 C10 -32 16 -30 20 -26 C28 -39 47 -36 47 -16 C47 1 33 9 25 3 C23 14 18 28 14 36 C10 42 4 44 0 44',
  parts:[{m:'M18 -26 C27 -40 47 -37 47 -16 C47 1 33 9 25 3 C19 -2 21 -12 29 -12 C35 -12 37 -5 32 -3 C29 -2 27 -6 30 -8 C27 -20 23 -23 18 -19 Z',f:'hn',ol:1},
   {m:'M25 -30 L28 -24 M33 -34 L33 -27 M41 -31 L38 -25 M46 -22 L41 -19',ln:1.8,c:'dk',fine:1},
   {d:'M-14 -27 C-10 -33 -4 -31 0 -33 C4 -31 10 -33 14 -27 C12 -21 6 -19 0 -21 C-6 -19 -12 -21 -14 -27 Z',f:'lt',fine:1},
   {d:'M-12 30 C-12 24 12 24 12 30 C12 40 6 44 0 44 C-6 44 -12 40 -12 30 Z',f:'lt'},{m:'M3.5 33 L9 31 L8 36 Z',f:'ink'},
   {m:'M6 2 L16 -2 C16.5 3 13 6 10 6 C7 6 6 4 6 2 Z',f:'ink'},{m:'M3 -3 L18 -8.5 L18.5 -5 L4 0 Z',f:'ink'}]},
 owl:{n:'Owl',h:'M0 -26 C6 -30 14 -35 25 -47 C28 -39 31 -32 33 -25 C42 -14 44 2 40 14 C36 28 22 40 0 44',
  parts:[{m:'M2 -6 A12 12 0 1 0 26 -6 A12 12 0 1 0 2 -6 Z',f:'hn'},{m:'M2 -6 A12 12 0 1 0 26 -6 A12 12 0 1 0 2 -6 Z',ln:2.2},{m:'M9 -4 A5.5 5.5 0 1 0 20 -4 A5.5 5.5 0 1 0 9 -4 Z',f:'ink'},
   {d:'M-2 -15 L0 -11 L2 -15 L27 -23 L28 -17.5 L2 -8.5 L0 -4 L-2 -8.5 L-28 -17.5 L-27 -23 Z',f:'ink'},{d:'M-5.5 4 L5.5 4 L0 17 Z',f:'bk',ol:1},
   {m:'M2 26 L8 30 L14 26 M6 34 L12 38 L18 33',ln:2,c:'dk',fine:1},{d:'M-4 26 L0 29 L4 26',ln:2,c:'dk',fine:1}]},
 shark:{n:'Shark',full:'M-47 12 C-38 -4 -22 -13 -8 -15 L2 -40 C9 -31 13 -22 15 -15 C30 -13 42 -7 49 1 C45 5 39 7 33 7 L37 15 C26 19 14 19 1 17 C-14 23 -32 23 -47 12 Z',
  parts:[{d:'M-40 14 C-24 8 -6 8 6 10 C18 12 28 10 36 14 C26 19 14 19 1 17 C-14 22 -30 22 -40 14 Z',f:'w'},{d:'M9 10 C18 5.5 28 5 37 8 L34 14.5 C24 16.5 15 15 9 10 Z',f:'ink'},
   {d:'M14 9 L16 13 L18 8 Z M20 7.5 L22 12 L24 7 Z M26 7 L28 11.5 L30 6.8 Z M31.5 7 L33 11 L35 7.4 Z',f:'w'},{d:'M18 -7 L30 -6 C28 -2 24 -1 21 -2 C19 -3 18 -5 18 -7 Z',f:'ink'},{d:'M16 -10 L31 -9.5 L30 -6.5 L16 -7 Z',f:'ink'},
   {d:'M-6 -4 C-4 2 -4 6 -6 10 M-12 -3 C-10 3 -10 7 -12 11 M-18 -2 C-16 3 -16 7 -18 11',ln:2,c:'dk'}]},
 bison:{n:'Bison',h:'M0 -36 C12 -38 22 -34 26 -27 C32 -30 40 -36 44 -45 C47 -32 41 -21 31 -19 C37 -9 39 3 34 12 C30 20 24 25 19 29 L17 44 L9 40 L0 47',
  parts:[{m:'M24 -27 C32 -30 40 -36 44 -45 C47 -32 41 -21 31 -19 C28 -21 26 -24 24 -27 Z',f:'hn',ol:1},{d:'M-31 -18 C-31 -30 -16 -38 0 -38 C16 -38 31 -30 31 -18 C25 -8 14 -4 0 -6 C-14 -4 -25 -8 -31 -18 Z',f:'dk2'},
   {d:'M-19 29 C-12 34 12 34 19 29 L17 44 L9 40 L0 47 L-9 40 L-17 44 Z',f:'dk2'},{d:'M-12 22 C-14 14 -6 12 0 12 C6 12 14 14 12 22 C11 28 6 31 0 31 C-6 31 -11 28 -12 22 Z',f:'lt'},
   {m:'M3.5 20 C6.5 17.5 10 19.5 9 23 C7 24.5 3.5 23.5 3.5 20 Z',f:'ink'},{m:'M9 3 L20 -1.5 C20.5 4 17 7 14 7 C11 7 9 5 9 3 Z',f:'ink'},{m:'M6 -2 L21 -7.5 L22 -4 L7 1 Z',f:'ink'}]},
 fox:{n:'Fox',h:'M0 -20 C6 -22 10 -24 14 -26 L30 -48 C36 -36 38 -24 36 -14 C42 -7 47 1 47 6 C37 14 22 27 0 42',
  parts:[{m:'M17 -26 L28 -41 C32 -32 33 -24 32 -17 Z',f:'ink'},{m:'M7 5 C18 2 32 2 47 6 C37 14 22 27 0 42 L0 19 C4 15 6 11 7 5 Z',f:'w'},
   {d:'M-5.5 35 C-5.5 32 5.5 32 5.5 35 C5.5 39.5 2 42 0 42 C-2 42 -5.5 39.5 -5.5 35 Z',f:'ink'},{m:'M5 -6 L17 -11 C17.5 -5 14 -1 10 -1 C7 -1 5 -3 5 -6 Z',f:'ink'},{m:'M2 -11.5 L19 -17.5 L20 -14 L3 -8 Z',f:'ink'}]},
 boar:{n:'Boar',h:'M0 -30 C10 -30 16 -28 20 -26 L34 -42 C36 -30 36 -24 32 -18 C38 -10 40 2 36 12 C32 20 26 24 22 26 C24 34 20 42 12 44 L0 44',
  parts:[{d:'M-9 -29 L-7 -40 L-3 -32 L0 -45 L3 -32 L7 -40 L9 -29 Z',f:'dk',ol:1},{m:'M22 -25 L31 -36 C32 -30 31 -25 29 -21 Z',f:'dk'},
   {m:'M13 33 C20 29 24 21 24 12 C29 21 27 32 18 39 Z',f:'w',ol:1},{d:'M-15 28 C-15 19 15 19 15 28 C15 36 8 40 0 40 C-8 40 -15 36 -15 28 Z',f:'lt',ol:1},
   {m:'M3 26 C6 24.5 8.5 27 7.5 30 C5.5 32 3 30 3 26 Z',f:'ink'},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 snake:{n:'Snake',h:'M0 -44 C9 -44 15 -39 15 -31 C15 -28 13 -26 12 -24 C23 -19 35 -7 35 8 C35 24 23 34 11 38 L11 47 L0 47',
  parts:[{m:'M13 -20 C22 -14 30 -4 30 8 C30 20 22 28 12 32 C14 16 14 0 13 -20 Z',f:'dk'},{d:'M-8.5 -18 L8.5 -18 L9.5 47 L-9.5 47 Z',f:'lt'},
   {d:'M-8.5 -7 L8.5 -7 M-9 3 L9 3 M-9 13 L9 13 M-9 23 L9 23 M-9.5 33 L9.5 33',ln:1.8,c:'dk',fine:1},{m:'M18 0 C21 -2 25 0 24 4 C21 6 18 4 18 0 Z M20 14 C23 12 27 14 26 18 C23 20 20 18 20 14 Z',f:'t',fine:1},
   {m:'M3.5 -35 L12 -38.5 C12 -34 10 -32 7 -32 C5 -32 3.5 -33 3.5 -35 Z',f:'ink'},{m:'M2 -38 L13 -42 L13.5 -39.5 L2.5 -36 Z',f:'ink'},
   {d:'M-1.6 -25 L1.6 -25 L1.6 -17 L4.5 -12 L2.6 -11.4 L0 -14.5 L-2.6 -11.4 L-4.5 -12 L-1.6 -17 Z',f:'rd'}]},
 knight:{n:'Knight',oy:3,sc:0.95,h:'M0 -40 C14 -40 26 -34 30 -20 L32 30 C24 38 12 42 0 44',
  parts:[{d:'M-3 -39 C-6 -48 -2 -53 5 -53 C11 -53 15 -49 20 -51 C18 -44 11 -40 4 -39 Z',f:'t',ol:1},{d:'M-3.5 -40 L3.5 -40 L3.5 44 L-3.5 44 Z',f:'lt'},
   {m:'M4.5 -9 L29.5 -9 L29.5 -2 L4.5 -2 Z',f:'ink'},{m:'M10 15 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z M19 15 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z M10 23 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z M19 23 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z',f:'ink',fine:1},
   {m:'M28 -26 C29 -12 30 10 31 28',ln:1.8,c:'dk',fine:1}]},
 sailor:{n:'Sailor',oy:5,sc:0.92,h:'M0 -36 C10 -40 18 -46 30 -42 C38 -39 46 -33 48 -24 C40 -21 32 -20 27 -19 C28 -10 28 -2 26 6 C30 12 29 24 22 32 C16 40 8 46 0 48',
  parts:[{d:'M-26 -19 C-16 -18 16 -18 26 -19 C28 -10 28 -2 26 6 L-26 6 C-28 -2 -28 -10 -26 -19 Z',f:'sk'},
   {d:'M-26 3 C-30 12 -29 24 -22 32 C-16 40 -8 46 0 48 C8 46 16 40 22 32 C29 24 30 12 26 3 C18 9 10 13 0 13 C-10 13 -18 9 -26 3 Z',f:'f'},
   {d:'M0 9 C-6 5 -14 7 -18 11.5 C-12 11.5 -6 13.5 0 12.5 C6 13.5 12 11.5 18 11.5 C14 7 6 5 0 9 Z',f:'ink'},
   {d:'M-48 -24 C-46 -33 -38 -39 -30 -42 C-18 -46 -10 -40 0 -36 C10 -40 18 -46 30 -42 C38 -39 46 -33 48 -24 C32 -20 16 -18 0 -18 C-16 -18 -32 -20 -48 -24 Z',f:'t',ol:1},
   {d:'M-45 -26 C-30 -22 30 -22 45 -26',ln:2,c:'f'},{d:'M0 -34 L2.4 -29 L7.5 -28.4 L3.7 -25 L4.7 -20 L0 -22.5 L-4.7 -20 L-3.7 -25 L-7.5 -28.4 L-2.4 -29 Z',f:'f',fine:1},
   {d:'M-27 -15 L27 -2',ln:2},{d:'M7 -10 C13 -12 20 -10 20 -6 C20 -1 14 1 10 -1 Z',f:'ink'},{d:'M-18 -10 L-8 -8 C-9 -4 -12 -3 -15 -4 C-17 -5 -18 -7 -18 -10 Z',f:'ink'},
   {d:'M-3.5 -1 C-3.5 -5 3.5 -5 3.5 -1 C3.5 3 -3.5 3 -3.5 -1 Z',f:'skd'}]},
 lumberjack:{n:'Lumberjack',oy:3,sc:0.95,h:'M0 -42 C14 -42 26 -34 28 -20 L30 -14 C30 -8 29 -2 28 4 C32 8 32 18 28 26 C22 38 12 46 0 48',
  parts:[{d:'M-28 -12 L28 -12 C29 -6 29 -1 28 4 L-28 4 C-29 -1 -29 -6 -28 -12 Z',f:'sk'},
   {d:'M-28 1 C-32 8 -32 18 -28 26 C-22 38 -12 46 0 48 C12 46 22 38 28 26 C32 18 32 8 28 1 C20 7 12 10 0 10 C-12 10 -20 7 -28 1 Z',f:'f'},
   {d:'M0 6.5 C-6 3 -14 4.5 -19 9 C-12 9.5 -6 11 0 10 C6 11 12 9.5 19 9 C14 4.5 6 3 0 6.5 Z',f:'ink'},
   {d:'M-28.5 -20 C-26.5 -34 -14 -42 0 -42 C14 -42 26.5 -34 28.5 -20 Z',f:'t',ol:1},{d:'M-30.5 -22 L30.5 -22 L30.5 -12 L-30.5 -12 Z',f:'dk',ol:1},
   {d:'M-22 -22 L-22 -12 M-14 -22 L-14 -12 M-6 -22 L-6 -12 M6 -22 L6 -12 M14 -22 L14 -12 M22 -22 L22 -12',ln:1.6,c:'t',fine:1},
   {d:'M-8 -45 A8 8 0 1 0 8 -45 A8 8 0 1 0 -8 -45 Z',f:'t',ol:1},{m:'M7 -6 L16 -8 C16.5 -4 14 -2 11.5 -2 C9 -2 7 -3.5 7 -6 Z',f:'ink'},{m:'M5 -9 L18 -11.5 L18.5 -9 L5.5 -7 Z',f:'ink'},
   {d:'M-3.5 -1 C-3.5 -5 3.5 -5 3.5 -1 C3.5 3 -3.5 3 -3.5 -1 Z',f:'skd'}]},
 cyclone:{n:'Cyclone',full:'M-44 -38 C-44 -48 44 -48 44 -38 C44 -30 30 -28 26 -24 C34 -20 34 -14 22 -10 C28 -6 26 0 14 2 C20 6 16 12 6 14 C10 18 8 24 2 28 C4 34 2 40 -4 46 C-4 40 -4 34 -8 30 C-14 26 -12 20 -6 16 C-16 14 -20 8 -12 4 C-26 2 -30 -4 -20 -8 C-36 -12 -38 -20 -28 -24 C-40 -28 -44 -32 -44 -38 Z',
  parts:[{d:'M-36 -36 C-20 -31 20 -31 36 -37 M-22 -18 C-10 -15 10 -15 25 -20 M-12 -3 C-4 -1 6 -1 15 -5 M-6 10 C-2 11 4 11 8 9 M-3 23 C-1 23 2 23 4 22',ln:2.4,c:'dk'},
   {d:'M20 -4 L33 -4 L26 8 L35 8 L16 32 L21 15 L12 15 Z',f:'t',ol:1}]},
 rooster:{n:'Rooster',full:'M-30 46 C-34 30 -30 10 -20 -4 C-14 -14 -10 -22 -6 -26 C0 -32 12 -32 18 -24 L34 -18 L22 -12 C24 -6 22 2 18 6 C14 10 10 14 8 22 L2 18 L-2 34 L-10 26 L-14 42 L-20 32 Z',
  parts:[{d:'M-8 -26 C-13 -34 -9 -41 -4 -37 C-5 -45 4 -47 6 -39 C8 -47 17 -45 14 -36 C20 -40 25 -33 18 -27 C12 -31 0 -31 -8 -26 Z',f:'rd',ol:1},{d:'M17 -25 L36 -18 L21 -12 C19 -16 18 -20 17 -25 Z',f:'bk',ol:1},
   {d:'M16 -11 C23 -9 25 0 21 5 C16 7 12 2 12 -4 C12 -8 14 -11 16 -11 Z',f:'rd',ol:1},{d:'M3 -24 L13 -24.5 C12 -20 9.5 -18 6.5 -19 C4.5 -20 3 -22 3 -24 Z',f:'ink'},{d:'M-1 -27.5 L15 -28.5 L15 -25.5 L0 -24.5 Z',f:'ink'},
   {d:'M-20 8 L-7 2 M-23 20 L-8 12 M-15 33 L-2 25',ln:2.2,c:'dk'}]},
 frog:{n:'Frog',h:'M0 -18 C8 -18 12 -22 16 -30 C22 -42 36 -40 38 -28 C39 -22 37 -18 36 -16 C44 -8 48 4 46 14 C44 26 30 34 0 34',
  parts:[{m:'M31 -39 L36 -50 L39 -37 Z M38 -24 L48 -30 L43 -18 Z M18 -36 L20 -46 L25 -38 Z',f:'dk',ol:1},{m:'M18 -28 A9.5 9.5 0 1 0 37 -28 A9.5 9.5 0 1 0 18 -28 Z',f:'hn'},{m:'M18 -28 A9.5 9.5 0 1 0 37 -28 A9.5 9.5 0 1 0 18 -28 Z',ln:2.2},
   {m:'M23 -26 A4.6 4.6 0 1 0 32.2 -26 A4.6 4.6 0 1 0 23 -26 Z',f:'ink'},{m:'M14 -33 L39 -40 L39.5 -34.5 L16 -28 Z',f:'ink'},
   {d:'M-27 15 C-14 30 14 30 27 15 C22 32 -22 32 -27 15 Z',f:'lt'},{d:'M-35 11 C-20 21 20 21 35 11',ln:2.6},{m:'M4 0 C6 -1.5 8.5 0.5 7.5 3 C5.5 4 4 2.5 4 0 Z',f:'ink'},
   {m:'M10 -12 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z M24 0 a3.6 3.6 0 1 0 7.2 0 a3.6 3.6 0 1 0 -7.2 0 Z',f:'dk',fine:1}]},
 turkey:{n:'Turkey',h:'M0 -46 C6 -50 12 -48 14 -44 C20 -48 28 -44 28 -38 C34 -40 40 -34 38 -28 C44 -28 48 -20 44 -14 C50 -12 50 -4 46 0 C50 4 48 12 42 12 L30 20 L0 22',
  parts:[{m:'M0 -34 C10 -36 20 -32 26 -26 C32 -20 36 -10 36 0 L0 4 Z',f:'t'},{m:'M0 -20 L12 -42 M0 -20 L26 -36 M0 -20 L36 -24 M0 -20 L42 -8',ln:2,c:'dk',fine:1},
   {d:'M-22 14 C-24 -2 -14 -12 0 -12 C14 -12 24 -2 22 14 C20 30 10 40 0 42 C-10 40 -20 30 -22 14 Z',f:'dk',ol:1},{m:'M4 4 C10 8 14 16 12 26 M2 14 C6 18 8 24 6 32',ln:1.8,c:'f',fine:1},
   {d:'M-6 -8 C-8 -20 -8 -28 0 -30 C8 -28 8 -20 6 -8 Z',f:'lt',ol:1},{d:'M-10 -31 A10 10 0 1 0 10 -31 A10 10 0 1 0 -10 -31 Z',f:'lt',ol:1},
   {d:'M-3.5 -28 L3.5 -28 L0 -19 Z',f:'bk',ol:1},{d:'M2 -23 C7 -19 7 -10 2.5 -7 C0 -11 0 -18 2 -23 Z',f:'rd',ol:1},{m:'M2.5 -36 L9 -33.5 C8.5 -30.5 6 -29.5 4 -30.5 C2.8 -31.5 2.4 -34 2.5 -36 Z',f:'ink'}]},
 cardinal:{n:'Cardinal',full:'M-34 44 C-36 24 -32 8 -24 -4 C-28 -14 -30 -30 -24 -46 L-17 -37 L-14 -45 L-8 -33 C0 -32 10 -27 18 -18 C24 -12 26 -6 24 0 C20 6 14 10 8 20 L2 16 L-2 30 L-10 24 L-14 40 L-22 32 Z',
  parts:[{d:'M4 -21 C11 -23 18 -19 22 -12 L26 -2 C20 4 11 5 5 0 C1 -6 1 -15 4 -21 Z',f:'ink'},{d:'M17 -16 L41 -8 L20 2 C18 -4 17 -10 17 -16 Z',f:'bk',ol:1},{d:'M19 -6 L33 -6',ln:1.8},
   {d:'M3 -13 L15 -17 C15 -12 12 -9 8.5 -9.5 C5.5 -10 3 -11 3 -13 Z',f:'w'},{d:'M8.5 -13.5 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z',f:'ink'},
   {d:'M-28 10 L-14 4 M-28 22 L-12 14 M-20 32 L-6 24',ln:2,c:'dk',fine:1}]},
 hornet:{n:'Hornet',h:'M0 -30 C10 -30 20 -26 26 -18 C34 -8 34 8 28 18 C22 30 12 38 0 40',
  parts:[{m:'M6 -29 C10 -40 18 -46 26 -46',ln:3.4},{m:'M22.5 -46 A4 4 0 1 0 30.5 -46 A4 4 0 1 0 22.5 -46 Z',f:'ink'},
   {m:'M8 -12 C13 -23 30 -20 30 -6 C30 6 22 14 14 12 C8 10 6 -3 8 -12 Z',f:'ink'},{m:'M14 -12 C16 -15.5 20.5 -15.5 21.5 -12.5 C19 -11.5 16.5 -10.5 14 -12 Z',f:'w',fine:1},{m:'M4 -17 L28 -25 L29 -20 L6 -11 Z',f:'ink'},
   {d:'M-6 -29 L0 -18 L6 -29 C2 -30 -2 -30 -6 -29 Z',f:'ink'},{d:'M-17 18 C-8 21 8 21 17 18 L15 25 C5 28 -5 28 -15 25 Z',f:'ink'},
   {m:'M3 30 C8 30 12.5 34 10.5 41 C8.5 38.5 6 36.5 2 36.5 Z',f:'ink'}]},
 devil:{n:'Devil',h:'M0 -30 C6 -30 12 -30 16 -28 C20 -38 28 -44 35 -48 C35 -38 31 -30 24 -24 C30 -20 32 -14 32 -8 L43 -14 C41 -4 37 2 31 4 C30 16 24 26 14 32 C10 34 6 38 4 42 L0 49',
  parts:[{m:'M14 -28 C20 -38 28 -44 35 -48 C35 -38 31 -30 24 -24 C20 -26 17 -27 14 -28 Z',f:'hn',ol:1},{m:'M32 -8 L43 -14 C41 -4 37 2 31 4 Z',f:'dk',fine:1},
   {m:'M5 -11 L19 -16.5 C20 -9.5 16 -5.5 11 -5.5 C7 -5.5 5 -8.5 5 -11 Z',f:'w'},{m:'M10 -10.5 a2.7 2.7 0 1 0 5.4 0 a2.7 2.7 0 1 0 -5.4 0 Z',f:'ink'},{m:'M2 -15.5 L21 -23 L22 -19 L3 -11.5 Z',f:'ink'},
   {d:'M-16 11 C-8 19 8 19 16 11 C14 22 8 26 0 26 C-8 26 -14 22 -16 11 Z',f:'ink'},{d:'M-11 14 L-6 14.6 L-8.5 19 Z M6 14.6 L11 14 L8.5 19 Z',f:'w'},
   {d:'M-6 31 C-2 33 2 33 6 31 L4.5 41 L0 49 L-4.5 41 Z',f:'dk',ol:1},{d:'M-3 1 C-3 -2 3 -2 3 1 C3 4 -3 4 -3 1 Z',f:'dk',fine:1}]},
 badger:{n:'Badger',h:'M0 -30 C10 -30 18 -28 24 -24 C26 -32 34 -34 36 -28 C38 -24 36 -20 33 -18 C40 -10 42 2 38 12 C32 26 18 38 0 42',
  parts:[{m:'M26 -26 C28 -30 33 -30 34 -27 C34.5 -25 33 -23 31 -22 Z',f:'dk'},{m:'M8 -29 C16 -27 23 -20 27 -10 C29 0 27 8 22 13 C17 8 13 0 10 -8 C8 -15 7 -22 8 -29 Z',f:'ink'},
   {d:'M-7 -30 L7 -30 C8 -14 6 2 4 22 L-4 22 C-6 2 -8 -14 -7 -30 Z',f:'w'},{m:'M23 14 C30 10 36 8 38 12 C32 26 18 38 4 41 C12 32 18 22 23 14 Z',f:'w'},
   {m:'M11 -4 L22 -8.5 C22.5 -3 19 0 15.5 0 C12.5 0 11 -2 11 -4 Z',f:'w'},{m:'M15 -4.5 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z',f:'ink'},
   {d:'M-7 29 C-7 25 7 25 7 29 C7 34 2.5 36 0 36 C-2.5 36 -7 34 -7 29 Z',f:'ink'},{d:'M0 36 L0 40',ln:2}]},
 beaver:{n:'Beaver',h:'M0 -30 C10 -30 18 -28 22 -26 C24 -34 32 -36 35 -30 C37 -26 35 -22 32 -20 C38 -10 40 4 36 16 C32 28 18 38 0 40',
  parts:[{m:'M24 -27 C26 -32 31 -32 32.5 -29 C33 -27 31.5 -25 29.5 -24 Z',f:'dk'},{d:'M-17 14 C-19 3 -8 -1 0 1 C8 -1 19 3 17 14 C17 22 9 27 0 27 C-9 27 -17 22 -17 14 Z',f:'lt'},
   {d:'M-7.5 5 C-7.5 0.5 7.5 0.5 7.5 5 C7.5 9.5 3 11.5 0 11.5 C-3 11.5 -7.5 9.5 -7.5 5 Z',f:'ink'},{d:'M0 11.5 L0 17 M-9 19 C-5 21 5 21 9 19',ln:2},
   {d:'M-7 20 L7 20 L7 35 C5 38 -5 38 -7 35 Z',f:'w',ol:1},{d:'M0 20.5 L0 37',ln:1.6},{m:'M15 11 L28 8 M15 15.5 L28 17',ln:1.6,c:'dk',fine:1},{m:FT_EYE,f:'ink'},{m:FT_BROW,f:'ink'}]},
 gopher:{n:'Gopher',h:'M0 -32 C8 -32 14 -30 18 -26 C20 -32 28 -34 30 -28 C31 -24 29 -20 26 -18 C34 -12 40 0 40 12 C40 24 30 34 18 38 C12 40 6 42 0 42',
  parts:[{m:'M20.5 -27 C22 -30.5 27 -31 28 -28 C28.5 -26 27 -24 25 -23 Z',f:'dk'},{m:'M18 9 C28 6 39 10 39 19 C37 29 27 34 18 32 C13 26 13 15 18 9 Z',f:'lt'},
   {d:'M-11 12 C-12 4 -6 1 0 2 C6 1 12 4 11 12 C11 18 6 21 0 21 C-6 21 -11 18 -11 12 Z',f:'lt'},{d:'M-5 6 C-5 3 5 3 5 6 C5 9 2.5 10.5 0 10.5 C-2.5 10.5 -5 9 -5 6 Z',f:'ink'},
   {d:'M-4.5 20 L4.5 20 L4.5 30 C3 32 -3 32 -4.5 30 Z',f:'w',ol:1},{d:'M0 20.5 L0 31.5',ln:1.4},{m:'M5 -9 L16 -13 C16.5 -7.5 13.5 -4 10 -4 C7 -4 5 -6 5 -9 Z',f:'ink'},{m:'M2 -14 L17 -19 L18 -15.5 L3 -10.5 Z',f:'ink'}]},
 turtle:{n:'Turtle',full:'M-46 20 C-46 -10 -26 -30 0 -30 C14 -30 23 -25 28 -18 C35 -21 44 -18 48 -10 C50 -4 48 4 42 6 C40 12 34 16 28 14 L24 20 C10 24 -30 26 -46 20 Z',
  parts:[{d:'M10 20 L17 35 L27 35 L23 19 Z M-37 20 L-39 33 L-28 33 L-26 22 Z',f:'lt',ol:1},{d:'M22 -14 C30 -22 44 -20 48 -10 C50 -4 48 4 42 6 C40 12 34 16 28 14 C24 8 20 -4 22 -14 Z',f:'lt',ol:1},
   {d:'M-30 -13 L-14 -19 L2 -13 L2 4 L-14 10 L-30 4 Z',f:'dk'},{d:'M-30 -13 L-14 -19 L2 -13 L2 4 L-14 10 L-30 4 Z M-14 -19 L-14 -29 M2 -13 L16 -21 M2 4 L20 10 M-14 10 L-14 22 M-30 4 L-44 11 M-30 -13 L-38 -22',ln:2.2},
   {d:'M-46 20 C-30 26 10 24 24 20 L26 14 C10 18 -30 18 -44 12 Z',f:'t'},{d:'M33 -12 L44 -12.5 C43 -8 40 -6 37 -7 C35 -8 33 -10 33 -12 Z',f:'ink'},{d:'M31 -16.5 L46 -16 L45 -12.8 L31 -13 Z',f:'ink'},{d:'M48.5 -4 C44 0 40 2 34 2',ln:2.2}]},
 gladiator:{n:'Gladiator',full:'M-30 40 C-34 20 -34 -4 -24 -20 C-14 -34 4 -38 18 -32 C30 -26 36 -14 36 0 L36 30 L28 40 Z',
  parts:[{d:'M-36 -12 C-42 -30 -28 -49 -6 -51 C13 -53 30 -45 36 -32 C27 -37 15 -40 2 -38 C-14 -36 -28 -28 -36 -12 Z',f:'t',ol:1},{d:'M-26 -37 L-21 -30 M-15 -43 L-11 -36 M-3 -46 L-1 -39 M9 -47 L9 -40 M21 -43 L18 -37',ln:1.8,c:'dk',fine:1},
   {d:'M6 -10 C16 -12 28 -12 37 -10 L37 0 L25 0 L25 31 L16 31 L16 0 L6 0 C4 -3 4 -7 6 -10 Z',f:'ink'},{d:'M-22 -14 C-10 -27 8 -29 21 -23',ln:3,c:'lt'},
   {d:'M-26 24 C-14 30 2 32 14 30',ln:2.4,c:'dk'},{d:'M-14 6 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z M-4 6 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z',f:'dk',fine:1}]},
 cowboy:{n:'Cowboy',oy:3,sc:0.94,h:'M0 -40 C6 -46 14 -48 18 -44 C20 -38 22 -32 24 -28 C34 -30 44 -34 48 -40 C48 -30 40 -22 26 -20 C28 -10 28 -2 26 6 C30 12 28 22 22 28 C16 34 8 40 0 46',
  parts:[{d:'M-26 -20 C-14 -18 14 -18 26 -20 C28 -10 28 -2 26 6 C26 14 20 22 12 26 L-12 26 C-20 22 -26 14 -26 6 C-28 -2 -28 -10 -26 -20 Z',f:'sk'},
   {d:'M-22 21 C-12 27 12 27 22 21 L20 32 C12 38 6 42 0 48 C-6 42 -12 38 -20 32 Z',f:'f',ol:1},{d:'M-8 30 L-3 34 M3 34 L8 30 M0 40 L0 43',ln:1.6,c:'dk',fine:1},
   {d:'M0 7.5 C-6 3.5 -14 5.5 -18 11.5 C-12 10.5 -6 12 0 11 C6 12 12 10.5 18 11.5 C14 5.5 6 3.5 0 7.5 Z',f:'ink'},
   {d:'M-48 -40 C-44 -34 -34 -30 -24 -28 C-22 -32 -20 -38 -18 -44 C-14 -48 -6 -46 0 -40 C6 -46 14 -48 18 -44 C20 -38 22 -32 24 -28 C34 -30 44 -34 48 -40 C48 -30 40 -22 26 -20 C14 -18 -14 -18 -26 -20 C-40 -22 -48 -30 -48 -40 Z',f:'t',ol:1},
   {d:'M-24 -26.5 C-10 -24.5 10 -24.5 24 -26.5',ln:3,c:'f'},{m:'M7 -8 L17 -11 C17.5 -6 14.5 -4 12 -4 C9.5 -4 7 -5.5 7 -8 Z',f:'ink'},{m:'M5 -12 L19 -16 L19.5 -13 L5.5 -9.5 Z',f:'ink'},
   {d:'M-3.5 -1 C-3.5 -5 3.5 -5 3.5 -1 C3.5 3 -3.5 3 -3.5 -1 Z',f:'skd'}]},
 engineer:{n:'Engineer',h:'M0 -44 C14 -44 26 -36 28 -24 L34 -22 C34 -18 32 -16 28 -16 C28 -6 28 4 26 12 C30 18 40 24 44 34 L44 46 L0 46',
  parts:[{d:'M-26 -16 L26 -16 C27 -6 27 4 25 12 C22 24 12 30 0 31 C-12 30 -22 24 -25 12 C-27 4 -27 -6 -26 -16 Z',f:'sk',ol:1},
   {d:'M-28.5 -22 C-28.5 -36 -16 -44 0 -44 C16 -44 28.5 -36 28.5 -22 L34 -22 C34 -18 32 -16 28 -16 L-28 -16 C-32 -16 -34 -18 -34 -22 Z',f:'t',ol:1},{d:'M-4.5 -43.5 L4.5 -43.5 L4.5 -17 L-4.5 -17 Z',f:'dk'},
   {d:'M-14 46 L-10 32 L0 38 L10 32 L14 46 Z',f:'dk',fine:1},{d:'M-11 15 C-5 20 5 20 11 15',ln:2.4},{m:'M7 -6 L16 -8 C16.5 -4 14 -2 11.5 -2 C9 -2 7 -3.5 7 -6 Z',f:'ink'},{m:'M5 -9.5 L18 -12.5 L18.5 -9.5 L5.5 -7 Z',f:'ink'},
   {d:'M-3.5 2 C-3.5 -2 3.5 -2 3.5 2 C3.5 6 -3.5 6 -3.5 2 Z',f:'skd'}]}
};
const FT_MS_KEYS=Object.keys(FT_MASCOTS);
const FT_SHAPES=['shield','crest','circle','hex','diamond','none'];
const FT_STYLES=['mascot','combo','mono'];
const FT_INK='#121620';

/* ---------- badge shapes (unit radius r) ---------- */
function ftShape(x,sh,r){x.beginPath();
 if(sh==='circle'){x.arc(0,0,r,0,Math.PI*2)}
 else if(sh==='hex'){for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3;const px=Math.cos(a)*r,py=Math.sin(a)*r;i?x.lineTo(px,py):x.moveTo(px,py)}}
 else if(sh==='diamond'){const k=r*0.14;x.moveTo(0,-r);x.quadraticCurveTo(k,-r+k,r*0.95,-k*0.2);x.quadraticCurveTo(r+k*0.3,0,r*0.95,k*0.2);x.lineTo(k*0.5,r-k*0.5);x.quadraticCurveTo(0,r+k*0.2,-k*0.5,r-k*0.5);x.lineTo(-r*0.95,k*0.2);x.quadraticCurveTo(-r-k*0.3,0,-r*0.95,-k*0.2);x.quadraticCurveTo(-k,-r+k,0,-r)}
 else if(sh==='crest'){const w=r*0.88;x.moveTo(-w,-r*0.7);x.lineTo(-w*0.5,-r*0.94);x.lineTo(0,-r*0.78);x.lineTo(w*0.5,-r*0.94);x.lineTo(w,-r*0.7);x.lineTo(w,-r*0.05);x.bezierCurveTo(w,r*0.5,r*0.42,r*0.82,0,r);x.bezierCurveTo(-r*0.42,r*0.82,-w,r*0.5,-w,-r*0.05)}
 else{/* shield */const w=r*0.88;x.moveTo(-w,-r*0.82);x.quadraticCurveTo(0,-r*1.0,w,-r*0.82);x.lineTo(w,-r*0.08);x.bezierCurveTo(w,r*0.5,r*0.42,r*0.82,0,r);x.bezierCurveTo(-r*0.42,r*0.82,-w,r*0.5,-w,-r*0.08)}
 x.closePath()}
/* team palette resolved for drawing */
function ftPal(T){const c=T.colors||['#1f3b73','#ffffff','#111111'];const p=ftHexOk(c[0])?c[0]:'#1f3b73';let s=ftHexOk(c[1])?c[1]:'#ffffff';let t=ftHexOk(c[2])?c[2]:'#f2b42a';
 const ok=c=>ftContrast(c,p)>=1.9;let f=[s,t].find(c=>ok(c)&&ftLum(c)>=0.035)||[s,t].find(ok)||(ftLum(p)<0.35?'#ffffff':'#1d2433');
 if(ftContrast(t,f)<1.6)t=ftContrast('#f2b42a',f)>1.6?'#f2b42a':(ftLum(f)>0.5?'#1d2433':'#f4f1e8');
 const lf=ftLum(f);const lt=lf>0.62?ftMix(f,'#9aa3b2',0.28):ftMix(f,'#ffffff',0.42);const dk=lf<0.06?ftMix(f,'#ffffff',0.22):ftMix(f,'#000000',0.3);
 const rim=ftContrast(s,p)>=1.5?s:(ftLum(p)<0.4?'#ffffff':'#1d2433');
 return{p,s,t,f,lt,dk,rim,bk:[t,'#f2b42a','#e8772e','#ffffff',FT_INK].find(c=>ftContrast(c,f)>=1.45&&(c!==t||ftLum(t)>0.12))||'#f2b42a',dk2:ftMix(f,'#000000',0.5),ink:FT_INK,w:'#ffffff',hn:'#f1e7cf',sk:'#f1c39d',skd:'#d99a73',rd:'#d6293b'}}

/* draw the mascot centred at 0,0 with radius R (authoring units 50 = R) */
function ftDrawMascot(x,ms,P,R,small,sticker){const M=FT_MASCOTS[ms]||FT_MASCOTS.bull;const k=R/50*(M.sc||1);x.save();x.translate(0,(M.oy||0)*R/50);x.scale(k,k);if(M.flip)x.scale(-1,1);
 const body=ftP(M.full||ftMirror(M.h));const ow=small?6.2:5.2;x.lineJoin='round';x.lineCap='round';
 const parts=M.parts.filter(q=>!(small&&q.fine));
 const each=(q,fn)=>{const pth=ftP(q.m||q.d);fn(pth);if(q.m){x.save();x.scale(-1,1);fn(pth);x.restore()}};
 /* outer outline: body + parts that stick out */
 const outl=(w,col)=>{x.lineWidth=w;x.strokeStyle=col;x.stroke(body);parts.forEach(q=>{if(q.ol&&q.f)each(q,pth=>x.stroke(pth))})};
 if(sticker)outl(ow*2+7,sticker);outl(ow*2,FT_INK);
 x.fillStyle=P.f;x.fill(body);
 for(const q of parts){if(q.ln){x.lineWidth=q.ln*(small?1.35:1);x.strokeStyle=q.c?P[q.c]:FT_INK;each(q,pth=>x.stroke(pth));continue}
  x.fillStyle=P[q.f]||q.f;each(q,pth=>{x.fill(pth);if(q.ol){x.lineWidth=small?2.6:2;x.strokeStyle=FT_INK;x.stroke(pth)}})}
 x.restore()}
const FT_FONT='"Arial Black","Inter Display Black","Inter Black","Liberation Sans",Impact,sans-serif';
function ftLetters(x,txt,cx,cy,fs,maxW,fill,rim,small){x.save();x.font='900 '+fs.toFixed(1)+'px '+FT_FONT;x.textAlign='center';x.textBaseline='alphabetic';
 const m=x.measureText(txt);const w=m.width,sx=w>maxW?maxW/w:1;const asc=m.actualBoundingBoxAscent||fs*0.72,des=m.actualBoundingBoxDescent||0;
 x.translate(cx,cy+(asc-des)/2);x.scale(sx,1);x.lineJoin='round';x.lineWidth=fs*(small?0.34:0.3);x.strokeStyle=FT_INK;x.strokeText(txt,0,0);
 x.lineWidth=fs*(small?0.17:0.15);x.strokeStyle=rim;x.strokeText(txt,0,0);x.fillStyle=fill;x.fillText(txt,0,0);x.restore()}
/* main logo painter: x context, T team, cx/cy centre, R radius in px */
// Shared by menu cards, uniforms, scoreboards and midfield. Only built-in
// programs carry a badge path, so custom teams retain their own designs.
const collegeMarks=new Map();
function collegeMark(T){
 const path=T&&T.badge;
 if(!path)return null;
 if(!collegeMarks.has(path)){const im=new Image();im.src=path;collegeMarks.set(path,im)}
 return collegeMarks.get(path);
}
function ftPaintLogo(x,T,cx,cy,R){
 const im=collegeMark(T);
 if(im&&im.complete&&im.naturalWidth){x.drawImage(im,cx-R,cy-R,R*2,R*2);return}
 const P=ftPal(T);const L=T.logo||{};const sh=FT_SHAPES.includes(L.sh)?L.sh:'shield';const st=FT_STYLES.includes(L.st)?L.st:'mascot';
 const small=R<30;const ms=FT_MASCOTS[L.ms]?L.ms:'bull';x.save();x.translate(cx,cy);
 if(sh!=='none'){const lw=Math.max(1.2,R*0.06);
  ftShape(x,sh,R);x.fillStyle=FT_INK;x.fill();
  ftShape(x,sh,R-lw*1.15);x.fillStyle=P.rim;x.fill();
  ftShape(x,sh,R-lw*2.6);x.fillStyle=P.p;x.fill();
  if(!small){x.save();ftShape(x,sh,R-lw*2.6);x.clip();const g=x.createLinearGradient(0,-R,0,R);g.addColorStop(0,'rgba(255,255,255,0.22)');g.addColorStop(0.5,'rgba(255,255,255,0.04)');g.addColorStop(0.5,'rgba(0,0,0,0.06)');g.addColorStop(1,'rgba(0,0,0,0.16)');x.fillStyle=g;x.fillRect(-R,-R,R*2,R*2);x.restore()}}
 const oy=sh==='shield'||sh==='crest'?R*0.02:0;const inner=sh==='none'?0.98:sh==='diamond'?0.6:sh==='circle'?0.74:0.72;
 if(st==='mono'){const tx=String(L.mono||T.abbr||'A').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'A';const fs=R*(tx.length===1?1.15:tx.length===2?0.86:0.62)*(sh==='none'?1.25:1);
  ftLetters(x,tx,0,oy,fs,R*(sh==='none'?1.8:sh==='diamond'?1.0:1.3),P.f,P.rim===P.f?P.p:P.rim,small)}
 else{const combo=st==='combo'&&R>=30;ftDrawMascot(x,ms,P,R*inner*(combo?0.9:1),small,sh==='none'?'#ffffff':null);
  if(combo){x.translate(0,R*0.64);const bw=R*0.98,bh=R*0.3;x.beginPath();x.moveTo(-bw,-bh/2);x.lineTo(bw,-bh/2);x.lineTo(bw-bh*0.4,0);x.lineTo(bw,bh/2);x.lineTo(-bw,bh/2);x.lineTo(-bw+bh*0.4,0);x.closePath();
   x.lineJoin='round';x.lineWidth=R*0.07;x.strokeStyle=FT_INK;x.stroke();x.fillStyle=P.rim;x.fill();
   x.font='900 '+(bh*0.78).toFixed(1)+'px '+FT_FONT;x.textAlign='center';x.textBaseline='middle';const tw=x.measureText(T.abbr||'').width,mx=bw*1.45;x.save();x.scale(Math.min(1,mx/Math.max(1,tw)),1);x.fillStyle=ftContrast(P.p,P.rim)>2?P.p:FT_INK;x.fillText(String(T.abbr||'').toUpperCase(),0,bh*0.04);x.restore()}}
 x.restore()}
const FT_LC={};
/* ftLogo(team, size[, {url:true, dpr}]) -> canvas (default) or dataURL */
function ftLogo(T,size,o){o=o||{};size=Math.max(8,Math.round(size||96));const dpr=o.dpr||(typeof window!=='undefined'&&window.devicePixelRatio)||1;const px=Math.round(size*Math.min(3,dpr));
 const key=JSON.stringify([T.colors,T.logo,T.abbr,px]);
 if(o.url&&FT_LC[key])return FT_LC[key];
 const c=document.createElement('canvas');c.width=c.height=px;c.style.width=c.style.height=size+'px';const x=c.getContext('2d');
 ftPaintLogo(x,T,px/2,px/2,px*0.47);if(o.url){const u=c.toDataURL();FT_LC[key]=u;return u}return c}
const ftLogoURL=(T,size)=>T.badge||ftLogo(T,size,{url:true});
const ftLogoImg=(T,size)=>`<img src="${ftLogoURL(T,size)}" width="${size}" height="${size}" alt="${ftEsc(T.city+' '+T.nick)}" style="display:block">`;
/* helmet-decal version: mascot (or monogram) only, no badge */
function ftDecal(T,size){return ftLogo(Object.assign({},T,{logo:Object.assign({},T.logo,{sh:'none',st:T.logo&&T.logo.st==='mono'?'mono':'mascot'})}),size)}

/* ---------- uniform preview ---------- */
const FT_STRIPES=['none','single','double','triple','tiger'];
function ftUniCol(T,k){const c=T.colors;return k==='p'?c[0]:k==='s'?c[1]:k==='t'?c[2]:k==='w'?'#f7f7f4':k==='k'?'#17191e':k==='g'?'#9aa3ad':c[0]}
function ftPaintUniform(x,T,W,H){const u=T.uni||ftDefaultUni(T);const hc=ftUniCol(T,u.helmet),jc=ftUniCol(T,u.jersey),pc=ftUniCol(T,u.pants),mk=ftUniCol(T,u.mask);
 const trim=(base)=>{const c=[T.colors[1],T.colors[0],T.colors[2],'#ffffff',FT_INK];return c.find(v=>ftHexOk(v)&&ftContrast(v,base)>=1.6)||'#ffffff'};
 const trim2=(base,a)=>{const c=[T.colors[2],T.colors[1],T.colors[0],'#ffffff',FT_INK];return c.find(v=>ftHexOk(v)&&v!==a&&ftContrast(v,base)>=1.3&&ftContrast(v,a)>=1.3)||'#ffffff'};
 const st=FT_STRIPES.includes(u.stripe)?u.stripe:'single';x.clearRect(0,0,W,H);const s=Math.min(W/300,H/170);x.save();x.translate(W/2-150*s,H/2-85*s);x.scale(s,s);x.lineJoin='round';x.lineCap='butt';const ink=FT_INK;
 /* parallel stripe set along a segment */
 const stripes=(ax,ay,bx,by,w,a,b2)=>{const set=st==='none'?[]:st==='single'?[[0,w,a]]:st==='double'?[[-w*0.62,w*0.5,a],[w*0.62,w*0.5,a]]:st==='triple'?[[-w*0.9,w*0.36,b2],[0,w*0.6,a],[w*0.9,w*0.36,b2]]:[[0,w*1.5,a]];
  const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;set.forEach(q=>{x.beginPath();x.moveTo(ax+nx*q[0],ay+ny*q[0]);x.lineTo(bx+nx*q[0],by+ny*q[0]);x.lineWidth=q[1];x.strokeStyle=q[2];x.stroke()})};
 const shine=(pth,y0,y1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(0.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.20)');x.fillStyle=g;x.fill(pth)};
 /* helmet, side view */
 x.save();x.translate(2,34);x.scale(0.98,0.98);const hel=new Path2D('M8 70 C2 40 20 8 56 6 C86 4 104 26 104 54 L102 74 L88 76 L84 92 L60 96 C40 98 20 92 8 70 Z');
 x.lineWidth=5;x.strokeStyle=ink;x.stroke(hel);x.fillStyle=hc;x.fill(hel);const ha=trim(hc),hb=trim2(hc,ha);
 x.save();x.clip(hel);if(st==='tiger'){x.fillStyle=ha;for(let i=0;i<4;i++){x.beginPath();x.moveTo(26+i*13,6+i*2);x.lineTo(42+i*13,18+i*3);x.lineTo(28+i*13,26+i*3);x.closePath();x.fill()}}else stripes(46,-6,108,50,8,ha,hb);shine(hel,6,96);x.restore();
 x.beginPath();x.ellipse(62,58,9,7,0,0,Math.PI*2);x.fillStyle=ink;x.fill();x.drawImage(ftDecal(T,80),18,24,42,42);
 x.lineCap='round';x.beginPath();x.moveTo(98,50);x.lineTo(130,52);x.moveTo(98,68);x.lineTo(132,70);x.moveTo(88,86);x.lineTo(128,88);x.moveTo(128,50);x.quadraticCurveTo(136,70,128,90);x.lineWidth=7;x.strokeStyle=ink;x.stroke();x.lineWidth=3.6;x.strokeStyle=mk;x.stroke();x.restore();
 /* jersey */
 x.save();x.translate(140,10);x.scale(0.84,0.84);const jer=new Path2D('M30 10 L52 4 C58 14 70 16 76 4 L98 10 L124 30 L112 58 L100 52 L100 140 L28 140 L28 52 L16 58 L4 30 Z');
 x.lineWidth=5;x.strokeStyle=ink;x.stroke(jer);x.fillStyle=jc;x.fill(jer);const ja=trim(jc),jb=trim2(jc,ja);
 x.save();x.clip(jer);if(st==='tiger'){x.fillStyle=ja;[[10,34],[118,34]].forEach(([px,py],i)=>{const d=i?-1:1;for(let k=0;k<2;k++){x.beginPath();x.moveTo(px+d*k*8,py+k*6);x.lineTo(px+d*(k*8+14),py+k*6+6);x.lineTo(px+d*k*8,py+k*6+12);x.fill()}})}else{stripes(6,42,22,52,8,ja,jb);stripes(122,42,106,52,8,ja,jb)}
 x.beginPath();x.moveTo(52,4);x.quadraticCurveTo(64,24,76,4);x.lineWidth=8;x.strokeStyle=ja;x.stroke();shine(jer,0,140);x.restore();
 x.font='900 54px '+FT_FONT;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle=ink;x.strokeText('7',64,88);
 if(jb!==ja&&ftContrast(jb,ja)>1.4){x.lineWidth=4.5;x.strokeStyle=jb;x.strokeText('7',64,88)}x.fillStyle=ja;x.fillText('7',64,88);x.restore();
 /* pants */
 x.save();x.translate(252,38);const pan=new Path2D('M3 0 L43 0 L46 44 L41 104 L27 104 L23 42 L19 104 L5 104 L0 44 Z');x.lineWidth=5;x.strokeStyle=ink;x.stroke(pan);x.fillStyle=pc;x.fill(pan);const pa=trim(pc),pb=trim2(pc,pa);
 x.save();x.clip(pan);x.fillStyle=ink;x.fillRect(0,0,46,7);if(st==='tiger'){x.fillStyle=pa;for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,16+k*16);x.lineTo(9,22+k*16);x.lineTo(0,28+k*16);x.fill();x.beginPath();x.moveTo(46,16+k*16);x.lineTo(37,22+k*16);x.lineTo(46,28+k*16);x.fill()}}else{stripes(2.5,6,1.5,104,6,pa,pb);stripes(43.5,6,44.5,104,6,pa,pb)}shine(pan,0,104);x.restore();x.restore();
 x.restore()}
function ftUniform(T,w,h){const c=document.createElement('canvas');const d=Math.min(2,(typeof window!=='undefined'&&window.devicePixelRatio)||1);c.width=Math.round(w*d);c.height=Math.round(h*d);c.style.width=w+'px';c.style.height=h+'px';ftPaintUniform(c.getContext('2d'),T,c.width,c.height);return c}

/* ---------- custom teams: model, validation, storage, share codes ---------- */
const FT_KEY='sr_customTeams',FT_MAX_CUSTOM=24;
const FT_UNI_KEYS=['p','s','t','w','k'],FT_MASK_KEYS=['k','g','w','p','s','t'];
const ftStr=(v,max)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f<>&"'`\\{}]/g,'').replace(/\s+/g,' ').trim().slice(0,max);
const ftWord=(v,max)=>ftStr(v,200).replace(/[^A-Za-z0-9 .\-]/g,'').replace(/\s+/g,' ').trim().slice(0,max).trim();
/* returns a list of problems with a raw team object (empty = fine) */
function ftValidate(o){const e=[];if(!o||typeof o!=='object')return['No team data.'];
 const city=ftWord(o.city,18),nick=ftWord(o.nick,16),ab=String(o.abbr||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(city.length<2)e.push('City needs at least 2 letters.');if(nick.length<2)e.push('Nickname needs at least 2 letters.');
 if(ab.length<2||ab.length>4)e.push('Abbreviation must be 2 to 4 letters.');
 const c=o.colors||[];if(!ftHexOk(c[0])||!ftHexOk(c[1]))e.push('Pick a primary and secondary colour.');else if(ftContrast(c[0],c[1])<1.25)e.push('Primary and secondary are too similar.');
 const cap=+((o.stadium||{}).cap);if(!(cap>=5000&&cap<=110000))e.push('Stadium size must be 5,000 to 110,000.');
 if(ftWord((o.stadium||{}).name,28).length<3)e.push('Give the stadium a name.');
 return e}
/* sanitises anything (local storage, share codes, other players) into a safe team object, or null */
function ftCleanTeam(o){if(!o||typeof o!=='object')return null;const c=Array.isArray(o.colors)?o.colors:[];const L=o.logo||{},U=o.uni||{},S=o.stadium||{};
 const city=ftWord(o.city,18)||'Hometown',nick=ftWord(o.nick,16)||'Rivals';let abbr=String(o.abbr||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(abbr.length<2)abbr=(city.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()||'CUS').padEnd(2,'X');
 const p=ftHexOk(c[0])?c[0].toLowerCase():'#1f3b73',s=ftHexOk(c[1])?c[1].toLowerCase():'#ffffff',t=ftHexOk(c[2])?c[2].toLowerCase():'#f2b42a';
 const pick=(v,list,d)=>list.includes(v)?v:d;const cap=Math.round(Math.min(110000,Math.max(5000,+S.cap||30000))/500)*500;
 const t2={id:/^c_[a-z0-9]{4,12}$/.test(String(o.id||''))?o.id:'c_'+Math.random().toString(36).slice(2,10).padEnd(6,'0'),custom:1,city,nick,abbr,colors:[p,s,t],
  prestige:Math.max(1,Math.min(6,Math.round(+o.prestige||3))),
  logo:{ms:pick(L.ms,FT_MS_KEYS,'bull'),sh:pick(L.sh,FT_SHAPES,'shield'),st:pick(L.st,FT_STYLES,'mascot'),mono:String(L.mono||abbr.slice(0,1)).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||abbr.slice(0,1)},
  uni:{helmet:pick(U.helmet,FT_UNI_KEYS,'p'),jersey:pick(U.jersey,FT_UNI_KEYS,'p'),pants:pick(U.pants,FT_UNI_KEYS,'w'),mask:pick(U.mask,FT_MASK_KEYS,'k'),stripe:pick(U.stripe,FT_STRIPES,'single')},
  stadium:{name:ftWord(S.name,28)||city+' Field',cap},vibe:ftStr(o.vibe,90),conf:FT_CONFS.some(cf=>cf.id===o.conf)?o.conf:'ind',rival:FT_BYID[o.rival]?o.rival:''};
 return t2}
function ftCustomList(){try{const L=JSON.parse(localStorage.getItem(FT_KEY)||'[]');return Array.isArray(L)?L.map(ftCleanTeam).filter(Boolean).slice(0,FT_MAX_CUSTOM):[]}catch(e){return[]}}
function ftCustomSave(L){try{localStorage.setItem(FT_KEY,JSON.stringify((L||[]).map(ftCleanTeam).filter(Boolean).slice(0,FT_MAX_CUSTOM)));return true}catch(e){return false}}
function ftCustomUpsert(t){const c=ftCleanTeam(t);if(!c)return null;const L=ftCustomList();const i=L.findIndex(q=>q.id===c.id);if(i>=0)L[i]=c;else{if(L.length>=FT_MAX_CUSTOM)return null;L.push(c)}return ftCustomSave(L)?c:null}
function ftCustomRemove(id){const L=ftCustomList().filter(q=>q.id!==id);ftCustomSave(L);return L}
const ftAllTeams=()=>TEAMS.slice(0,FT_BASE).map(t=>t.ftT).concat(ftCustomList());
/* share code: 'SRT1' + base64 of a compact array (like the player code 'GCP1...') */
function ftTeamCode(t){t=ftCleanTeam(t);if(!t)return'';const h=c=>c.slice(1);
 const w=[1,t.city,t.nick,t.abbr,h(t.colors[0]),h(t.colors[1]),h(t.colors[2]),t.logo.ms,t.logo.sh,t.logo.st,t.logo.mono,t.uni.helmet,t.uni.jersey,t.uni.pants,t.uni.mask,t.uni.stripe,t.stadium.name,t.stadium.cap,t.conf,t.prestige];
 try{return'SRT1'+btoa(unescape(encodeURIComponent(JSON.stringify(w)))).replace(/=+$/,'')}catch(e){return''}}
function ftTeamFromCode(code){try{code=String(code||'').trim().replace(/\s+/g,'');if(code.slice(0,4)!=='SRT1'||code.length>1200)return null;let b=code.slice(4);while(b.length%4)b+='=';
 const w=JSON.parse(decodeURIComponent(escape(atob(b))));if(!Array.isArray(w)||w[0]!==1)return null;const H=v=>'#'+String(v||'');
 return ftCleanTeam({city:w[1],nick:w[2],abbr:w[3],colors:[H(w[4]),H(w[5]),H(w[6])],logo:{ms:w[7],sh:w[8],st:w[9],mono:w[10]},uni:{helmet:w[11],jersey:w[12],pants:w[13],mask:w[14],stripe:w[15]},stadium:{name:w[16],cap:w[17]},conf:w[18],prestige:w[19]})}catch(e){return null}}

/* ---------- Create-a-Team panel ---------- */
const FT_SW=['#9e1b32','#c8102e','#e2572f','#f08a24','#e3a826','#f5d016','#2e9e4f','#1f4d36','#0f7c86','#2fb5a8','#5ab0d9','#1d4f91','#14284b','#4b2a7b','#7a1f3d','#5c3a21','#b8642d','#c0c8ce','#4b5966','#17191e','#ffffff','#efe1c6'];
const FT_PRESETS=[['Teal Steel',['#0f7c86','#c0c8ce','#14202b']],['Navy Gold',['#14284b','#e3a826','#ffffff']],['Crimson Cream',['#9e1b32','#efe1c6','#111111']],['Forest Gold',['#1f4d36','#e6c15a','#ffffff']],
 ['Purple Haze',['#4b2a7b','#c0c8ce','#e7b416']],['Blaze',['#e2572f','#17191e','#ffffff']],['Royal Sky',['#1d4f91','#5ab0d9','#ffffff']],['Desert',['#b8642d','#2fb5a8','#f4e2b8']],['Blackout',['#17191e','#e3a826','#c8102e']],['Swamp',['#2e6b30','#f5d016','#111111']]];
const FT_CSS=`.ftc{position:relative;height:100%;width:100%;display:flex;flex-direction:column;background:#fff;color:#1d2433;font:800 13px Nunito,"Inter",system-ui,sans-serif;overflow:hidden;box-sizing:border-box}
.ftc *{box-sizing:border-box}.ftcHd{display:flex;align-items:center;gap:8px;padding:8px 10px;background:linear-gradient(90deg,#14284b,#1d4f91);color:#fff;flex:none}
.ftcHd h2{margin:0;font:900 20px "Baloo 2",Nunito,"Inter",sans-serif;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftcBtn{min-height:40px;border:0;border-radius:11px;padding:0 14px;font:900 14px Nunito,"Inter",sans-serif;color:#fff;background:#2b3a5c;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25)}.ftcBtn.go{background:#ffcb05;color:#14213d}.ftcBtn.sm{min-height:32px;padding:0 10px;font-size:12px;box-shadow:none}
.ftcG{flex:1;min-height:0;display:grid;grid-template-columns:260px minmax(0,1fr)}.ftcPv{background:#eef1f6;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;overflow:auto}
.ftcPv .lg{width:200px;height:200px}.ftcPv .un{width:240px;height:136px}.ftcNm{font:900 17px "Baloo 2",Nunito,"Inter",sans-serif;text-align:center;line-height:1.1}.ftcNm small{display:block;font:800 11px Nunito,"Inter",sans-serif;color:#5a6274}
.ftcF{overflow:auto;-webkit-overflow-scrolling:touch;padding:8px 12px 16px;display:flex;flex-direction:column;gap:8px}
.ftcS{background:#f6f7fa;border-radius:12px;padding:8px 10px}.ftcS h3{margin:0 0 6px;font:900 12px Nunito,"Inter",sans-serif;letter-spacing:.5px;text-transform:uppercase;color:#1d4f91}
.ftcRow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}.ftcRow>label{width:84px;flex:none;font:900 12px Nunito,"Inter",sans-serif;color:#5a6274}
.ftc input[type=text],.ftc select{min-height:38px;border:2px solid #dfe4ee;border-radius:9px;padding:0 9px;font:800 14px Nunito,"Inter",sans-serif;color:#1d2433;background:#fff;flex:1;min-width:110px;max-width:280px}
.ftc input[type=text].bad{border-color:#d32f2f}.ftc input[type=color]{width:40px;height:32px;border:0;padding:0;background:none;cursor:pointer}
.ftcSw{width:26px;height:26px;border-radius:7px;border:2px solid rgba(0,0,0,.18);padding:0;cursor:pointer;flex:none}.ftcSw.on{box-shadow:0 0 0 3px #1d2433}
.ftcSeg{display:flex;flex-wrap:wrap;gap:4px}.ftcSeg button{min-height:34px;min-width:38px;border:2px solid #dfe4ee;border-radius:9px;background:#fff;color:#1d2433;font:900 12px Nunito,"Inter",sans-serif;padding:0 8px;cursor:pointer;display:flex;align-items:center;gap:5px}
.ftcSeg button.on{border-color:#1d4f91;background:#e3ecfa}.ftcSeg button i{width:14px;height:14px;border-radius:4px;display:inline-block;border:1px solid rgba(0,0,0,.25)}
.ftcMs{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:5px}.ftcMs button{border:2px solid #dfe4ee;border-radius:10px;background:#fff;padding:3px 0 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;font:800 9.5px Nunito,"Inter",sans-serif;color:#5a6274;min-height:58px}
.ftcMs button.on{border-color:#1d4f91;background:#e3ecfa;color:#1d2433}.ftcMs canvas{width:40px;height:40px}
.ftcPre{display:flex;flex-wrap:wrap;gap:5px}.ftcPre button{display:flex;align-items:center;gap:3px;border:2px solid #dfe4ee;border-radius:9px;background:#fff;min-height:32px;padding:0 7px;font:800 11px Nunito,"Inter",sans-serif;cursor:pointer;color:#1d2433}.ftcPre i{width:12px;height:18px;border-radius:3px;display:inline-block;border:1px solid rgba(0,0,0,.25)}
.ftcRange{flex:1;min-width:120px;max-width:280px;accent-color:#1d4f91;min-height:30px}.ftcMsg{font:900 12px Nunito,"Inter",sans-serif;min-height:16px;color:#c62828}.ftcMsg.ok{color:#1b6b33}
.ftcSaved{display:flex;flex-direction:column;gap:6px}.ftcCard{display:flex;align-items:center;gap:8px;background:#fff;border-radius:10px;padding:4px 6px;border:2px solid #e3e7ef}.ftcCard canvas{width:40px;height:40px;flex:none}.ftcCard b{flex:1;min-width:0;font:900 13px Nunito,"Inter",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ftcCard b small{display:block;font:800 10.5px Nunito,"Inter",sans-serif;color:#5a6274}
.ftcCard.on{border-color:#1d4f91}.ftcCode{width:100%;min-height:38px;border:2px solid #dfe4ee;border-radius:9px;padding:6px 8px;font:700 11px "JetBrains Mono",monospace;resize:vertical}
@media (max-height:480px){.ftcHd{padding:4px 8px}.ftcHd h2{font-size:17px}.ftcBtn{min-height:36px;padding:0 11px;font-size:13px}.ftcG{grid-template-columns:168px minmax(0,1fr)}
 .ftcPv{padding:6px 4px;gap:3px}.ftcPv .lg{width:112px;height:112px}.ftcPv .un{width:158px;height:90px}.ftcNm{font-size:14px}.ftcF{padding:6px 8px 12px;gap:6px}.ftcRow>label{width:70px}.ftc input[type=text],.ftc select{min-height:36px}}
@media (max-width:600px) and (min-height:481px){.ftcG{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.ftcPv{flex-direction:row;justify-content:center;overflow:visible}.ftcPv .lg{width:96px;height:96px}.ftcPv .un{width:150px;height:85px}}`;
function ftCreateTeamUI(container,onSave,opts){opts=opts||{};if(!container)return null;
 if(!document.getElementById('ftcCss')){const st=document.createElement('style');st.id='ftcCss';st.textContent=FT_CSS;document.head.appendChild(st)}
 const blank=()=>ftCleanTeam({city:'Hometown',nick:'Rivals',abbr:'HTR',colors:['#0f7c86','#c0c8ce','#14202b'],logo:{ms:'bull',sh:'shield',st:'mascot',mono:'H'},uni:{helmet:'p',jersey:'p',pants:'s',mask:'k',stripe:'single'},stadium:{name:'Hometown Field',cap:45000},conf:'lst',prestige:3});
 let T=opts.team?ftCleanTeam(opts.team):blank();let editing=opts.team&&opts.team.id?T.id:null;if(!editing)T.id='c_'+Math.random().toString(36).slice(2,10);
 const E=ftEsc;const root=document.createElement('div');root.className='ftc';container.innerHTML='';container.appendChild(root);
 const seg=(k,items,cur)=>`<div class="ftcSeg" data-seg="${k}">${items.map(([v,l,c])=>`<button type="button" data-v="${v}" class="${v===cur?'on':''}">${c?`<i style="background:${c}"></i>`:''}${E(l)}</button>`).join('')}</div>`;
 const uniItems=keys=>keys.map(k=>[k,{p:'Primary',s:'Secondary',t:'Accent',w:'White',k:'Black',g:'Grey'}[k],k==='g'?'#9aa3ad':ftUniCol(T,k)]);
 root.innerHTML=`<div class="ftcHd"><h2>Create a Team</h2><button class="ftcBtn sm" data-act="new" type="button">New</button><button class="ftcBtn sm" data-act="rand" type="button">Random</button><button class="ftcBtn go" data-act="save" type="button">Save</button>${opts.onClose?'<button class="ftcBtn" data-act="close" type="button">Back</button>':''}</div>
 <div class="ftcG"><div class="ftcPv"><canvas class="lg" id="ftcLogo"></canvas><div class="ftcNm" id="ftcNm"></div><canvas class="un" id="ftcUni"></canvas></div>
 <div class="ftcF" id="ftcF"><div class="ftcMsg" id="ftcMsg"></div>
  <div class="ftcS"><h3>Identity</h3>
   <div class="ftcRow"><label for="ftcCity">City</label><input type="text" id="ftcCity" maxlength="18" autocomplete="off"></div>
   <div class="ftcRow"><label for="ftcNick">Nickname</label><input type="text" id="ftcNick" maxlength="16" autocomplete="off"></div>
   <div class="ftcRow"><label for="ftcAbbr">Short</label><input type="text" id="ftcAbbr" maxlength="4" autocomplete="off" style="max-width:110px;text-transform:uppercase"></div>
   <div class="ftcRow"><label for="ftcConf">Conference</label><select id="ftcConf">${FT_CONFS.map(c=>`<option value="${c.id}">${E(c.n)}</option>`).join('')}</select></div>
   <div class="ftcRow"><label>Program</label>${seg('prestige',[1,2,3,4,5,6].map(n=>[String(n),'\u2605'.repeat(n)]),String(T.prestige))}</div></div>
  <div class="ftcS"><h3>Colors</h3><div id="ftcCols"></div><div class="ftcRow"><label>Presets</label><div class="ftcPre">${FT_PRESETS.map((q,i)=>`<button type="button" data-pre="${i}">${q[1].map(c=>`<i style="background:${c}"></i>`).join('')}${E(q[0])}</button>`).join('')}</div></div></div>
  <div class="ftcS"><h3>Logo</h3><div class="ftcRow"><label>Style</label><div id="ftcSt"></div></div><div class="ftcRow"><label>Shape</label><div class="ftcSeg" id="ftcSh"></div></div>
   <div class="ftcRow" id="ftcMonoR"><label for="ftcMono">Letters</label><input type="text" id="ftcMono" maxlength="3" style="max-width:110px;text-transform:uppercase" autocomplete="off"></div><div class="ftcMs" id="ftcMs"></div></div>
  <div class="ftcS"><h3>Uniform</h3><div id="ftcUniF"></div></div>
  <div class="ftcS"><h3>Stadium</h3><div class="ftcRow"><label for="ftcStad">Name</label><input type="text" id="ftcStad" maxlength="28" autocomplete="off"></div>
   <div class="ftcRow"><label for="ftcCap">Capacity</label><input type="range" class="ftcRange" id="ftcCap" min="5000" max="110000" step="1000"><b id="ftcCapL" style="min-width:64px"></b></div></div>
  <div class="ftcS"><h3>Your teams</h3><div class="ftcSaved" id="ftcSaved"></div>
   <div class="ftcRow" style="margin-top:8px"><textarea class="ftcCode" id="ftcCode" rows="1" placeholder="Paste a friend's team code (SRT1...)"></textarea></div><div class="ftcRow"><button class="ftcBtn sm" type="button" data-act="import">Import code</button></div></div>
 </div></div>`;
 const $=id=>root.querySelector('#'+id);const msg=(t,ok)=>{const m=$('ftcMsg');m.textContent=t||'';m.className='ftcMsg'+(ok?' ok':'')};
 const paintLogo=()=>{const c=$('ftcLogo');const r=c.getBoundingClientRect();const sz=Math.max(64,Math.round((r.width||200)));const d=Math.min(2,window.devicePixelRatio||1);c.width=c.height=Math.round(sz*d);
  const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);ftPaintLogo(x,T,c.width/2,c.height/2,c.width*0.47);
  const u=$('ftcUni');const ur=u.getBoundingClientRect();u.width=Math.round((ur.width||240)*d);u.height=Math.round((ur.height||136)*d);ftPaintUniform(u.getContext('2d'),T,u.width,u.height);
  const cf=ftConf(T.conf);$('ftcNm').innerHTML=E(T.city+' '+T.nick)+`<small>${E(T.abbr)} \u00b7 ${E(cf?cf.n:'Independent')} \u00b7 ${E(T.stadium.name)}</small>`};
 const icon=(t,sz)=>{const c=ftLogo(t,sz);c.style.width=c.style.height='';return c};
 const paintCols=()=>{$('ftcCols').innerHTML=['Primary','Secondary','Accent'].map((l,i)=>`<div class="ftcRow"><label>${l}</label>${FT_SW.map(c=>`<button type="button" class="ftcSw${c===T.colors[i]?' on':''}" data-ci="${i}" data-c="${c}" style="background:${c}" title="${c}" aria-label="${l} ${c}"></button>`).join('')}<input type="color" data-cp="${i}" value="${T.colors[i]}" aria-label="${l} custom"></div>`).join('')};
 const paintLogoOpts=()=>{$('ftcSt').innerHTML=seg('st',[['mascot','Mascot'],['combo','Mascot + banner'],['mono','Letters']],T.logo.st);
  const sh=$('ftcSh');sh.innerHTML='';FT_SHAPES.forEach(v=>{const b=document.createElement('button');b.type='button';b.dataset.sh=v;b.className=v===T.logo.sh?'on':'';b.title=v;const c=icon(Object.assign({},T,{logo:Object.assign({},T.logo,{sh:v,st:'mono',mono:v==='none'?T.logo.mono:''})}),30);c.style.width=c.style.height='26px';b.appendChild(c);b.appendChild(document.createTextNode(v==='none'?'None':v[0].toUpperCase()+v.slice(1)));sh.appendChild(b)});
  $('ftcMonoR').style.display=T.logo.st==='mono'?'':'none';
  const ms=$('ftcMs');ms.innerHTML='';FT_MS_KEYS.forEach(k=>{const b=document.createElement('button');b.type='button';b.dataset.ms=k;b.className=k===T.logo.ms&&T.logo.st!=='mono'?'on':'';const c=icon(Object.assign({},T,{logo:{ms:k,sh:T.logo.sh,st:'mascot'}}),40);c.style.width=c.style.height='40px';b.appendChild(c);b.appendChild(document.createTextNode(FT_MASCOTS[k].n));ms.appendChild(b)})};
 const paintUniF=()=>{const U=T.uni;$('ftcUniF').innerHTML=`<div class="ftcRow"><label>Helmet</label>${seg('helmet',uniItems(FT_UNI_KEYS),U.helmet)}</div><div class="ftcRow"><label>Jersey</label>${seg('jersey',uniItems(FT_UNI_KEYS),U.jersey)}</div>
  <div class="ftcRow"><label>Pants</label>${seg('pants',uniItems(FT_UNI_KEYS),U.pants)}</div><div class="ftcRow"><label>Facemask</label>${seg('mask',uniItems(['k','g','w','p','s']),U.mask)}</div>
  <div class="ftcRow"><label>Stripes</label>${seg('stripe',FT_STRIPES.map(s=>[s,s[0].toUpperCase()+s.slice(1)]),U.stripe)}</div>`};
 const paintSaved=()=>{const L=ftCustomList();const box=$('ftcSaved');box.innerHTML=L.length?'':'<div style="font:700 12px Nunito,Inter,sans-serif;color:#5a6274">No custom teams yet. Build one and press Save.</div>';
  L.forEach(t=>{const d=document.createElement('div');d.className='ftcCard'+(t.id===editing?' on':'');const c=icon(t,40);c.style.width=c.style.height='40px';d.appendChild(c);
   d.insertAdjacentHTML('beforeend',`<b>${E(t.city+' '+t.nick)}<small>${E(t.abbr)} \u00b7 ${E((ftConf(t.conf)||{n:'Independent'}).n)}</small></b><button class="ftcBtn sm" type="button" data-ed="${t.id}">Edit</button><button class="ftcBtn sm" type="button" data-sh2="${t.id}">Share</button><button class="ftcBtn sm" type="button" data-del="${t.id}" style="background:#a32020" aria-label="Delete">\u2715</button>`);box.appendChild(d)})};
 const fill=()=>{$('ftcCity').value=T.city;$('ftcNick').value=T.nick;$('ftcAbbr').value=T.abbr;$('ftcConf').value=T.conf;$('ftcMono').value=T.logo.mono;$('ftcStad').value=T.stadium.name;$('ftcCap').value=T.stadium.cap;
  $('ftcCapL').textContent=T.stadium.cap.toLocaleString('en-US');root.querySelectorAll('[data-seg="prestige"] button').forEach(b=>b.classList.toggle('on',b.dataset.v===String(T.prestige)));paintCols();paintLogoOpts();paintUniF();paintLogo()};
 /* raw edits keep what the user typed; clean happens on save */
 const raw={};const upd=()=>{paintLogo()};
 const bindText=(id,fn)=>{const el=$(id);el.addEventListener('input',()=>{fn(el.value);el.classList.remove('bad');upd()})};
 bindText('ftcCity',v=>{T.city=ftWord(v,18)});bindText('ftcNick',v=>{T.nick=ftWord(v,16)});bindText('ftcAbbr',v=>{T.abbr=String(v).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4)});
 bindText('ftcMono',v=>{T.logo.mono=String(v).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)});bindText('ftcStad',v=>{T.stadium.name=ftWord(v,28)});
 $('ftcConf').addEventListener('change',e=>{T.conf=e.target.value;upd()});$('ftcCap').addEventListener('input',e=>{T.stadium.cap=+e.target.value;$('ftcCapL').textContent=T.stadium.cap.toLocaleString('en-US')});
 root.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.cp!=null){T.colors[+el.dataset.cp]=el.value.toLowerCase();root.querySelectorAll(`[data-ci="${el.dataset.cp}"]`).forEach(b=>b.classList.toggle('on',b.dataset.c===el.value.toLowerCase()));clearTimeout(raw.t);raw.t=setTimeout(()=>{paintLogoOpts();paintUniF();upd()},60)}});
 const share=t=>{const code=ftTeamCode(t);const ta=$('ftcCode');ta.value=code;const fb=()=>{try{ta.focus();ta.select()}catch(e){}msg('Team code is in the box below. Copy it and send it to a friend.',1)};
  try{navigator.clipboard.writeText(code).then(()=>msg('Team code for '+t.city+' '+t.nick+' copied!',1),fb)}catch(e){fb()}};
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset;
  if(d.ci!=null){T.colors[+d.ci]=d.c;paintCols();paintLogoOpts();paintUniF();upd();return}
  if(d.pre!=null){T.colors=FT_PRESETS[+d.pre][1].slice();paintCols();paintLogoOpts();paintUniF();upd();return}
  if(d.sh){T.logo.sh=d.sh;paintLogoOpts();upd();return}
  if(d.ms){T.logo.ms=d.ms;if(T.logo.st==='mono')T.logo.st='mascot';paintLogoOpts();paintUniF();upd();return}
  const sg=b.parentElement&&b.parentElement.dataset.seg;
  if(sg){if(sg==='st')T.logo.st=d.v;else if(sg==='prestige')T.prestige=+d.v;else T.uni[sg]=d.v;b.parentElement.querySelectorAll('button').forEach(q=>q.classList.toggle('on',q===b));if(sg==='st'){paintLogoOpts()}upd();return}
  if(d.ed){const t=ftCustomList().find(q=>q.id===d.ed);if(t){T=t;editing=t.id;fill();paintSaved();msg('Editing '+t.city+' '+t.nick+'.',1);$('ftcF').scrollTop=0}return}
  if(d.sh2){const t=ftCustomList().find(q=>q.id===d.sh2);if(t)share(t);return}
  if(d.del){const t=ftCustomList().find(q=>q.id===d.del);if(!t)return;if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='\u2715'}},2500);return}
   ftCustomRemove(t.id);if(editing===t.id){editing=null;T.id='c_'+Math.random().toString(36).slice(2,10)}paintSaved();msg('Deleted '+t.city+' '+t.nick+'.',1);return}
  const act=d.act;
  if(act==='close'){opts.onClose&&opts.onClose();return}
  if(act==='new'){T=blank();T.id='c_'+Math.random().toString(36).slice(2,10);editing=null;fill();paintSaved();msg('');return}
  if(act==='rand'){const r=ftRng((Math.random()*1e9)|0);const pk=a=>a[Math.floor(r()*a.length)];const pr=pk(FT_PRESETS)[1];
   T.colors=pr.slice();T.logo={ms:pk(FT_MS_KEYS),sh:pk(FT_SHAPES.slice(0,5)),st:r()<0.8?'mascot':'combo',mono:T.abbr.slice(0,1)};T.uni.stripe=pk(FT_STRIPES);T.uni.helmet=pk(['p','p','s','w']);T.uni.pants=pk(['w','s','p']);fill();return}
  if(act==='import'){const t=ftTeamFromCode($('ftcCode').value);if(!t){msg('That code does not work. Make sure you copied all of it.');return}if(ftCustomList().length>=FT_MAX_CUSTOM){msg('You can keep '+FT_MAX_CUSTOM+' teams. Delete one first.');return}
   const s=ftCustomUpsert(t);if(!s){msg('Could not save that team.');return}T=s;editing=s.id;fill();paintSaved();msg('Imported '+s.city+' '+s.nick+'!',1);onSave&&onSave(s,ftCustomList());return}
  if(act==='save'){T.city=ftWord($('ftcCity').value,18);T.nick=ftWord($('ftcNick').value,16);T.abbr=String($('ftcAbbr').value).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);T.stadium.name=ftWord($('ftcStad').value,28);
   const errs=ftValidate(T);['ftcCity','ftcNick','ftcAbbr','ftcStad'].forEach(id=>$(id).classList.remove('bad'));
   if(errs.length){if(/City/.test(errs.join()))$('ftcCity').classList.add('bad');if(/Nickname/.test(errs.join()))$('ftcNick').classList.add('bad');if(/Abbreviation/.test(errs.join()))$('ftcAbbr').classList.add('bad');if(/stadium a name/.test(errs.join()))$('ftcStad').classList.add('bad');
    msg(errs[0]);$('ftcF').scrollTop=0;return}
   if(!editing&&ftCustomList().length>=FT_MAX_CUSTOM){msg('You can keep '+FT_MAX_CUSTOM+' teams. Delete one first.');return}
   const s=ftCustomUpsert(T);if(!s){msg('Could not save (storage full or blocked).');return}T=s;editing=s.id;paintSaved();msg('Saved '+s.city+' '+s.nick+'!',1);onSave&&onSave(s,ftCustomList())}});
 fill();paintSaved();
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>paintLogo()):null;if(ro)ro.observe($('ftcLogo'));
 return{root,get team(){return JSON.parse(JSON.stringify(T))},set:t=>{T=ftCleanTeam(t);fill()},destroy:()=>{if(ro)ro.disconnect();container.innerHTML=''}}}

/* ---------- roster generator ---------- */
const FT_FN=['Amari','Brody','Caden','Dante','Easton','Fabian','Gage','Hollis','Isaiah','Jalen','Keegan','Landry','Marcus','Nico','Otis','Paxton','Quincy','Rhett','Silas','Tobias','Ulysses','Vaughn','Wyatt','Xander','Yancey','Zeke',
 'Beckett','Cyrus','Darnell','Emmett','Ford','Grady','Huck','Ivan','Jace','Kellen','Lamar','Malik','Nate','Orlando','Porter','Reid','Sterling','Tate','Uriel','Vince','Wade','Zaire','Bo','Cole','Desmond','Eli','Garrett','Hayes','Jett','Knox','Luca','Maddox','Noel','Rowan','Shane','Trey','Ty','Wes','Cam','Deion','Kobe','Rashad','Terrence','Andre'];
const FT_LN=['Ashford','Barlow','Cantrell','Delacroix','Eubanks','Fairley','Gaines','Holloway','Ivers','Jessup','Kimbrough','Langston','Mabry','Nettles','Oakes','Prather','Quinlan','Rutledge','Sizemore','Tolliver','Upshaw','Varner','Whitlock','Yarbrough',
 'Bramlett','Cobb','Dunaway','Elmore','Fenwick','Gentry','Hardaway','Ingle','Jolly','Keel','Lyle','Marchbanks','Norwood','Ogletree','Pruitt','Ravenell','Stallworth','Tibbs','Vickers','Wofford','Akins','Blevins','Crenshaw','Dobbs','Etheridge','Fortner',
 'Granger','Hux','Jeter','Lusk','Mosley','Nix','Pace','Rountree','Sledge','Truitt','Vann','Womack','Bynum','Coker','Diggs','Faison','Gatlin','Horne','Lattimore','Mott'];
const FT_POS=[['QB',4],['RB',5],['WR',9],['TE',4],['OL',15],['DE',6],['DT',5],['LB',9],['CB',8],['S',6],['K',1],['P',1]];
const FT_NUM={QB:[1,19],RB:[1,49],WR:[1,19,80,89],TE:[80,89,40,49],OL:[50,79],DE:[90,99,40,59],DT:[90,99,50,79],LB:[1,59],CB:[1,49],S:[1,49],K:[1,49],P:[1,49]};
const FT_HW={QB:[73,77,205,230],RB:[68,72,195,225],WR:[70,76,175,210],TE:[75,78,235,260],OL:[75,79,295,330],DE:[74,78,250,280],DT:[73,77,290,320],LB:[72,75,225,245],CB:[69,73,180,200],S:[70,74,195,215],K:[70,74,180,205],P:[72,76,195,215]};
/* game rating templates (spd acc str cat thr tak cov blk awr elu), same scale as the sim roles */
const FT_RT={QB:[6.9,.8,55,40,88,40,20,30,85,60],RB:[8.6,1,62,70,20,40,20,55,70,88],WR:[9.05,1,46,87,10,30,25,37,70,80],TE:[7.8,.85,70,78,10,45,25,72,70,60],OL:[6.2,.63,87,20,5,50,10,85,71,20],
 DE:[7.65,.9,82,20,5,80,30,30,70,50],DT:[6.6,.75,90,20,5,80,25,30,70,40],LB:[7.9,.94,74,40,5,85,63,40,77,54],CB:[9.1,1.08,45,62,5,62,86,25,75,70],S:[8.7,1.01,55,59,5,79,78,25,79,61],K:[6.5,.7,40,20,5,20,10,10,60,20],P:[6.8,.75,45,30,40,25,10,10,60,30]};
const FT_RK=['spd','acc','str','cat','thr','tak','cov','blk','awr','elu'];
const FT_CLS=['FR','SO','JR','SR'];
// Position templates define the gameplay scale. Production is based on yards,
// touchdowns, tackles, sacks, passes defended and kicking, not an official grade.
// Regress small samples toward the position baseline. Counts and efficiencies
// change distinct attributes so equal overalls need not play alike.
function scouting(school){
 const row=window.cfbProduction?.[school?.espn];if(!row)return null;
 const [[att,ypa,sk,car,ypc,tkl,sacks,pd,ints],players]=row;
 const drop=att+sk;
 return {players,pass:clamp(drop/Math.max(1,drop+car),.12,.79),
  air:clamp((ypa-7.2)/2,-1,1),ground:clamp((ypc-4.3)/1.6,-1,1),
  protection:clamp((.065-sk/Math.max(1,drop))*22,-1,1),
  rush:clamp((sacks/Math.max(1,tkl)-.032)*44,-1,1),
  coverage:clamp(((pd+ints)/Math.max(1,tkl)-.072)*22,-1,1)}
}
function rateTraits(r,pos,sc,j){
 if(!sc)return;
 const [att=0,pct,avg,td,int,car,ypc,rec,ypr,tak,sk,pd,pick]=sc.players[j]||[];
 function add(k,n){r[k]=clamp(Math.round(r[k]+n),5,99)}
 if(pos==='QB'&&att){
  const w=att/(att+90);add('thr',w*clamp((pct-62)*.55+(avg-7)*1.7,-11,11));
  add('awr',w*clamp(135*((td-int)/att-.025),-8,8))
 }
 if(car>=10&&['RB','QB'].includes(pos)){
  const burst=clamp((ypc-(pos==='QB'?2:4.5))*car/(car+45),-2,2);
  add('elu',burst*3);r.spd+=.16*burst;
  if(pos==='QB')r.spd+=clamp((car-40)/95,0,1)*.77
 }
 if(rec>=5&&['WR','TE','RB'].includes(pos)){
  add('cat',clamp((rec-25)/8,-3,6));r.spd+=clamp((ypr-12)*.055,-.38,.55)*rec/(rec+15)
 }
 if(pos==='OL')add('blk',4*sc.protection+4*sc.ground);
 if(['DE','DT','LB','CB','S'].includes(pos)&&tak){
  add('tak',clamp((tak-34)/10,-3,6));add('cov',clamp(pd*.65+pick*1.5-3,-3,9));
  add('awr',clamp((pick+sk)*.75-1,-1,6));r.acc+=Math.min(.085,sk*.009)
 }
}
function ftRoster(team,seed){
 const T=typeof team==='string'?ftTeam(team):team, rows=window.cfbRosters?.[T?.espn];
 if(!rows)return ftGeneratedRoster(team,seed);
 const sc=scouting(T),players=[],depth={};
 const needed={QB:1,RB:1,WR:3,TE:1,OL:5,DE:2,DT:2,LB:3,CB:2,S:2,K:1,P:1};
 for(const [j,row] of rows.entries()){
  const [name,pos,jersey,h,w,yr,prod,listed]=row,base=FT_RT[pos];
  if(!base)continue;
  const hw=FT_HW[pos],ht=h||hw[0],wt=w||hw[2],size=clamp((wt-(hw[2]+hw[3])/2)/30,-1,1);
  const experience=2*(yr-1),floor=55+T.prestige*3+experience;
  const ovr=clamp(Math.round(prod>0?Math.max(floor,68+T.prestige+prod*.7):floor+(pos==='OL'||pos==='P'?5:0)),45,98);
  const r={},d=ovr-78;
  FT_RK.forEach((k,i)=>{
   if(k==='spd'||k==='acc')r[k]=+(base[i]*(1+d/310-size*.025)).toFixed(2);
   else r[k]=clamp(Math.round(base[i]+d*.68+(k==='str'?size*5:k==='elu'?-size*3:0)),5,99);
  });
  rateTraits(r,pos,sc,j);const speedBand=({WR:.58,CB:.56,S:.54,RB:.53,QB:.68,TE:.46,LB:.45,DE:.38,DT:.34,OL:.31})[pos]||.25;
  const trait=k=>ftHash(k+'|'+name+'|'+T.espn)/2147483648-1;
  const pace=trait('pace'),burst=trait('burst');
  r.spd=+clamp(r.spd+speedBand*pace+d*.009+(pos==='CB'?.17:pos==='S'?.14:0),4.8,10.55).toFixed(2);
  r.acc=+clamp(r.acc+.105*burst+.035*pace+d*.002,.48,1.32).toFixed(3);
  const num=jersey??(j%100);
  players.push({id:T.id+'_p'+j,name,first:name.split(' ')[0],last:name.split(' ').slice(1).join(' '),pos,listed,num,yr,cls:FT_CLS[yr-1],ht,wt,r,stars:clamp(Math.round((ovr-48)/10),1,5),ovr,prod});
 }
 let fallback;
 const starters=[];
 for(const [pos] of FT_POS){
  const list=players.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr||b.prod-a.prod);
  while(list.length<needed[pos]){
   fallback=fallback||ftGeneratedRoster(T,1);
   const p=fallback.players.filter(p=>p.pos===pos)[list.length];p.ovr=50;p.fill=true;players.push(p);list.push(p);
  }
  depth[pos]=list.map(p=>p.id);starters.push(...list.slice(0,needed[pos]));
 }
 return {team:T.id,seed,players,depth,size:players.length,ovr:Math.round(starters.reduce((n,p)=>n+p.ovr,0)/starters.length)};
}
function ftGeneratedRoster(team,seed){const T=typeof team==='string'?ftTeam(team):team;if(!T)return null;const pr=Math.max(1,Math.min(6,T.prestige|0||3));
 const rng=ftRng(ftHash((T.id||T.city)+'|'+(seed|0)));const gauss=()=>(rng()+rng()+rng()-1.5)*1.15;
 const FN=(typeof DR_FN!=='undefined'&&DR_FN.length>20)?FT_FN.concat(DR_FN):FT_FN,LN=(typeof DR_LN!=='undefined'&&DR_LN.length>20)?FT_LN.concat(DR_LN):FT_LN;
 const usedN={},usedNm={};const players=[];let pid=0;
 for(const [pos,cnt] of FT_POS){for(let i=0;i<cnt;i++){
  const cr=rng();const cls=cr<0.3?0:cr<0.56?1:cr<0.8?2:3;
  const stars=Math.max(1,Math.min(5,Math.round(1.2+pr*0.5+gauss()*0.95)));
  let ovr=Math.round(53+stars*5.2+cls*2.8+(pr-3.5)*1.6+gauss()*3.2);if(pos==='K'||pos==='P')ovr=Math.round(ovr*0.92+6);ovr=Math.max(42,Math.min(97,ovr));
  let nm,g=0;do{nm=FN[Math.floor(rng()*FN.length)]+' '+LN[Math.floor(rng()*LN.length)];g++}while(usedNm[nm]&&g<30);usedNm[nm]=1;
  const R=FT_NUM[pos];let num,gg=0;do{const alt=R.length>2&&rng()<0.35;const a=alt?R[2]:R[0],b=alt?R[3]:R[1];num=a+Math.floor(rng()*(b-a+1));gg++}while(usedN[num]&&gg<60);usedN[num]=1;
  const hw=FT_HW[pos];const ht=hw[0]+Math.floor(rng()*(hw[1]-hw[0]+1)),wt=Math.round((hw[2]+rng()*(hw[3]-hw[2]))/5)*5;
  const base=FT_RT[pos];const r={};const d=ovr-78;FT_RK.forEach((k,j)=>{let v=base[j];if(k==='spd')v=+(v*(0.96+d/300)+(rng()-.5)*0.3).toFixed(2);else if(k==='acc')v=+(v*(0.97+d/400)).toFixed(2);else v=Math.max(15,Math.min(99,Math.round(v+d*0.65+(rng()-.5)*8)));r[k]=v});
  const sp=nm.split(' ');players.push({id:T.id+'_'+(pid++),first:sp[0],last:sp.slice(1).join(' '),name:nm,pos,num,cls:FT_CLS[cls],yr:cls+1,stars,ovr,ht,wt,r})}}
 const depth={};for(const [pos] of FT_POS){depth[pos]=players.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr).map(p=>p.id)}
 const by=id=>players.find(p=>p.id===id);const st=(pos,k)=>by(depth[pos][k]);
 const starters=[st('QB',0),st('RB',0),st('WR',0),st('WR',1),st('WR',2),st('TE',0)].concat([0,1,2,3,4].map(k=>st('OL',k))).concat([st('DE',0),st('DT',0),st('DT',1),st('DE',1),st('LB',0),st('LB',1),st('LB',2),st('CB',0),st('CB',1),st('S',0),st('S',1),st('K',0),st('P',0)]);
 const ovrT=Math.round(starters.reduce((a,p)=>a+p.ovr,0)/starters.length);
 return{team:T.id,seed:seed|0,players,depth,ovr:ovrT,size:players.length}}
/* convert to the sim's roster shape ({o:[11],d:[11],k,p} of {num,r,role,nm}) keyed like OKEYS / DKEYS */
function ftGameRoster(R){if(!R)return null;const by=id=>R.players.find(p=>p.id===id);const g=(pos,k)=>by(R.depth[pos][k]||R.depth[pos][0]);
 const m=(p,role)=>({num:p.num,r:Object.assign({},p.r),role,nm:p.name,ftId:p.id,ht:p.ht,wt:p.wt,ovr:p.ovr});
 const oMap=[['QB','QB',0],['RB','RB',0],['X','WR',0],['Z','WR',1],['S','WR',2],['TE','TE',0],['LT','OL',0],['LG','OL',2],['C','OL',4],['RG','OL',3],['RT','OL',1]];
 const dMap=[['DEL','DE',0],['DTL','DT',0],['DTR','DT',1],['DER','DE',1],['LBW','LB',1],['LBM','LB',0],['LBS','LB',2],['CBL','CB',0],['CBR','CB',1],['FS','S',0],['SS','S',1]];
 return{o:oMap.map(([role,pos,k])=>m(g(pos,k),role)),d:dMap.map(([role,pos,k])=>m(g(pos,k),role)),k:m(g('K',0),'K'),p:m(g('P',0),'P')}}
/* convert a module team to the legacy TEAMS entry shape used by the game today */
function ftGameTeam(T){const h=ftHash(T.id);const b=72+T.prestige*3;const j=k=>((h>>k)&7)-3;
 return{c:T.city,n:T.nick,a:T.abbr.slice(0,4),p:T.colors[0],s:T.colors[1],h:ftUniCol(T,(T.uni||{}).helmet||'p'),lg:['shield',(T.logo.mono||T.abbr).slice(0,2)],r:[b+j(0),b+j(3),b+j(6)],ft:T.id,ftT:T}}

/* ---------- exports ---------- */
const FT_API={idmap:FT_IDMAP,confs:FT_CONFS,teams:FT_TEAMS,rivals:FT_RIVALS,mascots:FT_MS_KEYS,shapes:FT_SHAPES,styles:FT_STYLES,stripes:FT_STRIPES,byId:ftTeam,name:ftName,conf:ftConf,confTeams:ftConfTeams,all:ftAllTeams,
 logo:ftLogo,logoURL:ftLogoURL,logoImg:ftLogoImg,paintLogo:ftPaintLogo,decal:ftDecal,uniform:ftUniform,paintUniform:ftPaintUniform,
 createTeamUI:ftCreateTeamUI,validate:ftValidate,clean:ftCleanTeam,customList:ftCustomList,customSave:ftCustomSave,customUpsert:ftCustomUpsert,customRemove:ftCustomRemove,code:ftTeamCode,fromCode:ftTeamFromCode,
 roster:ftRoster,gameRoster:ftGameRoster,gameTeam:ftGameTeam,KEY:FT_KEY};
try{if(typeof window!=='undefined')window.SRTeams=FT_API}catch(e){}
/* ===== 64 college programs from f_teams.js replace the 16 v1 teams (TEAMS[0..63] = FT_TEAMS order).
   teamKey(i) is a stable id for saves (FT id, custom id, 'lm:' team builder id, 'hs:' high school id); teamIdx(key) finds it again. ===== */
FT_TEAMS.slice(0,64).forEach(t=>TEAMS.push(ftGameTeam(t)));
// Keep the last 16 indices stable for existing saves.
const CL_BASE=TEAMS.length;
TEAMS_V1.forEach((o,k)=>{const G=JSON.parse(JSON.stringify(o));const avg=(o.r[0]+o.r[1]+o.r[2])/3;
 G.cls=1;G.v1k=k;G.ftT={id:'cl_'+o.slot.toLowerCase(),city:o.c,nick:o.n,abbr:o.a,colors:[o.p,o.s,o.h],prestige:Math.max(2,Math.min(6,Math.round((avg-72)/3))),conf:ftLeague(o.a),
  stadium:{name:o.c+' Stadium',cap:Math.round((avg-60)*2)*1000+40000},vibe:'College football',rivalry:null,rival:'',cls:1,logo:{ms:o.ms||'',mono:o.lg[1]},uni:{helmet:'h',jersey:'p',pants:'w',mask:'k',stripe:'single'}};TEAMS.push(G)});
// Home venue and helmet/pants palette keyed by scoreboard abbreviation.
const collegeKits={
 "UTSA": ["Alamodome", "pw"],
 "MEM": ["Simmons Bank Liberty Stadium", "gw"],
 "ARMY": ["Michie Stadium", "ss"],
 "UAB": ["Protective Stadium", "pw"],
 "TULN": ["Yulman Stadium", "ww"],
 "NAVY": ["Navy-Marine Corps Memorial Stadium", "ss"],
 "TEM": ["Lincoln Financial Field", "pw"],
 "RICE": ["Rice Stadium", "pw"],
 "CLT": ["Jerry Richardson Stadium", "sw"],
 "WAKE": ["Allegacy Federal Credit Union Stadium", "ss"],
 "STAN": ["Stanford Stadium", "ww"],
 "BC": ["Alumni Stadium", "ss"],
 "SYR": ["JMA Wireless Dome", "ss"],
 "IU": ["Memorial Stadium", "pw"],
 "ILL": ["Memorial Stadium", "pw"],
 "LIB": ["Williams Stadium", "ww"],
 "JXST": ["AmFirst Stadium", "pw"],
 "MTSU": ["Floyd Stadium", "gw"],
 "KENN": ["Fifth Third Stadium", "ss"],
 "DEL": ["Delaware Stadium", "ps"],
 "FIU": ["Pitbull Stadium", "sp"],
 "WKU": ["Houchens Industries\u2013L.T. Smith Stadium", "gw"],
 "MOST": ["Plaster Stadium", "pw"],
 "NMSU": ["Aggie Memorial Stadium", "pw"],
 "SHSU": ["Bowers Stadium", "pw"],
 "CONN": ["Rentschler Field", "pw"],
 "TOL": ["Glass Bowl", "pp"],
 "M-OH": ["Yager Stadium", "ww"],
 "OHIO": ["Peden Stadium", "ww"],
 "BUFF": ["UB Stadium", "ww"],
 "WMU": ["Waldo Stadium", "ps"],
 "MASS": ["McGuirk Alumni Stadium", "ww"],
 "CMU": ["Kelly/Shorts Stadium", "ps"],
 "EMU": ["Rynearson Stadium", "gg"],
 "BGSU": ["Doyt Perry Stadium", "pw"],
 "KENT": ["Dix Stadium", "ss"],
 "BALL": ["Scheumann Stadium", "ww"],
 "AKR": ["InfoCision Stadium", "ss"],
 "SAC": ["Hornet Stadium", "ss"],
 "UNLV": ["Allegiant Stadium", "ss"],
 "NEV": ["Mackay Stadium", "ps"],
 "SJSU": ["CEFCU Stadium", "ss"],
 "HAW": ["Clarence T.C. Ching Athletics Complex", "ss"],
 "NIU": ["Huskie Stadium", "sp"],
 "UTEP": ["Sun Bowl", "sp"],
 "SDSU": ["Snapdragon Stadium", "ps"],
 "UK": ["Kroger Field", "pw"],
 "MIZ": ["Faurot Field", "ss"],
 "VAN": ["FirstBank Stadium", "ss"],
 "JMU": ["Bridgeforth Stadium", "ss"],
 "MRSH": ["Joan C. Edwards Stadium", "ww"],
 "GAST": ["Center Parc Stadium", "pw"],
 "CCU": ["Brooks Stadium", "ss"],
 "ODU": ["S.B. Ballard Stadium", "pw"],
 "UL": ["Cajun Field", "pw"],
 "LT": ["Joe Aillet Stadium", "sw"],
 "ARST": ["Centennial Bank Stadium", "sp"],
 "ULM": ["Malone Stadium", "ps"],
 "AUB": ["Jordan-Hare Stadium","ww"],
 "MISS": ["Vaught-Hemingway Stadium","sg"],
 "MSST": ["Davis Wade Stadium","pw"],
 "ARK": ["Donald W. Reynolds Razorback Stadium","pw"],
 "SC": ["Williams-Brice Stadium","ww"],
 "USM": ["M. M. Roberts Stadium","ps"],
 "USA": ["Hancock Whitney Stadium","ww"],
 "TROY": ["Veterans Memorial Stadium","pw"],
 "MIA": ["Hard Rock Stadium","ww"],
 "USF": ["Raymond James Stadium","sp"],
 "UCF": ["FBC Mortgage Stadium","sw"],
 "GT": ["Bobby Dodd Stadium","ss"],
 "FAU": ["FAU Stadium","pw"],
 "GASO": ["Allen E. Paulson Stadium","pw"],
 "ECU": ["Dowdy-Ficklen Stadium","pw"],
 "APP": ["Kidd Brewer Stadium","pp"],
 "UNC": ["Kenan Memorial Stadium","pw"],
 "NCSU": ["Carter-Finley Stadium","ww"],
 "DUKE": ["Wallace Wade Stadium","ww"],
 "VT": ["Lane Stadium","pw"],
 "UVA": ["Scott Stadium","pw"],
 "LOU": ["L&N Stadium","ww"],
 "WVU": ["Milan Puskar Stadium","ps"],
 "PITT": ["Acrisure Stadium","ss"],
 "WIS": ["Camp Randall Stadium","ww"],
 "MSU": ["Spartan Stadium","pw"],
 "MINN": ["Huntington Bank Stadium","ps"],
 "PUR": ["Ross-Ade Stadium","ss"],
 "NU": ["Ryan Field","pw"],
 "MD": ["SECU Stadium","pw"],
 "RUT": ["SHI Stadium","pw"],
 "CIN": ["Nippert Stadium","pp"],
 "OKST": ["Boone Pickens Stadium","ww"],
 "KSU": ["Bill Snyder Family Stadium","ss"],
 "KU": ["David Booth Kansas Memorial Stadium","pw"],
 "ISU": ["Jack Trice Stadium","pw"],
 "IOWA": ["Kinnick Stadium","ps"],
 "TLSA": ["H. A. Chapman Stadium","ss"],
 "CU": ["Folsom Field","ss"],
 "NDSU": ["Fargodome","ss"],
 "TTU": ["Jones AT&T Stadium","sp"],
 "BAY": ["McLane Stadium","ps"],
 "TCU": ["Amon G. Carter Stadium","pp"],
 "TAMU": ["Kyle Field","pw"],
 "HOU": ["TDECU Stadium","pw"],
 "SMU": ["Gerald J. Ford Stadium","ww"],
 "UNT": ["DATCU Stadium","ww"],
 "TXST": ["UFCU Stadium","ss"],
 "BSU": ["Albertsons Stadium","pp"],
 "BYU": ["LaVell Edwards Stadium","ww"],
 "UTAH": ["Rice-Eccles Stadium","pw"],
 "WYO": ["War Memorial Stadium","ws"],
 "CSU": ["Canvas Stadium","ps"],
 "UNM": ["University Stadium","sg"],
 "AF": ["Falcon Stadium","ws"],
 "USU": ["Maverik Stadium","pw"],
 "UW": ["Husky Stadium","ss"],
 "WSU": ["Martin Stadium","ss"],
 "ORST": ["Reser Stadium","ss"],
 "CAL": ["California Memorial Stadium","ps"],
 "UCLA": ["Rose Bowl","ss"],
 "ASU": ["Mountain America Stadium","ss"],
 "ARIZ": ["Arizona Stadium","ww"],
 "FRES": ["Valley Children's Stadium","pw"],
 "OSU": ["Ohio Stadium","gg"],
 "MICH": ["Michigan Stadium","ps"],
 "BAMA": ["Bryant-Denny Stadium","pw"],
 "UGA": ["Sanford Stadium","pg"],
 "TEX": ["Darrell K Royal\u2013Texas Memorial Stadium","ww"],
 "LSU": ["Tiger Stadium","ss"],
 "ND": ["Notre Dame Stadium","ss"],
 "ORE": ["Autzen Stadium","pp"],
 "OU": ["Gaylord Family Oklahoma Memorial Stadium","pw"],
 "CLEM": ["Memorial Stadium","pp"],
 "PSU": ["Beaver Stadium","ww"],
 "FSU": ["Doak Campbell Stadium","ss"],
 "USC": ["Los Angeles Memorial Coliseum","ps"],
 "FLA": ["Ben Hill Griffin Stadium","sw"],
 "NEB": ["Memorial Stadium","ww"],
 "TENN": ["Neyland Stadium","ww"]
};
// Append expansion schools after the original save slots.
FT_TEAMS.slice(64).forEach(t=>TEAMS.push(ftGameTeam(t)));
const collegeIds=["2", "145", "344", "8", "2579", "2572", "6", "2653", "2390", "58", "2116", "59", "2226", "290", "151", "2026", "153", "152", "150", "259", "258", "97", "277", "221", "275", "127", "135", "2509", "77", "120", "164", "2132", "197", "2306", "2305", "66", "2294", "202", "38", "2449", "2641", "239", "2628", "245", "248", "2567", "249", "326", "68", "252", "254", "2751", "36", "167", "2005", "328", "264", "265", "204", "25", "26", "9", "12", "278", "194", "130", "333", "61", "251", "99", "87", "2483", "201", "228", "213", "52", "30", "57", "158", "2633", "2636", "235", "349", "5", "2655", "2426", "218", "242", "2429", "154", "24", "103", "183", "84", "356", "2335", "55", "2393", "338", "48", "2229", "98", "2623", "166", "2534", "41", "2649", "193", "195", "2084", "2711", "113", "2117", "2199", "189", "2309", "2050", "2006", "16", "2439", "2440", "23", "62", "2459", "2638", "21", "96", "142", "238", "256", "276", "2247", "324", "295", "309", "2348", "2032", "2433"];
for(const [index,t] of TEAMS.entries()){
 const [venue,kit]=collegeKits[t.a],school=t.ftT;
 school.espn=collegeIds[index];school.badge='img/cfb/'+t.a+'.png';
 school.scout=scouting(school);
 school.stadium.name=venue;
 school.uni.helmet=kit[0];school.uni.pants=kit[1];
 FT_BYID[school.id]=school;t.h=ftUniCol(school,kit[0]);t.pt=ftUniCol(school,kit[1]);
}
const FT_BASE=TEAMS.length;
/* rivalry trophy game between two TEAMS indices (FT_RIVALS pairs with a trophy, or a classic pair), or null */
const CL_RIV=[['CLB','AAG','The Line Game','the Rust Bucket'],['TUS','BTR','The Bayou Brawl','the Iron Gator Tooth'],['ATH','GNV','The Riverbank Rumble','the Clay Bowl'],['AUS','NOR','The Red Dirt Rivalry','the Golden Spur'],['UPS','TAL','The Coastal Clash','the Lantern'],['SBG','LAC','The Coast to Coast','the Mariner Bell'],['EUG','LIN','The Plains to Pines','the Timber Axe'],['HVB','KNX','The Mountain Line','the Stone Boot']];
function ftTrophy(i,j){const A=TEAMS[i],B=TEAMS[j];if(!A||!B||!A.ftT||!B.ftT)return null;if(A.cls&&B.cls){const r=CL_RIV.find(r=>r[0]===A.slot&&r[1]===B.slot||r[1]===A.slot&&r[0]===B.slot);return r?{name:r[2],trophy:r[3]}:null}
 const L=A.ftT.trophies||[];const t=L.find(x=>x.vs===B.ft);if(t)return{name:t.name,trophy:t.trophy};const rv=A.ftT.rivalry;return rv&&rv.vs===B.ft&&rv.trophy?{name:rv.name,trophy:rv.trophy}:null}
/* team data v2 (real-college-town programs). Saves stamped with no ftv were made with the v1 list: their FT ids / indices go through FT_IDMAP once. */
const FT_TV=2;
const FT_V1IDS=["aus","ftw","hou","dal","sat","elp","okc","tul","ath","atl","sav","mac","col","cha","ral","aug","tpa","mia","gnv","tal","mob","bir","nol","jxn","knx","nas","mem","lex","lou","cht","roa","chs","cle","det","chi","mil","dul","ind","tol","grr","oma","wic","kc","dsm","fsd","top","stl","far","den","slc","boi","bzm","chy","abq","tuc","rno","sea","por","sac","sdg","sfo","lax","eug","spk"];
const FT_CFMAP={lsx:'lst',pbc:'mag',sgc:'sat',srg:'brl',ilc:'lks',pru:'bpr',smr:'smt',pcc:'pac'};
const ftMig1=id=>{const m=typeof FT_IDMAP!=='undefined'&&FT_IDMAP[id];return m&&FT_BYID[m]?m:FT_BYID[id]?id:null};
/* an old v1 index (0..63) -> today's index of the mapped program */
const ftMigIdx=i=>{i=i|0;if(i<0||i>=FT_V1IDS.length)return i;const m=ftMig1(FT_V1IDS[i]);const j=m?TEAMS.findIndex(T=>T.ft===m&&!T.ftc):-1;return j>=0?j:i};
/* a list of keys, mapped without duplicates (two old programs can map to one town: the second gets the nearest free program of that conference) */
function ftMigKeys(ky){const used={};ky.forEach(k=>{if(k&&!FT_V1IDS.includes(k))used[k]=1});return ky.map(k=>{if(!k||!FT_V1IDS.includes(k))return k;let m=ftMig1(k);if(!m||used[m]){const cf=m?FT_BYID[m].conf:null;const alt=FT_TEAMS.find(t=>!used[t.id]&&(!cf||t.conf===cf))||FT_TEAMS.find(t=>!used[t.id]);m=alt?alt.id:m}used[m]=1;return m})}
/* custom teams made with v1 point at v1 conference ids */
(()=>{try{if(localStorage.getItem('sr_ftv')==String(FT_TV))return;const L=JSON.parse(localStorage.getItem('sr_customTeams')||'null');if(Array.isArray(L)){let ch=0;L.forEach(t=>{if(t&&FT_CFMAP[t.conf]){t.conf=FT_CFMAP[t.conf];ch=1}});if(ch)localStorage.setItem('sr_customTeams',JSON.stringify(L))}localStorage.setItem('sr_ftv',String(FT_TV))}catch(e){}})();
function teamKey(i){const T=TEAMS[i];if(!T)return '';if(T.hs)return 'hs:'+T.id;if(T.cl)return 'lm:'+T.id;if(T.cls)return 'cl:'+T.v1k;return T.ft||''}
function teamIdx(k){if(!k)return -1;if(k.slice(0,3)==='hs:'&&typeof crHsIdx==='function')return crHsIdx(k.slice(3));return TEAMS.findIndex((T,i)=>teamKey(i)===k)}
/* old v1 index (0..15) -> the closest FT program: same city if there is one, else a high-prestige program by v1 strength order */
const TEAMS_V1MAP=(()=>{const used={},out=[];const pr=FT_TEAMS.map((t,i)=>i).sort((a,b)=>FT_TEAMS[b].prestige-FT_TEAMS[a].prestige||a-b);
 TEAMS_V1.forEach((o,k)=>{const i=FT_TEAMS.findIndex(t=>t.city===o.c&&!used[t.id]);if(i>=0){used[FT_TEAMS[i].id]=1;out[k]=i}});
 TEAMS_V1.forEach((o,k)=>{if(out[k]!=null)return;const i=pr.find(j=>!used[FT_TEAMS[j].id]);used[FT_TEAMS[i].id]=1;out[k]=i});return out})();
/* v10 saves now map straight back to the restored classic team; anything after the old 16 (team builder) follows FT_BASE */
const teamV1=i=>(i|0)<TEAMS_V1.length?CL_BASE+(i|0):(i|0)-TEAMS_V1.length+FT_BASE;
/* ================= SIMULATION (host-authoritative; render reads S) ================= */
const HW=26.667,G_=10.7,HASH=3.1;
const ROLE_NUM={QB:[1,19],RB:[20,39],X:[1,19],Z:[80,89],S:[10,19],TE:[80,89],LT:[70,79],LG:[60,69],C:[50,59],RG:[60,69],RT:[70,79],
 DEL:[90,99],DTL:[90,99],DTR:[50,59],DER:[90,99],LBW:[40,49],LBM:[40,59],LBS:[40,49],CBL:[20,29],CBR:[20,39],FS:[20,29],SS:[30,39],K:[30,49],P:[10,19]};
const ROLE_R={/* spd acc str cat thr tak cov blk awr elu */
 QB:[6.9,.8,55,40,88,40,20,30,85,60],RB:[8.6,1,62,70,20,40,20,55,70,88],X:[9.1,1,45,88,10,30,25,35,70,80],Z:[9,1,48,86,10,30,25,40,70,78],S:[8.8,1.05,42,84,10,30,25,35,70,84],
 TE:[7.8,.85,70,78,10,45,25,72,70,60],LT:[6.3,.65,86,20,5,50,10,86,70,20],LG:[6.1,.62,88,20,5,50,10,84,70,20],C:[6.1,.62,85,20,5,50,10,85,75,20],RG:[6.1,.62,88,20,5,50,10,84,70,20],RT:[6.3,.65,86,20,5,50,10,85,70,20],
 DEL:[7.6,.9,82,20,5,80,30,30,70,50],DTL:[6.6,.75,90,20,5,80,25,30,70,40],DTR:[6.6,.75,90,20,5,80,25,30,70,40],DER:[7.7,.9,82,20,5,80,30,30,70,50],
 LBW:[8,.95,72,40,5,84,64,40,75,55],LBM:[7.7,.92,76,40,5,88,60,40,82,50],LBS:[7.9,.94,74,40,5,84,64,40,75,55],CBL:[9.1,1.08,45,62,5,62,86,25,75,70],CBR:[9.1,1.08,45,62,5,62,86,25,75,70],
 FS:[8.8,1.02,52,60,5,76,80,25,80,62],SS:[8.6,1,58,58,5,82,76,25,78,60],K:[6.5,.7,40,20,5,20,10,10,60,20],P:[6.8,.75,45,30,40,25,10,10,60,30]};
const RK=['spd','acc','str','cat','thr','tak','cov','blk','awr','elu'];
function mkPlayerR(role,tr,rng,used){const b=ROLE_R[role];const r={};const off=/^(QB|RB|X|Z|S|TE|LT|LG|C|RG|RT|K|P)$/.test(role);const tv=off?tr[0]:tr[2],ta=tr[1];
 RK.forEach((k,i)=>{let v=b[i];if(k==='spd')v=v*(0.95+(ta-80)/220)+(rng()-.5)*0.4;else if(k==='acc')v=v*(0.96+(ta-80)/300);else v=clamp(v+(tv-85)*0.6+(rng()-.5)*8,15,99);r[k]=k==='spd'||k==='acc'?+v.toFixed(2):Math.round(v)});
 const nr=ROLE_NUM[role]||[1,99];let n,g=0;do{n=nr[0]+Math.floor(rng()*(nr[1]-nr[0]+1));g++}while(used[n]&&g<40);used[n]=1;return{num:n,r,role}}
function mkRoster(ti,seed){const T=TEAMS[ti];/* FT programs: their own named roster (same players every game) */if(T&&T.ftT&&typeof ftRoster==='function'){try{const R=ftGameRoster(ftRoster(T.ftT,T.rsd||1));if(R)return R}catch(e){console.warn(e)}}if(T?.prep)seed=ftHash(T.id)%100000;const rng=mkRng(seed*31+(T&&T.cls?T.v1k:T?.prep?0:ti)*977+5);/* classic teams: the exact v10 generator */const used={};
 const team={o:OKEYS.map(k=>mkPlayerR(k,T.r,rng,used)),d:DKEYS.map(k=>mkPlayerR(k,T.r,rng,used)),k:mkPlayerR('K',T.r,rng,used),p:mkPlayerR('P',T.r,rng,used)};return T.prep?prepRoster(T,team):team}

function newSim(cfg){const seed=cfg.seed||((Math.random()*1e9)|0)+1;const S={seed,rng:mkRng(seed),cfg,t:0,ev:[],cm:[],P:[],B:null,force:{},
  ro:cfg.ro?JSON.parse(JSON.stringify(cfg.ro)):[mkRoster(cfg.t[0],seed),mkRoster(cfg.t[1],seed+1)]};
 for(let tm=0;tm<2;tm++)for(let k=0;k<11;k++)S.P.push({i:tm*11+k,tm,k,role:'',x:0,z:0,vx:0,vz:0,f:0,dvx:0,dvz:0,st:0,dn:0,eng:-1,engN:0,sh:0,cool:{},tkc:0,mv:null,mvc:0,stam:1,job:null,num:0,r:ROLE_R.QB,an:0,hold:0,spr:0,lean:0,air:0,cele:0});
 try{gearRoster(S)}catch(e){}
 S.B={st:'held',c:-1,x:0,y:1,z:0,vx:0,vy:0,vz:0,t:0,T:0};
 const g=S.g={q:1,clk:cfg.qlen,sc:[0,0],A:[1,-1],poss:0,yl:35,down:1,togo:10,hash:0,ph:'ko',phT:0,pick:[null,null],play:null,ot:0,otP:0,otStart:-1,otScore:null,run:false,
  first:0,try:0,msg:'',flag:null,km:null,stats:[st0(),st0()],tr:0,half2:0,koTeam:0,over:0,res:null,pc:25,lastPlay:'',big:0};
 /* coin toss: the human (team 0) receives */
 applyRecovery(S,cfg.rehab);
 g.koTeam=1;setupKick(S,'ko',1,35);if(cfg.clutch&&intense(S)){
  const stand=cfg.clutch==='stand',o=stand?1:0;
  Object.assign(g,{q:4,clk:stand?25:55,sc:stand?[28,24]:[24,28],poss:o,yl:stand?92:35,togo:stand?8:10,km:null,introduced:true,talked:true,half2:1});
  g.stats.forEach((st,i)=>st.pts=[7,10,7,g.sc[i]-24,0]);
  g.play={k:'pass',o,d:1-o,los:g.yl,oP:{k:'pass'},dP:{},t:0,snap:0};
  startCall(S)
 }
 return S}
function st0(){return{py:0,ry:0,cmp:0,att:0,to:0,sk:0,fd:0,pen:0,pts:[0,0,0,0,0]}}
const ofs=(S,t)=>S.g.A[t];
const zOf=(S,t,yl)=>S.g.A[t]*(yl-50);
const ylOf=(S,t,z)=>S.g.A[t]*z+50;
/* ---------- field boundaries: routes stay 1 yd inside the end line, nobody runs into the stands ---------- */
const EZ_LIM=59,WALL_X=HW+0.9,WALL_Z=60.9;
function ezClip(S,p,o){const A=S.g.A[o],P=p.pts;if(!P||!P.length)return;let prev=[p.x,p.z];
 for(let i=0;i<P.length;i++){const q=P[i];if(A*q[1]>EZ_LIM){/* cut the leg at the back of the end zone and break inside along it */const t=clamp((EZ_LIM-A*prev[1])/((A*q[1]-A*prev[1])||1),0,1);const x=clamp(lerp(prev[0],q[0],t),-HW+1,HW-1),z=A*EZ_LIM;const x2=clamp(x+(x>0?-1:1)*Math.min(8,Math.abs(x)+3),-HW+1,HW-1);
   P.length=i;if(A*prev[1]<EZ_LIM-0.8)P.push([x,z]);if(Math.abs(x2-x)>1)P.push([x2,z]);if(!P.length)P.push([x,z]);p.job.e='set';return}prev=q}}
function ezWall(p){if(p.x>WALL_X){p.x=WALL_X;if(p.vx>0)p.vx=0}else if(p.x<-WALL_X){p.x=-WALL_X;if(p.vx<0)p.vx=0}if(p.z>WALL_Z){p.z=WALL_Z;if(p.vz>0)p.vz=0}else if(p.z<-WALL_Z){p.z=-WALL_Z;if(p.vz<0)p.vz=0}}
function toW(S,t,yl,hash,L,D){const A=S.g.A[t];return{x:hash-A*L,z:A*(yl-50)+A*D}}
function fromW(S,t,yl,hash,x,z){const A=S.g.A[t];return{L:A*(hash-x),D:A*z-(yl-50)}}
const say=(S,s,big)=>{S.cm.push({t:S.t,s,big:big?1:0});if(S.cm.length>30)S.cm.shift();S.ev.push({k:'cm',s,big:big?1:0})};
const evt=(S,k,o)=>{if(k==='tackle'&&o&&S.g&&S.g.play)S.g.play.tkBy=o.p;S.ev.push(Object.assign({k},o||{}))};
const opp=t=>1-t;
const team=(S,t)=>TEAMS[S.cfg.t[t]];
/* ---------- lineups ---------- */
function setP(p,ros,role,x,z,f){p.ftId=ros.ftId;p.ht=ros.ht;p.wt=ros.wt;p.role=role;p.num=ros.num;p.r=ros.r;p.x=x;p.z=z;p.vx=p.vz=p.dvx=p.dvz=0;p.f=f;p.st=0;p.dn=0;p.eng=-1;p.engN=0;p.sh=0;p.cool={};p.tkc=0;p.mv=null;p.mvc=0;p.job=null;p.hold=0;p.air=0;p.cele=0;p.lean=0;p.ri=0;p.pts=null;p.read=0;p.bt=-1}
function lineUp(S){const g=S.g,pl=g.play,o=pl.o,d=pl.d,A=g.A[o];const ro=S.ro[o],rd=S.ro[d];
 const fo=pl.oP.f,F=FORMS[fo]||FORMS.SG;const yl=pl.los,hs=g.hash;
 const fo_=A>0?0:PI;/* facing angle: f = atan2(dx,dz) */
 const face=t=>g.A[t]>0?0:PI;
 const OP={};/* offense positions in L,D */
 const kind=pl.oP.k;
 if(kind==='fg'){Object.assign(OP,OL_POS,{QB:[0,-7],RB:[-1.6,-9.6],TE:[4.1,-0.9],S:[-4.1,-0.9],X:[-5.4,-1.3],Z:[5.4,-1.3]})}
 else if(kind==='punt'){Object.assign(OP,OL_POS,{QB:[0.8,-5.5],RB:[0,-14.5],TE:[4.1,-0.9],S:[-4.1,-0.9],X:[-20,-0.8],Z:[20,-0.8]})}
 else{OKEYS.forEach(k=>OP[k]=OL_POS[k]||F[k])}
 for(let k=0;k<11;k++){const key=OKEYS[k];let ros=ro.o[k],role=key;if(kind==='fg'&&key==='RB'){ros=ro.k;role='K'}if(kind==='punt'&&key==='RB'){ros=ro.p;role='P'}
  const w=toW(S,o,yl,hs,OP[key][0],OP[key][1]);setP(S.P[o*11+k],ros,role,clamp(w.x,-HW+0.6,HW-0.6),w.z,face(o))}
 const pos=key=>{const e=OP[key];return e};
 const DP={};const dP=pl.dP;
 if(kind==='fg'){DKEYS.forEach((k,i)=>DP[k]=i<9?[-6+i*1.5,1]:[i===9?-3:3,9])}
 else if(kind==='punt'){const ret=Math.min(44,100-yl-3);DKEYS.forEach((k,i)=>DP[k]=i<7?[-5+i*1.66,1]:[0,0]);DP.CBL=[-19,1.6];DP.CBR=[19,1.6];DP.SS=[0,12];DP.FS=[0,ret]}
 else DKEYS.forEach(k=>{const b=(dP.al&&dP.al[k])||D_BASE[k];let L=b[0];if(typeof L==='string'){const e=OP[L];L=e?e[0]*(Math.abs(e[0])>6?0.96:1):0;if(Math.abs(L)<2)L+=(k==='CBL'?-1:1)*1.5}DP[k]=[L,b[1]]});
 if(kind!=='fg'&&kind!=='punt'&&pl.los>88){/* condensed near the goal line */DKEYS.forEach(k=>{DP[k][1]=Math.min(DP[k][1],Math.max(1,100-pl.los+(k==='FS'||k==='SS'?1:0)))})}
 for(let k=0;k<11;k++){const key=DKEYS[k];const w=toW(S,o,yl,hs,DP[key][0],DP[key][1]);setP(S.P[d*11+k],rd.d[k],key,clamp(w.x,-HW+0.6,HW-0.6),w.z,face(d))}
 const qb=S.P[o*11+(kind==='punt'?1:kind==='fg'?0:0)];
 /* ball at the center */const c=S.P[o*11+8];const B=S.B;B.st='held';B.c=c.i;B.x=hs;B.z=zOf(S,o,yl);B.y=0.25;B.t=0;B.tgt=-1;B.kind='';}
function kickLine(S){/* kickoff / free kick: g.play.o kicks from yl */const g=S.g,pl=g.play,o=pl.o,d=pl.d,yl=pl.los;const ro=S.ro[o],rd=S.ro[d];
 const face=t=>g.A[t]>0?0:PI;
 for(let k=0;k<11;k++){let ros=ro.d[k],role='KC';let L=-22+k*4.4,D=-1.2;if(k===5){ros=ro.k;role='K';L=0;D=-6.5}else if(k>5)L=-22+(k)*4.4;else L=-22+k*4.4;
  if(k!==5&&Math.abs(L)<1.5)L+=3;const w=toW(S,o,yl,0,L,D);setP(S.P[o*11+k],ros,role,w.x,w.z,face(o))}
 const RL=[[-14,12],[-5,12],[5,12],[14,12],[-9,27],[0,27],[9,27],[-15,40],[15,40],[0,100-yl-3+0],[6,100-yl-9]];
 for(let k=0;k<11;k++){const w=toW(S,o,yl,0,RL[k][0],Math.min(RL[k][1],100-yl+8));setP(S.P[d*11+k],rd.o[k<9?k+2:k===9?1:2],k===9?'KR':'KB',clamp(w.x,-25,25),w.z,face(d))}
 const B=S.B,kk=S.P[o*11+5];B.st='tee';B.c=-1;B.x=0;B.z=zOf(S,o,yl);B.y=0.3;B.t=0;B.tgt=-1}
function setupKick(S,kind,kt,yl){if(S.cfg.rtg&&typeof rtgIntercept==='function'&&rtgIntercept(S,'ko'))return;const g=S.g;injTick(S);g.poss=kt;g.play={k:kind,o:kt,d:opp(kt),los:yl,oP:{k:kind,f:'KO',n:kind==='ko'?'Kickoff':'Free Kick'},dP:{},t:0,snap:0};g.yl=yl;g.hash=0;g.ph='pre';g.phT=0;g.flag=null;
 g.km=mkKm(S,kt);kickLine(S);evt(S,'line')}
function mkKm(S,kt){return{ph:'aim',aim:0,pw:0,ac:0,t:0,hum:isHum(S,kt),cpuT:1.3+S.rng()*0.8}}
function isHum(S,t){return S.cfg.hum.some(c=>c.tm===t&&!c.bot)}
/* ---------- play calling ---------- */
function startCall(S){if(S.cfg.rtg&&typeof rtgIntercept==='function'&&rtgIntercept(S,'call'))return;const g=S.g;g.cn=(g.cn||0)+1;g.ph='call';g.phT=0;g.pick=[null,null];g.pc=25;
 for(let t=0;t<2;t++)if(!isHum(S,t))g.pick[t]=cpuPick(S,t);evt(S,'call')}
function legalO(S,id){const g=S.g;if(id==='punt'||id==='fg')return !g.try&&!(g.ot&&id==='punt');if(id==='kneel')return !g.try;return true}
// Use a single seeded draw per decision. Clock, fourth down and special
// situations remain under the original situational coach.
function collegeCall(S,t,r){
 const g=S.g,team=i=>TEAMS[S.cfg.t[i]]?.ftT?.scout,a=team(t),b=team(opp(t));
 if(!a||!b||g.try||g.down===4||g.ot||g.yl>95||g.togo<=2||((g.q===2||g.q===4)&&g.clk<120))return;
 const pick=L=>L[Math.min(L.length-1,Math.floor(r*L.length))];
 if(t!==g.poss){
  const pass=clamp(b.pass+(g.down===3&&g.togo>=6?.32:0)+(g.togo>11?.15:0),.12,.92);
  const pressure=clamp(.2-.07*a.rush-.05*b.protection+.04*a.coverage,.08,.38);
  if(r<pressure)return r<pressure*.68?'fire':'c0';
  r=(r-pressure)/(1-pressure);
  if(r<pass){r/=pass;return pick(b.air>.28?['c4','c2','c4','c3','c1']:['c2','c1','c3','c2','c4'])}
  return r<pass+(1-pass)*.64?'c3':'c1'
 }
 const pass=clamp(a.pass+.055*(a.air-a.ground)-.045*b.coverage+(g.down===3?(g.togo>=6?.31:-.08):0)+(g.togo>11?.15:0),.12,.94);
 if(r>=pass){r=(r-pass)/(1-pass);return pick(a.ground>.15?['zone','power','dive','zone','toss']:['toss','zone','power','dive'])}
 r/=pass;
 if(b.rush-a.protection>.5)return pick(['screen','slants','mesh','curlflat','smash']);
 if(a.air>.2||g.togo>11)return pick(['verts','postcorner','mesh','smash','verts','paboot','slants']);
 return pick(['slants','mesh','screen','curlflat','smash','postcorner','paboot'])
}
function cpuPick(S,t){const g=S.g,r=S.rng();if(S.cfg.diff>=3&&typeof lgPick==='function'){const lv=lgPick(S,t,r);if(lv)return lv}else if(S.cfg.diff===0&&typeof rkPick==='function'){const lv=rkPick(S,t,r);if(lv)return lv}const call=collegeCall(S,t,r);if(call)return call;if(t!==g.poss){/* defense */const tg=g.togo;let L;if(g.try===2||100-g.yl<4)L=['gl','c0','c1','gl'];else if(tg>=12)L=['c4','c2','prev','c3','fire'];else if(tg<=2)L=['gl','c1','c0','fire','c3'];else L=['c2','c3','c1','fire','c4','c0','c3','c2'];return L[Math.floor(r*L.length)]}
 const yl=g.yl,tg=g.togo,lead=g.sc[t]-g.sc[opp(t)];
 if(g.try===2){return ['slants','sneak','mesh','dive','smash'][Math.floor(r*5)]}
 if(!g.ot&&g.q>=4&&g.clk<40&&lead>0)return 'kneel';
 if(g.down===4&&!g.ot){const fgD=100-yl+17;const late=g.q>=4&&g.clk<120&&lead<0;if(tg<=1&&yl>=40&&yl<=70&&S.rng()<.6)return 'sneak';if(fgD<=52&&!(late&&lead<-3))return 'fg';if(late)return['verts','postcorner','mesh'][Math.floor(r*3)];return yl<62?'punt':(fgD<=56?'fg':'punt')}
 if(g.ot&&g.down===4){const fgD=100-yl+17;if(fgD<=45&&!(g.otNeed===1))return 'fg'}
 if(tg<=1)return r<.5?'sneak':'dive';
 if(tg<=3)return['dive','power','zone','slants','toss'][Math.floor(r*5)];
 if(tg>=10&&g.down>=3)return['verts','postcorner','mesh','smash','curlflat','screen'][Math.floor(r*6)];
 const L=['dive','toss','power','zone','slants','curlflat','mesh','verts','postcorner','smash','screen','paboot'];return L[Math.floor(r*L.length)]}
function pickPlay(S,t,id){const g=S.g;if(g.ph!=='call')return;if(t===g.poss){if(!PLAYS_O.find(p=>p.id===id)||!legalO(S,id))return}else if(!PLAYS_D.find(p=>p.id===id))return;g.pick[t]=id}
function beginPlay(S){const g=S.g,o=g.poss,d=opp(o);injTick(S);const oP=PLAYS_O.find(p=>p.id===g.pick[o]),dP=PLAYS_D.find(p=>p.id===g.pick[d]);
 g.play={k:oP.k,o,d,los:g.yl,oP,dP,t:0,snap:0,hand:0,thrown:0,res:null,pen:null};g.flag=null;g.ph='pre';g.phT=0;g.pc=25;g.lastPlay=oP.n;if((S.cfg.diff>=3||S.cfg.diff===0)&&typeof lgSnap==='function')lgSnap(S);
 if(!S.cfg.net&&!S.cfg.multi&&isHum(S,o)&&!isHum(S,d)&&!g.try&&['run','pass'].includes(oP.k)){
  const recent=g.quickCuts||(g.quickCuts=[]);
  const reads=recent.filter(Boolean).length;
  // Inside leverage based on earlier snaps. Outside breaks can punish the adjustment.
  if(reads>=2&&S.cfg.diff>0)g.play.shade=Math.min(1,(reads-1)*.35)*[0,.42,.74,.92,1][S.cfg.diff];
  recent.push(Object.values(oP.r||{}).includes('slant'));if(recent.length>5)recent.shift()
 }
 if(oP.k==='fg'||oP.k==='punt')g.km=mkKm(S,o);else g.km=null;
 lineUp(S);evt(S,'line')}
/* ---------- the snap ---------- */
function snap(S){const g=S.g,pl=g.play;if(g.ph!=='pre'||pl.snap)return;
 if(pl.k==='ko'){return}
 /* runoff between plays */if(g.run&&!g.ot){g.clk=Math.max(0,g.clk-(g.q===2||g.q===4?(g.clk<120?6:14):16))}
 /* pre-snap penalties */
 const fs=S.force.pen==='fs'||(!isHum(S,pl.o)&&S.rng()<[0.01,0.012,0.012,0.006,0][S.cfg.diff]&&pl.k!=='kneel');
 const hd=humD(S);let offs=S.force.pen==='off';
 if(hd){const w=fromW(S,pl.o,pl.los,g.hash,hd.x,hd.z);if(w.D<0.25)offs=true}
 if(!offs&&!isHum(S,pl.d)&&S.rng()<0.008)offs=true;
 if(fs||offs){S.force.pen=null;const c=fs?'fs':'off';const who=fs?S.P[pl.o*11+[6,7,9,10][Math.floor(S.rng()*4)]]:(hd&&offs&&!S.force.pen?hd:S.P[pl.d*11+Math.floor(S.rng()*4)]);
  if(fs){who.lean=1}else{const w=toW(S,pl.o,pl.los,g.hash,0,-0.6);who.x=lerp(who.x,w.x,.4);who.z=w.z}
  flag(S,c,who);pl.snap=1;endPlay(S,'pen');return}
 pl.snap=1;pl.t=0;g.ph='live';g.phT=0;evt(S,'snap');
 const o=pl.o,d=pl.d,A=g.A[o],oP=pl.oP,dP=pl.dP;const OP=i=>S.P[o*11+i],DPp=i=>S.P[d*11+i];
 const byKey={};for(let k=0;k<11;k++)byKey[OKEYS[k]]=OP(k);
 const qb=byKey.QB,c=byKey.C;S.B.st='snap';S.B.kind='snap';
 if(oP.k==='fg'){snapTo(S,qb,0.38);c.job={t:'pblk'};}
 else if(oP.k==='punt'){snapTo(S,byKey.RB,0.72)}
 else if(oP.f==='SG'||FORMS[oP.f]&&FORMS[oP.f].gun){snapTo(S,qb,0.32)}else{S.B.st='held';S.B.c=qb.i}
 /* jobs */
 for(let k=0;k<11;k++){const p=OP(k),key=OKEYS[k];p.job={t:'pblk'};p.read=0;
  if(oP.k==='run'){p.job={t:'rblk'};if(key==='X'||key==='Z'||key==='S'&&oP.blk.S!=='lead')p.job={t:'stalk'};if(oP.blk[key]==='lead')p.job={t:'lead'};if(key===oP.run.c)p.job={t:'carry'};if(key==='QB'&&oP.run.c!=='QB')p.job={t:'hand'};if(key==='RB'&&oP.run.c==='QB')p.job={t:'lead'}}
  else if(oP.k==='pass'){const rt=oP.r[key];if(key==='QB')p.job={t:'qb'};else if(rt==='fake')p.job={t:'fake'};else if(rt&&rt!=='blk')p.job={t:'route',rt};}
  else if(oP.k==='kneel'){p.job={t:key==='QB'?'kneel':'pblk'}}
  else if(oP.k==='fg'){p.job={t:key==='QB'?'holder':key==='RB'?'kicker':'pblk'}}
  else if(oP.k==='punt'){p.job={t:key==='RB'?'punter':(key==='X'||key==='Z')?'gunner':'pblk'}}
  if(p.job.t==='route'){const R=RT[p.job.rt];const side=(fromW(S,o,pl.los,g.hash,p.x,p.z).L>=0.5||key==='RB'&&oP.f!=='SG'||key==='RB'&&fromW(S,o,pl.los,g.hash,p.x,p.z).L>=0)?1:-1;
   const L0=fromW(S,o,pl.los,g.hash,p.x,p.z);p.pts=R.p.map(q=>{const L=L0.L+q[0]*side,D=L0.D+q[1];const w=toW(S,o,pl.los,g.hash,L,D);return[clamp(w.x,-HW+0.8,HW-0.8),w.z]});p.ri=0;p.job.e=R.e;p.job.side=side;ezClip(S,p,o)}
  if(p.job.t==='carry'){const L0=fromW(S,o,pl.los,g.hash,p.x,p.z);p.pts=oP.run.p.map(q=>{const w=toW(S,o,pl.los,g.hash,q[0]+(oP.run.c==='QB'?0:0),q[1]);return[w.x,w.z]});p.ri=0}
  if(p.job.t==='fake'){const w=toW(S,o,pl.los,g.hash,1.2,-2.5);p.pts=[[w.x,w.z]];p.ri=0}
 }
 if(oP.k==='run'&&oP.run.c==='QB'){byKey.QB.job={t:'carry'};const w=oP.run.p.map(q=>toW(S,o,pl.los,g.hash,q[0],q[1]));byKey.QB.pts=w.map(q=>[q.x,q.z]);byKey.QB.ri=0}
 for(let k=0;k<11;k++){const p=DPp(k),key=DKEYS[k];let a=(dP.a&&dP.a[key])||['rush',D_BASE[key][0]];if(oP.k==='fg')a=['rush',0];if(oP.k==='punt'){a=key==='FS'?['ret']:key==='CBL'?['m','X']:key==='CBR'?['m','Z']:key==='SS'?['z',0,14]:['rush',0]}
  if(a[0]==='rush')p.job={t:'rush',L:a[1]};else if(a[0]==='m')p.job={t:'man',tg:byKey[a[1]]?byKey[a[1]].i:-1};else if(a[0]==='z'){const w=toW(S,o,pl.los,g.hash,a[1],a[2]);p.job={t:'zone',x:clamp(w.x,-HW+1,HW-1),z:clamp(w.z,-EZ_LIM,EZ_LIM),D:a[2]}}else p.job={t:a[0]};
  p.read=0.4+(/^(CB|FS|SS)/.test(key)?0.35:0)+(1-p.r.awr/100)*1.0*dF(S,d,[1.3,1,0.8,0.72,0.6])}
 if(oP.k==='pass'){/* blitz pickup: backs and tight ends stay in when the defense sends more than we block */let nR=0,nB=0;for(let k=0;k<11;k++){if(DPp(k).job.t==='rush')nR++;if(OP(k).job.t==='pblk')nB++}
  for(const key of ['RB','TE']){if(nR<=nB)break;const p=byKey[key];if(p&&p.job.t==='route'&&S.rng()<0.8){p.job={t:'pblk'};p.pts=null;nB++}}}
 pl.rcv=[];if(oP.k==='pass'){const R=[];for(let k=0;k<11;k++){const p=OP(k);if(p.job.t==='route')R.push(p)}R.sort((a,b)=>fromW(S,o,pl.los,g.hash,a.x,a.z).L-fromW(S,o,pl.los,g.hash,b.x,b.z).L);pl.rcv=R.slice(0,5).map(p=>p.i)}
 /* pass protection assignment */assignBlocks(S,1);
 if(oP.k==='punt'){pl.kT=null}
}
function snapTo(S,p,T){const B=S.B;B.st='air';B.kind='snap';B.c=-1;B.ox=B.x;B.oy=0.3;B.oz=B.z;B.tx=p.x;B.tz=p.z;B.ty=1.2;B.T=T;B.t=0;B.h=0.3;B.tgt=p.i}
function humD(S){const g=S.g;for(const c of S.cfg.hum){if(c.bot)continue;if(c.tm===g.play.d&&c.pid>=0)return S.P[c.pid]}return null}
/* ---------- blocking ---------- */
function assignBlocks(S,first){const g=S.g,pl=g.play,o=pl.o,d=pl.d;const bl=[],th=[];
 for(let k=0;k<11;k++){const p=S.P[o*11+k];if(p.job&&(p.job.t==='pblk'||p.job.t==='rblk'||p.job.t==='lead'||p.job.t==='stalk'))bl.push(p)}
 for(let k=0;k<11;k++){const q=S.P[d*11+k];if(q.st)continue;th.push(q)}
 const L=p=>fromW(S,o,pl.los,g.hash,p.x,p.z);
 const taken={};for(const b of bl){if(b.eng>=0){taken[b.eng]=(taken[b.eng]||0)+1}}
 const free=[];for(const b of bl){if(b.eng>=0)continue;if(!first&&b.bt>=0&&S.P[b.bt]&&!S.P[b.bt].st&&!(b.cool[b.bt]>0)&&(taken[b.bt]||0)<=1){continue}free.push(b);b.bt=-1}
 /* score every blocker/defender pair, then assign globally: every threat gets one blocker before anyone doubles */
 const pairs=[];for(const b of free){const bL=L(b);for(const q of th){if(b.cool[q.i]>0)continue;const qL=L(q);let s;
   if(b.job.t==='stalk'){s=hyp(q.x-b.x,q.z-b.z);if(q.job&&q.job.t==='rush')s+=30}
   else if(b.job.t==='lead'){s=hyp(q.x-b.x,q.z-b.z)+(q.job&&q.job.t==='rush'?3:0)}
   else{const rush=(q.job&&q.job.t==='rush')||pl.k==='run'||pl.k==='fg'||pl.k==='punt';if(!rush&&qL.D>2.5)continue;if(pl.k==='run'&&qL.D>6)continue;s=Math.abs(qL.L-bL.L)*1.4+Math.max(0,qL.D)*0.8}
   pairs.push([s,b,q.i])}}
 pairs.sort((a,b)=>a[0]-b[0]);
 for(const pass of [0,1])for(const [s,b,qi] of pairs){if(b.bt>=0)continue;if(pass===0&&(taken[qi]||0)>=1)continue;if(pass===0&&s>12)continue;b.bt=qi;taken[qi]=(taken[qi]||0)+1}}
/* ---------- helpers ---------- */
function carrier(S){const B=S.B;return B.st==='held'&&B.c>=0?S.P[B.c]:null}
function steer(p,tx,tz,sf,arr){/* targets past the end line or sideline: settle at the boundary instead of sliding along the wall */{let cl=0;if(tz>59.3){tz=59.3;cl=1}else if(tz<-59.3){tz=-59.3;cl=1}if(tx>HW-0.4){tx=HW-0.4;cl=1}else if(tx<-HW+0.4){tx=-HW+0.4;cl=1}if(cl&&!arr)arr=2.5}const dx=tx-p.x,dz=tz-p.z,d=hyp(dx,dz);if(d<0.05){p.dvx=p.dvz=0;return d}const v=maxSp(p)*(sf==null?1:sf)*(arr&&d<arr?d/arr:1);p.dvx=dx/d*v;p.dvz=dz/d*v;return d}
function maxSp(p){return p.r.spd*(0.72+0.28*p.stam)*(p.hb?0.9:1)}
function intercept(p,c,cap){const rx=c.x-p.x,rz=c.z-p.z,s=maxSp(p)*0.98;const a=c.vx*c.vx+c.vz*c.vz-s*s,b=2*(rx*c.vx+rz*c.vz),cc=rx*rx+rz*rz;let t;
 if(Math.abs(a)<1e-4)t=-cc/(b||-1);else{const disc=b*b-4*a*cc;if(disc<0)t=Math.sqrt(cc)/s;else{const t1=(-b-Math.sqrt(disc))/(2*a),t2=(-b+Math.sqrt(disc))/(2*a);t=Math.min(t1>0?t1:1e9,t2>0?t2:1e9);if(t>1e8)t=Math.sqrt(cc)/s}}
 t=clamp(t,0,cap||2.2);return{x:c.x+c.vx*t,z:c.z+c.vz*t,t}}
function nearestOpp(S,p,ex){let b=null,bd=1e9;for(let k=0;k<11;k++){const q=S.P[opp(p.tm)*11+k];if(q.st||q===ex)continue;const d=hyp(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}return[b,bd]}
/* ---------- flags ---------- */
function flag(S,c,who){const g=S.g;if(g.play.pen)return;const P_=PEN[c];g.play.pen={c,who:who?who.i:-1,num:who?who.num:0,tm:who?who.tm:(P_[2]==='off'?g.play.o:g.play.d),x:who?who.x:0,z:who?who.z:0};evt(S,'flag',{c})}
/* ---------- main step ---------- */
const DT=1/60;
function step(S,IN){const g=S.g;S.t+=DT;g.phT+=DT;
 for(const c of S.cfg.hum){const i=IN[c.id];if(!i||!i.ev||c.bot)continue;const ev=i.ev;
  if(ev.cpd&&g.ph==='call'&&typeof pdRegister==='function')pdRegister(ev.cpd,c.id!=='me');
  if(ev.pick&&g.ph==='call'&&(!S.cfg.multi||mhCap(S,c)))pickPlay(S,c.tm,ev.pick);
  if(ev.tryc&&g.ph==='try'&&c.tm===g.poss)chooseTry(S,ev.tryc);
  if(ev.cont&&g.ph==='half')afterHalf(S);if(S.cfg.multi)mhEv(S,c,ev)}
 if(g.ph==='half'&&g.phT>9)afterHalf(S);
 assignCtl(S);
 if(g.ph==='call'){if(g.pick[0]&&g.pick[1]&&g.phT>0.25)beginPlay(S);else{g.pc-=DT;if(g.pc<=-5&&S.cfg.net){for(let t=0;t<2;t++)if(!g.pick[t])g.pick[t]=cpuPick(S,t)}else if(!S.cfg.net&&!S.cfg.multi&&g.phT>1)for(let t=0;t<2;t++)if(!g.pick[t]&&!isHum(S,t))g.pick[t]=cpuPick(S,t)}}
 else if(g.ph==='pre'){prePhase(S,IN)}
 else if(g.ph==='live'){g.play.t+=DT;livePhase(S,IN);if(!g.ot&&g.ph==='live'){g.clk=Math.max(0,g.clk-DT)}}
 else if(g.ph==='dead'){physics(S,IN,1);const r=g.play&&g.play.res;if(g.phT>(r&&r.long?2.2:1.6)+(g.play&&g.play.medical?5:g.play?.late?1.5:g.play&&g.play.inj?2.4:0)){if(r&&r.long&&!g.play.inj&&!g.play.rp&&!S.cfg.fast&&!S.cfg.noReplay){g.play.rp=1;g.ph='replay';g.phT=0;evt(S,'replay')}else afterPlay(S)}}
 else if(g.ph==='replay'){/* a skip tap is remembered, so an early tap still skips once the replay has had 0.6 s */for(const c of S.cfg.hum){const i=IN[c.id];if(i&&i.ev&&i.ev.skip)g.rpSk=1}if(g.phT>6.5||g.rpSk&&g.phT>0.6){g.rpSk=0;g.ph='dead';g.phT=99;afterPlay(S)}}
 else if(g.ph==='try'){/* waiting for 1/2 choice */if(S.cfg.rtg&&!S.cfg.rtg.busy&&typeof rtgIntercept==='function'){g.try=1;if(rtgIntercept(S,'try'))return;g.try=0}if(!isHum(S,g.poss)||g.phT>12)chooseTry(S,cpuTry(S))}
 else if(g.ph==='qend'){if(g.phT>2.2)nextQuarter(S)}
 hitsStep(S,IN);for(const c of S.cfg.hum){const i=IN[c.id];if(i)i.ev={}}
 decorate(S)}
function decorate(S){const B=S.B,g=S.g;for(const p of S.P){p.mk=p.mv?p.mv.k:'';p.mt=p.mv?p.mv.t:0;p.md=p.mv?p.mv.dir:0;p.pre=g.ph==='pre'&&!(g.play&&g.play.k==='ko')&&!p.hIn&&/^(LT|LG|C|RG|RT|DEL|DTL|DTR|DER|TE)$/.test(p.role)?1:0;p.hb=B.st==='held'&&B.c===p.i?1:0;p.big=/^(LT|LG|C|RG|RT|DEL|DTL|DTR|DER)$/.test(p.role)?1:0;p.cele=g.ph==='dead'&&g.play&&g.play.res&&g.play.res.why==='td'&&p.tm===g.play.res.ct?1:0}}
function cpuTry(S){const g=S.g,t=g.poss;const lead=g.sc[t]-g.sc[opp(t)];if(g.ot>=2)return 2;if(g.q>=4&&g.clk<300&&[-2,-5,-10,1,5,-9].includes(lead))return 2;return 1}
function chooseTry(S,n){const g=S.g;if(g.ph!=='try')return;if(g.ot>=2)n=2;g.try=n;g.yl=97;g.down=1;g.togo=100-g.yl;g.hash=0;
 if(n===1){g.pick[g.poss]='fg';g.pick[opp(g.poss)]='c2';beginPlay(S)}else{startCall(S)}}
function assignCtl(S){const g=S.g;if(S.cfg.multi){mhAssign(S);return}for(const c of S.cfg.hum){const t=c.tm;let pid=c.pid;const pl=g.play;if(!pl){c.pid=-1;continue}
  const carr=carrier(S);
  if(g.ph==='pre'||g.ph==='call'){if(pl.k==='ko'){pid=t===pl.o?pl.o*11+5:pl.d*11+9}else if(t===pl.o){pid=pl.oP.k==='punt'?pl.o*11+1:pl.oP.k==='fg'?pl.o*11+1:pl.o*11+0}else{if(pid<0||S.P[pid].tm!==t||c.fresh!==pl)pid=c.dpick>=0&&c.dpick!=null?pl.d*11+c.dpick:pl.d*11+5;if(pl.oP.k==='punt')pid=pl.d*11+9}c.fresh=pl}
  else if(g.ph==='live'){if(carr&&carr.tm===t)pid=carr.i;else if(S.B.st==='air'&&S.B.kind==='pass'&&S.B.tgt>=0&&S.P[S.B.tgt].tm===t)pid=S.B.tgt;else if(S.B.st==='air'&&S.B.kind==='pitch'&&S.B.tgt>=0&&S.P[S.B.tgt].tm===t)pid=S.B.tgt;else if((S.B.kind==='ko'||S.B.kind==='punt')&&S.B.st!=='held'&&t!==pl.o){pid=retMan(S)}else if(pid<0||S.P[pid].tm!==t){pid=t*11+5}}
  if(pid>=0&&S.P[pid].tm!==t)pid=t*11+5;
  /* Prospect Path: you are ONE player - only on your unit's scrimmage snaps, never anyone else */
  const L=S.cfg.lock;if(L&&!c.bot){const scr=pl.k!=='ko'&&pl.oP&&pl.oP.k!=='punt'&&pl.oP.k!=='fg'&&!g.try;const onU=L.side==='o'?pl.o===t:pl.d===t;pid=scr&&onU?t*11+L.k:-1}
  c.pid=pid}}
function retMan(S){const pl=S.g.play;let best=pl.d*11+9,bd=1e9;const B=S.B;for(let k=0;k<11;k++){const p=S.P[pl.d*11+k];const d=hyp(p.x-(B.tx!=null?B.tx:B.x),p.z-(B.tz!=null?B.tz:B.z));if(p.role==='KR'||p.role==='FS'){if(d<bd){bd=d;best=p.i}}}return best}
function ctlOf(S,p){for(const c of S.cfg.hum)if(c.pid===p.i&&!c.bot)return c;return null}
/* ---------- pre-snap ---------- */
function prePhase(S,IN){const g=S.g,pl=g.play;
 const km=g.km;
 if(pl.k==='ko'||pl.oP.k==='fg'||pl.oP.k==='punt'){/* kick meter */
  const hc=S.cfg.hum.find(c=>c.tm===pl.o&&!c.bot);const inp=hc&&IN[hc.id];
  if(km.hum&&hc){if(inp){if(km.ph==='aim'){km.aim=clamp(km.aim+(inp.ax||0)*DT*0.9,-1,1)}if(inp.ev&&inp.ev.kick){if(km.ph==='aim'){km.ph='pow';km.t=0}else if(km.ph==='pow'){km.ph='acc';km.t=0}else if(km.ph==='acc'){km.ph='go'}}}
   if(km.ph==='pow'){km.t+=DT;const u=(km.t/1.25)%2;km.pw=u<1?u:2-u}else if(km.ph==='acc'){km.t+=DT;km.ac=Math.sin(km.t*(S.cfg.diff>=4?6.6:5.2))*(0.9+km.pw*0.4)}
   if(g.phT>25&&km.ph==='aim'&&pl.k!=='ko'&&!g.try){flag(S,'dog',S.P[pl.o*11]);pl.snap=1;endPlay(S,'pen');return}}
  else if(g.phT>km.cpuT&&km.ph!=='go'){cpuKick(S);km.ph='go'}
  if(km.ph==='go'&&!pl.snap){if(pl.k==='ko'){pl.snap=1;g.ph='live';g.phT=0;pl.t=0;koJobs(S);evt(S,'snap')}else snap(S)}
  if(pl.k==='ko')return;
  if(pl.oP.k==='fg'||pl.oP.k==='punt'){physics(S,IN,1);return}}
 /* humans: defense may move (offsides risk), offense waits for snap */
 physics(S,IN,1);
 const hum=isHum(S,pl.o);if(!hum){if(g.phT>(S.cfg.fast?0.2:S.force.slowSnap?3.5:1.6+((S.t*7)%1.3))){S.force.slowSnap=0;snap(S)}return}
 const hc=S.cfg.hum.find(c=>c.tm===pl.o&&!c.bot);const inp=hc&&IN[hc.id];
 if(inp&&inp.ev&&inp.ev.snap)pl.snapReq=1;if(pl.snapReq&&g.phT>0.45)snap(S);
 if(g.phT>25&&g.ph==='pre'&&!pl.snap&&!S.cfg.net){flag(S,'dog',S.P[pl.o*11]);pl.snap=1;endPlay(S,'pen')}
 else if(g.phT>25&&S.cfg.net&&!pl.snap){flag(S,'dog',S.P[pl.o*11]);pl.snap=1;endPlay(S,'pen')}}
function cpuKick(S){const g=S.g,pl=g.play,km=g.km;const df=[0.8,1,1.15,1.18,1.25][S.cfg.diff];const human=isHum(S,pl.o);const sk=human?1:df;
 const err=(S.rng()-.5)*2*(0.28/sk);
 if(pl.k==='ko'){km.pw=clamp(0.82+(S.rng()-.5)*0.2,0,1);km.aim=(S.rng()-.5)*0.6;km.ac=err*0.6}
 else if(pl.oP.k==='fg'){const d=100-pl.los+17;const need=fgNeed(d,kpF(S.P[pl.o*11+1]));km.pw=clamp(need+0.06+S.rng()*0.06,0,1);km.aim=0;km.ac=err*(0.5+d/60)*0.9}
 else{km.pw=clamp(0.75+S.rng()*0.22,0,1);km.aim=0;km.ac=err*0.5}
 if(S.force.kick==='good'){S.force.kick=null;km.ac=0;km.aim=0;if(pl.oP.k==='fg')km.pw=Math.max(km.pw,fgNeed(100-pl.los+17,kpF(S.P[pl.o*11+1]))+0.05)}}
function fgNeed(d,kf){for(let pw=0;pw<=1.001;pw+=0.01){const v=(14.9+11.6*pw)*(kf||1),hv=v*Math.cos(0.66),vy=v*Math.sin(0.66);const t=(d+0.5)/hv;if(0.25+vy*t-G_*t*t/2>4.2)return pw}return 1}
function koJobs(S){const pl=S.g.play;for(let k=0;k<11;k++){const p=S.P[pl.o*11+k];p.job=k===5?{t:'kicker'}:{t:'cover',L:fromW(S,pl.o,pl.los,0,p.x,p.z).L}}
 for(let k=0;k<11;k++){const p=S.P[pl.d*11+k];p.job=p.role==='KR'?{t:'ret'}:{t:'kblk'}}
 kickBall(S,S.P[pl.o*11+5],'ko')}
/* ---------- kicks ---------- */
function kickBall(S,kp,kind){const g=S.g,pl=g.play,km=g.km,A=g.A[pl.o];const B=S.B;const pw=km.pw,ac=km.ac,aim=km.aim;
 let v,ang;if(kind==='ko'){v=21+7*pw;ang=0.78}else if(kind==='punt'){v=18+8.2*pw;ang=0.98}else{v=14.9+11.6*pw;ang=0.66}
 if(pw>0.93)v*=1+(pw-0.93)*0.5;v*=kpF(kp);
 const yaw=aim*0.13+ac*(kind==='fg'?0.075:0.11);
 B.st='air';B.kind=kind;B.c=-1;B.x=kp.x;B.z=kp.z+A*0.4;B.y=kind==='punt'?1.1:0.3;let y0=0;if(kind==='fg'){const h=S.P[pl.o*11];B.x=h.x;B.z=h.z+A*0.3;B.y=0.25;y0=Math.atan2(-A*B.x,Math.max(5,60-A*B.z))}
 const hv=v*Math.cos(ang);B.vx=-A*Math.sin(yaw-y0)*hv;B.vz=A*Math.cos(yaw-y0)*hv;B.vy=v*Math.sin(ang);B.t=0;
 /* predicted landing */const T=2*B.vy/G_;B.T=T;B.tx=B.x+B.vx*T;B.tz=B.z+B.vz*T;if(S.cfg.wx)wxKickLaunch(S,B,!!km.hum);B.tgt=-1;pl.kicked=1;kp.mv={k:'kick',t:0};evt(S,'kick',{kind});
 if(kind==='fg'){const d=100-pl.los+17;say(S,(g.try===1?'The extra point':'A '+Math.round(d)+'-yard field goal')+' is up...')}}
/* ---------- live play ---------- */
function livePhase(S,IN){const g=S.g,pl=g.play,B=S.B,o=pl.o,d=pl.d,A=g.A[o];
 ballStep(S);if(g.ph!=='live')return;
 const car=carrier(S);
 if(car&&car.role==='QB'&&car.tm===o&&pl.k==='pass'&&!pl.scr&&!pl.thrown){const D=A*car.z-(pl.los-50);if(D>0.4||(!ctlOf(S,car)&&pl.t>4.6&&pressure(S,car)<0.3)){pl.scr=1;if(D<=0.4)car.mvRun=1;say(S,'The quarterback takes off!')}}
 for(const p of S.P){p.dvx=p.dvz=0}
 for(const p of S.P){if(p.st){continue}ai(S,p,car)}
 hitsPre(S,IN);physics(S,IN,0);if(g.ph!=='live')return;
 hitsLive(S);if(g.ph!=='live')return;
 contacts(S);if(g.ph!=='live')return;
 /* holding chance per play: when a rusher is about to shed */
 const c2=carrier(S);if(c2){/* score / out of bounds / safety */const At=g.A[c2.tm];
  if(Math.abs(c2.x)>HW){endPlay(S,'oob');return}
  if(At*c2.z>50){endPlay(S,'td');return}
  if(Math.abs(c2.z)>60.5){endPlay(S,'oob');return}
  if(c2.mv&&c2.mv.k==='dive'&&c2.mv.t>0.45){endPlay(S,'tackle');return}}
 if(pl.t>40)endPlay(S,'tackle')}
function ballStep(S){const g=S.g,pl=g.play,B=S.B;
 if(B.st==='held'){const c=S.P[B.c];if(c){const hx=Math.sin(c.f),hz=Math.cos(c.f);B.x=c.x+hx*0.25+Math.cos(c.f)*0.3;B.z=c.z+hz*0.25-Math.sin(c.f)*0.3;B.y=c.st?0.3:1.25}return}
 if(B.st==='air'){B.t+=DT;
  if(B.kind==='ko'||B.kind==='punt'||B.kind==='fg'){if(S.cfg.wx)wxKickStep(S,B);B.x+=B.vx*DT;B.z+=B.vz*DT;B.y+=B.vy*DT;B.vy-=G_*DT;
   if(B.kind==='fg'){const A=g.A[pl.o];if(!pl.fgDone&&A*B.z>=60){pl.fgDone=1;const good=Math.abs(B.x)<3.1&&B.y>3.33;pl.fgGood=good;evt(S,good?'fgGood':'fgMiss');}
    if(B.y<=0.2||pl.fgDone&&B.t>B.T*0.85||Math.abs(B.z)>68){endPlay(S,'fg');}return}
   /* kick catch */if(B.y<2.4&&B.vy<0){let best=null,bd=1.8;for(let k=0;k<11;k++){const p=S.P[pl.d*11+k];if(p.st)continue;const dd=hyp(p.x-B.x,p.z-B.z);if(dd<bd){bd=dd;best=p}}
    if(best&&(best.role==='KR'||best.role==='FS'||bd<1.2)){const A=g.A[pl.d];B.st='held';B.c=best.i;pl.ret=best.i;evt(S,'catch',{p:best.i});
     if(A*B.z<-50.2||S.force.tb){endPlay(S,'tb');return}say(S,'Fielded by '+pN(S,best)+' at the '+ydTxt(S,pl.d,ylOf(S,pl.d,B.z))+'.');return}}
   if(B.y<=0.15){/* landed, not caught */const A=g.A[pl.d];if(A*B.z<-50||Math.abs(B.z)>60){endPlay(S,'tb');return}
    if(B.kind==='punt'){B.z+=-A*3.5;endPlay(S,'downed');return}
    B.st='loose';B.y=0.15;B.vx*=0.3;B.vz*=0.3;B.vy=0}return}
  /* pass / pitch / snap: parabola */const u=Math.min(1,B.t/B.T);const wdx=B.kind==='pass'&&B.wdx||0,wdz=B.kind==='pass'&&B.wdz||0;/* wind bends the flight into the drifted spot */B.x=lerp(B.ox,B.tx-wdx,u)+wdx*u*u;B.z=lerp(B.oz,B.tz-wdz,u)+wdz*u*u;B.y=lerp(B.oy,B.ty,u)+4*B.h*u*(1-u);
  if(B.kind==='pass'){pl.passT=B.T-B.t;checkDPI(S)}
  if(u>=1){arrive(S)}return}
 if(B.st==='loose'){B.x+=B.vx*DT;B.z+=B.vz*DT;B.vx*=0.97;B.vz*=0.97;let best=null,bd=0.9;for(const p of S.P){if(p.st)continue;const dd=hyp(p.x-B.x,p.z-B.z);if(dd<bd){bd=dd;best=p}}
  if(best){B.st='held';B.c=best.i;pl.ret=best.i;if(best.tm!==pl.d&&pl.k==='ko'){say(S,'Kicking team recovers!',1)}}
  if(Math.abs(B.x)>HW){endPlay(S,'oob')}}}
function ydTxt(S,t,yl){yl=Math.round(yl);if(yl<=0)return 'end zone';if(yl===50)return '50';return (yl<50?'own ':'')+(yl<50?yl:100-yl)}
function arrive(S){const g=S.g,pl=g.play,B=S.B;const tp=B.tgt>=0?S.P[B.tgt]:null;
 if(B.kind==='snap'){if(tp){B.st='held';B.c=tp.i;if(pl.oP.k==='punt')pl.kT=pl.t+0.55;if(pl.oP.k==='fg')pl.kT=pl.t+0.5}return}
 if(B.kind==='pitch'){if(tp){B.st='held';B.c=tp.i;pl.hand=1}return}
 if(B.kind==='pass')resolveCatch(S)}
function throwBall(S,qb,tgt,pw,spot){const g=S.g,pl=g.play,B=S.B;if(B.st!=='held'||B.c!==qb.i||pl.thrown)return;const A=g.A[pl.o];
 if(A*qb.z-(pl.los-50)>0.3)return;/* past the line */
 const rcv=S.P[tgt];if(!rcv||rcv.tm!==qb.tm)return;pw=clamp(pw,0,1);const v=(14+12*pw)*thpF(qb);
 let tx=rcv.x,tz=rcv.z,T=0;if(spot&&isFinite(spot.x)&&isFinite(spot.z)){/* drag-to-throw: the ball goes to a spot on the field */tx=clamp(spot.x,-HW-1,HW+1);tz=clamp(spot.z,-EZ_LIM,EZ_LIM)}else for(let i=0;i<4;i++){const D=hyp(tx-qb.x,tz-qb.z);T=D/v+0.05;const pr=predict(S,rcv,T);tx=pr.x;tz=pr.z}
 {const mD=thpMax(qb),D0=hyp(tx-qb.x,tz-qb.z);if(D0>mD){tx=qb.x+(tx-qb.x)*mD/D0;tz=qb.z+(tz-qb.z)*mD/D0}}const D=hyp(tx-qb.x,tz-qb.z);const hum=!!ctlOf(S,qb);const press=pressure(S,qb);const df=hum?1:dF(S,qb.tm,[0.8,1,1.15,1.18,1.25]);
 let err=((1-qb.r.thr/100)*D*0.09+press*1.1+(qb.mvRun?0.6:0))/df;if(hum)err*=0.8;if(qb.r.cardboard)err*=.025;
 const ea=S.rng()*PI*2,er=Math.abs(gauss(S))*err*0.6;B.er=+er.toFixed(3);tx+=Math.cos(ea)*er;tz+=Math.sin(ea)*er;tx=clamp(tx,-HW-2,HW+2);
 B.st='air';B.kind='pass';B.c=-1;B.ox=B.x;B.oy=1.9;B.oz=B.z;B.tx=tx;B.tz=tz;B.ty=1.3;B.T=hyp(tx-qb.x,tz-qb.z)/v+0.05;B.t=0;B.h=G_*B.T*B.T/8;B.tgt=tgt;B.pw=pw;pl.thrown=1;pl.att=1;qb.mv={k:'throw',t:0};wxThrow(S,B);
 g.stats[pl.o].att++;evt(S,'throw',{p:tgt});pl.dpiChk=0}
function gauss(S){return (S.rng()+S.rng()+S.rng()-1.5)*1.4}
function predict(S,p,T){/* route-aware prediction */if(p.pts&&p.job&&p.job.t==='route'&&p.ri<p.pts.length){let x=p.x,z=p.z,left=maxSp(p)*0.95*T,i=p.ri;while(left>0&&i<p.pts.length){const q=p.pts[i];const d=hyp(q[0]-x,q[1]-z);if(d>=left){x+=(q[0]-x)/d*left;z+=(q[1]-z)/d*left;left=0}else{x=q[0];z=q[1];left-=d;i++}}
  if(left>0&&p.job.e==='go'&&p.pts.length>1){const a=p.pts[p.pts.length-2],b=p.pts[p.pts.length-1];const d=hyp(b[0]-a[0],b[1]-a[1])||1;x+=(b[0]-a[0])/d*left;z+=(b[1]-a[1])/d*left}return{x:clamp(x,-HW+0.5,HW-0.5),z:clamp(z,-EZ_LIM,EZ_LIM)}}
 return{x:clamp(p.x+p.vx*T,-HW+0.5,HW-0.5),z:clamp(p.z+p.vz*T,-EZ_LIM,EZ_LIM)}}
function pressure(S,qb){let m=9;for(let k=0;k<11;k++){const q=S.P[opp(qb.tm)*11+k];if(q.st||q.eng>=0&&q.engN)continue;m=Math.min(m,hyp(q.x-qb.x,q.z-qb.z))}return m<3?(3-m)/3:0}
function checkDPI(S){const g=S.g,pl=g.play,B=S.B;if(pl.pen||pl.dpiChk||B.T-B.t>0.9)return;const r=S.P[B.tgt];if(!r)return;
 for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st)continue;const dd=hyp(q.x-r.x,q.z-r.z);if(dd<(S.force.pen==='dpi'?6:0.62)){pl.dpiChk=1;const hum=!!ctlOf(S,q);const p=S.force.pen==='dpi'?1:hum?0.45:0.06;if(S.rng()<p){S.force.pen=null;flag(S,'dpi',q);pl.dpiSpot={x:r.x,z:r.z}}return}}}
function resolveCatch(S){const g=S.g,pl=g.play,B=S.B;const r=S.P[B.tgt];const bx=B.tx,bz=B.tz;
 const dr=r&&!r.st?hyp(r.x-bx,r.z-bz):99;let bd=null,dd=99;for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st&&!(q.mv&&q.mv.k==='dive'))continue;const e=hyp(q.x-bx,q.z-bz);if(e<dd){dd=e;bd=q}}
 const F=S.force.pass;S.force.pass=null;
 const humR=r&&ctlOf(S,r),humD_=bd&&ctlOf(S,bd);const df=[0.8,1,1.15,1.15,1.15][S.cfg.diff];
 let reach=1.35+(r&&r.mv&&r.mv.k==='dive'?1.3:0);const dreach=1.2+(bd&&bd.mv&&(bd.mv.k==='dive'||bd.mv.k==='swat')?1.0:0);
 let out='inc';
 if(F){out=F}
 else{const recIn=dr<reach,defIn=dd<dreach;
  if(!recIn&&dr<2.7&&!humR&&S.rng()<0.5){r.mv={k:'dive',t:0,dx:(bx-r.x),dz:(bz-r.z)};reach=2.7}
  const recIn2=dr<reach;
  let pc=r?(r.r.cat/100)*0.89:0;if(B.pw>0.8&&hyp(B.ox-bx,B.oz-bz)<9)pc-=0.12;if(r&&r.mv&&r.mv.k==='dive')pc-=0.18;if(humR)pc+=0.05;if(!isHum(S,pl.o))pc*=df;
  let ct=0;if(defIn){ct=(1-dd/dreach)*(bd.r.cov/100)*0.7*catF(r);if(bd.mv&&bd.mv.k==='swat')ct+=0.35;if(!isHum(S,pl.d))ct*=df}
  const intP=defIn?(dd<dr-0.25?0.42:0.14)*(bd.r.cov/100)*(bd.mv&&bd.mv.k==='swat'?(humD_?1.25:1):1)*(isHum(S,pl.d)?1:df):0;
  if(defIn&&S.rng()<intP)out='int';
  else if(recIn2&&S.rng()<pc-ct)out='catch';
  else out=defIn?'pbu':(recIn2?'drop':'inc')}
 /* no catch beyond the end line or out of bounds */{const cq=out==='catch'?r:out==='int'?bd:null;if(cq&&(Math.abs(cq.x)>HW||Math.abs(cq.z)>60||Math.abs(bx)>HW+0.3||Math.abs(bz)>60.3)){out='inc';pl.oobC=1}}
 if(out==='catch'&&r){B.st='held';B.c=r.i;B.x=r.x;B.z=r.z;pl.caught=r.i;g.stats[pl.o].cmp++;evt(S,'catch',{p:r.i});pl.catchYl=ylOf(S,pl.o,r.z);if(r.mv&&r.mv.k==='dive'){r.st=0}say(S,pickS(S,['Caught by '+pN(S,r)+'!',pN(S,r)+' hauls it in!','Complete to '+pN(S,r)+'.']));return}
 if(out==='int'&&bd){B.st='held';B.c=bd.i;bd.st=0;bd.dn=0;bd.mv=null;pl.int=bd.i;g.stats[pl.o].to++;evt(S,'int',{p:bd.i});say(S,'INTERCEPTED! '+pN(S,bd)+' jumps the route!',1);g.big=1;return}
 if(out==='pbu'&&bd)pl.pbu=bd.i;if(out==='drop'&&r)pl.drop=r.i;B.st='dead';B.y=0.15;B.x=bx;B.z=bz;pl.inc=out;endPlay(S,'inc')}
const pickS=(S,a)=>a[Math.floor(S.rng()*a.length)];
/* ---------- player AI ---------- */
function runMode(S,car){const pl=S.g.play;if(!car)return false;if(car.tm!==pl.o)return true;if(pl.caught>=0&&pl.caught!=null)return true;if(pl.k==='run'&&(pl.hand||pl.oP.run.c==='QB'))return true;if(pl.scr)return true;return false}
function ai(S,p,car){const g=S.g,pl=g.play,B=S.B,o=pl.o,A=g.A[o];const j=p.job;if(!j)return;
 const t=pl.t;const dfac=dF(S,p.tm,[0.9,1,1.06,1.06,1.06]);
 if(p.eng>=0&&p.engN===0){/* I am a blocker locked on */const q=S.P[p.eng];if(q){blockHold(S,p,q,car);return}}
 if(car===p){if(j.t==='hand'&&!pl.hand&&p.tm===o){handAI(S,p);return}if(j.t==='holder')return;runner(S,p);return}
 const rm=runMode(S,car);
 if(pl.k==='ko'||pl.k==='punt'||pl.oP.k==='punt'||pl.oP.k==='fg'){if(kickAI(S,p,car,rm))return}
 if(rm){if(p.tm===car.tm){escort(S,p,car)}else pursue(S,p,car);return}
 if(p.tm===o){/* offense before a runner exists */
  switch(j.t){
   case 'qb':qbAI(S,p);return;
   case 'hand':handAI(S,p);return;
   case 'carry':followPts(S,p,1);return;
   case 'kneel':if(t>0.45&&B.c===p.i){p.st=1;p.dn=9;endPlay(S,'kneel')}return;
   case 'route':routeAI(S,p);return;
   case 'fake':if(p.ri<p.pts.length){followPts(S,p,0.8)}else{p.job={t:'pblk'};assignBlocks(S,0)}return;
   case 'pblk':case 'rblk':case 'lead':case 'stalk':
    if(pl.oP.screen&&t>1.15&&j.t==='pblk'&&/^(LT|LG|C|RG|RT)$/.test(OKEYS[p.k])&&!j.rel){j.rel=1;p.eng=-1;const rb=S.P[o*11+1];j.t='lead';p.bt=-1;for(const q of S.P)if(q.eng===p.i){q.eng=-1;q.engN=0}}
    blockAI(S,p,car);return;
   case 'holder':return;case 'kicker':return;case 'punter':return;
  }return}
 /* defense */
 if(B.st==='air'&&B.kind==='pass'){ballHawk(S,p);return}
 const qb=car||S.P[o*11];
 if(pl.k==='run'&&t>p.read){pursue(S,p,car||S.P[S.B.c>=0?S.B.c:o*11]);return}
 if(pl.oP.pa&&t<0.75&&/^LB/.test(p.role)){const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,p.x,p.z).L,1.2);steer(p,w.x,w.z,0.7);return}
 switch(j.t){
  case 'rush':{const tg=car||qb;const w=fromW(S,o,pl.los,g.hash,p.x,p.z);const toQ=hyp(tg.x-p.x,tg.z-p.z);let tx=tg.x,tz=tg.z;if(toQ>3.5){const L=lerp(j.L,fromW(S,o,pl.los,g.hash,tg.x,tg.z).L,clamp(1-(toQ-3.5)/6,0,1));const ww=toW(S,o,pl.los,g.hash,L,fromW(S,o,pl.los,g.hash,tg.x,tg.z).D);tx=ww.x;tz=ww.z}
   if(pl.oP.screen&&t>1.2){const rb=S.P[o*11+1];tx=rb.x;tz=rb.z}
   steer(p,tx,tz,1);return}
  case 'man':{const r=S.P[j.tg];if(!r||r.job&&(r.job.t==='pblk'||r.job.t==='fake'&&t>0.6)){/* back stayed in: spy the QB */const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,qb.x,qb.z).L,5);if(t>1.8){steer(p,qb.x,qb.z,1)}else steer(p,w.x,w.z,0.7);return}
   const hl=mateLv(S,p.tm)>=2;const lag=(0.15+(1-p.r.cov/100)*0.9)*(hl?(!isHum(S,p.tm)&&S.cfg.diff>=3?(S.cfg.diff>=4?0.36:0.45):0.5):1);const rv=r.vx*lag,rz=r.vz*lag;const skill=clamp((p.r.cov+p.r.awr-120)/70,0,1);
   const shade=t<1.45?(pl.shade||0):0;
   const ld=(hl?.32:.17)+skill*.21;const tx=r.x+r.vx*ld+clamp(g.hash-r.x,-1,1)*shade*1.65,tz=r.z+r.vz*ld+A*((hl?0.7:1.1)-shade*.95);/* cushion on the goal side */
   const d=hyp(r.x-p.x,r.z-p.z);const vertical=r.vz*A>4&&A*(p.z-r.z)<4;
   const sf=vertical?1.02+.075*skill:d>3?1:.98;if(t<lag*(1-shade*.55)){steer(p,p.x,p.z,0);return}steer(p,tx-rv*0.4,tz-rz*0.4,sf*Math.min(dfac,1.025),0.5);return}
  case 'zone':zoneAI(S,p,j,qb);return;
  case 'spy':{const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,qb.x,qb.z).L,4.5);steer(p,w.x,w.z,0.8);return}
  case 'ret':return;
 }}
function followPts(S,p,sf){if(!p.pts||p.ri>=p.pts.length)return false;const q=p.pts[p.ri];const d=steer(p,q[0],q[1],sf);if(d<0.8)p.ri++;return true}
function routeAI(S,p){const g=S.g,pl=g.play,B=S.B;
 if(B.st==='air'&&B.kind==='pass'&&B.tgt===p.i){/* go get it */const rem=Math.max(0.05,B.T-B.t);const dx=B.tx-p.x,dz=B.tz-p.z,d=hyp(dx,dz);const need=d/rem;steer(p,B.tx,B.tz,clamp(need/maxSp(p),0.35,1));return}
 if(B.st==='air'&&B.kind==='pass'){/* other receivers drift toward the ball to block after the catch */steer(p,lerp(p.x,B.tx,0.3),lerp(p.z,B.tz,0.3),0.5);return}
 if(p.ri<p.pts.length){const q=p.pts[p.ri];const brk=p.ri>0&&p.ri<p.pts.length;const d=steer(p,q[0],q[1],1);if(d<0.7)p.ri++;return}
 if(p.job.e==='go'&&p.pts.length>1){const a=p.pts[p.pts.length-2],b=p.pts[p.pts.length-1];const dl=hyp(b[0]-a[0],b[1]-a[1])||1;let tx=p.x+(b[0]-a[0])/dl*5,tz=p.z+(b[1]-a[1])/dl*5;if(Math.abs(tx)>HW-1.5){tx=Math.sign(tx)*(HW-1.5)}{const Ag=g.A[p.tm];if(Ag*tz>EZ_LIM-0.5){tz=Ag*(EZ_LIM-0.5);if(Ag*p.z>EZ_LIM-3)tx=clamp(p.x+(p.x>0?-5:5),-HW+1.5,HW-1.5)}}steer(p,tx,tz,1);return}
 /* settle: slide away from the nearest defender, face the QB */const [q,qd]=nearestOpp(S,p);if(q&&qd<3){const dx=p.x-q.x,dz=p.z-q.z;const d=hyp(dx,dz)||1;steer(p,clamp(p.x+dx/d*1.5,-HW+1,HW-1),p.z,0.45)}else{p.dvx=p.dvz=0}
 const qb=S.P[pl.o*11];p.fq=Math.atan2(qb.x-p.x,qb.z-p.z)}
function qbAI(S,p){const g=S.g,pl=g.play,B=S.B,o=pl.o;const oP=pl.oP;const t=pl.t;
 if(B.c!==p.i){/* after the throw: hang back */p.dvx=p.dvz=0;return}
 const drop=oP.drop||0;const sg=oP.f==='SG';const dD=sg?-5-drop*0.4:-1.4-drop*1.15;
 const hc=ctlOf(S,p);
 let tL=0,tD=dD;if(oP.pa&&t<0.6){tL=1;tD=-2.6}else if(oP.boot){tL=t<0.6?1:lerp(1,6.5,clamp((t-0.6)/1.1,0,1));tD=-6}
 const w=toW(S,o,pl.los,g.hash,tL,tD);
 const pr=pressure(S,p);
 if(!hc){/* CPU QB */
  if(pr>0.45&&t>0.6){/* step away from pressure */const [q]=nearestOpp(S,p);if(q){const dx=p.x-q.x,dz=p.z-q.z,d=hyp(dx,dz)||1;steer(p,p.x+dx/d*2,p.z+dz/d*1.2,0.8)}}else steer(p,w.x,w.z,oP.boot?0.85:0.62,0.6);
  cpuRead(S,p,pr)}
 else{steer(p,w.x,w.z,oP.boot?0.85:0.62,0.6);if(pl.k!=='pass'){}}
 if(oP.pa&&t>0.3&&t<0.6){p.fake=1}}
function cpuRead(S,qb,pr){const g=S.g,pl=g.play,o=pl.o;const t=pl.t;const oP=pl.oP;const tMin=oP.quick?0.75:oP.screen?1.45:oP.pa?1.7:1.25+(oP.drop||0)*0.12;
 if(pl.cfb&&!pl.thrown&&t>=Math.min(tMin,0.9)&&t-pl.cfb.t>0.3&&S.B.c===qb.i&&rtgCallRead(S,qb,pr))return;
 if(t<tMin||pl.thrown)return;if(((S.t*60)|0)%6)return;
 let best=-1,bs=-1e9,bo=0;for(const ri of pl.rcv){const r=S.P[ri];if(r.st)continue;const T0=hyp(r.x-qb.x,r.z-qb.z)/22;const c=predict(S,r,T0+0.1);let open=99;
  for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st)continue;const dd=hyp(q.x-c.x,q.z-c.z)-maxSp(q)*T0*0.45;open=Math.min(open,dd)}
  const D=fromW(S,o,pl.los,g.hash,c.x,c.z).D;let sc=open*1.6+Math.min(D,25)*0.12+(D>=g.togo?1.4:0)-(r.job.rt==='screen'?0:0);if(oP.screen&&r.job.rt==='screen')sc+=t>1.4?6:0;if(S.cfg.diff>=4&&typeof lgWeak==='function')sc+=lgWeak(S,c);if(pl.cfb&&pl.cfb.i===ri)sc+=open>=0.8?3.2:-1;
  if(sc>bs){bs=sc;best=ri;bo=open}}
 const urgency=clamp((t-tMin)/1.7,0,1)+pr*1.1;const need=lerp(2.6,0.2,urgency);
 const lgQ=S.cfg.diff>=3&&!isHum(S,o);if(best>=0&&(bo>need||t>4.2&&!(lgQ&&bo<0.45)||pr>0.75&&bo>0.3)){const r=S.P[best];const D=hyp(r.x-qb.x,r.z-qb.z);const pw=D<10?0.85:D>28?0.45:0.7;throwBall(S,qb,best,pw)}
 else if((pr>0.7||lgQ&&t>4.2)&&t>tMin+0.5&&S.rng()<(lgQ?0.6:0.2)){/* throw it away */const B=S.B,A=g.A[o];const sx=qb.x>0?HW+4:-HW-4;B.st='air';B.kind='pass';B.c=-1;B.ox=B.x;B.oy=1.9;B.oz=B.z;B.tx=sx;B.tz=qb.z+A*8;B.ty=1;B.T=1.1;B.t=0;B.h=2;B.tgt=-1;pl.thrown=1;g.stats[o].att++;evt(S,'throw',{p:-1});say(S,'He throws it away.')}}
function handAI(S,p){const g=S.g,pl=g.play,o=pl.o,B=S.B;const run=pl.oP.run;const rb=S.P[o*11+1];const t=pl.t;
 if(B.c!==p.i){/* carry out the fake */const w=toW(S,o,pl.los,g.hash,-2.5,-6);steer(p,w.x,w.z,0.55);return}
 if(B.st!=='held')return;
 if(run.toss){if(t>=run.h){const T=0.38;const c=predict(S,rb,T);B.st='air';B.kind='pitch';B.c=-1;B.ox=B.x;B.oy=1.2;B.oz=B.z;B.tx=c.x;B.tz=c.z;B.ty=1.1;B.T=T;B.t=0;B.h=0.6;B.tgt=rb.i;p.mv={k:'throw',t:0}}return}
 const mx=lerp(p.x,rb.x,0.5),mz=lerp(p.z,rb.z,0.5);steer(p,mx,mz,0.6);if(t>=run.h&&(hyp(rb.x-p.x,rb.z-p.z)<2.6||t>run.h+0.35)){B.c=rb.i;pl.hand=1;evt(S,'hand')}}
function blockAI(S,p,car){const g=S.g,pl=g.play,o=pl.o,A=g.A[o];const j=p.job;
 if(j.t==='lead'&&p.bt<0){const hole=pl.oP.run?toW(S,o,pl.los,g.hash,pl.oP.run.p[pl.oP.run.p.length-1][0],1.2):null;if(hole&&pl.t<0.8){steer(p,hole.x,hole.z,0.9);return}}
 if(pl.t>0.3&&((S.t*60)|0)%9===p.i%9)assignBlocks(S,0);
 const q=p.bt>=0?S.P[p.bt]:null;
 if(!q||q.st){/* pocket: hold ground, face up */if(j.t==='pblk'){const home=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,p.x,p.z).L,-1.6);steer(p,home.x,home.z,0.5,0.6)}else{const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,p.x,p.z).L,fromW(S,o,pl.los,g.hash,p.x,p.z).D+3);steer(p,w.x,w.z,0.6)}return}
 /* stay between the rusher and the QB / hole */
 const prot=j.t==='pblk'?(S.P[S.B.c>=0?S.B.c:o*11]):null;let tx,tz;
 if(prot){const dx=prot.x-q.x,dz=prot.z-q.z,d=hyp(dx,dz)||1;tx=q.x+dx/d*0.9;tz=q.z+dz/d*0.9}else{tx=q.x-0;tz=q.z-A*0.8}
 steer(p,tx,tz,1)}
function blockHold(S,p,q,car){/* blocker p engaged with defender q */const g=S.g,pl=g.play,A=g.A[pl.o];
 const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||1;const run=pl.k==='run'||runMode(S,car);
 let fx=0,fz=0;if(run){const edge=p.blk_side||0;fx=-A*0;fz=A*(0.9*(p.r.blk-q.r.str)/40+0.25)}
 const gx=q.x-dx/d*0.85,gz=q.z-dz/d*0.85;p.dvx=(gx-p.x)*8+fx;p.dvz=(gz-p.z)*8+fz}
function zoneAI(S,p,j,qb){const g=S.g,pl=g.play,o=pl.o,A=g.A[o];const deep=j.D>=14;const R=deep?13:j.D>=8?8:9;
 let tg=null,ts=-1e9;for(const ri of pl.rcv){const r=S.P[ri];if(r.st)continue;const lateral=Math.abs(r.x-j.x);
  const d=deep?hyp(lateral,Math.min(0,(r.z-j.z)*A)):hyp(lateral,r.z-j.z);if(d>R+(deep?4:2))continue;const D=fromW(S,o,pl.los,g.hash,r.x,r.z).D;const sc=deep?D-.68*lateral:-d;if(sc>ts){ts=sc;tg=r}}
 /* RB/TE leaking out count too */
 if(!tg){const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,j.x,j.z).L,j.D);let tz=w.z;if(deep){let md=-1e9;for(const ri of pl.rcv){const r=S.P[ri];const D=fromW(S,o,pl.los,g.hash,r.x,r.z).D;if(D>md)md=D}const zz=toW(S,o,pl.los,g.hash,0,Math.max(j.D,md+3)).z;tz=zz}
  /* eye the QB */const qL=fromW(S,o,pl.los,g.hash,qb.x,qb.z).L;const tx=lerp(j.x,toW(S,o,pl.los,g.hash,qL,0).x,deep?0.12:0.2);steer(p,tx,tz,0.75,1);return}
 const hz=mateLv(S,p.tm)>=2;let tx=tg.x+tg.vx*(hz?0.45:0.25),tz=tg.z+tg.vz*(hz?0.45:0.25)+A*(deep?2.2:0.6);
 if(!deep&&pl.shade&&pl.t<1.65){
  tx+=clamp(g.hash-tg.x,-1,1)*1.45*pl.shade;tz-=A*pl.shade
 }
 const ox=tx-j.x,oz=tz-j.z,od=hyp(ox,oz),lim=(deep?10:7)+(hz?2.5:0);if(deep&&A*(tz-j.z)>0){
  // Carry vertical routes past the zone landmark. Keep horizontal responsibility.
  const read=clamp((p.r.awr+p.r.cov-115)/70,0,1);
  steer(p,j.x+clamp(ox,-lim,lim),tz,1+.085*read,.45);return
 }
 if(od>lim){tx=j.x+ox/od*lim;tz=j.z+oz/od*lim}
 steer(p,tx,tz,1,0.4)}
function ballHawk(S,p){const g=S.g,pl=g.play,B=S.B;const rem=Math.max(0.05,B.T-B.t);
 if(!p.react)p.react=pl.t+(0.2+(1-p.r.awr/100)*0.5)*(mateLv(S,p.tm)>=2?0.7:1)*(S.cfg.diff>=3&&!isHum(S,p.tm)&&typeof lgReact==='function'?lgReact(S,B.tgt):1);if(pl.t<p.react&&!(p.job&&p.job.t==='man'&&p.job.tg===B.tgt)){/* keep doing the job */if(p.job.t==='man'){const r=S.P[p.job.tg];if(r)steer(p,r.x,r.z+g.A[pl.o]*0.8,1)}return}
 const d=hyp(B.tx-p.x,B.tz-p.z);const reach=maxSp(p)*rem;
 if(d<reach+3)steer(p,B.tx,B.tz,1,0.2);else{const r=S.P[B.tgt];if(r)steer(p,lerp(r.x,B.tx,0.5),lerp(r.z,B.tz,0.5),1)}}
function pursue(S,p,c){if(!c)return;const d=hyp(c.x-p.x,c.z-p.z);if(p.job&&p.job.t==='rush'&&d<2.5){steer(p,c.x,c.z,1);return}
 const it=intercept(p,c,d<4?0.4:1.8);/* keep leverage toward our own goal */const A=S.g.A[c.tm];steer(p,it.x,it.z+A*Math.min(1.2,d*0.08),d>3?1+.065*clamp((p.r.awr-55)/40,0,1):1)}
function escort(S,p,c){const g=S.g;if(p.eng>=0)return;
 if(!p.esc||((S.t*60)|0)%10===p.i%10){let best=-1,bs=1e9;const A=g.A[c.tm];for(let k=0;k<11;k++){const q=S.P[opp(p.tm)*11+k];if(q.st||q.engN>1)continue;const dq=hyp(q.x-c.x,q.z-c.z);const ahead=A*(q.z-c.z);if(dq>14)continue;const s=hyp(q.x-p.x,q.z-p.z)*0.8+dq*0.6-(ahead>0?2:0)+(q.engN?4:0);if(s<bs){bs=s;best=q.i}}p.esc=best>=0?best:-1;p.bt=p.esc}
 const q=p.bt>=0?S.P[p.bt]:null;if(!q){const A=g.A[c.tm];steer(p,c.x+(p.x>c.x?3:-3),c.z+A*4,0.9);return}
 const dx=c.x-q.x,dz=c.z-q.z,d=hyp(dx,dz)||1;steer(p,q.x+dx/d*0.8,q.z+dz/d*0.8,1)}
/* a returner whose player has not touched the stick yet runs on autopilot (kick and turnover returns) */
function autoRet(S,c,q){const pl=S.g.play;return !(pl.tch&&pl.tch[c.id])&&(q.tm!==pl.o||pl.k==='ko')}
function runner(S,p){const g=S.g,pl=g.play,A=g.A[p.tm];if(p.role==='P'&&!pl.kicked&&p.tm===pl.o){if(pl.kT!=null&&pl.t>=pl.kT)kickBall(S,p,'punt');p.dvx=p.dvz=0;return}const hc=ctlOf(S,p);if(hc&&!S.cfg.fast&&!autoRet(S,hc,p))return;/* the human drives (physics reads input) */
 if(pl.k==='run'&&p.job&&p.job.t==='carry'&&p.ri<p.pts.length&&p.tm===pl.o&&!(pl.t>2.2)){/* follow the designed path while it is open */const q=p.pts[p.ri];const [nq,nd]=nearestOpp(S,p);if(!(nq&&nd<1.6)){const d=steer(p,q[0],q[1],1);if(d<1)p.ri++;return}}
 if(pl.k==='kneel')return;
 /* QB with the ball in a pass play before crossing: CPU QB logic handles; scramble when the pocket collapses */
 if(p.tm===pl.o&&p.role==='QB'&&pl.k==='pass'&&!pl.scr){qbAI(S,p);return}
 if(p.tm===pl.o&&p.role==='QB'&&(pl.oP.k==='fg'||pl.oP.k==='punt'))return;
 if(p.role==='P'&&!pl.kicked){if(pl.kT!=null&&pl.t>=pl.kT)kickBall(S,p,'punt');return}
 /* open-field runner: score a fan of directions */
 let bx=0,bz=A,bs=-1e9;const base=Math.atan2(0,A);
 for(let i=-6;i<=6;i++){const a=base+i*0.24;const dx=Math.sin(a),dz=Math.cos(a);let s=dz*A*1.4;const px=p.x+dx*3,pz=p.z+dz*3;
  for(let k=0;k<11;k++){const q=S.P[opp(p.tm)*11+k];if(q.st)continue;const e=hyp(q.x-px,q.z-pz);const w=q.engN?0.35:1;s-=w*2.4*Math.exp(-e*e/7)}
  if(Math.abs(px)>HW-1.2)s-=2.5;const cur=Math.atan2(p.vx,p.vz);s+=0.25*Math.cos(a-cur);if(s>bs){bs=s;bx=dx;bz=dz}}
 p.dvx=bx*maxSp(p);p.dvz=bz*maxSp(p);
 /* CPU moves */const [q,qd]=nearestOpp(S,p);if(q&&qd<2.3&&!p.mv&&p.mvc<=0&&!hc){const ahead=(q.z-p.z)*A>0;const r=S.rng();const rate=[0.02,0.03,0.04,0.045,0.055][mateLv(S,p.tm)<0?S.cfg.diff:mateLv(S,p.tm)];
  if(r<rate){const k=ahead?(S.rng()<.4?'juke':S.rng()<.5?'stiff':'spin'):'spin';doMove(S,p,k,S.rng()<.5?-1:1)}}}
function kickAI(S,p,car,rm){const g=S.g,pl=g.play,B=S.B,o=pl.o,A=g.A[o];const j=p.job;
 if(pl.oP.k==='fg'&&!rm){if(p.tm===o){if(j.t==='kicker'){const h=S.P[o*11];if(B.st==='held'&&B.c===h.i&&pl.kT!=null&&pl.t>=pl.kT-0.35){steer(p,h.x+(p.x-h.x)*0.2,h.z-A*0.6,0.5)}if(B.st==='held'&&B.c===h.i&&pl.kT!=null&&pl.t>=pl.kT&&!pl.kicked){kickBall(S,p,'fg')}return true}
   if(j.t==='holder'){return true}blockAI(S,p,car);return true}
  steer(p,S.P[o*11].x,S.P[o*11].z,0.9);return true}
 if(pl.oP.k==='punt'&&!pl.kicked){if(p.tm===o){if(j.t==='punter'){if(B.c===p.i&&pl.kT!=null&&pl.t>=pl.kT){kickBall(S,p,'punt')}return true}if(j.t==='gunner'){steer(p,p.x*0.95,p.z+A*8,1);return true}blockAI(S,p,car);return true}
  if(j.t==='ret'){steer(p,p.x,p.z,0);return true}if(j.t==='man'){const r=S.P[o*11+OKEYS.indexOf(j.tg===undefined?'X':'X')];}const pu=S.P[o*11+1];steer(p,pu.x,pu.z,0.85);return true}
 if((pl.k==='ko'||pl.oP.k==='punt')&&!rm){/* ball in the air on a kick */
  if(p.tm===o){if(j.t==='kicker'){steer(p,p.x,p.z+A*3,0.4);return true}const tx=B.st==='air'?B.tx:B.x,tz=B.st==='air'?B.tz:B.z;const lane=j.L!=null?j.L:0;const w=toW(S,o,pl.los,0,lane*0.7,0);steer(p,lerp(-A*lane*0.6+tx*0.4,tx,clamp(1-Math.abs(A*(tz-p.z))/30,0,1)),tz-A*4,1);return true}
  if(p.role==='KR'||(B.tgt===p.i)){const tx=B.st==='air'?B.tx:B.x,tz=B.st==='air'?B.tz:B.z;steer(p,tx,tz,1,0.5);return true}
  if(j.t==='ret'){const tx=B.st==='air'?B.tx:B.x,tz=B.st==='air'?B.tz:B.z;steer(p,tx,tz,1,0.5);return true}
  /* return team sets a wall then blocks */const kr=S.P[pl.d*11+9];let best=null,bd=1e9;for(let k=0;k<11;k++){const q=S.P[o*11+k];if(q.st||q.engN)continue;const d=hyp(q.x-p.x,q.z-p.z);if(d<bd){bd=d;best=q}}
  if(best){p.bt=best.i;const dx=kr.x-best.x,dz=kr.z-best.z,d=hyp(dx,dz)||1;steer(p,best.x+dx/d*1.2,best.z+dz/d*1.2,bd<6?1:0.6)}return true}
 return false}
/* ---------- moves ---------- */
// Negative spin direction identifies the special jump in network and replay frames.
function cardboardLift(p){
 if(p?.mk!=='spin'||p.md!==-1)return 0;
 const u=clamp(p.mt/.8,0,1);return 12*u*(1-u)
}
function doMove(S,p,k,dir){if(p.st||p.mvc>0||p.mv&&p.mv.k!=='throw')return;const g=S.g;
 const mv={k,t:0,dir:dir||1};p.mv=mv;p.mvc={juke:0.85,spin:1.05,stiff:0.9,dive:9,swat:0.9}[k]||0.8;
 if(p.r.cardboard&&k==='spin')mv.dir=-1;
 if(p.r.cardboard&&k==='juke')p.mvc=.42;
 if(k==='juke'){const f=Math.atan2(p.vx,p.vz)||0;const sp=Math.max(maxSp(p)*0.95,6)*agF(p);const lx=Math.cos(f)*dir,lz=-Math.sin(f)*dir;/* right of travel = (cos f, -sin f) */const fx=Math.sin(f),fz=Math.cos(f);p.vx=lx*sp+fx*sp*0.35;p.vz=lz*sp+fz*sp*0.35;mv.vx=p.vx;mv.vz=p.vz;evt(S,'mv',{p:p.i,m:k})}
 if(k==='dive'){const sp=Math.hypot(p.vx,p.vz);let fx=Math.sin(p.f),fz=Math.cos(p.f);if(sp>0.5){fx=p.vx/sp;fz=p.vz/sp}mv.vx=fx*8.5;mv.vz=fz*8.5;evt(S,'mv',{p:p.i,m:k})}
 if(k==='spin'||k==='stiff'||k==='swat')evt(S,'mv',{p:p.i,m:k})}
/* ---------- physics: integrate, input, engagement ---------- */
function mass(p){return clamp(p.wt||(p.big?295:205),145,395)}
function plant(p){
 const speed=hyp(p.vx,p.vz),want=hyp(p.dvx,p.dvz);
 if(speed<1||want<1||p.mv)return 1;
 const bend=clamp(1-(p.vx*p.dvx+p.vz*p.dvz)/(speed*want),0,1);
 return 1-bend*Math.min(1,speed/8)*clamp(.16+(mass(p)-205)/900-(p.r.elu-65)/500,.08,.36)
}
function physics(S,IN,pre){const g=S.g,pl=g.play;for(const p of S.P)p.hIn=0;
 for(const c of S.cfg.hum){if(c.bot||c.pid<0)continue;const p=S.P[c.pid];const inp=IN[c.id];if(!inp)continue;const ev=inp.ev||{};
  if(pre){/* only defenders may move before the snap */if(p.tm!==pl.d||pl.k==='ko'||g.ph!=='pre')continue}
  if(ev.cfb&&g.ph==='live'&&p.tm===pl.o&&!pl.thrown&&!pl.cfb&&S.B.c!==p.i){pl.cfb={i:p.i,t:pl.t};evt(S,'cfb',{p:p.i})}
  if(S.cfg.lock){}else if(ev.sw&&p.tm!==(carrier(S)||{tm:-1}).tm){switchD(S,c)}
  if(!S.cfg.lock&&ev.selp!=null&&p.tm!==(carrier(S)||{tm:-1}).tm&&p.tm===pl.d){selectD(S,c,ev.selp|0)}
  const q=S.P[c.pid];const mag=hyp(inp.mx||0,inp.mz||0);const car=carrier(S)===q;
  if(!q.st&&!(q.mv&&(q.mv.k==='dive'||q.mv.k==='juke'&&q.mv.t<0.25))){
   if(mag>0.12){let sp=maxSp(q)*(inp.spr&&q.stam>0.05?1.1:0.92);if(q.role==='QB'&&carrier(S)===q&&!pl.scr&&pl.k==='pass')sp*=0.85;q.dvx=inp.mx/Math.max(1,mag)*sp;q.dvz=inp.mz/Math.max(1,mag)*sp;q.hIn=1}
   else if(car&&!(pl.k==='run'&&pl.t<0.6&&q.job&&q.job.t==='carry')&&!autoRet(S,c,q)){q.dvx=q.dvz=0;q.hIn=0}else q.hIn=0;
   if(mag>0.12){(pl.tch=pl.tch||{})[c.id]=1}
   if(inp.spr&&mag>0.12){q.stam=Math.max(0,q.stam-DT*0.16);q.spr=1}else q.spr=0}
  if(g.ph==='live'){
   if(car){if(ev.spin)doMove(S,q,'spin');if(ev.juke)doMove(S,q,'juke',ev.juke);if(ev.stiff)doMove(S,q,'stiff');if(ev.dive)doMove(S,q,'dive')}
   else if(q.tm!==(carrier(S)||{tm:q.tm}).tm||S.B.st==='air'){if(ev.dive)doMove(S,q,'dive');if(ev.spin&&S.B.st==='air')doMove(S,q,'swat')}
   else if(S.B.st==='air'&&S.B.tgt===q.i){if(ev.dive)doMove(S,q,'dive')}
   if(ev.thr&&pl.k==='pass')pl.thrQ=ev.thr;if(pl.thrQ&&pl.k==='pass'&&S.B.st==='held'&&S.B.c===q.i){const tq=pl.thrQ;pl.thrQ=null;const ri=pl.rcv[tq.r];if(ri!=null)throwBall(S,q,ri,tq.pw,tq.sx!=null?{x:+tq.sx,z:+tq.sz}:null)}}}
 for(const p of S.P){
  if(p.st){p.dn-=DT;p.vx*=0.85;p.vz*=0.85;if(p.dn<=0&&g.ph==='live'&&carrier(S)!==p){p.st=0}p.x+=p.vx*DT;p.z+=p.vz*DT;ezWall(p);continue}
  if(!p.spr)p.stam=Math.min(1,p.stam+DT*0.09);
  if(p.mvc>0)p.mvc-=DT;
  if(p.mv){p.mv.t+=DT;const m=p.mv;
   if(m.k==='juke'&&m.t<0.25){p.dvx=m.vx;p.dvz=m.vz}
   if(m.k==='dive'){p.dvx=m.vx*Math.max(0,1-m.t/0.5);p.dvz=m.vz*Math.max(0,1-m.t/0.5);p.vx=p.dvx;p.vz=p.dvz;if(m.t>0.5&&carrier(S)!==p){p.mv=null;p.st=1;p.dn=0.7}}
   if(m.k==='spin'&&!p.r.cardboard){p.dvx*=0.88;p.dvz*=0.88}
   const life={juke:0.4,spin:p.r.cardboard?.8:.5,stiff:0.55,swat:0.55,throw:0.4,kick:0.6}[m.k];if(life&&m.t>life)p.mv=null}
  if(pre&&(g.ph!=='pre'||!p.hIn)){p.dvx=p.dvz=0}
  /* engaged defenders crawl */if(p.engN>0){const b=S.P[p.eng];const dn=p.engN>1?0.07:0.2;p.dvx*=dn;p.dvz*=dn;if(b&&b.job&&g.play&&(g.play.k==='run'||runMode(S,carrier(S)))){const A=g.A[b.tm];const dr=clamp((b.r.blk-p.r.str)/30+0.9+(p.engN>1?0.6:0),0.2,1.8);p.dvz+=A*dr;
     if(g.play.k==='run'&&g.play.oP.run&&b.tm===g.play.o){const hp=g.play.oP.run.p;const hL=hp[hp.length-1][0];const qL=fromW(S,b.tm,g.play.los,g.hash,p.x,p.z).L;const sg=qL>=hL?1:-1;p.dvx+=-A*sg*1.3}}
   p.sh+=DT*(p.shR||0.6);if(p.sh>1.6)shed(S,p)}
  const ac=(p.hIn?15:13)*p.r.acc*(p.mv&&p.mv.k==='juke'?2:1)*(S.cfg.wx?wxTrac(S):1);let ex=p.dvx-p.vx,ez=p.dvz-p.vz;const el=hyp(ex,ez),mx=ac*DT*plant(p);if(S.cfg.wx)wxSlip(S,p,el,hyp(p.vx,p.vz));if(el>mx){ex*=mx/el;ez*=mx/el}p.vx+=ex;p.vz+=ez;
  /* near the end line / sideline: players without the ball brake smoothly instead of running into the wall */if(Math.abs(p.z)>58.6&&p.z*p.vz>0&&S.B.c!==p.i){const k=clamp((60-Math.abs(p.z))/1.4,0,1);p.vz*=k*k;if(p.dvz*p.z>0)p.dvz=p.vz}if(Math.abs(p.x)>HW-1&&p.x*p.vx>0&&S.B.c!==p.i){const k=clamp((HW+0.3-Math.abs(p.x))/1.3,0,1);p.vx*=k*k}
  p.x+=p.vx*DT;p.z+=p.vz*DT;ezWall(p);
  const sp=hyp(p.vx,p.vz);if(p.fq!=null&&sp<1){p.f=angLerp(p.f,p.fq,0.15)}else if(sp>0.6)p.f=angLerp(p.f,Math.atan2(p.vx,p.vz),0.25);p.fq=null;
  p.an+=sp*DT*1.7;p.tkc=Math.max(0,p.tkc-DT);for(const k in p.cool){p.cool[k]-=DT;if(p.cool[k]<=0)delete p.cool[k]}}
 if(g.ph==='live')engage(S);
 /* soft collisions */const P=S.P;for(let i=0;i<22;i++){const a=P[i];if(a.st)continue;for(let j=i+1;j<22;j++){const b=P[j];if(b.st)continue;if(a.eng===j||b.eng===i)continue;const dx=b.x-a.x,dz=b.z-a.z;const d2=dx*dx+dz*dz;if(d2>0.5||d2<1e-6)continue;const d=Math.sqrt(d2),push=(0.71-d)*0.5;const nx=dx/d,nz=dz/d;
  const ca=S.B.c===i&&S.B.st==='held',cb=S.B.c===j&&S.B.st==='held';if((ca||cb)&&a.tm!==b.tm)continue;const ma=mass(a),mb=mass(b),wa=mb/(ma+mb),wb=1-wa;
  const impulse=Math.max(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz)*(a.tm===b.tm?.24:.65);
  a.vx-=nx*impulse*wa;a.vz-=nz*impulse*wa;b.vx+=nx*impulse*wb;b.vz+=nz*impulse*wb;
  a.x-=nx*push*2*wa;a.z-=nz*push*2*wa;b.x+=nx*push*2*wb;b.z+=nz*push*2*wb}}}
function angLerp(a,b,t){let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return a+d*t}
function switchD(S,c){/* SWITCH: every defender is reachable. Order = closest to the ball (or carrier) first, then outward.
   Pre-snap the order is frozen for the play so repeated taps walk through all 11; after the snap the first tap goes to the closest. */
 const g=S.g,B=S.B,pl=g.play;const car=B.st==='held'?S.P[B.c]:null;const fx=car?car.x:B.st==='air'&&B.tx!=null?B.tx:B.x,fz=car?car.z:B.st==='air'&&B.tz!=null?B.tz:B.z;
 const ok=p=>!(p.st&&g.ph==='live')&&!(S.cfg.multi&&mhOther(S,c,p));
 let ord;if(g.ph==='pre'){if(!c.swO||c.swO.pl!==pl){const L=[];for(let k=0;k<11;k++)L.push(S.P[c.tm*11+k]);L.sort((a,b)=>hyp(a.x-fx,a.z-fz)-hyp(b.x-fx,b.z-fz));c.swO={pl,ids:L.map(p=>p.i)}}ord=c.swO.ids.map(i=>S.P[i]).filter(ok)}
 else{ord=[];for(let k=0;k<11;k++){const p=S.P[c.tm*11+k];if(ok(p))ord.push(p)}ord.sort((a,b)=>hyp(a.x-fx,a.z-fz)-hyp(b.x-fx,b.z-fz))}
 if(!ord.length)return;let best;if(g.ph==='pre'){const i=ord.findIndex(p=>p.i===c.pid);best=ord[(i+1)%ord.length]}else best=ord[0].i!==c.pid?ord[0]:ord[1]||ord[0];
 if(best&&best.i!==c.pid){c.pid=best.i;c.dpick=best.k;evt(S,'sw',{p:best.i})}}
/* tap / click a defender to take him (pre-snap or live, my defense only) */
function selectD(S,c,i){const p=S.P[i];if(!p||p.tm!==c.tm||p.st&&S.g.ph==='live'||S.cfg.multi&&mhOther(S,c,p))return;c.pid=p.i;c.dpick=p.k;evt(S,'sw',{p:p.i})}
function engage(S){const g=S.g,pl=g.play;for(const b of S.P){if(b.st||b.eng>=0||b.bt<0)continue;const j=b.job;if(!j)continue;
  const q=S.P[b.bt];if(!q||q.st||q.tm===b.tm||b.cool[q.i]>0)continue;if(S.B.c===q.i&&S.B.st==='held')continue;
  if(hyp(q.x-b.x,q.z-b.z)<1.05){b.eng=q.i;q.engN++;if(q.engN===1){q.eng=b.i;q.sh=0;const df=dF(S,q.tm,[0.8,1,1.18,1.24,1.42])/dF(S,b.tm,[0.9,1,1.18,1.18,1.18]);const runish=pl.k==='run'||runMode(S,carrier(S));
    const ol=/^(LT|LG|C|RG|RT|TE)$/.test(b.role);q.shR=(0.42*(q.r.str/b.r.blk)+0.25*(q.r.spd/7.5))*(runish?0.95:0.6)*df*(0.7+S.rng()*0.6)*(ol?1:b.job&&b.job.t==='stalk'?1.3:2.4);if(ctlOf(S,q))q.shR*=0.8;if(pl.oP&&pl.oP.screen)q.shR*=2.2}evt(S,'hit',{p:q.i,s:0.4})}}}
function shed(S,q){const g=S.g,pl=g.play;for(const b of S.P){if(b.eng===q.i){b.eng=-1;b.cool[q.i]=1.1;b.bt=-1;
  if(!pl.pen&&pl.k!=='ko'&&(S.force.pen==='hold'||!S.force.pen&&S.rng()<(pl.k==='pass'?0.011:0.008))&&b.tm===pl.o){S.force.pen=null;flag(S,'hold',b)}}}
 q.eng=-1;q.engN=0;q.sh=0;q.vx*=1.2;q.vz*=1.2}
/* ---------- tackles ---------- */
function contacts(S){const g=S.g,pl=g.play;const c=carrier(S);if(!c)return;const A=g.A[c.tm];
 if(S.force.tackleNow){S.force.tackleNow=0;c.st=1;c.dn=9;const q=nearestOpp(S,c)[0];if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown&&ylOf(S,pl.o,c.z)<pl.los&&c.tm===pl.o&&q)pl.sack=q.i;evt(S,'tackle',{p:q?q.i:c.i,c:c.i});endPlay(S,'tackle');return}
 for(let k=0;k<11;k++){const q=S.P[opp(c.tm)*11+k];if(q.st&&!(q.mv&&q.mv.k==='dive'))continue;const dv=q.mv&&q.mv.k==='dive';const d=hyp(q.x-c.x,q.z-c.z);if(d>(dv?1.3:0.95)||q.tkc>0)continue;
  if(q.engN&&S.rng()<0.85){q.tkc=0.3;continue}
  /* moves */const front=((q.x-c.x)*c.vx+(q.z-c.z)*c.vz)>0;const m=c.mv;let p=0.86+(q.r.tak-80)/150-(c.r.elu-60)/260-(c.r.str-60)/500;
  const closing=((q.vx-c.vx)*(c.x-q.x)+(q.vz-c.vz)*(c.z-q.z))/Math.max(.1,d);
  p+=clamp((mass(q)-mass(c))/1200+(closing-4)*.007-(front?0:.035),-.13,.10);
  if(m&&m.k==='juke'&&m.t<0.4)p*=0.45*agT(c);if(m&&m.k==='spin'&&m.t<0.5)p*=front?0.5:0.7;if(m&&m.k==='stiff'&&m.t<0.55&&front)p*=0.45+(q.r.str-c.r.str)/300;if(dv)p=Math.min(0.95,p+0.25);if(!front)p*=0.92;
  if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown)p=Math.min(0.95,p+0.18);if(q.engN)p*=0.5;if(c.role==='K'||c.role==='P')p=0.95;
  if(!ctlOf(S,q))p*=dF(S,q.tm,[0.85,1,1.1,1.11,1.13]);if(!ctlOf(S,c))p=Math.min(0.97,p*dF(S,c.tm,[1.06,1,0.96,0.955,0.95]));
  if(c.r.cardboard&&m){
   if(m.k==='spin'&&m.t>.11&&m.t<.69)continue;
   if(m.k==='juke')p*=.06
  }
  q.tkc=0.75;
  if(S.force.noTackle)p=0;
  if(S.rng()<p){if(S.cfg.wx&&wxFumble(S,c)){/* wet ball jarred loose */c.st=1;c.dn=1.8;q.tk=1;hxFumble(S,c,q,(c.x-q.x)/(d||1),(c.z-q.z)/(d||1));return}const impact=hyp(q.vx-c.vx,q.vz-c.vz),share=mass(q)/(mass(q)+mass(c));
   c.vx=lerp(c.vx,q.vx,share)*.63;c.vz=lerp(c.vz,q.vz,share)*.63;
   q.vx=c.vx;q.vz=c.vz;c.st=1;c.dn=9;q.tk=1;evt(S,'tackle',{p:q.i,c:c.i});injHit(S,q,c,impact);
   if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown&&ylOf(S,pl.o,c.z)<pl.los&&c.tm===pl.o){pl.sack=q.i}
   endPlay(S,'tackle');return}
  else{pl.misses=(pl.misses||0)+1;q.st=1;q.dn=m&&m.k==='stiff'?1.0:0.4;q.mv=null;evt(S,'miss',{p:q.i,m:m?m.k:''});if(m&&(m.k==='juke'||m.k==='spin'||m.k==='stiff'))say(S,pickS(S,{juke:['What a juke!','He shakes him out of his cleats!'],spin:['Spin move!','He spins out of the tackle!'],stiff:['Stiff arm!','He plants him with the stiff arm!']}[m.k]));c.vx*=0.85;c.vz*=0.85}}}
/* ---------- end of play and rules ---------- */
function endPlay(S,why){const g=S.g,pl=g.play,B=S.B;if(g.ph==='dead')return;const c=carrier(S);
 /* the ball is dead in the end zone with the carrier in it: that is a touchdown, however he went down */if(c&&(why==='tackle'||why==='oob')&&g.A[c.tm]*c.z>50&&g.A[c.tm]*c.z<=60.5&&Math.abs(c.x)<=HW)why='td';
 let x=B.x,z=B.z;if(c){x=c.x;z=c.z;if(why==='tackle'){/* forward progress */const A=g.A[c.tm];z+=A*0.35}}
 if(why==='oob'&&c){x=clamp(x,-HW,HW)}
 pl.res={why,x,z,c:c?c.i:-1,ct:c?c.tm:-1,long:0};g.ph='dead';g.phT=0;g.clkOn=false;evt(S,'whistle',{why});
 if(why==='td'&&c){pl.res.long=1;g.big=1}
 if(pl.int!=null){pl.res.long=1;pl.res.ri=1}/* interceptions get the instant replay too */
 if(why==='tackle'&&c&&g.A[c.tm]*z<-50&&!(pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg')&&c.tm===pl.o)pl.res.why='safety';
 else if(why==='tackle'&&c&&g.A[c.tm]*z<-50)pl.res.why='tb';
 if(why==='oob'&&c&&g.A[c.tm]*z<-50){pl.res.why=c.tm===pl.o&&pl.k!=='ko'&&pl.oP.k!=='punt'?'safety':'tb'}
 if(intense(S)&&why==='tackle'&&!pl.inj&&!pl.pen&&!g.try&&(pl.k==='run'||pl.k==='pass')&&pl.res.why==='tackle'&&c?.tm===pl.o&&((!g.firstDustup&&!S.cfg.clutch)||S.rng()<.065)){
  g.firstDustup=true;pl.late=true;evt(S,'flag');say(S,'Late contact after the whistle. Officials separate the teams.',1)
 }
 if(intense(S)&&!pl.late&&!pl.inj&&!pl.pen&&c?.tm===pl.o&&['run','pass'].includes(pl.k)&&['tackle','oob'].includes(why)){
  const gain=ylOf(S,pl.o,z)-pl.los;
  if(gain>=25||(!g.hitReplay&&(pl.bigHit||gain<=-5))){
   pl.res.long=1;if(gain<25)g.hitReplay=true
  }
 }
 if(pl.res.why==='safety')pl.res.long=1}
function afterPlay(S){const g=S.g,pl=g.play,r=pl.res,o=pl.o,d=pl.d;const st=g.stats;if(S.cfg.diff>=3&&typeof lgAfter==='function')try{lgAfter(S)}catch(e){}if(S.cfg.hook&&S.cfg.hook.play)try{S.cfg.hook.play(S)}catch(e){}g.big=0;
 if(pl.late){
  const spot=clamp(Math.round(ylOf(S,o,r.z)),1,99),yards=Math.min(15,Math.max(1,Math.floor((100-spot)/2)));
  g.stats[d].pen++;g.yl=Math.min(99,spot+yards);
  if(pl.extraFoul!=null){
   const dist=pl.extraFoul===o?g.yl:100-g.yl;
   g.yl=clamp(g.yl+(pl.extraFoul===o?-1:1)*Math.min(15,Math.max(1,Math.floor(dist/2))),1,99)
  }
  g.down=1;g.togo=Math.min(10,100-g.yl);g.run=false;
  g.stats[o].fd++;g.stats[o][pl.k==='run'?'ry':'py']+=spot-pl.los;
  g.flag={c:'late',txt:pl.extraFoul!=null?'Two dead-ball fouls · First down':'Personal foul · '+yards+' yards · First down'};
  say(S,g.flag.txt,1);if(chkQ(S))return;startCall(S);return
 }
 const los=pl.los;let why=r.why;const spotYl=ylOf(S,o,r.z);const gain=Math.round((spotYl-los)*10)/10;
 const carT=r.ct;const sumYds=Math.round(spotYl-los);
 /* ----- penalties ----- */
 if(pl.pen){const pen=pl.pen,P_=PEN[pen.c];const onOff=pen.tm===o;let yds=P_[1];
  let accept=true;
  if(pen.c==='hold'){if(why==='int'||pl.int!=null||why==='td'&&carT===d||(carT===o&&gain<-10))accept=false}
  if(pen.c==='dpi'){if(why==='td'&&carT===o)accept=false;else if(carT===o&&pl.caught!=null&&gain>15)accept=false}
  if(accept){g.stats[pen.tm].pen++;let nyl;
   if(pen.c==='dpi'){const sp=pl.dpiSpot?ylOf(S,o,pl.dpiSpot.z):los+15;yds=Math.max(1,Math.min(15,Math.round(sp-los)));nyl=los+yds}
   else if(onOff){if(yds>los/2)yds=Math.max(1,Math.floor(los/2));nyl=los-yds}else{const rem=100-los;if(yds>rem/2)yds=Math.max(1,Math.floor(rem/2));nyl=los+yds}
   nyl=clamp(nyl,1,99);const T=team(S,pen.tm);
   let txt='FLAG: '+P_[0]+', '+(onOff?'offense':'defense')+(pen.num?' #'+pen.num:'')+'. '+yds+' yards';
   if(g.try){/* try plays: re-try from the new spot */g.yl=nyl;g.togo=100-nyl;txt+='. Try again.';g.flag={c:pen.c,txt};say(S,txt,1);g.run=false;startCall(S);g.yl=nyl;return}
   if(pl.k==='ko'){/* re-kick */say(S,txt+'. Re-kick.',1);setupKick(S,'ko',o,los-5);return}
   const auto=pen.c==='dpi';const fdGet=!onOff&&(auto||nyl>=los+g.togo);
   g.yl=nyl;if(fdGet){g.down=1;g.togo=Math.min(10,100-nyl);txt+=', automatic first down.';st[o].fd++}else{g.togo=g.togo+(los-nyl);g.togo=Math.max(1,Math.min(g.togo,100-nyl));txt+=', replay '+ord(g.down)+' down.'}
   g.flag={c:pen.c,txt};say(S,txt,1);g.run=false;pl.penDone=1;if(chkQ(S))return;startCall(S);return}
  else{say(S,'Flag on the play, but it is declined.')}}
 g.flag=null;
 /* ----- kicks ----- */
 if(pl.oP&&pl.oP.k==='fg'){if(pl.fgGood){if(g.try){g.sc[o]+=1;addPts(S,o,1);say(S,'The extra point is good.');endTry(S);return}g.sc[o]+=3;addPts(S,o,3);say(S,'It is GOOD! '+Math.round(100-los+17)+' yards. '+team(S,o).c+' adds three.',1);evt(S,'score',{t:o,pts:3});if(g.ot){otNext(S);return}
   if(chkQ(S,'ko',o))return;setupKick(S,'ko',o,35);return}
  if(g.try){say(S,'The extra point is no good!',1);endTry(S);return}
  say(S,'No good! The kick is wide.',1);if(g.ot){otNext(S);return}turnover(S,Math.max(20,100-los));if(chkQ(S))return;startCall(S);return}
 if(why==='td'){const t=carT;g.sc[t]+=6;addPts(S,t,6);const T=team(S,t);evt(S,'score',{t,pts:6});say(S,'TOUCHDOWN '+T.c.toUpperCase()+' '+T.n.toUpperCase()+'!',1);
  if(carT===o&&pl.oP&&pl.oP.k==='pass'&&pl.caught!=null)st[o].py+=Math.round(100-los);else if(carT===o&&pl.k==='run')st[o].ry+=Math.round(100-los);
  if(g.try){/* 2-point conversion */g.sc[t]-=6;addPts(S,t,-6);if(t===o){g.sc[o]+=2;addPts(S,o,2);say(S,'The two-point try is GOOD!',1)}else{g.sc[t]+=2;addPts(S,t,2);say(S,'Defensive two points on the return!',1)}endTry(S);return}
  g.poss=t;g.try=0;g.ph='try';g.phT=0;g.tryT=t;g.play.tdBy=t;evt(S,'try');return}
 if(g.try){/* failed 2-point */say(S,'The two-point try fails.');endTry(S);return}
 if(why==='safety'){const def=opp(carT>=0?carT:o);g.sc[def]+=2;addPts(S,def,2);say(S,'SAFETY! Two points for '+team(S,def).c+'.',1);evt(S,'score',{t:def,pts:2});if(g.ot){otNext(S);return}if(chkQ(S,'ko',carT>=0?carT:o,20))return;setupKick(S,'ko',carT>=0?carT:o,20);return}
 if(why==='tb'){const recv=pl.k==='ko'||pl.oP.k==='punt'?d:carT;say(S,'Touchback.');g.poss=recv;g.yl=pl.k==='ko'?25:20;g.down=1;g.togo=10;g.hash=0;g.run=false;if(g.ot){otNext(S);return}if(chkQ(S))return;startCall(S);return}
 if(pl.k==='ko'||(pl.oP&&pl.oP.k==='punt')){/* return ended */const recv=carT>=0?carT:d;const yl=clamp(ylOf(S,recv,r.z),1,99);
  if(pl.oP.k==='punt'&&!pl.kicked){/* punter tackled */}
  g.poss=recv;g.yl=yl;g.down=1;g.togo=Math.min(10,100-yl);g.hash=clamp(r.x,-HASH,HASH);g.run=why!=='oob';
  if(recv===o&&pl.k==='ko'){say(S,'Onside! The kicking team keeps it.',1)}else if(why==='downed')say(S,'Punt downed at the '+ydTxt(S,recv,yl)+'.');else say(S,(pl.ret!=null?'#'+S.P[pl.ret].num+' brings it back':'Ball spotted')+' to the '+ydTxt(S,recv,yl)+'.');
  if(g.ot){otNext(S);return}if(chkQ(S))return;startCall(S);return}
 if(pl.int!=null||(carT>=0&&carT!==o)){/* interception return */const yl=clamp(ylOf(S,carT,r.z),1,99);g.poss=carT;g.yl=yl;g.down=1;g.togo=Math.min(10,100-yl);g.hash=clamp(r.x,-HASH,HASH);g.run=false;say(S,team(S,carT).c+' takes over at the '+ydTxt(S,carT,yl)+'.');if(g.ot){otNext(S);return}if(chkQ(S))return;startCall(S);return}
 if(pl.k==='kneel'){g.run=true}
 /* ----- scrimmage result ----- */
 let nyl=los;g.run=false;
 if(why==='inc'){say(S,pl.inc==='pbu'?'Broken up! Incomplete.':pl.inc==='drop'?'Dropped! Incomplete.':'Incomplete.')}
 else{nyl=clamp(spotYl,0.5,99.5);g.run=why!=='oob';const yd=Math.round(nyl-los);
  if(pl.sack!=null){st[o].sk++;st[d].skD=(st[d].skD||0)+1;st[o].py+=yd;say(S,'SACKED by #'+S.P[pl.sack].num+'! Loss of '+Math.abs(yd)+'.',1);evt(S,'sack')}
  else if(pl.caught!=null){st[o].py+=yd;say(S,pN(S,S.P[pl.caught])+' '+(yd>=0?'picks up '+yd:'loses '+(-yd))+(Math.abs(yd)===1?' yard.':' yards.'))}
  else if(pl.k!=='kneel'){st[o].ry+=yd;if(r.c>=0)say(S,pN(S,S.P[r.c])+(yd>0?' runs for '+yd:yd===0?' is stopped for no gain':' is dropped for a loss of '+(-yd))+(Math.abs(yd)===1?' yard.':yd===0?'.':' yards.'))}}
 nyl=Math.round(nyl*2)/2;g.hash=clamp(r.x,-HASH,HASH);
 if(nyl>=los+g.togo-0.01){g.down=1;g.yl=Math.max(1,Math.floor(nyl));g.togo=Math.min(10,100-g.yl);st[o].fd++;say(S,'First down!');evt(S,'fd')}
 else{g.yl=Math.max(1,Math.floor(nyl+0.001));g.togo=Math.max(1,Math.ceil(los+g.togo-g.yl));g.down++;
  if(g.down>4){say(S,'Turnover on downs!',1);if(g.ot){otNext(S);return}turnover(S,100-g.yl);if(chkQ(S))return;startCall(S);return}}
 if(chkQ(S))return;startCall(S)}
function ord(n){return['','1st','2nd','3rd','4th'][n]||n+'th'}
function addPts(S,t,n){const qi=Math.min(4,S.g.ot?4:S.g.q-1);S.g.stats[t].pts[qi]+=n}
function turnover(S,yl){const g=S.g;g.poss=opp(g.poss);g.yl=clamp(Math.round(yl),1,99);g.down=1;g.togo=Math.min(10,100-g.yl);g.run=false}
function endTry(S){const g=S.g;const t=g.tryT!=null?g.tryT:g.poss;g.try=0;g.tryT=null;if(g.ot){otNext(S);return}if(chkQ(S,'ko',t))return;setupKick(S,'ko',t,35)}
/* quarter clock check after a play: returns true if the quarter ended */
function chkQ(S,nextK,kt,kyl){const g=S.g;if(g.ot)return false;if(g.clk>0.01)return false;g.ph='qend';g.phT=0;g.qNext={k:nextK,kt,yl:kyl||35};say(S,g.q===2?'That will do it for the first half.':g.q===4?'That is the end of regulation.':'End of the '+ord(g.q)+' quarter.',1);evt(S,'qend',{q:g.q});return true}
function nextQuarter(S){const g=S.g;const nq=g.qNext||{};g.qNext=null;
 if(g.q===2){g.q=3;g.clk=S.cfg.qlen;g.A=[-g.A[0],-g.A[1]];g.ph='half';g.phT=0;evt(S,'half');return}
 if(g.q>=4){if(g.sc[0]===g.sc[1]){startOT(S);return}endGame(S);return}
 g.q++;g.clk=S.cfg.qlen;if(nq.k==='ko'){setupKick(S,'ko',nq.kt,nq.yl||35);return}startCall(S)}
function afterHalf(S){const g=S.g;if(g.ph!=='half')return;setupKick(S,'ko',0,35);say(S,'Second half under way.')}
function startOT(S){const g=S.g;g.ot=1;g.q=5;g.otFirst=1;g.otI=0;g.clk=0;say(S,'We are going to OVERTIME! Each team gets the ball at the 25.',1);evt(S,'ot');otPoss(S)}
function otPoss(S){const g=S.g;const t=g.otI===0?g.otFirst:opp(g.otFirst);g.poss=t;g.hash=0;g.down=1;g.run=false;
 if(g.ot>=3){g.yl=97;g.togo=3;g.try=2;g.tryT=t;say(S,ord(g.ot)+' overtime: two-point shootout, '+team(S,t).c+' goes.');startCall(S);return}
 g.try=0;g.yl=75;g.togo=10;say(S,team(S,t).c+' ball at the 25.');startCall(S)}
function otNext(S){const g=S.g;g.try=0;g.tryT=null;if(g.otI===0){g.otI=1;otPoss(S);return}
 if(g.sc[0]!==g.sc[1]){endGame(S);return}g.ot++;g.otFirst=opp(g.otFirst);g.otI=0;evt(S,'ot');say(S,'Still tied. On to overtime number '+g.ot+'.',1);otPoss(S)}
function endGame(S){if(S.cfg.rtg&&typeof rtgEnd==='function')rtgEnd(S);const g=S.g;g.ph='end';g.phT=0;g.over=1;const w=g.sc[0]>g.sc[1]?0:g.sc[1]>g.sc[0]?1:-1;g.res={w};evt(S,'end',{w});say(S,w<0?'It ends in a tie.':'Final: '+team(S,w).c+' '+team(S,w).n+' wins it '+Math.max(g.sc[0],g.sc[1])+' to '+Math.min(g.sc[0],g.sc[1])+'!',1)}
/* ================= RENDER (reads a sim state or a network snapshot) ================= */
function cTex(w,h,dr){const c=document.createElement('canvas');c.width=w;c.height=h;dr(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t}
function logoDraw(x,T,cx,cy,R){if(T&&T.ftT){ftPaintLogo(x,T.ftT,cx,cy,R);return}if(T.cl&&clDraw(x,T,cx,cy,R))return;if(T.ms&&mascotDraw(x,T,cx,cy,R))return;/* original collegiate letter marks on the fictional city initials */const L=String(T.lg[1]||T.c[0]).slice(0,2);x.save();x.translate(cx,cy);x.lineJoin='miter';x.miterLimit=3;x.textAlign='center';x.textBaseline='middle';
 const two=L.length>1,fs=Math.round(R*(two?1.5:1.95));x.font='900 '+fs+'px "Rockwell","Roboto Slab","Georgia","Times New Roman",serif';
 const dark=shade(T.p,-55),glyph=(ch,ox,oy)=>{x.lineWidth=R*.34;x.strokeStyle=dark;x.strokeText(ch,ox,oy);x.lineWidth=R*.2;x.strokeStyle=T.s;x.strokeText(ch,ox,oy);x.fillStyle=T.p;x.fillText(ch,ox,oy)};
 const sx=Math.min(1,(R*1.9)/Math.max(1,x.measureText(L).width*(two?.78:1)));x.scale(sx,1);
 if(two){const w=x.measureText(L[0]).width*.36;glyph(L[0],-w,-R*.12);glyph(L[1],w,R*.2);x.save();x.beginPath();x.rect(-w*2.2,-R*1.2,w*2.2,R*.95);x.clip();glyph(L[0],-w,-R*.12);x.restore()}
 else{x.shadowColor='rgba(0,0,0,.35)';x.shadowOffsetY=R*.06;x.shadowBlur=R*.08;glyph(L,0,R*.06)}
 x.restore()}
function logoSVG(T,sz){if(T&&T.ftT)return `<img src="${ftLogoURL(T.ftT,sz<=34?48:96)}" width="${sz}" height="${sz}" alt="" style="display:block">`;const c=document.createElement('canvas');c.width=c.height=96;logoDraw(c.getContext('2d'),T,48,48,40);return `<img src="${c.toDataURL()}" width="${sz}" height="${sz}" alt="" style="display:block">`}
function mkView(cv,cfg){const T3=THREE,V=T3.Vector3;const R=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(2,devicePixelRatio||1));if(T3.SRGBColorSpace)R.outputColorSpace=T3.SRGBColorSpace;
 const SC=new T3.Scene;const TM=[TEAMS[cfg.t[0]],TEAMS[cfg.t[1]]];if(cfg.custom)cfg.custom.forEach((c,i)=>{if(c)TM[i]=c});
 SC.background=cTex(4,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b2c5c');gr.addColorStop(.55,'#5d7fc4');gr.addColorStop(1,'#f2b37a');x.fillStyle=gr;x.fillRect(0,0,w,h)});
 SC.fog=new T3.Fog(0x8fa5cf,160,330);
 const CAM=new T3.PerspectiveCamera(58,1,0.3,900);CAM.position.set(0,12,-30);
 SC.add(new T3.HemisphereLight(0xeef4ff,0x47703a,1.25));const sun=new T3.DirectionalLight(0xfff0dc,1.35);sun.position.set(-40,80,-30);SC.add(sun);
 const M=(c,o)=>new T3.MeshLambertMaterial(Object.assign({color:c},o||{}));
 const box=(p,m,x,y,z,a,b,d)=>{const o=new T3.Mesh(new T3.BoxGeometry(a,b,d),m);o.position.set(x,y,z);p.add(o);return o};
 const cyl=(p,m,x,y,z,r1,r2,h,seg)=>{const o=new T3.Mesh(new T3.CylinderGeometry(r1,r2,h,seg||12),m);o.position.set(x,y,z);p.add(o);return o};
 /* ---- field ---- */
 const PX=16,FW=60,FL=128;
 const fieldTex=cTex(FW*PX,FL*PX,(x,w,h)=>{const Y=z=>(z+FL/2)*PX,X=xx=>(xx+FW/2)*PX;
  x.fillStyle='#3f8f3a';x.fillRect(0,0,w,h);for(let i=-10;i<10;i++){x.fillStyle=TM[0].a==='BSU'?(i%2?'#1553b1':'#10459b'):(i%2?'#469c40':'#3c8a37');x.fillRect(X(-HW),Y(i*5),HW*2*PX,5*PX)}
  /* Home field */[[-1,TM[0]],[1,TM[0]]].forEach(([s,T])=>{const z0=s>0?50:-60;x.fillStyle=T.p;x.fillRect(X(-HW),Y(z0),HW*2*PX,10*PX);x.save();x.translate(X(0),Y(z0+5));x.rotate(s>0?PI:0);x.font='900 '+(6.2*PX)+'px "Baloo 2",Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=PX*.5;x.strokeStyle=T.s;x.fillStyle='#fff';if(T.a==='TENN'||T.a==='UK'){
    for(let j=0;j<4;j++)for(let i=0;i<22;i++)if((i+j)%2===0)x.fillRect((i-11)*HW*PX/11,(j-2)*2.5*PX,HW*PX/11,2.5*PX);
    x.restore();return;
   }
   const tx=(s>0?T.c:T.n).toUpperCase();const sc=Math.min(1,(HW*1.8*PX)/x.measureText(tx).width);x.scale(sc,1);x.strokeText(tx,0,0);x.fillText(tx,0,0);x.restore()});
  x.fillStyle='#fff';const ln=(z,wd)=>x.fillRect(X(-HW),Y(z)-wd*PX/2,HW*2*PX,wd*PX);
  for(let yl=0;yl<=100;yl+=5)ln(yl-50,yl%50===0?0.3:0.18);ln(-60,0.3);ln(60,0.3);
  x.fillRect(X(-HW)-0.3*PX,Y(-60),0.45*PX,120*PX);x.fillRect(X(HW)-0.15*PX,Y(-60),0.45*PX,120*PX);
  for(let yl=1;yl<100;yl++){if(yl%5===0)continue;const z=yl-50;[[-HW+0.3,0.7],[HW-1,0.7],[-HASH-0.35,0.7],[HASH-0.35,0.7]].forEach(([xx,l])=>x.fillRect(X(xx),Y(z)-0.07*PX,l*PX,0.14*PX))}
  x.font='900 '+(2.1*PX)+'px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';
  for(let yl=10;yl<=90;yl+=10){const n=yl>50?100-yl:yl,z=yl-50;[[-HW+9,1],[HW-9,-1]].forEach(([xx,s])=>{x.save();x.translate(X(xx),Y(z));x.rotate(s>0?PI/2:-PI/2);x.fillText(String(n).split('').join(' '),0,0);if(n!==50){const dir=(z<0?-1:1)*s;x.beginPath();const ax=-dir*2.9*PX;x.moveTo(ax,0);x.lineTo(ax+dir*0.75*PX,-0.4*PX);x.lineTo(ax+dir*0.75*PX,0.4*PX);x.fill()}x.restore()})}
  /* midfield logo */logoDraw(x,TM[0],X(0),Y(0),5.2*PX);
  /* 2-yard try marks */x.fillRect(X(-0.5),Y(47)-0.1*PX,PX,0.2*PX);x.fillRect(X(-0.5),Y(-47)-0.1*PX,PX,0.2*PX)});
 const fld=new T3.Mesh(new T3.PlaneGeometry(FW,FL),new T3.MeshLambertMaterial({map:fieldTex}));fld.rotation.x=-PI/2;SC.add(fld);
 const apron=new T3.Mesh(new T3.PlaneGeometry(110,190),M(0x2f6b2c));apron.rotation.x=-PI/2;apron.position.y=-0.02;SC.add(apron);
 /* sideline team areas */[[-1,TM[0]],[1,TM[1]]].forEach(([s,T])=>{const a=new T3.Mesh(new T3.PlaneGeometry(4.5,40),M(new T3.Color(T.p).lerp(new T3.Color(0x222222),.3)));a.rotation.x=-PI/2;a.position.set(s*(HW+5),0.01,0);SC.add(a);
  for(let i=0;i<4;i++)box(SC,M(0x555c66),s*(HW+7.2),0.35,-12+i*8,0.8,0.7,6)});
 /* goal posts + pylons */const ylw=M(0xffd21a);const posts=[];[60,-60].forEach(z=>{const s=Math.sign(z);const g=new T3.Group;SC.add(g);posts.push([g,z]);cyl(g,ylw,0,2,z+s*1.8,0.14,0.14,4,8);cyl(g,ylw,0,4.2,z+s*0.9,0.12,0.12,0.4,8).rotation.x=PI/2;box(g,ylw,0,4.2,z+s*0.05,0.2,0.2,1.8).rotation.x=0;const cb=cyl(g,ylw,0,3.33,z,0.1,0.1,6.17,8);cb.rotation.z=PI/2;cyl(g,ylw,-3.08,3.33+4.2,z,0.09,0.09,8.4,8);cyl(g,ylw,3.08,3.33+4.2,z,0.09,0.09,8.4,8);
  const pad=cyl(g,M(TM[s>0?0:1].p),0,1.2,z+s*1.8,0.26,0.26,2.4,10)});
 const orng=M(0xff6d00);[[-HW,50],[HW,50],[-HW,60],[HW,60],[-HW,-50],[HW,-50],[-HW,-60],[HW,-60]].forEach(([xx,z])=>box(SC,orng,xx,0.25,z,0.25,0.5,0.25));
 /* ---- stadium bowl ---- */
 const concrete=M(0x9aa1ad),seatA=M(new T3.Color(TM[0].p).lerp(new T3.Color(0x333a44),.45)),seatB=M(0x59606c);
 const FANS=[];const ROWS=clamp(Math.round((TM[0].ftT?.stadium?.cap||70000)/5600),9,18),RH=1.25,RD=1.9;
 const side=(sx)=>{for(let r=0;r<ROWS;r++){const y=0.9+r*RH,x=sx*(HW+11+r*RD);box(SC,r%4===3?seatB:concrete,x,y/2,0,RD,y,138);for(let i=-62;i<=62;i+=1.05){if(Math.random()<0.04)continue;FANS.push([x-sx*0.2,y+0.45,i+(Math.random()-.5)*0.2,sx>0?1:0])}}
  /* upper rim + light towers */box(SC,M(0x2b3038),sx*(HW+11+ROWS*RD+1),ROWS*RH/2+4,0,2,ROWS*RH+8,140);
  [-48,48].forEach(z=>{const tx=sx*(HW+11+ROWS*RD+2.5);cyl(SC,M(0x4a4f58),tx,22,z,0.5,0.7,44,8);const pnl=box(SC,new T3.MeshBasicMaterial({color:0xfffbe8}),tx-sx*0.6,44,z,0.4,4,9);pnl.rotation.z=sx*0.35})};
 side(-1);side(1);
 const endS=(sz)=>{for(let r=0;r<10;r++){const y=0.9+r*RH,z=sz*(66+r*RD);box(SC,r%4===3?seatB:concrete,0,y/2,z,96,y,RD);for(let i=-46;i<=46;i+=1.05){if(Math.random()<0.05)continue;FANS.push([i+(Math.random()-.5)*0.2,y+0.45,z-sz*0.2,2])}}};
 endS(-1);endS(1);
 /* corners fill */[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{box(SC,concrete,sx*(HW+28),6,sz*76,26,12,20)});
 /* crowd: instanced bodies + heads, bobbing in the vertex shader (cheap) */
 const crowdU={uT:{value:0},uA:{value:0.12}};
 const bob=m=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=crowdU.uT;sh.uniforms.uA=crowdU.uA;sh.vertexShader='uniform float uT;uniform float uA;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=float(gl_InstanceID)*1.731;transformed.y+=max(0.0,sin(uT*(5.0+mod(ph,3.0))+ph))*uA*(1.0+mod(ph,2.0));')};return m};
 const nF=FANS.length;const body=new T3.InstancedMesh(new T3.BoxGeometry(0.62,0.85,0.5),bob(M(0xffffff)),nF),head=new T3.InstancedMesh(new T3.SphereGeometry(0.24,8,6),bob(M(0xffffff)),nF);
 const mtx=new T3.Matrix4(),col=new T3.Color();const SK=[0xf1c9a5,0xd9a47a,0xa8714a,0x6e4a2f,0xffdcbf];const MIX=['#ffffff','#e9e9e9','#222222'];
 for(let i=0;i<nF;i++){const f=FANS[i];mtx.makeTranslation(f[0],f[1],f[2]);body.setMatrixAt(i,mtx);mtx.makeTranslation(f[0],f[1]+0.62,f[2]);head.setMatrixAt(i,mtx);
  const r=Math.random();const home=f[3]===1&&f[2]<-25?0.12:0.84;const T=r<home?TM[0]:r<0.9?TM[1]:null;col.set(T?(Math.random()<0.7?T.p:T.s):MIX[(Math.random()*3)|0]);body.setColorAt(i,col);col.set(SK[(Math.random()*SK.length)|0]);head.setColorAt(i,col)}
 SC.add(body);SC.add(head);
 /* the band: a block in the near end-zone stands, uniforms in home colours */
 const band=new T3.Group;SC.add(band);const bU=M(0xffffff),bH=M(TM[0].p),brass=M(0xe0b84a);const BANDM=[];
 for(let i=0;i<8;i++)for(let r=0;r<3;r++){const g=new T3.Group;g.position.set(-8+i*2.2,0.9+r*RH+0.45,-(66+r*RD)+0.2);band.add(g);box(g,bU,0,0,0,0.62,0.9,0.5);box(g,bH,0,0.65,0,0.5,0.5,0.5);box(g,bU,0,0.98,0,0.12,0.25,0.12);const h=new T3.Mesh(new T3.TorusGeometry(0.3,0.08,6,12),brass);h.position.set(0.25,0.3,0.32);g.add(h);BANDM.push(g)}
 /* scoreboards above both end stands */
 let sbKey='';const sbTex=cTex(512,256,()=>{});const sbMat=new T3.MeshBasicMaterial({map:sbTex});
 const SBG=[];[-1,1].forEach(sz=>{const g=new T3.Group;SBG.push(g);g.position.set(0,24,sz*(66+10*RD+3));g.rotation.y=sz>0?PI:0;SC.add(g);box(g,M(0x1d2027),0,0,0,30,15.5,1);const s=new T3.Mesh(new T3.PlaneGeometry(28.5,14),sbMat);s.position.z=0.55;g.add(s);cyl(g,M(0x30343c),-10,-14,0,0.6,0.6,14);cyl(g,M(0x30343c),10,-14,0,0.6,0.6,14)});
 // Home-color fascia, glass suites and a segmented upper canopy.
 const ribbon=cTex(2048,96,(x,w,h)=>{
  x.fillStyle=TM[0].p;x.fillRect(0,0,w,h);
  x.fillStyle=TM[0].s;x.fillRect(0,0,w,7);x.fillRect(0,h-7,w,7);
  x.fillStyle='#fff';x.font='900 58px system-ui';x.textAlign='center';x.textBaseline='middle';
  for(let i=0;i<4;i++)x.fillText((i%2?TM[0].c:TM[0].n).toUpperCase(),256+i*512,45,480)
 });
 const fascia=new T3.MeshBasicMaterial({map:ribbon});
 const steel=M(0x293442),trim=M(TM[0].p),windows=new T3.MeshPhongMaterial({color:0x436078,shininess:85});
 for(const dir of [-1,1]){
  const h=ROWS*RH,bx=HW+11+ROWS*RD;
  const panel=new T3.Mesh(new T3.PlaneGeometry(132,3.6),fascia);
  panel.rotation.y=-dir*PI/2;panel.position.set(dir*(bx-.24),h+2,0);SC.add(panel);
  box(SC,windows,dir*bx,h+5.7,0,1.4,3.4,124);
  for(let k=-60;k<=60;k+=10)box(SC,steel,dir*(bx-.8),h+5.7,k,.45,3.7,.34);
  box(SC,trim,dir*(bx-2),h+8.35,0,ROWS*.67,.65,137);
  box(SC,steel,dir*(bx-2),h+7.9,0,ROWS*.67,.28,137);
  const end=new T3.Mesh(new T3.PlaneGeometry(85,2.4),fascia);
  end.rotation.y=dir>0?PI:0;end.position.set(0,14,dir*85);SC.add(end);
 }
 const venue=TM[0].ftT?.stadium?.name;
 if(venue){
  const sign=cTex(1024,96,(x,w,h)=>{
   x.fillStyle=TM[0].p;x.fillRect(0,0,w,h);x.fillStyle=TM[0].s;x.fillRect(0,h-7,w,7);
   x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 64px Nunito, sans-serif';
   x.fillText(venue.toUpperCase(),w/2,46,w-32);
  });
  const mat=new T3.MeshBasicMaterial({map:sign});
  for(const board of SBG){const plate=new T3.Mesh(new T3.PlaneGeometry(30,2.8),mat);plate.position.set(0,9,.55);board.add(plate)}
 }
 function drawSB(g){const k=[g.sc[0],g.sc[1],g.q,Math.ceil(g.clk),g.down,g.togo,g.ot].join(',');if(k===sbKey)return;sbKey=k;const c=sbTex.image,x=c.getContext('2d');x.fillStyle='#0b0d12';x.fillRect(0,0,512,256);
  [0,1].forEach(i=>{const T=TM[i];const X=i?384:128;x.fillStyle=T.p;x.fillRect(X-118,14,236,56);x.fillStyle='#fff';x.font='900 38px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(T.c.toUpperCase(),X,44,222);x.fillStyle='#ffd54a';x.font='900 96px Nunito,Arial Black,monospace';x.fillText(String(g.sc[i]),X,138)});
  x.fillStyle='#ff5252';x.font='900 40px Nunito,monospace';x.textAlign='center';x.fillText(g.ot?'OT'+(g.ot>1?g.ot:''):'Q'+Math.min(4,g.q),256,110);x.fillStyle='#fff';x.font='900 46px Nunito,monospace';x.fillText(g.ot?'--':fmtClk(g.clk),256,160);
  x.fillStyle='#9ad0ff';x.font='800 30px Nunito,monospace';x.fillText(ord(g.down)+' & '+(g.togo>=100-g.yl?'Goal':g.togo),256,222);sbTex.needsUpdate=true}
 /* ---- line of scrimmage / first-down / ball spot ---- */
 const losM=new T3.Mesh(new T3.PlaneGeometry(HW*2,0.28),new T3.MeshBasicMaterial({color:0x2f7bff,transparent:true,opacity:.85,depthWrite:false}));losM.rotation.x=-PI/2;losM.position.y=0.03;SC.add(losM);
 const fdM=new T3.Mesh(new T3.PlaneGeometry(HW*2,0.28),new T3.MeshBasicMaterial({color:0xffe600,transparent:true,opacity:.9,depthWrite:false}));fdM.rotation.x=-PI/2;fdM.position.y=0.035;SC.add(fdM);
 /* ---- players ---- */
 const GEO={leg:new T3.BoxGeometry(0.3,0.92,0.32),torso:new T3.BoxGeometry(0.78,0.72,0.46),pads:new T3.BoxGeometry(1.0,0.3,0.58),arm:new T3.BoxGeometry(0.22,0.72,0.22),helm:new T3.SphereGeometry(0.36,16,12),mask:new T3.TorusGeometry(0.2,0.035,5,10,PI),num:new T3.PlaneGeometry(0.56,0.5),shadow:new T3.CircleGeometry(0.62,16),hand:new T3.SphereGeometry(0.11,6,5),stripe:new T3.BoxGeometry(0.1,0.1,0.75)};
 const shadowM=new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
 const numCache={};const numTex=(tm,n)=>{const k=tm+'-'+n;if(numCache[k])return numCache[k];const T=TM[tm];const t=cTex(128,112,(x,w,h)=>{x.font='900 96px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle=grCols(T,tm).jer;x.fillStyle=tm===1&&T.ftT?.badge?T.p:T.jn||'#ffffff';x.strokeText(String(n),w/2,h/2+6);x.fillText(String(n),w/2,h/2+6)});return numCache[k]=new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})};
 const PM=[];for(let tm=0;tm<2;tm++){const T=TM[tm],badgeCache={};const jer=M(grCols(T,tm).jer),pant=M(T.pt||(tm===0?T.s:'#f4f4f4')),helm=new T3.MeshPhongMaterial({color:T.h,shininess:80,specular:0x666666}),mask=M(0xdddddd),skin=M(0x8d5a3b),sock=M(T.p),glove=M(0xf5f5f5),str=M(T.s);
  for(let k=0;k<11;k++){const g=new T3.Group;SC.add(g);const body=new T3.Group;g.add(body);
   const hip=new T3.Group;hip.position.y=1.0;body.add(hip);
   const lL=new T3.Group,lR=new T3.Group;lL.position.set(-0.18,0,0);lR.position.set(0.18,0,0);hip.add(lL);hip.add(lR);[lL,lR].forEach(l=>{const m=new T3.Mesh(GEO.leg,pant);m.position.y=-0.46;l.add(m);const s=new T3.Mesh(new T3.BoxGeometry(0.31,0.3,0.33),sock);s.position.y=-0.78;l.add(s)});
   const tor=new T3.Group;tor.position.y=1.0;body.add(tor);const tm_=new T3.Mesh(GEO.torso,jer);tm_.position.y=0.38;tor.add(tm_);const pd=new T3.Mesh(GEO.pads,jer);pd.position.y=0.78;tor.add(pd);
   const nF=new T3.Mesh(GEO.num,null),nB=new T3.Mesh(GEO.num,null);nF.position.set(0,0.42,0.235);nB.position.set(0,0.48,-0.235);nB.rotation.y=PI;tor.add(nF);tor.add(nB);
   const aL=new T3.Group,aR=new T3.Group;aL.position.set(-0.52,0.8,0);aR.position.set(0.52,0.8,0);tor.add(aL);tor.add(aR);[aL,aR].forEach(a=>{const m=new T3.Mesh(GEO.arm,jer);m.position.y=-0.32;a.add(m);const h=new T3.Mesh(GEO.hand,glove);h.position.y=-0.72;a.add(h)});
   const hd=new T3.Group;hd.position.y=1.24;tor.add(hd);const hm=new T3.Mesh(GEO.helm,helm);hm.scale.set(1,0.95,1.08);hd.add(hm);const sp=new T3.Mesh(GEO.stripe,str);sp.position.set(0,0.33,0);hd.add(sp);const fm=new T3.Mesh(GEO.mask,mask);fm.position.set(0,-0.08,0.3);fm.rotation.set(PI/2+0.5,0,PI);hd.add(fm);const fm2=fm.clone();fm2.scale.set(0.85,0.85,0.85);fm2.position.y=-0.15;hd.add(fm2);
   const sh=new T3.Mesh(GEO.shadow,shadowM);sh.rotation.x=-PI/2;sh.position.y=0.02;SC.add(sh);
   PM.push({badgeCache,g,body,hip,lL,lR,tor,aL,aR,hd,nF,nB,sh,num:-1,spin:0,fall:0,px:0,pz:0})}}
 /* ball */const ballG=new T3.Group;SC.add(ballG);const bm=new T3.Mesh(new T3.SphereGeometry(0.17,14,10),M(0x7a3b16));bm.scale.set(1,1,1.65);ballG.add(bm);const lace=box(ballG,M(0xffffff),0,0.16,0,0.05,0.02,0.22);const bSh=new T3.Mesh(GEO.shadow,shadowM);bSh.scale.set(0.35,0.35,0.35);bSh.rotation.x=-PI/2;SC.add(bSh);
 /* target ring for passes / kicks */const ring=new T3.Mesh(new T3.RingGeometry(0.7,0.95,24),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=0.05;SC.add(ring);
 const meR=new T3.Mesh(new T3.RingGeometry(0.75,0.98,28),new T3.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.95,depthWrite:false}));meR.rotation.x=-PI/2;meR.position.y=0.04;SC.add(meR);
 const aimL=new T3.Mesh(new T3.PlaneGeometry(0.3,14),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));aimL.rotation.x=-PI/2;aimL.position.y=0.05;SC.add(aimL);
 /* flag */const flagM=new T3.Mesh(new T3.BoxGeometry(0.4,0.06,0.4),M(0xffe600));SC.add(flagM);flagM.visible=false;
 const resize=()=>{const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()};resize();
 const cam={p:new V(0,14,-40),l:new V(0,0,0),mode:''};
 let tAcc=0;
 // The broadcast cutaways use the current teams' colors and the game camera.
 let extras;
 function broadcastExtras(st){
  const g=st.g,pl=g.play||{},dead=g.ph==='dead',late=dead&&pl.late;
  const resting=(g.inj||[]).find(i=>i.seated),t=g.phT;
  if(!extras&&!late&&!resting&&!(dead&&pl.medical)&&g.walk==null)return;
  if(!extras){
   const root=()=>{const group=new T3.Group();SC.add(group);return group};
   const officials=root(),family=root(),chair=root(),gate=root();
   const dark=M(0x162234),skin=M(0xaa694c),white=M(0xffffff),metal=M(0xc5cddd);
   function person(group,x,z,shirt,sit=false){
    const a=new T3.Group();group.add(a);a.position.set(x,sit?-.25:0,z);
    cyl(a,shirt,0,1.1,0,.31,.245,.77,10);
    const head=new T3.Mesh(new T3.SphereGeometry(.225,10,8),skin);a.add(head);head.position.y=1.73;
    cyl(a,dark,0,1.89,0,.19,.236,.14,10);
    for(const s of [-1,1]){
     box(a,dark,s*.14,sit?.75:.38,sit?.19:0,.22,sit?.23:.77,sit?.58:.25);
     if(sit)box(a,dark,s*.14,.53,.42,.2,.51,.19);
     box(a,shirt,s*.32,1.27,.2,.15,.54,.16).rotation.x=-.85;
     box(a,skin,s*.32,1.31,.47,.14,.38,.15).rotation.x=.65;
     box(a,dark,s*.08,1.76,.208,.035,.03,.018)
    }
    return a
   }
   const jersey=M(TM[0].p);
   person(chair,0,0,jersey,true);box(chair,dark,0,.58,0,.78,.09,.72);box(chair,dark,0,.93,-.34,.76,.74,.09);
   for(const s of [-1,1]){
    cyl(chair,dark,s*.41,.41,0,.41,.41,.06,18).rotation.z=PI/2;
    cyl(chair,metal,s*.45,.41,0,.32,.32,.03,18).rotation.z=PI/2;
    cyl(chair,dark,s*.31,.13,.58,.13,.13,.1,10).rotation.z=PI/2;
    const ref=person(officials,0,s*1.25,white);ref.rotation.y=s>0?PI:0;
    for(let j=-2;j<=2;j++)box(ref,dark,j*.107,1.12,.28,.054,.72,.05);
    const fan=person(family,s*.49,0,s===1?jersey:dark);fan.rotation.y=-s*.35;fan.rotation.x=.16;
    box(gate,dark,s*4,2.4,0,1,4.8,5);
    box(gate,jersey,s*3.5,2.4,-2.5,.25,4.8,.25)
   }
   box(gate,dark,0,4.94,0,9,.5,5);box(gate,jersey,0,4.7,-2.52,7,.2,.2);
   gate.position.z=64;
   for(let i=-3;i<=3;i++)box(gate,new T3.MeshBasicMaterial({color:0xffedc1}),i,4.45,-2.57,.68,.13,.1);family.position.set(0,4.7,-72);
   extras={officials,family,chair,gate,jersey}
  }
  const {officials,family,chair,gate,jersey}=extras;
  gate.visible=g.walk!=null;officials.visible=!!late;
  sun.intensity=g.walk==null?1.35:.28+1.07*clamp((g.walk-1.9)*1.4,0,1);
  family.visible=!!(dead&&pl.medical&&t>2&&t<3.35);
  chair.visible=!!resting&&g.walk==null;
  if(resting){chair.position.set(resting.tm?30:-30,0,4);chair.rotation.y=resting.tm?-PI/2:PI/2;jersey.color.set(TM[resting.tm].p)}
  if(late){
   const {x,z}=pl.res,u=clamp(t/1.25,0,1),gap=clamp((t-1.6)/1.4,0,1);
   officials.position.set(x,0,z);officials.scale.y=.97+.03*Math.sin(8*t);
   for(const side of [0,1]){
    const dir=side?1:-1;
    const near=st.P.filter(a=>a.tm===side&&!a.st).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z)).slice(0,3);
    near.forEach((a,i)=>{
     const m=PM[a.i];m.g.position.set(lerp(a.x,x+dir*(1.05+gap*1.6),u),0,lerp(a.z,z+(i-1)*1.32,u));
     m.sh.position.set(m.g.position.x,.02,m.g.position.z);m.g.rotation.y=-dir*PI/2;
     m.aR.rotation.x=-u*(1-gap)*(1.25+.32*Math.sin(9*t+i));m.aL.rotation.x=-u*(1-gap)
    })
   }
  }
 }
 // Equipment rolls in from the nearest sideline. Geometry is built only on demand.
 let response;
 function responseScene(st){
  const g=st.g,pl=g.play||{},active=g.ph==='dead'&&pl.medical;
  if(response)response.root.visible=!!active;
  if(!active)return;
  if(!response){
   const group=p=>{const a=new T3.Group();p.add(a);return a};
   const root=group(SC),van=group(root),bed=group(root),white=M(0xfafafa),navy=M(0x11233d),red=M(0xb62828),blue=M(0x267d87),black=M(0x181b1d),lamp=new T3.MeshBasicMaterial({color:0xff503d});
   box(van,white,0,1.6,0,2.5,2.35,4.6);box(van,white,0,1,-3.06,2.42,1.34,1.65);box(van,navy,0,1.97,-2.9,2.31,.74,1.19);
   box(van,red,0,1.33,0,2.53,.27,4.63);box(van,lamp,0,2.84,-1.8,1.7,.2,.42);
   box(bed,navy,0,.72,0,.96,.17,2.15);box(bed,white,0,.86,0,.88,.16,2.08);
   const staff=[];
   for(const side of [-1,1]){
    box(van,red,1.26*side,2,0,.04,.25,.91);box(van,red,1.26*side,2,0,.04,.92,.25);
    for(const sign of [-1,1]){
     cyl(van,black,side*1.14,.45,sign*1.83-.54,.45,.45,.32,14).rotation.z=PI/2;
     box(bed,white,side*.38,.42,sign*.82,.06,.59,.06);
     cyl(bed,black,side*.38,.13,sign*.82,.13,.13,.08,10).rotation.z=PI/2;
    }
    const person=group(root);staff.push(person);
    box(person,blue,0,1.22,0,.58,.74,.39);box(person,M(0xb57a53),0,1.8,0,.34,.39,.36);
    box(person,navy,0,1.99,0,.39,.11,.44);box(person,white,0,1.28,0,.6,.085,.41);
    for(const sign of [-1,1]){box(person,navy,sign*.15,.45,0,.22,.9,.27);box(person,blue,sign*.35,1.22,.19,.16,.62,.16).rotation.x=-.6}
   }
   response={root,van,bed,staff,lamp}
  }
  const {root,bed,staff,van,lamp}=response,t=g.phT,cas=st.P[pl.patient],sgn=cas.x>0?1:-1;
  const x=cas.x,z=cas.z,edge=sgn*31;
  root.visible=true;van.position.set(edge,0,lerp(z>0?-61:61,z,clamp(t/4,0,1)));van.rotation.y=z>0?PI:0;
  lamp.color.setHex(Math.sin(t*5)>0?0xff614a:0x307eea);
  const roll=clamp((t-1)/2.75,0,1)-clamp((t-4.5)/2.1,0,1);
  bed.position.set(lerp(edge,x+sgn*1.35,roll),0,z);
  staff.forEach((a,i)=>{a.position.set(lerp(edge,x,clamp(t/2.45,0,1)),0,z+(i?1:-1)*1.65);a.rotation.y=i?PI:0});
  for(let i=0;i<PM.length;i++){
   const m=PM[i];if(i===pl.patient){
    m.body.rotation.x=PI/2;m.body.position.y=.33;m.body.position.z=-1;if(t>=4.4){m.g.position.set(bed.position.x,.86,z);m.g.rotation.y=0;m.body.rotation.x=PI/2;m.body.position.z=-1}
   }else if(t>1&&!st.P[i].st){
    const u=clamp((t-1)/.6,0,1);m.body.position.y=-.43*u;m.lL.rotation.x=-1.04*u;m.lR.rotation.x=1.01*u;m.body.rotation.x=.13
   }
  }
 }
 function update(st,dt,view){/* st: {g,P,B,me(pid),side(team of viewer)} */tAcc+=dt;const g=st.g,P=st.P,B=st.B;crowdU.uT.value=tAcc;crowdU.uA.value=lerp(crowdU.uA.value,g.ph==='dead'&&g.play?.medical?0:view.hype?0.55:0.1,0.05);
  BANDM.forEach((b,i)=>{b.position.y=0.9+(i%3)*RH+0.45+Math.max(0,Math.sin(tAcc*7+i*0.7))*0.12;b.rotation.y=Math.sin(tAcc*3.5+i)*0.25});
  drawSB(g);
  /* a stadium board that would sit in the top HUD band (behind the scorebug) is hidden for that view */
  {const Hh=cv.clientHeight||innerHeight;for(const b of SBG){proj.set(b.position.x,b.position.y-7.5,b.position.z).project(CAM);const yb=(1-proj.y)/2*Hh;b.visible=!(proj.z<1&&yb<Math.min(110,Hh*0.24))}}
  const pl=g.play||{};const o=g.poss;const A=g.A[o];
  const losZ=A*((pl.los!=null&&g.ph!=='call'?pl.los:g.yl)-50);losM.position.z=losZ;losM.visible=g.ph!=='end'&&pl.k!=='ko'&&!view.replay;
  const fdYl=(pl.los!=null&&g.ph!=='call'?pl.los:g.yl)+g.togo;fdM.position.z=A*(fdYl-50);fdM.visible=losM.visible&&fdYl<100&&!g.try&&!(pl.oP&&(pl.oP.k==='fg'||pl.oP.k==='punt'));
  for(let i=0;i<22;i++){const p=P[i],m=PM[i];if(!p)continue;if(m.num!==p.num){m.num=p.num;const mt=numTex(p.tm,p.num);m.nF.material=mt;m.nB.material=mt}gearSync(m,p,TM,st);
   m.g.position.set(p.x,cardboardLift(p),p.z);m.sh.position.set(p.x,0.02,p.z);if(m.big!==p.big||m.ht!==p.ht||m.wt!==p.wt){
    m.big=p.big;m.ht=p.ht;m.wt=p.wt;
    const width=p.wt?clamp(1+(p.wt-200)/460,.92,1.32):p.big?1.28:1;
    m.hd.scale.x=1/Math.pow(width,.7);m.hd.scale.z=1/Math.pow(width,.4);m.body.scale.set(width,p.ht?clamp(p.ht/73,.92,1.1):p.big?1.04:1,1+(width-1)*.65);
   }
   const sp=hyp(p.vx||0,p.vz||0);const ph=p.an||0;const sw=Math.min(1,sp/7)*0.9;
   let rotY=p.f;const mk=p.mk||'';
   if(mk==='spin'){m.spin+=dt*16}else m.spin=0;m.g.rotation.y=rotY+m.spin;
   const down=p.st?1:0;m.fall=lerp(m.fall,down,down?0.22:0.12);
   const dive=mk==='dive'?1:0;
   m.body.rotation.x=m.fall*1.45+dive*1.1+(p.pre&&!down?0.35:0)+(sp>2?0.12:0);m.body.position.y=m.fall*0.32+(mk==='swat'?Math.sin(Math.min(1,(p.mt||0)/0.5)*PI)*0.8:0)+(p.cele?Math.abs(Math.sin(tAcc*9))*0.5:0);
   m.body.position.z=-m.fall*0.4;
   m.lL.rotation.x=Math.sin(ph*4.2)*sw*(1-m.fall);m.lR.rotation.x=-Math.sin(ph*4.2)*sw*(1-m.fall);
   let aLx=-Math.sin(ph*4.2)*sw*0.9,aRx=Math.sin(ph*4.2)*sw*0.9,aLz=0,aRz=0;
   if(p.pre&&!down){m.lL.rotation.x=-0.6;m.lR.rotation.x=0.25;aLx=aRx=-0.5}
   if(mk==='throw'){aRx=-2.6+Math.min(1,(p.mt||0)/0.25)*2.2}
   if(mk==='stiff'){aLx=-1.5}
   if(mk==='kick'){m.lR.rotation.x=-1.4*Math.sin(Math.min(1,(p.mt||0)/0.35)*PI)}
   if(mk==='swat'){aLx=aRx=-3}
   if(p.cele){aLx=aRx=-2.9}
   // Reach for an incoming pass without triggering a dive or changing catch odds.
   const incoming=B&&B.st==='air'&&B.kind==='pass'&&!down&&!mk&&!p.hb&&!p.pre&&!p.cele;
   const range=incoming?hyp(B.x-p.x,B.z-p.z):Infinity;
   const reach=clamp(((B&&B.tgt===i?6:3)-range)/2,0,1);
   if(reach>0&&B.y<5){
    const lift=reach*clamp(5-B.y,0,1);
    const angle=-1.75-clamp((B.y-1)*.85,0,1);
    aLx=lerp(aLx,angle,lift);aRx=lerp(aRx,angle,lift);
    aLz=aRz=.32*lift;
   }
   if(p.hb){/* ball carrier tucks it */aRx=-0.6;aRz=0.25}
   if(p.lean){m.body.rotation.x+=0.5}
   m.aL.rotation.x=aLx;m.aR.rotation.x=aRx;m.aL.rotation.z=aLz;m.aR.rotation.z=-aRz;
   if(mk==='juke'){m.body.rotation.z=(p.md||1)*0.35}else{
    const lean=down?0:clamp(((p.vx||0)*Math.cos(rotY)-(p.vz||0)*Math.sin(rotY))*.053,-.21,.21);
    m.body.rotation.z=lerp(m.body.rotation.z,lean,Math.min(1,dt*11))
   }if(mk)hitsPose(m,p,dt,tAcc)}
  /* ball */if(B){ballG.position.set(B.x,B.y+(B.st==='held'?cardboardLift(P[B.c]):0),B.z);bSh.position.set(B.x,0.03,B.z);if(B.st==='air'){ballG.rotation.set(0,0,0);const vx=B.vx!=null&&(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')?B.vx:(B.tx-B.ox),vz=B.vx!=null&&(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')?B.vz:(B.tz-B.oz);ballG.rotation.y=Math.atan2(vx,vz);if(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')ballG.rotation.x=tAcc*14;else bm.rotation.z=tAcc*20}else if(B.st==='tee'||B.kind==='hold'){ballG.rotation.set(-PI/2+0.15,0,0)}else{ballG.rotation.set(0,(B.c>=0&&P[B.c]?P[B.c].f:0),0);bm.rotation.z=0}
   ring.visible=B.st==='air'&&(B.kind==='pass'||B.kind==='ko'||B.kind==='punt')&&!view.replay;if(ring.visible){ring.position.x=B.tx;ring.position.z=B.tz;ring.material.color.set(B.kind==='pass'?0xffffff:0xffb74d)}}
  /* me ring */const me=view.me>=0?P[view.me]:null;meR.visible=!!me&&!view.replay&&g.ph!=='end';if(me){meR.position.x=me.x;meR.position.z=me.z;meR.scale.setScalar(1+Math.sin(tAcc*6)*0.06)}
  /* kick aim line */const km=g.km;aimL.visible=!!(km&&km.hum&&view.kicker&&g.ph==='pre'&&km.ph!=='go');if(aimL.visible){const kp=P[view.me]||{x:0,z:0};const yaw=(km.aim||0)*0.13;const Ak=g.A[pl.o];aimL.position.set(kp.x-Ak*Math.sin(yaw)*8,0.06,kp.z+Ak*Math.cos(yaw)*8);aimL.rotation.z=-yaw*Ak+(Ak<0?PI:0)}
  flagM.visible=!!((pl.pen||pl.late&&g.ph==='dead')&&(g.ph==='live'||g.ph==='dead')&&!view.replay);if(flagM.visible){flagM.position.set((pl.pen||pl.res).x,0.05,(pl.pen||pl.res).z+1)}
  responseScene(st);
  broadcastExtras(st);
  if(g.walk!=null){
   const t=g.walk;
   for(let i=0;i<PM.length;i++){
    const m=PM[i],side=i<11?1:-1,j=i%11;
    const z=side*(62+Math.floor(j/3)*2.5-t*6.1),x=(j%3-1)*(1.45+t*.72);
    m.g.position.set(x,Math.abs(Math.sin(t*10+j))*.095,z);m.sh.position.set(x,.02,z);
    m.g.rotation.y=side===1?PI:0;m.lL.rotation.x=Math.sin(t*13+j)*.8;m.lR.rotation.x=-m.lL.rotation.x;m.aL.rotation.x=m.lR.rotation.x;m.aR.rotation.x=m.lL.rotation.x;
   }
   ballG.visible=false;losM.visible=fdM.visible=aimL.visible=meR.visible=false
  }else ballG.visible=true;
  camUpdate(st,dt,view)}
 function postVis(){for(const [g,z] of posts){const c=CAM.position;g.visible=!(Math.sign(z)*c.z>Math.abs(z)-8&&Math.abs(c.z-z)<16)}}
 function camUpdate(st,dt,view){const g=st.g,P=st.P,B=st.B,pl=g.play||{};const o=pl.o!=null?pl.o:g.poss,A=g.A[o];let p,l,k=0.08;
  const losZ=A*((pl.los!=null?pl.los:g.yl)-50);const hx=g.hash||0;
  const car=B&&B.st==='held'&&B.c>=0?P[B.c]:null;
  if(view.replay){const f=view.replay;const t=f.t;const cx=f.cx,cz=f.cz;const a=t*0.25+view.rA;p=new V(cx+Math.cos(a)*24,9,cz+Math.sin(a)*24);l=new V(cx,1,cz);k=0.12}
  else if(g.ph==='end'||g.ph==='half'||g.ph==='qend'&&0){p=new V(-60,26,Math.sin(tAcc*0.1)*30);l=new V(0,0,0);k=0.02}
  else if(pl.k==='ko'||pl.oP&&pl.oP.k==='punt'&&(pl.kicked||g.ph==='live')){/* kicks: behind the receiving side once the ball is up */const tgt=car||B;const Ar=car?g.A[car.tm]:-A;if(g.ph==='pre'){if(view.side===o||view.me<0){p=new V(hx,7,losZ-A*13);l=new V(hx,0,losZ+A*25)}else{const kr=P[(1-o)*11+9]||{x:0,z:losZ+A*60};p=new V(kr.x*0.5,8,kr.z+A*14);l=new V(kr.x*0.5,0,kr.z-A*30)}}else{p=new V(tgt.x*0.6,9,tgt.z-Ar*14);l=new V(tgt.x*0.8,0.5,tgt.z+Ar*8)}k=0.06}
  else if(view.lock&&view.me>=0&&P[view.me]&&P[view.me].tm===o&&P[view.me].role!=='QB'&&(g.ph==='pre'||g.ph==='live'||g.ph==='dead')){/* Prospect Path shoulder cam: behind YOUR player, field ahead; leans to the QB pre-snap and to the ball in the air */
   const m=P[view.me];let fx=m.x,fz=m.z+A*12;const qb=P[o*11];if(g.ph==='pre'&&qb){fx=lerp(fx,qb.x,0.3);fz=lerp(fz,qb.z+A*12,0.3)}else if(B&&B.st==='air'){fx=lerp(fx,B.tx!=null?B.tx:B.x,0.4);fz=lerp(fz,B.tz!=null?B.tz:B.z,0.4)}else if(car&&car!==m){fx=lerp(fx,car.x,0.35);fz=lerp(fz,car.z,0.35)}
   const cz=Math.max(-70,Math.min(70,m.z-A*11));p=new V(m.x*0.9+fx*0.1,7.6,cz);l=new V(fx,0.8,fz);k=0.12}
  else if(view.lock&&view.me>=0&&P[view.me]&&P[view.me].tm!==o&&(g.ph==='pre'||g.ph==='live'||g.ph==='dead')){/* Prospect Path defender: the camera sits behind you on the line from the action, so you and the ball are both in view */
   const m=P[view.me];const tg=car&&car!==m?car:B&&B.st==='air'?{x:B.tx!=null?B.tx:B.x,z:B.tz!=null?B.tz:B.z}:{x:hx,z:losZ};let dx=m.x-tg.x,dz=m.z-tg.z;const d=Math.hypot(dx,dz);
   if(d<4||g.ph==='pre'){dx=0;dz=A}else{dx/=d;dz/=d}/* pre-snap: straight behind you, facing the offense */const back=g.ph==='pre'?11:10;
   p=new V(clamp(m.x+dx*back,-34,34),9.5,clamp(m.z+dz*back,-72,72));l=new V(lerp(m.x,tg.x,0.35),0.6,lerp(m.z,tg.z,0.35));k=0.16}
  else if(g.ph==='call'){const Av=view.side===o?A:-A;p=new V(hx,13,losZ-Av*20);l=new V(hx,0,losZ+Av*8);k=0.05}
  else if(view.side!==o&&view.me>=0&&P[view.me]&&P[view.me].tm!==o&&(g.ph==='pre'||g.ph==='live'||g.ph==='dead')){/* defense: aerial chase cam ~10 yd behind YOUR player at all times */const dm=P[view.me];const tg=car||(B&&B.st==='air'?{x:B.tx!=null?B.tx:B.x,z:B.tz!=null?B.tz:B.z}:null);let lx=dm.x,lz=dm.z-A*8;if(tg){const w=0.22;lx=lerp(lx,tg.x,w);lz=lerp(lz,tg.z,w)}const cz=Math.max(-68,Math.min(68,dm.z+A*10));p=new V(dm.x*0.9,9.5,cz);l=new V(lx,0.6,lz);k=0.14}
  else{const off=view.side===o;
   if(g.ph==='live'&&car&&(pl.res||runMode2(pl,car))){const Ac=g.A[car.tm];const vx=car.vx||0,vz=car.vz||0;const back=off||car.tm===view.side?11:14;p=new V(car.x*0.85-vx*0.15,off||car.tm===view.side?6.2:9,car.z-Ac*back-vz*0.25);l=new V(car.x,1.2,car.z+Ac*7);k=0.1}
   else if(g.ph==='live'&&B&&B.st==='air'&&B.kind==='pass'){const Av=off?A:-A;p=new V(lerp(hx,B.tx,0.4),off?7:10,lerp(losZ-Av*12,B.tz-Av*16,0.45));l=new V(B.x,1,lerp(B.z,B.tz,0.6));k=0.06}
   else if(g.ph==='dead'&&pl.res){const Av=off?A:-A;p=new V(pl.res.x*0.7,8,pl.res.z-Av*13);l=new V(pl.res.x,0.5,pl.res.z+Av*4);k=0.04}
   else if(off){/* Madden-style: low behind the backfield */const qb=P[o*11]||{x:hx,z:losZ};const qd=Math.max(0,A*(losZ-qb.z));p=new V(qb.x*0.5+hx*0.5,7.4,losZ-A*(13+qd*0.6));l=new V(hx,0,losZ+A*13);k=0.07}
   else{/* defense: behind YOUR defender, facing the offense */const dm=view.me>=0?P[view.me]:null;if(dm&&dm.tm!==o){const dd=Math.max(0,Math.min(16,A*(dm.z-losZ)));const mx=Math.max(-22,Math.min(22,dm.x));p=new V(mx*0.6+hx*0.4,8.5+dd*0.18,losZ+A*(dd+11.5));l=new V(mx*0.4+hx*0.6,0.4,losZ-A*6);k=0.1}else{p=new V(hx,12,losZ+A*19);l=new V(hx,0,losZ-A*5);k=0.08}}}
  if(g.walk!=null){
   const t=g.walk;p=new V(-6+t*2.1,2.2+t*.9,51-t*6);l=new V(0,1.25,63-t*6);k=1
  }else if(g.ph==='dead'&&pl.medical){
   const cas=P[pl.patient],t=g.phT,u=clamp((t-4.5)/2,0,1),edge=cas.x>0?31:-31;
   const x=lerp(cas.x,edge,u);l=new V(x,.8,cas.z);p=new V(x+(edge>0?-12:12),8,cas.z+11);k=.16
  }
  if(g.ph==='dead'&&pl.medical&&g.phT>2&&g.phT<3.35){
   p=new V(Math.sin(g.phT)*.46,6.28,-69.2);l=new V(0,6.13,-72);k=1
  }else if(g.ph==='dead'&&pl.late){
   p=new V(pl.res.x+6,4,pl.res.z+7);l=new V(pl.res.x,1,pl.res.z);k=.22
  }
  if(view.snapCam){cam.p.copy(p);cam.l.copy(l);view.snapCam=0}else{const kk=1-Math.pow(1-k,dt*60);cam.p.lerp(p,kk);cam.l.lerp(l,kk)}
  CAM.position.copy(cam.p);CAM.lookAt(cam.l);hitsCam(CAM,dt,st)}
 const proj=new V();function toScreen(x,y,z){proj.set(x,y,z).project(CAM);return{x:(proj.x+1)/2*(cv.clientWidth||innerWidth),y:(1-proj.y)/2*(cv.clientHeight||innerHeight),on:proj.z<1}}
 function render(){postVis();R.render(SC,CAM)}
 function dispose(){try{SC.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}catch(e){}try{R.dispose();R.forceContextLoss()}catch(e){}}
 return{update,render,resize,toScreen,dispose,R,SC,CAM,TM}}
function runMode2(pl,car){if(!car)return false;if(car.tm!==pl.o)return true;if(pl.caught!=null&&pl.caught>=0)return true;if(pl.k==='run'&&pl.hand)return true;if(pl.scr)return true;if(pl.k==='run'&&pl.t>0.7)return true;return false}
function fmtClk(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
/* ================= GEAR: per-player looks, uniform + gear pieces, the Locker Room =================
   Every player gets a look generated from a seed (team + position slot), kept on the roster entry (ros.look).
   Gear is generic (no real brands). The 3D pieces are merged into ONE vertex-coloured mesh per moving part
   (each leg, each arm, torso, head), so a geared player costs fewer draw calls than the stock model.
   Saved in localStorage 'srv_gear': {t:{[teamIdx]:{def:{sl,gl,cl},pl:{[role]:{...overrides,nm,num}}}}}.
   Online: the friend sends their team's data in room presence, the host sends both teams' data in 'cfg'. */
const GR_SKIN=['#f9e1cf','#f2cbb0','#e8b994','#dca37c','#c98c61','#b97a4f','#a56a43','#8d5536','#774630','#623a26','#4f2e1e','#3d2418'];
const GR_HAIRC=['#17110e','#3a2416','#6b4226','#a5713f','#dcb46c','#b44b26','#ebe3cf','#8a8f96','#2b5fd9','#9b2a7d'];
const GR_COLS=[['#ffffff','White'],['#16181d','Black'],['p','Team colour'],['s','Team 2nd colour'],['#d8a92b','Gold'],['#a3abb5','Silver'],['#d32f2f','Red'],['#1e5bd8','Blue'],['#2e9d4f','Green'],['#ff7a1a','Orange'],['#ff5fa8','Pink'],['#7b3fd1','Purple'],['#c8ff2e','Neon']];
const GR_OPT={hr:[['fade','Fade'],['buzz','Buzz cut'],['bald','Bald'],['waves','360 waves'],['part','Taper + part line'],['curlyF','Curly top fade'],['hightop','High-top'],['flat','Flat top'],['braids','Cornrows'],['braidL','Cornrows + long braids'],['dreads','Long dreads'],['dreadS','Short dreads'],['locknot','Locs top-knot'],['twists','Twists'],['curly','Curly top'],['afro','Afro'],['puff','Afro puff'],['mohawk','Mohawk'],['frohawk','Frohawk'],['slick','Slick back'],['mullet','Mullet'],['bun','Man bun'],['pony','Ponytail'],['long','Long flowing']],
 fh:[[0,'None'],['stub','Stubble'],['mus','Mustache'],['goat','Goatee'],['beard','Full beard']],br:[[0,'Straight'],[1,'Arched'],[2,'Thick'],[3,'Thin']],fw:[[0.92,'Narrow'],[0.96,'Slim'],[1,'Medium'],[1.04,'Broad'],[1.08,'Wide']],fl:[[0.95,'Short'],[1,'Medium'],[1.05,'Long']],es:[[0.075,'Close'],[0.085,'Medium'],[0.095,'Wide']],ns:[[0.85,'Small'],[1,'Medium'],[1.2,'Large'],[1.35,'Big']],er:[[0.85,'Small'],[1,'Medium'],[1.2,'Large']],gr:[[0,'None'],['gold','Gold grill'],['silver','Silver grill']],
 hs:[['classic','Classic Shell'],['speed','Speed Shell'],['flex','Pro Flex Helmet']],fm:[['open','Open'],['bar','Bar'],['cage','Cage']],vi:[[0,'None'],['clear','Clear'],['tint','Tinted'],['chrome','Chrome']],
 sl:[[0,'None'],['L','Left'],['R','Right'],['B','Both']],wb:[[0,'None'],[1,'One'],[2,'Both']],ks:[[0,'None'],['knee','Knee'],['leg','Full leg']],so:[['high','High'],['low','Low']]};
const GH_TIPS=/dread|twist|braid|lock|frohawk|pony/;
const GR_ROLES=[['QB','QB'],['RB','RB'],['X','WR'],['Z','WR'],['S','Slot WR'],['TE','TE'],['LT','LT'],['LG','LG'],['C','C'],['RG','RG'],['RT','RT'],['DEL','DE'],['DTL','DT'],['DTR','DT'],['DER','DE'],['LBW','OLB'],['LBM','MLB'],['LBS','OLB'],['CBL','CB'],['CBR','CB'],['FS','FS'],['SS','SS'],['K','K'],['P','P']];
let GS=(()=>{try{const o=JSON.parse(localStorage.getItem('srv_gear')||'{}');if(o&&typeof o==='object'&&o.t)return o}catch(e){}return{v:1,t:{}}})();
const gearSave=()=>{try{localStorage.setItem('srv_gear',JSON.stringify(GS))}catch(e){}};
let GEAR_FORCE=null,GEAR_PEER=null;
function grHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* ---------- looks ---------- */
const grTK=ti=>{const T=TEAMS[ti];return T?String(T.c)+'|'+String(T.n):String(ti)};
function gearGen(ti,role,salt){const r=mkRng(grHash('look|'+grTK(ti)+'|'+role+'|'+(salt||'')));const w=o=>{let t=0;for(const k in o)t+=o[k];let x=r()*t,last;for(const k in o){last=k;x-=o[k];if(x<=0)return k}return last};
 const pick=a=>a[Math.floor(r()*a.length)];const line=/^(LT|LG|C|RG|RT|DEL|DTL|DTR|DER)$/.test(role),kp=/^(K|P|QB)$/.test(role);
 const col=()=>w({'#ffffff':30,'#16181d':30,p:22,s:12,'#d8a92b':3,'#d32f2f':3});
 const L={sk:Math.floor(r()*GR_SKIN.length),hr:w({fade:14,buzz:8,bald:4,waves:8,part:5,curlyF:6,hightop:3,flat:3,braids:8,braidL:4,dreads:11,dreadS:7,locknot:3,twists:7,curly:5,afro:3,puff:2,mohawk:2,frohawk:3,slick:3,mullet:3,bun:3,pony:3,long:4}),hc:pick([0,0,0,0,0,1,1,1,2,2,3,4,5,6,7,8,9])};
 L.ht=GH_TIPS.test(L.hr)&&r()<0.25?pick(['#dcb46c','#d8a92b','#b44b26','#ff5fa8']):0;
 L.gr=r()<0.16?(r()<0.65?'gold':'silver'):0;
 L.hs=w({classic:34,speed:36,flex:30});L.fm=line?w({cage:60,bar:30,open:10}):kp?w({open:45,bar:55}):w({bar:55,open:35,cage:10});
 L.mc=w({'#c9ccd1':45,'#16181d':22,'#ffffff':16,s:17});
 L.vi=r()<0.36?w({tint:45,chrome:25,clear:30}):0;L.mg=r()<0.45?w({'#ffffff':25,'#16181d':25,p:20,s:10,'#c8ff2e':10,'#ff5fa8':5,'#d8a92b':5}):0;
 L.eb=r()<0.45?1:0;L.nr=r()<(line||/^LB/.test(role)?0.4:0.12)?1:0;
 L.sl=w({0:40,B:34,L:13,R:13});if(L.sl==='0')L.sl=0;L.slc=w({'#16181d':40,'#ffffff':30,p:22,s:8});
 L.wb=+w({0:45,1:25,2:30});L.wbc=col();L.ep=r()<0.2?w({'#16181d':50,'#ffffff':50}):0;
 L.gl=w({'#ffffff':30,'#16181d':25,p:20,s:13,'#d8a92b':6,'#d32f2f':6});L.tw=r()<0.32?1:0;
 L.ks=w({0:50,knee:25,leg:25});if(L.ks==='0')L.ks=0;L.ksc=w({'#16181d':45,'#ffffff':35,p:20});
 L.so=r()<0.6?'high':'low';L.soc=w({'#ffffff':40,p:35,'#16181d':25});L.cl=w({'#ffffff':34,'#16181d':34,p:14,'#d8a92b':6,'#c8ff2e':6,'#d32f2f':6});
 L.ho=r()<0.55?1:0;L.fh=w({0:44,stub:20,mus:8,goat:14,beard:14});if(L.fh==='0')L.fh=0;L.br=Math.floor(r()*4);
 L.fw=pick([0.92,0.96,1,1,1.04,1.08]);L.fl=pick([0.95,1,1,1.05]);L.es=pick([0.075,0.085,0.085,0.095]);L.ns=pick([0.85,1,1,1.2,1.35]);L.er=pick([0.85,1,1,1.2]);
 L.hb=r()<0.14?w({'#ffffff':35,'#16181d':30,p:25,'#d32f2f':10}):0;L.du=!L.hb&&r()<0.12?w({'#16181d':40,'#ffffff':15,p:25,'#d32f2f':10,'#1e5bd8':10}):0;return L}
const GR_DEF=(()=>{let d=null;return()=>d||(d=gearGen('base','x'))})();
function gearLook(ti,role,d){const L=gearGen(ti,role);if(d&&d.def){const D=d.def;if(D.sl==='on'&&!L.sl)L.sl='B';if(D.sl==='off')L.sl=0;if(D.gl)L.gl=D.gl;if(D.cl)L.cl=D.cl}
 const c=d&&d.pl&&d.pl[role];if(c)for(const k in c){if(k in L)L[k]=c[k]}return L}
const grTeamData=(S,tm)=>{const ti=S.cfg.t[tm];return S.cfg.net&&GEAR_FORCE?GEAR_FORCE[tm]:(GS.t[ti]||null)};
/* called from newSim: stamp looks (and custom names / numbers) on both rosters */
function gearRoster(S){if(!S||!S.ro)return;for(let tm=0;tm<2;tm++){const ro=S.ro[tm];if(!ro)continue;const ti=S.cfg.t[tm],d=grTeamData(S,tm);const all=[].concat(ro.o||[],ro.d||[],[ro.k,ro.p]).filter(Boolean);
 for(const e of all){e.look=e.plk||gearLook(ti,e.role,d);const c=d&&d.pl&&d.pl[e.role];if(!c)continue;if(c.nm){e.nm=String(c.nm).slice(0,20);if(!e.pos){const rl=GR_ROLES.find(x=>x[0]===e.role);e.pos=rl?rl[1]:e.role}}
  if(c.num!=null&&c.num!==''){const n=c.num|0;if(n>=0&&n<=99&&n!==e.num){const o=all.find(x=>x!==e&&x.num===n);if(o)o.num=e.num;e.num=n}}}}}
/* online */
const grTrim=d=>{if(!d)return null;try{const s=JSON.stringify(d);return s.length<12000?JSON.parse(s):null}catch(e){return null}};
function gearNetOut(ti){return{ti,k:grTK(ti),d:grTrim(GS.t[ti]||null)}}
function gearPeer(gr){if(gr&&typeof gr==='object')GEAR_PEER=gr}
function gearNetPack(t){const f=[grTrim(GS.t[t[0]]||null),GEAR_PEER&&(GEAR_PEER.k?GEAR_PEER.k===grTK(t[1]):GEAR_PEER.ti===t[1])?GEAR_PEER.d:null];GEAR_FORCE=f;return f}
function gearNetIn(f){GEAR_FORCE=Array.isArray(f)?[f[0]||null,f[1]||null]:null}
/* ---------- geometry ---------- */
const GRP={},GRGEO=new Map();let GRMAT=null;
const grMats=()=>GRMAT||(GRMAT={m:new THREE.MeshLambertMaterial({vertexColors:true}),s:new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x5a5a5a,side:THREE.DoubleSide})});
function grPrim(k,f){let g=GRP[k];if(!g){g=f();if(g.index)g=g.toNonIndexed();GRP[k]=g}return g}
// Round the edges of pads, jersey panels and cleats. Shared once across uniforms.
function kitPanel(){
 const geo=new THREE.BoxGeometry(1,1,1,3,3,3),p=geo.attributes.position,n=geo.attributes.normal;
 const v=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  for(const k of ['x','y','z'])if(Math.abs(v[k])<.4)v[k]=Math.sign(v[k])*.33;
  c.copy(v).clampScalar(-.33,.33);v.sub(c).normalize();
  n.setXYZ(i,v.x,v.y,v.z);c.addScaledVector(v,.17);p.setXYZ(i,c.x,c.y,c.z)
 }
 return geo
}
function grB(){const T3=THREE,parts=[],e=new T3.Euler(),q=new T3.Quaternion(),v=new T3.Vector3(),s=new T3.Vector3();
 const A={add(g,c,x,y,z,sx,sy,sz,rx,ry,rz){e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);parts.push([g,new T3.Matrix4().compose(v.set(x,y,z),q,s.set(sx,sy,sz)),new T3.Color(c)]);return A},
  box(c,x,y,z,a,b,d,rx,ry,rz){return A.add(Math.min(a,b,d)>.09?grPrim('kitPanel',kitPanel):grPrim('box',()=>new T3.BoxGeometry(1,1,1)),c,x,y,z,a,b,d,rx,ry,rz)},
  sph(c,x,y,z,a,b,d,rx,ry,rz){return A.add(grPrim('sph',()=>new T3.SphereGeometry(1,14,10)),c,x,y,z,a,b,d,rx,ry,rz)},
  lo(c,x,y,z,a,b,d){return A.add(grPrim('sphL',()=>new T3.SphereGeometry(1,7,5)),c,x,y,z,a,b,d)},
  cyl(c,x,y,z,r,h,rx,ry,rz,r2){return A.add(grPrim('cyl',()=>new T3.CylinderGeometry(1,1,1,7)),c,x,y,z,r,h,r2||r,rx,ry,rz)},
  taper(c,x,y,z,r,h,rx,ry,rz){return A.add(grPrim('tap',()=>new T3.CylinderGeometry(1,0.7,1,6)),c,x,y,z,r,h,r,rx,ry,rz)},
  part(k,f,c,x,y,z,a,b,d,rx,ry,rz){return A.add(grPrim(k,f),c,x,y,z,a,b,d,rx,ry,rz)},
  build(){let n=0;for(const p of parts)n+=p[0].attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);const nm=new T3.Matrix3(),vv=new T3.Vector3();let o=0;
   for(const [g,mx,c] of parts){const pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color;nm.getNormalMatrix(mx);for(let i=0;i<pa.count;i++,o++){vv.fromBufferAttribute(pa,i).applyMatrix4(mx);P[o*3]=vv.x;P[o*3+1]=vv.y;P[o*3+2]=vv.z;
     vv.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[o*3]=vv.x;N[o*3+1]=vv.y;N[o*3+2]=vv.z;if(ca){C[o*3]=ca.getX(i);C[o*3+1]=ca.getY(i);C[o*3+2]=ca.getZ(i)}else{C[o*3]=c.r;C[o*3+1]=c.g;C[o*3+2]=c.b}}}
   const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('normal',new T3.BufferAttribute(N,3));G.setAttribute('color',new T3.BufferAttribute(C,3));G.computeBoundingSphere();return G}};return A}
/* the bare head (helmet off): face shape, features, hair style, facial hair, headband / durag */
function grBare(b,L,skin,hair,face,hairOut,cx){const T3=THREE,fw=+L.fw||1,fl=+L.fl||1,er=+L.er||1,hx=0.25*fw,hy=0.29*fl,hz=0.26,cy=-0.03,cz=0.03,top=cy+hy;
 const cap=(k,th,col,sx,sy,sz)=>b.part('cap'+th,()=>new T3.SphereGeometry(1,16,6,0,2*PI,0,th),col,0,cy,cz,hx*sx,hy*sy,hz*sz);
 const backB=(col,k)=>b.part('hback',()=>new T3.SphereGeometry(1,14,4,PI/2+1.3,2*PI-2.6,0.98,0.64),col,0,cy,cz,hx*k,hy*k,hz*k);
 const mix=(a,c,t)=>'#'+new T3.Color(a).lerp(new T3.Color(c),t).getHexString();
 b.sph(skin,0,cy,cz,hx,hy,hz).lo(skin,-hx,-0.05,0.02,0.04*er,0.065*er,0.035).lo(skin,hx,-0.05,0.02,0.04*er,0.065*er,0.035);face(b,0.285,-0.03);
 const e=(+L.es||0.085)*fw,bc=L.hr==='bald'||L.hr==='buzz'?shade(hair,8):hair,br=L.br|0;
 [-1,1].forEach(s=>{if(br===1)b.box(bc,s*e,0.05,0.27,0.08,0.018,0.02,0,0,-s*0.28);else b.box(bc,s*e,0.045,0.27,br===3?0.075:0.085,br===2?0.03:br===3?0.012:0.02,0.02,0,0,-s*0.06)});
 const fh=L.fh,fc=hair==='#ebe3cf'||hair==='#2b5fd9'||hair==='#9b2a7d'?'#3a2416':hair;
 if(fh==='stub'||fh==='beard')b.part('jaw',()=>new T3.SphereGeometry(1,16,6,PI/2-1.3,2.6,1.75,0.95),fh==='stub'?mix(skin,fc,0.45):fc,0,cy+0.005,cz+0.005,hx*1.025,hy*1.02,hz*1.03);
 if(fh==='mus'||fh==='goat'||fh==='beard')b.box(fc,0,-0.142,0.283,0.12,0.026,0.03);
 if(fh==='goat')b.sph(fc,0,-0.235,0.235,0.055,0.05,0.035);
 const H=L.hr,du=L.du;
 if(du){cap('du',1.5,cx(du),1.06,1.05,1.06);b.box(cx(du),0,cy+0.02,cz-0.26,0.1,0.05,0.06).box(cx(du),-0.03,cy-0.16,cz-0.28,0.08,0.3,0.02,0.15,0,0.06).box(cx(du),0.04,cy-0.13,cz-0.28,0.07,0.26,0.02,0.15,0,-0.08)}
 else if(H==='bald'){}
 else if(ghTop(b,L,skin,hair,ghHead({hx,hy,hz,cy,cz}),cx)){}
 else if(H==='mullet'){cap('f',1.1,hair,1.04,1.04,1.04);backB(hair,1.05);for(let i=0;i<7;i++){const a=PI-0.9+i*0.3;b.taper(hair,Math.sin(a)*0.22,-0.18,cz+Math.cos(a)*0.22,0.05,0.24,-Math.cos(a)*0.15,0,0)}}
 else if(H==='pony'||H==='long'){cap('c',1.02,hair,1.06,1.07,1.06);backB(hair,1.06);hairOut(b,false)}
 else{cap('f',1.02,hair,1.02,1.02,1.02);backB(shade(hair,30),1.02)}/* unknown style from an old / foreign share code: plain fade */
 if(L.hb&&!du)b.part('hband',()=>new T3.CylinderGeometry(1,1,1,18,1,true),cx(L.hb),0,cy+hy*0.55,cz,hx*1.04*0.86,0.05,hz*1.04*0.86)}
/* ---------- hair: one merged vertex-coloured mesh per head (scalp caps with fades, tube locs / braids / twists) ---------- */
const ghSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const ghTM=(ph,f,s,k)=>{const c=Math.cos(ph);return c>=0?s+(f-s)*Math.pow(c,1.4):s+(k-s)*Math.pow(-c,1.2)};/* hairline: theta limit by direction */
const ghNz=(th,ph,k)=>{k=k||1;return Math.sin(th)*(Math.sin(3*k*ph+5.1*k*th)*0.5+Math.sin(7*k*ph-4.2*k*th+1.3)*0.35+Math.sin(11*k*ph+11.7*k*th+0.4)*0.25)};/* smooth lumps, seamless around the head */
const ghWr=a=>{a=a%(2*PI);if(a>PI)a-=2*PI;if(a<-PI)a+=2*PI;return a};
function ghAcc(){const T3=THREE,P=[],N=[],C=[],u=new T3.Vector3(),w=new T3.Vector3(),cr=new T3.Vector3(),V=(x,y,z)=>new T3.Vector3(x,y,z);
 const A={V,
  tri(a,b,c,na,nb,nc,ca,cb,cc){u.subVectors(b,a);w.subVectors(c,a);cr.crossVectors(u,w);if(cr.x*(na.x+nb.x+nc.x)+cr.y*(na.y+nb.y+nc.y)+cr.z*(na.z+nb.z+nc.z)<0){let t=b;b=c;c=t;t=nb;nb=nc;nc=t;t=cb;cb=cc;cc=t}
   P.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);N.push(na.x,na.y,na.z,nb.x,nb.y,nb.z,nc.x,nc.y,nc.z);C.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b)},
  grid(p,n,c,wrap){for(let i=0;i<p.length-1;i++){const S=p[i].length;for(let j=0;j<(wrap?S:S-1);j++){const j2=(j+1)%S;
    A.tri(p[i][j],p[i][j2],p[i+1][j2],n[i][j],n[i][j2],n[i+1][j2],c[i][j],c[i][j2],c[i+1][j2]);A.tri(p[i][j],p[i+1][j2],p[i+1][j],n[i][j],n[i+1][j2],n[i+1][j],c[i][j],c[i+1][j2],c[i+1][j])}}},
  /* a tube along points: o={r,n,step,max,rf(t),bead,wob,tw,c,tip,tipT,closed} */
  tube(pts,o){const cv=new T3.CatmullRomCurve3(pts,!!o.closed,'centripetal');const len=cv.getLength();const seg=Math.max(2,Math.min(o.max||24,Math.round(len/(o.step||0.03))));const n=o.n||5;
   const c1=new T3.Color(o.c),c2=new T3.Color(o.tip||o.c),R=[],Nr=[],Cl=[];let Nn=null,endP=null,endT=null;
   for(let i=0;i<=seg;i++){const t=i/seg,p=cv.getPointAt(Math.min(1,t)),tg=cv.getTangentAt(Math.min(1,t)).normalize();
    if(!Nn)Nn=new T3.Vector3().crossVectors(tg,Math.abs(tg.y)<0.9?V(0,1,0):V(1,0,0)).normalize();else Nn.addScaledVector(tg,-Nn.dot(tg)).normalize();
    const B=new T3.Vector3().crossVectors(tg,Nn);let r=o.r*(o.rf?o.rf(t):1);const odd=i%2;if(o.bead&&(o.closed||i>0&&i<seg))r*=odd?1+o.bead:1-o.bead;
    const ctr=p.clone();if(o.wob&&i>0&&i<seg)ctr.addScaledVector(B,(odd?1:-1)*o.wob*o.r);const col=o.tip&&t>=o.tipT?c2:c1;const ring=[],nr=[],cl=[];
    for(let k=0;k<n;k++){const a=(k+(o.tw&&odd?0.5:0))/n*2*PI;const d=Nn.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a));ring.push(ctr.clone().addScaledVector(d,r));nr.push(d);cl.push(col)}
    R.push(ring);Nr.push(nr);Cl.push(cl);if(i===seg){endP=p.clone().addScaledVector(tg,r*0.85);endT=tg.clone()}}
   A.grid(R,Nr,Cl,true);if(!o.closed){const L=R[seg],ln=Nr[seg],lc=Cl[seg];for(let k=0;k<n;k++){const k2=(k+1)%n;A.tri(L[k],L[k2],endP,ln[k],ln[k2],endT,lc[k],lc[k2],lc[k])}}},
  /* an ellipsoid cap (or a whole ball): o={tm(ph)->theta limit,sc(th,ph,tn)->radius scale,c1,c2,fa,fb (fade on tn),R,S} */
  scalp(H,o){const Rr=o.R||7,S=o.S||24,p=[],n=[],c=[],c1=new T3.Color(o.c1),c2=new T3.Color(o.c2||o.c1),ctr=V(H.cx||0,H.cy,H.cz);
   for(let i=0;i<=Rr;i++){const row=[],cl=[],tn=i/Rr;for(let j=0;j<S;j++){const ph=j/S*2*PI,th=o.tm(ph)*tn,s=o.sc?o.sc(th,ph,tn):1.02;
     row.push(V((H.cx||0)+Math.sin(th)*Math.sin(ph)*H.hx*s,H.cy+Math.cos(th)*H.hy*s,H.cz+Math.sin(th)*Math.cos(ph)*H.hz*s));let k=o.fa!=null?c1.clone().lerp(c2,ghSS(o.fa,o.fb,tn)):c1;if(o.cn)k=k.clone().lerp(c2,Math.max(0,Math.min(1,o.cn(th,ph))));cl.push(k)}p.push(row);c.push(cl)}
   for(let i=0;i<=Rr;i++){const nr=[];for(let j=0;j<S;j++){const di=new T3.Vector3().subVectors(p[Math.min(i+1,Rr)][j],p[Math.max(i-1,0)][j]),dj=new T3.Vector3().subVectors(p[i][(j+1)%S],p[i][(j+S-1)%S]);
     let q=new T3.Vector3().crossVectors(dj,di);if(q.lengthSq()<1e-10)q=V(0,1,0);q.normalize();if(q.dot(new T3.Vector3().subVectors(p[i][j],ctr))<0)q.negate();nr.push(q)}n.push(nr)}
   A.grid(p,n,c,true)},
  ball(x,y,z,r,col,lump,ry){A.scalp({cx:x,hx:r,hy:ry||r,hz:r,cy:y,cz:z},{tm:()=>PI,R:5,S:9,c1:col,sc:(th,ph)=>1+(lump||0)*ghNz(th+x*7,ph)});return A},
  empty:()=>!P.length,
  geo(){const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setAttribute('normal',new T3.Float32BufferAttribute(N,3));G.setAttribute('color',new T3.Float32BufferAttribute(C,3));return G}};return A}
/* head frame: H={hx,hy,hz,cy,cz}; p(th,ph,s) a point on the scalp ellipsoid (th from the top, ph=0 straight forward) */
function ghHead(H){H.p=(th,ph,s)=>new THREE.Vector3(Math.sin(th)*Math.sin(ph)*H.hx*s,H.cy+Math.cos(th)*H.hy*s,H.cz+Math.sin(th)*Math.cos(ph)*H.hz*s);H.top=H.cy+H.hy;return H}
/* hair on the bare head (helmet off). Returns true if it drew something. */
function ghTop(b,L,skin,hair,H,cx){const T3=THREE,A=ghAcc(),V=A.V,HS=L.hr,fw=H.hx/0.25,ht=L.ht||0;
 const mix=(a,c,t)=>'#'+new T3.Color(a).lerp(new T3.Color(c),t).getHexString();const fadeC=mix(skin,hair,0.55),hl=new T3.Color(hair).getHSL({}).l;
 const sheen=hl<0.2?mix(hair,'#8c7c6c',0.32):mix(hair,'#ffffff',0.22),deep=hl<0.2?mix(hair,'#000000',0.5):mix(hair,'#000000',0.3);
 const TM=ph=>ghTM(ph,0.95,1.38,1.95),TMw=ph=>ghTM(ph,0.92,1.42,2.0);
 const fade=(top,fa,fb,c1)=>A.scalp(H,{tm:TM,c1:c1||hair,c2:fadeC,fa,fb,sc:(th,ph,tn)=>1.024+(top-1.024)*(1-ghSS(fa,fb+0.05,tn))});
 const buzzSides=()=>A.scalp(H,{tm:TM,c1:mix(skin,hair,0.62),c2:mix(skin,hair,0.48),fa:0.7,fb:1,sc:()=>1.024});
 const curls=(n,th1,sf,r,col,tmf)=>{for(let i=0;i<n;i++){const f=(i+0.5)/n,th=Math.acos(1-(1-Math.cos(th1))*f),ph=i*2.39996,rr=r*(0.85+0.3*((i*7)%5)/4);if(tmf&&th>tmf(ph)*0.9)continue;const q=H.p(th,ph,sf(th,ph)+0.5*rr/0.26);A.ball(q.x,q.y,q.z,rr,i%4?col:mix(col,deep,0.3),0.15)}};
 /* rows of cornrows: returns the nape end points of each row */
 const rows=(nr,hang)=>{A.scalp(H,{tm:ph=>ghTM(ph,0.92,1.36,1.95),c1:mix(skin,hair,0.42),sc:()=>1.024});const ends=[];
  for(let k=0;k<nr;k++){const u0=-0.82+1.64*k/(nr-1),pts=[],thEnd=-2.0+0.38*Math.abs(u0);for(let i=0;i<=12;i++){const th=0.9+(thEnd-0.9)*i/12,u=u0*(1-0.28*ghSS(0,1.9,-th)),rho=Math.sqrt(1-u*u);
    const v=V(u,rho*Math.cos(th),rho*Math.sin(th)),s=1.055;pts.push(V(v.x*H.hx*s,H.cy+v.y*H.hy*s,H.cz+v.z*H.hz*s))}
   const lng=hang&&Math.abs(u0)<0.6;if(lng){const e=pts[pts.length-1],x=e.x*1.15;pts.push(V(x,-0.26,-0.315),V(x*1.2,-0.42,-0.335),V(x*1.25,-0.6+Math.abs(u0)*0.08,-0.345))}
   A.tube(pts,{r:0.0205,n:4,step:0.019,max:lng?70:48,bead:0.2,wob:0.35,c:hair,tip:lng?ht:0,tipT:0.86})}};
 /* long / short locs from roots spread over the crown */
 const locs=(N,kind,X)=>{X=X||{};const lng=kind==='long',r=X.r||(lng?0.026:0.025);A.scalp(H,{tm:TMw,c1:X.base||deep,c2:hair,fa:0.3,fb:0.9,sc:()=>1.05});
  for(let i=0;i<N;i++){const f=(i+0.5)/N,th=Math.acos(1-(1-Math.cos(lng?1.18:1.22))*f),ph=ghWr(i*2.39996+0.3),aph=Math.abs(ph),sg=ph<0?-1:1;const s0=(X.s0||1.06)+(1.2-th)*0.045,pts=[];
   if(lng){const phF=aph<1.3?sg*(1.3+0.2*aph/1.3):ph,back=ghSS(2.0,2.6,Math.abs(phF)),thE=1.7+0.25*back;
    for(let k=0;k<=3;k++){const q=k/3;pts.push(H.p(th+(thE-th)*q,ph+(phF-ph)*Math.sqrt(q),s0-0.015*q))}
    const e=pts[3],sx=Math.sin(phF),cz=Math.cos(phF),rq=Math.min(Math.abs(sx)>0.01?0.53/Math.abs(sx):9,cz<-0.01?0.31/-cz:9)+0.03,R1=Math.hypot(e.x,e.z);
    if(rq<0.42){const yE=-0.52-((i*5)%4)*0.03;pts.push(V(sx*(R1*0.4+rq*0.6),-0.2,cz*(R1*0.4+rq*0.6)),V(sx*rq,-0.34,cz*rq),V(sx*(rq+0.01),yE,cz*(rq+0.01)))}
    else{const R2=Math.max(R1+0.03,0.29);pts.push(V(sx*(R1+0.015),(e.y-0.27)/2,cz*(R1+0.015)),V(sx*R2,-0.27,cz*R2))}
    A.tube(pts,Object.assign({r,n:5,step:0.03,max:20,bead:0.1,tw:1,rf:t=>t>0.85?1-(t-0.85)*1.4:1,c:hair,tip:ht,tipT:0.8},X.t||{}))}
   else{/* short: fall over the scalp, front ones flop forward over the forehead */const front=aph<0.9,thE=front?Math.min(th+0.45,1.02):Math.min(th+0.62,aph>2.2?1.95:1.5);
    for(let k=0;k<=3;k++){const q=k/3;pts.push(H.p(th+(thE-th)*q,ph,s0+(q*q)*0.07))}
    const e=pts[3],dn=H.p(thE+0.18,ph,s0+0.06);pts.push(V(dn.x,e.y-0.05,dn.z));A.tube(pts,{r,n:5,step:0.025,max:10,bead:0.1,tw:1,c:hair,tip:ht,tipT:0.72})}}};
 if(HS==='buzz')A.scalp(H,{tm:TM,c1:mix(skin,hair,0.66),c2:mix(skin,hair,0.5),fa:0.75,fb:1,sc:()=>1.026});
 else if(HS==='fade')fade(1.045,0.42,0.66);
 else if(HS==='waves'){fade(1.022,0.62,0.9);const tc=0.35;for(const rho of [0.16,0.32,0.48,0.64,0.8,0.96]){const pts=[];for(let i=0;i<24;i++){const a=i/24*2*PI,rr=rho*(1+0.06*Math.sin(6*a+rho*9));
    let x=Math.sin(rr)*Math.cos(a),y=Math.cos(rr),z=Math.sin(rr)*Math.sin(a);const y2=y*Math.cos(tc)+z*Math.sin(tc),z2=-y*Math.sin(tc)+z*Math.cos(tc);/* tilt the crown back */
    const th=Math.acos(Math.max(-1,Math.min(1,y2))),ph=Math.atan2(x,z2);if(th>TM(ph)*0.86)continue;const s=1.03;pts.push(V(x*H.hx*s,H.cy+y2*H.hy*s,H.cz+z2*H.hz*s))}
   if(pts.length>=20)A.tube(pts,{r:0.0062,n:3,closed:1,step:0.02,max:60,c:sheen})}}
 else if(HS==='hightop'||HS==='flat'){/* one continuous scalp surface: a rounded box (flat top plane + elliptic side wall,
   smooth-min corner) that tapers into the fade at the temples, so it grows out of the head instead of sitting on it like a hat */
  const tall=HS==='hightop';const yT=H.top+(tall?0.24:0.11),Rx=H.hx*0.94,Rz=H.hz*0.96,k=tall?0.11:0.09;const sm=(a,b)=>-k*Math.log(Math.exp(-a/k)+Math.exp(-b/k));
  const sq=(th,ph,tn)=>{const ct=Math.cos(th),st=Math.sin(th);const sT=ct>0.01?Math.min(40,(yT-H.cy)/(ct*H.hy)):40;const e=st*Math.hypot(Math.sin(ph)*H.hx/Rx,Math.cos(ph)*H.hz/Rz);const sS=e>1e-3?Math.min(40,1/e):40;
   const f=ghSS(0.64,0.86,tn);return Math.max(1.022,sm(sT,sS)*(1-f)+1.022*f)};
  A.scalp(H,{tm:TM,R:26,S:36,c1:hair,c2:fadeC,fa:0.76,fb:0.94,sc:sq});
  /* a little texture on top so it reads as hair, kept low so the silhouette stays clean */
  const rr=mkRng(7+(tall?3:0));for(let i=0;i<9;i++){const a=rr()*2*PI,d=Math.sqrt(rr())*0.6;A.ball(Math.sin(a)*d*Rx,yT-0.028,H.cz+Math.cos(a)*d*Rz,0.034,i%3?hair:shade(hair,8),0.1)}}
 else if(HS==='braids'||HS==='braidL')rows(8,HS==='braidL');
 else if(HS==='dreads')locs(30,'long');
 else if(HS==='dreadS')locs(30,'short');
 else if(HS==='twists'){A.scalp(H,{tm:TMw,c1:deep,c2:hair,fa:0.4,fb:0.95,sc:()=>1.04});const N=34;for(let i=0;i<N;i++){const f=(i+0.5)/N,th=Math.acos(1-(1-Math.cos(1.2))*f),ph=i*2.39996,pts=[];
   const thE=Math.min(th+0.42,TMw(ph)+0.05);for(let k=0;k<=3;k++){const q=k/3;pts.push(H.p(th+(thE-th)*q,ph,1.08+0.1*Math.sin(q*2.2)))}A.tube(pts,{r:0.027,n:4,step:0.014,max:12,bead:0.26,tw:1,c:hair,tip:ht,tipT:0.7})}}
 else if(HS==='curly'){const sc=(th,ph,tn)=>1.05+0.06*(1-tn*tn);A.scalp(H,{tm:TMw,c1:deep,c2:hair,fa:0.2,fb:0.9,sc});curls(40,1.15,(th,ph)=>sc(th,ph,th/TMw(ph)),0.05,hair,TMw)}
 else if(HS==='curlyF'){const sc=(th,ph,tn)=>1.024+0.09*(1-ghSS(0.45,0.7,tn));A.scalp(H,{tm:TM,c1:hair,c2:fadeC,fa:0.5,fb:0.7,sc});curls(30,0.78,(th,ph)=>sc(th,ph,th/TM(ph))-0.02,0.047,hair)}
 else if(HS==='afro'){const C0=V(0,H.cy,H.cz),Cb=V(0,H.cy+0.085,H.cz-0.06),Rb=0.35*fw,D=V(0,0,0),Q=new T3.Vector3().subVectors(C0,Cb);
  const ball=(th,ph)=>{D.set(Math.sin(th)*Math.sin(ph)*H.hx,Math.cos(th)*H.hy,Math.sin(th)*Math.cos(ph)*H.hz);const a=D.dot(D),bb=2*D.dot(Q),c=Q.dot(Q)-Rb*Rb;return(-bb+Math.sqrt(Math.max(0,bb*bb-4*a*c)))/(2*a)};
  const atm=ph=>ghTM(ph,0.56,1.58,2.1)/* front hairline sits up off the brow */,asc=(th,ph,tn)=>{const s=ball(th,ph);return s+(1.03-s)*ghSS(Math.cos(ph)>0?0.8-0.12*Math.cos(ph):0.9,1,tn)};
  A.scalp(H,{tm:atm,R:14,S:32,c1:hair,c2:deep,fa:0.8,fb:1.05,cn:(th,ph)=>0.3+0.5*ghNz(th,ph,2.2),sc:asc});
  curls(46,1.3,(th,ph)=>asc(th,ph,th/atm(ph))-0.13,0.062,hair,atm)}
 else if(HS==='puff'){A.scalp(H,{tm:TM,c1:sheen,c2:hair,fa:0,fb:0.5,sc:()=>1.022});A.ball(0,H.top+0.04,H.cz-0.1,0.135,hair,0.07);b.part('ptie',()=>new T3.TorusGeometry(1,0.35,5,14),cx(L.hb||'#16181d'),0,H.top-0.045,H.cz-0.085,0.075,0.075,0.075,PI/2-0.35,0,0)}
 else if(HS==='part'){const sc=(th,ph,tn)=>1.024+(1.05-1.024)*(1-ghSS(0.42,0.71,tn));A.scalp(H,{tm:TM,c1:hair,c2:fadeC,fa:0.42,fb:0.66,sc});const pts=[];
  for(let i=0;i<=8;i++){const ph=0.55+i*0.2,tm=TM(ph),tn=0.47;pts.push(H.p(tm*tn,ph,sc(0,0,tn)+0.012))}A.tube(pts,{r:0.0095,n:4,step:0.02,c:mix(skin,'#ffffff',0.18)});
  const ph2=1.5,q1=H.p(TM(ph2)*0.47,ph2,1.055),q2=H.p(TM(ph2)*0.64,ph2+0.2,1.045);A.tube([q1,q2],{r:0.0085,n:4,c:mix(skin,'#ffffff',0.18)})}
 else if(HS==='locknot'){A.scalp(H,{tm:TMw,c1:deep,c2:hair,fa:0.2,fb:0.9,sc:()=>1.045});const K=V(0,H.top+0.07,H.cz-0.05);
  for(let i=0;i<18;i++){const ph=i/18*2*PI,th0=TMw(ph)*0.93,pts=[];for(let k=0;k<=3;k++){const q=k/3;pts.push(H.p(th0*(1-q*0.75),ph,1.07+q*0.04))}pts.push(V(K.x+Math.sin(ph)*0.04,K.y-0.04,K.z+Math.cos(ph)*0.04));A.tube(pts,{r:0.023,n:5,step:0.03,max:14,bead:0.1,tw:1,c:hair})}
  const coil=[];for(let i=0;i<=26;i++){const a=i/26*2.3*2*PI,rr=0.07-0.04*i/26;coil.push(V(K.x+Math.cos(a)*rr,K.y-0.03+0.085*i/26,K.z+Math.sin(a)*rr))}A.tube(coil,{r:0.03,n:5,step:0.03,max:30,bead:0.08,tw:1,c:hair,tip:ht,tipT:0.85});
  [-1,1].forEach(sg=>A.tube([V(sg*0.03,K.y-0.02,K.z-0.04),V(sg*0.05,H.top-0.08,H.cz-0.27),V(sg*0.07,-0.12,-0.29),V(sg*0.08,-0.4,-0.34)],{r:0.024,n:5,step:0.03,max:20,bead:0.1,tw:1,c:hair,tip:ht,tipT:0.8}))}
 else if(HS==='long')locs(20,'long',{r:0.048,s0:1.11,base:hair,t:{n:6,bead:0,tw:0,tip:0,step:0.035}});
 else if(HS==='mullet'){fade(1.05,0.6,0.85);for(let i=0;i<13;i++){const ph=PI-1.15+i*2.3/12,th=1.15+((i*3)%4)*0.04,a=H.p(th,ph,1.06),m=H.p(1.95,ph,1.08),sx=Math.sin(ph),cz=Math.cos(ph),R=Math.hypot(m.x,m.z)+0.03;
   A.tube([a,H.p(1.55,ph,1.08),m,V(sx*R,-0.25-((i*5)%3)*0.02,cz*R)],{r:0.034,n:6,step:0.035,max:12,rf:t=>t>0.8?1-(t-0.8)*2:1,c:hair})}}
 else if(HS==='bun'||HS==='slick'||HS==='pony'){const pomp=HS==='slick'?0.05:0.015;A.scalp(H,{tm:ph=>ghTM(ph,0.95,1.38,HS==='slick'?2.0:1.9),c1:sheen,c2:hair,fa:0,fb:0.55,sc:(th,ph,tn)=>1.03+pomp*Math.exp(-(th-0.5)*(th-0.5)/0.08)*Math.max(0,Math.cos(ph))});
  for(let k=-3;k<=3;k++){const ph0=k*0.18,pts=[];for(let i=0;i<=8;i++){const q=i/8,th=0.86-q*0.86;pts.push(H.p(th,ph0,1.035+pomp*Math.exp(-(th-0.5)*(th-0.5)/0.08)+0.002))}
   for(let i=1;i<=6;i++){const q=i/6,th=q*1.6;pts.push(H.p(th,PI-ph0*(1-q*0.4),1.035))}A.tube(pts,{r:0.0045,n:3,step:0.03,max:30,c:deep})}
  if(HS==='pony'){const y0=H.top-0.13,z0=H.cz-0.255;b.part('ptie',()=>new T3.TorusGeometry(1,0.35,5,14),cx(L.hb||'#1b1d22'),0,y0,z0,0.042,0.042,0.042,0.5,0,0);A.tube([V(0,y0+0.01,z0+0.02),V(0,y0-0.03,z0-0.045),V(0,-0.08,-0.315),V(0,-0.26,-0.34),V(0.01,-0.44,-0.345)],{r:0.046,n:7,step:0.03,max:18,rf:t=>t<0.12?0.7+t*2.5:1-0.55*(t-0.12),c:hair,tip:ht,tipT:0.82})}
  if(HS==='bun'){A.ball(0,H.top-0.03,H.cz-0.19,0.085,hair,0.05,0.075);b.part('ptie',()=>new T3.TorusGeometry(1,0.35,5,14),'#1b1d22',0,H.top-0.055,H.cz-0.155,0.05,0.05,0.05,0.9,0,0)}}
 else if(HS==='mohawk'){buzzSides();const n=10;for(let i=0;i<n;i++){const q=i/(n-1),th=-0.85+q*2.35,ph=th<0?0:PI,ath=Math.abs(th),h=0.06+0.08*Math.sin(Math.min(1,(q+0.15))*PI*0.85);
   const ts=th+0.15,base=H.p(ath,ph,0.99),tip=H.p(Math.abs(ts),ts<0?0:PI,1.0+h/0.26);A.tube([base,base.clone().lerp(tip,0.5),tip],{r:0.036,n:5,max:4,rf:t=>1-t*0.88,c:hair,tip:ht,tipT:0.6})}
  const rp=[];for(let i=0;i<=10;i++){const th=-0.9+i*0.24;rp.push(H.p(Math.abs(th),th<0?0:PI,1.03))}A.tube(rp,{r:0.035,n:5,step:0.04,c:hair})}
 else if(HS==='frohawk'){buzzSides();const fc=ht?mix(hair,ht,0.55):hair;for(let i=0;i<14;i++){const q=i/13,th=-0.85+q*2.3,ath=Math.abs(th),ph=th<0?0:PI,r=0.06+0.03*Math.sin(q*PI),c=H.p(ath,ph,1.0+r*0.5/0.27);A.ball(c.x+(i%2?0.012:-0.012),c.y,c.z,r,i%3===1?mix(fc,deep,0.25):fc,0.16)}}
 else return false;
 if(!A.empty())b.add(A.geo(),'#ffffff',0,0,0,1,1,1);return true}
/* hair outside the helmet (helmet on): locs / braids hanging below the back rim. Returns true if it drew something. */
function ghOut(b,L,hair){const T3=THREE,A=ghAcc(),V=A.V,HS=L.hr,ht=L.ht||0;
 const hang=(n,arc,long,r,o)=>{for(let i=0;i<n;i++){const ph=PI-arc+i*(2*arc/(n-1)),sx=Math.sin(ph),cz=Math.cos(ph);const rq=Math.min(Math.abs(sx)>0.01?0.53/Math.abs(sx):9,cz<-0.01?0.31/-cz:9)+0.03;
   const a=V(sx*0.25,-0.19,cz*0.27),R1=0.31;let pts;
   if(long&&rq<0.43){const yE=-long-((i*5)%4)*0.03;pts=[a,V(sx*R1,-0.3,cz*R1),V(sx*rq,-0.38,cz*rq),V(sx*(rq+0.01),yE,cz*(rq+0.01))]}
   else pts=[a,V(sx*R1,-0.29,cz*R1),V(sx*0.33,-0.34,cz*0.33)];
   A.tube(pts,Object.assign({r,n:5,step:0.035,max:14,bead:0.1,tw:1,c:hair,tip:ht,tipT:0.78},o||{}))}};
 if(HS==='dreads')hang(15,1.3,0.56,0.027);
 else if(HS==='dreadS')hang(11,1.2,0,0.025);
 else if(HS==='locknot')hang(7,0.7,0.45,0.025);
 else if(HS==='braidL')hang(5,0.42,0.6,0.02,{n:4,bead:0.2,wob:0.35,step:0.019,max:34,tipT:0.86});
 else if(HS==='afro'){A.ball(0,-0.255,-0.255,0.17,hair,0.08,0.06)}
 else if(HS==='twists')hang(9,1.1,0,0.022,{bead:0.24});
 else if(HS==='long')hang(11,1.15,0.44,0.04,{n:6,bead:0,tw:0,tip:0,step:0.04});
 else if(HS==='mullet')hang(9,1.0,0.27,0.034,{n:6,bead:0,tw:0,tip:0,step:0.04});
 else if(HS==='pony'){A.tube([V(0,-0.2,-0.29),V(0,-0.29,-0.335),V(0,-0.42,-0.355),V(0.01,-0.6,-0.36)],{r:0.05,n:7,step:0.03,rf:t=>1-0.5*t,c:hair,tip:ht,tipT:0.8});b.part('ptie',()=>new T3.TorusGeometry(1,0.35,5,14),'#1b1d22',0,-0.27,-0.33,0.046,0.046,0.046,1.2,0,0)}
 else return false;
 if(!A.empty())b.add(A.geo(),'#ffffff',0,0,0,1,1,1);return true}
const GR_HS=[0.36,0.342,0.389];/* helmet shell radii (x,y,z) */
function gearGeo(L,C){const key=JSON.stringify(L)+'|'+[C.jer,C.pant,C.helm,C.str].join();let G=GRGEO.get(key);if(G)return G;
 const T3=THREE,cx=v=>v==='p'?C.jer:v==='s'?C.str:v==='h'?C.helm:v;const skin=GR_SKIN[L.sk|0]||GR_SKIN[3],hair=GR_HAIRC[L.hc|0]||GR_HAIRC[0];
 const str=C.str||C.jer;const dk=shade(C.helm,-45),dkk='#1b1d22';
 /* ---- legs ---- */
 const leg=s=>{const b=grB();b.box(C.pant,0,-0.25,0,0.31,0.54,0.33).box(str,s*0.158,-0.25,0,0.02,0.5,0.07).box(C.pant,0,-0.47,0.16,0.26,0.13,0.06);
  b.box(L.ks==='leg'?cx(L.ksc):skin,0,-0.71,0,0.245,0.38,0.265);if(L.ks==='knee')b.box(cx(L.ksc),0,-0.585,0,0.265,0.13,0.285);
  if(L.so==='low')b.box(cx(L.soc),0,-0.85,0,0.262,0.09,0.282);else b.box(cx(L.soc),0,-0.755,0,0.262,0.27,0.282);
  const cl=cx(L.cl);b.box(cl,0,-0.925,0.05,0.28,0.12,0.42).box(String(cl).toLowerCase()==='#ffffff'?'#2a2c31':'#f2f2f2',0,-0.985,0.05,0.29,0.03,0.43).box(cl==='#16181d'||cl==='#ffffff'?str:'#ffffff',s*0.141,-0.92,0.04,0.012,0.05,0.22);return b.build()};
 /* ---- torso ---- */
 const tb=grB();tb.box(C.jer,0,0.38,0,0.78,0.72,0.46).box(C.jer,0,0.78,0,1.0,0.3,0.58).box(str,-0.37,0.78,0,0.07,0.305,0.585).box(str,0.37,0.78,0,0.07,0.305,0.585)
  .box(C.pant,0,-0.05,0,0.74,0.2,0.44).box('#1f2126',0,0.04,0,0.79,0.07,0.47).box(skin,0,1.01,0.01,0.19,0.24,0.19);
 tb.sph(str,0,.912,0,.255,.048,.215).sph('#202631',0,.932,0,.196,.043,.175);
 for(const side of [-1,1])tb.sph(C.jer,side*.423,.75,0,.16,.177,.26);
 if(L.nr)tb.part('nroll',()=>new T3.TorusGeometry(1,0.32,6,14),C.jer,0,0.95,-0.03,0.19,0.19,0.2,PI/2,0,0);
 if(L.tw)tb.box('#f6f6f2',0.2,-0.17,0.238,0.17,0.32,0.02).box('#e2e2dc',0.2,-0.02,0.24,0.18,0.05,0.03);
 /* ---- arms ---- */
 const arm=side=>{const b=grB();const sl=L.sl==='B'||L.sl===(side<0?'L':'R');const fore=sl?cx(L.slc):skin;
  b.box(C.jer,0,-0.12,0,0.26,0.3,0.26).box(str,0,-0.23,0,0.265,0.045,0.265).box(fore,0,-0.47,0,0.2,0.42,0.2);
  if(L.ep)b.box(cx(L.ep),0,-0.42,0,0.225,0.1,0.225);if(L.wb===2||L.wb===1&&side<0)b.box(cx(L.wbc),0,-0.625,0,0.225,0.08,0.225);
  b.sph(cx(L.gl),0,-0.73,0.005,0.12,0.125,0.1).box(cx(L.gl),side*-0.08,-0.7,0.06,0.05,0.09,0.05);return b.build()};
 /* ---- helmet: shiny shell ---- */
 const hs=grB(),[ax,ay,az]=GR_HS,H=C.helm;
 hs.part('cap',()=>new T3.SphereGeometry(1,20,8,0,2*PI,0,1.3),H,0,0,0,ax,ay,az).part('band',()=>new T3.SphereGeometry(1,20,7,PI/2+0.62,2*PI-1.24,1.3,1.15),H,0,0,0,ax,ay,az);
 hs.part('strF',()=>new T3.SphereGeometry(1,2,10,PI/2-0.075,0.15,0.04,1.26),str,0,0,0,ax*1.015,ay*1.015,az*1.015).part('strB',()=>new T3.SphereGeometry(1,2,12,3*PI/2-0.075,0.15,0.04,2.3),str,0,0,0,ax*1.015,ay*1.015,az*1.015);
 if(L.hs==='speed'){hs.sph(H,-0.27,-0.17,0.165,0.06,0.13,0.13,0,-0.45,0).sph(H,0.27,-0.17,0.165,0.06,0.13,0.13,0,0.45,0).sph(H,0,-0.235,-0.325,0.25,0.05,0.11,0.45,0,0)
  .lo(dkk,-0.13,0.29,-0.14,0.03,0.012,0.075,0.5,0,0).lo(dkk,0.13,0.29,-0.14,0.03,0.012,0.075,0.5,0,0)}
 else if(L.hs==='flex'){const p2=shade(H,-22);const rF=()=>new T3.SphereGeometry(1,2,10,PI/2-0.1,0.2,0.05,1.25),rB=()=>new T3.SphereGeometry(1,2,12,3*PI/2-0.1,0.2,0.05,2.2);
  [-0.36,0.36].forEach(z=>{hs.part('rdgF',rF,p2,0,0,0,ax*1.03,ay*1.03,az*1.03,0,0,z).part('rdgB',rB,p2,0,0,0,ax*1.03,ay*1.03,az*1.03,0,0,z)});
  hs.sph(H,-0.255,-0.18,0.16,0.07,0.15,0.15,0,-0.4,0).sph(H,0.255,-0.18,0.16,0.07,0.15,0.15,0,0.4,0).sph(p2,0,-0.25,-0.31,0.27,0.06,0.12,0.5,0,0)
  .lo(dkk,-0.33,0.1,-0.1,0.02,0.05,0.09).lo(dkk,0.33,0.1,-0.1,0.02,0.05,0.09)}
 if(L.vi==='tint'||L.vi==='chrome')hs.part('visor',()=>new T3.CylinderGeometry(1,1,1,16,1,true,-0.95,1.9),L.vi==='tint'?'#101216':'#d9e3f0',0,0.0,0.07,0.29,0.11,0.27);
 /* ---- helmet-on matte bits: face, mask, ear holes, outside hair ---- */
 const hm=grB(),mc=cx(L.mc);
const hc=grB();
 hm.sph(skin,0,-0.07,0.075,0.25,0.28,0.25);const face=(b,z,y0)=>{/* eyes, eye black, nose, mouth or grill */const e=(+L.es||0.085)*(+L.fw||1),ns=+L.ns||1;b.lo('#ffffff',-e,y0+0.01,z-0.025,0.034,0.026,0.02).lo('#ffffff',e,y0+0.01,z-0.025,0.034,0.026,0.02).lo('#1a1410',-e,y0+0.01,z-0.008,0.017,0.017,0.012).lo('#1a1410',e,y0+0.01,z-0.008,0.017,0.017,0.012);
  if(L.eb)b.box('#121212',-e,y0-0.035,z-0.02,0.075,0.026,0.02).box('#121212',e,y0-0.035,z-0.02,0.075,0.026,0.02);
  b.box(shade(skin,-12),0,y0-0.06,z+0.005*(ns-1),0.045*ns,0.075*(0.8+ns*0.2),0.04*ns);if(L.gr)b.box(L.gr==='gold'?'#ffcf3d':'#e6ebf2',0,y0-0.135,z-0.012,0.13,0.034,0.03).box(L.gr==='gold'?'#a87a10':'#8f98a5',0,y0-0.135,z-0.004,0.13,0.006,0.03);
  else b.box('#5a2a22',0,y0-0.135,z-0.016,0.1,0.022,0.02)};
 face(hm,0.325,-0.02);
 const maskBits=B=>{B.cyl(dk,-0.352,-0.06,0.02,0.045,0.02,0,0,PI/2).cyl(dk,0.352,-0.06,0.02,0.045,0.02,0,0,PI/2);
 const bar=y=>B.part('mbar',()=>new T3.TorusGeometry(1,0.1,5,16,PI),mc,0,y,0.17,0.275,0.25,0.2,PI/2,0,0);
 B.box(mc,-0.262,-0.13,0.2,0.03,0.24,0.03).box(mc,0.262,-0.13,0.2,0.03,0.24,0.03);
 if(L.fm==='open'){bar(-0.12);bar(-0.23)}
 else if(L.fm==='bar'){bar(-0.07);bar(-0.2);bar(-0.265);B.box(mc,0,-0.2,0.37,0.026,0.1,0.026)}
 else{bar(-0.03);bar(-0.1);bar(-0.17);bar(-0.245);B.box(mc,-0.075,-0.14,0.36,0.024,0.24,0.024).box(mc,0.075,-0.14,0.36,0.024,0.24,0.024)}
 B.box('#f4f4f4',0,-0.3,0.25,0.1,0.05,0.04).box('#f4f4f4',-0.17,-0.25,0.18,0.02,0.02,0.14,0.6,0.5,0).box('#f4f4f4',0.17,-0.25,0.18,0.02,0.02,0.14,0.6,-0.5,0);
 if(L.vi==='clear')B.part('visor',()=>new T3.CylinderGeometry(1,1,1,16,1,true,-0.95,1.9),'#bcd3e6',0,0.055,0.07,0.292,0.014,0.272).part('visor',()=>new T3.CylinderGeometry(1,1,1,16,1,true,-0.95,1.9),'#bcd3e6',0,-0.055,0.07,0.292,0.014,0.272);
 if(L.mg)B.box(cx(L.mg),0.05,-0.29,0.37,0.02,0.08,0.02).box(cx(L.mg),0.05,-0.335,0.37,0.085,0.045,0.05);};
 maskBits(hm);maskBits(hc);
 const strands=(b,on,n,arc,rr,r0,l0,lv,tip)=>{for(let i=0;i<n;i++){const a=PI-arc+i*(2*arc/(n-1)),len=l0+((i*7)%5)*lv;const y0=on?-0.2:0.02,x=Math.sin(a)*rr,z=Math.cos(a)*rr;
   b.taper(hair,x,y0-len/2,z,r0,len,-Math.cos(a)*0.2,0,Math.sin(a)*0.2);if(tip)b.lo(tip,x*1.06,y0-len+0.015,z*1.06,r0*1.15,0.05,r0*1.15)}};
 const hairOut=(b,on)=>{
  if(on&&ghOut(b,L,hair)){}
  else if(L.hr==='pony'){const y0=on?-0.24:-0.04,z0=on?-0.35:-0.27;b.box(L.ht||'#1b1d22',0,y0+0.02,z0,0.085,0.045,0.085).taper(hair,0,y0-0.17,z0-0.06,0.068,0.34,0.38,0,0)}
  else if(L.hr==='long')strands(b,on,on?8:11,on?1.0:1.75,on?0.27:0.235,0.062,on?0.36:0.44,0.025,0);
  else if(on&&L.hr==='mullet')strands(b,on,9,0.95,0.28,0.05,0.16,0.02,0);
  else if(on&&L.hr==='bun')b.sph(hair,0,-0.26,-0.36,0.07,0.065,0.065);
  if(on&&L.du)b.box(cx(L.du),-0.05,-0.36,-0.33,0.07,0.26,0.02,0.2,0,0.08).box(cx(L.du),0.05,-0.34,-0.33,0.07,0.22,0.02,0.2,0,-0.08)};
 hairOut(hm,true);
 /* ---- bare head (helmet off: celebrations, Locker Room) ---- */
 const bh=grB();grBare(bh,L,skin,hair,face,hairOut,cx);
 hc.sph('#2a2c31',0,-0.07,0.06,0.24,0.27,0.24);G={legL:leg(-1),legR:leg(1),tor:tb.build(),armL:arm(-1),armR:arm(1),hS:hs.build(),hM:hm.build(),hC:hc.build(),bare:bh.build()};
 if(GRGEO.size>160){const k0=GRGEO.keys().next().value;GRGEO.delete(k0)}GRGEO.set(key,G);return G}
/* team colours as the stock model uses them */
function grCols(T,tm){
 const road=tm===1&&T.ftT&&T.ftT.badge;
 return {jer:road?'#fafafa':T.p,pant:T.pt||(tm===0?T.s:'#f4f4f4'),helm:T.h||T.p,str:road?T.p:T.s||'#ffffff'};
}
/* hook from f_render: put the look on a model (in-game PM entry or a Locker Room rig) */
function gearApply(m,L,T,tm){const T3=THREE,M=grMats();m._look=L;
 if(!m._gm){[m.lL,m.lR,m.tor,m.aL,m.aR,m.hd].forEach(o=>o.children.forEach(c=>{if(c.isMesh&&c!==m.nF&&c!==m.nB)c.visible=false}));
  const mk=(par,mat)=>{const x=new T3.Mesh(new T3.BufferGeometry(),mat);par.add(x);return x};
  m._gm={lL:mk(m.lL,M.m),lR:mk(m.lR,M.m),tor:mk(m.tor,M.m),aL:mk(m.aL,M.m),aR:mk(m.aR,M.m),hS:mk(m.hd,M.s),hM:mk(m.hd,M.m),bare:mk(m.hd,M.m),carry:mk(m.aR,M.s),carryM:mk(m.aR,M.m)};
  const c=m._gm.carry,c2=m._gm.carryM;[c,c2].forEach(x=>{x.position.set(0.16,-0.82,0.05);x.rotation.set(0.25,PI/2,0.2);x.scale.setScalar(0.72)})}
 const G=gearGeo(L,grCols(T,tm)),g=m._gm;g.lL.geometry=G.legL;g.lR.geometry=G.legR;g.tor.geometry=G.tor;g.aL.geometry=G.armL;g.aR.geometry=G.armR;g.hS.geometry=G.hS;g.hM.geometry=G.hM;g.bare.geometry=G.bare;g.carry.geometry=G.hS;g.carryM.geometry=G.hC;
 if(m.decals&&m.badgePath!==T.ftT?.badge){
  m.decals.forEach(o=>{m.hd.remove(o);o.geometry.dispose()});
  m.decals[0].material.map.dispose();m.decals[0].material.dispose();m.decals=null;
 }
 if(T.ftT?.badge&&!m.decals){
  m.badgePath=T.ftT.badge;
  const cache=m.badgeCache||{};
  if(!cache.mat){
  const im=collegeMark(T.ftT),map=new T3.Texture(im);
  map.colorSpace=T3.SRGBColorSpace;
  if(im.complete)map.needsUpdate=true;else im.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  cache.mat=new T3.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  }
  const mat=cache.mat;
  m.decals=[-1,1].map(side=>{
   const patch=new T3.Mesh(new T3.PlaneGeometry(.31,.29),mat);
   patch.position.set(side*.364,.012,0);patch.rotation.y=side*PI/2;
   m.hd.add(patch);return patch;
  });
 }
 m._ho=null;gearHelm(m,false)}
function gearHelm(m,off){if(!m._gm||m._ho===off)return;m._ho=off;if(m.decals)m.decals.forEach(o=>o.visible=!off);const g=m._gm;g.hS.visible=g.hM.visible=!off;g.bare.visible=g.carry.visible=g.carryM.visible=off}
/* per frame, per player (cheap): re-dress when the player in this slot changes, helmet off while celebrating */
function gearSync(m,p,TM,st){try{const key=p.tm+':'+p.role+':'+p.num;if(m._gk!==key){const ro=st&&st.ro&&st.ro[p.tm];if(!ro&&m._look)return;m._gk=key;const ti=st&&st.cfg?st.cfg.t[p.tm]:p.tm;let L=null;
   if(ro){const e=[].concat(ro.o||[],ro.d||[],[ro.k,ro.p]).find(x=>x&&(p.ftId?x.ftId===p.ftId:x.num===p.num&&x.role===p.role));if(e)L=e.look||gearLook(ti,e.role,st.cfg&&st.cfg.net&&GEAR_FORCE?GEAR_FORCE[p.tm]:GS.t[ti])}
   if(!L)L=gearLook(ti,'n'+p.num,null);gearApply(m,L,TM[p.tm],p.tm)}
  gearHelm(m,!!(p.cele&&m._look&&m._look.ho))}catch(e){if(!gearSync.w){gearSync.w=1;console.warn('gear',e)}}}
/* ---------- a stand-alone rig (Locker Room preview, test line-ups) ---------- */
function grRig(){const T3=THREE,g=new T3.Group,body=new T3.Group;g.add(body);const hip=new T3.Group;hip.position.y=1.0;body.add(hip);const lL=new T3.Group,lR=new T3.Group;lL.position.x=-0.18;lR.position.x=0.18;hip.add(lL,lR);
 const tor=new T3.Group;tor.position.y=1.0;body.add(tor);const aL=new T3.Group,aR=new T3.Group;aL.position.set(-0.52,0.8,0);aR.position.set(0.52,0.8,0);tor.add(aL,aR);const hd=new T3.Group;hd.position.y=1.24;tor.add(hd);
 const pl=new T3.PlaneGeometry(0.56,0.5);const nF=new T3.Mesh(pl,new T3.MeshBasicMaterial({transparent:true,depthWrite:false})),nB=new T3.Mesh(pl,nF.material);nF.position.set(0,0.42,0.236);nB.position.set(0,0.48,-0.236);nB.rotation.y=PI;tor.add(nF,nB);
 const sh=new T3.Mesh(new T3.CircleGeometry(0.62,20),new T3.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false}));sh.rotation.x=-PI/2;sh.position.y=0.01;g.add(sh);
 return{g,body,hip,lL,lR,tor,aL,aR,hd,nF,nB}}
function grNum(rig,T,num){const old=rig.nF.material.map;const t=cTex(128,112,(x,w,h)=>{x.font='900 96px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle=grCols(T,tm).jer;x.fillStyle=tm===1&&T.ftT?.badge?T.p:T.jn||'#ffffff';x.strokeText(String(num),w/2,h/2+6);x.fillText(String(num),w/2,h/2+6)});rig.nF.material.map=t;rig.nF.material.needsUpdate=true;if(old)old.dispose()}
function grStage(cv,o){o=o||{};const T3=THREE;const R=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:!!o.keep});R.setPixelRatio(Math.min(2,devicePixelRatio||1));if(T3.SRGBColorSpace)R.outputColorSpace=T3.SRGBColorSpace;
 const SC=new T3.Scene;SC.add(new T3.HemisphereLight(0xf2f6ff,0x5a4a3a,1.35));const sun=new T3.DirectionalLight(0xfff2e0,1.55);sun.position.set(3,6,6);SC.add(sun);const rim=new T3.DirectionalLight(0x9ec4ff,0.7);rim.position.set(-4,3,-5);SC.add(rim);
 const CAM=new T3.PerspectiveCamera(o.fov||28,1,0.1,80);const fit=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||300;R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()};fit();
 return{R,SC,CAM,fit,dispose(){try{SC.traverse(x=>{if(x.geometry&&!GRGEO_has(x.geometry))x.geometry.dispose()});R.dispose();R.forceContextLoss()}catch(e){}}}}
function GRGEO_has(g){for(const G of GRGEO.values())for(const k in G)if(G[k]===g)return true;for(const k in GRP)if(GRP[k]===g)return true;return false}
/* the 3D preview in the Locker Room: rotate with drag, idle sway */
function grPreview(cv){const st=grStage(cv);const rig=grRig();st.SC.add(rig.g);const T3=THREE;
 const floor=new T3.Mesh(new T3.CircleGeometry(1.6,40),new T3.MeshLambertMaterial({color:0x3c8a37}));floor.rotation.x=-PI/2;st.SC.add(floor);
 let yaw=0.5,drag=null,auto=1,raf=0,t=0,last=performance.now(),off=false,dead=false;const zoom={y:1.3,d:5.2};
 const pd=e=>{drag={x:e.clientX,y:yaw};auto=0;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)},pm=e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*0.012},pu=()=>{drag=null;setTimeout(()=>{if(!drag)auto=1},2500)};
 cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
 const loop=now=>{if(dead)return;raf=requestAnimationFrame(loop);const dt=Math.min(0.05,(now-last)/1000);last=now;t+=dt;if(auto)yaw+=dt*0.55;rig.g.rotation.y=yaw;
  rig.aL.rotation.z=0.12+Math.sin(t*1.6)*0.03;rig.aR.rotation.z=-0.12-Math.sin(t*1.6)*0.03;rig.aR.rotation.x=off?-0.25:0;rig.body.position.y=Math.sin(t*1.6)*0.015;rig.hd.rotation.y=Math.sin(t*0.7)*0.12;
  if(cv.clientWidth&&(cv.width!==Math.round(cv.clientWidth*st.R.getPixelRatio())))st.fit();const a=st.CAM.aspect;const d=zoom.d*(a<0.8?1.25:1)*((cv.clientHeight||400)<320&&zoom.d>3?1.18:1);st.CAM.position.set(0,zoom.y+0.35,d);st.CAM.lookAt(0,zoom.y,0);st.R.render(st.SC,st.CAM)};raf=requestAnimationFrame(loop);
 return{set(L,T,tm,num){gearApply(rig,L,T,tm);gearHelm(rig,off);grNum(rig,T,num)},helm(v){off=v;gearHelm(rig,v)},zoom(face){zoom.y=face?2.05:1.3;zoom.d=face?2.6:5.2},
  dispose(){dead=true;cancelAnimationFrame(raf);cv.removeEventListener('pointerdown',pd);st.dispose()}}}
/* a static line-up of players (tests / screenshots) */
function gearLineup(cv,items,o){o=o||{};const st=grStage(cv,{keep:1,fov:o.fov||24});const n=items.length;const sp=o.sp||1.25;
 items.forEach((it,i)=>{const r=grRig();r.g.position.x=(i-(n-1)/2)*sp;r.g.rotation.y=it.yaw!=null?it.yaw:(i-(n-1)/2)*-0.12;st.SC.add(r.g);const T=it.T||TEAMS[it.ti||0];gearApply(r,it.look,T,it.tm|0);gearHelm(r,!!it.off);grNum(r,T,it.num||(10+i));if(it.off){r.aR.rotation.x=-0.3}});
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,20),new THREE.MeshLambertMaterial({color:0x3f8f3a}));fl.rotation.x=-PI/2;st.SC.add(fl);st.SC.background=new THREE.Color(0x9fb7e0);
 st.CAM.position.set(0,o.y||1.9,o.d||(n*1.5+1.5));st.CAM.lookAt(0,o.ly||1.55,0);st.R.render(st.SC,st.CAM);return st}
/* ---------- Locker Room ---------- */
const GR_CSS=`#grLocker .srBox{height:100%;max-height:calc(100% - 4px)}.grBody{display:flex;flex:1;min-height:0}
.grPv{flex:0 0 40%;position:relative;background:radial-gradient(ellipse at 50% 35%,#3a5f9e 0%,#1b2b4d 60%,#0f1830 100%);min-height:200px}
.grPv canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.grNm{position:absolute;left:10px;top:8px;color:#fff;font:900 18px "Baloo 2",Nunito;text-shadow:0 2px 4px #0008;pointer-events:none}.grNm small{display:block;font:800 12px Nunito;opacity:.85}
.grPvB{position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.grPvB button{min-height:36px;border:0;border-radius:10px;padding:0 12px;font:900 13px Nunito;background:#ffffffe6;color:#1d2433;cursor:pointer}.grPvB button.on{background:#ffd21a}
.grCtl{flex:1;min-width:0}.grChips{display:flex;gap:5px;overflow-x:auto;padding:2px 0 8px;-webkit-overflow-scrolling:touch}.grChips button{flex:0 0 auto;min-height:38px;border:0;border-radius:10px;padding:2px 9px;font:900 12px Nunito;background:#e8ecf3;color:#1d2433;cursor:pointer;line-height:1.05}.grChips button small{display:block;font:700 10px Nunito;opacity:.75}.grChips button.on{background:#1d2433;color:#fff}
.grSec{font:900 12px Nunito;letter-spacing:1px;text-transform:uppercase;color:#7a4a12;margin:10px 0 2px;border-bottom:2px solid #f0e2cc;padding-bottom:2px}
.grRow{display:flex;align-items:center;gap:8px;margin:5px 0;flex-wrap:wrap}.grRow>label{flex:0 0 118px;font:900 13px Nunito;color:#1d2433}.grV{display:flex;gap:5px;flex-wrap:wrap;align-items:center;flex:1;min-width:0}
.grV button.o{min-height:32px;border:0;border-radius:8px;padding:0 10px;font:800 12.5px Nunito;background:#e8ecf3;color:#1d2433;cursor:pointer}.grV button.o.on{background:#1d2433;color:#fff}
.grSw{width:28px;height:28px;min-height:0;min-width:0;flex:0 0 28px;box-sizing:border-box;border-radius:50%;border:2px solid #0002;cursor:pointer;padding:0;position:relative}.grSw.on{outline:3px solid #1d2433;outline-offset:2px}.grSw.no{background:repeating-linear-gradient(45deg,#fff 0 4px,#e33 4px 6px)}
.grV input{min-height:34px;border:2px solid #d5dbe6;border-radius:9px;padding:0 10px;font:800 14px Nunito;width:170px;max-width:100%}.grV input.n{width:70px}
#grSaved{font:900 13px Nunito;color:#9ff0b4;min-width:54px;text-align:right}
@media (max-width:700px),(max-aspect-ratio:3/4){.grBody{flex-direction:column}.grPv{flex:0 0 38%}.grRow>label{flex-basis:96px;font-size:12.5px}}
@media (max-height:460px){.grPv{flex-basis:36%}.grPvB{gap:4px;bottom:5px}.grPvB button{min-height:28px;padding:0 8px;font-size:11.5px}.grNm{font-size:15px}.grRow{margin:3px 0}.grSec{margin-top:6px}.grRow>label{flex-basis:100px}}`;
const GR_UI=[['Player',[['nm','Name','text'],['num','Number','num']]],
 ['Look',[['sk','Skin tone','skin'],['hr','Hair','opt'],['hc','Hair colour','hair'],['ht','Hair tips','col0'],['fh','Facial hair','opt'],['gr','Grill','opt'],['hb','Headband','col0'],['du','Durag','col0']]],
 ['Face',[['fw','Face width','opt'],['fl','Face length','opt'],['br','Eyebrows','opt'],['es','Eye spacing','opt'],['ns','Nose','opt'],['er','Ears','opt']]],
 ['Helmet',[['hs','Helmet','opt'],['fm','Face mask','opt'],['mc','Mask colour','col'],['vi','Visor','opt'],['mg','Pro Guard Mouthpiece','col0'],['eb','Eye black','bool'],['nr','Neck roll','bool']]],
 ['Arms',[['sl','Arm sleeves','opt'],['slc','Sleeve colour','col'],['wb','Wristbands','opt'],['wbc','Band colour','col'],['ep','Elbow pads','col0'],['gl','Gloves','col']]],
 ['Legs',[['tw','Waist towel','bool'],['ks','Leg sleeves','opt'],['ksc','Leg sleeve colour','col'],['so','Socks','opt'],['soc','Sock colour','col'],['cl','Cleats','col']]]];
function gearLocker(panel,o){const ti=o.ti|0,T=TEAMS[ti];if(!document.getElementById('grCss')){const s=document.createElement('style');s.id='grCss';s.textContent=GR_CSS;document.head.appendChild(s)}
 const D=GS.t[ti]||(GS.t[ti]={def:{},pl:{}});D.def=D.def||{};D.pl=D.pl||{};let role=GS.sel&&GS.sel[ti]||'QB',helmOff=false,face=false,pv=null,saveT=0;
 const sample=mkRoster(ti,1);const sampleName=r=>[...sample.o,...sample.d,sample.k,sample.p].find(e=>e.role===r)?.nm||"";const sampleNum=r=>{const e=[].concat(sample.o,sample.d,[sample.k,sample.p]).find(x=>x.role===r);return e?e.num:0};
 const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const enc=v=>encodeURIComponent(JSON.stringify(v));
 const cHex=v=>v==='p'?T.p:v==='s'?T.s:v;const look=()=>gearLook(ti,role,D);const cur=()=>D.pl[role]||{};
 const flash=t=>{const e=panel.querySelector('#grSaved');if(e){e.textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>{e.textContent=''},1400)}};
 const persist=quiet=>{GS.sel=GS.sel||{};GS.sel[ti]=role;gearSave();if(!quiet)flash('Saved \u2713')};
 const later=()=>{clearTimeout(saveT);saveT=setTimeout(()=>persist(true),250)};
 const label=r=>{const c=D.pl[r]||{};return c.nm||sampleName(r)||(r==='QB'?'Your star':'')};
 const sw=(k,v,c,sel,ttl,none)=>`<button class="grSw${none?' no':''}${sel?' on':''}" data-k="${k}" data-v="${enc(v)}" title="${E(ttl)}" style="${none?'':'background:'+c}"></button>`;
 const ctl=(k,kind,L)=>{const v=L[k];if(kind==='opt')return GR_OPT[k].map(([x,n])=>`<button class="o${String(x)===String(v)?' on':''}" data-k="${k}" data-v="${enc(x)}">${E(n)}</button>`).join('');
  if(kind==='bool')return [[0,'Off'],[1,'On']].map(([x,n])=>`<button class="o${(v?1:0)===x?' on':''}" data-k="${k}" data-v="${enc(x)}">${n}</button>`).join('');
  if(kind==='skin')return GR_SKIN.map((c,i)=>sw(k,i,c,i===(v|0),'Tone '+(i+1))).join('');if(kind==='hair')return GR_HAIRC.map((c,i)=>sw(k,i,c,i===(v|0),'Hair '+(i+1))).join('');
  if(kind==='col'||kind==='col0')return (kind==='col0'?sw(k,0,'',!v,'None',1):'')+GR_COLS.map(([c,n])=>sw(k,c,cHex(c),v===c,n)).join('');
  if(kind==='text')return `<input data-i="nm" maxlength="20" placeholder="${role==='QB'?'Your star':'Player name'}" value="${E(cur().nm||'')}">`;
  if(kind==='num')return `<input class="n" data-i="num" type="number" min="0" max="99" placeholder="${sampleNum(role)}" value="${cur().num!=null&&cur().num!==''?cur().num:''}"><span style="font:700 11.5px Nunito;color:#5a6274">empty = picked each game</span>`;return ''};
 const defRow=(k,lbl,opts)=>`<div class="grRow"><label>${lbl}</label><div class="grV">${opts}</div></div>`;
 function ctlHTML(){const L=look();const rl=GR_ROLES.find(r=>r[0]===role)||GR_ROLES[0];
  return `<div class="grChips" id="grChips">${GR_ROLES.map(([r,n])=>`<button data-r="${r}" class="${r===role?'on':''}">${n}<small>${E(label(r)||'#'+((D.pl[r]&&D.pl[r].num)!=null&&D.pl[r].num!==''?D.pl[r].num:sampleNum(r)))}</small></button>`).join('')}</div>
  ${GR_UI.map(([sec,rows])=>`<div class="grSec">${sec}${sec==='Player'?' \u00b7 '+E(rl[1]):''}</div>`+rows.map(([k,n,kind])=>`<div class="grRow"><label>${E(n)}</label><div class="grV">${ctl(k,kind,L)}</div></div>`).join('')).join('')}
  <div class="grSec">Team-wide defaults (every player)</div>
  ${defRow('sl','Arm sleeves',[['','Player choice'],['on','All on'],['off','All off']].map(([x,n])=>`<button class="o${(D.def.sl||'')===x?' on':''}" data-d="sl" data-v="${enc(x)}">${n}</button>`).join(''))}
  ${defRow('gl','Glove colour',`<button class="o${!D.def.gl?' on':''}" data-d="gl" data-v="${enc('')}">Player choice</button>`+GR_COLS.map(([c,n])=>`<button class="grSw${D.def.gl===c?' on':''}" data-d="gl" data-v="${enc(c)}" title="${E(n)}" style="background:${cHex(c)}"></button>`).join(''))}
  ${defRow('cl','Cleat colour',`<button class="o${!D.def.cl?' on':''}" data-d="cl" data-v="${enc('')}">Player choice</button>`+GR_COLS.map(([c,n])=>`<button class="grSw${D.def.cl===c?' on':''}" data-d="cl" data-v="${enc(c)}" title="${E(n)}" style="background:${cHex(c)}"></button>`).join(''))}
  <div style="font:700 11.5px Nunito;color:#5a6274;margin:10px 0 4px">All gear is generic and made up for this game. A player's own picks beat the team-wide defaults.</div>`}
 function paint(){
  panel.innerHTML=`<div class="srPan" id="grLocker"><div class="srBox" style="max-width:1040px"><div class="srHd" style="background:linear-gradient(90deg,#3a230b,#7a4a12)">${logoSVG(T,34)}<div style="flex:1;min-width:0"><h2>Locker Room</h2><div style="font:700 12px Nunito;opacity:.9">${E(tName(T))}: dress your players. Saved on this device.</div></div><span id="grSaved"></span><button class="srBtn" id="grSave" style="background:#2e9d4f;min-height:40px">Save</button><button class="srBtn" id="grBack" style="min-height:40px">Back</button></div>
  <div class="grBody"><div class="grPv"><canvas id="grCv"></canvas><div class="grNm" id="grNm"></div><div class="grPvB"><button data-a="helm" class="${helmOff?'on':''}">${helmOff?'Helmet on':'Helmet off'}</button><button data-a="face" class="${face?'on':''}">${face?'Full body':'Close-up'}</button><button data-a="rnd">Randomize</button><button data-a="reset">Reset</button></div></div>
  <div class="grCtl srScroll" id="grCtl">${ctlHTML()}</div></div></div></div>`;
  const cv=panel.querySelector('#grCv');if(pv)pv.dispose();pv=grPreview(cv);pv.helm(helmOff);pv.zoom(face);refresh();
  panel.querySelector('#grBack').onclick=()=>{persist(true);if(pv)pv.dispose();pv=null;o.back&&o.back()};panel.querySelector('#grSave').onclick=()=>persist();
  panel.querySelector('.grPvB').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
   if(a==='helm'){helmOff=!helmOff;pv.helm(helmOff);b.classList.toggle('on',helmOff);b.textContent=helmOff?'Helmet on':'Helmet off';return}
   if(a==='face'){face=!face;pv.zoom(face);b.classList.toggle('on',face);b.textContent=face?'Full body':'Close-up';return}
   const keep={};const c=cur();if(c.nm)keep.nm=c.nm;if(c.num!=null)keep.num=c.num;
   if(a==='rnd'){const R=gearGen(ti,role,'r'+Date.now()+Math.random());delete R.ho;D.pl[role]=Object.assign(R,keep)}else if(a==='reset'){if(Object.keys(keep).length)D.pl[role]=keep;else delete D.pl[role]}later();repaintCtl()};
  bindCtl()}
 function repaintCtl(){const sc=panel.querySelector('#grCtl');if(!sc)return;const top=sc.scrollTop;const ch=panel.querySelector('#grChips');const cl=ch?ch.scrollLeft:0;sc.innerHTML=ctlHTML();sc.scrollTop=top;const nch=panel.querySelector('#grChips');if(nch)nch.scrollLeft=cl;bindCtl();refresh()}
 function refresh(){if(!pv)return;const L=look();const c=cur();const num=c.num!=null&&c.num!==''?c.num:sampleNum(role);pv.set(L,T,0,num);
  const rl=GR_ROLES.find(r=>r[0]===role)||GR_ROLES[0];const nm=panel.querySelector('#grNm');if(nm)nm.innerHTML=`${E(c.nm||(role==='QB'?'Your star':rl[1]))} <span style="opacity:.8">#${num}</span><small>${E(rl[1])} \u00b7 ${E(T.c)}</small>`}
 function bindCtl(){const C=panel.querySelector('#grCtl');if(!C)return;
  C.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){role=b.dataset.r;later();repaintCtl();const s=panel.querySelector('#grCtl');if(s)s.scrollTop=0;return}
   const v=JSON.parse(decodeURIComponent(b.dataset.v||'%22%22'));if(b.dataset.d){if(v)D.def[b.dataset.d]=v;else delete D.def[b.dataset.d]}else if(b.dataset.k){const c=D.pl[role]||(D.pl[role]={});c[b.dataset.k]=v}later();repaintCtl()};
  C.querySelectorAll('input[data-i]').forEach(inp=>{inp.oninput=()=>{const c=D.pl[role]||(D.pl[role]={});if(inp.dataset.i==='nm'){c.nm=inp.value.slice(0,20)}else{const n=inp.value===''?'':Math.max(0,Math.min(99,parseInt(inp.value,10)||0));if(n==='')delete c.num;else c.num=n}
   later();refresh();const ch=panel.querySelector('#grChips [data-r="'+role+'"] small');if(ch)ch.textContent=label(role)||'#'+(c.num!=null&&c.num!==''?c.num:sampleNum(role))}})}
 paint();return{close(){if(pv)pv.dispose();pv=null}}}
/* ---------- draft portraits: head + shoulders, helmet OFF ----------
   gearPortrait(look|seed, size, team?) -> PNG dataURL (cached). Never throws.
   gearProspectLook(id) -> a seeded look for a prospect id.
   gearPortraitLazy(img, look, size, team?) -> fills an <img> when it scrolls into view (a few per frame). */
function gearProspectLook(id){try{const L=gearGen('prospect','id'+String(id));delete L.ho;return L}catch(e){return null}}
const GRPT={c:new Map(),st:null,rig:null,cv2:null,q:[],io:null,raf:0,fail:0};
const grPtFill=L=>{let base;try{base=GR_DEF()}catch(e){base={}}if(L==null||typeof L!=='object')return gearProspectLook(L==null?'x':L)||base;const o=Object.assign({},base);for(const k in L)if(k in o&&L[k]!==undefined&&L[k]!==null)o[k]=L[k];return o};
const grPtTeam=t=>{if(t&&typeof t==='object'&&t.p)return{p:t.p,s:t.s||'#ffffff',h:t.h||t.p,jn:t.jn};if(typeof t==='number'&&TEAMS[t])return TEAMS[t];if(typeof t==='string'&&/^#/.test(t))return{p:t,s:'#ffffff',h:t};return{p:'#2b3a5c',s:'#c9d3e6',h:'#2b3a5c'}};
function grPtFallback(size,L){/* 2D drawn face if WebGL is unavailable */try{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle='#24324f';x.fillRect(0,0,size,size);const sk=GR_SKIN[(L&&L.sk)|0]||GR_SKIN[4];
 x.fillStyle='#3b4f78';x.fillRect(size*0.15,size*0.72,size*0.7,size*0.3);x.fillStyle=sk;x.beginPath();x.ellipse(size/2,size*0.45,size*0.22,size*0.27,0,0,7);x.fill();x.fillStyle=GR_HAIRC[(L&&L.hc)|0]||'#17110e';x.beginPath();x.ellipse(size/2,size*0.3,size*0.22,size*0.12,0,PI,0);x.fill();return c.toDataURL()}catch(e){return ''}}
function grPtStage(){if(GRPT.st||GRPT.fail>2)return GRPT.st;try{const T3=THREE,cv=document.createElement('canvas');cv.width=cv.height=192;const R=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});if(T3.SRGBColorSpace)R.outputColorSpace=T3.SRGBColorSpace;R.setPixelRatio(1);
  const SC=new T3.Scene;SC.add(new T3.HemisphereLight(0xf4f7ff,0x4a4038,1.3));const k=new T3.DirectionalLight(0xfff1e0,1.6);k.position.set(2.5,4,5);SC.add(k);const rim=new T3.DirectionalLight(0x9ec4ff,0.8);rim.position.set(-3,3,-4);SC.add(rim);
  const CAM=new T3.PerspectiveCamera(24,1,0.1,30);CAM.position.set(0.55,2.3,2.7);CAM.lookAt(0,2.05,0);const rig=grRig();rig.lL.visible=rig.lR.visible=false;rig.g.children.forEach(c=>{if(c.isMesh)c.visible=false});SC.add(rig.g);rig.aL.rotation.z=0.12;rig.aR.rotation.z=-0.12;
  cv.addEventListener('webglcontextlost',()=>{GRPT.st=null;GRPT.fail++});GRPT.st={R,SC,CAM,cv};GRPT.rig=rig;GRPT.cv2=document.createElement('canvas')}catch(e){GRPT.fail++;GRPT.st=null}return GRPT.st}
function gearPortrait(look,size,team){let L=null;try{size=Math.max(24,Math.min(256,(size|0)||96));L=grPtFill(look);const T=grPtTeam(team);const key=JSON.stringify(L)+'|'+size+'|'+T.p+T.s;const hit=GRPT.c.get(key);if(hit)return hit;
  const st=grPtStage();if(!st)return grPtFallback(size,L);const px=Math.min(192,Math.round(size*Math.min(2,window.devicePixelRatio||1)));st.R.setSize(px,px,false);
  const rig=GRPT.rig;gearApply(rig,L,T,0);gearHelm(rig,true);rig.nF.visible=rig.nB.visible=false;rig.hd.rotation.y=-0.12;st.R.render(st.SC,st.CAM);
  const c=GRPT.cv2;c.width=c.height=px;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,px);g.addColorStop(0,shade(T.p,25));g.addColorStop(1,shade(T.p,-45));x.fillStyle=g;x.fillRect(0,0,px,px);
  x.fillStyle='rgba(255,255,255,.08)';x.beginPath();x.arc(px*0.5,px*0.42,px*0.42,0,7);x.fill();x.drawImage(st.cv,0,0,px,px);const url=c.toDataURL('image/png');
  if(GRPT.c.size>500)GRPT.c.delete(GRPT.c.keys().next().value);GRPT.c.set(key,url);return url}catch(e){if(!gearPortrait.w){gearPortrait.w=1;console.warn('portrait',e)}return grPtFallback((size|0)||96,L)}}
function gearPortraitLazy(img,look,size,team){try{if(!img)return;img.dataset.grp='1';img.__grp=[look,size,team];if(!img.src)img.src=grPtFallback(8,null);
  const go=()=>{if(!GRPT.raf)GRPT.raf=requestAnimationFrame(function f(){GRPT.raf=0;const t0=performance.now();while(GRPT.q.length&&performance.now()-t0<12){const el=GRPT.q.shift();if(el.isConnected&&el.__grp){el.src=gearPortrait.apply(null,el.__grp);el.__grp=null}}if(GRPT.q.length)GRPT.raf=requestAnimationFrame(f)})};
  if(!('IntersectionObserver' in window)){GRPT.q.push(img);go();return}
  if(!GRPT.io)GRPT.io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){GRPT.io.unobserve(e.target);GRPT.q.push(e.target)}go()},{rootMargin:'200px'});GRPT.io.observe(img)}catch(e){}}
window.gearPortrait=gearPortrait;window.gearPortraitLazy=gearPortraitLazy;window.gearProspectLook=gearProspectLook;
window.__srvGear={gen:gearGen,portrait:gearPortrait,look:gearLook,lineup:gearLineup,data:()=>GS,set:d=>{GS=d;gearSave()},force:()=>GEAR_FORCE,peer:()=>GEAR_PEER};
/* ---------- one player's look + gear editor (Prospect Path player, Dynasty roster players, created players)
   gearLookEditor(panel,{ti, look, num, nm, sub, lockNum, onSave(look,num), back})
   Tabs: Look (skin, hair, tips, face, facial hair) / Gear (helmet, visor, mask, eye black, mouthpiece, neck roll, sleeves, bands, pads, gloves, towel, leg sleeves, socks, cleats) / Number.
   Team colours stay on the uniform; accessory colours pick from the gear palette. Live 3D preview, drag to rotate. */
const GLE_TABS=[['look','Look',['Look','Face']],['gear','Gear',['Helmet','Arms','Legs']],['num','Number',[]]];
function gearLookEditor(panel,o){const ti=o.ti|0,T=TEAMS[ti]||TEAMS[0];if(!document.getElementById('grCss')){const s=document.createElement('style');s.id='grCss';s.textContent=GR_CSS;document.head.appendChild(s)}
 if(!document.getElementById('gleCss')){const s=document.createElement('style');s.id='gleCss';s.textContent=`.gleTabs{display:flex;gap:6px;margin:0 0 6px}.gleTabs button{flex:1;min-height:40px;border:0;border-radius:10px;font:900 13.5px Nunito;background:#e8ecf3;color:#1d2433}.gleTabs button.on{background:#1d2433;color:#fff}
#grLocker .gleNumB{display:flex;gap:6px;flex-wrap:wrap}.gleNumB button{width:46px;min-height:40px;border:0;border-radius:10px;font:900 15px 'Baloo 2',Nunito;background:#e8ecf3;color:#1d2433}.gleNumB button.on{background:${T.p};color:#fff}`;document.head.appendChild(s)}
 let L=Object.assign({},o.look||gearGen(ti,'QB'));delete L.ho;let num=o.num|0,tab='look',helmOff=false,face=false,pv=null;
 const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const enc=v=>encodeURIComponent(JSON.stringify(v));const cHex=v=>v==='p'?T.p:v==='s'?T.s:v;
 const sw=(k,v,c,sel,ttl,none)=>`<button class="grSw${none?' no':''}${sel?' on':''}" data-k="${k}" data-v="${enc(v)}" title="${E(ttl)}" style="${none?'':'background:'+c}"></button>`;
 const ctl=(k,kind)=>{const v=L[k];if(kind==='opt')return GR_OPT[k].map(([x,n])=>`<button class="o${String(x)===String(v)?' on':''}" data-k="${k}" data-v="${enc(x)}">${E(n)}</button>`).join('');
  if(kind==='bool')return [[0,'Off'],[1,'On']].map(([x,n])=>`<button class="o${(v?1:0)===x?' on':''}" data-k="${k}" data-v="${enc(x)}">${n}</button>`).join('');
  if(kind==='skin')return GR_SKIN.map((c,i)=>sw(k,i,c,i===(v|0),'Tone '+(i+1))).join('');if(kind==='hair')return GR_HAIRC.map((c,i)=>sw(k,i,c,i===(v|0),'Hair '+(i+1))).join('');
  if(kind==='col'||kind==='col0')return (kind==='col0'?sw(k,0,'',!v,'None',1):'')+GR_COLS.map(([c,n])=>sw(k,c,cHex(c),v===c,n)).join('');return ''};
 const body=()=>{const tb=GLE_TABS.find(t=>t[0]===tab);if(tab==='num'){const taken=o.taken||[];const nums=[];for(let n=0;n<100;n++)nums.push(n);
   return `<div class="grSec">Jersey number</div><div class="grRow"><label>Number</label><div class="grV"><input class="n" id="gleNum" type="number" min="0" max="99" value="${num}"${o.lockNum?' disabled':''}></div></div>${o.lockNum?'<div style="font:700 12px Nunito;color:#5a6274">Your number is set by the program.</div>':`<div class="gleNumB">${[1,2,3,4,5,7,8,9,10,11,12,13,15,17,18,20,21,22,23,24,25,26,28,32,33,44,55,77,80,88].filter(n=>!taken.includes(n)||n===num).map(n=>`<button data-n="${n}" class="${n===num?'on':''}">${n}</button>`).join('')}</div>`}
   <div style="font:700 11.5px Nunito;color:#5a6274;margin-top:8px">Uniform colours always follow your team. Accessories (gloves, sleeves, cleats...) can be any colour.</div>`}
  return GR_UI.filter(([sec])=>tb[2].includes(sec)).map(([sec,rows])=>`<div class="grSec">${sec}</div>`+rows.map(([k,n,kind])=>`<div class="grRow"><label>${E(n)}</label><div class="grV">${ctl(k,kind)}</div></div>`).join('')).join('')};
 const refresh=()=>{if(pv)pv.set(L,T,0,num);const nm=panel.querySelector('#grNm');if(nm)nm.innerHTML=`${E(o.nm||'Player')} <span style="opacity:.8">#${num}</span><small>${E(o.sub||T.c)}</small>`};
 const repaint=()=>{const sc=panel.querySelector('#grCtl');if(!sc)return;const top=sc.scrollTop;sc.innerHTML=`<div class="gleTabs">${GLE_TABS.map(t=>`<button data-tab="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('')}</div>`+body();sc.scrollTop=top;bind()};
 const done=save=>{if(pv)pv.dispose();pv=null;if(save&&o.onSave)o.onSave(Object.assign({},L),num);o.back&&o.back()};
 function bind(){const C=panel.querySelector('#grCtl');C.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;const sc=panel.querySelector('#grCtl');sc.scrollTop=0;repaint();return}
   if(b.dataset.n!=null){num=+b.dataset.n;repaint();refresh();return}if(b.dataset.k){L[b.dataset.k]=JSON.parse(decodeURIComponent(b.dataset.v));if(b.dataset.k==='hr'&&!GH_TIPS.test(L.hr))L.ht=0;repaint();refresh()}};
  const ni=C.querySelector('#gleNum');if(ni)ni.oninput=()=>{const n=parseInt(ni.value,10);if(n>=0&&n<=99){num=n;refresh()}}}
 panel.innerHTML=`<div class="srPan" id="grLocker"><div class="srBox" style="max-width:1040px"><div class="srHd" style="background:linear-gradient(90deg,${shade(T.p,-30)},${T.p})">${logoSVG(T,34)}<div style="flex:1;min-width:0"><h2>${E(o.title||'Appearance')}</h2><div style="font:700 12px Nunito;opacity:.9">${E(o.nm||'')} &middot; look, gear and number</div></div><button class="srBtn" id="gleCancel" style="background:rgba(0,0,0,.3);min-height:42px">Cancel</button><button class="srBtn" id="gleSave" style="background:#2e9d4f;min-height:42px">Save</button></div>
  <div class="grBody"><div class="grPv"><canvas id="grCv"></canvas><div class="grNm" id="grNm"></div><div class="grPvB"><button data-a="helm">${helmOff?'Helmet on':'Helmet off'}</button><button data-a="face">${face?'Full body':'Close-up'}</button><button data-a="rnd">Random</button></div></div>
  <div class="grCtl srScroll" id="grCtl"></div></div></div></div>`;
 try{pv=grPreview(panel.querySelector('#grCv'));pv.helm(helmOff);pv.zoom(face)}catch(e){pv=null}
 panel.querySelector('.grPvB').onclick=e=>{const b=e.target.closest('button');if(!b||!pv&&b.dataset.a!=='rnd')return;const a=b.dataset.a;if(a==='helm'){helmOff=!helmOff;pv.helm(helmOff);b.textContent=helmOff?'Helmet on':'Helmet off'}else if(a==='face'){face=!face;pv.zoom(face);b.textContent=face?'Full body':'Close-up'}else if(a==='rnd'){L=gearGen(ti,'QB','r'+Date.now()+Math.random());delete L.ho;repaint();refresh()}};
 panel.querySelector('#gleSave').onclick=()=>done(1);panel.querySelector('#gleCancel').onclick=()=>done(0);repaint();refresh();return{close(){if(pv)pv.dispose();pv=null},get:()=>({look:L,num})}}
/* ================= ORIGINAL CARTOON MASCOT MARKS (canvas 2D paths) =================
   Generic animals drawn in our own sticker style: thick ink outline, rim colour, 2-3 flat fills + a highlight.
   Authoring space: 100 units = R. Part kinds:
     h: half outline, starts and ends on the centre line (x=0), mirrored to make a full symmetric shape
     m: closed shape on the right side, drawn again mirrored on the left
     d: single closed shape, drawn as is
   The left half is squeezed (k<1) so each head reads as turned a little toward the viewer's left. */
const MS_PC={};
function msHex(h,p){const c=parseInt(String(h).slice(1),16);const ch=[c>>16&255,c>>8&255,c&255].map(v=>Math.round(p<0?v*(1+p/100):v+(255-v)*p/100));return 'rgb('+ch.join(',')+')'}
function msPath(pt,k){const key=(pt.h?'h':pt.m?'m':'d')+k+'|'+(pt.h||pt.m||pt.d);let P=MS_PC[key];if(P)return P;
 const src=new Path2D(pt.h||pt.m||pt.d),all=new Path2D(),L=new Path2D();all.addPath(src);
 if(!pt.d){L.addPath(src,new DOMMatrix([-k,0,0,1,0,0]));all.addPath(L)}
 /* the two halves are filled one at a time (their windings cancel where they overlap on the centre line) */
 return MS_PC[key]={all,fills:pt.d?[src]:[src,L]}}
function msCirc(x,y,r){return `M ${x+r} ${y} A ${r} ${r} 0 1 1 ${x-r} ${y} A ${r} ${r} 0 1 1 ${x+r} ${y} Z`}
const MASCOTS={
 longhorn(T){const o=T.p,hl=msHex(o,32),dk=msHex(o,-30),iv='#f6ecd2',ivd='#d6c193',w=T.s,cr='#f2e4d6',nb='#3a1c10';return{k:.82,rot:-.07,parts:[
  {m:'M 18 -44 C 44 -46 70 -50 86 -64 C 94 -71 98 -82 96 -96 C 110 -84 114 -60 102 -46 C 86 -28 52 -24 20 -26 Z',f:iv},
  {m:'M 30 -30 C 58 -30 82 -34 98 -48 C 86 -34 62 -26 30 -26 Z',f:ivd,w:0},
  {m:'M 96 -96 C 106 -86 110 -74 108 -64 C 104 -70 100 -74 93 -78 Z',f:'#4a3020',w:3},
  {m:'M 32 -20 C 50 -28 72 -24 84 -10 C 70 -1 48 0 32 -6 Z',f:dk},
  {m:'M 38 -15 C 52 -19 66 -16 74 -10 C 62 -6 48 -6 38 -9 Z',f:'#e9a56b',w:0},
  {h:'M -1 -68 C 24 -68 42 -60 44 -40 C 46 -20 40 -2 34 14 C 30 26 20 32 -1 32',f:o},
  {m:'M 18 -60 C 30 -58 38 -50 40 -38 C 34 -46 26 -52 16 -54 Z',f:hl,w:0},
  {h:'M -1 -58 C 6 -50 9 -36 8 -20 C 7 -8 9 2 12 12 L -1 12',f:w,w:4},
  {h:'M -1 -76 C 6 -68 12 -60 8 -48 C 16 -54 24 -60 28 -70 C 20 -76 8 -78 -1 -78',f:dk,w:4},
  {h:'M -1 8 C 18 8 30 14 32 28 C 34 46 30 60 21 66 C 14 70 7 71 -1 71',f:cr},
  {m:'M 26 20 C 32 28 33 42 30 54 C 34 44 34 30 30 22 Z',f:'#d8c2ae',w:0},
  {m:'M 6 40 C 12 32 24 32 26 42 C 27 51 19 56 12 53 C 7 50 4 45 6 40 Z',f:nb,w:3},
  {h:'M -1 62 C 7 61 13 62 18 66',f:null,w:4},
  {m:'M 7 -22 L 33 -34 C 36 -24 33 -13 24 -10 C 15 -7 6 -12 7 -22 Z',f:'#fff',w:4},
  {m:msCirc(21,-17,6),f:'#1a0f0a',w:0},{m:msCirc(23,-19,1.9),f:'#fff',w:0},
  {m:'M 1 -28 L 40 -48 L 43 -36 L 5 -19 Z',f:'#1a0f0a',w:3}]}},
 gator(T){const g='#3c9a3e',gd='#246b2a',gl='#80c95c',bel='#e2eb98',mo='#5a0f16',or=T.s,bl=T.p;let tu='',tl='',sc='';
  for(let i=0;i<8;i++){const x=-6+i*11,y=-4-i*1.2;tu+=`M ${x} ${y} L ${x+5} ${y+11} L ${x+9.5} ${y-1} Z `}
  for(let i=0;i<7;i++){const x=-4+i*11.5,y=12+i*4.4;tl+=`M ${x} ${y+3} L ${x+5} ${y-9} L ${x+10} ${y+4} Z `}
  for(let i=0;i<5;i++){const x=8+i*14,y=-44+i*2.6;sc+=`M ${x} ${y} C ${x+3} ${y-5} ${x+9} ${y-5} ${x+11} ${y} C ${x+8} ${y+2} ${x+3} ${y+2} ${x} ${y} Z `}
  return{k:1,rot:-.14,parts:[
  {d:'M -40 -2 L 88 -14 L 80 38 C 40 40 0 24 -40 -2 Z',f:mo},
  {d:'M -10 10 C 20 24 50 34 72 34 C 60 24 30 14 0 6 Z',f:'#c43a4e',w:0},
  {d:tl,f:'#fff',w:2.5},
  {d:'M -80 6 C -56 30 -6 54 66 52 C 84 51 92 40 82 32 C 52 32 10 24 -24 6 Z',f:bel},
  {d:'M -62 20 C -30 36 20 48 70 46 C 40 42 0 34 -40 18 Z',f:'#bccf6c',w:0},
  {d:tu,f:'#fff',w:2.5},
  {d:'M -88 -4 C -94 -40 -72 -70 -38 -72 C -16 -73 0 -62 14 -54 C 40 -44 70 -40 90 -36 C 101 -33 103 -14 93 -8 C 70 -4 30 -4 -10 2 C -44 8 -78 14 -88 -4 Z',f:g},
  {d:'M -74 -30 C -64 -52 -42 -62 -22 -58 C -42 -54 -58 -44 -68 -26 Z',f:gl,w:0},
  {d:'M 12 -46 C 42 -36 72 -32 90 -30 C 72 -26 42 -28 14 -38 Z',f:gl,w:0},
  {d:sc,f:gd,w:0},
  {d:'M -88 -6 C -78 8 -50 8 -20 2 C -50 14 -80 14 -88 -6 Z',f:gd,w:0},
  {d:'M -86 -38 L -98 -48 L -82 -50 Z M -76 -56 L -84 -72 L -66 -66 Z M -60 -68 L -62 -84 L -48 -72 Z',f:gd,w:3},
  {d:'M 74 -40 C 78 -51 93 -51 96 -38 C 90 -35 80 -35 74 -40 Z',f:gd,w:3},
  {d:msCirc(87,-40,2.6),f:'#0d1a0d',w:0},
  {d:'M -58 -56 C -58 -88 -10 -92 -4 -60 C -8 -44 -50 -40 -58 -56 Z',f:g},
  {d:'M -50 -58 C -48 -76 -16 -78 -12 -58 C -16 -48 -46 -46 -50 -58 Z',f:or,w:4},
  {d:'M -30 -71 C -26 -66 -26 -56 -30 -50 C -34 -56 -34 -66 -30 -71 Z',f:'#120a05',w:0},
  {d:'M -36 -64 C -34 -66 -32 -66 -31 -64 C -33 -63 -35 -63 -36 -64 Z',f:'#fff',w:0},
  {d:'M -62 -60 C -50 -80 -16 -84 -2 -66 L 0 -60 C -20 -68 -42 -66 -60 -52 Z',f:gd,w:4},
  {d:'M -60 -63 C -46 -78 -20 -80 -6 -68 C -24 -74 -44 -72 -58 -60 Z',f:bl,w:0}]}},
 tiger(T){const gold=T.s,gl=msHex(gold,45),pu=T.p,pd=msHex(pu,-30),w='#fff';return{k:.84,rot:.05,parts:[
  {m:'M 28 -52 C 34 -80 58 -92 74 -86 C 80 -66 72 -46 56 -38 Z',f:gold},
  {m:'M 38 -54 C 44 -72 56 -78 66 -77 C 69 -64 63 -54 54 -48 Z',f:pu,w:3},
  {h:'M -1 -70 C 30 -70 56 -58 64 -36 L 84 -30 L 70 -16 L 90 -4 L 70 6 L 84 20 L 62 24 C 54 46 34 64 -1 68',f:gold},
  {m:'M 20 -64 C 36 -62 50 -54 56 -42 C 46 -50 34 -56 20 -58 Z',f:gl,w:0},
  {h:'M -1 -70 L 6 -70 L 2 -54 L -1 -48',f:pu,w:0},
  {m:'M 10 -69 L 15 -52 L 22 -68 Z M 30 -66 L 30 -50 L 42 -62 Z M 64 -34 L 44 -24 L 64 -20 Z M 74 -4 L 50 0 L 70 8 Z M 66 22 L 48 18 L 58 30 Z',f:pu,w:0},
  {h:'M -1 2 C 14 2 32 8 38 24 C 42 42 28 60 -1 64',f:w},
  {m:'M 8 -28 L 40 -40 C 43 -27 37 -16 27 -14 C 16 -12 8 -18 8 -28 Z',f:'#c8f06a',w:4},
  {m:'M 25 -32 C 28 -28 28 -19 25 -15 C 22 -19 22 -28 25 -32 Z',f:'#120a1a',w:0},
  {m:'M 4 -33 L 44 -50 L 47 -39 L 8 -24 Z',f:pd,w:3},
  {h:'M -1 6 C 12 6 22 8 22 14 C 20 22 10 27 -1 30',f:pd,w:4},
  {m:'M 4 9 C 8 8 13 8 15 10 C 12 12 8 12 4 12 Z',f:msHex(pu,40),w:0},
  {h:'M -1 34 C 10 34 20 32 30 28 C 34 40 24 56 -1 58',f:'#5a0c1c',w:4},
  {h:'M -1 48 C 8 48 14 50 16 54 C 10 58 4 58 -1 58',f:'#d84a64',w:0},
  {m:'M 14 33 L 24 30 L 19 48 Z',f:w,w:3},
  {m:msCirc(28,12,1.8)+msCirc(34,18,1.8)+msCirc(26,20,1.8),f:pd,w:0}]}},
 bulldog(T){const r=T.p,wh='#f3f1ee',gr='#c9c6c2',ink='#1b1b1f',ear='#2e2e33';return{k:.84,rot:-.05,parts:[
  {m:'M 34 -58 C 56 -76 84 -68 88 -44 C 76 -46 62 -42 52 -30 Z',f:ear},
  {m:'M 50 -58 C 64 -64 78 -60 82 -50 C 72 -50 62 -46 56 -40 Z',f:'#55555c',w:0},
  {h:'M -1 -64 C 30 -64 52 -56 58 -34 C 62 -16 62 4 58 18 C 72 26 74 46 62 58 C 50 70 26 76 -1 76',f:wh},
  {h:'M -1 30 C 20 32 46 26 60 18 C 70 28 70 46 60 56 C 48 66 26 72 -1 72',f:gr,w:0},
  {d:'M 14 -44 C 24 -56 48 -54 54 -40 C 56 -26 50 -10 36 -8 C 22 -8 10 -24 14 -44 Z',f:'#3a3a40',w:0},
  {m:'M 8 -46 C 16 -50 24 -50 32 -46 M 12 -54 C 18 -57 24 -57 28 -55',f:null,w:3.5},
  {m:'M 10 -22 L 38 -32 C 41 -21 35 -11 26 -10 C 17 -10 10 -14 10 -22 Z',f:'#fff',w:4},
  {m:msCirc(24,-19,5.5),f:ink,w:0},{m:msCirc(25.5,-20.5,1.7),f:'#fff',w:0},
  {m:'M 3 -26 L 44 -42 L 46 -31 L 8 -17 Z',f:ink,w:3},
  {h:'M -1 -6 C 18 -6 36 2 42 18 C 46 32 34 42 -1 42',f:wh},
  {m:'M 30 6 C 38 12 42 22 38 32 C 36 22 34 14 28 8 Z',f:gr,w:0},
  {h:'M -1 -6 C 12 -6 22 -2 22 6 C 20 14 10 18 -1 18',f:ink,w:3},
  {m:'M 4 -2 C 8 -4 14 -3 16 0 C 12 2 8 2 4 2 Z',f:'#66666e',w:0},
  {h:'M -1 30 C 14 30 28 32 36 40 C 34 54 18 62 -1 62',f:r,w:4},
  {h:'M -1 36 C 10 36 22 38 28 42 C 24 46 12 46 -1 46',f:'#5c0a14',w:0},
  {m:'M 10 40 L 16 24 L 23 40 Z',f:'#fff',w:3},
  {h:'M -1 74 C 30 74 56 66 70 56 L 78 74 C 58 86 30 92 -1 92',f:r},
  {h:'M -1 78 C 24 78 46 72 62 64 L 66 68 C 48 78 26 84 -1 84',f:msHex(r,30),w:0},
  {m:msCirc(14,82,4)+msCirc(40,77,4)+msCirc(62,68,4),f:'#d8dde2',w:2.5}]}},
 wolverine(T){const fur='#3b4f78',fd='#24324f',mz=T.s,tan='#efe2b6',w='#fff';return{k:.84,rot:.06,parts:[
  {m:'M 40 -54 C 44 -74 66 -80 76 -64 C 76 -52 64 -46 52 -44 Z',f:fur},
  {m:'M 48 -56 C 51 -67 63 -70 68 -63 C 67 -56 60 -52 54 -51 Z',f:mz,w:0},
  {h:'M -1 -66 C 30 -66 56 -56 66 -34 L 88 -26 L 74 -14 L 92 2 L 72 8 L 84 24 L 60 26 C 52 46 32 62 -1 66',f:fur},
  {m:'M 66 -34 L 88 -26 L 74 -14 L 92 2 L 72 8 L 84 24 L 60 26 C 64 10 66 -10 66 -34 Z',f:fd,w:0},
  {m:'M 2 -60 C 26 -62 48 -54 58 -40 C 64 -32 68 -22 78 -18 L 72 -6 C 60 -12 52 -24 44 -34 C 32 -44 16 -46 2 -44 Z',f:mz,w:4},
  {m:'M 6 -57 C 26 -58 42 -53 52 -44 C 40 -48 24 -51 6 -51 Z',f:msHex('#ffcb05',55),w:0},
  {h:'M -1 -2 C 16 -2 32 8 36 24 C 38 42 24 56 -1 60',f:tan},
  {m:'M 8 -20 L 40 -30 C 42 -18 36 -9 26 -8 C 16 -7 8 -12 8 -20 Z',f:'#fff',w:4},
  {m:msCirc(24,-16,5.5),f:'#120c08',w:0},{m:msCirc(25.5,-17.5,1.6),f:'#fff',w:0},
  {m:'M 2 -25 L 44 -42 L 47 -31 L 7 -16 Z',f:'#120c08',w:3},
  {h:'M -1 4 C 12 4 22 6 22 12 C 20 20 10 25 -1 28',f:'#151515',w:3},
  {m:'M 4 8 C 8 7 13 7 15 9 C 12 11 8 11 4 11 Z',f:'#666',w:0},
  {h:'M -1 32 C 12 32 22 30 32 26 C 36 40 24 54 -1 56',f:'#4e0a14',w:4},
  {h:'M -1 46 C 8 46 14 48 16 52 C 10 56 4 56 -1 56',f:'#c9405a',w:0},
  {m:'M 12 31 L 20 30 L 16 44 Z M 22 29 L 29 27 L 26 38 Z',f:w,w:3},
  {m:'M 8 56 L 14 46 L 18 55 Z',f:w,w:2.5}]}},
 elephant(T){const g='#9aa3ad',gd='#76808c',gl='#c3cad1',cr=T.p,iv='#f6ecd2';return{k:.84,rot:-.05,parts:[
  {m:'M 38 -48 C 64 -84 102 -66 100 -24 C 98 10 80 32 52 30 C 48 10 44 -18 38 -48 Z',f:g},
  {m:'M 48 -42 C 68 -66 92 -52 90 -22 C 88 2 76 18 58 18 C 56 0 52 -22 48 -42 Z',f:cr,w:3},
  {m:'M 54 -36 C 66 -50 82 -44 82 -26 C 74 -36 64 -36 56 -26 Z',f:msHex(cr,25),w:0},
  {h:'M -1 -68 C 30 -68 50 -52 52 -26 C 54 -4 42 12 26 22 L -1 22',f:g},
  {m:'M 14 -62 C 30 -60 42 -50 46 -36 C 38 -46 28 -52 14 -54 Z',f:gl,w:0},
  {m:'M 20 16 C 28 38 44 46 60 40 C 48 36 38 28 34 12 Z',f:iv},
  {d:'M -16 4 C -22 34 -16 66 6 80 C 26 92 52 84 58 64 C 60 52 50 46 42 52 C 38 60 30 64 22 60 C 12 54 14 32 18 4 Z',f:g},
  {d:'M 50 52 C 58 54 60 62 56 70 C 54 62 52 58 46 56 Z',f:gd,w:0},
  {d:'M -18 34 C -10 36 6 36 14 32 M -16 46 C -8 48 6 48 12 44 M -12 58 C -4 62 6 62 12 58',f:null,w:3.5},
  {m:'M 8 -26 L 38 -36 C 40 -24 34 -14 25 -13 C 16 -12 8 -18 8 -26 Z',f:'#fff',w:4},
  {m:msCirc(23,-21,5.5),f:'#16121a',w:0},{m:msCirc(24.5,-22.5,1.6),f:'#fff',w:0},
  {m:'M 3 -30 L 42 -46 L 45 -35 L 7 -22 Z',f:'#16121a',w:3},
  {h:'M -1 -50 C 8 -50 14 -46 16 -42 M -1 -42 C 6 -42 10 -40 12 -36',f:null,w:3}]}}
};
function mascotDraw(x,T,cx,cy,R){const fn=MASCOTS[T.ms];if(!fn)return false;const M=fn(T),k=M.k,ps=M.parts;
 const ink=msHex(T.p,-72),rim=(T.ms==='bulldog'?'#ffffff':(T.s||'#fff'));
 x.save();x.translate(cx,cy);x.scale(R/100,R/100);x.rotate(M.rot||0);x.translate(0,-4);x.lineJoin='round';x.lineCap='round';x.setLineDash&&x.setLineDash([]);
 const P=ps.map(p=>msPath(p,k));
 /* sticker rim + heavy ink silhouette */
 x.strokeStyle=rim;x.lineWidth=27;ps.forEach((p,i)=>{if(p.f&&p.w!==0)x.stroke(P[i].all)});
 x.strokeStyle=ink;x.lineWidth=15;ps.forEach((p,i)=>{if(p.f&&p.w!==0)x.stroke(P[i].all)});
 x.fillStyle=ink;ps.forEach((p,i)=>{if(p.f&&p.w!==0)P[i].fills.forEach(q=>x.fill(q))});
 /* flat fills, each with its own ink line */
 ps.forEach((p,i)=>{if(p.f){x.fillStyle=p.f;P[i].fills.forEach(q=>x.fill(q))}if(p.w!==0){x.strokeStyle=ink;x.lineWidth=p.w||5;x.stroke(P[i].all)}});
 x.restore();return true}
/* ================= BIG HITS, TACKLE VARIETY, HIGHLIGHT CATCHES, PASS RUSH, CELEBRATIONS =================
   Sim side (host only, uses S.rng so it stays deterministic): hitsPre / hitsLive / hitsStep, called from step().
   Everything the friend's screen needs travels as events (S.ev) plus the usual player fields (mk/mt/md/st),
   so both screens play the same animations, slow motion (the host slows its own sim) and replays.
   Presentation side (every screen): hitsEv (stamps, sparks, sounds), hitsCam (shake + zoom punch), hitsPose (animations). */
const HX_DL=/^(DEL|DTL|DTR|DER)$/;
const HX_TK={big1:1,big2:2,wrap:3,shoe:4,dive:5,gang:6,push:7,gl:8};
const HX_CT=['','one','toe','moss','dive','back','jug'];
const HX_PR=['','spin','swim','rip','bull','club','speed'];
const HX_LIFE={bh:0.6,tkr:1.1,wf:1.4,trv:1.6,hc:0.75,pr:0.5,cel:2.6};
const HX_SHOWY={1:1,2:1,3:1,4:1,6:1};
const HX_TT=["You can't guard me!",'Too easy!','Not in my house!','Is that all you got?','Put that on film!','Who is next?','Way too fast!','Gimme the rock!','Light work!','Run it back!'];
function hxS(pl){return pl.hx||(pl.hx={p:{},n:0})}
function hxP(pl,i){const h=hxS(pl);return h.p[i]||(h.p[i]={})}
/* swagger: a prospect's own rating when the draft gave one, otherwise a fixed per-player value (never based on anything but the player record) */
function hxSwg(p){if(p.r&&p.r.swg!=null)return p.r.swg;return 30+((p.num*37+p.tm*11+(p.r?Math.round(p.r.elu||0):0))%61)}
const hxPick=(S,a)=>a[Math.floor(S.rng()*a.length)];
function hxTalk(S,p,ch){if(!p||S.rng()>hxSwg(p)/100*(ch||0.55))return;evt(S,'tt',{p:p.i,s:hxPick(S,HX_TT)})}
function hxStreak(S,p){const k=p.tm+':'+p.num;const H=S.hxSt||(S.hxSt={});H[k]=(H[k]||0)+1;if(H[k]===2){const r=p.r;r.spd=+(r.spd+0.2).toFixed(2);['str','cat','tak','elu'].forEach(q=>{r[q]=Math.min(99,r[q]+4)});
  evt(S,'fire',{p:p.i,num:p.num,tm:p.tm});say(S,'#'+p.num+' is HEATING UP! That is two big plays already. He is on fire!',1)}}

/* ---------- before physics: hit stick, pass-rush moves (consumes their buttons) ---------- */
function hxBlocker(S,q){if(q.engN>0&&q.eng>=0)return S.P[q.eng];const pl=S.g.play;let b=null,bd=1.9;for(let k=0;k<11;k++){const o=S.P[pl.o*11+k];if(o.st)continue;const d=hyp(o.x-q.x,o.z-q.z);if(d<bd){bd=d;b=o}}return b}
function hitsPre(S,IN){const g=S.g,pl=g.play;if(!pl)return;const car=carrier(S);
 for(const c of S.cfg.hum){if(c.bot||c.pid<0)continue;const q=S.P[c.pid],inp=IN[c.id];if(!q||!inp)continue;const ev=inp.ev||(inp.ev={});const H=hxP(pl,q.i);const onD=q.tm===pl.d;
  if(onD&&HX_DL.test(q.role)&&pl.k!=='ko'&&!q.st){
   if(q.engN>0){if(!H.eng){H.eng=1;H.et=S.t;if(H.qm&&S.t-H.qt<0.35){const m=H.qm;H.qm=0;hxRushGo(S,q,m,-1)}}}else H.eng=0;
   if(H.qm&&S.t-H.qt>=0.35)H.qm=0;
   let m=0;if(ev.prS||ev.spin&&!(S.B.st==='air'&&S.B.kind==='pass'))m=1;else if(ev.prW||ev.juke===1)m=2;else if(ev.prR||ev.juke===-1)m=3;else if(ev.prB||ev.stiff)m=4;else if(ev.prC||ev.dive&&q.engN)m=5;else if(ev.prSp||inp.spr&&!H.spr)m=6;
   H.spr=inp.spr?1:0;
   if(m&&(q.engN>0||hxBlocker(S,q))&&!(car&&car.tm===pl.o&&car.role!=='QB'&&hyp(car.x-q.x,car.z-q.z)<3)){['spin','juke','stiff','dive','hit','prS','prW','prR','prB','prC','prSp'].forEach(k=>delete ev[k]);hxRush(S,q,m)}}
  if(ev.hit&&onD&&!q.st&&!q.engN&&g.ph==='live'){delete ev.dive;hxLunge(S,q,inp)}}
 /* CPU defenders throw the occasional hit stick too */
 if(car&&!S.force.noCpuHit&&pl.k!=='kneel'){const h=hxS(pl);if(h.n<2)for(let k=0;k<11;k++){const q=S.P[opp(car.tm)*11+k];if(q.st||q.engN||q.mv||q.tkc>0||ctlOf(S,q))continue;const d=hyp(q.x-car.x,q.z-car.z);if(d<2.3||d>3.5)continue;
  const cl=((car.x-q.x)*(q.vx-car.vx)+(car.z-q.z)*(q.vz-car.vz))/d;if(cl<3.5)continue;if(S.rng()<0.018*(q.r.tak/85)*(isHum(S,q.tm)?0.6:[0.7,1,1.2,1.22,1.28][S.cfg.diff])){h.n++;hxLunge(S,q,null)}}}}
function hxRush(S,q,m){const H=hxP(S.g.play,q.i);if((H.cd||0)>S.t)return;if(!(q.engN>0)){H.qm=m;H.qt=S.t;return}hxRushGo(S,q,m,S.t-(H.et||S.t))}
function hxRushGo(S,q,m,since){const g=S.g,pl=g.play,H=hxP(pl,q.i);const b=q.engN>0?S.P[q.eng]:null;if(!b)return;
 const r=q.r,o=b.r,spd=r.spd/9*100;
 const A={1:.5*spd+.5*r.elu,2:.45*r.elu+.35*r.str+.2*spd,3:.5*r.str+.3*r.elu+.2*spd,4:.85*r.str+.15*spd,5:.55*r.str+.45*r.elu,6:.7*spd+.3*r.elu}[m];
 const D=m===4?.4*o.blk+.6*o.str:.65*o.blk+.35*o.str;
 const tim=since<0?1:since<0.6?0.9:since<1.2?0.72:0.55;
 let p=clamp(0.5+(A-D)/55,0.04,0.96)*tim;if(m===6&&!/^(DEL|DER)$/.test(q.role))p*=0.6;
 if(S.force.rush)p=S.force.rush==='win'?1:0;
 const win=S.rng()<p;H.cd=S.t+(win?1.0:1.5);(pl.rushLog=pl.rushLog||[]).push([q.i,m,win?1:0]);
 q.mv={k:'pr',t:0,dir:win?m:-m};q.mvc=0;
 if(win){shed(S,q);b.cool[q.i]=1.7;const qb=carrier(S)||S.P[pl.o*11];let dx=qb.x-q.x,dz=qb.z-q.z;const dl=hyp(dx,dz)||1;dx/=dl;dz/=dl;
  if(m===6){/* bend around the edge */const s=Math.sign(q.x-qb.x)||1;dx=dx*0.6+s*0.4}
  q.vx=dx*7.5;q.vz=dz*7.5;
  if(m===4){b.st=1;b.dn=0.9;b.vx=dx*5;b.vz=dz*5}
  evt(S,'prw',{p:q.i,m,x:q.x,z:q.z});if(S.rng()<0.45)say(S,hxPick(S,{1:['Spin move off the edge!','He spins right off the block!'],2:['Swim move! He is clean!','Over the top with the swim!'],3:['Rips right through!','Rip move, and he is free!'],4:['Bull rush! He is driving the tackle backwards!','He just bulldozed the blocker!'],5:['Club move! Knocked his hands away!','Big club, and he is by him!'],6:['Pure speed around the edge!','He just beat him with speed!']}[m]))}
 else{q.sh=0;evt(S,'prf',{p:q.i,m,x:q.x,z:q.z})}}
function hxLunge(S,q,inp){if(q.mv&&q.mv.k!=='throw')return;const pl=S.g.play,H=hxP(pl,q.i);if((H.hcd||0)>S.t)return;H.hcd=S.t+1.3;
 const car=carrier(S);let dx,dz;if(car&&car.tm!==q.tm&&hyp(car.x-q.x,car.z-q.z)<6){const T=0.18;dx=car.x+car.vx*T-q.x;dz=car.z+car.vz*T-q.z}
 else if(inp&&hyp(inp.mx||0,inp.mz||0)>0.2){dx=inp.mx;dz=inp.mz}else{dx=Math.sin(q.f);dz=Math.cos(q.f)}
 const l=hyp(dx,dz)||1,sp=Math.max(9.5,maxSp(q)*1.15);q.mv={k:'bh',t:0,vx:dx/l*sp,vz:dz/l*sp,dir:0};q.mvc=0;evt(S,'lunge',{p:q.i})}

/* ---------- after physics, before normal tackles ---------- */
function hitsLive(S){const g=S.g,pl=g.play,B=S.B;const car=carrier(S);
 for(const q of S.P){const m=q.mv;if(!m)continue;
  if(m.k==='bh'&&!q.st){q.x+=(m.vx-q.vx)*DT;q.z+=(m.vz-q.vz)*DT;q.vx=m.vx;q.vz=m.vz;q.f=Math.atan2(m.vx,m.vz);
   if(car&&car.tm!==q.tm&&!car.st&&hyp(car.x-q.x,car.z-q.z)<1.55){hxBigHit(S,q,car);if(g.ph!=='live')return;continue}
   if(m.t>0.42)hxWhiff(S,q,0)}
  else if(m.k==='hc'&&q===car){hxCatchMove(S,q,m);if(g.ph!=='live')return}}
 if(!car||car.st||pl.k==='kneel')return;const cs=hyp(car.vx,car.vz);
 for(let k=0;k<11;k++){const q=S.P[opp(car.tm)*11+k];if(q.st||q.tkc>0||q.engN||q.mv&&q.mv.k==='bh')continue;const d=hyp(q.x-car.x,q.z-car.z);if(d>1.0)continue;const H=hxP(pl,q.i);if(H.tr&&S.t-H.tr<0.8)continue;H.tr=S.t;
  const front=((q.x-car.x)*car.vx+(q.z-car.z)*car.vz)>0;
  /* sideline push-out */
  if(Math.abs(car.x)>HW-2.0&&Math.abs(q.x)<Math.abs(car.x)-0.2&&(S.force.push||S.rng()<0.45+(q.r.tak-75)/200)){S.force.push=0;const sg=Math.sign(car.x);car.x=sg*(HW+0.3);car.vx=sg*6;car.st=1;car.dn=9;car.mv={k:'tk',t:0,dir:HX_TK.push};q.mv={k:'tkr',t:0,dir:HX_TK.push};q.tk=1;
   evt(S,'tackle',{p:q.i,c:car.i,mine:1});evt(S,'tkl',{ty:'push',p:q.i,c:car.i,x:car.x,z:car.z});if(S.rng()<0.6)say(S,hxPick(S,['Shoved out of bounds by #'+q.num+'.','#'+q.num+' runs him right off the field!','Pushed out at the sideline.']));endPlay(S,'oob');return}
  /* truck: a much stronger runner bowls the tackler over */
  const diff=car.r.str-q.r.str,stiff=car.mv&&car.mv.k==='stiff'&&car.mv.t<0.55;
  if(front&&cs>3.5&&(S.force.truck||diff>=12&&S.rng()<(diff-8)/60+(stiff?0.2:0))){S.force.truck=0;q.st=1;q.dn=1.6;q.vx=car.vx*1.1;q.vz=car.vz*1.1;q.mv={k:'trv',t:0,dir:0};q.tkc=0.8;car.vx*=0.8;car.vz*=0.8;
   evt(S,'truck',{p:car.i,q:q.i,x:car.x,z:car.z});say(S,hxPick(S,['He TRUCKS him! Ran him right over!','Run over! #'+car.num+' just bulldozed that man!','Oh, he put him on his back! What a run!']),1);pl.hl=2;g.slo=0.09;hxStreak(S,car);hxTalk(S,car)}}}
function hxBigHit(S,q,c){const g=S.g,pl=g.play,m=q.mv,tm=m.t;const timing=tm<0.06?0.35:tm<0.12?0.75:tm<0.32?1:0.7;
 const cm=c.mv;let p=0.6+(q.r.tak-75)/110+(q.r.str-c.r.str)/240+timing*0.2-(c.r.elu-70)/280;
 if(cm&&cm.k==='juke'&&cm.t<0.4)p*=0.5;if(cm&&cm.k==='spin'&&cm.t<0.5)p*=0.6;if(c.role==='QB'&&!pl.thrown)p+=0.15;
 const fx=S.force.hit;S.force.hit=null;let out=S.rng()<clamp(p,0.1,0.95)?'hit':'whiff';if(fx)out=fx==='whiff'?'whiff':'hit';
 if(out==='whiff'){hxWhiff(S,q,1);return}
 const blind=(Math.sin(c.f)*(q.x-c.x)+Math.cos(c.f)*(q.z-c.z))<0;
 const sackish=c.role==='QB'&&pl.k==='pass'&&!pl.thrown&&c.tm===pl.o;
 const fp=clamp(0.045+(q.r.str-c.r.str)/300+(q.r.tak-70)/400+(blind?0.08:0)+(sackish&&blind?0.1:0)+timing*0.03+(S.cfg.wx&&wxWet(S)?0.04:0),0.02,0.4);
 const fum=fx?fx==='fum':S.rng()<fp;
 const dl=hyp(m.vx,m.vz)||1,ux=m.vx/dl,uz=m.vz/dl;
 const hitPower=hyp(q.vx-c.vx,q.vz-c.vz);c.st=1;c.dn=fum?1.8:9;c.vx=ux*5;c.vz=uz*5;c.mv={k:'tk',t:0,dir:S.rng()<0.5?1:2};
 q.mv={k:'tkr',t:0,dir:1};q.vx=ux*4;q.vz=uz*4;q.tk=1;
 const sack=sackish&&ylOf(S,pl.o,c.z)<pl.los;
 g.slo=0.14;pl.hl=(fum||sack||timing>=1)?2:1;pl.bigHit=(pl.bigHit||0)+1;
 evt(S,'bighit',{p:q.i,c:c.i,x:c.x,z:c.z,fum:fum?1:0,blind:blind?1:0,sack:sack?1:0,tim:timing});
 say(S,fum?'The ball comes free on contact.':sack?'The pressure gets home.':'Stopped on contact by '+pN(S,q)+'.',1);
 hxStreak(S,q);
 if(fum){hxFumble(S,c,q,ux,uz);return}
 if(sack){pl.sack=q.i;evt(S,'sk',{p:q.i,x:c.x,z:c.z})}

 evt(S,'tackle',{p:q.i,c:c.i,mine:1});if(intense(S))injHit(S,q,c,hitPower);endPlay(S,'tackle')}
function hxWhiff(S,q,contact){q.mv={k:'wf',t:0,dir:contact?1:0};q.st=1;q.dn=1.3;q.vx*=0.6;q.vz*=0.6;evt(S,'whiff',{p:q.i,x:q.x,z:q.z});if(S.rng()<0.5)say(S,hxPick(S,['He whiffed! Swung for the fences and missed!','Big swing and a miss by #'+q.num+'!','He went for the kill shot and got nothing but air!']))}
function hxFumble(S,c,q,ux,uz){const g=S.g,pl=g.play,B=S.B;const sx=c.x+ux*2+(S.rng()-0.5)*2,sz=c.z+uz*2+(S.rng()-0.5)*2;
 let best=null,bs=1e9;for(const p of S.P){if(p===c||p.st)continue;const d=hyp(p.x-sx,p.z-sz);if(d>8)continue;const s=d-(p.tm===pl.d?0.8:0)+S.rng()*1.5;if(s<bs){bs=s;best=p}}
 if(best&&best.tm!==c.tm){B.st='held';B.c=best.i;B.x=best.x;B.z=best.z;best.st=0;best.dn=0;best.mv=null;pl.int=best.i;pl.fum=1;g.stats[c.tm].to++;g.big=1;
  evt(S,'fum',{p:best.i,x:sx,z:sz,d:1});say(S,'FUMBLE! The ball is OUT! Recovered by #'+best.num+'!',1);return}
 if(best){B.c=best.i;B.x=best.x;B.z=best.z;best.st=1;best.dn=9}
 evt(S,'fum',{p:best?best.i:c.i,x:sx,z:sz,d:0});say(S,'The ball is loose! But '+team(S,c.tm).c+' falls on it.',1);evt(S,'tackle',{p:q.i,c:c.i,mine:1});endPlay(S,'tackle')}
function hxCatchMove(S,r,m){const g=S.g,B=S.B,t=m.t,ty=m.dir;let f=1;
 if(ty===2){f=0;const sg=Math.sign(r.x)||1;r.x=sg*Math.min(Math.abs(r.x),HW-0.3);if(t>0.5){endPlay(S,'oob');return}}
 else if(ty===3){f=t<0.55?0.45:1;if(t<0.55&&B.st==='held')B.y=1.3+Math.sin(t/0.55*PI)*1.9}else if(ty===4){f=t<0.55?0.7:0;if(t>0.55){r.st=1;r.dn=9;endPlay(S,'tackle');return}}
 else if(ty===5)f=t<0.4?0.3:1;else if(ty===6){f=t<0.6?0.5:1;if(t<0.6&&B.st==='held')B.y=1.4+Math.abs(Math.sin(t*15))*0.7*(1-t/0.6)}
 if(f<1){r.x-=r.vx*DT*(1-f);r.z-=r.vz*DT*(1-f)}}

/* ---------- end of every step: classify tackles, catches, TDs, celebrations, alignment, timers ---------- */
function hitsStep(S,IN){const g=S.g,pl=g.play;if(g.slo>0)g.slo=Math.max(0,g.slo-DT);hxWatchdog(S);if(!pl)return;
 if(g.ph==='pre'&&pl.k!=='ko'&&pl.oP&&pl.oP.k!=='punt'&&pl.oP.k!=='fg')for(const c of S.cfg.hum){if(c.bot||c.pid<0)continue;const inp=IN[c.id],ev=inp&&inp.ev;if(!ev||!ev.aln)continue;const q=S.P[c.pid];if(q&&q.tm===pl.d&&HX_DL.test(q.role))hxAlign(S,q,ev.aln)}
 /* the celebration penalty is marked off on the kickoff */
 if(g.ph==='pre'&&pl.k==='ko'&&g.celeP!=null&&!pl.celeDone){const t=g.celeP;g.celeP=null;pl.celeDone=1;if(pl.o===t&&pl.los===35){setupKick(S,'ko',t,20);g.play.celeDone=1;evt(S,'cpenK',{t});say(S,'They will kick off from the 20 after that celebration penalty.')}}
 if(g.ot)g.celeP=null;
 const E=S.ev;for(let i=0;i<E.length;i++){const e=E[i];
  if(e.k==='tackle'&&!e.mine&&pl.res)hxClassify(S,e);
  else if(e.k==='catch'&&pl.caught===e.p&&!pl.hlc&&pl.k==='pass')hxCatch(S,S.P[e.p]);
  else if(e.k==='whistle'&&e.why==='td'&&pl.res&&pl.res.c>=0)hxTD(S,S.P[pl.res.c])}
 if(pl.cel)hxCelTick(S,pl.cel);
 if(pl.cpenAt&&S.t>=pl.cpenAt){pl.cpenAt=0;g.celeP=pl.cpenT;evt(S,'cpen',{t:pl.cpenT});say(S,'Oh no. There is a flag. Excessive celebration, 15 yards, enforced on the kickoff.',1);say(S,hxPick(S,['Was it worth it? The crowd sure thinks so.','You have to keep your head, son. Act like you have been there before.','The officials did not find that one as funny as the student section did.']))}
 if(pl.flexer!=null&&g.ph==='dead'&&g.phT>0.5){const q=S.P[pl.flexer];pl.flexer=null;if(q&&!q.st){q.mv={k:'cel',t:0,dir:7}}}
 if(pl.hl>=2&&pl.res&&!pl.res.long){pl.res.long=1}
 for(const p of S.P){const m=p.mv;if(!m)continue;if(p.st&&(m.k==='tk'||m.k==='wf'||m.k==='trv'||m.k==='tkr'||m.k==='cel'))m.t+=DT;else if(g.ph!=='live'&&g.ph!=='dead'&&g.ph!=='pre')m.t+=DT;const L=HX_LIFE[m.k];if(L!=null&&m.t>L)p.mv=null}}
function hxClassify(S,e){const g=S.g,pl=g.play,q=S.P[e.p],c=S.P[e.c];if(!q||!c||q===c||q.tm===c.tm)return;
 if(pl&&pl.inj){c.mv={k:'tk',t:0,dir:2};return}
 let near=[];for(let k=0;k<11;k++){const o=S.P[q.tm*11+k];if(o===q||o.st)continue;if(hyp(o.x-c.x,o.z-c.z)<2.4)near.push(o)}
 const front=((q.x-c.x)*c.vx+(q.z-c.z)*c.vz)>0;const yl=ylOf(S,c.tm,c.z);
 let ty;const F=S.force.tkl;S.force.tkl=null;
 if(F)ty=F;else if(q.mv&&q.mv.k==='dive')ty=front?'dive':'shoe';else if(near.length>=2)ty='gang';else if(c.tm===pl.o&&yl>=97&&pl.k!=='ko')ty='gl';else if(!front&&S.rng()<0.3)ty='shoe';else ty='wrap';
 c.mv={k:'tk',t:0,dir:HX_TK[ty]};q.mv={k:'tkr',t:0,dir:HX_TK[ty]};
 if(ty==='gang')near.slice(0,2).forEach(o=>{o.st=1;o.dn=1.2;o.mv={k:'tkr',t:0,dir:6};o.vx=(c.x-o.x)*4;o.vz=(c.z-o.z)*4});
 evt(S,'tkl',{ty,p:q.i,c:c.i,x:c.x,z:c.z});
 const L={gang:[0.6,['Gang tackle! Everybody gets a piece!','They swarm him! Here comes the whole defense!']],shoe:[0.6,['Shoestring tackle! Just got a hand on the ankle!','Tripped him up by the shoelaces!']],dive:[0.4,['Diving stop by #'+q.num+'!','Laid out to make that tackle!']],gl:[1,['STOPPED at the goal line! What a stand by the defense!','No room! The wall holds at the goal line!']],wrap:[0.12,['Textbook wrap-up tackle by #'+q.num+'.','Good form tackle. Wrap him up and drive.']]}[ty];
 if(L&&S.rng()<L[0])say(S,hxPick(S,L[1]),ty==='gl'?1:0);if(ty==='gl'){pl.hl=2;hxTalk(S,q)}
 if(pl.sack!=null&&pl.sack===q.i){evt(S,'sk',{p:q.i,x:c.x,z:c.z});pl.flexer=q.i}}
function hxCatch(S,r){const g=S.g,pl=g.play,B=S.B;pl.hlc=1;if(!r)return;let dd=99,bd=null;for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];const d=hyp(q.x-r.x,q.z-r.z);if(d<dd){dd=d;bd=q}}
 const side=Math.abs(r.x)>HW-2.4,dive=r.mv&&r.mv.k==='dive',cat=r.r.cat,s=clamp((cat-70)/25,0,1);
 let ty=0;const F=S.force.catchType;S.force.catchType=null;
 if(F)ty=Math.max(0,HX_CT.indexOf(F));
 else{const R=S.rng();if(dive)ty=R<0.6+0.3*s?4:0;else if(side)ty=R<0.35+0.5*s?2:0;
  else if(dd<1.7){const ox=B.ox!=null?B.ox:r.x,oz=B.oz!=null?B.oz:r.z;const between=bd&&hyp(bd.x-ox,bd.z-oz)<hyp(r.x-ox,r.z-oz);ty=R<0.25+0.55*s?(between?3:(S.rng()<0.5?5:(cat<84?6:1))):0}
  else ty=R<0.1*s?1:0}
 if(!ty)return;r.mv={k:'hc',t:0,dir:ty};r.st=0;r.mvc=0;
 if(ty===2){const sg=Math.sign(r.x)||1;r.x=sg*Math.min(Math.abs(r.x),HW-0.3)}
 g.slo=0.16;pl.hl=2;evt(S,'hlc',{ty,p:r.i,x:r.x,z:r.z});
 say(S,hxPick(S,{1:['ONE HAND! Are you kidding me?!','He snagged it with ONE hand!'],2:['Toe tap! He got both feet down! What concentration!','Right on the sideline, and he keeps his feet in!'],3:['He went UP and got it! Right over the top of the defender!','Mossed him! Just climbed the ladder!'],4:['Full extension! What a diving grab!','He laid out for it! Unbelievable catch!'],5:['Back shoulder, and he turns and finds it! Perfect!','Back-shoulder throw, and what a grab!'],6:['Juggled it... juggled it... and he hangs on!','Bobbled it, but he SECURES it!']}[ty]),1);
 hxStreak(S,r);hxTalk(S,r,0.7)}
function hxTD(S,c){const g=S.g,pl=g.play;if(!c||pl.cel)return;const swg=hxSwg(c);let ty;const F=S.force.cel;S.force.cel=null;
 if(F)ty=F;else{const L=swg>65?[1,2,3,4,6,5]:swg>45?[5,2,4,1]:[5,1];ty=hxPick(S,L)}
 const pins=[];if(ty===6){for(let k=0;k<11;k++){const o=S.P[c.tm*11+k];if(o!==c&&hyp(o.x-c.x,o.z-c.z)<12)pins.push(o.i)}if(!pins.length)ty=5}
 pl.cel={c:c.i,ty,t0:S.t,pins,done:0};c.mv={k:'cel',t:0,dir:ty};
 if(ty===1){const B=S.B;pl.cel.bx=B.x;pl.cel.bz=B.z;pl.cel.sx=Math.sign(c.x||1)*(HW+9)}
 evt(S,'cel',{p:c.i,ty});
 if(HX_SHOWY[ty]&&(S.force.celePen||!S.force.noCelePen&&S.rng()<0.25)){S.force.celePen=0;pl.cpenAt=S.t+1.3;pl.cpenT=c.tm}
 hxTalk(S,c,0.8)}
function hxCelTick(S,C){const pl=S.g.play,B=S.B,c=S.P[C.c],t=S.t-C.t0;if(!c)return;
 if(C.ty===1&&t>0.35&&t<1.6){/* spike it into the stands */const u=clamp((t-0.35)/1.1,0,1);B.st='dead';B.x=lerp(C.bx,C.sx,u);B.z=C.bz+u*3;B.y=1.8+Math.sin(u*PI)*7+u*4}
 if(C.ty===6&&C.pins.length){const u=clamp((t-0.5)/0.9,0,1);const p0=S.P[C.pins[0]];if(t>0.5&&t<1.4){B.st='dead';B.y=0.15;B.x=lerp(c.x,p0.x,u);B.z=lerp(c.z,p0.z,u)}
  if(t>1.35&&!C.done){C.done=1;C.pins.forEach((i,j)=>{const o=S.P[i];o.st=1;o.dn=1.2;o.mv={k:'trv',t:-j*0.08,dir:0};o.vx=(o.x-c.x)*0.3;o.vz=(o.z-c.z)*0.3});evt(S,'pins',{x:p0.x,z:p0.z})}}}
function hxAlign(S,q,dir){const g=S.g,pl=g.play;const ol=[];let cx=null;for(let k=0;k<11;k++){const p=S.P[pl.o*11+k];if(/^(LT|LG|C|RG|RT|TE)$/.test(p.role))ol.push(p);if(p.role==='C')cx=p.x}if(!ol.length)return;if(cx==null)cx=ol[0].x;
 const sp=[];const N={C:['0-TECH (HEAD UP)','1-TECH'],LG:['2-TECH (HEAD UP)','3-TECH'],RG:['2-TECH (HEAD UP)','3-TECH'],LT:['4-TECH (HEAD UP)','5-TECH'],RT:['4-TECH (HEAD UP)','5-TECH'],TE:['6-TECH (HEAD UP)','7-TECH']};
 let lo=1e9,hi=-1e9;ol.forEach(p=>{const n=N[p.role];sp.push({x:p.x,n:n[0]});const outs=p.role==='C'?[-1,1]:[Math.sign(p.x-cx)||1];outs.forEach(s=>sp.push({x:p.x+s*0.75,n:n[1]}));lo=Math.min(lo,p.x);hi=Math.max(hi,p.x)});
 sp.push({x:lo-2.6,n:'WIDE 9'});sp.push({x:hi+2.6,n:'WIDE 9'});sp.sort((a,b)=>a.x-b.x);
 const wd=dir*(g.A[pl.o]>0?1:-1);let cur=0,bd=1e9;sp.forEach((s,i)=>{const d=Math.abs(s.x-q.x);if(d<bd){bd=d;cur=i}});
 let ni=cur;if(bd>0.3&&(sp[cur].x-q.x)*wd>0)ni=cur;else ni=clamp(cur+wd,0,sp.length-1);const s=sp[ni];q.x=clamp(s.x,-HW+0.6,HW-0.6);q.vx=0;evt(S,'aln',{p:q.i,n:s.n,x:q.x,z:q.z})}
function hitsSlow(S){return S&&S.g&&S.g.slo>0?0.3:1}
/* phone buttons for a human DL squared up with a blocker */
function hitsBtns(st,mp){const g=st.g,pl=g.play;if(!pl||g.ph!=='live'||!mp||!HX_DL.test(mp.role)||mp.tm!==pl.d)return null;const B=st.B;if(B.st!=='held')return null;
 let near=99;for(let k=0;k<11;k++){const o=st.P[pl.o*11+k];if(!o||/^(QB|RB|X|Z|S)$/.test(o.role))continue;near=Math.min(near,hyp(o.x-mp.x,o.z-mp.z))}
 return near<1.9?['prSp:SPEED','prS:SPIN','prW:SWIM','prR:RIP','prB:BULL','prC:CLUB']:null}

/* ================= presentation (every screen) ================= */
const HXF={shake:0,punch:0,ac:null};
function hxAudio(){try{if(typeof SRV_PREF!=='undefined'&&SRV_PREF.mute)return null;HXF.ac=HXF.ac||new (window.AudioContext||window.webkitAudioContext)();if(HXF.ac.state==='suspended')HXF.ac.resume();return HXF.ac}catch(e){return null}}
function hxNoise(a,dur,f,q,vol,t0,type){const n=a.createBufferSource(),b=a.createBuffer(1,Math.max(1,Math.floor(a.sampleRate*dur)),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const fl=a.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;const g=a.createGain();const t=a.currentTime+(t0||0);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(0.04,dur*0.2));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(fl);fl.connect(g);g.connect(a.destination);n.start(t);n.stop(t+dur+0.05);return fl}
function hxClack(big){const a=hxAudio();if(!a)return;/* plastic helmet crack + thud */hxNoise(a,0.09,2600,2.5,big?0.5:0.3);hxNoise(a,0.05,5200,3,big?0.25:0.15,0.005);hxNoise(a,0.22,140,1,big?0.6:0.35,0,'lowpass');
 const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type='sine';o.frequency.setValueAtTime(138,t);o.frequency.exponentialRampToValueAtTime(54,t+0.06);g.gain.setValueAtTime(big?0.12:0.07,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.08);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+0.1)}
function hxOooh(lv,ah){const a=hxAudio();if(!a)return;/* crowd vowel swell: band-passed noise through two formants, sliding */const dur=ah?1.4:1.8,t=a.currentTime;
 [[ah?750:380,6],[ah?1150:820,7],[ah?2600:2300,9]].forEach(([f,q],i)=>{const fl=hxNoise(a,dur,f,q,lv*(i?0.5:1),0.02);fl.frequency.setValueAtTime(f*0.85,t);fl.frequency.linearRampToValueAtTime(f*(ah?1.1:0.92),t+dur)})}
function hxSwoosh(){const a=hxAudio();if(!a)return;const fl=hxNoise(a,0.25,900,1.2,0.18);const t=a.currentTime;fl.frequency.setValueAtTime(500,t);fl.frequency.exponentialRampToValueAtTime(3000,t+0.22)}
function hxCss(){if(document.getElementById('hxCss'))return;const s=document.createElement('style');s.id='hxCss';s.textContent=`
#hxStamp{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.2) rotate(-8deg);opacity:0;pointer-events:none;z-index:40;text-align:center;font:900 64px 'Baloo 2',Nunito,'Arial Black',sans-serif;letter-spacing:1px;color:#fff;-webkit-text-stroke:3px #10131c;text-shadow:0 6px 0 #10131c,0 10px 24px rgba(0,0,0,.55);white-space:nowrap}
#hxStamp small{display:block;font-size:26px;-webkit-text-stroke:2px #10131c;margin-top:-4px}
#hxStamp.on{animation:hxSt 1.6s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes hxSt{0%{opacity:0;transform:translate(-50%,-50%) scale(2.6) rotate(-14deg)}12%{opacity:1;transform:translate(-50%,-50%) scale(.92) rotate(-7deg)}20%{transform:translate(-50%,-50%) scale(1.06) rotate(-8deg)}80%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-8deg)}100%{opacity:0;transform:translate(-50%,-60%) scale(1) rotate(-8deg)}}
.hxPop{position:absolute;pointer-events:none;z-index:39;transform:translate(-50%,-100%);font:900 20px 'Baloo 2',Nunito,sans-serif;color:#ffe14d;-webkit-text-stroke:1.5px #10131c;text-shadow:0 3px 0 #10131c;white-space:nowrap;animation:hxPo 1.3s ease-out forwards}
@keyframes hxPo{0%{opacity:0;transform:translate(-50%,-60%) scale(.5)}15%{opacity:1;transform:translate(-50%,-100%) scale(1.15)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-190%) scale(1)}}
.hxBub{position:absolute;pointer-events:none;z-index:39;transform:translate(-50%,-100%);background:#fff;color:#10131c;font:900 15px Nunito,sans-serif;padding:6px 11px;border-radius:14px;border:3px solid #10131c;white-space:nowrap;animation:hxBu 2.2s ease-out forwards}
.hxBub:after{content:'';position:absolute;left:18px;bottom:-11px;border:8px solid transparent;border-top-color:#10131c}
@keyframes hxBu{0%{opacity:0;transform:translate(-50%,-80%) scale(.4)}10%{opacity:1;transform:translate(-50%,-100%) scale(1.08)}18%{transform:translate(-50%,-100%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-120%)}}
.hxSpk{position:absolute;pointer-events:none;z-index:38;width:22px;height:22px;margin:-11px 0 0 -11px;background:#ffe14d;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);transition:transform .55s cubic-bezier(.1,.8,.3,1),opacity .55s ease-in;filter:drop-shadow(0 0 2px #10131c)}
.hxRing{position:absolute;pointer-events:none;z-index:37;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:6px solid #fff;opacity:.95;transition:transform .45s ease-out,opacity .45s ease-in}
#hxFlash{position:absolute;inset:0;pointer-events:none;z-index:36;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(255,255,255,0) 65%);opacity:0;transition:opacity .35s ease-out}
@media (max-width:900px){#hxStamp{font-size:42px}#hxStamp small{font-size:18px}.hxPop{font-size:16px}.hxBub{font-size:13px}}`;document.head.appendChild(s)}
function hxRoot(){return document.getElementById('axO')||document.body}
function hxStampShow(t,sub,col){hxCss();const R=hxRoot();let el=document.getElementById('hxStamp');if(!el){el=document.createElement('div');el.id='hxStamp';R.appendChild(el)}
 el.innerHTML=esc(t)+(sub?'<small>'+esc(sub)+'</small>':'');el.style.color=col||'#fff';el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function hxScr(X,x,y,z){try{const v=X.view;if(!v||!v.toScreen)return null;const s=v.toScreen(x,y,z);return s.on?s:null}catch(e){return null}}
function hxPop(X,x,z,t,col,cls){hxCss();const s=hxScr(X,x,2.6,z);if(!s)return;const el=document.createElement('div');el.className=cls||'hxPop';el.textContent=t;if(col)el.style.color=col;el.style.left=s.x+'px';el.style.top=s.y+'px';hxRoot().appendChild(el);setTimeout(()=>el.remove(),cls?2300:1400)}
function hxSparks(X,x,z,n,col){hxCss();const s=hxScr(X,x,1.3,z);if(!s)return;const R=hxRoot();const ring=document.createElement('div');ring.className='hxRing';ring.style.left=s.x+'px';ring.style.top=s.y+'px';R.appendChild(ring);
 const L=[ring];for(let i=0;i<n;i++){const e=document.createElement('div');e.className='hxSpk';e.style.left=s.x+'px';e.style.top=s.y+'px';e.style.background=i%3===0?'#fff':(col||'#ffe14d');R.appendChild(e);L.push(e)}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{ring.style.transform='scale(5)';ring.style.opacity='0';L.slice(1).forEach((e,i)=>{const a=i/n*PI*2+Math.random()*0.4,d=60+Math.random()*70;e.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${(Math.random()-.5)*400}deg) scale(${0.6+Math.random()*0.9})`;e.style.opacity='0'})}));
 setTimeout(()=>L.forEach(e=>e.remove()),700);let f=document.getElementById('hxFlash');if(!f){f=document.createElement('div');f.id='hxFlash';R.appendChild(f)}f.style.transition='none';f.style.opacity='1';requestAnimationFrame(()=>{f.style.transition='opacity .35s ease-out';f.style.opacity='0'})}
function hxCrowd(lv,d){try{if(typeof BAND!=='undefined'&&BAND&&BAND.crowd)BAND.crowd(lv,d)}catch(e){}}
function hitsEv(e,X){if(window.__hxLog)window.__hxLog.push(e);const st=X.st;const P=st&&st.P||[];const p=e.p!=null?P[e.p]:null;const at=(o)=>o||p||{x:e.x||0,z:e.z||0};
 switch(e.k){
  case 'bighit':case 'truck':HXF.shake=.35;HXF.punch=.32;hxClack(1);break;

  case 'whiff':hxSwoosh();hxPop(X,at().x,at().z,'WHIFF!','#cfd8dc');break;
  case 'lunge':hxSwoosh();break;
  case 'tkl':if(e.ty==='gang'||e.ty==='gl')hxClack(0);break;
  case 'hlc':HXF.punch=0.7;hxOooh(0.3,1);hxCrowd(0.28,2.2);hxSparks(X,e.x,e.z,10,'#9ad0ff');hxStampShow('WHAT A CATCH!',{1:'ONE-HANDED!',2:'TOE TAP!',3:'MOSSED HIM!',4:'FULL EXTENSION!',5:'BACK SHOULDER!',6:'JUGGLE... SECURED!'}[e.ty],'#9ad0ff');break;
  case 'fum':hxStampShow('FUMBLE!',e.d?'DEFENSE BALL!':'OFFENSE RECOVERS','#ff8a80');hxCrowd(0.3,2);break;
  case 'sk':HXF.shake=.26;hxClack(0);break;
  case 'prw':hxSwoosh();{const o=at();hxPop(X,o.x,o.z,{1:'SPIN!',2:'SWIM!',3:'RIP!',4:'BULL RUSH!',5:'CLUB!',6:'SPEED!'}[e.m],'#ffe14d')}break;
  case 'prf':{const o=at();hxPop(X,o.x,o.z,'STONEWALLED','#cfd8dc')}break;
  case 'aln':{const o=at();hxPop(X,o.x,o.z,e.n,'#fff')}break;
  case 'tt':if(p)hxPop(X,p.x,p.z,e.s,null,'hxBub');break;
  case 'fire':hxStampShow('ON FIRE!','#'+e.num,'#ff9d3a');hxCrowd(0.2,1.5);break;
  case 'cel':hxCrowd(0.18,2);break;
  case 'pins':hxClack(0);hxPop(X,e.x,e.z,'STRIKE!','#ffe14d');hxCrowd(0.25,1.5);break;
  case 'cpen':try{X.banner('FLAG','Excessive celebration - 15 yards','#ffe600',2200)}catch(x){}break;
  case 'cpenK':hxPop(X,0,0,'KICKING FROM THE 20','#ffe600');break}}
function hitsCam(CAM,dt,st){if(!CAM)return;if(CAM.userData.hxF0==null)CAM.userData.hxF0=CAM.fov;
 if(HXF.shake>0.001){const a=HXF.shake*HXF.shake*0.55,t=performance.now()/1000;CAM.position.x+=Math.sin(t*61)*a;CAM.position.y+=Math.sin(t*47+1)*a*0.7;CAM.rotation.z+=Math.sin(t*53+2)*a*0.03;HXF.shake=Math.max(0,HXF.shake-dt*2.2)}
 const f0=CAM.userData.hxF0,f=f0*(1-HXF.punch*0.16);if(Math.abs(CAM.fov-f)>0.01){CAM.fov=f;CAM.updateProjectionMatrix()}HXF.punch=Math.max(0,HXF.punch-dt*2.4)}
/* animation poses on top of the normal player rig: m = rig, p = player state (mk/mt/md) */
function hitsPose(m,p,dt,T){const k=p.mk,t=p.mt||0,d=p.md|0;const S1=Math.sin,u=x=>clamp(x,0,1);
 if(k==='tk'){if(d===1||d===2){const a=u(t/.46);m.body.rotation.x=(d===1?-1.42:1.38)*a;m.body.rotation.z=.22*a;m.lL.rotation.x=-.68*S1(a*PI);m.lR.rotation.x=-.4*S1(a*PI);m.aL.rotation.z=.48;m.aR.rotation.z=-.48}

   else if(d===4){const a=u(t/0.5);m.body.rotation.x=1.45*a+0.3*S1(a*PI);m.lL.rotation.x=-1.4*S1(a*PI);m.lR.rotation.x=-1*S1(a*PI)}
   else if(d===7){m.body.rotation.z=(p.x>0?1:-1)*0.6*u(t/0.4)}
   else if(d===8){m.body.rotation.x=-1.45*u(t/0.4)}
   else if(d===6){m.body.rotation.z=0.4*S1(u(t/0.6)*PI)}}
 else if(k==='tkr'||k==='bh'){const a=k==='bh'?u(t/0.15):1-u((t-0.2)/0.8);m.body.rotation.x+=(k==='bh'?1.05:0.5)*a;m.aL.rotation.x=m.aR.rotation.x=-1.7*a;m.aL.rotation.z=-0.35*a;m.aR.rotation.z=0.35*a;if(k==='bh'){m.lR.rotation.x=0.9*a;m.lL.rotation.x=-0.7*a;m.body.position.y+=0.25*S1(u(t/0.4)*PI)}}
 else if(k==='wf'){const a=u(t/0.5);m.body.rotation.z=(d?-1:1)*0.5*S1(a*PI);m.aL.rotation.x=m.aR.rotation.x=-1.4*(1-a)}
 else if(k==='trv'){const a=u(Math.max(0,t)/0.45);m.body.rotation.x=-a*1.45;m.body.position.y=0.32+S1(a*PI)*0.7;m.lL.rotation.x=m.lR.rotation.x=-1.4*S1(a*PI);m.aL.rotation.x=m.aR.rotation.x=-2.8*S1(a*PI)}
 else if(k==='hc'){const a=u(t/0.6),h=S1(a*PI);
  if(d===1){m.aR.rotation.x=-2.9;m.aR.rotation.z=-0.55*h;m.aL.rotation.x=-0.3;m.body.rotation.z=0.25*h;m.body.position.y+=0.35*h}
  else if(d===2){m.body.rotation.z=(p.x>0?-1:1)*0.45*h;m.lR.rotation.x=0.9*h;m.lL.rotation.x=-0.2;m.aL.rotation.x=m.aR.rotation.x=-2.5*h;m.body.rotation.x=0.25*h}
  else if(d===3){m.body.position.y+=S1(u(t/0.55)*PI)*1.9;m.aL.rotation.x=m.aR.rotation.x=-3.05;m.lL.rotation.x=-1.3*h;m.lR.rotation.x=-0.5*h}
  else if(d===4){const b=u(t/0.3);m.body.rotation.x=1.45*b;m.body.position.y=0.3+S1(u(t/0.5)*PI)*0.7;m.aL.rotation.x=m.aR.rotation.x=-2.9;m.lL.rotation.x=m.lR.rotation.x=0.2}
  else if(d===5){m.g.rotation.y+=PI*0.75*h;m.aL.rotation.x=m.aR.rotation.x=-2.7*h;m.body.rotation.x=-0.25*h}
  else if(d===6){const j=S1(t*30)*(1-a);m.aL.rotation.x=-1.6+j*0.9;m.aR.rotation.x=-1.6-j*0.9;m.body.position.y+=Math.abs(j)*0.15}}
 else if(k==='pr'){const a=u(t/0.45),h=S1(a*PI),w=d>0;const ad=Math.abs(d);if(!w){m.aL.rotation.x=m.aR.rotation.x=-1.5;m.body.rotation.x+=0.3;m.body.rotation.z=S1(t*40)*0.05;return}
  if(ad===1){m.g.rotation.y+=a*PI*2}else if(ad===2){m.aR.rotation.x=-1.2-2*h;m.aR.rotation.z=-0.6*h;m.aL.rotation.x=-1.4}else if(ad===3){m.aR.rotation.x=0.6-3*a;m.aL.rotation.x=-1.2;m.body.rotation.z=-0.25*h}
  else if(ad===4){m.body.rotation.x+=0.6;m.aL.rotation.x=m.aR.rotation.x=-1.6;m.lL.rotation.x=0.5*S1(t*20);m.lR.rotation.x=-0.5*S1(t*20)}else if(ad===5){m.aL.rotation.x=-2.8+2.8*a;m.aR.rotation.x=-1.2}else if(ad===6){m.body.rotation.z=-0.5*h;m.body.rotation.x+=0.45}}
 else if(k==='cel'){const tt=t;
  if(d===1){/* spike into the stands */const a=u(tt/0.4);m.aR.rotation.x=-3+2.4*a;m.body.rotation.x=0.3*S1(a*PI);if(tt>0.5){m.aR.rotation.x=-2.4;m.aR.rotation.z=-0.4}}
  else if(d===2){/* the phone call */m.aR.rotation.x=-2.7;m.aR.rotation.z=-1.2;m.aL.rotation.x=-0.9;m.aL.rotation.z=0.4+0.2*S1(tt*6);m.body.rotation.z=0.12*S1(tt*3)}
  else if(d===3){/* nap on the grass */const a=u(tt/0.5);m.body.rotation.x=-1.45*a;m.body.position.y=0.3*a;m.aL.rotation.x=m.aR.rotation.x=-2.9*a;m.aL.rotation.z=0.6*a;m.aR.rotation.z=-0.6*a;m.lL.rotation.x=0.2*a;m.lR.rotation.x=-0.3*a}
  else if(d===4){/* "too small" wave */m.aR.rotation.x=-0.9-0.25*S1(tt*14);m.body.rotation.x=0.35;m.body.rotation.z=-0.15;m.aL.rotation.x=0.2}
  else if(d===5){/* backflip */const a=u((tt-0.1)/0.75);m.body.rotation.x=-a*PI*2;m.body.position.y+=S1(a*PI)*1.9;m.lL.rotation.x=m.lR.rotation.x=-1.4*S1(a*PI);m.aL.rotation.x=m.aR.rotation.x=-3*S1(a*PI)}
  else if(d===6){/* bowling */const a=u(tt/0.5);m.body.rotation.x=0.9*S1(a*PI*0.9);m.aR.rotation.x=1.4-2.6*a;m.lL.rotation.x=-0.8*S1(a*PI);m.lR.rotation.x=0.6*S1(a*PI);if(tt>0.5){m.aR.rotation.x=-2.8;m.aL.rotation.x=-2.8;m.body.position.y+=Math.abs(S1(tt*9))*0.3}}
  else if(d===7||d===8){/* flex */m.aL.rotation.x=m.aR.rotation.x=-1.6;m.aL.rotation.z=0.9+0.25*S1(tt*10);m.aR.rotation.z=-0.9-0.25*S1(tt*10);m.body.rotation.x=d===7?0.45:0.1;if(d===8)m.body.position.y+=Math.abs(S1(tt*8))*0.35}}}
/* extra inputs: C or right-click = hit stick, arrows pre-snap = DL alignment, gamepad Y / right-stick flick = hit stick */
(function hxInput(){if(typeof window==='undefined')return;const api=()=>window.__srvTest;const live=()=>{const a=api();return !!(a&&a.S&&document.getElementById('srExit'))};
 const st=()=>{const a=api();return a.NET&&a.NET.client&&a.NET.view?a.NET.view():a.S};const E=()=>{const a=api();return a.IN&&a.IN.me?(a.IN.me.ev||(a.IN.me.ev={})):{}};
 const meP=()=>{const s=st(),a=api();const pid=s&&s.mePid!=null?s.mePid:a.me&&a.me.pid;return s&&pid>=0?s.P[pid]:null};
 const dlPre=()=>{const s=st();if(!s||!s.g||s.g.ph!=='pre')return false;const p=meP(),pl=s.g.play;return !!(p&&pl&&p.tm===pl.d&&HX_DL.test(p.role)&&pl.k!=='ko')};
 window.addEventListener('keydown',e=>{if(!live())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();
  if(k==='c'&&!e.repeat){e.preventDefault();E().hit=1}
  else if((k==='arrowleft'||k==='arrowright')&&dlPre()){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)E().aln=k==='arrowleft'?-1:1}},true);
 window.addEventListener('contextmenu',e=>{if(live()&&e.target&&e.target.tagName==='CANVAS')e.preventDefault()},true);
 window.addEventListener('mousedown',e=>{if(live()&&e.button===2&&e.target&&e.target.tagName==='CANVAS'){e.preventDefault();E().hit=1}},true);
 let prevY=false,prevR=0,prevD=[false,false];const poll=()=>{requestAnimationFrame(poll);if(!live()||!navigator.getGamepads)return;let gp=null;for(const q of navigator.getGamepads())if(q&&q.connected){gp=q;break}if(!gp)return;
  const y=!!(gp.buttons[3]&&gp.buttons[3].pressed);if(y&&!prevY&&!dlPre())E().hit=1;prevY=y;
  const r=Math.hypot(gp.axes[2]||0,gp.axes[3]||0);if(r>0.85&&prevR<0.4)E().hit=1;prevR=r;
  [14,15].forEach((bi,i)=>{const b=!!(gp.buttons[bi]&&gp.buttons[bi].pressed);if(b&&!prevD[i]&&dlPre())E().aln=i?1:-1;prevD[i]=b})};requestAnimationFrame(poll)})();
function hitsHint(mp,pre){if(!mp||!HX_DL.test(mp.role))return '';return pre?' &middot; <b>&larr;/&rarr;</b> shift your alignment':'<br><b>Rush:</b> Space spin &middot; Q swim &middot; E rip &middot; F bull &middot; X club &middot; Shift speed'}

/* ---------- watchdog (host sim only): never stuck on a screen ----------
   A phase that should advance by itself (live, dead, replay, try, qend, half, a CPU snap, a call with both picks in)
   but has not changed for too long is forced back to a sane state: the next play call. Menus that wait for the
   player (choosing a play, snapping, kicking) are left alone; online the existing play-clock auto-pick covers them. */
const HX_WD={live:50,dead:20,replay:20,try:20,qend:20,half:30,pre:20,call:20};
function hxWatchdog(S){const g=S.g,pl=g.play;const W=S.hxWd||(S.hxWd={});const sig=g.ph+'|'+(g.cn|0)+'|'+(pl?pl.los+':'+(pl.snap|0):'');
 if(W.sig!==sig){W.sig=sig;W.t=S.t;return}const lim=HX_WD[g.ph];if(!lim||S.t-W.t<lim)return;
 if(g.ph==='pre'){const o=pl&&pl.o;const humSnap=pl&&isHum(S,o);const humKick=g.km&&g.km.hum;const humKo=pl&&pl.k==='ko'&&isHum(S,pl.o);if(humSnap||humKick||humKo)return}
 if(g.ph==='call'&&!(g.pick[0]&&g.pick[1]))return;
 W.sig='';W.n=(W.n||0)+1;const was=g.ph;g.slo=0;g.celeP=null;
 try{if(g.ph==='live')endPlay(S,'tackle');else if(g.ph==='try')chooseTry(S,1);else if(g.ph==='qend')nextQuarter(S);else if(g.ph==='half')afterHalf(S);else if(g.ph==='dead'||g.ph==='replay'){g.ph='dead';g.phT=99;afterPlay(S)}else startCall(S)}catch(e){try{startCall(S)}catch(x){}}
 if(g.ph===was&&was!=='live')try{startCall(S)}catch(x){}
 evt(S,'wd',{ph:was});try{console.warn('Saturday Rivals watchdog: forced the game out of a stuck "'+was+'" phase')}catch(x){}}
/* ================= fbBand: Saturday Rivals stadium marching band =================
   Pure WebAudio synthesis: no audio files. Every tune here is an ORIGINAL composition for this game.
   Brass = detuned saw stacks through a "blat" filter envelope, pitch scoop, delayed vibrato, section saturation;
   drumline = snare (noise + shell tone, flams, rolls), tenors, pitched bass drums, metallic crash buffers;
   crowd = murmur bed, roar swells, clapping swarm, "DE-FENSE" rhythm from formant-filtered noise/buzz swarms.
   Stadium = generated-noise convolver + a slapback echo off the far stands.
   API: fbBand.init(opts) play(name) loop(name) stop() crowd(0..1) setVolume(v) mute(bool) render(name,opts) cues
   Safe to concatenate inside the game's IIFE ('use strict'); also sets window.fbBand. */
const fbBand=(function(){'use strict';
const LSK='fbBand.v1';
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])(#|b)?(-?\d)$/.exec(s);if(!m)return -1;return 12*(+m[3]+1)+PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const hz=m=>440*Math.pow(2,(m-69)/12);
const QUAL={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],dim:[0,3,6],m7b5:[0,3,6,10],sus:[0,5,7],'6':[0,4,7,9]};
const R=Math.random;
/* ---------- notation ----------
   melody/part tokens  NOTE:beats[flags]   e.g.  Bb4:1.5!  F5:.5'  G3:3~   r:1 (rest)
   flags: ! accent   ' staccato   ~ fall-off   w wah (plunger)   > soft
   chord tokens  SYMBOL:beats  e.g. Bb:4  Cm7:2  Eb/Bb:4  r:1
   drums: 16 steps per bar, bars split by |, cycled.  sn: x X g f F r R d   bd: 1-5 x   tn: 1-4   cy: c C h s
   crowd tracks: cl (claps) x   st (stomp) x   ch (chant) D=DE F=FENSE   cw: R roar  y cheer  g groan */
function seq(str){const out=[];let b=0,last=1;if(!str)return{n:out,len:0};for(const tok of str.trim().split(/\s+/)){
  const m=/^([A-G][#b]?-?\d|r)(?::([\d.]+))?([!'~w>]*)$/.exec(tok);if(!m)throw new Error('fbBand: bad token '+tok);
  const d=m[2]?+m[2]:last;last=d;if(m[1]!=='r')out.push({b,d,m:midi(m[1]),f:m[3]||''});b+=d}
 return{n:out,len:b}}
function chords(str){const out=[];let b=0,last=4;if(!str)return out;for(const tok of str.trim().split(/\s+/)){
  const [sym,dd]=tok.split(':');const d=dd?+dd:last;last=d;
  if(sym!=='r'){const m=/^([A-G][#b]?)([a-z0-9]*)(?:\/([A-G][#b]?))?$/.exec(sym);if(!m)throw new Error('fbBand: bad chord '+sym);
   const root=(midi(m[1]+'4')%12+12)%12;const iv=QUAL[m[2]];if(!iv)throw new Error('fbBand: bad quality '+sym);
   out.push({b,d,root,pcs:iv.map(x=>(root+x)%12),bass:m[3]!=null?(midi(m[3]+'4')%12+12)%12:root})}
  b+=d}
 return out}
const chordAt=(C,b)=>{for(const c of C)if(b>=c.b-1e-6&&b<c.b+c.d-1e-6)return c;return null};
const place=(pc,lo)=>{let m=lo-((lo%12)+12)%12+pc;if(m<lo)m+=12;return m};
function voiceBones(c){/* closed voicing between G3 and F#4, guide tones first */const pcs=c.pcs.length>3?[c.pcs[0],c.pcs[1],c.pcs[3]]:c.pcs;return pcs.map(p=>place(p,55)).sort((a,b)=>a-b)}
const tubaRoot=c=>place(c.bass,34);
function harmBelow(c,m){if(!c)return -1;let best=-1;for(let x=m-3;x>=m-9;x--)if(c.pcs.includes(((x%12)+12)%12)){best=x;break}return best}

/* ---------- ORIGINAL compositions ---------- */
const CUES={
 fight:{title:'Fight song (menu loop)',loop:1,bpm:132,style:'march',glk:1,
  mel:'Bb4:1.5! F4:.5 Bb4:1! r:1 D5:1.5! Bb4:.5 D5:1! r:1 F5:.5\' F5:.5\' F5:.5\' F5:.5\' G5:1! F5:1 Eb5:1 D5:1 C5:1 F4:.5 A4:.5 '+
   'Bb4:1! D5:.5 F5:.5 Bb5:1.5 A5:.5 G5:1 F5:1 D5:1.5 r:.5 Eb5:1 G5:.5 Eb5:.5 C5:1.5 Eb5:.5 D5:1 F5:1 Bb4:1 r:1 '+
   'Bb4:1! D5:.5 F5:.5 Bb5:1.5 C6:.5 D6:1! C6:.5 Bb5:.5 G5:1.5 Bb5:.5 Bb5:1 G5:1 F5:1 Eb5:1 D5:2! r:.5 F4:.5 G4:.5 A4:.5 '+
   'Bb4:.5\' Bb4:.5\' Bb4:.5\' C5:.5 D5:1 Bb4:1 Eb5:.5\' Eb5:.5\' Eb5:.5\' F5:.5 G5:1 Eb5:1 F5:1.5 D5:.5 Bb4:1 D5:1 C5:1 D5:.5 C5:.5 F4:2 '+
   'Bb4:.5\' Bb4:.5\' Bb4:.5\' C5:.5 D5:1 F5:1 G5:.5\' G5:.5\' G5:.5\' A5:.5 Bb5:1 G5:1 F5:1 Bb5:1 A5:1 C6:1 Bb5:2! r:2',
  ch:'Bb:4 Bb:4 Bb:2 Eb:2 F7:4 Bb:4 Eb:2 Bb:2 Cm:4 Bb:4 Bb:4 Gm:4 Cm7:2 F7:2 Bb:4 Gm:4 Cm:4 Bb:4 F7:4 Gm:4 Eb:4 F7:4 Bb:4',
  dr:{sn:'X...x.x.X...x.x.|X...x.x.X.x.x.x.|X...x.x.X...x.x.|X.x.X.x.rrrrrrX.',bd:'1.......3.......|1.......3...3...|1.......3.......|1...3...1.2.3.4.',
   cy:'C...h.......h...|....h.......h...|....h.......h...|....h.......h...',tn:'................|..........1.2...|................|................'}},
 pregame:{title:'Pregame / kickoff build',bpm:112,style:'hits',glk:1,tail:3,dyn:[.45,.5,.56,.62,.7,.78,.86,.96,1.1],
  mel:'F4:4 G4:4 A4:4 Bb4:4 C5:4 Eb5:2 D5:2 C5:2 D5:1 E5:1 F5:4! Bb5:4!',
  ch:'Bb:4 Eb/Bb:4 F/Bb:4 Gm:4 Cm7:4 Eb:2 Bb/D:2 Cm7:2 F7:2 F7:4 Bb:4',
  dr:{sn:'................|................|x.......x.......|x...x...x...x...|x...x...x...x.x.|x.x.x.x.x.x.xxxx|rrrrrrrrrrrrrrrr|RRRRRRRRRRRRRRRR|F...............',
   bd:'1...............|1...............|1.......1.......|1...1...1...1...|1...2...3...4...|1.1.2.2.3.3.4.4.|1...1...1...1...|1.1.1.1.1.1.1.1.|x...............',
   cy:'s...............|................|s...............|................|s...............|................|s...............|................|C...............',
   tn:'................|................|................|................|................|1.2.3.4.1.2.3.4.|................|................|................'},crowd:'....|....|....|....|....|....|....|y...|R...'},
 touchdown:{title:'Touchdown fanfare',bpm:144,style:'hits',glk:1,tail:2.5,
  mel:'Bb4:.5 D5:.5 F5:1! Eb5:.5 G5:.5 Bb5:1! A5:.5 G5:.5 F5:.5 G5:.5 A5:1! C6:1! Bb5:3! r:1 F5:.5\' Bb5:.5\' r:.5 F5:.5\' Bb5:1! r:1',
  ch:'Bb:2 Eb:2 F7:4 Bb:4 r:.5 Bb:.5 r:.5 Bb:.5 Bb:1 r:1',
  dr:{sn:'f.x.f.x.f.x.f.x.|X.x.X.x.rrrrrrrr|X...........rrrr|X.X.....X.......',bd:'1...2...1...2...|1...2...1.1.1.1.|x...........1.1.|x.x.....x.......',
   cy:'C.......C.......|C...............|C...............|C.C.....C.......'},crowd:'R...'},
 firstdown:{title:'First down hit',bpm:150,style:'hits',len:4,tail:1.5,
  mel:'Bb4:.25\' D5:.25\' F5:.25\' r:.25 Bb5:1.5! r:1.75',ch:'r:.75 Bb:1.75 r:1.5',
  dr:{sn:'f.f.X...........',bd:'1.2.x...........',cy:'....C...........'},crowd:'y...'},
 fieldgoal:{title:'Field goal hit',bpm:140,style:'hits',len:4,tail:1.8,
  mel:'F5:.5\' F5:.5\' F5:.5\' D5:.5 Bb5:2!',ch:'r:2 Bb:2',
  dr:{sn:'x.x.x.x.F.......',bd:'1...1...x.......',cy:'........C.......'},crowd:'..y.'},
 bigplay:{title:'Big play sting',bpm:132,style:'hits',len:6,tail:2,
  mel:'C5:.125 D5:.125 Eb5:.125 F5:.125 Gb5:.25\' r:.25 Gb5:.5\' Gb5:.5! Ab5:.5\' Ab5:.5! Bb5:3!',ch:'r:1 Gb:1 Ab:1 Bb:3',
  dr:{sn:'rrrrX.X.X.X.X...|X...............',bd:'....1...2...x...|x...............',cy:'....s.......C...|................'},crowd:'.y..|R...'},
 turnover:{title:'Turnover "aww" (low brass)',bpm:84,style:'none',len:6,tail:2.5,
  parts:{bone:['Db4:1w! C4:1w! B3:1w! Bb3:3~!','Bb3:1w! A3:1w! Ab3:1w! G3:3~!'],tuba:['Gb2:1> F2:1> E2:1> Eb2:3~>']},
  dr:{sn:'................',bd:'1...............|1...............',cy:'............s...'},crowd:'g...'},
 defense:{title:'Defense drum cadence (loop)',loop:1,bpm:112,style:'none',
  dr:{sn:'X.gxX.gxX.x.xgX.|X..xX..x.xX.X.X.|X.gxX.gxX.x.xgX.|X.X.X.X.rrrrX.X.',
   tn:'..1...2...1.3.4.|3.2.1...........|..1...2...1.3.4.|1234123412341.1.',
   bd:'1...2.3.1...4.5.|x.....x.x.......|1...2.3.1...4.5.|x...x...x.......',
   cy:'C...h.......h...|....h.......h...|....h.......h...|h.h.h.h.C.......'}},
 halftime:{title:'Halftime groove (loop)',loop:1,bpm:100,style:'stabs',stabs:[1.5,3.5],
  mel:'r:2.5 C5:.25\' Eb5:.25\' F5:.5 Eb5:.25\' F5:.25\' Ab5:.75! F5:.25\' r:.5 Eb5:.5\' F5:2~ r:2.5 C5:.25\' Eb5:.25\' F5:.5 Eb5:.25\' F5:.25\' Bb5:.75! Ab5:.25\' F5:.5 Eb5:.5 C5:2~ '+
   'Bb4:.5\' Db5:.5 F5:.5\' Db5:.5 Ab5:1! F5:1 Eb5:.5\' F5:.5 Db5:.5\' Bb4:.5 r:2 E5:.5\' G5:.5 Bb5:.5\' G5:.5 C6:1.5! r:.5 Bb5:.25\' G5:.25\' E5:.25\' C5:.25\' r:3',
  ch:'Fm7:4 Fm7:4 Fm7:4 Fm7:4 Bbm7:4 Bbm7:4 C7:4 C7:4',
  parts:{tuba:['F2:.75 F2:.25\' r:.5 Ab2:.5\' Bb2:.5 r:.25 B2:.25\' C3:.5 Eb3:.5\' '.repeat(4)+
   'Bb1:.75 Bb1:.25\' r:.5 Db2:.5\' Eb2:.5 r:.25 E2:.25\' F2:.5 Ab2:.5\' '.repeat(2)+'C2:.75 C2:.25\' r:.5 E2:.5\' G2:.5 r:.5 Bb2:1 C3:.5\' Bb2:.5\' G2:.5\' E2:.5\' C2:1 r:1']},
  dr:{sn:'....X.....g.X...|..g.X..g..g.X.gg|....X.....g.X...|..g.X..g..g.X.gg|....X.....g.X...|..g.X..g..g.X.gg|....X.....g.X...|X.X.xxX.rrrrX.X.',
   bd:'x.....x...x.....|x..x..x.......x.',cy:'C.h.h.h.h.h.h.h.|h.h.h.h.h.h.h.h.|h.h.h.h.h.h.h.h.|h.h.h.h.h.h.h.h.'}},
 victory:{title:'Victory song',bpm:138,style:'march',glk:1,tail:3,
  mel:'Eb5:1! Bb4:.5 Eb5:.5 G5:1! Bb5:1! Ab5:.5 G5:.5 F5:.5 Eb5:.5 F5:2 G5:1 F5:.5 Eb5:.5 Bb4:1 Eb5:1 C5:1 D5:.5 Eb5:.5 F5:2! '+
   'Bb5:1! G5:.5 Bb5:.5 C6:1! Bb5:1 Ab5:.5 G5:.5 F5:.5 G5:.5 Ab5:2 G5:1 Eb5:1 F5:1 D5:1 Eb5:3! r:1 '+
   'C6:1.5! Bb5:.5 Ab5:1 G5:1 F5:1 Ab5:1 G5:1 F5:1 Eb5:.5\' G5:.5\' Bb5:.5\' Eb6:2.5!',
  ch:'Eb:4 Ab:2 Bb7:2 Eb:4 Cm:2 F7:2 Eb:2 Ab:2 Fm:2 Fm7:2 Eb/G:2 Bb7:2 Eb:4 Ab:3 Eb:1 Bb7:4 Eb:4',
  dr:{sn:'X...x.x.X...x.x.|X...x.x.X.x.x.x.|X...x.x.X...x.x.|X.x.X.x.X.x.X.x.|X...x.x.X...x.x.|X...x.x.X.x.x.x.|X...x.x.X.x.X.x.|X.......rrrrrrX.|X...x.x.X...x.x.|X.x.X.x.rrrrrrrr|X.X.X...........',
   bd:'1.......3.......|1.......3...3...|1.......3.......|1...3...1...3...|1.......3.......|1.......3...3...|1.......3.......|x.......1.2.3.4.|1.......3.......|1...3...1.2.3.4.|x.x.x...........',
   cy:'C...h.......h...|....h.......h...|....h.......h...|....h.......h...|C...h.......h...|....h.......h...|....h.......h...|C...............|C...h.......h...|....h.......h...|C.C.C...........'},crowd:'R...'},
 defeat:{title:'Defeat tag',bpm:66,style:'hits',tail:3,dark:.55,vel:.6,
  mel:'D5:1 C5:1 Bb4:1 A4:1 Eb5:1.5 D5:.5 C5:1 A4:1 G4:4~',ch:'Gm:2 Eb:1 D7:1 Cm:2 D7:2 Gm:4',
  dr:{sn:'................',bd:'1...............|1.......2.......|3...............',cy:'................|................|s...............'}},
 /* ---- crowd layer (own slot: plays over band music) ---- */
 roar:{title:'Crowd roar swell',slot:'crowd',bpm:60,len:4,tail:2,crowd:'R...'},
 cheer:{title:'Crowd quick cheer',slot:'crowd',bpm:60,len:2,tail:1.5,crowd:'y...'},
 groan:{title:'Crowd groan',slot:'crowd',bpm:60,len:2,tail:1.5,crowd:'g...'},
 claps:{title:'Crowd clap rhythm (loop)',slot:'crowd',loop:1,bpm:120,dr:{cl:'x...x...x.x.x...',st:'x...x...........'}},
 chant:{title:'"DE-FENSE" chant (loop)',slot:'crowd',loop:1,bpm:104,dr:{ch:'D...F...........',cl:'........x...x...',st:'........x...x...'}}
};

/* ---------- compile a cue into a sorted event list (beats) ---------- */
function drumTrack(E,tr,str,bars,dynAt){const B=str.split('|');for(let bar=0;bar<bars;bar++){const pat=B[bar%B.length];let rs=-1,rv=0;
  for(let s=0;s<=16;s++){const ch=s<16?(pat[s]||'.'):'.';const b=bar*4+s/4;
   if(tr==='sn'&&(ch==='r'||ch==='R')){if(rs<0){rs=b;rv=ch==='R'?0.9:0.55}continue}
   if(rs>=0){E.push({b:rs,d:b-rs,i:'roll',v:rv*dynAt(rs)});rs=-1}
   if(s===16||ch==='.')continue;const v=dynAt(b);
   switch(tr){case 'sn':E.push({b,i:'sn',v:v*({X:1,x:.7,g:.28,f:.75,F:1,d:.6}[ch]||.7),fl:ch==='f'||ch==='F',dd:ch==='d'});break;
    case 'bd':E.push({b,i:'bd',p:ch==='x'?0:+ch,v:v*(ch==='x'?1:.85)});break;
    case 'tn':E.push({b,i:'tn',p:+ch||1,v:v*.8});break;
    case 'cy':E.push({b,i:{c:'crash',C:'crash',h:'choke',s:'sizzle'}[ch]||'choke',v:v*(ch==='C'?1:ch==='c'?.75:ch==='s'?.5:.45)});break;
    case 'cl':E.push({b,i:'clap',v});break;case 'st':E.push({b,i:'stomp',v});break;
    case 'ch':E.push({b,i:ch==='D'?'de':'fense',v});break}}}}
function compile(name){const P=CUES[name];if(!P)throw new Error('fbBand: unknown cue '+name);
 const E=[];const M=seq(P.mel);const C=chords(P.ch);const chLen=C.length?C[C.length-1].b+C[C.length-1].d:0;
 let L=P.len||Math.max(M.len,chLen);const parts=P.parts||{};
 for(const k in parts)for(const s of parts[k])L=Math.max(L,seq(s).len);
 const drBars=P.dr?Math.max(...Object.values(P.dr).map(s=>s.split('|').length)):1;
 if(!L)L=(P.loop?drBars:1)*4;const bars=Math.ceil(L/4-1e-6);
 const dynAt=b=>P.dyn?P.dyn[Math.min(P.dyn.length-1,Math.floor(b/4))]:1;const vel0=P.vel||1;
 const note=(i,n,v)=>{const acc=n.f.includes('!'),stc=n.f.includes("'"),soft=n.f.includes('>');
  E.push({b:n.b,d:stc?Math.min(n.d*0.5,0.3):n.d,i,m:n.m,v:v*vel0*dynAt(n.b)*(acc?1:soft?.55:.8),acc,fall:n.f.includes('~'),wah:n.f.includes('w')})};
 for(const n of M.n){note('tpt',n,1);const c=chordAt(C,n.b);const h=harmBelow(c,n.m);if(h>0)note('tpt2',{...n,m:h},.72);
  if(P.glk&&n.d>=.25)E.push({b:n.b,i:'glk',m:n.m+12,v:.5*dynAt(n.b)})}
 for(const k in parts)for(const s of parts[k])for(const n of seq(s).n)note(k,n,1);
 if(P.style==='march')for(let b=0;b<L-1e-6;b+=1){const c=chordAt(C,b);if(!c)continue;const beat=Math.round(b)%4;
  if(!parts.tuba&&(beat===0||beat===2)){const r=tubaRoot(c);E.push({b,d:.55,i:'tuba',m:beat===2&&c.bass===c.root?(r+7>46?r-5:r+7):r,v:.85*dynAt(b),acc:beat===0})}
  if(!parts.bone&&(beat===1||beat===3))for(const m of voiceBones(c))E.push({b,d:.42,i:'bone',m,v:.62*dynAt(b)})}
 if(P.style==='hits')for(const c of C){const d=Math.min(c.d,L-c.b)*0.96;const vv=vel0*dynAt(c.b);
  if(!parts.tuba)E.push({b:c.b,d,i:'tuba',m:tubaRoot(c),v:.9*vv,acc:1});if(!parts.bone)for(const m of voiceBones(c))E.push({b:c.b,d,i:'bone',m,v:.78*vv,acc:1})}
 if(P.style==='stabs')for(let bar=0;bar<bars;bar++)for(const o of P.stabs){const b=bar*4+o;const c=chordAt(C,b);if(c)for(const m of voiceBones(c))E.push({b,d:.22,i:'bone',m,v:.85,acc:1})}
 if(P.dr)for(const tr in P.dr)drumTrack(E,tr,P.dr[tr],bars,dynAt);
 if(P.crowd){const B=P.crowd.split('|');B.forEach((pat,bar)=>{for(let s=0;s<pat.length;s++){const ch=pat[s];if(ch!=='.')E.push({b:bar*4+s,i:{R:'roar',y:'cheer',g:'groan'}[ch],v:1})}})}
 E.sort((a,b)=>a.b-b.b);const E2=E.filter(e=>e.b<L-1e-6);
 return{name,E:E2,L,spb:60/P.bpm,loop:!!P.loop,tail:P.tail||1.2,slot:P.slot||'music',dark:P.dark||1}}
const COMPILED={};const piece=n=>COMPILED[n]||(COMPILED[n]=compile(n));

/* ---------- JS-side DSP for prebuilt buffers (cheap one-off, keeps runtime node count low) ---------- */
function bqc(type,f,Q,sr){const w=2*Math.PI*Math.min(f,sr*0.45)/sr,cs=Math.cos(w),a=Math.sin(w)/(2*Q);let b0,b1,b2;
 if(type==='bp'){b0=a;b1=0;b2=-a}else if(type==='lp'){b0=(1-cs)/2;b1=1-cs;b2=b0}else{b0=(1+cs)/2;b1=-(1+cs);b2=b0}
 const a0=1+a;return[b0/a0,b1/a0,b2/a0,-2*cs/a0,(1-a)/a0]}
function filt(x,c,y){y=y||new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;const[b0,b1,b2,a1,a2]=c;
 for(let i=0;i<x.length;i++){const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
function filtVar(x,type,fA,fB,Q,sr){/* formant that glides from fA to fB */const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0,c;
 for(let i=0;i<x.length;i++){if((i&127)===0)c=bqc(type,fA+(fB-fA)*i/x.length,Q,sr);const v=c[0]*x[i]+c[1]*x1+c[2]*x2-c[3]*y1-c[4]*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
function norm(x,pk){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m>0){const k=pk/m;for(let i=0;i<x.length;i++)x[i]*=k}return x}
function swarm(sr,dur,o){/* crowd of voices: buzz pulse trains + breath through vowel formants */const n=Math.floor(sr*dur);const src=new Float32Array(n);
 for(let v=0;v<o.N;v++){const f0=o.lo*Math.pow(o.hi/o.lo,R());const on=Math.floor(R()*(o.spread||0.04)*sr),off=n-Math.floor(R()*(o.spread||0.04)*sr);
  const vr=4+R()*2.5,vd=0.012+R()*0.02,a=0.5+R()*0.5;let ph=R();
  for(let i=on;i<off;i++){const t=i/sr,g=1+(o.glide||0)*(i/n);const f=f0*g*(1+vd*Math.sin(2*Math.PI*vr*t));ph+=f/sr;ph-=Math.floor(ph);src[i]+=a*(1-2*ph)*Math.min(1,(i-on)/(sr*0.02),(off-i)/(sr*0.03))}}
 for(let i=0;i<n;i++)src[i]=src[i]/Math.sqrt(o.N)+(R()*2-1)*(o.noise||0.3);
 const out=new Float32Array(n);for(const F of o.F){const y=F[3]!=null?filtVar(src,'bp',F[0],F[3],F[1],sr):filt(src,bqc('bp',F[0],F[1],sr));for(let i=0;i<n;i++)out[i]+=y[i]*F[2]}
 const at=o.at||0.03,rl=o.rl||0.08;for(let i=0;i<n;i++){const t=i/sr;out[i]*=Math.min(1,t/at)*Math.min(1,(dur-t)/rl)}return out}
function hiss(sr,dur,f,at,rl){const n=Math.floor(sr*dur),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=R()*2-1;const y=filt(x,bqc('hp',f,0.7,sr));
 for(let i=0;i<n;i++){const t=i/sr;y[i]*=Math.min(1,t/at)*Math.min(1,(dur-t)/rl)}return y}
function cat(sr,parts){/* [buffer, startSec] */let n=0;for(const[b,s]of parts)n=Math.max(n,Math.floor(s*sr)+b.length);const o=new Float32Array(n);for(const[b,s]of parts){const k=Math.floor(s*sr);for(let i=0;i<b.length;i++)o[k+i]+=b[i]}return o}
const EH=[[520,5,1],[1800,8,.55],[2550,10,.3]];
function buildBuffers(A){const sr=A.sampleRate,mk=(ch)=>{const b=A.createBuffer(ch.length,ch[0].length,sr);ch.forEach((d,i)=>b.getChannelData(i).set(d));return b};
 const B={};
 /* white noise (2 s) */{const n=sr*2,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=R()*2-1;B.noise=mk([x])}
 /* crash cymbal: inharmonic square bank ring-modulated with noise, high-passed, two-stage decay */
 {const dur=2.6,n=Math.floor(sr*dur),x=new Float32Array(n);const F=[540,800,1143,1419,1680,2211,2789,3339].map(f=>f*(0.97+R()*0.06));const ph=F.map(()=>R());
  for(let i=0;i<n;i++){let s=0;for(let k=0;k<F.length;k++){ph[k]+=F[k]/sr;ph[k]-=Math.floor(ph[k]);s+=ph[k]<0.5?1:-1}x[i]=s/F.length*0.6*(R()*2-1)+0.55*(R()*2-1)}
  let y=filt(x,bqc('hp',3200,0.7,sr));y=filt(y,bqc('hp',2400,0.6,sr));const z=filt(y,bqc('bp',8000,0.8,sr));
  for(let i=0;i<n;i++){const t=i/sr;y[i]=(y[i]*0.7+z[i]*0.6)*(Math.min(1,t/0.0015))*(0.55*Math.exp(-t/0.12)+0.45*Math.exp(-t/0.75))}
  const l=norm(y,0.9),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=l[Math.min(n-1,i+Math.floor(sr*0.0007))];B.crash=mk([l,r])}
 /* crowd clap: ~36 clappers, jittered */{const dur=0.2,n=Math.floor(sr*dur),x=new Float32Array(n);
  for(let k=0;k<36;k++){const on=Math.floor(Math.abs((R()+R()+R()-1.5)/1.5)*0.035*sr),len=Math.floor(sr*0.03),c=bqc('bp',900+R()*1700,1.2+R(),sr),tau=0.003+R()*0.006,g=0.5+R()*0.5;
   const b=new Float32Array(len);for(let i=0;i<len;i++)b[i]=(R()*2-1)*Math.exp(-i/sr/tau)*g;const y=filt(b,c);for(let i=0;i<len&&on+i<n;i++)x[on+i]+=y[i]}
  B.clap=mk([norm(x,0.9)])}
 return B}
const CROWD_KEYS=['de','fense','cheer','groan','bed'];
function buildCrowdBuffers(A,B,k){/* each crowd buffer is built on first use (or warmed in idle time), one at a time */if(B[k])return B[k];
 const sr=A.sampleRate,mk=(ch)=>{const b=A.createBuffer(ch.length,ch[0].length,sr);ch.forEach((d,i)=>b.getChannelData(i).set(d));return b};
 switch(k){
 case 'de':{/* "DE" : plosive thump + bright "eh" swarm, higher pitch */
  const d0=hiss(sr,0.03,200,0.002,0.02),de=swarm(sr,0.32,{N:22,lo:150,hi:330,glide:-0.05,noise:0.35,F:EH,at:0.02,rl:0.1});B.de=mk([norm(cat(sr,[[d0,0],[de,0.01]]),0.9)]);break}
 case 'fense':{/* "FENSE" : f hiss, lower "eh", nasal n, long s */
  const f=hiss(sr,0.08,1600,0.05,0.02),e=swarm(sr,0.26,{N:22,lo:120,hi:280,glide:-0.1,noise:0.3,F:EH,at:0.03,rl:0.06});
  const nn=swarm(sr,0.09,{N:12,lo:120,hi:260,noise:0.1,F:[[260,3,1],[2200,8,.12]],at:0.02,rl:0.04});const s=hiss(sr,0.2,4800,0.02,0.15);for(let i=0;i<s.length;i++)s[i]*=0.45;
  B.fense=mk([norm(cat(sr,[[f,0],[e,0.06],[nn,0.3],[s,0.37]]),0.9)]);break}
 case 'groan':/* "awww" sliding down */B.groan=mk([norm(swarm(sr,1.9,{N:24,lo:120,hi:300,glide:-0.28,noise:0.4,spread:0.25,F:[[760,4,1,560],[1180,6,.6,860],[2600,8,.18]],at:0.18,rl:0.6}),0.9)]);break;
 case 'cheer':{/* "yeahhh/whoo" with rise, two channels for width */
  const ch=()=>norm(swarm(sr,2.6,{N:20,lo:180,hi:520,glide:0.12,noise:0.7,spread:0.35,F:[[800,2.5,1,650],[1500,3,.7,1100],[2800,4,.35]],at:0.25,rl:1.2}),0.9);B.cheer=mk([ch(),ch()]);break}
 case 'bed':{/* murmur: 3.5 s, loop-crossfaded babble */const dur=3.5,n=Math.floor(sr*dur);const L=[0,1].map(()=>{const v=swarm(sr,dur,{N:14,lo:95,hi:260,noise:1.1,spread:1,F:[[520,1.2,1],[1300,1.5,.6],[2500,2,.2]],at:0.01,rl:0.01});
   const xf=Math.floor(sr*0.5);for(let i=0;i<xf;i++){const a=i/xf;v[i]=v[i]*a+v[n-xf+i]*(1-a)}return norm(v.subarray(0,n-xf),0.8)});B.bed=mk(L);break}}
 return B[k]}
function makeIR(A){const sr=A.sampleRate,dur=2.4,n=Math.floor(sr*dur);const b=A.createBuffer(2,n,sr);
 for(let c=0;c<2;c++){const x=b.getChannelData(c);let lp=0;
  for(let i=0;i<n;i++){const t=i/sr;const fc=9000*Math.exp(-t/0.6)+900;const a=1-Math.exp(-2*Math.PI*fc/sr);lp+=a*((R()*2-1)-lp);x[i]=t<0.018?0:lp*Math.exp(-t/0.5)*(t<0.07?0.5:1)}
  [0.023,0.041,0.067,0.089,0.13].forEach((s,k)=>{const i=Math.floor((s+(c?0.004:0))*sr);x[i]+=0.5/(k+1)})}
 return b}

/* ---------- the engine: one per AudioContext (live or offline) ---------- */
function Engine(A,dest){
 const B=buildBuffers(A);const now=()=>A.currentTime;let alive=true;
 const cnt={voices:0,live:0,nodes:0};/* every voice disconnects all of its nodes when its last source ends */
 const gc=(src,nodes)=>{cnt.voices++;cnt.live++;cnt.nodes+=nodes.length;src.onended=()=>{cnt.live--;cnt.nodes-=nodes.length;for(const n of nodes){try{n.disconnect()}catch(e){}}}};
 /* master: music + crowd -> glue comp -> limiter -> volume */
 const vol=A.createGain();vol.connect(dest||A.destination);
 const lim=A.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.001;lim.release.value=0.12;lim.connect(vol);
 const comp=A.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=8;comp.ratio.value=3;comp.attack.value=0.006;comp.release.value=0.25;
 const pre=A.createGain();pre.gain.value=0.8;pre.connect(comp);comp.connect(lim);
 const music=A.createGain();music.connect(pre);const crowdBus=A.createGain();crowdBus.connect(pre);
 const conv=A.createConvolver();conv.buffer=makeIR(A);const rvRet=A.createGain();rvRet.gain.value=0.5;conv.connect(rvRet);rvRet.connect(pre);
 const rvSend=A.createGain();rvSend.gain.value=0.32;music.connect(rvSend);rvSend.connect(conv);const crSend=A.createGain();crSend.gain.value=0.25;crowdBus.connect(crSend);crSend.connect(conv);
 /* slapback off the far stands */const dl=A.createDelay(1);dl.delayTime.value=0.31;const dlf=A.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2200;const dlg=A.createGain();dlg.gain.value=0.11;
 const fb=A.createGain();fb.gain.value=0.22;music.connect(dl);dl.connect(dlf);dlf.connect(dlg);dlg.connect(pre);dlf.connect(fb);fb.connect(dl);
 const shaperCurve=(()=>{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(1.9*x)/Math.tanh(1.9)}return c})();
 const pan=(node,p)=>{if(!A.createStereoPanner)return node;const s=A.createStereoPanner();s.pan.value=p;node.connect(s);return s};
 function mkBuses(out){/* per-session section chain so a session can fade/duck as one unit */const b={};
  const sec=(k,p,shape,hp,pk)=>{const g=A.createGain();let n=g;if(shape){const w=A.createWaveShaper();w.curve=shaperCurve;w.oversample='2x';n.connect(w);n=w}
   if(pk){const q=A.createBiquadFilter();q.type='peaking';q.frequency.value=pk[0];q.gain.value=pk[1];q.Q.value=0.9;n.connect(q);n=q}
   if(hp){const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=hp;n.connect(f);n=f}pan(n,p).connect(out);b[k]=g};
  sec('tpt',0.2,1,300,[1350,5]);sec('bone',-0.25,1,0,[650,4]);sec('tuba',0,0,40);sec('glk',0.35,0,0);sec('sn',-0.05,0,0);sec('tn',0.15,0,0);sec('bd',0,0,0);sec('cy',0.1,0,0);return b}
 /* ---- instruments ---- */
 const BR={tpt:{w:[['sawtooth',-8],['sawtooth',7],['square',-2]],a:[.42,.42,.16],cm:14,cx:10000,cs:6.5,q:2.2,at:.016,bt:.035,sc:-55,vb:10,rl:.06,g:.18,br:1},
  tpt2:{w:[['sawtooth',-6],['sawtooth',9],['square',3]],a:[.42,.42,.16],cm:12,cx:9000,cs:5.8,q:2,at:.018,bt:.038,sc:-45,vb:9,rl:.06,g:.15,br:1},
  bone:{w:[['sawtooth',-7],['sawtooth',6],['sawtooth',0]],a:[.36,.36,.28],cm:10,cx:6000,cs:5,q:1.7,at:.024,bt:.05,sc:-35,vb:6,rl:.09,g:.11,br:.7},
  tuba:{w:[['sawtooth',-4],['triangle',3]],a:[.6,.5],cm:6,cx:1800,cs:3.6,mn:460,q:1.1,at:.03,bt:.06,sc:-25,vb:0,rl:.1,g:.27,br:0}};
 function brass(dst,t,m,dur,v,k,e,dark){const P=BR[k],f=hz(m);t+=R()*0.007;dur=Math.max(0.06,dur);const end=t+dur,rel=e.fall?0.28:P.rl,stop=end+rel*4+0.05;
  const fl=A.createBiquadFilter(),g=A.createGain();fl.type='lowpass';fl.Q.value=P.q;const vv=Math.min(1.1,v*(e.acc?1.12:1));
  const mn=(P.mn||0)*(0.6+0.4*vv),peak=Math.max(mn*1.7,Math.min(P.cx,f*P.cm*(0.45+0.55*vv)))*dark,sus=Math.max(f*1.6,mn,Math.min(P.cx*0.8,f*P.cs*(0.55+0.45*vv))*dark);
  fl.frequency.setValueAtTime(f*1.1,t);
  if(e.wah){fl.frequency.exponentialRampToValueAtTime(Math.max(f*6,peak),t+dur*0.4);fl.frequency.exponentialRampToValueAtTime(f*1.3,end)}
  else{fl.frequency.exponentialRampToValueAtTime(peak,t+P.bt);fl.frequency.setTargetAtTime(sus,t+P.bt,0.1);fl.frequency.setTargetAtTime(f*1.05,end,rel)}
  const G=vv*P.g;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(G,t+P.at);g.gain.setTargetAtTime(G*0.72,t+P.at,0.12);g.gain.setTargetAtTime(0.0001,end,rel/2.5);
  const nodes=[fl,g],os=[];
  const section=A.createOscillator(),level=A.createGain();
  section.type='triangle';section.detune.value=(R()<.5?-1:1)*(6+R()*6);
  section.frequency.setValueAtTime(f*.986,t);section.frequency.exponentialRampToValueAtTime(f,t+.09);
  if(e.fall){section.frequency.setValueAtTime(f,end-.04);section.frequency.exponentialRampToValueAtTime(f*.7,end+rel)}
  level.gain.value=.28;section.connect(level);level.connect(fl);section.start(t+.012+R()*.018);section.stop(stop);nodes.push(section,level);
  P.w.forEach(([w,dt],i)=>{const o=A.createOscillator(),og=A.createGain();o.type=w;og.gain.value=P.a[i];o.detune.value=dt+(R()*6-3);
   o.frequency.setValueAtTime(f*Math.pow(2,(P.sc*(e.acc?1.3:1)*(0.7+R()*0.6))/1200),t);o.frequency.exponentialRampToValueAtTime(f,t+0.045+R()*0.02);
   if(e.fall){o.frequency.setValueAtTime(f,end-0.04);o.frequency.exponentialRampToValueAtTime(f*0.7,end+rel)}
   o.connect(og);og.connect(fl);o.start(t);o.stop(stop);os.push(o);nodes.push(o,og)});
  if(P.vb&&dur>0.32){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=5+R()*0.9;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+0.16);lg.gain.linearRampToValueAtTime(P.vb,t+Math.min(dur,0.5));
   l.connect(lg);os.forEach(o=>lg.connect(o.detune));l.start(t);l.stop(stop);nodes.push(l,lg)}
  if(P.br){/* breath/tongue at the attack */const s=A.createBufferSource(),bf=A.createBiquadFilter(),bg=A.createGain();s.buffer=B.noise;bf.type='bandpass';bf.frequency.value=Math.min(5000,f*3);bf.Q.value=1.2;
   bg.gain.setValueAtTime(G*0.35*P.br,t);bg.gain.exponentialRampToValueAtTime(0.0001,t+0.05);s.connect(bf);bf.connect(bg);bg.connect(dst);s.start(t,R()*1.5,0.06);nodes.push(s,bf,bg)}
  fl.connect(g);g.connect(dst);gc(os[0],nodes)}
 function glk(dst,t,m,v){const f=hz(m),g=A.createGain();g.gain.value=v*0.05;const nodes=[g];let first;
  [[1,1,0.9],[2.76,0.4,0.35],[5.4,0.2,0.15]].forEach(([k,a,d])=>{const o=A.createOscillator(),og=A.createGain();o.frequency.value=f*k;og.gain.setValueAtTime(0.0001,t);og.gain.linearRampToValueAtTime(a,t+0.002);og.gain.exponentialRampToValueAtTime(0.0001,t+d);
   o.connect(og);og.connect(g);o.start(t);o.stop(t+d+0.02);nodes.push(o,og);if(!first)first=o});g.connect(dst);gc(first,nodes)}
 function nz(dst,t,dur,type,fq,q,v,at,curve){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=B.noise;f.type=type;f.frequency.value=fq;f.Q.value=q;
  if(curve){g.gain.setValueAtTime(0,t);g.gain.setValueCurveAtTime(curve,t,dur)}else{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+(at||0.001));g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
  s.connect(f);f.connect(g);g.connect(dst);s.start(t,R()*1.4,dur+0.05);gc(s,[s,f,g])}
 function memb(dst,t,f0,f1,dec,v,type,pd){const o=A.createOscillator(),g=A.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+(pd||dec*0.4));
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.002);g.gain.exponentialRampToValueAtTime(0.0001,t+dec);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dec+0.02);gc(o,[o,g])}
 function snare(dst,t,v){v*=1.6;nz(dst,t,0.1+v*0.07,'bandpass',2800,0.45,v*0.55);nz(dst,t,0.05,'bandpass',5200,1,v*0.25);memb(dst,t,280,190,0.09,v*0.7,'triangle',0.025);memb(dst,t,480,350,0.035,v*0.25,'sine')}
 function roll(dst,t,len,v){/* one noise voice, stroke-rate amplitude curve with crescendo */const n=Math.max(16,Math.floor(len*300)),c=new Float32Array(n);
  for(let i=0;i<n;i++){const tt=i/n*len;c[i]=v*0.42*(0.4+0.6*i/n)*(0.35+0.65*Math.pow(Math.abs(Math.sin(Math.PI*15*tt)),3))}c[n-1]=0;
  nz(dst,t,len,'bandpass',2600,0.5,0,0,c);const c2=c.map(x=>x*0.5);nz(dst,t,len,'bandpass',5200,0.9,0,0,c2)}
 function clap(t,v,dst){const s=A.createBufferSource(),g=A.createGain();s.buffer=B.clap;s.playbackRate.value=0.92+R()*0.16;g.gain.value=v*0.55;s.connect(g);g.connect(dst||crowdBus);s.start(t);gc(s,[s,g])}
 function buf(b,t,v,dst,rate,dur){const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.setValueAtTime(v,t);if(dur){g.gain.setTargetAtTime(0,t+dur,dur*0.3)}s.connect(g);g.connect(dst);s.start(t);gc(s,[s,g]);return g}
 function roar(t,v,big){buildCrowdBuffers(A,B,'cheer');const g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.Q.value=0.5;const hold=big?1.6:0.5,len=big?4.5:1.8;
  f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(5200,t+0.6);f.frequency.setTargetAtTime(1600,t+hold,0.9);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v*(big?1.2:0.85),t+(big?0.5:0.25));g.gain.setTargetAtTime(0.0001,t+hold,big?0.9:0.4);g.connect(crowdBus);f.connect(g);
  const s=A.createBufferSource();s.buffer=B.cheer;s.playbackRate.value=0.9+R()*0.2;s.connect(f);s.start(t);s.stop(t+len);
  const s2=A.createBufferSource(),f2=A.createBiquadFilter(),g2=A.createGain();s2.buffer=B.noise;s2.loop=true;f2.type='bandpass';f2.frequency.value=1100;f2.Q.value=0.4;g2.gain.value=0.35;s2.connect(f2);f2.connect(g2);g2.connect(f);s2.start(t);s2.stop(t+len);
  gc(s,[s,f,g,s2,f2,g2])}
 function play1(e,t,S){const v=e.v,b=S.b,spb=S.p.spb;switch(e.i){
  case 'tpt':case 'tpt2':case 'bone':case 'tuba':brass(b[e.i==='tpt2'?'tpt':e.i],t,e.m,e.d*spb*0.94,v,e.i,e,S.p.dark);break;
  case 'glk':glk(b.glk,t,e.m,v);break;
  case 'sn':if(e.fl)snare(b.sn,Math.max(now(),t-0.03),v*0.4);snare(b.sn,t,v);if(e.dd)snare(b.sn,t+spb/8,v*0.8);break;
  case 'roll':roll(b.sn,t,e.d*spb,v);break;
  case 'bd':{if(e.p===0){memb(b.bd,t,120,48,0.55,v*0.55,'sine',0.06);memb(b.bd,t,160,70,0.3,v*0.3,'sine',0.04)}else{const f=[0,104,88,74,62,52][e.p]||70;memb(b.bd,t,f*1.9,f,0.34+e.p*0.04,v*0.5,'sine',0.045);memb(b.bd,t,f*3,f*1.5,0.08,v*0.22,'triangle')}
   nz(b.bd,t,0.025,'lowpass',1400,0.7,v*0.25);break}
  case 'tn':{const f=[0,392,330,262,208][e.p]||300;memb(b.tn,t,f*1.12,f,0.2,v*0.32,'triangle',0.03);memb(b.tn,t,f*1.5,f*1.4,0.08,v*0.1,'sine');nz(b.tn,t,0.02,'highpass',3500,0.7,v*0.18);break}
  case 'crash':buf(B.crash,t,v*0.5,b.cy,0.94+R()*0.12);break;
  case 'choke':buf(B.crash,t,v*0.4,b.cy,1.1+R()*0.1,0.05);break;
  case 'sizzle':{const g=buf(B.crash,t,0.0001,b.cy,0.8);g.gain.linearRampToValueAtTime(v*0.35,t+0.6);g.gain.setTargetAtTime(0,t+0.7,0.4);break}
  case 'clap':clap(t,v,S.slot==='crowd'?S.out:crowdBus);break;
  case 'stomp':{const d=S.slot==='crowd'?S.out:crowdBus;memb(d,t,70,38,0.32,v*0.7);nz(d,t,0.18,'lowpass',260,0.7,v*0.45);break}
  case 'de':case 'fense':buildCrowdBuffers(A,B,e.i);buf(B[e.i],t,v*(e.i==='de'?0.85:0.75),S.slot==='crowd'?S.out:crowdBus,0.97+R()*0.06);break;
  case 'roar':roar(t,v*(S.slot==='crowd'?1:0.26),1);break;case 'cheer':roar(t,v*(S.slot==='crowd'?0.8:0.25),0);break;
  case 'groan':buildCrowdBuffers(A,B,'groan');buf(B.groan,t,v*(S.slot==='crowd'?0.7:0.2),crowdBus);break}}
 /* ---- sessions & scheduler ---- */
 const S={music:null,crowd:null,stings:[]};const dying=[];let musicLv=1;
 function newSess(name,t0){const p=piece(name);const out=A.createGain();out.connect(p.slot==='crowd'?crowdBus:music);
  return{p,out,b:p.slot==='crowd'?null:mkBuses(out),t0,i:0,k:0,slot:p.slot,end:p.loop?Infinity:t0+p.L*p.spb}}
 function kill(s,tau){if(!s)return;const t=now();try{s.out.gain.cancelScheduledValues(t);s.out.gain.setValueAtTime(s.out.gain.value,t);s.out.gain.setTargetAtTime(0,t,tau||0.15)}catch(e){}s.dieAt=t+(tau||0.15)*8+2.6;s.end=Math.min(s.end,t);s.dead=1;dying.push(s)}
 function pumpSess(s,until){const p=s.p,n=now();while(!s.dead){if(s.i>=p.E.length){if(!p.loop)break;s.i=0;s.k++}const e=p.E[s.i];const t=s.t0+(s.k*p.L+e.b)*p.spb;if(t>until)break;s.i++;if(t<n-0.03)continue;play1(e,Math.max(t,n),s)}}
 function pump(h){if(!alive)return;const n=now(),until=n+(h||0.3);
  for(let i=dying.length-1;i>=0;i--)if(n>dying[i].dieAt){try{dying[i].out.disconnect()}catch(e){}dying.splice(i,1)}
  for(let i=S.stings.length-1;i>=0;i--){const s=S.stings[i];if(n>s.end+s.p.tail){S.stings.splice(i,1);s.dieAt=n;dying.push(s)}}
  if(S.crowd&&!S.crowd.p.loop&&n>S.crowd.end+S.crowd.p.tail){S.crowd.dieAt=n;dying.push(S.crowd);S.crowd=null}
  if(S.music&&!S.music.p.loop&&n>S.music.end+S.music.p.tail){S.music.dieAt=n;dying.push(S.music);S.music=null}
  for(const s of [S.music,S.crowd,...S.stings])if(s)pumpSess(s,until)}
 const duck=(lv,t,tau)=>{if(!S.music)return;try{const g=S.music.out.gain;g.cancelScheduledValues(t);g.setTargetAtTime(lv,t,tau)}catch(e){}};
 /* ---- crowd bed ---- */let bed=null;let crowdLv=0;
 function crowd(lv){crowdLv=Math.max(0,Math.min(1,+lv||0));const t=now();
  if(!bed&&crowdLv>0){buildCrowdBuffers(A,B,'bed');const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=B.bed;s.loop=true;f.type='lowpass';f.frequency.value=1500;g.gain.value=0.0001;
   s.connect(f);f.connect(g);g.connect(crowdBus);s.start(t,R()*3);bed={s,f,g}}
  if(bed){bed.g.gain.setTargetAtTime(Math.max(0.0001,crowdLv*crowdLv*0.55+crowdLv*0.1),t,0.5);bed.f.frequency.setTargetAtTime(1300+crowdLv*3800,t,0.5);
   if(crowdLv===0){const b=bed;bed=null;b.s.stop(t+3);gc(b.s,[b.s,b.f,b.g])}}}
 return{A,vol,cnt,warm(k){buildCrowdBuffers(A,B,k)},get sessions(){return dying.length+S.stings.length+(S.music?1:0)+(S.crowd?1:0)},
  play(name,t){const p=piece(name);t=t!=null?t:now()+0.03;
   if(p.slot==='crowd'){if(S.crowd)kill(S.crowd,0.1);S.crowd=newSess(name,t);pump();return}
   if(p.loop){this.loop(name,t);return}
   S.stings.forEach(s=>kill(s,0.06));S.stings=S.stings.filter(s=>!s.dead);const s=newSess(name,t);S.stings.push(s);
   duck(0.18*musicLv,t,0.05);duck2(s);pump()},
  loop(name,t){const p=piece(name);t=t!=null?t:now()+0.05;if(p.slot==='crowd'){if(S.crowd&&S.crowd.p.name===name)return;kill(S.crowd,0.2);S.crowd=newSess(name,t);pump();return}
   if(S.music&&S.music.p.name===name&&!S.music.dead)return;kill(S.music,0.25);S.music=newSess(name,t+0.08);S.music.out.gain.value=musicLv;
   const live=S.stings.find(s=>!s.dead&&s.end>t);if(live){S.music.out.gain.value=0.18*musicLv;duck2(live)}pump()},
  musicLevel(lv){musicLv=lv;if(S.music&&!S.stings.some(s=>!s.dead&&s.end>now()))try{S.music.out.gain.setTargetAtTime(lv,now(),0.25)}catch(e){}},
  stop(slot){if(!slot||slot==='music'){kill(S.music,0.35);S.music=null;S.stings.forEach(s=>kill(s,0.2));S.stings=[]}if(!slot||slot==='crowd'){kill(S.crowd,0.3);S.crowd=null}},
  crowd,pump,get busy(){return !!(S.music||S.crowd||S.stings.length||dying.length)},get playing(){return{music:S.music&&S.music.p.name,crowd:S.crowd&&S.crowd.p.name,stings:S.stings.map(s=>s.p.name)}},
  dispose(){alive=false;this.stop();try{bed&&bed.s.stop()}catch(e){}[vol,lim,comp,pre,music,crowdBus,conv,rvRet,rvSend,crSend,dl,dlf,dlg,fb].forEach(n=>{try{n.disconnect()}catch(e){}})}};
 function duck2(s){/* restore loop level when the sting ends */const t=s.end+0.1;if(S.music)try{S.music.out.gain.setTargetAtTime(musicLv,t,0.35)}catch(e){}}
}

/* ---------- public singleton ---------- */
let A=null,E=null,timer=0,unlocked=false,ownCtx=false,pend={music:'',crowd:'',crowdLv:0};
const pref=(()=>{try{const j=JSON.parse(localStorage.getItem(LSK)||'{}');return{v:j.v!=null?+j.v:0.8,m:!!j.m}}catch(e){return{v:0.8,m:false}}})();
const save=()=>{try{localStorage.setItem(LSK,JSON.stringify(pref))}catch(e){}};
const applyVol=()=>{if(E)try{E.vol.gain.setTargetAtTime(pref.m?0:pref.v,A.currentTime,0.04)}catch(e){}};
function ensure(){if(E)return true;try{if(!A){A=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});ownCtx=true}}catch(e){return false}
 E=Engine(A);E.vol.gain.value=pref.m?0:pref.v;
 /* warm crowd buffers one per idle slot so the first roar never janks */let wi=0;const idle=window.requestIdleCallback||(f=>setTimeout(f,120));const warm=()=>{if(wi<CROWD_KEYS.length){E.warm(CROWD_KEYS[wi++]);idle(warm)}};idle(warm);return true}
function tick(){if(!E)return;if(A.state!=='running')return;E.pump(0.35);if(!E.busy&&!pend.crowdLv){clearInterval(timer);timer=0}}
const run=()=>{if(!timer)timer=setInterval(tick,60)};
function unlock(){if(!ensure())return;try{if(A.state!=='running')A.resume()}catch(e){}
 if(!unlocked){try{const b=A.createBuffer(1,1,22050),s=A.createBufferSource();s.buffer=b;s.connect(A.destination);s.start(0)}catch(e){}}
 const go=()=>{if(A.state!=='running'||unlocked)return;unlocked=true;if(pend.music)E.loop(pend.music);if(pend.crowd)E.loop(pend.crowd);if(pend.crowdLv)E.crowd(pend.crowdLv);run()};
 go();if(!unlocked&&A.resume)A.resume().then(go,()=>{})}
const ready=()=>E&&A.state==='running';
const api={
 cues:Object.keys(CUES).map(k=>({name:k,title:CUES[k].title,loop:!!CUES[k].loop,slot:CUES[k].slot||'music'})),
 /* opts.ctx: share an existing AudioContext (recommended: the game's AU.ctx()) */
 init(opts){opts=opts||{};if(opts.ctx&&!A){A=opts.ctx}ensure();if(typeof window!=='undefined'&&!api._ls){api._ls=1;['pointerdown','touchend','keydown','mousedown'].forEach(ev=>window.addEventListener(ev,unlock,{capture:true,passive:true}));
   if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(!A||!ownCtx)return;try{document.hidden?A.suspend():(unlocked&&A.resume())}catch(e){}})}
  if(A&&A.state==='running'){unlocked=true;run()}return api},
 play(name){if(!CUES[name])return false;if(!ensure())return false;if(CUES[name].loop)return api.loop(name);if(!ready())return false;E.play(name);run();return true},
 loop(name){if(!CUES[name])return false;const sl=CUES[name].slot==='crowd'?'crowd':'music';pend[sl]=name;if(!ready())return false;E.loop(name);run();return true},
 stop(slot){if(!slot||slot==='music')pend.music='';if(!slot||slot==='crowd')pend.crowd='';if(E)E.stop(slot);return api},
 crowd(lv){pend.crowdLv=Math.max(0,Math.min(1,+lv||0));if(ready()){E.crowd(pend.crowdLv);run()}return api},
 setVolume(v){pref.v=Math.max(0,Math.min(1,+v||0));save();applyVol();return api},
 mute(m){pref.m=m===undefined?true:!!m;save();applyVol();return api},
 get volume(){return pref.v},get muted(){return pref.m},get state(){return{ctx:A&&A.state,unlocked,playing:E?E.playing:null,crowd:pend.crowdLv,voices:E?{...E.cnt}:null,sessions:E?E.sessions:0,timer:!!timer}},
 ctx:()=>A,
 analyser(){if(!E)return null;if(!E.an){E.an=A.createAnalyser();E.an.fftSize=2048;E.vol.connect(E.an)}return E.an},
 /* Offline render of one cue -> Promise<AudioBuffer>. opts: {seconds, sampleRate, crowd} */
 render(name,opts){opts=opts||{};const p=piece(name);const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const sr=opts.sampleRate||44100;
  const secs=opts.seconds||(p.loop?p.L*p.spb*(opts.loops||1)+1.5:p.L*p.spb+p.tail+0.3);const oc=new OAC(2,Math.ceil(sr*secs),sr);const e=Engine(oc);e.vol.gain.value=opts.volume!=null?opts.volume:1;
  if(opts.crowd)e.crowd(opts.crowd);if(p.slot==='crowd'||!p.loop)e.play(name,0.02);else e.loop(name,0);
  /* same lookahead path as live play: suspend every 0.25 s, schedule 0.4 s ahead */
  const step=0.25;for(let t=step;t<secs-0.01;t+=step)oc.suspend(t).then(()=>{e.pump(0.4);oc.resume()});e.pump(0.4);return oc.startRendering()},
 /* Drop-in for the game's mkBand({ctx,music}) object: same methods (ready/update/sting/crowd/setBase/setCrowdVol/setMusic/dispose/st) */
 mkBandCompat(o){o=o||{};const MAP={anthem:'fight',loop1:'fight',loop2:'fight',loop3:'halftime',loop4:'fight',def:'defense',half:'halftime',win:'victory',td:'touchdown',fg:'fieldgoal',fd:'firstdown'};
  const st={music:o.music!==false,piece:'',mode:'',duck:1,stings:0,lastSting:'',running:false,crowdVol:1};let base=0,cur='',swT=0,inited=false;
  const go=()=>{if(!inited){inited=true;api.init({ctx:o.ctx&&o.ctx()})}return ready()};
  const C={st,
   ready(){go();st.running=!!ready();return st.running},
   update(name,duck){if(!go())return;const n=duck<0.02||!st.music?'':(MAP[name]||name);st.duck=duck;
    if(n!==cur){cur=n;st.mode=name;st.piece=n;if(n)api.loop(n);else api.stop('music')}
    if(E)E.musicLevel(n?Math.max(0.12,Math.min(1,duck)):1)},
   sting(name){if(!st.music||!go())return;const n=MAP[name]||name;st.stings++;st.lastSting=name;api.play(n)},
   crowd(level,hold){if(!go())return;/* old scale: ~0.05..0.12 */const lv=Math.min(1,0.25+level*6);api.crowd(lv);if(level>=0.1)E.play('cheer');clearTimeout(swT);swT=setTimeout(()=>api.crowd(base),((hold||1.2)+0.5)*1000)},
   setBase(b){const lv=Math.min(1,b*6);if(Math.abs(lv-base)>0.02){base=lv;api.crowd(lv)}},
   setCrowdVol(v){st.crowdVol=v},setMusic(on){st.music=!!on;if(!on){cur='';api.stop('music')}},
   ctx:()=>A,dispose(){api.stop();api.crowd(0)}};return C},
 _compile:compile,_CUES:CUES
};
if(typeof window!=='undefined')window.fbBand=api;
return api})();
/* ================= UI / GAME SHELL ================= */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`#srv{position:absolute;inset:0;font-family:Nunito,system-ui,sans-serif;color:#fff;pointer-events:none;user-select:none;-webkit-user-select:none}
#srv *{box-sizing:border-box}
#srv button{pointer-events:auto;font-family:Nunito,system-ui,sans-serif;cursor:pointer}
.srBug{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border-radius:12px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.45);font-weight:900;white-space:nowrap;max-width:calc(100vw - 230px)}
.srBug .tm{display:flex;align-items:center;gap:6px;padding:4px 10px 4px 6px;font-size:15px;min-width:92px}
.srBug .tm img{background:white;border-radius:5px;width:26px;height:26px}.srBug .tm .srSc{font-size:22px;margin-left:auto;padding-left:8px;font-variant-numeric:tabular-nums}
.srBug .tm.pos .srAb:after{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#ffe14d;margin-left:5px;vertical-align:middle}
.srBug .mid{background:#10141e;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:2px 10px;font-size:13px;min-width:84px}
.srBug .mid b{font-size:17px;font-variant-numeric:tabular-nums}
.srBug .dd{background:#ffe14d;color:#1b1b1b;display:flex;flex-direction:column;justify-content:center;padding:2px 10px;font-size:14px;min-width:96px}
.srBug .dd small{font-size:11px;font-weight:800;opacity:.75}
.srPc{position:absolute;top:62px;left:50%;transform:translateX(-50%);background:rgba(16,20,30,.82);border-radius:8px;padding:2px 9px;font:900 13px Nunito;display:none}
.srTick{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);max-width:min(720px,calc(100vw - 420px));background:linear-gradient(90deg,#0d1b3d,#16295a);border-left:5px solid #ffe14d;border-radius:8px;padding:6px 14px;font:800 15px Nunito;opacity:0;transition:opacity .3s;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.srTick.on{opacity:.96}.srTHint{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);max-width:calc(100vw - 340px);font:800 11.5px/1.35 Nunito;color:#fff;background:rgba(10,14,24,.72);border-radius:8px;padding:4px 10px;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s}.srTHint.on{opacity:1}
@media (pointer:coarse),(max-height:500px){.srTick{max-width:calc(100vw - 336px);font-size:12.5px;padding:4px 10px;bottom:10px}}.srTick i{font-style:normal;color:#ffe14d;font-weight:900;margin-right:8px;font-size:12px;letter-spacing:1px}
.srLbx{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s}.srLbx.on{opacity:1}
.srLbx i{position:absolute;left:0;right:0;height:8%;background:#05070c;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.srLbx i.t{top:0;transform:translateY(-100%)}.srLbx i.b{bottom:0;transform:translateY(100%)}.srLbx.on i{transform:none}
.srLbx .lb{position:absolute;left:50%;bottom:calc(8% + 8px);transform:translateX(-50%);font:900 13px Nunito;letter-spacing:3px;color:#fff;background:rgba(5,7,12,.72);padding:5px 14px;border-radius:8px;white-space:nowrap;text-shadow:0 1px 2px #000}
.srLbx .lb em{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff3b30;margin-right:8px;vertical-align:1px;animation:srRec 1s steps(2) infinite}.srLbx .lb small{font:800 10.5px Nunito;letter-spacing:1.5px;color:#ffd54f;margin-left:0}
.srLbx.slo .lb small::after{content:' ·  SLOW MO';color:#9ad0ff}@keyframes srRec{50%{opacity:.15}}
.srLbx button{position:absolute;right:14px;bottom:calc(8% + 6px);pointer-events:auto;min-height:44px;min-width:92px;border:0;border-radius:12px;background:#ffe14d;color:#14213d;font:900 14px Nunito;letter-spacing:1px;box-shadow:0 3px 0 rgba(0,0,0,.35)}
.srLbx:not(.on) button{pointer-events:none}
/* stadium backdrop for the Season / Dynasty / Career screens: opaque, so the frozen 3D scene never shows through */
#seaHub,#seaEnd,#seaPan,#dyNew,#dyHub,#dyEnd,#crNewP,#crHubP,#crRes,#crVisP,#crSignP,.srPan.bd{background:radial-gradient(ellipse 22% 16% at 9% 3%,rgba(255,248,214,.62),rgba(255,248,214,.12) 55%,transparent 75%),radial-gradient(ellipse 22% 16% at 91% 3%,rgba(255,248,214,.62),rgba(255,248,214,.12) 55%,transparent 75%),radial-gradient(ellipse 60% 40% at 50% 66%,rgba(255,255,255,.10),transparent 70%),linear-gradient(180deg,rgba(3,6,14,.30),rgba(3,6,14,.62) 58%,rgba(3,6,14,.15) 64%,rgba(3,6,14,.55)),repeating-linear-gradient(90deg,rgba(255,255,255,.30) 0 2px,transparent 2px 10%) 0 100%/100% 36% no-repeat,repeating-linear-gradient(90deg,rgba(255,255,255,.045) 0 5%,transparent 5% 10%) 0 100%/100% 36% no-repeat,linear-gradient(180deg,#2c7a43,#174526) 0 100%/100% 36% no-repeat,linear-gradient(180deg,transparent 52%,rgba(0,0,0,.35) 64%) ,radial-gradient(circle,rgba(255,255,255,.10) 1px,transparent 1.6px) 0 0/8px 7px,radial-gradient(circle,var(--bs,#c9a227) 1px,transparent 1.7px) 4px 3px/13px 11px,linear-gradient(160deg,var(--bp,#1b2c5e) 0%,#0a1124 48%,var(--bp,#1b2c5e) 100%);background-color:#0a1124}
#seaHub{background-blend-mode:normal}
.srBan{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.6);font:900 clamp(34px,7vw,74px) "Baloo 2",Nunito,sans-serif;letter-spacing:1px;text-shadow:0 5px 0 rgba(0,0,0,.35),0 0 30px rgba(0,0,0,.4);opacity:0;transition:all .25s;white-space:nowrap;text-align:center}
.srBan.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.srBan small{display:block;font:900 clamp(14px,2.4vw,22px) Nunito;letter-spacing:0;margin-top:2px}
.srRcv{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid #fff;font:900 19px Nunito;color:#fff;display:none;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.5);touch-action:none;padding:0}
.srRcv.open{background:#2e9d4f}.srRcv.cov{background:#e0a10a}.srRcv.tight{background:#d32f2f}
.srKm{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);width:min(360px,60vw);display:none}
.srKm .bar{height:20px;border-radius:10px;background:rgba(10,14,24,.8);border:2px solid #fff;position:relative;overflow:hidden}
.srKm .pw{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#4caf50,#ffeb3b 70%,#f44336)}
.srKm .acc{height:14px;margin-top:6px;border-radius:7px;background:linear-gradient(90deg,#f44336,#ffeb3b 35%,#4caf50 45%,#4caf50 55%,#ffeb3b 65%,#f44336);position:relative;border:2px solid #fff}
.srKm .nd{position:absolute;top:-5px;width:4px;height:20px;background:#fff;margin-left:-2px;border-radius:2px;box-shadow:0 0 4px #000}
.srKm .lb{font:900 13px Nunito;text-align:center;margin-bottom:4px;text-shadow:0 2px 3px #000}
.srHint{position:absolute;left:12px;bottom:12px;font:800 12.5px Nunito;background:rgba(10,14,24,.6);border-radius:8px;padding:5px 9px;max-width:300px;line-height:1.45}
.srHint b{color:#ffe14d}
.srSta{position:absolute;width:44px;height:6px;margin-left:-22px;border-radius:3px;background:rgba(0,0,0,.5);overflow:hidden;display:none}.srSta i{display:block;height:100%;background:#4fc3f7}
.srTop{position:absolute;right:10px;top:10px;display:flex;gap:6px;z-index:4;pointer-events:auto}
.srTop button{min-height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.92);color:#1d2433;font:900 13px Nunito;padding:0 11px}
.srTop button.off{background:rgba(255,255,255,.55);color:#5a6274}#srGear{display:none}.srSndM{display:contents}@media (max-width:940px),(pointer:coarse),(max-height:500px){#srGear{display:block;font-size:17px!important;width:40px;padding:0!important}.srSndM{max-height:calc(100dvh - 76px);overflow:auto;display:none;position:absolute;top:calc(100% + 6px);right:0;flex-direction:column;gap:6px;padding:8px;border-radius:12px;background:rgba(10,14,26,.94);box-shadow:0 8px 24px rgba(0,0,0,.5);min-width:150px}.srTop.open .srSndM{display:flex}.srSndM button{min-height:42px!important;font-size:13px!important;padding:0 12px!important;text-align:left}.srTop.open::before{content:'';position:fixed;inset:-100vh -100vw;background:rgba(4,7,14,.35);z-index:-1}.srTop.open #srGear{box-shadow:0 0 0 3px #ffd54f}.srTop.mute #srGear{background:rgba(255,255,255,.6)}.srTop.mute #srGear path+path{display:none}.srTop.mute #srGear::after{content:'';position:absolute;left:8px;right:8px;top:50%;height:2.5px;background:#c62828;transform:rotate(-40deg);border-radius:2px}#srGear{position:relative}#srGear,.srTop #srHelp{min-height:40px!important}.srTop #srHelp{width:40px}}.srTick.cc{border-left-color:#7fd3ff}.srTick.cc i{color:#7fd3ff}
@media (max-width:1100px){.srTop{gap:4px}.srTop button{min-height:30px;font-size:11px;padding:0 6px}.srTop #srHelp{font-size:0;width:30px;padding:0}.srTop #srHelp::after{content:'?';font-size:15px}}
.srPan{position:absolute;inset:0;background:rgba(6,10,22,.72);display:flex;align-items:center;justify-content:center;padding:60px 10px 10px;pointer-events:auto}
.srBox{background:#fff;color:#1d2433;border-radius:18px;max-width:980px;width:100%;max-height:calc(100% - 8px);display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.5);overflow:hidden}
.srBox h2{margin:0;font:900 22px "Baloo 2",Nunito}.srHd{padding:10px 14px;display:flex;align-items:center;gap:10px;color:#fff}
.srScroll{overflow:auto;padding:10px 12px;-webkit-overflow-scrolling:touch}
.srGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px}
.srCard{border:3px solid #e3e7ef;border-radius:14px;background:#f6f8fb;padding:6px 6px 7px;text-align:left;color:#1d2433;display:flex;flex-direction:column;gap:3px;min-height:0}
.srCard:hover{border-color:#90a4c8}.srCard.sel{border-color:#1d2433;background:#fffbe6}
.srCard b{font:900 14px Nunito}.srCard span{font:700 11px/1.25 Nunito;color:#5a6274}.srCard svg{width:100%;height:auto;display:block;border-radius:8px}
.srCard em{font-style:normal;font:900 10px Nunito;letter-spacing:.6px;color:#fff;border-radius:6px;padding:1px 6px;align-self:flex-start}
.srTabs{display:flex;gap:6px;flex-wrap:wrap}.srTabs button{min-height:34px;border:0;border-radius:9px;padding:0 12px;font:900 13px Nunito;background:#e8ecf3;color:#1d2433}.srTabs button.on{background:#1d2433;color:#fff}
.srBtn{min-height:46px;border:0;border-radius:13px;padding:0 18px;font:900 16px Nunito;color:#fff;background:#1d2b4a;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.srTeams{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}@media (max-width:700px){.srTeams{grid-template-columns:repeat(4,1fr)}}
.srTeam{min-width:0;overflow-wrap:anywhere;border:3px solid transparent;border-radius:12px;padding:5px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:900 11px/1.1 Nunito;text-align:center;min-height:64px}.srTeam img{width:40px;height:40px;box-sizing:border-box;padding:3px;background:#fff;border-radius:10px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.srTeam.sel{border-color:#1d2433;box-shadow:0 0 0 3px #ffe14d}.srTeam small{font:800 10px Nunito;opacity:.85}
.srNetRow{margin-top:10px;padding-top:10px;border-top:2px solid #e8ecf3}.srNetRow input{width:92px;min-height:36px;border:2px solid #cfd6e3;border-radius:9px;padding:0 10px;font:900 16px Nunito;letter-spacing:3px;text-transform:uppercase;color:#1d2433}
.srOpt{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font:900 13px Nunito;margin:6px 0}.srOpt button{min-height:36px;border:0;border-radius:9px;padding:0 12px;font:900 13px Nunito;background:#e8ecf3;color:#1d2433}.srOpt button.on{background:#1d2433;color:#fff}
.srPad{position:absolute;left:18px;bottom:18px;width:136px;height:136px;border-radius:50%;background:rgba(255,255,255,.14);border:3px solid rgba(255,255,255,.35);pointer-events:auto;touch-action:none;display:none}
.srPad i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(255,255,255,.75)}
.srBtns{position:absolute;right:12px;bottom:12px;display:none;grid-template-columns:repeat(3,64px);grid-auto-rows:64px;gap:8px;pointer-events:none}
.srBtns button{width:64px;height:64px;border-radius:50%;border:3px solid rgba(255,255,255,.8);background:rgba(20,26,44,.72);color:#fff;font:900 11.5px Nunito;padding:0;touch-action:none;pointer-events:auto}
.srBtns button.hot{background:rgba(46,157,79,.9)}.srBtns button.hid{visibility:hidden;pointer-events:none}
@media (max-height:460px){.srBug .tm{min-width:74px;font-size:13px;padding:3px 7px 3px 4px}.srBug .tm img{width:20px;height:20px}.srBug .tm .srSc{font-size:18px}.srBug .mid{min-width:64px;font-size:11px}.srBug .mid b{font-size:14px}.srBug .dd{min-width:76px;font-size:12px}.srTick{bottom:8px;font-size:13px;max-width:calc(100vw - 420px)}.srBox h2{font-size:18px}.srHd{padding:7px 12px}.srPan{padding:54px 8px 6px}}
`;
function rteSVG(pp,isD){/* draw a play diagram: offense O's, routes; defense X's and zones */const W=150,H=86,sx=W/50,cx=W/2,ly=H*0.62;const px=L=>cx+L*sx*1.15,py=D=>ly-D*2.4;let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#2f7d32"/>`;for(let i=-2;i<=4;i++){s+=`<line x1="0" x2="${W}" y1="${py(i*5)}" y2="${py(i*5)}" stroke="#ffffff" stroke-opacity=".18"/>`}s+=`<line x1="0" x2="${W}" y1="${ly}" y2="${ly}" stroke="#7fb2ff" stroke-width="1.5"/>`;
 if(!isD){const F=FORMS[pp.f]||FORMS.SG;const P={};OKEYS.forEach(k=>P[k]=OL_POS[k]||F[k]);
  if(pp.k==='fg'){s+=`<circle cx="${px(0)}" cy="${py(-7)}" r="3" fill="#fff"/><path d="M${px(-1.6)} ${py(-9.6)} L${px(0)} ${py(-7)} L${px(0)} ${py(16)}" stroke="#ffe14d" stroke-width="2" fill="none" stroke-dasharray="3 2"/>`;Object.keys(OL_POS).forEach(k=>s+=`<circle cx="${px(OL_POS[k][0])}" cy="${py(-0.7)}" r="2.6" fill="#fff"/>`);return s+'</svg>'}
  if(pp.k==='punt'){s+=`<circle cx="${px(0)}" cy="${py(-14)}" r="3" fill="#fff"/><path d="M${px(0)} ${py(-14)} Q${px(0)} ${py(30)} ${px(0)} ${py(14)}" stroke="#ffe14d" stroke-width="2" fill="none" stroke-dasharray="3 2"/>`;Object.keys(OL_POS).forEach(k=>s+=`<circle cx="${px(OL_POS[k][0])}" cy="${py(-0.7)}" r="2.6" fill="#fff"/>`);return s+'</svg>'}
  const arrow=(pts,c,dash)=>{let d='';pts.forEach((q,i)=>d+=(i?'L':'M')+px(q[0]).toFixed(1)+' '+py(q[1]).toFixed(1));const a=pts[pts.length-2],b=pts[pts.length-1];const ang=Math.atan2(py(b[1])-py(a[1]),px(b[0])-px(a[0]));const hx=px(b[0]),hy=py(b[1]);
   return `<path d="${d}" stroke="${c}" stroke-width="2" fill="none" stroke-linejoin="round" ${dash?'stroke-dasharray="3 2"':''}/><path d="M${hx} ${hy} L${(hx-6*Math.cos(ang-0.45)).toFixed(1)} ${(hy-6*Math.sin(ang-0.45)).toFixed(1)} L${(hx-6*Math.cos(ang+0.45)).toFixed(1)} ${(hy-6*Math.sin(ang+0.45)).toFixed(1)}Z" fill="${c}"/>`};
  const RC={X:'#ffeb3b',Z:'#ff7043',S:'#4fc3f7',TE:'#ce93d8',RB:'#ffffff'};
  if(pp.k==='pass'){Object.keys(pp.r).forEach(k=>{const rt=pp.r[k];const p0=P[k];if(!rt||rt==='blk'){if(k==='RB'||k==='TE')s+=`<line x1="${px(p0[0])}" y1="${py(p0[1])}" x2="${px(p0[0]*0.7)}" y2="${py(p0[1]+1.6)}" stroke="#bbb" stroke-width="2"/>`;return}if(rt==='fake'){s+=arrow([p0,[1.2,-2.5]],'#bbb',1);return}const R=RT[rt];const side=pp.custom?(k==='RB'||p0[0]>=0.5?1:-1):(p0[0]>=0.5||k==='RB'&&p0[0]>=0)?1:-1;const pts=[p0].concat(R.p.map(q=>[clamp(p0[0]+q[0]*side,-24,24),Math.min(p0[1]+q[1],21)]));s+=arrow(pts,RC[k]||'#fff')});
   const qd=pp.f==='SG'||FORMS[pp.f]&&FORMS[pp.f].gun?-5-(pp.drop||0)*0.4:-1.4-(pp.drop||0)*1.15;if(pp.boot)s+=arrow([[0,-1.3],[1,-2.6],[6.5,-6]],'#9e9e9e',1);else if(pp.drop)s+=`<line x1="${px(0)}" x2="${px(0)}" y1="${py(FORMS[pp.f].QB[1])}" y2="${py(qd)}" stroke="#9e9e9e" stroke-width="1.5" stroke-dasharray="2 2"/>`}
  else if(pp.k==='run'){const c=pp.run.c,p0=P[c];s+=arrow([p0].concat(pp.run.p),'#ff5252');if(pp.blk.S==='lead'&&c!=='S'){const h=pp.run.p[pp.run.p.length-1];s+=arrow([P.S,[h[0],1.5]],'#bdbdbd',1)}}
  else if(pp.k==='kneel'){s+=`<text x="${cx}" y="${H-8}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">VICTORY</text>`}
  OKEYS.forEach(k=>{const q=P[k];const isR=pp.k==='pass'&&pp.r&&pp.r[k]&&pp.r[k]!=='blk';s+=`<circle cx="${px(q[0])}" cy="${py(q[1])}" r="${k==='QB'?3.2:2.7}" fill="${isR?(RC[k]||'#fff'):'#fff'}" stroke="#1d2433" stroke-width="1"/>`});return s+'</svg>'}
 /* defense */const DP={};DKEYS.forEach(k=>{let b=(pp.al&&pp.al[k])||D_BASE[k];let L=b[0];if(typeof L==='string')L={X:-19,Z:19,S:-10}[L]||0;DP[k]=[L,b[1]]});
 Object.keys(pp.a||{}).forEach(k=>{const a=pp.a[k];const p0=DP[k];if(a[0]==='z'){s+=`<ellipse cx="${px(a[1])}" cy="${py(Math.min(a[2],18))}" rx="${a[2]>=14?17:11}" ry="${a[2]>=14?7:5}" fill="${a[2]>=14?'#4fc3f7':'#ffeb3b'}" fill-opacity=".35" stroke="${a[2]>=14?'#4fc3f7':'#ffeb3b'}"/><line x1="${px(p0[0])}" y1="${py(Math.min(p0[1],18))}" x2="${px(a[1])}" y2="${py(Math.min(a[2],18))}" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>`}
  else if(a[0]==='rush'){s+=`<line x1="${px(p0[0])}" y1="${py(p0[1])}" x2="${px(a[1])}" y2="${py(-3)}" stroke="#ff5252" stroke-width="2"/>`}
  else if(a[0]==='m'){const tg={X:-19,Z:19,S:-10,TE:4,RB:0}[a[1]];s+=`<line x1="${px(p0[0])}" y1="${py(Math.min(p0[1],18))}" x2="${px(tg)}" y2="${py(a[1]==='RB'?-5:-0.5)}" stroke="#ffffff" stroke-dasharray="2 2" stroke-width="1.3"/>`}});
 ['DEL','DTL','DTR','DER'].forEach(k=>{if(!pp.a||!pp.a[k])s+=`<line x1="${px(DP[k][0])}" y1="${py(DP[k][1])}" x2="${px(DP[k][0]*0.6)}" y2="${py(-2.5)}" stroke="#ff5252" stroke-width="2"/>`});
 Object.keys(OL_POS).forEach(k=>s+=`<circle cx="${px(OL_POS[k][0])}" cy="${py(-0.7)}" r="2.4" fill="#cfd8dc" fill-opacity=".7"/>`);
 DKEYS.forEach(k=>{const q=DP[k];const x=px(q[0]),y=py(Math.min(q[1],18));s+=`<path d="M${x-2.6} ${y-2.6} L${x+2.6} ${y+2.6} M${x+2.6} ${y-2.6} L${x-2.6} ${y+2.6}" stroke="#fff" stroke-width="2"/>`});return s+'</svg>'}
/* ---------- audio: synthesized only (no music files) ---------- */
function mkAudio(){let ac=null,mute=false;const ok=()=>{if(mute)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac};
 const noise=(dur,f,q,vol,t0)=>{const a=ok();if(!a)return;const n=a.createBufferSource(),b=a.createBuffer(1,Math.floor(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;const g=a.createGain();const t=a.currentTime+(t0||0);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(0.3,dur*0.3));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(fl);fl.connect(g);g.connect(a.destination);n.start(t);n.stop(t+dur)};
 const tone=(f,dur,type,vol,t0,f2)=>{const a=ok();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';const t=a.currentTime+(t0||0);o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.05)};
 return{whistle(){const a=ok();if(!a)return;const o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='sine';o.frequency.value=2900;l.frequency.value=38;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);const t=a.currentTime;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.03,t+0.03);g.gain.setValueAtTime(0.03,t+0.25);g.gain.exponentialRampToValueAtTime(0.0001,t+0.33);o.connect(g);g.connect(a.destination);o.start(t);l.start(t);o.stop(t+0.5);l.stop(t+0.5)},
  roar(big){if(big)noise(2.2,700,0.6,0.07)},hit(){noise(0.12,180,1.2,0.08)},kick(){tone(140,0.1,'triangle',0.12,0,70);noise(0.06,900,1,0.06)},
  drum(t0){tone(90,0.12,'triangle',0.18,t0,60);noise(0.05,3200,1.5,0.06,t0+0.24)},horn(){},
  setMute(m){mute=m;try{if(ac){if(m)ac.suspend();else ac.resume()}}catch(e){}},get mute(){return mute},ctx:()=>ac,ensure:()=>ok(),close(){try{ac&&ac.close()}catch(e){}ac=null}}}
/* ===== Stadium band: ORIGINAL marching-band music synthesized live with WebAudio. No audio files, no real school songs:
   every tune below was written for this game. Brass = layered detuned saw/square voices + filter envelopes + vibrato;
   drumline = filtered noise + tuned membranes; crowd = noise bed + formant-filtered voice swarm for chants. ===== */
const BN_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const bnMidi=s=>{const m=/^([A-G])(#|b)?(\d)$/.exec(s);return m?12*(+m[3]+1)+BN_PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0):-1};
const bnHz=m=>440*Math.pow(2,(m-69)/12);
const BN_Q={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],dim:[0,3,6],sus:[0,5,7],'6':[0,4,7,9]};
const bnChord=s=>{const m=/^([A-G])(#|b)?(.*)$/.exec(s);return{r:(BN_PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,iv:BN_Q[m[3]]||BN_Q['']}};
const bnLine=str=>{const ev=[];let b=0;str.trim().split(/\s+/).forEach(tok=>{const[n,d]=tok.split('/');const du=+d;if(n!=='-')ev.push([b,du,bnMidi(n)]);b+=du});return{ev,len:b}};
/* drum pattern letters, 16 steps a bar: sn x/X(accent)/r(buzz roll, merges) ; bd 1-4 (tuned bass drums, high->low) ; tn 1-4 tenors ; cy c crash, t tap ; cl clap ; st stomp */
const BN_PIECES={
 anthem:{bpm:92,bars:'Bb Eb Bb F Gm Eb F7 Bb',
  mel:'F4/1.5 Bb4/.5 D5/2 Eb5/1.5 D5/.5 C5/1 Bb4/1 D5/1.5 F5/.5 Bb5/2 A5/1 G5/1 F5/2 G5/1.5 F5/.5 D5/1 Bb4/1 Eb5/1 G5/1 Bb5/1.5 G5/.5 F5/1 Eb5/1 C5/1 A4/1 Bb4/3 -/1',
  bone:'pad',tuba:'half',glk:1,vol:0.9,
  dr:{sn:['rrrrrrrrrrrrX...','x.......x.......','x.......x...x.x.','x.......x...rrrr','rrrrrrrrrrrrX...','x.......x.......','x...x...x...x.x.','X.......rrrrrrrr'],bd:['1.......3.......','1.......3.......','1.......3.......','1...2...3...4...'],cy:['c...............','................','................','................','c...............','................','................','............c...']}},
 loop1:{bpm:138,bars:'Bb Bb Eb Bb Gm C7 F F7',
  mel:'Bb4/.5 D5/.5 F5/1 F5/.75 G5/.25 F5/1 D5/.5 Bb4/.5 D5/.5 F5/.5 Bb5/2 G5/.75 G5/.25 G5/.5 Bb5/.5 Eb5/1 G5/1 F5/1.5 D5/.5 Bb4/1 -/1 G4/.5 Bb4/.5 D5/.5 G5/.5 F5/.5 D5/.5 Bb4/1 C5/.5 E5/.5 G5/.5 Bb5/.5 A5/.5 G5/.5 E5/1 F5/.75 F5/.25 A5/.5 C6/.5 A5/1 F5/1 Eb5/.5 F5/.5 Eb5/.5 C5/.5 A4/1 F4/1',
  bone:'stab',tuba:'march',glk:1,
  dr:{sn:['X..x..x.X.x.x.xx','X..x..x.X.x.xrrr','X..x..x.X.x.x.xx','X.x.x.xxX.xxXrrr'],bd:['1...3...1...3.4.','1...3...1.2.3...'],tn:['................','........1.2.3.4.','................','1.1.2.2.3.3.4...'],cy:['c...............','................','................','........t...t...']}},
 loop2:{bpm:124,bars:'Gm Gm Cm Gm Eb D7 Gm D7',
  mel:'G4/.75 G4/.25 Bb4/.5 D5/.5 -/.5 D5/.5 C5/.5 Bb4/.5 G4/.5 -/.5 F4/.5 G4/.5 -/2 C5/.75 C5/.25 Eb5/.5 G5/.5 -/.5 G5/.5 F5/.5 Eb5/.5 D5/1 Bb4/.5 G4/.5 -/2 Eb5/.5 G5/.5 Bb5/1 G5/.5 Eb5/.5 Bb4/1 D5/.5 F#5/.5 A5/1 F#5/.5 D5/.5 C5/1 Bb4/.5 D5/.5 G5/1.5 F5/.5 D5/1 F#4/.5 A4/.5 C5/.5 D5/.5 -/1 D5/.25 D5/.25 D5/.5',
  low:'-/2 G3/.5 G3/.5 Bb3/.5 A3/.5 G3/.5 -/.5 G3/.5 F3/.5 G3/.5 Bb3/.5 D4/1 -/2 C4/.5 C4/.5 Eb4/.5 D4/.5 C4/.5 -/.5 G3/.5 F3/.5 G3/.5 Bb3/.5 D4/1 Eb3/1 G3/1 Bb3/1 G3/1 D3/1 F#3/1 A3/1 C4/1 G3/.5 -/.5 G3/.5 -/.5 Bb3/.5 A3/.5 G3/1 D3/1 F#3/1 A3/1 D3/1',
  bone:'riff',tuba:'riff',
  dr:{sn:['....X.......X...','....X.......X.xx','....X.......X...','....X..x.x..Xrrr'],bd:['1.1.....1.1.1...','1.1.....1.1...4.'],cl:['....x.......x...'],cy:['c...............','................','................','............c...']}},
 loop3:{bpm:148,bars:'F Dm Bb C7 F Dm Gm_C7 F',
  mel:'C5/.5 F5/.5 A5/.5 C6/.5 A5/.5 F5/.5 C5/1 D5/.5 F5/.5 A5/1 F5/.5 D5/.5 A4/1 Bb4/.5 D5/.5 F5/.5 Bb5/.5 A5/.5 G5/.5 F5/.5 D5/.5 E5/.75 E5/.25 G5/.5 Bb5/.5 C6/2 A5/.5 C6/.5 A5/.5 F5/.5 G5/.5 A5/.5 F5/1 F5/.5 D5/.5 A4/.5 D5/.5 F5/1 A5/1 G5/.5 Bb5/.5 D5/.5 G5/.5 C6/.5 Bb5/.5 G5/.5 E5/.5 F5/1 C5/.5 A4/.5 F4/1 -/1',
  bone:'stab',tuba:'walk',glk:1,
  dr:{sn:['X.xxX.x.X.xxX.x.','X.xxX.x.X.xxXxxx','X.xxX.x.X.xxX.x.','XxXxX.x.rrrrX.X.'],bd:['1.3.2.3.1.3.2.3.','1.3.2.3.1.2.3.4.'],tn:['..1...2...1...2.','..1...2.1234....','..1...2...1...2.','4321432143214321'],cy:['c...............','................','c...............','............c...']}},
 loop4:{bpm:132,bars:'Eb Ab Eb Bb7 Eb Ab Bb7 Eb',
  mel:'Eb5/1 G5/.5 Bb5/.5 G5/1 Eb5/1 Ab5/.75 G5/.25 F5/.5 Eb5/.5 C5/1 Ab4/1 Bb4/.5 Eb5/.5 G5/.5 Bb5/.5 Bb5/1 G5/1 F5/.5 D5/.5 Bb4/.5 D5/.5 F5/1 Ab5/1 G5/1.5 Eb5/.5 Bb4/1 G4/1 Ab4/.5 C5/.5 Eb5/.5 Ab5/.5 G5/.5 F5/.5 Eb5/1 D5/.5 F5/.5 Ab5/.5 F5/.5 D5/.5 Bb4/.5 C5/.5 D5/.5 Eb5/2 Bb4/.5 Eb5/.5 -/1',
  bone:'stab',tuba:'march',
  dr:{sn:['X...x.x.X...x.xx','X...x.x.X..xX.x.','X...x.x.X...x.xx','X.x.X.x.rrrrrrrr'],bd:['1..2..3.1..2..3.','1..2..3.1.2.3.4.'],tn:['................','....1.2.....1.2.','................','1.2.3.4.........'],cl:['....x.......x...'],cy:['c...............','................','................','................']}},
 half:{bpm:116,bars:'C Am F G7 C A7 Dm_G7 C F C Dm G7 F C G7 C',
  mel:'E5/.5 G5/.5 C6/1 B5/.5 C6/.5 G5/1 A5/.5 E5/.5 A5/.5 C6/.5 E6/1 C6/1 F5/.75 A5/.25 C6/.5 A5/.5 F5/1 C5/1 B4/.5 D5/.5 F5/.5 G5/.5 B5/1 G5/1 C6/.5 G5/.5 E5/.5 G5/.5 C6/1.5 -/.5 C#5/.5 E5/.5 A5/1 G5/.5 E5/.5 C#5/1 D5/.5 F5/.5 A5/1 G5/.5 F5/.5 D5/.5 B4/.5 C5/2 G4/.5 C5/.5 -/1 A5/1 F5/.5 A5/.5 C6/2 G5/1 E5/.5 G5/.5 C6/2 F5/.5 E5/.5 D5/.5 F5/.5 A5/1 D5/1 G5/.5 F5/.5 D5/.5 B4/.5 G4/1 B4/1 C5/.5 F5/.5 A5/1 C6/2 G5/.5 E5/.5 C5/.5 E5/.5 G5/1 C6/1 B5/.5 A5/.5 G5/.5 F5/.5 D5/.5 F5/.5 B4/1 C5/1 E5/.5 G5/.5 C6/1 -/1',
  bone:'stab',tuba:'march',glk:1,picc:1,
  dr:{sn:['x...X.x.x...X.x.','x...X.x.x..xX.x.'],bd:['1.......2.......','1.......2...3...'],tn:['......1.......2.'],cl:['....x.......x...'],cy:['t...............']}},
 win:{bpm:132,bars:'Bb F Gm Eb Bb F Eb_F7 Bb',
  mel:'D5/1 F5/1 Bb5/1.5 A5/.5 A5/1 C6/.5 A5/.5 F5/2 G5/.5 A5/.5 Bb5/.5 D6/.5 Bb5/1 G5/1 Bb5/.75 G5/.25 Eb5/.5 G5/.5 Bb5/2 F5/.5 D5/.5 F5/.5 Bb5/.5 D6/2 C6/.5 A5/.5 F5/.5 A5/.5 C6/2 Bb5/.5 G5/.5 Eb5/1 C6/.5 A5/.5 F5/1 Bb5/3 -/1',
  bone:'stab',tuba:'march',glk:1,
  dr:{sn:['X..x..x.X.x.x.xx','X..x..x.X.xxXrrr'],bd:['1...3...1...3.4.'],tn:['................','........1.2.3.4.'],cy:['c...............','................','................','................','c...............','................','................','c...............']}},
 def:{bpm:116,bars:'Gm Gm Gm Gm',
  low:'-/4 G2/.5 -/.5 G2/.5 -/.5 Bb2/.5 A2/.5 G2/1 -/4 G2/.5 -/.5 G2/.5 -/.5 Bb2/.5 C3/.5 D3/1',
  bone:'riff',tuba:'riff',chant:1,vol:0.85,
  dr:{sn:['................','X.x.x.xxX.x.XrX.','................','XxXxX.xxrrrrX.X.'],bd:['1...1...........','1.1.2.2.3.3.4.4.','1...1...........','1234123412341234'],st:['........x...x...','................'],tn:['................','..1.2...1.2.3.4.']}},
 td:{bpm:150,bars:'Bb Eb_F Bb Bb',once:1,tail:1.6,
  mel:'F4/.333 F4/.333 F4/.334 Bb4/1 D5/1 F5/1 Eb5/.5 G5/.5 Bb5/1 F5/.5 A5/.5 C6/1 Bb5/.75 F5/.25 D5/.5 F5/.5 Bb5/2 D6/4',
  bone:'pad',tuba:'half',glk:1,vol:1.05,
  dr:{sn:['rrrrrrrrrrrrX.X.','X.X.X.X.X.X.X.X.','X...x.x.X...rrrr','rrrrrrrrrrrrrrrr'],bd:['1.......1...1...','1...1...1...1...','1...2...3...4...','1...............'],cy:['................','c.......c.......','c...............','c...........c...']}},
 fg:{bpm:140,bars:'F Bb',once:1,tail:1.2,
  mel:'C5/.5 F5/.5 A5/.5 C6/1.5 Bb5/.5 A5/.5 Bb5/3 -/1',bone:'pad',tuba:'half',glk:1,
  dr:{sn:['X.X.X.rrrrrrX...','X...............'],bd:['1...2...3...4...','1...............'],cy:['c...............','c...............']}},
 fd:{bpm:150,bars:'Bb',once:1,tail:0.7,
  mel:'Bb4/.25 D5/.25 F5/.5 Bb5/.5 -/.5 Bb5/.25 Bb5/.25 Bb5/1.5',bone:'hits',tuba:'half',
  dr:{sn:['X.X.X...XxX.....'],bd:['1.1.1...1.1.....'],cy:['........c.......']}}};
const BN_LOOPS=['loop1','loop2','loop3','loop4'];
/* brass presets: osc detunes (cents), waves, filter peak multiple/cap, attack, sustain, release, vibrato depth (cents) */
const BN_BR={tpt:{det:[-9,0,8],w:['sawtooth','sawtooth','square'],cm:7,cx:6200,cs:0.55,at:0.028,su:0.72,rl:0.05,q:2.2,vb:13},
 bone:{det:[-7,0,6],w:['sawtooth','sawtooth','sawtooth'],cm:5,cx:3000,cs:0.55,at:0.04,su:0.8,rl:0.07,q:1.4,vb:7},
 tuba:{det:[-5,5],w:['sawtooth','square'],cm:4,cx:850,cs:0.6,at:0.035,su:0.85,rl:0.06,q:1,vb:0}};
function bnCompile(name){const P=BN_PIECES[name];const bars=P.bars.split(' ');const L=bars.length*4;const E=[];
 const chordAt=[];bars.forEach((c,i)=>{const cs=c.split('_');cs.forEach((x,j)=>chordAt.push({b:i*4+j*4/cs.length,d:4/cs.length,c:bnChord(x)}))});
 const chAt=b=>{let r=chordAt[0];for(const c of chordAt)if(c.b<=b+1e-6)r=c;return r};
 const near=(pc,lo,hi)=>{for(let m=lo;m<=hi;m++)if((m%12+12)%12===pc)return m;return lo};
 if(P.mel){const M=bnLine(P.mel);M.ev.forEach(([b,d,m])=>{E.push({b,d,i:'tpt',m,v:1});const ch=chAt(b).c;
   if(d>=0.5){let best=-1;for(let k=m-3;k>=m-9;k--){if(ch.iv.some(iv=>(ch.r+iv)%12===(k%12+12)%12)){best=k;break}}E.push({b,d,i:'tpt',m:best>0?best:m-12,v:0.62})}
   if(P.glk)E.push({b,d,i:'glk',m:m+12,v:0.5});if(P.picc)E.push({b,d,i:'picc',m:m+12,v:0.45})})}
 if(P.low){const M=bnLine(P.low);M.ev.forEach(([b,d,m])=>{if(P.bone==='riff')E.push({b,d,i:'bone',m:m<48?m+12:m,v:0.9});if(P.tuba==='riff')E.push({b,d,i:'tuba',m:m>=48?m-12:m,v:0.95})})}
 chordAt.forEach(({b,d,c})=>{const tones=c.iv.slice(0,3).map(iv=>near((c.r+iv)%12,50,61)).sort((x,y)=>x-y);const root=near(c.r,34,45),fifth=near((c.r+7)%12,root+1,root+12);
  if(P.bone==='pad')tones.forEach(m=>E.push({b,d:d*0.96,i:'bone',m,v:0.5}));
  if(P.bone==='stab')for(let k=1;k<d;k+=2)tones.forEach(m=>E.push({b:b+k,d:0.42,i:'bone',m,v:0.55}));
  if(P.bone==='hits'){tones.forEach(m=>{E.push({b,d:0.3,i:'bone',m,v:0.6});E.push({b:b+2,d:1.6,i:'bone',m,v:0.6})})}
  if(P.tuba==='half')for(let k=0;k<d;k+=2)E.push({b:b+k,d:Math.min(2,d-k)*0.9,i:'tuba',m:root,v:0.9});
  if(P.tuba==='march')for(let k=0;k<d;k+=2)E.push({b:b+k,d:0.8,i:'tuba',m:k%4===0?root:fifth-12>=30?fifth-12:fifth,v:0.95});
  if(P.tuba==='walk'){const seq=[root,near((c.r+c.iv[1])%12,root,root+11),near((c.r+7)%12,root,root+11),near((c.r+c.iv[1])%12,root,root+11)];for(let k=0;k<d;k++)E.push({b:b+k,d:0.8,i:'tuba',m:seq[k%4],v:0.85})}});
 const D=P.dr||{};const nb=bars.length;
 for(const tr in D){const pats=D[tr];for(let bar=0;bar<nb;bar++){const pat=pats[bar%pats.length];let rs=-1;
  for(let s=0;s<=16;s++){const ch=s<16?pat[s]:'.';const b=bar*4+s/4;
   if(tr==='sn'&&ch==='r'){if(rs<0)rs=b;continue}if(rs>=0){E.push({b:rs,d:b-rs,i:'roll',v:0.5});rs=-1}
   if(s===16||ch==='.')continue;
   if(tr==='sn')E.push({b,i:'sn',v:ch==='X'?1:0.55});else if(tr==='bd')E.push({b,i:'bd',p:+ch||1,v:0.9});else if(tr==='tn')E.push({b,i:'tn',p:+ch||1,v:0.6});
   else if(tr==='cy')E.push({b,i:ch==='c'?'crash':'tap',v:0.8});else if(tr==='cl')E.push({b,i:'clap',v:0.6});else if(tr==='st')E.push({b,i:'stomp',v:1})}}}
 if(P.chant)for(let bar=0;bar<nb;bar+=2){E.push({b:bar*4,i:'ch1',v:1});E.push({b:bar*4+1,i:'ch2',v:1})}
 E.sort((a,b)=>a.b-b.b);return{name,E,L,spb:60/P.bpm,once:!!P.once,tail:P.tail||0.4,vol:P.vol||1}}
function mkBand(o){/* o.ctx() -> AudioContext or null ; o.ctx can also be a fixed (Offline)AudioContext */
 const getA=typeof o.ctx==='function'?o.ctx:()=>o.ctx;let A=null,NB=null,mix=null,musG=null,duckG=null,crowdG=null,bed=null,bedLfo=null,comp=null,rev=null;
 const C={};const st={mode:'',piece:'',duck:1,music:o.music!==false,stings:0,lastSting:'',notes:0,running:false,swells:0,chants:0};
 let sess=null,crowdV=null;const dying=[];let sting=null,want={name:'',duck:1},timer=0,dead=false;st.crowdVol=o.crowdVol!=null?o.crowdVol:0.25;const CK=0.25;/* shell levels are given at the reference volume CK */let crowdBase=0.05/CK;
 const piece=n=>C[n]||(C[n]=bnCompile(n));
 function init(){if(A)return true;const a=getA();if(!a||dead)return false;A=a;
  NB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  comp=A.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=5;comp.attack.value=0.004;comp.release.value=0.2;
  mix=A.createGain();mix.gain.value=0.8;mix.connect(comp);comp.connect(o.dest||A.destination);
  duckG=A.createGain();duckG.connect(mix);musG=A.createGain();musG.gain.value=st.music?0.35:0;musG.connect(duckG);
  /* stadium reverb: short generated impulse on a send */
  try{const n=Math.floor(A.sampleRate*1.3),ir=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)*(i<A.sampleRate*0.02?0.3:1)}
   rev=A.createConvolver();rev.buffer=ir;const sg=A.createGain();sg.gain.value=0.22;musG.connect(sg);sg.connect(rev);rev.connect(duckG)}catch(e){rev=null}
  crowdG=A.createGain();crowdG.gain.value=0.0001;crowdV=A.createGain();crowdV.gain.value=st.crowdVol;crowdG.connect(crowdV);crowdV.connect(mix);
  return true}
 function startBed(){if(!A||bed||o.noBed)return;try{const s=A.createBufferSource();s.buffer=NB;s.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=0.45;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;
  const g=A.createGain();g.gain.value=1;const l=A.createOscillator();l.frequency.value=0.17;const lg=A.createGain();lg.gain.value=0.25;l.connect(lg);lg.connect(g.gain);
  s.connect(f);f.connect(lp);lp.connect(g);g.connect(crowdG);s.start();l.start();bed={s,l,g};crowdG.gain.setTargetAtTime(crowdBase,A.currentTime,0.8)}catch(e){}}
 /* ---- instruments ---- */
 function brass(dst,t,m,dur,v,k){const P=BN_BR[k],f=bnHz(m),end=t+Math.max(0.07,dur);const g=A.createGain(),fl=A.createBiquadFilter();fl.type='lowpass';fl.Q.value=P.q;
  const cut=Math.min(P.cx,f*P.cm),rel=P.rl;fl.frequency.setValueAtTime(f*1.2,t);fl.frequency.linearRampToValueAtTime(cut,t+P.at);fl.frequency.setTargetAtTime(Math.max(f*1.5,cut*P.cs),t+P.at,0.15);fl.frequency.setTargetAtTime(f*1.1,end,rel);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+P.at);g.gain.setTargetAtTime(v*P.su,t+P.at,0.09);g.gain.setTargetAtTime(0.0001,end,rel);
  const os=[];P.det.forEach((dt,i)=>{const x=A.createOscillator();x.type=P.w[i];x.frequency.setValueAtTime(f*0.982,t);x.frequency.exponentialRampToValueAtTime(f,t+0.04);x.detune.value=dt+(Math.random()*4-2);x.connect(fl);x.start(t);x.stop(end+rel*6);os.push(x)});
  if(P.vb&&dur>0.4){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=5+Math.random()*0.8;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+0.18);lg.gain.linearRampToValueAtTime(P.vb,t+Math.min(dur,0.55));l.connect(lg);os.forEach(x=>lg.connect(x.detune));l.start(t);l.stop(end+rel*6)}
  fl.connect(g);g.connect(dst)}
 function bell(dst,t,m,v,k){const f=bnHz(m);const g=A.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+(k==='picc'?0.5:0.7));
  [[1,'sine',1],[k==='picc'?2:2.76,'sine',0.35]].forEach(([mul,w,a])=>{const x=A.createOscillator();x.type=k==='picc'?'triangle':w;x.frequency.value=f*mul;const xg=A.createGain();xg.gain.value=a;x.connect(xg);xg.connect(g);x.start(t);x.stop(t+0.75)});g.connect(dst)}
 function nz(t,dur,type,fq,q,v,dst,att,shape){const s=A.createBufferSource();s.buffer=NB;const f=A.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=A.createGain();
  if(shape){g.gain.setValueAtTime(0,t);g.gain.setValueCurveAtTime(shape,t,dur)}else{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+(att||0.002));g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
  s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*1.4);s.stop(t+dur+0.05);return g}
 function memb(dst,t,f0,f1,dec,v,type){const x=A.createOscillator();x.type=type||'sine';x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f1,t+dec*0.5);const g=A.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.003);g.gain.exponentialRampToValueAtTime(0.0001,t+dec);x.connect(g);g.connect(dst);x.start(t);x.stop(t+dec+0.02)}
 function rollCurve(len,v){const n=Math.max(8,Math.floor(len*220));const c=new Float32Array(n);for(let i=0;i<n;i++){const tt=i/n*len;const cr=0.35+0.65*(i/n);c[i]=v*cr*(0.45+0.55*Math.abs(Math.sin(Math.PI*24*tt)))}c[n-1]=0;return c}
 function voiceSwarm(t,dur,F1,F2,pm,v){/* many detuned crowd voices through two vowel formants */const g=A.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.035);g.gain.setTargetAtTime(v*0.7,t+0.06,0.08);g.gain.setTargetAtTime(0.0001,t+dur,0.05);
  const b1=A.createBiquadFilter();b1.type='bandpass';b1.frequency.value=F1;b1.Q.value=4;const b2=A.createBiquadFilter();b2.type='bandpass';b2.frequency.value=F2;b2.Q.value=6;const b2g=A.createGain();b2g.gain.value=0.6;
  const src=A.createGain();src.gain.value=0.22;src.connect(b1);src.connect(b2);b1.connect(g);b2.connect(b2g);b2g.connect(g);
  for(let i=0;i<7;i++){const x=A.createOscillator();x.type='sawtooth';const base=(i<4?130:220)*(0.88+Math.random()*0.3)*pm;x.frequency.setValueAtTime(base*1.04,t);x.frequency.linearRampToValueAtTime(base*0.94,t+dur);x.connect(src);x.start(t+Math.random()*0.03);x.stop(t+dur+0.3)}
  const s=A.createBufferSource();s.buffer=NB;const sg=A.createGain();sg.gain.value=0.5;s.connect(sg);sg.connect(src);s.start(t,Math.random());s.stop(t+dur+0.3);g.connect(crowdG)}
 function chant(t,syl,v){st.chants++;const cg=crowdG;if(syl===1){nz(t,0.03,'lowpass',2500,0.7,v*0.5,cg);voiceSwarm(t+0.01,0.3,420,2050,1.12,v*1.1)}
  else{nz(t-0.03,0.09,'highpass',2600,0.7,v*0.4,cg,0.03);voiceSwarm(t+0.05,0.24,560,1800,0.95,v);nz(t+0.27,0.16,'highpass',5200,0.8,v*0.35,cg,0.04)}}
 function play1(e,t,dst,vol){st.notes++;const v=e.v*vol;switch(e.i){
  case 'tpt':brass(dst,t,e.m,e.d*sess_spb(e)*0.92,v*0.11,'tpt');break;
  case 'bone':brass(dst,t,e.m,e.d*sess_spb(e)*0.92,v*0.1,'bone');break;
  case 'tuba':brass(dst,t,e.m,e.d*sess_spb(e)*0.9,v*0.2,'tuba');break;
  case 'glk':case 'picc':bell(dst,t,e.m,v*0.07,e.i);break;
  case 'sn':nz(t,v>0.8?0.16:0.11,'highpass',1700,0.8,v*0.32,dst);memb(dst,t,330,240,0.06,v*0.18,'triangle');break;
  case 'roll':{const len=e.d*sess_spb(e);nz(t,len,'bandpass',3600,0.7,0,dst,0,rollCurve(len,v*0.3));break}
  case 'bd':{const f=[0,92,78,66,56][e.p]||70;memb(dst,t,f*1.6,f,0.42,v*0.55);nz(t,0.03,'lowpass',700,0.7,v*0.2,dst);break}
  case 'tn':{const f=[0,520,430,350,290][e.p]||400;memb(dst,t,f,f*0.82,0.14,v*0.25,'triangle');break}
  case 'crash':nz(t,1.7,'highpass',4800,0.6,v*0.22,dst,0.004);nz(t,0.6,'bandpass',8500,1.2,v*0.1,dst);break;
  case 'tap':nz(t,0.14,'highpass',6000,0.8,v*0.12,dst);break;
  case 'clap':[0,0.011,0.023].forEach(o=>nz(t+o,0.09,'bandpass',1300,1.1,v*0.3,crowdG||dst));break;
  case 'stomp':memb(crowdG||dst,t,72,40,0.3,v*0.7);nz(t,0.22,'lowpass',280,0.7,v*0.5,crowdG||dst);break;
  case 'ch1':chant(t,1,v*0.5);break;case 'ch2':chant(t,2,v*0.5);break}}
 let curSpb=0.5;const sess_spb=()=>curSpb;
 function newSess(name,t0){const p=piece(name);const g=A.createGain();g.gain.value=1;g.connect(musG);return{p,g,t0,k:0,i:0,end:p.once?t0+p.L*p.spb+p.tail:Infinity}}
 function fade(s,tau){if(!s)return;const t=A.currentTime;try{s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.g.gain.value,t);s.g.gain.setTargetAtTime(0,t,tau||0.12)}catch(e){}s.dieAt=t+1.5;dying.push(s)}
 function sched(horizon){if(!A||dead)return;const now=A.currentTime;
  for(let i=dying.length-1;i>=0;i--)if(now>dying[i].dieAt){try{dying[i].g.disconnect()}catch(e){}dying.splice(i,1)}
  if(sting&&now>=sting.end){sting.g.gain.setTargetAtTime(0,now,0.1);sting.dieAt=now+1;dying.push(sting);sting=null;st.piece='';}
  if(!sting&&want.name&&(!sess||sess.p.name!==want.name)&&st.music){fade(sess);sess=newSess(want.name,now+0.06);st.piece=want.name}
  const until=now+(horizon||0.45);for(const s of [sess,sting]){if(!s)continue;const p=s.p;curSpb=p.spb;
   while(true){if(s.i>=p.E.length){if(p.once)break;s.i=0;s.k++}const e=p.E[s.i];const t=s.t0+(s.k*p.L+e.b)*p.spb;if(t>until)break;s.i++;if(t<now-0.05)continue;play1(e,t,s.g,p.vol)}}}
 function tick(){if(dead||!A)return;if(A.state!=='running'||!st.music&&!sting&&!st.chantsOn){return}sched()}
 const api={st,
  ready(){if(dead)return false;if(!A&&!init())return false;if(!timer&&!o.offline)timer=setInterval(tick,100);startBed();st.running=A.state==='running';return true},
  update(name,duck){if(!A&&!api.ready())return;/* live play: no music at all */const eff=duck<0.02?'':name;if(eff!==want.name){want.name=eff;st.mode=eff;if(!eff){fade(sess,0.17);sess=null;if(sting){fade(sting,0.17);sting=null}st.piece=''}}
   if(Math.abs(duck-st.duck)>0.01){st.duck=duck;try{duckG.gain.setTargetAtTime(duck,A.currentTime,duck<st.duckPrev?0.17:0.3)}catch(e){}st.duckPrev=duck}
   st.running=A.state==='running'},
  sting(name){if(!A||dead||!st.music)return;const pri={fd:1,fg:2,td:3}[name]||1;if(sting&&sting.pri>=pri&&A.currentTime<sting.end-0.3)return;
   const now=A.currentTime;if(st.duck<0.99){st.duck=1;st.duckPrev=1;try{duckG.gain.cancelScheduledValues(now);duckG.gain.setTargetAtTime(1,now,0.05)}catch(e){}}if(sting){fade(sting,0.05);sting=null}if(sess){fade(sess,0.06);sess=null}sting=newSess(name,now+0.04);sting.pri=pri;st.stings++;st.lastSting=name;st.piece=name;sched()},
  crowd(level,hold){if(!A||!crowdG||dead)return;st.swells++;const t=A.currentTime;const g=crowdG.gain;try{g.cancelScheduledValues(t);g.setValueAtTime(Math.max(0.0001,g.value),t);g.linearRampToValueAtTime(crowdBase+level/CK,t+0.35);g.setTargetAtTime(crowdBase,t+0.35+(hold||1.2),1.1)}catch(e){}},
  setBase(b){b/=CK;if(Math.abs(b-crowdBase)<0.01||!crowdG)return;crowdBase=b;try{crowdG.gain.setTargetAtTime(b,A.currentTime,0.6)}catch(e){}},
  setCrowdVol(v){st.crowdVol=clamp(+v||0,0,1);try{crowdV&&crowdV.gain.setTargetAtTime(st.crowdVol,A.currentTime,0.2)}catch(e){}},
  setMusic(on){st.music=!!on;if(!A)return;try{musG.gain.setTargetAtTime(on?0.35:0,A.currentTime,0.15)}catch(e){}if(!on){fade(sess);sess=null;if(sting){fade(sting);sting=null}st.piece=''}},
  sched,ctx:()=>A,
  dispose(){if(dead)return;dead=true;clearInterval(timer);timer=0;try{bed&&(bed.s.stop(),bed.l.stop())}catch(e){}bed=null;[sess,sting,...dying].forEach(s=>{try{s&&s.g.disconnect()}catch(e){}});sess=sting=null;dying.length=0;
   try{musG&&musG.disconnect();duckG&&duckG.disconnect();crowdG&&crowdG.disconnect();crowdV&&crowdV.disconnect();mix&&mix.disconnect();comp&&comp.disconnect();rev&&rev.disconnect()}catch(e){}st.running=false}};
 return api}
/* AI booth recordings. Decode once per game on the same mixer as the stadium. */
const BOOTH=[{sh:'HANK'},{sh:'RAY'}];
function mkBooth(o){
 const st={said:0,spoken:0,dropped:0,last:''},bank=new Map();
 let dead=false,active=null,last=-1,until=0,priority=0,started=false,drive=0,alt=0;
 function load(id){
  const ctx=o.ctx();if(!ctx)return Promise.resolve(null);
  if(!bank.has(id))bank.set(id,fetch('audio/booth/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>{bank.delete(id);return null}));
  return bank.get(id)
 }
 function cancel(){const old=active;active=null;if(old?.src)old.src.stop()}
 async function call(id,p){
  if(dead||!o.enabled()||!o.ctx())return;
  if((active&&priority>=p)||(p<3&&(performance.now()<until||last===id))){st.dropped++;return}
  cancel();priority=p;const token=active={};const clip=await load(id);
  if(active!==token)return;
  if(!clip||dead||!o.enabled()){active=null;return}
  const ctx=o.ctx(),src=token.src=ctx.createBufferSource();src.buffer=clip;src.connect(ctx.destination);
  src.onended=()=>{if(active===token)active=null};src.start();st.spoken++;last=id;until=performance.now()+clip.duration*1000+600
 }
 function events(E,g){
  if(dead||!g||!o.enabled())return;
  const pl=g.play||{};let id=-1,p=0;
  function choose(n,r){if(r>p){id=n;p=r}}
  for(const e of E)switch(e.k){
   case 'kick':if(e.kind==='ko'&&!started){started=true;choose(9,2)}break;
   case 'score':if(e.pts===6)choose(pl.caught!=null&&pl.int==null?0:10,6);else if(e.pts===3)choose(7,5);break;
   case 'inj':choose(4,7);break;
   case 'int':choose(alt++%2?18:1,5);break;
   case 'sk':choose(2,4);break;
   case 'bighit':choose(e.fum?8:e.sack?2:alt++%2?20:3,e.fum?5:e.sack?4:3);break;
   case 'fum':if(last!==8)choose(19,4);break;
   case 'flag':choose(17,3);break;
   case 'fd':choose(alt++%2?11:5,2);break;
   case 'hand':if(++drive%3===1)choose(12,1);break;
   case 'whistle':if(e.why==='inc')choose(15,2);break;
   case 'call':if(g.down===4)choose(16,1);else if(g.down===3)choose(22,1);break;
   case 'end':choose(24,4);break;
  }
  if(id>=0)call(id,p)
 }
 return{st,events,get busy(){return !!active},say(w,s,big){if(!dead&&s){st.said++;st.last=s;o.onLine({w,s,big})}},
  tick(){if(!dead&&!bank.size&&o.enabled()&&o.ctx())load(9)},cancel,
  reset(){cancel();started=false;last=-1;until=0},dispose(){dead=true;cancel();bank.clear()}}
}
SRV.mkBand=mkBand;SRV.bnCompile=bnCompile;SRV.BN_PIECES=BN_PIECES;
/* ---------- the game shell ---------- */
let SRV_LIVE=null;
const srvNxT=i=>{let j=(i+1)%TEAMS.length,n=0;while(TEAMS[j]&&(TEAMS[j].hs||TEAMS[j].gone||TEAMS[j].tmp)&&n++<299)j=(j+1)%TEAMS.length;return j};
const SRV_DIFF=[['Rookie','Forgiving CPU: slower reads, more mistakes'],['Pro','A fair fight'],['All-Star','Quick, sharp CPU'],['Legend','Scouts your play calls and adapts. Fast pass rush, tight windows, almost no mistakes'],['Insane','Legend, fully locked in: reads every tendency, jumps lazy throws, instant pressure, attacks your weakest defender, no errors']];
function srvOverlay(title,onExit){let o=document.getElementById('axO');if(o)o.remove();o=document.createElement('div');o.id='axO';o.style.cssText='position:fixed;inset:0;z-index:300;background:#0d1320;overflow:hidden;font-family:Nunito,system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none';
 const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';o.appendChild(cv);const hud=document.createElement('div');hud.style.cssText='position:absolute;inset:0;pointer-events:none';o.appendChild(hud);
 const x=document.createElement('button');x.textContent='\u2715 Exit';x.id='srExit';x.style.cssText='position:absolute;left:12px;top:12px;z-index:5;pointer-events:auto;padding:8px 14px;border-radius:12px;border:0;background:rgba(255,255,255,.92);color:#1d2433;font:900 14px Nunito,system-ui;cursor:pointer;min-height:36px';x.onclick=()=>{try{onExit&&onExit()}catch(e){console.warn(e)}o.remove();try{if(typeof window.gbHome==='function')window.gbHome()}catch(e){}};o.appendChild(x);
 const ld=document.createElement('div');ld.textContent='Loading '+title+'...';ld.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:900 26px Nunito,system-ui';hud.appendChild(ld);document.body.appendChild(o);return{o,cv,hud,ld,x}}
const SRV_PREF=(()=>{try{return JSON.parse(localStorage.getItem('srv_pref')||'{}')}catch(e){return{}}})();
const savePref=()=>{try{localStorage.setItem('srv_pref',JSON.stringify(SRV_PREF))}catch(e){}};
function saturdayRivals(opts){opts=opts||{};
 for(const t of TEAMS)if(t.ftT&&t.ftT.badge)collegeMark(t.ftT);
 if(SRV_LIVE){try{SRV_LIVE.kill()}catch(e){}}
 let run=true,view=null,S=null,raf=0;const offs=[];const on=(t,e,f,o)=>{t.addEventListener(e,f,o);offs.push(()=>t.removeEventListener(e,f,o))};
 try{if(window.GBX){GBX.gm='fb'}}catch(e){}
 const NETH=opts.net||null;/* phase 2 hooks */
 const kill=()=>{run=false;cancelAnimationFrame(raf);offs.forEach(f=>{try{f()}catch(e){}});offs.length=0;try{view&&view.dispose()}catch(e){}view=null;try{if(window.GBX&&GBX.gm==='fb')GBX.gm=''}catch(e){}try{BTH.dispose()}catch(e){}try{BAND.dispose()}catch(e){}try{AU.close()}catch(e){}try{NET&&NET.close&&NET.close()}catch(e){}SRV_LIVE=null;window.__srvTest=null};
 const UI=srvOverlay('Saturday Rivals',kill);SRV_LIVE={kill,UI,api:null};
 const st=document.createElement('style');st.textContent=CSS;UI.o.appendChild(st);
 const H=document.createElement('div');H.id='srv';UI.hud.appendChild(H);
 const AU=mkAudio();AU.setMute(!!SRV_PREF.mute);
 const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
 let NET=null;
 const start=()=>{try{UI.ld.remove()}catch(e){}if(opts.net){NET=srvNetStart(api,opts.net);return}if(opts.auto){newGame(Object.assign({t:[SRV_PREF.t||0,SRV_PREF.o!=null?SRV_PREF.o:1],qlen:(SRV_PREF.q||4)*60,diff:SRV_PREF.d!=null?SRV_PREF.d:1},opts.auto));return}setupMenu()};
 /* ---------- HUD skeleton ---------- */
 H.innerHTML=`<div class="srBug" id="srBug" style="display:none"></div><div class="srPc" id="srPc"></div><div class="srTop" id="srTop"><button id="srGear" type="button" title="Sound settings" onclick="event.stopPropagation();var t=this.parentNode;t.classList.toggle('open');if(t.classList.contains('open'))setTimeout(function(){document.addEventListener('pointerdown',function h(e){if(!t.contains(e.target)||e.target===t){t.classList.remove('open');document.removeEventListener('pointerdown',h,true)}},true)},0)"><svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:middle"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#1d2433"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#1d2433" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button><div class="srSndM" id="srSndM"><button id="srSnd" title="All game sound"></button><button id="srMus" title="Marching band music"></button><button id="srVoc" title="AI broadcast calls"></button><button id="srSpotify">Spotify</button></div><button id="srHelp">Controls</button></div>
 <div class="srLbx" id="srLbx"><i class="t"></i><i class="b"></i><div class="lb"><em></em><small id="srLbxS"></small></div><button id="srRSkip" type="button">SKIP &#9654;&#9654;</button></div><div class="srBan" id="srBan"></div><div class="srTick" id="srTick"></div><div class="srKm" id="srKm"><div class="lb" id="srKmL"></div><div class="bar"><div class="pw" id="srKmP"></div></div><div class="acc"><div class="nd" id="srKmA"></div></div></div>
 <div class="srHint" id="srHint" style="display:none"></div><div id="srRep" style="display:none;position:absolute;left:50%;top:66px;transform:translateX(-50%);background:#c62828;color:#fff;font:900 14px Nunito;letter-spacing:3px;padding:4px 12px;border-radius:8px">INSTANT REPLAY</div><div class="srSta" id="srSta"><i></i></div><div id="srSpr" style="display:none;position:absolute;left:12px;top:56px;background:#4fc3f7;color:#0d1320;font:900 12px Nunito;letter-spacing:1.5px;padding:3px 9px;border-radius:7px;box-shadow:0 2px 6px rgba(0,0,0,.4)">SPRINT ON</div><div id="srRcvs"></div>
 <div class="srPad" id="srPad"><i></i></div><div class="srBtns" id="srBtns"></div><div id="srPanel"></div>`;
 const $=id=>H.querySelector('#'+id);
 let THR=null;try{THR=thrMk({H,touch:matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0),S:()=>NET&&NET.client?NET.view():S,view:()=>view,me:()=>me,ev:()=>ev(),cpu:()=>cpuOnly,rcv:()=>rcvEls})}catch(x){console.warn(x)}
 const sndB=$('srSnd');const paintSnd=()=>{sndB.textContent=AU.mute?'Sound: off':'Sound: on'};paintSnd();sndB.onclick=e=>{e.stopPropagation();AU.setMute(!AU.mute);SRV_PREF.mute=AU.mute;try{fbBand.mute(AU.mute)}catch(x){}savePref();paintSnd();try{paintMV()}catch(x){}if(AU.mute)BTH.cancel();else unlock()};
 const musB=$('srMus'),vocB=$('srVoc');const paintMV=()=>{musB.textContent=SRV_PREF.music===false?'Band: off':'Band: on';vocB.textContent=voiceOn()?'Voice: on':'Voice: off';musB.classList.toggle('off',SRV_PREF.music===false);vocB.classList.toggle('off',!voiceOn());sndB.classList.toggle('off',AU.mute);H.querySelector('#srTop').classList.toggle('mute',!!AU.mute);const cb=H.querySelector('#srVoice');if(cb)cb.checked=voiceOn()};
 musB.onclick=e=>{e.stopPropagation();SRV_PREF.music=SRV_PREF.music===false;savePref();BAND.setMusic(SRV_PREF.music!==false);paintMV()};
 vocB.onclick=e=>{e.stopPropagation();SRV_PREF.voice=!voiceOn();savePref();if(!SRV_PREF.voice)BTH.cancel();paintMV()};
 const playlist=document.createElement('dialog');
 playlist.style.cssText='margin:auto;pointer-events:auto;border:none;border-radius:18px;background:#111d31;color:white;padding:22px;width:min(360px,86vw);box-sizing:border-box;font:600 15px system-ui';
 playlist.innerHTML='<form method="dialog"><strong>Spotify playlist</strong><p>Paste a playlist link. Open it in Spotify, start playback, then return here. The band will turn off. Use Band to bring it back.</p><input aria-label="Spotify playlist link" placeholder="https://open.spotify.com/playlist/…" style="box-sizing:border-box;width:100%;padding:10px"><p role="status"></p><button type="button" style="background:#41e48a;color:#07170f">Save &amp; open</button> <button type="button">Forget</button> <button>Close</button></form>';
 H.appendChild(playlist);
 const link=playlist.querySelector('input'),notice=playlist.querySelector('[role=status]'),[openList,forget]=playlist.querySelectorAll('button');
 $('srSpotify').onclick=()=>{link.value=SRV_PREF.spotify||'';notice.textContent='';playlist.showModal()};
 playlist.onkeydown=e=>e.stopPropagation();
 openList.onclick=()=>{
  const m=/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/([a-zA-Z0-9]{22})(?:[/?#].*)?$/.exec(link.value.trim());
  if(!m){notice.textContent='Use Share → Copy link on a Spotify playlist.';return}
  SRV_PREF.spotify='https://open.spotify.com/playlist/'+m[1];SRV_PREF.music=false;savePref();BAND.setMusic(false);paintMV();
  window.open(SRV_PREF.spotify,'_blank','noopener,noreferrer');playlist.close()
 };
 forget.onclick=()=>{delete SRV_PREF.spotify;savePref();link.value='';notice.textContent='Saved link removed.'};
 {const rs=$('srRSkip');const sk=e=>{e.preventDefault();e.stopPropagation();if(S&&S.g&&S.g.ph==='replay')ev().skip=1};rs.onpointerdown=sk;rs.onclick=sk}
 $('srHelp').onclick=e=>{e.stopPropagation();showHelp()};
 const panel=$('srPanel');let panelKey='';
 const closePanel=()=>{panel.innerHTML='';panelKey=''};
 /* ---------- setup menu ---------- */
 function setupMenu(){try{dyCustRestore()}catch(e){}/* a dynasty custom program only lives inside dynasty screens */const P=SRV_PREF;let my=P.t!=null&&TEAMS[P.t]&&!TEAMS[P.t].gone?P.t:0,op=P.o!=null&&TEAMS[P.o]&&!TEAMS[P.o].gone?P.o:1,q=P.q||4,d=P.d!=null?P.d:1;if(op===my)op=srvNxT(my);
  let lobN=0;try{const L=window.gbLob&&gbLob();if(L&&L.on)lobN=L.peers.length}catch(e){}
  const paint=()=>{const tb=(sel,dk)=>srvPick(sel,dk);
   panel.innerHTML=`<div class="srPan" id="srMenu"><div class="srBox" style="max-width:860px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1"><h2>Saturday Rivals</h2><div style="font:700 12.5px Nunito;opacity:.85">College football. Pick your program and your rival.</div></div><button class="srBtn" id="srLock" style="background:#7a4a12;min-height:44px">Locker Room</button><button class="srBtn" id="srGo" style="background:#2e9d4f;min-height:44px">Full game</button></div>
    <div class="srScroll"><dialog id="srRolePicker" style="pointer-events:auto;border:0;border-radius:16px;padding:20px;margin:auto;width:min(90vw,450px);box-shadow:0 10px 80px #0009;background:white;color:#14213d">
    <div style="font:900 15px Nunito;color:#354564;margin-bottom:12px">QUICK PLAY · CHOOSE YOUR ROLE</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
    ${[['b','srFull','Full game'],['o','srOffense','Offense only'],['d','srDefense','Defense only']].map(([k,id,label])=>`<button id="${id}" data-pm="${k}" class="srBtn" style="background:${k==='o'?'#126044':k==='d'?'#233e85':'#162335'};flex:1 1 85px;padding:8px 4px;min-height:46px;font-size:14px">${label}</button>`).join('')}</div>
    <div style="background:#152338;color:white;padding:10px;border-radius:12px;font-weight:900">INSANE · FOURTH QUARTER
     <div style="display:flex;gap:6px;margin-top:6px">
      <button class="srBtn" data-clutch="drive" style="background:#a03918;flex:1">Comeback<br><small>24–28 · 0:55<br>From your 35</small></button>
      <button class="srBtn" data-clutch="stand" style="background:#244e94;flex:1">Goal-line stand<br><small>28–24 · 0:25<br>Defend your 8</small></button>
     </div></div>
    <p style="font:700 14px Nunito">In one-side modes, you play your unit’s drives and the CPU handles the other side.</p><form method="dialog"><button class="srBtn" style="background:#49546c;min-height:42px">Back</button></form></dialog><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><button id="srRoster" class="srBtn" style="background:#21437c;min-height:44px">View Roster</button></div><div style="font:900 14px Nunito;margin:2px 0 6px">Your team: <span style="color:${TEAMS[my].p}">${esc(tName(TEAMS[my]))}</span></div>${tb(my,'my')}
    <div style="font:900 14px Nunito;margin:12px 0 6px">Opponent: <span style="color:${TEAMS[op].p}">${esc(tName(TEAMS[op]))}</span></div>${tb(op,'op')}
    <div class="srOpt">Quarter length: ${[2,4,6,8].map(v=>`<button data-q="${v}" class="${v===q?'on':''}">${v} min</button>`).join('')}</div>
    <div class="srOpt">Difficulty: ${SRV_DIFF.map((v,i)=>`<button data-d="${i}" class="${i===d?'on':''}${i===3?' srLgd':''}${i===4?' srIns':''}" title="${v[1]}">${v[0]}</button>`).join('')}</div>
    <div class="srOpt">Season / Dynasty: ${[['b','Both sides'],['o','Offense only'],['d','Defense only']].map(([k,l])=>`<button data-seasonmode="${k}" class="${(SRV_PREF.pm||'b')===k?'on':''}" title="${k==='b'?'Play every snap':k==='o'?'Your defense is simmed, you play every offensive drive':'Your offense is simmed, you play every defensive drive'}">${l}</button>`).join('')}</div>
    <div class="srOpt srNetRow">Play a friend online: <button id="srHost" style="background:#1f3b73;color:#fff">Host a match</button><span style="color:#5a6274">or</span><input id="srJoinC" maxlength="4" placeholder="CODE" autocomplete="off" spellcheck="false"><button id="srJoin" style="background:#2e9d4f;color:#fff">Join</button></div>
    ${lobN?`<div style="font:800 12.5px Nunito;color:#1f3b73">${lobN} friend${lobN>1?'s are':' is'} in your party lobby. Host a match and they get an invite.</div>`:''}
    <div style="font:700 12px Nunito;color:#5a6274;margin-top:4px">138 college programs · 2026 football conferences · Estimated ratings · Unofficial fan game</div></div></div></div>`;
   panel.querySelectorAll('[data-my]').forEach(b=>b.onclick=()=>{my=+b.dataset.my;if(op===my)op=srvNxT(my);paint()});
   panel.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{op=+b.dataset.op;if(op===my)my=srvNxT(op);paint()});
   panel.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=+b.dataset.q;paint()});panel.querySelectorAll('[data-seasonmode]').forEach(b=>b.onclick=()=>{SRV_PREF.pm=b.dataset.seasonmode;savePref();paint()});panel.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{$('srRolePicker').close();kickoff(b.dataset.pm)});panel.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d=+b.dataset.d;paint()});
   panel.querySelectorAll('[data-clutch]').forEach(b=>b.onclick=()=>{$('srRolePicker').close();kickoff('b',b.dataset.clutch)});
   $('srRoster').onclick=()=>{
    const T=TEAMS[my],R=T.ftT&&ftRoster(T.ftT,1);
    const list=R?R.players.filter(p=>!p.fill).sort((a,b)=>b.ovr-a.ovr):[];
    panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:720px"><div class="srHd" style="background:#14213d"><h2>${esc(tName(T))}</h2><button id="srBackRoster" class="srBtn" style="background:#21614a">Back</button></div>
    <div class="srScroll"><p>${T.ftT?.espn?'2026 roster · Estimated game ratings':'Custom roster'}</p><input type="search" id="srSearch" placeholder="Find player or position" style="font-size:16px;padding:10px;width:95%"><div id="srPlayers"></div></div></div></div>`;
    const show=()=>{const q=$('srSearch').value.trim().toLowerCase();
     $('srPlayers').innerHTML=list.filter(p=>(p.name+' '+(p.listed||p.pos)+' #'+p.num).toLowerCase().includes(q)).map(p=>`<div style="display:flex;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid #dae2ee;font:800 14px Nunito"><span style="min-width:32px">#${p.num}</span><div style="flex:1">${esc(p.name)}<br><small>${esc(p.listed||p.pos)} · ${p.cls} · ${Math.floor(p.ht/12)}′${p.ht%12}″ · ${p.wt} lb</small><br><small style="color:#375477">SPD ${clamp(Math.round((p.r.spd-5)*8+55),1,99)} · ACC ${clamp(Math.round(p.r.acc*80),1,99)}${['CB','S','LB'].includes(p.pos)?' · COV '+p.r.cov:''}</small></div><b>${p.ovr} OVR</b></div>`).join('')||'No matching players'};
    $('srSearch').oninput=show;$('srBackRoster').onclick=paint;show();
   };
   $('srGo').onclick=()=>kickoff('b');function kickoff(role,clutch){Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();newGame({clutch,quickRole:role,t:[my,op],qlen:q*60,diff:clutch?4:d,wx:wxPick(SRV_PREF.wx)})}
   $('srLock').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();gearLocker(panel,{ti:my,back:()=>{paint();panelKey='menu'}})};
   $('srHost').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:1,t:[my,op],q})};
   const jc=$('srJoinC');jc.oninput=()=>{jc.value=jc.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
   $('srJoin').onclick=()=>{const c=jc.value.trim();if(c.length<4){jc.focus();jc.style.outline='3px solid #e53935';return}Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:0,code:c,t:[my,op],q})};SRVX.menu(panel,api,()=>({my,op,q,d}))};
  paint();panelKey='menu'}
 /* ---------- game ---------- */
 const IN={};let me={id:'me',tm:0,pid:-1,dpick:5};let viewSide=0;let cpuOnly=false;let speed=1;
 const VS={me:-1,side:0,replay:null,hype:0,snapCam:1,kicker:0,rA:0};
 function newGame(cfg){closePanel();if(view){view.dispose();view=null;/* a lost WebGL context cannot be reused: give the new renderer a fresh canvas */const nc=UI.cv.cloneNode(false);UI.cv.replaceWith(nc);UI.cv=nc}
  feature=null;
  cpuOnly=!!cfg.cpuOnly;me={id:'me',tm:cfg.meTm||0,pid:-1,dpick:5,cap:cfg.cap==null?1:cfg.cap};let hum=cpuOnly?[]:[me];
  /* online: the host also simulates the friend's team; the friend keeps a shadow sim that snapshots are written into */
  if(cfg.peer)hum=[me,{id:'peer',tm:1-me.tm,pid:-1,dpick:5}];if(cfg.peers)hum=[me,...cfg.peers.map(q=>({id:q.id,tm:q.tm,pid:-1,dpick:5}))];if(cfg.shadow)hum=[{id:'host',tm:1-me.tm,pid:-1,dpick:5},me];
  const onl=cfg.peer||cfg.peers||cfg.shadow;const hk=cfg.hook&&cfg.hook.kind;let rtgC=onl?null:cfg.rtg||null;
  /* Play mode: offense only / defense only (the other side is simmed) */if(cfg.quickRole&&!onl&&!cpuOnly){
   if(cfg.quickRole!=='b')rtgC={...rtgModeCfg(cfg.quickRole,me.tm,cfg.qlen||240),quick:true};
  }else if(!rtgC&&!onl&&!cfg.lock&&!cfg.multi&&!cpuOnly&&(SRV_PREF.pm==='o'||SRV_PREF.pm==='d')&&(!hk||hk==='season'||hk==='dynasty'))rtgC=rtgModeCfg(SRV_PREF.pm,me.tm,cfg.qlen||240);
  S=newSim({clutch:cfg.clutch,rehab:cfg.rehab,multi:cfg.multi?1:0,ro:cfg.ro,inj:SRV_PREF.noInj?0:1,t:cfg.t,qlen:cfg.qlen||240,diff:cfg.diff!=null?cfg.diff:1,hum,seed:cfg.seed,fast:0,net:cfg.peer||cfg.peers||cfg.shadow?1:0,hook:cfg.hook||null,wx:cfg.peer||cfg.peers||cfg.shadow?null:cfg.wx||null,lock:cfg.peer||cfg.peers||cfg.shadow?null:cfg.lock||null,rtg:rtgC?JSON.parse(JSON.stringify(rtgC)):null});IN.me={mx:0,mz:0,spr:0,ax:0,ev:{}};if(cfg.peer)IN.peer={mx:0,mz:0,spr:0,ax:0,ev:{}};else delete IN.peer;if(cfg.peers)cfg.peers.forEach(q=>IN[q.id]={mx:0,mz:0,spr:0,ax:0,ev:{}});
  view=mkView(UI.cv,{t:cfg.t});VS.snapCam=1;$('srBug').style.display='flex';replayBuf.length=0;lastCm=-1;
  try{window.__srvTest&&(window.__srvTest.S=S)}catch(e){}
  firstSnap=false;snapN=0;twoMin={};lastPoss=-1;rx=null;BTH.reset();
  if(cfg.clutch)say(S,cfg.clutch==='stand'?'First and goal. Keep them out for 25 seconds.':'Down four. You need a touchdown in 55 seconds.',1);
  else if(!cfg.shadow)say(S,'Welcome to '+tName(TEAMS[cfg.t[0]])+' against '+tName(TEAMS[cfg.t[1]])+'. '+team(S,1).c+' kicks off.');
  if(!raf)loop()}
 /* ---------- input ---------- */
 const KEY={};let thrHold=null;
 const kmap=e=>{const k=e.key.toLowerCase();/* shifted digits still throw */return {'!':'1','@':'2','#':'3','$':'4','%':'5'}[k]||(e.code&&/^Digit[1-5]$/.test(e.code)?e.code.slice(5):k)};let sprT=0,sprPl=null;
 const isGameKey=k=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','r','b','x','q','e','f','1','2','3','4','5','enter','tab'].includes(k);
 on(window,'keydown',e=>{if(!document.getElementById('axO')||!S)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=kmap(e);if(!isGameKey(k))return;e.preventDefault();e.stopImmediatePropagation();if(KEY[k])return;KEY[k]=1;press(k)},true);
 on(window,'keyup',e=>{const k=kmap(e);if(!KEY[k])return;KEY[k]=0;if('12345'.includes(k)&&k.length===1)release(+k-1)},true);
 on(window,'blur',()=>{for(const k in KEY)KEY[k]=0});
 /* tap / click a defender on the field to take him (my defense, pre-snap or live) */
 on(window,'pointerdown',e=>{try{if(!S||!view||panelKey||cpuOnly||e.target!==UI.cv)return;const g=S.g,pl=g.play;if(!pl||pl.k==='ko'||pl.d!==me.tm||!(g.ph==='pre'||g.ph==='live'))return;
  const car=S.B.st==='held'?S.P[S.B.c]:null;if(car&&car.tm===me.tm)return;const r=UI.cv.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;let best=-1,bd=46;
  for(let k=0;k<11;k++){const p=S.P[me.tm*11+k];if(p.st&&g.ph==='live')continue;const s=view.toScreen(p.x,1.1,p.z);if(!s.on)continue;const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=p.i}}
  if(best>=0&&best!==me.pid)ev().selp=best}catch(x){}},true);
 const ev=()=>IN.me?IN.me.ev:{};
 function press(k){const g=S.g;const E=ev();
  if(k==='shift'||k==='r'){/* sprint is a tap toggle (no holding Shift: avoids Sticky Keys and Shift+key mixups); resets every play */sprT=sprT?0:1;return}
  if(g.ph==='replay'&&(k===' '||k==='enter')){E.skip=1;return}
  if(S.cfg.lock&&g.ph==='live'&&g.play&&g.play.o===me.tm&&me.pid>=0&&S.B.c!==me.pid&&(k===' '||k==='e'||k==='c')){if(!g.play.thrown&&S.B.st==='held')E.cfb=1;return}
  if(k===' '){if(g.ph==='pre'){if(g.km&&g.km.hum&&g.play&&g.play.o===me.tm)E.kick=1;else E.snap=1}else E.spin=1}
  if(k==='enter'&&g.ph==='pre')E.snap=1;
  if(k==='b'||k==='tab')E.sw=1;if(k==='x')E.dive=1;if(k==='q')E.juke=1;if(k==='e')E.juke=-1;if(k==='f')E.stiff=1;
  if('12345'.includes(k)&&k.length===1)thrHold={r:+k-1,t:performance.now()}}
 function release(r){if(!thrHold||thrHold.r!==r)return;const pw=clamp((performance.now()-thrHold.t)/450,0,1);thrHold=null;ev().thr={r,pw:pw<0.33?0.15:pw}}
 /* touch: joystick + buttons */
 const pad=$('srPad'),padK=pad.querySelector('i');let padId=null,padV={x:0,y:0};
 if(touch){pad.style.display='block';$('srBtns').style.display='grid'}
 const padMove=e=>{const r=pad.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}padV={x:dx,y:-dy};padK.style.transform=`translate(${dx*36}px,${-(-dy)*36}px)`};
 pad.addEventListener('pointerdown',e=>{padId=e.pointerId;try{pad.setPointerCapture(e.pointerId)}catch(x){}padMove(e);e.preventDefault()});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)padMove(e)});
 const padUp=e=>{if(e.pointerId!==padId)return;padId=null;padV={x:0,y:0};padK.style.transform=''};pad.addEventListener('pointerup',padUp);pad.addEventListener('pointercancel',padUp);
 let btnSig='',sprHeld=0;const btns=$('srBtns');
 function setBtns(list){const sig=list.join('|');if(sig===btnSig)return;btnSig=sig;btns.innerHTML='';
  const slots=[null,null,null,null,null,null];/* place so the most used is bottom-right */const order=[5,4,2,3,1,0];list.slice(0,6).forEach((a,i)=>slots[order[i]]=a);
  slots.forEach(a=>{const b=document.createElement('button');if(!a){b.className='hid';btns.appendChild(b);return}const[act,lab]=a.split(':');b.textContent=lab;b.dataset.a=act;
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.classList.add('hot');const E=ev();if(act==='spr'){sprHeld=1;return}
    if(act==='juke'){E.juke=padV.x>0.2?-1:1;return}if(act==='rush'){E[['prS','prW','prR','prSp'][Math.random()*4|0]]=1;return}E[act]=1},{passive:false});
   const up=e=>{b.classList.remove('hot');if(act==='spr')sprHeld=0};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);btns.appendChild(b)})}
 /* gamepad */let gpPrev=[];
 function pollPad(){const gps=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const q of gps)if(q&&q.connected){gp=q;break}if(!gp)return null;const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);const now=gp.buttons.map((x,i)=>b(i));const edge=i=>now[i]&&!gpPrev[i];
  const g=S.g,E=ev();const qbThrow=g.ph==='live'&&g.play&&g.play.k==='pass'&&S.B.st==='held'&&S.B.c===me.pid&&S.P[me.pid].role==='QB'&&!g.play.scr;
  if(qbThrow){[0,1,2,3,5].forEach((bi,ri)=>{if(edge(bi))thrHold={r:ri,t:performance.now(),gp:bi};if(thrHold&&thrHold.gp===bi&&!now[bi]&&gpPrev[bi])release(ri)})}
  else{if(edge(0)){if(g.ph==='replay')E.skip=1;else if(g.ph==='pre'){if(g.km&&g.km.hum&&g.play.o===me.tm)E.kick=1;else E.snap=1}else E.spin=1}if(edge(1))E.sw=1;if(edge(2))E.dive=1;if(edge(3))E.stiff=1;if(edge(4))E.juke=1;if(edge(5))E.juke=-1}
  gpPrev=now;const ax=gp.axes[0]||0,ay=gp.axes[1]||0;return{x:Math.abs(ax)>0.15?ax:0,y:Math.abs(ay)>0.15?-ay:0,spr:(gp.buttons[7]&&gp.buttons[7].value>0.3)||b(10)}}
 function pollInput(){if(!S||!IN.me)return;let sx=0,sy=0;if(KEY.a||KEY.arrowleft)sx-=1;if(KEY.d||KEY.arrowright)sx+=1;if(KEY.w||KEY.arrowup)sy+=1;if(KEY.s||KEY.arrowdown)sy-=1;
  if(padId!=null){sx=padV.x;sy=padV.y}const gp=pollPad();if(gp&&(gp.x||gp.y)){sx=gp.x;sy=gp.y}
  const m=Math.hypot(sx,sy);if(m>1){sx/=m;sy/=m}
  /* screen stick -> world using the camera */const cam=view.CAM;tmpV=tmpV||new THREE.Vector3();const fx=cam.getWorldDirection(tmpV);let f=new THREE.Vector3(fx.x,0,fx.z);if(f.lengthSq()<1e-4)f.set(0,0,1);f.normalize();const rx=-f.z,rz=f.x;
  IN.me.mx=rx*sx+f.x*sy;IN.me.mz=rz*sx+f.z*sy;if(api.stick){IN.me.mx=api.stick.x;IN.me.mz=api.stick.z}IN.me.ax=sx;IN.me.spr=sprT||sprHeld||(gp&&gp.spr)?1:0}
 let tmpV=null;
 /* ---------- loop ---------- */
 let last=performance.now(),acc=0,lastCm=-1,banT=0,tickT=0,repFrame=0;const replayBuf=[];let recT=0;
 // Stop the local clock during optional walkout and coaching breaks.
 let feature=null;
 function breakFrame(dt){
  if(!intense(S)||cpuOnly||api.manual||S.g.over)return false;
  const g=S.g,home=team(S,me.tm),isHalf=g.ph==='half'||(S.cfg.rtg&&g.q>=3&&g.ph==='call');
  if(!feature&&g.ph==='dead'&&g.play?.late&&g.phT>.8&&!g.play.response){
   feature='discipline';panelKey='discipline';const pl=g.play;
   panel.innerHTML=`<div style="position:absolute;bottom:9%;left:5%;right:5%;margin:auto;max-width:490px;pointer-events:auto;color:white;background:#111d32f5;padding:16px;border-radius:14px">
    <small style="color:#ffce54">FLAG · AFTER THE WHISTLE</small><h3 style="margin:4px 0">Players are squaring up</h3>
    <p style="margin:8px 0">Officials are moving in. A second foul costs your team field position.</p>
    <button id="calm" class="srBtn" style="background:#136245">Pull them apart</button>
    <button id="rushIn" class="srBtn" style="background:#89391d">Join the scrum</button></div>`;
   const resolve=join=>{
    pl.response=join?'scrum':'calm';pl.extraFoul=join?me.tm:null;
    if(join){g.stats[me.tm].pen++;say(S,'Another flag. Unsportsmanlike conduct.',1)}
    feature=null;closePanel()
   };
   $('calm').onclick=()=>resolve(false);$('rushIn').onclick=()=>resolve(true)
  }
  if(feature==='discipline')return true;
  if(!feature&&!g.introduced){
   g.introduced=true;$('srBug').style.display='none';$('srPad').style.display='none';$('srBtns').style.display='none';feature='intro';g.walk=0;
   panelKey='walk';
   panel.innerHTML=`<div style="position:absolute;bottom:12%;left:5%;right:5%;background:#081529e8;color:white;border-left:6px solid ${home.p};padding:14px;font:900 17px system-ui;pointer-events:auto"><button class="srBtn" style="float:right;background:#314265">Skip</button><small>INSANE · GAME NIGHT</small><br>${esc(team(S,1).c)} at ${esc(team(S,0).c)}<br><small id="gateCount"></small></div>`;
   panel.querySelector('button').onclick=()=>g.walk=5
  }
  if(feature==='intro'){
   g.walk+=dt;
   if(g.walk>=5){delete g.walk;$('srBug').style.display='flex';$('srPad').style.display=touch?'block':'';$('srBtns').style.display=touch?'grid':'';feature=null;closePanel();VS.snapCam=1;return false}
   const countEl=panel.querySelector('#gateCount');if(!countEl){g.walk=6;return true}countEl.textContent=g.walk>3?'TAKE THE FIELD':Math.ceil(3-g.walk);
   VS.me=-1;view.update(S,dt,VS);view.render();bandFrame(S,dt);return true
  }
  if(!feature&&isHalf&&!g.talked){
   feature='coach';panelKey='coach';g.talked=true;
   const diff=g.sc[me.tm]-g.sc[1-me.tm],medical=(g.incidents||[]).filter(i=>i.level>=4);
   panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:590px"><div class="srHd" style="background:#102445"><h2 style="flex:1">Halftime · ${g.sc[me.tm]} – ${g.sc[1-me.tm]}</h2><button class="srBtn" id="skipTalk" style="background:#445974">Skip</button></div><div class="srScroll">
   <h3>${esc(home.c)} locker room</h3><p>${medical.length?'The captain calls everyone together for the teammates who left the game.':diff<0?'Your quarterback wants a simpler plan for the comeback.':diff>0?'The captain asks how to protect the lead.':'The defense wants a chance to swing the game.'}</p>
   <input id="teamWords" placeholder="Optional team speech" maxlength="160" style="box-sizing:border-box;width:100%;padding:12px;font-size:16px">
   <p>Choose a message and a second-half focus.</p>
   ${['Stay composed · +3 awareness','Finish drives · +3 catching and blocking','Stand together · +3 tackling and coverage','Trust the trainers · restore stamina'].map((s,i)=>`<button class="srBtn" data-talk="${i}" style="display:block;width:100%;margin:6px 0;background:#184972;white-space:normal;min-height:43px">${s}</button>`).join('')}
   <p id="reply" role="status"></p><button id="resumeTeam" class="srBtn" style="background:#176447;display:none">Start second half</button>
   <details><summary>Medical updates · fictional</summary>${caseList(g.incidents||[])}</details>${statTable(S)}</div></div></div>`;
   const finish=()=>{feature=null;if(g.ph==='half')afterHalf(S);closePanel();acc=0;VS.snapCam=1};
   $('skipTalk').onclick=finish;$('resumeTeam').onclick=finish;
   const speech=$('teamWords');speech.onkeydown=e=>e.stopPropagation();
   panel.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.talk,unit=S.ro[me.tm],keys=[['awr'],['cat','blk'],['tak','cov'],[]][i];
    for(const e of [...unit.o,...unit.d])for(const k of keys)e.r[k]=Math.min(99,e.r[k]+3);
    if(i===3)for(const p of S.P)if(p.tm===me.tm&&!p.st)p.stam=1;
    panel.querySelectorAll('[data-talk]').forEach(a=>a.disabled=true);
    speech.disabled=true;g.speech=speech.value.trim();
    $('skipTalk').textContent='Continue';
    $('reply').textContent=(speech.value.trim()?'“'+speech.value.trim()+'” — ':'')+['The captain repeats the plan. Everyone knows their assignment.','The receivers pull the line into the huddle. One drive at a time.','The defense answers in unison. No more free yards.','The trainers lead a recovery break. Injured players remain out.'][i];
    $('resumeTeam').style.display='block'
   })
  }
  if(feature==='coach'){bandFrame(S,dt);return true}
  return false
 }
 function loop(){raf=requestAnimationFrame(tick)}
 function tick(now){if(!run)return;raf=requestAnimationFrame(tick);const dt=Math.min(0.25,(now-last)/1000);last=now;if(!S||!view)return;
  if(breakFrame(dt))return;
  pollInput();
  if(api.manual){}else if(NET&&NET.client){NET.frame(dt)}else{acc+=dt*speed*hitsSlow(S);let n=0;const cap=Math.max(16,speed*2);while(acc>=DT&&n<cap){step(S,IN);acc-=DT;n++;handleEv(S.ev);if(NET&&NET.afterStep)NET.afterStep(S.ev);S.ev.length=0;if(!S)break}if(n>=cap)acc=0}
  const st=NET&&NET.client?NET.view():S;draw(st,dt)}
 function draw(st,dt){const g=st.g;me.pid=st.mePid!=null?st.mePid:me.pid;
  VS.me=cpuOnly?-1:me.pid;VS.lock=!cpuOnly&&!!S.cfg.lock;VS.side=cpuOnly?(g.play?g.play.o:0):me.tm;VS.kicker=g.km&&g.play&&g.play.o===me.tm&&!cpuOnly;
  VS.hype=Math.max(0,VS.hype-dt);
  /* replay recording */if(g.ph==='live'||g.ph==='dead'&&g.phT<1.5){recT+=dt;if(recT>=0.05){recT=0;replayBuf.push(snapFrame(st));if(replayBuf.length>170)replayBuf.shift()}}
  if(g.ph==='pre'&&replayBuf.length&&g.phT<0.2){replayBuf.length=0}
  let vs=st;if(g.ph==='replay'&&replayBuf.length){if(!VS.replay){const r=g.play&&g.play.res;VS.replay={t:0,cx:r?r.x:0,cz:r?r.z:0};VS.rA=Math.random()*6;repFrame=Math.max(0,replayBuf.length-100)}VS.replay.t+=dt;/* full speed, then slow motion for the last 1.4 s of the play */const slow=repFrame>replayBuf.length-30;repFrame=Math.min(replayBuf.length-1,repFrame+dt*20*(slow?0.42:1));const fr=replayBuf[Math.floor(repFrame)];vs={g,P:fr.P,B:fr.B};const c=fr.B.c>=0?fr.P[fr.B.c]:fr.B;VS.replay.cx=lerp(VS.replay.cx,c.x,0.08);VS.replay.cz=lerp(VS.replay.cz,c.z,0.08)}else if(VS.replay){VS.replay=null;VS.snapCam=1}
  view.update(vs,dt,VS);hud(st,dt);view.render();try{bandFrame(st,dt);BTH.tick(dt)}catch(x){console.warn(x)}}
 function snapFrame(st){return{P:st.P.map(p=>({x:p.x,z:p.z,f:p.f,st:p.st,mk:p.mk,mt:p.mt,md:p.md,an:p.an,vx:p.vx,vz:p.vz,hb:p.hb,num:p.num,tm:p.tm,pre:p.pre,cele:p.cele,big:p.big})),B:Object.assign({},st.B)}}
 /* ---------- events -> sound, banners, ticker ---------- */
 function banner(t,sub,col,ms){const b=$('srBan');b.innerHTML=esc(t)+(sub?'<small>'+esc(sub)+'</small>':'');b.style.color=col||'#fff';b.classList.add('on');banT=ms||1800}
 function handleEv(E){BTH.events(E,curSt()?.g);for(const e of E){try{boothEv(e);bandEv(e)}catch(x){console.warn(x)}try{hitsEv(e,{st:curSt(),view,VS,banner})}catch(x){console.warn(x)}switch(e.k){
  case 'whistle':AU.whistle();break;case 'snap':AU.hit();break;case 'hit':if(Math.random()<0.25)AU.hit();break;case 'tackle':AU.hit();if(S.g.play&&S.g.play.k!=='kneel')AU.roar(0);break;case 'kick':AU.kick();break;
  case 'catch':sfx('cheer');break;case 'int':{banner('INTERCEPTION','','#ff8a80');const ip=S.P[e.p];sfx(ip&&ip.tm!==myTm()?'turnover':'bigplay');sfx('roar');VS.hype=3;break}case 'sack':{banner('SACK','','#ffd54f',1400);const pl=S.g.play;sfx(pl&&pl.d===myTm()?'cheer':'groan');break}
  case 'fum':{const rp=S.P[e.p];if(e.d)sfx(rp&&rp.tm!==myTm()?'turnover':'bigplay');break}
  case 'score':{const T=TEAMS[S.cfg.t[e.t]];if(e.pts===6)banner('TOUCHDOWN',tName(T),T.s==='#ffffff'||T.s==='#111111'?'#ffe14d':T.s,2400);else if(e.pts===3)banner('FIELD GOAL IS GOOD','',  '#ffe14d');else banner('SAFETY','','#ffd54f');AU.roar(1);AU.horn();VS.hype=4;break}
  case 'fgMiss':banner('NO GOOD','','#ff8a80');break;case 'fd':if(S.g.ph!=='replay')banner('FIRST DOWN','','#ffe14d',1100);break;
  case 'flag':banner('FLAG',PEN[e.c][0],'#ffe600',1600);break;case 'qend':banner(S.g.q===2?'HALFTIME':S.g.q>=4?'END OF REGULATION':'END OF Q'+S.g.q,'','#fff',2000);break;
  case 'ot':banner('OVERTIME',S.g.ot>1?'Round '+S.g.ot:'Ball at the 25','#ffe14d',2200);break;case 'end':break;case 'replay':banner('REPLAY','','#9ad0ff',1200);break;
  case 'cm':ticker(e.s,e.big);break}}try{boothFlush()}catch(x){console.warn(x)}}
 function bandEv(e){switch(e.k){case 'score':BAND.sting(e.pts===6?'td':e.pts===3?'fg':'fd');BAND.crowd(e.pts===6?0.12:0.07,e.pts===6?2.5:1.5);break;case 'fd':BAND.sting('fd');break;
  case 'int':BAND.crowd(0.1,2);break;case 'sack':BAND.crowd(0.07,1.2);break;case 'end':BAND.crowd(0.1,3);break}}
 const tick_=$('srTick');function ticker(s,big){try{const L=api.cmLog;L.push(s);if(L.length>400)L.shift()}catch(e){}tick_.innerHTML='<i>'+(big?'BIG PLAY &middot; ':'')+'HANK</i>'+esc(s);tick_.classList.remove('cc');tick_.classList.add('on');tickT=Math.max(3,1+s.length*0.06);
  /* the voice only calls the key moments: kickoff, one result line per play, scores, turnovers, flags, halftime, final */if(big||SAY_OK.test(s))BTH.say(0,s,big)}
 const SAY_OK=/^(Welcome|Final)|kicks off|picks up|runs for|no gain|for a loss|Incomplete|TOUCHDOWN|GOOD|No good|good\.|INTERCEPT|SACK|SAFETY|Turnover on downs|Touchback|brings it back|Punt downed|takes over|Onside|recovers|Flag|declined|Holding|Offsides|False Start|Interference|Delay of Game|half|regulation|quarter|OVERTIME|overtime|tie/;
  /* ---------- stadium band + announce booth ---------- */
 const BAND=fbBand.mkBandCompat({ctx:()=>AU.ctx(),music:SRV_PREF.music!==false});try{fbBand.mute(!!AU.mute)}catch(e){}
 {const d0=BAND.dispose,m0=BAND.setMusic,c0=BAND.crowd;BAND.st.swells=0;BAND.st.chants=0;BAND.dispose=()=>{try{d0()}catch(e){}BAND.st.running=false;BAND.st.piece=''};BAND.setMusic=on=>{m0(on);if(!on){BAND.st.piece='';BAND.st.mode=''}};BAND.crowd=(l,h)=>{BAND.st.swells++;c0(l,h)}}
 /* every band / crowd one-shot goes through here (fbBand, f_band.js); band cues respect Music off, crowd cues only Sound off */
 const SFX_BAND={pregame:1,touchdown:1,firstdown:1,fieldgoal:1,bigplay:1,turnover:1,victory:1,defeat:1};
 function sfx(n){try{if(AU.mute||!unlocked)return;if(SFX_BAND[n]&&SRV_PREF.music===false)return;fbBand.play(n)}catch(e){}}
 const myTm=()=>cpuOnly?0:me.tm;let sfxKo=0,chantOn=0;
 const voiceOn=()=>SRV_PREF.voice!==false;
 const BTH=mkBooth({ctx:()=>AU.ctx(),enabled:()=>!AU.mute&&voiceOn(),onLine:it=>{const B=BOOTH[it.w];if(it.w===0){try{api.boothLog.push(B.sh+': '+it.s);if(api.boothLog.length>300)api.boothLog.shift()}catch(e){}return}tick_.innerHTML='<i>'+(it.big?'BIG PLAY &middot; ':'')+B.sh+'</i>'+esc(it.s);tick_.classList.toggle('cc',it.w===1);tick_.classList.add('on');tickT=Math.max(3.2,1+it.s.length*0.07);try{api.boothLog.push(B.sh+': '+it.s);if(api.boothLog.length>300)api.boothLog.shift()}catch(e){}}});
 let unlocked=false;const unlock=()=>{if(unlocked||AU.mute)return;const a=AU.ensure();if(!a)return;try{if(a.state!=='running')a.resume()}catch(e){}unlocked=true;BAND.ready()};
 on(window,'pointerdown',unlock,true);on(window,'keydown',unlock,true);on(window,'touchstart',unlock,true);
 /* lines: {o} offense city, {on} offense nickname, {d} defense city, {n} player number, {y} yards, {sc} score, {w} winner, {k} kicking team */
 const LN={
  open:[[0,'Good afternoon everybody, Hank Delgado here alongside Coach Ray Bodine. What a setting for college football.'],[0,'Hello again from the booth. I am Hank Delgado, and with me as always, Ray Bodine.'],[0,'Hank Delgado and Ray Bodine with you. The band is loud and this place is packed.']],
  open2:[[1,'Two proud programs, Hank. I am expecting a dogfight.'],[1,'Beautiful day for football. The band has been at it for an hour already.'],[1,'Hank, I can feel the stands shaking from up here.']],
  ko:[[0,'{k} kicks it away, and we are under way!'],[0,'Here is the boot from {k}...'],[0,'The kickoff is in the air...'],[0,'{k} sends it deep...'],[0,'Kicker approaches... and away it goes.']],
  pass:[[0,'{o} in the shotgun. Here is the snap.'],[0,'Drops back to pass...'],[0,'The snap, looking downfield...'],[0,'Snap, and he sets up to throw...'],[0,'Play action... he keeps it, looking deep.']],
  run:[[0,'Handoff to number {rb}...'],[0,'The snap, given to number {rb}...'],[0,'{o} hands it off...'],[0,'Here is the snap, and a run play.'],[0,'Number {rb} takes the handoff...']],
  punt:[[0,'{o} will punt it away. Here is the snap.'],[0,'Punter back deep...']],
  third:[[0,'Big third down coming up for {o}.'],[0,'Third and {tg}. This is the money down.'],[0,'{d} needs a stop here on third down.']],
  fourth:[[0,'Fourth down, and {o} is going for it!'],[0,'They are going for it on fourth and {tg}!']],
  big:[[1,'That is a chunk play! {y} yards and {o} is rolling.'],[1,'Look at the burst on number {n}! That is how you flip the field.'],[1,'Somebody in that {d} secondary is going to hear about that one on Monday.'],[1,'Big-time play. The {o} sideline is going crazy!'],[1,'{y} yards! You cannot give up explosive plays like that.'],[1,'That is what happens when you win the edge, Hank.']],
  gain:[[1,'Good, hard-nosed football.'],[1,'Nothing fancy, just {o} football.'],[1,'Positive yards. Coaches love that.'],[1,'He fell forward for the extra yard. Little things matter.'],[1,'Nice blocking up front on that one.'],[1,'That keeps them ahead of the chains.']],
  stuff:[[1,'The {d} front swallowed that one up.'],[1,'Nowhere to go. Credit the defensive line.'],[1,'That is a wasted down for {o}.'],[1,'Penetration! They blew that up in the backfield.']],
  inc:[[1,'Just a little off target.'],[1,'Good coverage there by {d}.'],[1,'He will want that one back.'],[1,'Tight window. Nobody home.'],[1,'You would like to see that one caught.']],
  fd:[[1,'Chains move. {o} keeps it going.'],[1,'That is a big first down.'],[1,'Moving the sticks!'],[1,'They needed that one, Hank.'],[1,'First down, and you can feel the momentum.']],
  sack:[[1,'He never had a chance! The pocket collapsed.'],[1,'That is a drive killer right there.'],[1,'Somebody missed a block and the quarterback paid for it.'],[1,'You could hear that hit from up here!'],[1,'The {d} pass rush is eating today!']],
  int:[[1,'What a read by the defense! He sat right on that route.'],[1,'Huge momentum swing in this ballgame.'],[1,'You just cannot throw that ball.'],[1,'Turnovers win games, and {d} just got a big one.'],[1,'The quarterback stared him down the whole way.']],
  td:[[1,'What a drive! You could see that one coming.'],[1,'They punched it in! Listen to that band!'],[1,'Six points! This place is coming unglued!'],[1,'That is a statement score for {o}!'],[1,'Execution, Hank. Pure execution.'],[1,'Hey, listen to those trumpets! That is college football, folks.']],
  fg:[[1,'Three points is three points. Smart football.'],[1,'Automatic! That kicker has a leg.'],[1,'Right down the middle.'],[1,'They will take the points.']],
  fgMiss:[[1,'Oh, that hurts. Points left on the field.'],[1,'Pushed it. You hate to see that.'],[1,'That kicker is going to replay that one all night.']],
  puntR:[[1,'Good hang time on that punt.'],[1,'Field position game. Nothing wrong with that.'],[1,'Flip the field and let the defense go to work.']],
  flag:[[1,'You cannot do that. Drive killer.'],[1,'Discipline, discipline. Coach will not like that.'],[1,'Yellow hanky, and that is a costly one.'],[1,'Mental mistake right there.']],
  tod:[[1,'Huge stop! The defense rose to the occasion!'],[1,'They gambled and lost. Turnover on downs.']],
  score:[[0,'That makes it {sc}.'],[0,'The score now: {sc}.'],[0,'On the scoreboard, {sc}.'],[0,'And we have {sc}.']],
  two:[[0,'We are under two minutes to go in the {hf}.'],[0,'Two minutes left in the {hf}. This is where games are won.']],
  two2:[[1,'Clock management, folks. This is where coaches earn their money.'],[1,'Every second counts now.'],[1,'Hurry-up time. Get to the line!']],
  half:[[1,'Good half of football. Adjustments in the locker room are huge now.'],[1,'{lead} has the edge at the break, but there is a lot of football left.'],[1,'Here comes the band for the halftime show. Do not go anywhere, folks.']],
  ot:[[1,'Free football! You love to see it.'],[1,'Overtime! Nobody is going home early today.']],
  end:[[1,'What a ballgame! {w} gets it done.'],[1,'That is one they will remember for a long time in {w}.'],[1,'Ring the bell, folks! {w} wins it!'],[1,'Hats off to both teams, but {w} was the better team today.']],
  tie:[[1,'Nobody wins this one, Hank. Strange way to end it.']],
  bye:[[0,'For Ray Bodine, I am Hank Delgado. Good night, everybody!'],[0,'That is all from the booth. So long, everybody!']]};
 const lnLast={};let lnPrev='';
 function line(key,vars,big){const L0=LN[key];if(!L0)return;vars=vars||{};/* only lines whose blanks we can fill */const L=L0.map((x,j)=>[x,j]).filter(([x])=>!/\{(\w+)\}/.test(x[1])||x[1].match(/\{(\w+)\}/g).every(m=>vars[m.slice(1,-1)]!=null&&vars[m.slice(1,-1)]!==''));if(!L.length)return;
  let i=Math.floor(Math.random()*L.length);if(L.length>1&&(L[i][1]===lnLast[key]||fill(L[i][0][1],vars)===lnPrev))i=(i+1)%L.length;lnLast[key]=L[i][1];const s=fill(L[i][0][1],vars);lnPrev=s;BTH.say(L[i][0][0],s,big)}
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:'');
 function bvars(st,o){const g=st.g,pl=g.play||{};const ot=o!=null?o:(pl.o!=null?pl.o:g.poss);const T=TEAMS[S.cfg.t[ot]],D=TEAMS[S.cfg.t[1-ot]];const T0=TEAMS[S.cfg.t[0]],T1=TEAMS[S.cfg.t[1]];
  const lead=g.sc[0]===g.sc[1]?'Nobody':g.sc[0]>g.sc[1]?T0.c:T1.c;const hi=g.sc[0]>=g.sc[1]?0:1;const H=hi?T1:T0,Lo=hi?T0:T1;
  return{o:T.c,on:T.n,d:D.c,k:T.c,sc:g.sc[0]===g.sc[1]?'all tied at '+g.sc[0]:H.c+' '+g.sc[hi]+', '+Lo.c+' '+g.sc[1-hi],lead,tg:g.togo,hf:g.q<=2?'half':'game'}}
 const curSt=()=>NET&&NET.client&&NET.view?NET.view():S;
 /* per-batch reaction: the most important thing that happened gets the colour man */
 let rx=null,lastKick='',firstSnap=false,bandIdx=0,snapN=0,twoMin={},lastPoss=-1;
 const react=(k,pri,extra)=>{if(!rx||pri>rx.pri)rx={k,pri,x:extra||{}}};
 function boothEv(e){const st=curSt();if(!st)return;const g=st.g,pl=g.play||{};switch(e.k){
  case 'snap':if(pl.k==='ko'){line('ko',bvars(st));break}firstSnap=true;snapN++;if(snapN%3===0)bandIdx++;break;
  case 'kick':lastKick=e.kind||'';break;
  
  case 'sack':react('sack',5);break;case 'int':react('int',6);break;case 'fd':react('fd',2);break;case 'fgMiss':react('fgMiss',5);break;
  case 'flag':react('flag',3);break;
  case 'score':react(e.pts===6?'td':e.pts===3?'fg':'tod',7,{t:e.t,pts:e.pts});break;
  case 'half':line('half',bvars(st),1);break;
  case 'ot':line('ot',bvars(st),1);break;
  case 'end':{const w=e.w;if(w<0)line('tie',{},1);else line('end',{w:TEAMS[S.cfg.t[w]].c},1);break}
  case 'cm':{const s=e.s;let m=/(?:picks up|runs for) (\d+)/.exec(s);if(m){const y=+m[1];const n=(/#(\d+)/.exec(s)||[])[1];if(y>=18){react('big',4,{y,n});BAND.crowd(0.09,1.6);sfx('bigplay')}else if(y>=4)react('gain',1,{y});else react('stuff',1)}
   else if(/no gain|for a loss/.test(s))react('stuff',1);else if(/^Incomplete|Incomplete\.$/.test(s))react('inc',1);else if(/Turnover on downs/.test(s))react('tod',5);
   else if(/Punt downed|brings it back|Touchback/.test(s)&&lastKick==='punt'){react('puntR',1);lastKick=''}
   else if(/extra point is good|two-point try is GOOD|two-point try fails|extra point is no good|Defensive two/.test(s))react('scoreline',6);break}}}
 function boothFlush(){const r=rx;rx=null;if(!r)return;const st=curSt();if(!st)return;const v=Object.assign(bvars(st,r.x.t),r.x);
  if(r.k==='scoreline'){line('score',bvars(st));return}
  /* the colour man only follows up on big moments */if(r.pri<4)return;
  if(r.k==='td'){line('td',v,1);return}if(r.k==='fg'){line('fg',v,1);return}if(r.k==='tod'&&r.x.pts===2){line('score',bvars(st));return}
  line(r.k,v,r.pri>=5)}
 /* music director: what the band plays right now */
 function bandFrame(st,dt){if(!unlocked){const a=AU.ctx();if(a&&a.state==='running'){unlocked=true;BAND.ready()}else return}
  let name='anthem',duck=1,base=0.04;
  if(st&&st.g&&panelKey!=='menu'){const g=st.g,pl=g.play||{};
   if(g.ph==='end'){const w=g.res?g.res.w:-1;name=cpuOnly||w===myTm()?'win':'defeat'}else if(g.ph==='half'||g.ph==='qend'&&g.q===2)name='half';
   else if(!firstSnap&&g.q===1&&!g.ot)name='anthem';
   else{const offT=g.ph==='call'||g.ph==='try'||pl.k==='ko'?g.poss:(pl.o!=null?pl.o:g.poss);const myT=cpuOnly?0:me.tm;
    if(offT!==lastPoss){if(lastPoss>=0&&offT===myT)bandIdx++;lastPoss=offT}
    name=offT===myT||pl.k==='ko'&&g.ph!=='live'?BN_LOOPS[bandIdx%BN_LOOPS.length]:'def'}
   duck=g.ph==='live'?0:g.ph==='pre'?0.6:g.ph==='replay'?0.6:1;base=g.ph==='end'?0.05:0.04;
   /* two-minute feel */if(!g.ot&&(g.q===2||g.q===4)&&g.clk<=120&&g.clk>1&&!twoMin[g.q]&&g.ph!=='qend'){twoMin[g.q]=1}
   /* kickoff build, 3rd/4th-down DE-FENSE chant when you defend, louder crowd in the red zone and the two-minute drill */
   if(pl.k==='ko'&&g.ph==='pre'&&sfxKo!==S){sfxKo=S;sfx('pregame')}
   const myD=pl.d===myTm()&&pl.k!=='ko'&&pl.k!=='punt'&&pl.k!=='fg';const wantCh=g.ph==='pre'&&myD&&g.down>=3&&!g.try&&!AU.mute;
   if(wantCh&&!chantOn){chantOn=1;BAND.st.chants++;try{fbBand.loop('chant')}catch(e){}}else if(!wantCh&&chantOn){chantOn=0;try{fbBand.stop('crowd')}catch(e){}}
   const rz=g.yl>=80&&g.ph!=='end',tm2=!g.ot&&(g.q===2||g.q===4)&&g.clk<=120;if(g.ph!=='end')base=rz||tm2?0.12:g.ph==='live'?0.065:0.045}
  else if(chantOn){chantOn=0;try{fbBand.stop('crowd')}catch(e){}}
  const timeout=st?.g?.ph==='dead'&&st.g.play?.inj;
  BAND.update(name,timeout?0:BTH.busy?duck*.2:duck);BAND.setBase(timeout?.009:BTH.busy?base*.42:base)}
 paintMV();
 /* menus have no render loop: keep the band + booth going there at a gentle rate */
 {const mT=setInterval(()=>{if(!run)return;if(!S||!view){try{bandFrame(null,0.25);BTH.tick(0.25)}catch(x){}}},250);offs.push(()=>clearInterval(mT))}
 /* ---------- HUD per frame ---------- */
 let bugKey='';const rcvEls=[];
 function hud(st,dt){const g=st.g;const pl=g.play||{};
  if(banT>0){banT-=dt*1000;if(banT<=0)$('srBan').classList.remove('on')}if(tickT>0){tickT-=dt;if(tickT<=0)tick_.classList.remove('on')}
  /* scorebug */const T0=TEAMS[st.cfgT?st.cfgT[0]:S.cfg.t[0]],T1=TEAMS[st.cfgT?st.cfgT[1]:S.cfg.t[1]];const yl=pl.los!=null&&g.ph!=='call'?pl.los:g.yl;
  const dd=g.ph==='try'||g.try?(g.try===2?'2-PT TRY':'PAT'):pl.k==='ko'&&(g.ph==='pre'||g.ph==='live')?'KICKOFF':pl.k==='ko'&&(g.ph==='dead'||g.ph==='replay')?(pl.res&&pl.res.why==='tb'?'TOUCHBACK':pl.res&&pl.res.why==='td'?'TOUCHDOWN':'RETURN'):ord(g.down)+' & '+(g.togo>=100-yl?'Goal':g.togo);const spot=pl.k==='ko'&&g.ph!=='call'?'':ballOn(g.poss,yl,g);
  const k=[g.sc[0],g.sc[1],g.q,Math.ceil(g.clk),dd,spot,g.poss,g.ot].join('|');
  if(k!==bugKey){bugKey=k;const tm=(T,i)=>`<div class="tm${g.poss===i?' pos':''}" style="background:${T.p};color:${lum(T.p)>0.6?'#111':'#fff'}">${logoSVG(T,26)}<span class="srAb">${T.a}</span><span class="srSc">${g.sc[i]}</span></div>`;
   $('srBug').innerHTML=tm(T0,0)+tm(T1,1)+`<div class="mid"><span>${g.ot?'OT'+(g.ot>1?g.ot:''):'Q'+Math.min(4,g.q)}</span><b>${g.ot?'--:--':fmtClk(g.clk)}</b></div><div class="dd">${esc(dd)}<small>${esc(spot)}</small></div>`}
  /* play clock */const pc=$('srPc');if(g.ph==='pre'&&pl.k!=='ko'&&pl.o===me.tm&&!cpuOnly&&!(g.km&&g.km.ph!=='aim')){const left=Math.max(0,Math.ceil(25-g.phT));pc.style.display='block';pc.textContent='Play clock '+left;pc.style.color=left<=5?'#ff8a80':'#fff'}else pc.style.display='none';
  /* receiver icons */const rl=pl.rcv||[];const showR=!cpuOnly&&g.ph==='live'&&pl.k==='pass'&&!pl.thrown&&!pl.scr&&st.B.st==='held'&&st.B.c===me.pid&&st.P[me.pid]&&st.P[me.pid].role==='QB';
  const box=$('srRcvs');while(rcvEls.length<5){const b=document.createElement('button');b.className='srRcv';const i=rcvEls.length;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();thrHold={r:i,t:performance.now()}});const up=e=>{e.preventDefault();release(i)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);box.appendChild(b);rcvEls.push(b)}
  rcvEls.pin=[];for(let i=0;i<5;i++){const b=rcvEls[i];const p=showR&&rl[i]!=null?st.P[rl[i]]:null;if(!p){b.style.display='none';continue}const s=view.toScreen(p.x,2.9,p.z);if(!s.on){b.style.display='none';continue}b.style.display='flex';{/* off-screen receiver: pin the badge to the screen edge so it can still be tapped */const W=innerWidth,H=innerHeight,ex=Math.min(W-26,Math.max(26,s.x));let ey=Math.min(H-26,Math.max(70,s.y));if(ex!==s.x||ey!==s.y){const pin=rcvEls.pin;for(let k=0;k<4&&pin.some(q=>Math.abs(q[0]-ex)<44&&Math.abs(q[1]-ey)<44);k++)ey=ey+46>H-26?ey-46:ey+46;pin.push([ex,ey])}b.style.left=ex+'px';b.style.top=ey+'px';b.style.opacity=ex!==s.x||ey!==s.y?'0.85':''}b.textContent=String(i+1);
   let sep=99;for(let j=0;j<11;j++){const q=st.P[pl.d*11+j];if(q.st)continue;sep=Math.min(sep,hyp(q.x-p.x,q.z-p.z))}b.className='srRcv '+(sep>3?'open':sep>1.6?'cov':'tight');b.style.transform=thrHold&&thrHold.r===i?'scale(1.25)':''}
  if(THR)try{THR.frame()}catch(x){console.warn(x)}
  tick_.style.visibility=panelKey&&panelKey!=='wait'?'hidden':'';/* never over the playbook or a result card */
  try{wxFrame(st,view,(!panelKey||/^(pb|wait|try|half)/.test(panelKey)))}catch(x){console.warn(x)}
  {const on=g.ph==='replay';const lb=$('srLbx');if(lb.classList.contains('on')!==on){lb.classList.toggle('on',on);if(on){const r=g.play&&g.play.res;$('srLbxS').textContent=r&&r.ri?'INTERCEPTION':r&&r.why==='td'?'TOUCHDOWN':r&&r.why==='safety'?'SAFETY':'BIG PLAY'}}
   if(on){const r=replayBuf.length?repFrame>replayBuf.length-30:0;lb.classList.toggle('slo',!!r)}}
  if(g.play!==sprPl){sprPl=g.play;sprT=0}{const se=$('srSpr');const on=!!sprT&&(g.ph==='pre'||g.ph==='live');if(se.style.display!==(on?'block':'none'))se.style.display=on?'block':'none'}
  /* kick meter */const km=g.km;const kmE=$('srKm');if(km&&km.hum&&g.ph==='pre'&&pl.o===me.tm&&!cpuOnly&&km.ph!=='go'){kmE.style.display='block';$('srKmP').style.width=(km.pw*100)+'%';$('srKmA').style.left=(50+clamp(km.ac,-1,1)*50)+'%';$('srKmL').textContent=km.ph==='aim'?(touch?'Aim with the stick, then tap KICK':'Aim with A / D, then press Space'):km.ph==='pow'?'Set the POWER':'Set the ACCURACY (stop in the green)'}else kmE.style.display='none';
  /* stamina */const sta=$('srSta');const mp=me.pid>=0&&!cpuOnly?st.P[me.pid]:null;if(mp&&g.ph==='live'&&mp.stam!=null&&mp.stam<0.99){const s=view.toScreen(mp.x,-0.2,mp.z);sta.style.display='block';sta.style.left=s.x+'px';sta.style.top=(s.y+14)+'px';sta.firstChild.style.width=(mp.stam*100)+'%'}else sta.style.display='none';
  $('srRep').style.display=g.ph==='replay'?'block':'none';
  /* context controls */ctx(st);
  panels(st);SRVX.hud(st,me,view,H,cpuOnly)}
 function ballOn(t,yl,g){yl=Math.round(yl);if(yl===50)return 'Ball on the 50';return 'Ball on '+(yl<50?TEAMS[S.cfg.t[t]].a+' ':TEAMS[S.cfg.t[1-t]].a+' ')+(yl<50?yl:100-yl)}
 function ctx(st){const g=st.g,pl=g.play||{};const mp=me.pid>=0?st.P[me.pid]:null;let L=[],hint='';
  if(cpuOnly||panelKey){L=[]}
  else if(g.ph==='replay'){L=[];hint='<b>Space</b> or the <b>SKIP</b> button skips the replay'}
  else if(g.ph==='pre'){if(g.km&&g.km.hum&&pl.o===me.tm){L=['kick:KICK'];hint='<b>A/D</b> aim &middot; <b>Space</b> power, then accuracy'}else if(pl.o===me.tm&&pl.k!=='ko'){L=['snap:SNAP'];hint='<b>Space</b> snap the ball'}else if(pl.k!=='ko'&&S.cfg.lock){L=[];hint=mp?'<b>WASD</b> move &middot; you are the '+drPosL(mp.role)+' &middot; stay on your assignment':''}else if(pl.k!=='ko'){L=['sw:SWITCH'];hint='<b>WASD</b> move your defender &middot; <b>B</b> switch &middot; stay behind the line!'+hitsHint(st.P[me.pid],1)}}
  else if(g.ph==='live'&&mp){const car=st.B.st==='held'&&st.B.c===mp.i;
   if(car&&mp.role==='QB'&&pl.k==='pass'&&!pl.thrown&&!pl.scr){L=['spr:SPRINT'];hint=touch?'<b>Pull back</b> on the right side to throw &middot; stick to scramble':'<b>1-5</b> throw (hold = bullet, tap = lob) &middot; or <b>drag back</b> with the mouse on the right side &middot; <b>WASD</b> scramble'}
   else if(!car&&(pl.k==='ko'||pl.oP&&(pl.oP.k==='punt'||pl.oP.k==='fg'))&&!(st.B.st==='held'&&st.P[st.B.c]&&st.P[st.B.c].tm!==mp.tm)){/* kick in the air / punt + FG flight / coverage before the catch: nothing to press yet */L=[];hint=''}
   else if(car){L=touch?['spr:SPRINT','juke:JUKE','dive:DIVE']:['spr:SPRINT','juke:JUKE','spin:SPIN','stiff:STIFF ARM','dive:DIVE'];hint='<b>Shift</b> / <b>R</b> sprint on/off &middot; <b>Q/E</b> juke &middot; <b>Space</b> spin &middot; <b>F</b> stiff arm &middot; <b>X</b> dive'}
   else if(S.cfg.lock&&mp.tm===pl.o){/* Prospect Path skill player without the ball: run the route (or let it run itself), call for it, then catch */const air=st.B.st==='air'&&st.B.kind==='pass';
    if(air&&st.B.tgt===mp.i){L=['spr:SPRINT','dive:CATCH'];hint='<b>X</b> dive for the catch'}else if(!pl.thrown&&st.B.st==='held'&&st.P[st.B.c]&&st.P[st.B.c].role==='QB'&&mp.role!=='QB'&&/^(RB|X|Z|S|TE)$/.test(mp.role)){L=pl.cfb&&pl.cfb.i===mp.i?['spr:SPRINT']:['spr:SPRINT','cfb:CALL FOR BALL'];hint='Stick off = run the route &middot; <b>Space</b> call for the ball when you are open'}else{L=['spr:SPRINT'];hint='<b>WASD</b> block or chase the play &middot; <b>Shift</b> sprint'}}
   else if(S.cfg.lock&&mp.tm!==pl.o){L=touch?(st.B.st==='air'&&st.B.kind==='pass'?['spr:SPRINT','spin:SWAT','dive:TACKLE']:hitsBtns(st,mp)?['spr:SPRINT','rush:RUSH MOVE','dive:TACKLE']:['spr:SPRINT','dive:TACKLE']):(hitsBtns(st,mp)||['spr:SPRINT','dive:TACKLE','hit:HIT']).concat(st.B.st==='air'?['spin:SWAT']:[]);hint='You play your position only &middot; <b>X</b> dive tackle &middot; <b>C</b> hit stick'+(st.B.st==='air'?' &middot; <b>Space</b> swat':'')}
   else if(mp.tm!==(pl.o)||st.B.st==='held'&&st.P[st.B.c]&&st.P[st.B.c].tm!==mp.tm){if(touch){/* phone: keep it to sprint + two context buttons */L=st.B.st==='air'&&st.B.kind==='pass'?['spr:SPRINT','spin:SWAT','sw:SWITCH']:hitsBtns(st,mp)?['spr:SPRINT','rush:RUSH MOVE','dive:TACKLE']:['spr:SPRINT','dive:TACKLE','sw:SWITCH']}else{L=hitsBtns(st,mp)||['spr:SPRINT','sw:SWITCH','dive:TACKLE','hit:HIT'];if(st.B.st==='air')L.push('spin:SWAT')}hint='<b>Shift</b> / <b>R</b> sprint on/off &middot; <b>B</b> switch &middot; <b>X</b> dive tackle &middot; <b>C</b> hit stick'+hitsHint(mp,0)+(st.B.st==='air'?' &middot; <b>Space</b> swat':'')}
   else{L=['spr:SPRINT','dive:DIVE'];hint='<b>X</b> diving catch'}}
  if(touch){setBtns(L);/* short first-time hints on phones: twice per situation, a few seconds each, above the ticker */
   let sk='',tx='';if(!cpuOnly&&!panelKey&&mp){if(g.ph==='pre'&&L[0]==='snap:SNAP'){sk='snap';tx='Tap SNAP to start the play'}else if(g.ph==='pre'&&L[0]==='sw:SWITCH'){sk='dpre';tx='Stick moves your defender · SWITCH changes player · stay behind the line'}
    else if(g.ph==='live'&&L.length===1&&L[0]==='spr:SPRINT'&&st.B.c===mp.i){sk='pass';tx='Pull back on the right side to throw · stick to scramble'}else if(g.ph==='live'&&L.includes('juke:JUKE')){sk='car';tx='SPRINT for speed · JUKE to dodge · DIVE for extra yards'}
    else if(g.ph==='live'&&L.includes('dive:TACKLE')){sk='def';tx='TACKLE near the carrier · SWITCH to change player'}}
   tHint(sk,tx,g.play)}
  else{const h=$('srHint');if(hint&&!panelKey){h.style.display='block';h.innerHTML=hint}else h.style.display='none'}
  btns.style.display=touch&&!panelKey?'grid':'none';pad.style.display=touch&&!panelKey?'block':'none'}
 let thEl=null,thK='',thP=null,thT=0;const thN=(()=>{try{return JSON.parse(localStorage.getItem('sr_thint')||'{}')||{}}catch(e){return{}}})();
 function tHint(sk,tx,play){if(!thEl){thEl=document.createElement('div');thEl.id='srTHint';thEl.className='srTHint';$('srHint').parentNode.appendChild(thEl)}
  if(sk&&(sk!==thK||play!==thP)){thK=sk;thP=play;thT=0;if((thN[sk]||0)<2){thN[sk]=(thN[sk]||0)+1;try{localStorage.setItem('sr_thint',JSON.stringify(thN))}catch(e){}thT=performance.now()}}
  const on=!!sk&&sk===thK&&thT&&performance.now()-thT<5000;if(on&&thEl.textContent!==tx)thEl.textContent=tx;thEl.classList.toggle('on',on)}
 /* ---------- panels: playbook, try choice, halftime, final ---------- */
 let pbTab='all',pbPick=null;
 function panels(st){const g=st.g;let want='';
  if(cpuOnly){want=g.ph==='end'?'end':''}
  else if(g.ph==='call'&&me.cap!==0&&!(st.picked&&st.picked[me.tm])&&!(NET&&NET.lp===g.cn)&&!(S&&!NET&&g.pick[me.tm]))want='pb'+(g.poss===me.tm?'o':'d')+g.down+'-'+g.try;
  else if(g.ph==='call')want='wait';
  else if(g.ph==='try'&&g.poss===me.tm)want='try';else if(g.ph==='half')want='half';else if(g.ph==='end')want='end';
  if(want==='wait'){const w=panel.querySelector('#srWaitC');if(w)w.textContent='('+Math.max(0,Math.ceil(g.pc+5))+')'}
  if(panelKey==='menu'||panelKey==='help')return;if(want===panelKey)return;panelKey=want;if(!want){panel.innerHTML='';return}
  if(want==='wait'){panel.innerHTML=`<div style="position:absolute;left:50%;top:70px;transform:translateX(-50%);background:rgba(10,14,28,.85);border-radius:12px;padding:8px 16px;font:900 15px Nunito;white-space:nowrap">Waiting for ${NET&&NET.peerName?esc(NET.peerName):'the other coach'} to pick a play <span id="srWaitC"></span></div>`;return}
  if(want.startsWith('pb'))return playbook(st,g.poss===me.tm);
  if(want==='try'){panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:420px"><div class="srHd" style="background:#1f3b73"><h2>Touchdown! Now the try.</h2></div><div class="srScroll" style="display:flex;flex-direction:column;gap:8px"><button class="srBtn" id="srT1" style="background:#2e9d4f">Kick the extra point (1)</button><button class="srBtn" id="srT2" style="background:#c62828"${g.ot>=2?'':''}>Go for two (2)</button>${g.ot>=2?'<div style="font:700 12px Nunito;color:#5a6274">Overtime rule: you must go for two.</div>':''}</div></div></div>`;
   const t1=$('srT1');if(g.ot>=2){t1.disabled=true;t1.style.opacity=.4}t1.onclick=()=>{ev().tryc=1};$('srT2').onclick=()=>{ev().tryc=2};return}
  if(want==='half'){panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:560px"><div class="srHd" style="background:#1f3b73"><h2 style="flex:1">Halftime</h2><button class="srBtn" id="srCont" style="background:#2e9d4f;min-height:40px">Start 2nd half</button></div><div class="srScroll">${statTable(st)}<div style="font:700 12.5px Nunito;color:#5a6274;margin-top:6px">The band takes the field. Second half starts in a few seconds.</div></div></div></div>`;$('srCont').onclick=()=>{ev().cont=1};return}
  if(want==='end'&&S.cfg.hook&&S.cfg.hook.end){try{S.cfg.hook.end(st,panel,api)}catch(x){console.warn(x)}return}
  if(want==='end'){const w=g.res?g.res.w:-1;const T=w>=0?TEAMS[S.cfg.t[w]]:null;const mine=w===me.tm;
   panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:600px"><div class="srHd" style="background:${T?T.p:'#333'}"><div style="flex:1"><h2>${T?esc(tName(T))+' win!':'It ends in a tie'}</h2><div style="font:800 13px Nunito;opacity:.9">${cpuOnly?'Final':mine?'Great game, coach.':w<0?'':'Tough loss. Run it back?'}</div></div></div>
   <div class="srScroll">${g.incidents?.length?`<details><summary>Medical updates · fictional</summary>${caseList(g.incidents)}</details>`:''}<div style="display:flex;justify-content:center;align-items:center;gap:18px;font:900 40px 'Baloo 2',Nunito">${logoSVG(TEAMS[S.cfg.t[0]],56)}<span>${g.sc[0]} - ${g.sc[1]}</span>${logoSVG(TEAMS[S.cfg.t[1]],56)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px"><button class="srBtn" id="srRe" style="background:#2e9d4f;flex:1">${NET?(NET.rm[0]?'Waiting for '+esc(NET.peerName||'your friend')+'...':NET.rm[1]?'Accept rematch':'Rematch'):'Play again'}</button>${NET?'':'<button class="srBtn" id="srNew" style="flex:1">New teams</button>'}<button class="srBtn" id="srEx" style="background:#6b7280;flex:1">Exit</button></div>${statTable(st)}</div></div></div>`;
   $('srRe').onclick=()=>{if(NET&&NET.rematch){NET.rematch();return}newGame({clutch:S.cfg.clutch,t:S.cfg.t.slice(),qlen:S.cfg.qlen,diff:S.cfg.diff,ro:S.cfg.ro,wx:S.cfg.wx})};const nb=$('srNew');if(nb)nb.onclick=()=>{panelKey='';S=null;setupMenu()};$('srEx').onclick=()=>UI.x.click();return}}
 function statTable(st){const s=st.g.stats;const row=(n,a,b)=>`<tr><td style="text-align:right;padding:3px 10px;font-weight:900">${a}</td><td style="text-align:center;color:#5a6274;padding:3px 8px">${n}</td><td style="padding:3px 10px;font-weight:900">${b}</td></tr>`;const T0=TEAMS[S.cfg.t[0]],T1=TEAMS[S.cfg.t[1]];
  const q=i=>s[i].pts.map((v,j)=>j<4||st.g.ot>0?v:null).filter(v=>v!=null).join(' &middot; ');
  return `<table style="margin:8px auto 0;border-collapse:collapse;font:700 14px Nunito"><tr><td style="text-align:right;padding:3px 10px;color:${T0.p};font-weight:900">${T0.a}</td><td></td><td style="padding:3px 10px;color:${T1.p};font-weight:900">${T1.a}</td></tr>${row('By quarter',q(0),q(1))}${row('Passing yards',s[0].py,s[1].py)}${row('Completions',s[0].cmp+'/'+s[0].att,s[1].cmp+'/'+s[1].att)}${row('Rushing yards',s[0].ry,s[1].ry)}${row('First downs',s[0].fd,s[1].fd)}${row('Turnovers',s[0].to,s[1].to)}${row('Sacks',s[0].skD||0,s[1].skD||0)}${row('Penalties',s[0].pen,s[1].pen)}</table>`}
 function playbook(st,off){const g=st.g;const T=TEAMS[S.cfg.t[me.tm]];const list=off?PLAYS_O.filter(p=>!p.remote&&legalO(S,p.id)&&!(g.try&&(p.k==='fg'||p.k==='kneel'))):PLAYS_D;
  const tabs=off?[['all','All'],['run','Run'],['pass','Pass'],['st','Special']]:[['all','All']];if(!tabs.some(t=>t[0]===pbTab))pbTab='all';
  const sel=p=>pbTab==='all'||pbTab==='st'&&(p.k==='fg'||p.k==='punt'||p.k==='kneel')||p.k===pbTab;
  const yl=g.yl;const sit=g.try?(g.try===2?'Two-point try from the 3':'Try'):ord(g.down)+' & '+(g.togo>=100-yl?'Goal':g.togo)+' &middot; '+esc(ballOn(g.poss,yl,g));
  const cuts=(g.quickCuts||[]).filter(Boolean).length;
  const deficit=g.sc[1-me.tm]-g.sc[me.tm];
  const late=g.q===4&&g.clk<=60&&!g.ot;
  let hint='',target='';
  if(off&&!g.try&&!S.cfg.net&&!S.cfg.multi){
   if(cuts>=2&&S.cfg.diff>0){
    target=g.togo>8?'postcorner':'curlflat';
    hint='Slants on '+cuts+' of your last '+g.quickCuts.length+' calls. They’re shading inside. '+(target==='postcorner'?'Try the corner route in Post Corner.':'Look for the back outside on Curl Flats.')
   }else if(late&&deficit>=4&&deficit<=8){
    target=g.yl>=85?'smash':'postcorner';
    hint='You need a touchdown. '+(g.yl>=85?'On Smash, look for the corner behind the hitch.':'Use the sideline on Post Corner to stop the clock.')
   }else if(g.down===4&&g.togo===1&&g.yl>=50){
    target='sneak';hint='One yard to go. A QB sneak hits the line before the linebackers can close.'
   }else if(g.yl>=90){
    target='smash';hint='Short field. On Smash, take the hitch if the corner drops back.'
   }
  }
  const card=p=>{const tag=off?(p.k==='run'?['RUN','#c62828']:p.k==='pass'?(p.r&&(p.r.X==='go'||p.r.X==='post')?['DEEP','#6a1b9a']:['PASS','#1565c0']):['SPECIAL','#455a64']):((p.a&&Object.values(p.a).filter(a=>a[0]==='rush').length>0)?['BLITZ','#c62828']:/Man|Cover 1|Cover 0/.test(p.n)?['MAN','#ef6c00']:['ZONE','#1565c0']);
   return `<button class="srCard" ${p.id===target?'style="border-color:#0f8560;background:#eafff5"':""} data-p="${p.id}"><div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b>${esc(p.n)}</b><em style="background:${tag[1]}">${tag[0]}</em></div>${rteSVG(p,!off)}<span>${esc(off?(FORMS[p.f]?FORMS[p.f].n+'. ':'')+p.d:p.d)}</span></button>`};
  panel.innerHTML=`<div class="srPan"><div class="srBox"><div class="srHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-35)})"><div style="flex:1;min-width:0"><h2>${off?'Call your play':'Call your defense'}</h2><div style="font:800 12.5px Nunito;opacity:.92">${sit}</div></div><div class="srTabs" id="srTabs">${tabs.map(t=>`<button data-tab="${t[0]}" class="${t[0]===pbTab?'on':''}">${t[1]}</button>`).join('')}</div></div>
   <div class="srScroll">${hint?`<div id="srTip" style="padding:7px 10px;margin-bottom:6px;border-radius:8px;background:#123844;color:white;font:700 13px Nunito"><b style="color:#85f1bb">SIDELINE</b> · ${hint}</div>`:""}<div class="srGrid">${list.filter(sel).map(card).join('')}</div></div></div></div>`;
  panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{pbTab=b.dataset.tab;panelKey='';});
  panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ev().pick=b.dataset.p;panel.innerHTML='';panelKey='picked';if(NET&&NET.pick)NET.pick(b.dataset.p)});
  try{pdDecorate(panel,{off,ev,hold:()=>{panelKey='help'},release:()=>{panel.innerHTML='';panelKey=''},toast:s=>banner(s,'','#ffe14d',1500)})}catch(x){console.warn(x)}}
 function showHelp(){if(feature)return;const inG=!!S&&panelKey!=='menu'&&!S.cfg.net&&!cpuOnly&&S.g.ph!=='end'&&!S.g.over;
  const switchable=inG&&!S.cfg.multi&&!S.cfg.lock&&!S.g.ot&&(!S.cfg.rtg||S.cfg.rtg.free&&!S.cfg.rtg.done);
  const offense=switchable&&S.cfg.rtg?.side==='o';
  panelKey='help';panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:640px"><div class="srHd" style="background:#1f3b73"><h2 style="flex:1">Controls</h2><button class="srBtn" id="srHX" style="min-height:38px">Close</button></div><div class="srScroll" style="font:700 14px/1.6 Nunito">
  <b>Keyboard</b>: WASD move &middot; Shift or R: tap to turn sprint on / off (stamina; it turns off every play) &middot; Space snap / spin / kick &middot; Q / E juke left / right &middot; F stiff arm &middot; X dive or dive tackle &middot; B switch to the defender nearest the ball &middot; 1-5 throw to a receiver (hold for a bullet, tap for a lob).<br>
  <b>Controller</b>: left stick move &middot; RT sprint &middot; A snap / spin / kick &middot; B switch &middot; X dive &middot; Y stiff arm &middot; LB / RB juke &middot; as the QB, A B X Y RB throw to receivers 1-5.<br>
  <b>Phone</b>: left stick to move, buttons on the right change with the situation. Tap a receiver icon to throw, hold it for a bullet.<br>
  <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="srVoice" ${voiceOn()?'checked':''}> AI announcer for key plays</label>
  ${switchable?`<button class="srBtn" id="srPlayOffense" style="background:#106244;margin-top:12px;width:100%">${offense?'Return to Full Game':'Play All Offense'}</button>
  <div style="font:700 12px Nunito;color:#5a6274;margin-top:4px">${offense?'Control both sides again.':'Play your offensive drives and simulate defense for this game.'}</div>`:''}
  ${inG?'<button class="srBtn" id="srSS" style="background:#6a1b9a;margin-top:12px;width:100%">Super sim to the final</button><div style="font:700 12px Nunito;color:#5a6274;margin-top:4px">Simulates the rest of this game in an instant.</div>':''}</div></div></div>`;
  if(inG&&!S.cfg.multi){
   const profile={career:[crLoad,crSave],dynasty:[dyLoad,dySave],season:[seaLoad,seaSave]}[S.cfg.hook?.kind];
   bindDifficulty(panel,{diff:S.cfg.diff},({diff})=>{
    S.cfg.diff=diff;
    if(profile){const saved=profile[0]();if(saved){saved.diff=diff;profile[1](saved)}}
   },profile?profile[0]:()=>S.cfg,true)
  }
  if($('srPlayOffense'))$('srPlayOffense').onclick=()=>{
   $('srHX').click();
   if(offense){S.cfg.rtg=null;return}
   const g=S.g,tm=me.tm,R=rtgModeCfg('o',tm,S.cfg.qlen);
   R.quick=true;
   R.dr=Math.min(R.n-1,Math.floor(rtgFrac(S)*R.n));
   const kickoff=g.ph==='pre'&&g.play?.k==='ko';
   R.started=true;S.cfg.rtg=R;
   if(kickoff&&g.poss!==tm){
    g.km=null;Object.assign(g,{poss:tm,yl:25,down:1,togo:10,hash:0,run:false});
    startCall(S)
   }else if(kickoff||(['pre','call'].includes(g.ph)&&g.poss!==tm)){
    g.km=null;rtgIntercept(S,kickoff?'ko':'call')
   }else if(g.poss===tm&&!g.try&&g.play?.k!=='ko'){
    R.cur={yl:g.yl,cn:g.cn||0,sc:g.sc.slice(),f:rtgFrac(S)}
   }
  };
  if($('srSS'))$('srSS').onclick=()=>{panel.innerHTML='';panelKey='';rtgSuperSim(S,me.tm)};
  $('srHX').onclick=()=>{panel.innerHTML='';panelKey=''};$('srVoice').onchange=e=>{SRV_PREF.voice=e.target.checked;savePref();if(!SRV_PREF.voice)BTH.cancel();paintMV()}}
 /* ---------- test hooks ---------- */
 const api={get S(){return S},set S(v){S=v},newGame,get view(){return view},IN,get me(){return me},VS,get NET(){return NET},banner,
  say:s=>{if(!S)return;const n=S.ev.length;say(S,s,1);const ne=S.ev.splice(n);handleEv(ne);if(NET&&NET.host&&NET.evBuf)NET.evBuf.push(...ne)},
  netHostGame:c=>newGame({t:c.t,qlen:c.qlen,seed:c.seed,diff:1,peer:c.peers?0:1,peers:c.peers,multi:c.multi,ro:c.ro}),netClientGame:c=>newGame({t:c.t,qlen:c.qlen,seed:c.seed,meTm:c.meTm,shadow:1,ro:c.ro,cap:c.cap,multi:c.multi}),
  netTakeover:()=>{if(!S)return;S.cfg.hum=[me];S.cfg.net=0;delete S.mePid;S.picked=null;NET=null;const g=S.g;if(['pre','live','dead','replay','call'].includes(g.ph)){if(g.play&&g.play.k==='ko')setupKick(S,'ko',g.play.o,g.play.los);else startCall(S)}panelKey=''},
  netLocal:c=>{NET=null;newGame(c)},netClear:()=>{NET=null},NETis:n=>NET===n,netOn:()=>!!NET,netRm:()=>{panelKey=''},cmLog:[],boothLog:[],band:BAND,booth:BTH,setSpeed:v=>{speed=v},draw,handleEv,closePanel,get panelKey(){return panelKey},set panelKey(v){panelKey=v},UI,setupMenu,
  fast:(sec)=>{const n=Math.round(sec/DT);for(let i=0;i<n&&!S.g.over;i++){step(S,IN);handleEv(S.ev);S.ev.length=0}},
  step:()=>{step(S,IN);handleEv(S.ev);S.ev.length=0},manual:false,
  run:(sec,ph)=>{const n=Math.round(sec/DT);for(let i=0;i<n;i++){step(S,IN);handleEv(S.ev);S.ev.length=0;if(ph&&ph.includes(S.g.ph))break;if(S.g.over&&!(ph&&ph.includes('end')))break}draw(S,0.016);return S.g.ph},
  stage:(o)=>{/* force a situation, then go to play calling */const g=S.g;Object.assign(g,{poss:o.poss!=null?o.poss:g.poss,yl:o.yl!=null?o.yl:g.yl,down:o.down||1,togo:o.togo||10,try:o.try||0,hash:0});if(o.q)g.q=o.q;if(o.clk!=null)g.clk=o.clk;if(o.sc)g.sc=o.sc.slice();startCall(S)},
  force:S_=>Object.assign(S.force,S_),fns:{step,newSim,startCall,pickPlay,beginPlay,snap,throwBall,endPlay,afterPlay,TEAMS,PLAYS_O,PLAYS_D}};
 api.thr=()=>THR;window.__srvTest=api;SRV_LIVE.api=api;
 if(window.THREE)start();else if(window.__load3)window.__load3(()=>{if(run)start()});else{UI.ld.textContent='3D engine missing'}
 on(window,'resize',()=>{try{view&&view.resize()}catch(e){}});
 return api}
function shade(hex,p){const c=new THREE.Color(hex);const f=1+p/100;c.r=clamp(c.r*f,0,1);c.g=clamp(c.g*f,0,1);c.b=clamp(c.b*f,0,1);return '#'+c.getHexString()}
function lum(hex){const c=parseInt(hex.slice(1),16);const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;return 0.299*r+0.587*g+0.114*b}
window.__saturdayRivals=saturdayRivals;SRV.TEAMS=TEAMS;SRV.BOWLS=BOWLS;window.__srvData=SRV;
/* ===== DRAFT: star-rated college prospects + snake draft (vs CPU, or online PvP with the host as the authority) =====
   Ratings become the sim's per-player r{} (speed, agility, strength, catching, throw power/accuracy, tackling, coverage, kick power, durability).
   Also here: injuries (host-authoritative, state lives in S.g so snapshots carry it) and in-game name/star tags. */
const SRVX={};
const DR_POS=['QB','RB','WR','TE','OL','DL','LB','CB','S','K'];
const DR_NEED={QB:1,RB:1,WR:3,TE:1,OL:2,DL:2,LB:1,CB:2,S:1,K:1};/* 15 picks a side */
const DR_STT=[5,4,3,2,4,3,5,2,1,3,4];
const DR_AK=['spd','str','agi','cat','thp','tha','tak','blk','cov','kpw','dur'];
const DR_AN={spd:'SPD',str:'STR',agi:'AGI',cat:'CTH',thp:'THP',tha:'ACC',tak:'TAK',blk:'BLK',cov:'COV',kpw:'KPW',dur:'DUR'};
const DR_PROF={/* spd str agi cat thp tha tak blk cov kpw dur */
 QB:[.55,.4,.55,.3,1,1,.1,.15,.1,.1,.6],RB:[.95,.7,1,.7,.1,.1,.3,.55,.2,.1,.7],WR:[1,.35,.95,1,.1,.1,.25,.3,.25,.1,.6],TE:[.7,.8,.6,.9,.1,.1,.35,.85,.2,.1,.75],
 OL:[.25,1,.35,.1,.05,.05,.35,1,.1,.05,.85],DL:[.5,1,.5,.1,.05,.05,.9,.3,.15,.05,.8],LB:[.75,.8,.7,.45,.05,.05,1,.35,.7,.05,.75],CB:[1,.35,1,.6,.05,.05,.65,.2,1,.05,.6],
 S:[.9,.55,.85,.6,.05,.05,.9,.25,.9,.05,.7],K:[.3,.3,.3,.15,.2,.35,.1,.05,.05,1,.8]};
const DR_KEY={QB:['tha','thp','agi','spd'],RB:['spd','agi','str','cat'],WR:['spd','cat','agi','str'],TE:['cat','blk','str','spd'],OL:['blk','str','agi','spd'],DL:['str','tak','spd','agi'],
 LB:['tak','cov','spd','str'],CB:['cov','spd','agi','cat'],S:['cov','tak','spd','agi'],K:['kpw','tha','str','spd']};
const DR_SLOT={QB:['QB'],RB:['RB'],WR:['X','Z','S'],TE:['TE'],OL:['LT','RT'],DL:['DEL','DER'],LB:['LBM'],CB:['CBL','CBR'],S:['FS'],K:['K']};
const DR_DEPTH={LG:'OL',C:'OL',RG:'OL',DTL:'DL',DTR:'DL',LBW:'LB',LBS:'LB',SS:'S',P:'K'};
const DR_ROLEPOS={QB:'QB',RB:'RB',X:'WR',Z:'WR',S:'WR',TE:'TE',LT:'OL',LG:'OL',C:'OL',RG:'OL',RT:'OL',DEL:'DL',DTL:'DL',DTR:'DL',DER:'DL',LBW:'LB',LBM:'LB',LBS:'LB',CBL:'CB',CBR:'CB',FS:'S',SS:'S',K:'K',P:'K'};
const DR_BENCH={QB:'QB',RB:'RB',WR:'X',TE:'TE',OL:'LG',DL:'DTL',LB:'LBW',CB:'CBL',S:'SS'};
const DR_FN=['Amari','Bryce','Cash','Deacon','Elijah','Fletcher','Gavin','Hezekiah','Ike','Jamarion','Kade','Lennox','Micah','Nash','Omari','Pierce','Reggie','Santana','Titus','Uriah','Vance','Wes','Xavier','Yusuf','Zion','Ace','Beau','Cyrus','Dax','Emeka','Fabian','Gage','Hollis','Jace','Kobe','Lamar','Moses','Niko','Otis','Pharaoh','Ramon','Silas','Teddy','Ulysses','Vic','Wyatt','Kenji','Mateo','Sione','Tavita','Dante','Malik','Tyson','Brody','Caleb','Jalen','Marcus','Trey','Devon','Isaiah','Colt','Zeke','Rashad','Bo','Quincy','Landon','Darius','Keegan','Tavian','Rowan','Jaxon','Andre','Kendall','Micah','Reggie','Silas','Tobias','Xavier','Amari','Bryce','Corbin','Desmond','Emmett','Gideon','Hollis','Javon','Kobe','Lamar','Nico','Omar','Percy','Ronnie','Shane','Theo','Wade'];
const DR_LN=['Abernathy','Boone','Castillo','Drummond','Ellison','Fontenot','Galloway','Hatcher','Ingram','Jefferson','Kincaid','Lockhart','McCallister','Nwosu','Okafor','Pemberton','Quarles','Redd','Strickland','Thibodeaux','Underwood','Vaughn','Wainwright','Yates','Zamora','Akins','Broussard','Coffey','Delacroix','Escobar','Faulk','Gentry','Haywood','Iverson','Jeter','Kaufusi','Lusk','Maddox','Nakamura','Ortega','Pickens','Rutledge','Sapolu','Tuitele','Upshaw','Vickers','Whitlock','Youngblood','Zeller','Fuimaono','Rivers','Holloway','Kingsley','Barrow','Whitfield','Crane','Dalton','Fairchild','Granger','Hargrove','Ivey','Jessup','Kessler','Langford','Mercer','Northcutt','Oakes','Pruitt','Quarles','Redd','Stroud','Thornton','Underhill','Vance','Waverly','Yancey','Ashby','Blackwell','Calloway','Dupree','Ellery','Fontaine','Gaines','Hightower','Ingram','Jolly','Keel','Lockett','Mabry','Nettles','Overby','Pettway','Rucker','Sallee','Tolliver','Upchurch','Vickers','Winslow','Yarbrough','Ziegler'];
function drOvr(pos,a){const k=DR_KEY[pos],w=[.36,.3,.2,.14];let s=0;k.forEach((q,i)=>s+=a[q]*w[i]);return Math.round(s)}
/* recruit classes: each draft (by seed) gets a different class flavour, same on both screens online */
const DR_CLASSES=[
 {n:'Balanced Class',d:'A little bit of everything',w:[5,18,37,30,10],b:{}},
 {n:'Speed Demons',d:'Burners everywhere: fast WRs, RBs and DBs',w:[5,18,37,30,10],b:{spd:5,agi:3,str:-3},pp:{WR:1,RB:1,CB:1}},
 {n:'Gunslinger Year',d:'Deep, loaded QB class with big arms',w:[5,18,37,30,10],b:{thp:5,tha:3},pp:{QB:2,WR:1}},
 {n:'Trench Warfare',d:'Huge, strong linemen on both sides',w:[5,18,37,30,10],b:{str:5,blk:4,spd:-3},pp:{OL:2,DL:2}},
 {n:'No Fly Zone',d:'Lockdown corners and ballhawk safeties',w:[5,18,37,30,10],b:{cov:5,cat:2},pp:{CB:2,S:1}},
 {n:'Golden Generation',d:'Rare loaded class: more 4 and 5 stars',w:[9,25,36,23,7],b:{}},
 {n:'Thin Class',d:'Weak year: stars are scarce, find the sleepers',w:[3,13,36,35,13],b:{}},
 {n:'Hit Squad',d:'Big hitters: linebackers and safeties who tackle',w:[5,18,37,30,10],b:{tak:5,str:3,cov:-2},pp:{LB:2,S:1,DL:1}},
 {n:'Playmakers',d:'Sure hands and route runners',w:[5,18,37,30,10],b:{cat:5,agi:3},pp:{WR:2,TE:1}},
 {n:'Iron Men',d:'Tough, durable workhorses',w:[5,18,37,30,10],b:{dur:7,str:2},pp:{RB:1,LB:1}}];
let DR_CB={};
function drClassOf(seed){return DR_CLASSES[Math.abs(seed|0)%DR_CLASSES.length]}
function drMk(pos,st,rng,used){const pr=DR_PROF[pos];const hi=52+st*9;const a={};
 DR_AK.forEach((k,i)=>{const lo=28+rng()*14;a[k]=Math.round(clamp(lo+(hi-lo)*pr[i]+(rng()-.5)*6+(pr[i]>0.35?(DR_CB[k]||0):0),20,99))});
 let nm,g=0;do{nm=DR_FN[(rng()*DR_FN.length)|0]+' '+DR_LN[(rng()*DR_LN.length)|0];g++}while(used[nm]&&g<60);used[nm]=1;
 return{nm,pos,st,a,ovr:drOvr(pos,a)}}
/* ---------- big pool (250) with believable star spread + seeded looks ---------- */
const DR_POOLN={QB:18,RB:22,WR:40,TE:16,OL:42,DL:37,LB:25,CB:28,S:16,K:6};/* 250 prospects */
function drStarsFor(n,rng,cw,ex){/* ~5% 5*, 18% 4*, 37% 3*, 30% 2*, 10% 1*; every position has at least one 5* and one 2* */const out=[5,2];for(let e=0;e<(ex||0);e++)out.push(rng()<.5?5:4);const w=cw||[5,18,37,30,10];const W=[[5,w[0]],[4,w[1]],[3,w[2]],[2,w[3]],[1,w[4]]];
 while(out.length<n){let x=rng()*100;for(const [s,w] of W){x-=w;if(x<=0){out.push(s);break}}if(x>0)out.push(3)}return out.slice(0,n)}
// Use fixed program order and roster order for shared network pick IDs.
function drCollegePool(){
 const pool=[];
 for(const t of FT_TEAMS){
  if(!window.cfbRosters?.[t.espn])continue;
  for(const p of ftRoster(t,1).players){
   const pos=['DE','DT'].includes(p.pos)?'DL':p.pos;
   if(p.fill||!DR_POS.includes(pos))continue;
   const r=p.r,rate=x=>clamp(Math.round(x),1,99);
   const a={spd:rate((r.spd-3.7)/.058),agi:rate((r.acc-.5)/.0058),str:r.str,cat:r.cat,tha:r.thr,
    thp:rate((r.thr+p.ovr)/2),tak:r.tak,cov:r.cov,blk:r.blk,kpw:pos==='K'?p.ovr:35,dur:80};
   pool.push({nm:p.name,school:t.city,search:(p.name+' '+t.city+' '+t.nick+' '+t.abbr).toLowerCase(),num:p.num,pos,a,st:p.stars,ovr:p.ovr})
  }
 }
 return pool
}
function drPool(seed,cu,college){const rng=mkRng(seed*7+13);const used={},pool=college?drCollegePool():[];const CL=drClassOf(seed);DR_CB=CL.b||{};
 if(!college)for(const pos of DR_POS){const st=drStarsFor(DR_POOLN[pos],rng,CL.w,(CL.pp||{})[pos]||0);for(let i=0;i<st.length;i++){const p=drMk(pos,st[i],rng,used);const role=DR_SLOT[pos][0];
  pool.push(p)}}
 if(Array.isArray(cu)&&typeof cpProspect==='function')for(const w of cu){const q=cpProspect(w);if(q)pool.push(q)}
 // Keep the real attributes out of every pre-draft scouting calculation.
 pool.push({nm:'Cardboard',pos:'QB',st:1,ovr:1,cardboard:true,a:Object.fromEntries(DR_AK.map(k=>[k,1]))});
 DR_CB={};pool.sort((a,b)=>b.st-a.st||b.ovr-a.ovr);pool.forEach((p,i)=>{p.id=i;if(!p.cu)p.look=typeof gearProspectLook==='function'?gearProspectLook(seed+'-'+i):null;if(college)Object.defineProperty(p,"sc",{get(){return this._report||(this._report=drScout(this))}});else p.sc=drScout(p)});return pool}
/* ---------- scouting: every number comes from the same formulas the sim runs ---------- */
const DR_E3=(()=>{/* E|gauss| for the sim's gauss() = (u1+u2+u3-1.5)*1.4, exact by integration */let s=0;const N=60;for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let k=0;k<N;k++)s+=Math.abs((i+j+k+1.5)/N-1.5);return s/(N*N*N)*1.4})();
function drSprint(r,hb){/* the exact physics loop for a player you steer with sprint held, starting from a standstill on fresh legs (hb: carrying the ball = 0.9x) */let v=0,x=0,st=1,t=0,top=0,t40=0;const a=13*r.acc*DT;
 for(let i=0;i<1800&&!t40;i++){const tgt=r.spd*(0.72+0.28*st)*(hb?0.9:1)*(st>0.05?1:0.8);st=Math.max(0,st-DT*0.16);v=v<tgt?Math.min(tgt,v+a):Math.max(tgt,v-a);const x0=x;x+=v*DT;t+=DT;top=Math.max(top,v);if(x>=40)t40=t-DT+(40-x0)/(x-x0)*DT}
 return{top:+top.toFixed(2),t40:+t40.toFixed(2)}}
function drCatchOpen(r){return clamp(r.cat/100*0.89,0,1)}
function drCatchCont(r){/* drill: receiver at the spot, an 80-coverage defender 0.6 yd away, ball thrown from 10+ yd */const cov=80,dd=0.6,dre=1.2;const ip=0.14*(cov/100);const ct=(1-dd/dre)*(cov/100)*0.7*catF({r});
 return{p:(1-ip)*clamp(drCatchOpen(r)-ct,0,1),int:ip}}
function drMiss(r,D){return (1-r.thr/100)*D*0.09*0.6*DR_E3}
function drFgRange(r){const kf=kpF({r});let best=0;for(let d=15;d<=80;d++)if(fgNeed(d,kf)<1)best=d;return best}
function drTackle(r){/* head-on vs an average ball carrier (elusiveness 70, strength 60) */return clamp(0.86+(r.tak-80)/150-(70-60)/260-0,0,0.97)}
function drScout(p){const r=drSimR(p),a=p.a,pos=p.pos;const sp=drSprint(r),spB=drSprint(r,1);const L=[],S=[],W=[];const key=DR_KEY[pos];
 const n={top:sp.top,t40:sp.t40,topB:spB.top,t40B:spB.t40,catchOpen:+(drCatchOpen(r)*100).toFixed(1),catchCont:+(drCatchCont(r).p*100).toFixed(1),miss20:+drMiss(r,20).toFixed(2),maxThrow:Math.round(thpMax({r})),ballSpd:+((14+12*0.7)*thpF({r})).toFixed(1),fg:drFgRange(r),tackle:+(drTackle(r)*100).toFixed(0),juke:+(0.45*agT({r})*100).toFixed(0)};
 L.push(`Speed ${a.spd}: in-game 40-yard dash ${n.t40}s, top speed ${n.top} yd/s (${n.t40B}s / ${n.topB} yd/s with the ball).`);
 if(a.spd>=92)S.push('Elite speed');else if(a.spd>=85)S.push('Fast');else if(a.spd<=55&&pos!=='OL'&&pos!=='K')W.push('Slow');
 if(a.agi>=88){S.push('Shifty');L.push(`Agility ${a.agi}: a juke leaves tacklers only ${n.juke}% of their normal tackle chance.`)}else if(a.agi<=55&&/RB|WR|CB|S/.test(pos))W.push('Stiff hips');
 if(/WR|TE|RB/.test(pos)||a.cat>=80){L.push(`Catching ${a.cat}: catches ${n.catchOpen}% when open, ${n.catchCont}% contested vs an average corner.`);if(a.cat>=88)S.push('Sure hands');else if(a.cat<=60&&/WR|TE|RB/.test(pos))W.push('Hands of stone')}
 if(pos==='QB'){L.push(`Accuracy ${a.tha}: misses his spot by ${n.miss20} yd on average on a clean 20-yard throw.`);L.push(`Arm ${a.thp}: max throw ${n.maxThrow} yd, ball speed ${n.ballSpd} yd/s on a normal throw.`);
  if(a.tha>=90)S.push('Pinpoint');else if(a.tha<=70)W.push('Scattershot');if(a.thp>=90)S.push('Cannon arm');else if(a.thp<=65)W.push('Noodle arm')}
 if(/DL|LB|CB|S/.test(pos)){L.push(`Tackling ${a.tak}: wraps up an average back ${n.tackle}% of the time head-on.`);if(a.tak>=88)S.push('Big hitter');else if(a.tak<=60)W.push('Misses tackles')}
 if(/CB|S|LB/.test(pos)){L.push(`Coverage ${a.cov}: reacts ${Math.round((0.15+(1-a.cov/100)*0.9)*100)/100}s after the receiver breaks in man.`);if(a.cov>=88)S.push('Lockdown');else if(a.cov<=60)W.push('Gets lost in coverage')}
 if(/OL|TE/.test(pos)){L.push(`Blocking ${a.blk}, strength ${a.str}.`);if(a.blk>=88)S.push('Road grader');else if(a.blk<=60&&pos==='OL')W.push('Leaky blocker')}
 if(pos==='DL'){if(a.str>=88)S.push('Bull rusher');L.push(`Strength ${a.str}: sheds blocks ${(a.str>=80?'quickly':'slowly')} (shed rate grows with STR vs the blocker's BLK).`)}
 if(pos==='K'){L.push(`Kick power ${a.kpw}: field goals good from up to ${n.fg} yd with a full swing.`);if(a.kpw>=88)S.push('Big leg');else if(a.kpw<=62)W.push('Short leg')}
 if(a.dur>=85)S.push('Iron man');else if(a.dur<=50)W.push('Injury prone');L.push(`Durability ${a.dur}.`);
 return{n,L,S,W}}
const DR_N=Object.values(DR_NEED).reduce((a,b)=>a+b,0)*2;
function drTurn(k){const r=Math.floor(k/2);return r%2===0?k%2:1-k%2}
function newDraft(seed,cu,college=false){cu=Array.isArray(cu)&&cu.length?cu:null;const own=[];for(let k=0;k<DR_N;k++)own.push(drTurn(k));return{seed,cu,college,pool:drPool(seed,cu,college),picks:[],ptm:{},own,via:[],pvia:{},auto:[],dl:0,done:false,offer:null,oid:0,log:[]}}
const drOn=D=>D.own[D.picks.length];
function drMine(D,t){return D.picks.filter(id=>D.ptm[id]===t).map(id=>D.pool[id])}
function drNeeds(D,t){const n=Object.assign({},DR_NEED);drMine(D,t).forEach(p=>n[p.pos]--);return n}
/* a team may take one extra player per position (he goes to the bench and backs up the starters) */
function drCan(D,t,id){const p=D.pool[id];return !!p&&!D.done&&!D.offer&&drOn(D)===t&&D.picks.indexOf(id)<0&&drNeeds(D,t)[p.pos]>(p.pos==='K'?0:-1)}
function drBest(D,t){const n=drNeeds(D,t);let best=-1,bs=-1;const left=D.picks.length;
 for(const p of D.pool){if(D.picks.indexOf(p.id)>=0||n[p.pos]<=(p.pos==='K'?0:-1))continue;let s=p.ovr+p.st*4+(n[p.pos]>0?60:0);if(p.pos==='K'&&left<DR_N-6)s*=0.7;if(s>bs){bs=s;best=p.id}}return best}
function drApply(D,id,auto){if(id<0||D.done)return;const k=D.picks.length,t=D.own[k];D.picks.push(id);D.ptm[id]=t;if(D.via[k])D.pvia[id]=1;if(auto)D.auto.push(k);if(D.picks.length>=DR_N)D.done=true}
/* ---------- trades: future picks and drafted players ---------- */
function drFut(D,t){const r=[];for(let k=D.picks.length;k<DR_N;k++)if(D.own[k]===t)r.push(k);return r}
const drPickV=k=>125*Math.pow(0.955,k);
const drPlV=p=>p.st*16+p.ovr*0.4;
function drVal(D,o){let v=0;(o.picks||[]).forEach(k=>v+=drPickV(k));(o.pl||[]).forEach(id=>v+=drPlV(D.pool[id]));return v}
function drTradeOk(D,of){if(!of||D.done||D.offer)return false;const f=of.from,t=1-f,G=of.give||{},R=of.get||{};const fut=k=>k>=D.picks.length&&k<DR_N;
 const ok=(o,tm)=>(o.picks||[]).every(k=>fut(k)&&D.own[k]===tm)&&(o.pl||[]).every(id=>D.picks.indexOf(id)>=0&&D.ptm[id]===tm);
 const n=(G.picks||[]).length+(G.pl||[]).length,m=(R.picks||[]).length+(R.pl||[]).length;return (f===0||f===1)&&n>0&&m>0&&n<=6&&m<=6&&ok(G,f)&&ok(R,t)}
function drTradeApply(D,of){const f=of.from,t=1-f;(of.give.picks||[]).forEach(k=>{D.own[k]=t;D.via[k]=1});(of.get.picks||[]).forEach(k=>{D.own[k]=f;D.via[k]=1});
 (of.give.pl||[]).forEach(id=>{D.ptm[id]=t;D.pvia[id]=1});(of.get.pl||[]).forEach(id=>{D.ptm[id]=f;D.pvia[id]=1});D.log.push(of)}
const drCpuOk=(D,of)=>drVal(D,of.give)>=drVal(D,of.get)*0.98;/* the CPU (receiver) takes fair-or-better deals */
function drOfferTxt(D,o,names){const a=[...(o.picks||[]).map(k=>'pick #'+(k+1)),...(o.pl||[]).map(id=>D.pool[id].st+'\u2605 '+D.pool[id].pos+' '+D.pool[id].nm)];return a.join(', ')||'nothing'}
/* ---------- ratings -> sim ---------- */
function drSimR(p){const a=p.a;return{spd:+(3.7+a.spd*0.058).toFixed(2),acc:+(0.5+a.agi*0.0058).toFixed(3),str:a.str,cat:a.cat,thr:a.tha,tak:a.tak,cov:a.cov,blk:a.blk,awr:Math.min(99,48+p.st*9),elu:a.agi,thp:a.thp,agi:a.agi,kpw:a.kpw,dur:a.dur,swg:p.swg!=null?p.swg:30+((((p.id|0)*53+(p.st|0)*17)%66)+66)%66}}
function drNum(role,rng,used){const nr=ROLE_NUM[role]||[1,99];let n,g=0;do{n=nr[0]+Math.floor(rng()*(nr[1]-nr[0]+1));g++}while(used[n]&&g<60);if(used[n]){for(n=1;used[n];n++);}used[n]=1;return n}
function drRoster(D,t){const rng=mkRng(D.seed*13+t*101+7);const used={};const mine=drMine(D,t).slice().sort((a,b)=>Number(!!b.cardboard)-Number(!!a.cardboard)||b.ovr-a.ovr);const by={};const extra={};
 const ent=(p,role)=>({num:drNum(role,rng,used),r:p.cardboard?{...drSimR(p),cardboard:true,spd:14,acc:1.65,agi:100,elu:100,thr:100,thp:100,str:94,awr:99,dur:99,cat:99}:drSimR(p),role,nm:p.nm,sr:p.st,pos:p.pos,ovr:p.ovr,dr:p.id!=null?1:0,via:p.id!=null&&D.pvia[p.id]?1:0,plk:p.look||undefined,cu:p.cu?1:undefined});
 const dn={};D.pool.forEach(p=>dn[p.nm]=1);
 for(const pos of DR_POS){const L=mine.filter(p=>p.pos===pos);DR_SLOT[pos].forEach((role,i)=>{by[role]=L[i]||drMk(pos,2,rng,dn)});if(L.length>DR_SLOT[pos].length)extra[pos]=L[DR_SLOT[pos].length]}
 for(const role in DR_DEPTH){const d=drMk(DR_DEPTH[role],2,rng,dn);by[role]=d}
 const o=OKEYS.map(k=>ent(by[k],k)),d=DKEYS.map(k=>ent(by[k],k));
 const b=Object.keys(DR_BENCH).map(pos=>Object.assign(ent(extra[pos]||drMk(pos,2,rng,dn),DR_BENCH[pos]),{bench:1}));
 return{o,d,k:ent(by.K,'K'),p:ent(by.P,'P'),b}}
function drRosters(D){return[drRoster(D,0),drRoster(D,1)]}
function drTeamOvr(ro){const all=[...ro.o,...ro.d,ro.k];let s=0,w=0;all.forEach(e=>{const k=e.dr?1.4:1;s+=e.ovr*k;w+=k});return Math.round(s/w)}
/* ---------- sim helpers used by c_step / d_ai / e_rules (neutral when a roster has no drafted attributes) ---------- */
function thpF(p){if(p?.r?.cardboard)return 1.55;const v=p&&p.r&&p.r.thp;return v?0.82+v*0.0025:1}
function thpMax(p){if(p?.r?.cardboard)return 110;const v=p&&p.r&&p.r.thp;return v?30+v*0.38:99}
function kpF(p){const v=p&&p.r&&p.r.kpw;return v?0.86+v*0.0016:1}
function agF(p){const v=p&&p.r&&p.r.agi;return v?0.8+v*0.0025:1}
function agT(p){const v=p&&p.r&&p.r.agi;return v?clamp(1.25-(v-50)*0.0092,0.75,1.35):1}
function catF(p){const v=p&&p.r&&p.r.agi&&p.r.cat;return v?1.35-v*0.0045:1}
/* AI level for the CPU players around a human: in PvP (or with cfg.mates) both humans' teammates play at the Hard CPU level */
function mateLv(S,tm){return isHum(S,tm)?(S.cfg.net||S.cfg.mates?2:-1):S.cfg.diff}
function dF(S,tm,arr){const l=mateLv(S,tm);return l<0?1:arr[l]}
const drMap=new WeakMap();
function drFind(S,tm,num,player){const ro=S&&S.ro&&S.ro[tm];if(!ro)return null;let m=drMap.get(ro);if(!m){m={};[...ro.o,...ro.d,ro.k,ro.p,...(ro.b||[])].forEach(e=>{if(e){m[e.num]=e;if(e.ftId)m["id:"+e.ftId]=e;m[e.num+":"+e.role]=e}});drMap.set(ro,m)}return (player&&(m["id:"+player.ftId]||m[num+":"+player.role]))||m[num]||null}
function pN(S,p){if(!p)return '#?';const e=drFind(S,p.tm,p.num,p);return e&&e.nm?e.nm:'#'+p.num}
/* ---------- injuries ---------- */
const INJ_L=['ankle','shoulder','knee','hamstring','wrist','ribs'];
// Solo broadcast stories stay separate from published roster data.
function intense(S){return S.cfg.diff===4&&!S.cfg.net&&!S.cfg.multi}
const incidentTypes=[
 'Jammed finger|Bruised ribs|Ankle sprain|Muscle cramps|Wind knocked out|Shoulder strain|Hamstring tightness|Turf burn|Bruised thigh|Hyperextended elbow',
 'Pulled hamstring|High ankle sprain|Separated shoulder|Concussion protocol|Broken finger|Wrist sprain|Hip pointer|Calf strain|Knee sprain|Broken nose',
 'Torn ACL|Torn MCL|Achilles rupture|Broken collarbone|Broken arm|Broken leg|Dislocated shoulder|Torn meniscus|Multiple rib fractures|Pectoral tear|Dislocated knee|Severe concussion',
 'Multiple knee ligament tears|Compound fracture|Neck fracture|Skull fracture|Collapsed lung|Concussion with loss of consciousness|Multiple fractures|Internal organ injury|Spinal fracture|Internal bleeding',
 'Cardiac arrest · resuscitated|Traumatic brain injury|Brain swelling|Spinal cord injury|Respiratory distress|Critical internal bleeding|Severe spinal trauma|Multiple injuries requiring intensive care'
].map(row=>row.split('|'));
const recoveryNotes=['Temporary paralysis · rehabilitation','Permanent paralysis · medical retirement','Partial loss of movement · rehabilitation','Nerve damage · specialist care','Prolonged unconsciousness · monitoring','Respiratory failure · emergency care','Extended intensive care','Multiple operations planned','Permanent mobility impairment','Neurological injury · medical retirement'];
function caseReport(S,emergency,r){
 const g=S.g,level=emergency?4:r<.42?0:r<.74?1:r<.94?2:3;
 const group=incidentTypes[level],idx=emergency?((S.seed>>>0)+(g.emergencyCount||0))%group.length:Math.floor(S.rng()*group.length);
 let follow=['Cleared after evaluation','Further evaluation','Specialist assessment','Hospital treatment','Stable after emergency care'][level];
 if(emergency){
  const outcomes=[[6],[4,9],[4,6],[0,1,2,3,8],[5],[7],[0,1,2,8],[6,7]][idx];
  follow=recoveryNotes[outcomes[Math.floor(S.rng()*outcomes.length)]]
 }
 const sev=level===0?'sh':level===1&&[5,6,7].includes(idx)?'q':'g';
 return {level:level+1,lbl:group[idx],sev,follow,quarter:g.q}
}
function caseHistory(item){
 try{
  const key='srv_medical_v1',rows=JSON.parse(localStorage.getItem(key)||'[]');
  localStorage.setItem(key,JSON.stringify([item,...rows].slice(0,40)))
 }catch(e){}
}
function caseList(rows){
 return rows.map(i=>'<div style="padding:9px 0;border-bottom:1px solid #bbc9d7"><b>Q'+i.quarter+' · '+esc(i.team)+' · '+esc(i.lbl)+'</b><br>'+esc(i.follow)+'</div>').join('')||'No incidents recorded.'
}
// Save sports-story absences by roster slot, never as medical facts about named athletes.
// Expire the slot adjustment when a new class/year begins.
function seasonStamp(s){return s.ph!=null&&typeof s.ph==='number'&&s.wk!=null?'path-'+s.ph:'year-'+s.yr}
function injuryWeek(s){return s.wk??s.w??0}
function rehabList(s){
 const week=injuryWeek(s);
 return (s.rehab||[]).filter(i=>i.year===seasonStamp(s)&&i.until>=week)
}
function saveRecovery(s,S){
 const rows=rehabList(s),week=injuryWeek(s);
 for(const a of S.g.incidents||[]){
  if(a.side!==0||a.level<2)continue;
  const duration=a.level>=4||/retirement/.test(a.follow)?99:a.level===3?4:1;
  if(rows.some(i=>i.slot===a.slot&&i.unit===a.unit&&i.until>week))continue;
  rows.push({...a,year:seasonStamp(s),since:week,until:week+duration+1})
 }
 s.rehab=rows
}
function applyRecovery(S,rows){
 if(!intense(S)||!S.cfg.inj||!rows?.length)return;
 for(const i of rows){
  const line=S.ro[0][i.unit],e=line?.[i.slot];
  if(!e||e.cu||e.bench)continue;
  const bench=injBench(S,0),j=bench.findIndex(b=>b.pos===(e.pos||DR_ROLEPOS[e.role]));
  if(j<0)continue;
  line[i.slot]={...bench.splice(j,1)[0],role:e.role};
  drMap.delete(S.ro[0])
 }
}
function recoveryCard(s){
 const list=rehabList(s),w=injuryWeek(s);
 if(!list.length)return '';
 return '<details style="margin:6px 0;background:#edf3fa;padding:10px;border-radius:9px;color:#172c46"><summary style="cursor:pointer;font-weight:900">Team recovery · '+list.length+' updates</summary><small>Fictional Insane stories · Backups play when available</small>'+list.map(i=>{
  const left=i.until-w,label=left===0?'Cleared to return':i.until-i.since>50?'Out for the year':left===1?'Rehab · final week':'Rehab · '+left+' weeks remaining';
  return '<p><b>'+esc(i.role)+' · '+esc(i.lbl)+'</b><br>'+esc(i.follow)+' · '+label+'</p>'
 }).join('')+'</details>'
}
const INJ_SEV={sh:'shaken up',q:'out for the quarter',g:'out for the game'};
function injBench(S,tm){const ro=S.ro[tm];if(ro.b)return ro.b;/* stock rosters: make a 2nd string once (host only) */const T=team(S,tm);const rng=mkRng(S.seed*3+tm*17+1);const used={};[...ro.o,...ro.d,ro.k,ro.p].forEach(e=>used[e.num]=1);
 const tr=T.r.map(v=>v-9);ro.b=Object.keys(DR_BENCH).map(pos=>{const e=mkPlayerR(DR_BENCH[pos],tr,rng,used);e.bench=1;e.pos=pos;return e});drMap.delete(ro);return ro.b}
function injSlot(S,p){const ro=S.ro[p.tm],who=drFind(S,p.tm,p.num,p);for(const sl of ['o','d']){const k=ro[sl].indexOf(who);if(k>=0)return{sl,k,e:ro[sl][k]}}if(ro.k===who)return{sl:'k',k:0,e:ro.k};if(ro.p===who)return{sl:'p',k:0,e:ro.p};return null}
function injHit(S,q,c,impact){/* q tackled c */const g=S.g;(S.tkLog=S.tkLog||[]).push({p:q.i,h:S.cfg.hum.map(h=>h.bot?-1:h.pid)});if(S.tkLog.length>80)S.tkLog.shift();if(S.cfg.inj===0||!g.play||g.play.k==='kneel')return;
 const pw=(impact??hyp(q.vx-c.vx,q.vz-c.vz))+(q.mv&&q.mv.k==='dive'?2:0);const f=S.force.inj;
 if(pw>14&&!f&&!g.play.bigHit){g.play.bigHit=1;say(S,'Stopped by '+pN(S,q)+'.',1);evt(S,'bighit',{p:q.i})}
 // Space fictional emergencies across eligible tackles. Protect locked career roles.
 let who=c;const dur=c.r?.dur||70;
 const active=g.inj||[];
 const special=S.cfg.diff===4&&!S.cfg.net&&!S.cfg.multi&&!f;
 let emergency=false;
 if(special){
  const count=g.emergencyCount||0;
  const hits=g.emergencyHits=(g.emergencyHits||0)+1;
  if(count<3&&hits>=(count===0?2:count===1?3:8)){
   emergency=hits>=(count===0?3:count===1?5:13)||S.rng()<clamp(.16+pw*.034,.2,.72)
  }
 }
 let ch=f||emergency?1:Math.max(0,pw-(special?5:7))*(special?.014:.0075)*(1.6-dur/100);
 if(emergency){
  const slot=injSlot(S,c);
  if(!slot||active.filter(x=>x.tm===c.tm).length>=4||active.some(x=>x.tm===c.tm&&x.sl===slot.sl&&x.k===slot.k)||
    (S.cfg.lock&&S.cfg.lock.side===slot.sl&&S.cfg.lock.k===slot.k&&c.tm===S.cfg.hum[0]?.tm))who=q
 }
 if(!f&&active.filter(x=>x.tm===who.tm).length>=(special?4:2))ch=0;
 if(!(S.rng()<ch))return;S.force.inj=null;const sl=injSlot(S,who);if(!sl)return;
 if(!f&&(active.some(x=>x.tm===who.tm&&x.sl===sl.sl&&x.k===sl.k)||sl.sl==='p'||sl.sl==='k'||(S.cfg.lock&&S.cfg.lock.side===sl.sl&&S.cfg.lock.k===sl.k&&who.tm===S.cfg.hum[0]?.tm)))return;
 const bench=injBench(S,who.tm);const pos=sl.e.pos||DR_ROLEPOS[sl.e.role]||DR_ROLEPOS[OKEYS[sl.k]];let bi=bench.findIndex(e=>(e.pos||DR_ROLEPOS[e.role])===(pos==='K'?'P':pos));if(bi<0)bi=bench.findIndex(e=>!e.inj);if(bi<0&&sl.sl!=='k'&&sl.sl!=='p')return;
 const r=S.rng(),entry=special?caseReport(S,emergency,r):null;
 const sev=entry?.sev||f?.sev||(r<.62?'sh':r<.9?'q':'g'),lbl=entry?.lbl||INJ_L[(S.rng()*INJ_L.length)|0];
 if(entry){entry.unit=sl.sl;entry.side=who.tm;entry.slot=sl.k;entry.role=sl.e.role;entry.team=team(S,who.tm).a;(g.incidents=g.incidents||[]).push(entry);if(!S.cfg.fast&&S.cfg.hum.length)caseHistory(entry)}
 const I={tm:who.tm,sl:sl.sl,k:sl.k,num:sl.e.num,emergency,seated:!!entry&&['High ankle sprain','Knee sprain','Pulled hamstring'].includes(lbl),nm:entry?"Player":pN(S,who),lbl,sev,cn:g.cn|0,q:g.q,back:sev==='sh'?(g.cn|0)+(f&&f.plays?f.plays:3):0,bn:-1};
 if(bi>=0&&sl.sl!=='k'&&sl.sl!=='p'){const sub=bench.splice(bi,1)[0];I.bn=sub.num;I.e=sl.e;S.ro[who.tm][sl.sl][sl.k]=Object.assign({},sub,{role:sl.e.role})}else I.e=sl.e;
 (g.inj=g.inj||[]).push(I);g.play.inj=1;who.dn=Math.max(who.dn,4);
 drMap.delete(S.ro[who.tm]);
 if(emergency){
  g.emergencyHits=0;g.emergencyCount=(g.emergencyCount||0)+1;g.play.medical=lbl;g.play.patient=who.i;
  who.dn=Math.max(who.dn,8);
  say(S,'Medical timeout. Emergency personnel are on the field.',1);
  evt(S,'inj',{tm:who.tm,num:I.num});return
 }
 say(S,'Injury timeout. The training staff is checking on '+I.nm+'.',1);
 say(S,I.nm+' ('+lbl+') is '+INJ_SEV[sev]+(I.bn>=0?'. '+pN(S,{tm:who.tm,num:I.bn})+' comes in.':'.'));evt(S,'inj',{tm:who.tm,num:I.num})}
function injTick(S){/* before each play: players whose time is up come back */const g=S.g;if(!g.inj||!g.inj.length)return;
 for(const I of g.inj){if(I.ret)continue;const up=I.sev==='sh'?(g.cn|0)>=I.back:I.sev==='q'?g.q>I.q:false;if(!up)continue;I.ret=1;
  const ro=S.ro[I.tm];if(I.bn>=0){const cur=ro[I.sl][I.k];ro[I.sl][I.k]=I.e;const b=ro.b||(ro.b=[]);const sub=Object.assign({},cur);sub.role=DR_BENCH[sub.pos]||sub.role;b.push(sub);drMap.delete(ro)}
  say(S,I.nm+' is back in the game.')}
 g.inj=g.inj.filter(I=>!I.ret)}
const drStars=(n,sz)=>`<span class="drSt" style="${sz?'font-size:'+sz+'px':''}">${'\u2605'.repeat(n)}<i>${'\u2605'.repeat(5-n)}</i></span>`;
/* ---------- UI ---------- */
const DR_CSS=`.drBox{max-width:1000px!important}.drHd{flex-wrap:wrap;row-gap:4px}
.drTurn{font:900 13px Nunito;padding:4px 10px;border-radius:999px;background:#ffffff22;white-space:nowrap}.drTurn.me{background:#ffd21a;color:#1d2433}
.drClk{font:900 26px 'Baloo 2',Nunito;min-width:54px;text-align:center;background:#0006;border-radius:10px;padding:0 8px;line-height:38px}.drClk.lo{color:#ff8a80}
.drBody{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:10px;min-height:0;flex:1;overflow:hidden;padding:8px 10px 10px}
.drL{display:flex;flex-direction:column;min-height:0;min-width:0}.drF{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}
.drF button{min-height:32px;border:0;border-radius:8px;padding:0 9px;font:900 12px Nunito;background:#e8ecf3;color:#1d2433}.drF button.on{background:#1d2433;color:#fff}.drF button em{font-style:normal;opacity:.6;font-size:10px;margin-left:2px}
.drList{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:6px;align-content:start;padding:2px;-webkit-overflow-scrolling:touch;min-height:0;flex:1}
#srv:has(#drPan) .srTop,#srv:has(#drOvwPan) .srTop,#srv:has(#lmPan) .srTop,#srv:has(#cpPan) .srTop{display:none}
.drList{grid-auto-rows:max-content}.drC{height:auto;min-height:max-content;justify-content:flex-start;cursor:pointer;border:2px solid #dfe4ee;border-radius:12px;background:#fff;padding:6px 8px;text-align:left;color:#1d2433;display:flex;flex-direction:column;gap:2px;cursor:pointer;font:700 11px Nunito;min-width:0}
.drC:not([disabled]):hover{border-color:#1f3b73;box-shadow:0 2px 0 #1f3b73}.drC[disabled]{cursor:default;opacity:.6}.drC.nd{opacity:.3}
.drC .t{display:flex;align-items:center;gap:5px}.drC .t b{font:900 13.5px Nunito;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.drPos{font:900 10.5px Nunito;color:#fff;background:#1f3b73;border-radius:5px;padding:1px 5px}.drOv{font:900 15px 'Baloo 2',Nunito;color:#1d2433}
.drSt{color:#f5a400;letter-spacing:1px;font-size:13px;line-height:1;white-space:nowrap}.drSt i{color:#d5dae3;font-style:normal}
.drBar{display:grid;grid-template-columns:28px 1fr 20px;align-items:center;gap:4px;font:800 9.5px Nunito;color:#5a6274}.drBar s{display:block;height:6px;border-radius:3px;background:#e8ecf3;overflow:hidden;text-decoration:none}.drBar s i{display:block;height:100%;border-radius:3px}
.drR{overflow:auto;display:flex;flex-direction:column;gap:8px;min-height:0}.drTm{border-radius:12px;background:#f3f5f9;padding:6px 8px}.drTm.on{box-shadow:0 0 0 3px #ffd21a}
.drTm h4{margin:0 0 4px;display:flex;align-items:center;gap:6px;font:900 13px Nunito}.drTm h4 img{width:26px;height:26px}.drTm h4 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.drSl{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:4px;align-items:center;font:800 11px Nunito;padding:1px 0;color:#1d2433}.drSl em{font-style:normal;font:900 9.5px Nunito;color:#5a6274}.drSl b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.drSl.op b{color:#9aa3b5;font-weight:700}
.drOvw{display:grid;grid-template-columns:1fr 1fr;gap:10px}.drOvw>div{border-radius:14px;background:#f3f5f9;padding:8px 10px;min-width:0}.drOvH{display:flex;align-items:center;gap:8px}.drOvH img{width:52px;height:52px}
.drBig{margin-left:auto;font:900 34px 'Baloo 2',Nunito;line-height:1;text-align:center}.drBig small{display:block;font:900 10px Nunito;color:#5a6274;letter-spacing:1px}
.drTag{position:absolute;transform:translate(-50%,-100%);background:rgba(10,14,28,.82);color:#fff;border-radius:8px;padding:2px 7px;font:900 11.5px Nunito;white-space:nowrap;pointer-events:none;display:none}.drTag .drSt i{color:#ffffff44}
.drRep{position:absolute;left:50%;top:94px;transform:translateX(-50%);background:rgba(10,14,28,.85);color:#fff;border-radius:8px;padding:3px 10px;font:900 13px Nunito;white-space:nowrap;display:none;pointer-events:none}
.drInj{position:absolute;left:12px;bottom:12px;background:rgba(10,14,28,.82);color:#fff;border-radius:10px;padding:5px 9px;font:800 11.5px Nunito;display:none;pointer-events:none;max-width:46vw}.drInj b{color:#ff8a80}
.injI{display:inline-block;width:14px;height:14px;line-height:14px;text-align:center;border-radius:3px;background:#e53935;color:#fff;font:900 12px Arial;margin-right:3px;vertical-align:-2px}
.drVia{font:900 8.5px Nunito;color:#fff;background:#ef6c00;border-radius:4px;padding:0 4px;vertical-align:1px;white-space:nowrap}
.drStrip{display:flex;gap:4px;overflow-x:auto;padding:6px 10px 0;flex-shrink:0}.drPk{font:900 11px Nunito;background:#e8ecf3;color:#1d2433;border-radius:7px;padding:3px 7px;white-space:nowrap}.drPk.me{background:#dbe7ff}.drPk.now{box-shadow:0 0 0 2px #ffd21a}
.drMod{position:absolute;inset:0;background:rgba(6,10,22,.6);display:flex;align-items:center;justify-content:center;padding:10px;z-index:5}.drModB{background:#fff;border-radius:14px;max-width:760px;width:100%;max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px #0008}
.drModH{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1f3b73;color:#fff;font:900 15px Nunito}.drModF{display:flex;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid #e8ecf3;font:800 12px Nunito;flex-wrap:wrap}
.drTbG{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;overflow:auto;min-height:0}.drTbC h5{margin:0 0 4px;font:900 13px Nunito}.drTbL{display:flex;flex-direction:column;gap:3px}
.drTbI{border:2px solid #dfe4ee;background:#fff;border-radius:8px;min-height:30px;text-align:left;font:800 11.5px Nunito;color:#1d2433;padding:2px 6px;display:flex;align-items:center;gap:4px}.drTbI.on{border-color:#2e9d4f;background:#e4f5e8}
.drNote{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#1d2433;color:#fff;border-radius:10px;padding:6px 12px;font:900 13px Nunito;z-index:4;pointer-events:none}
.drBox{position:relative}
.drCt{display:flex;gap:6px;align-items:flex-start}.drPor{width:44px;height:44px;flex:none;border-radius:10px;overflow:hidden;background:#e8ecf3}.drPor>*{width:44px!important;height:44px!important;display:block}.drPorB{width:96px;height:96px;margin:0 auto;border-radius:14px;overflow:hidden;background:#e8ecf3}.drPorB>*{width:96px!important;height:96px!important;display:block}
.drIni{display:flex;align-items:center;justify-content:center;font:900 16px Nunito;color:#fff;text-shadow:0 1px 2px #0006;width:100%;height:100%}.drPorB .drIni{font-size:30px}
.drCi{flex:1;min-width:0}.drC2{display:flex;justify-content:space-between;align-items:center}.drC2 small{font:800 9.5px Nunito;color:#5a6274}.drTgs{display:flex;gap:3px;flex-wrap:wrap;min-height:14px}.drTg{font:900 8.5px Nunito;border-radius:4px;padding:0 4px;line-height:14px}.drTg.g{background:#dff3e4;color:#1b6b33}.drTg.r{background:#fde2e2;color:#a32020}
.drPickB{margin-top:3px;min-height:28px;border:0;border-radius:8px;background:#2e9d4f;color:#fff;font:900 12px Nunito;cursor:pointer}.drPickB[disabled]{background:#c9ced8;cursor:default}
.drF input{min-height:32px;border:2px solid #dfe4ee;border-radius:8px;padding:0 8px;font:800 12px Nunito;flex:1;min-width:110px;max-width:240px}.drF select{min-height:32px;border:2px solid #dfe4ee;border-radius:8px;font:800 12px Nunito;padding:0 4px}.drCnt{font:800 11px Nunito;color:#5a6274;align-self:center}
.drScB{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;padding:10px;overflow:auto;min-height:0}.drRep2{margin:6px 0;padding-left:18px;font:700 12.5px/1.45 Nunito;color:#1d2433}.drAll{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}
@media (max-width:560px),(max-height:460px){.drScB{grid-template-columns:110px minmax(0,1fr)}.drPorB{width:72px;height:72px}.drPorB>*{width:72px!important;height:72px!important}}
@media (max-width:760px){.drBody{grid-template-columns:minmax(0,1fr) 150px;gap:6px;padding:6px}.drList{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.drSl{grid-template-columns:24px minmax(0,1fr);font-size:10px}.drR .drSl .drSt{display:none}.drTm h4{font-size:11px}.drClk{font-size:20px;line-height:30px}.drOvw{grid-template-columns:1fr}}
@media (max-height:460px){.drBody{grid-template-columns:minmax(0,1fr) 170px}.drC .drBar:nth-child(n+5){display:none}.drInj{bottom:auto;top:60px}}
@media (max-width:480px){.drBody{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}.drR{flex-direction:row;max-height:96px}.drTm{flex:1;min-width:0;overflow:auto}}`;
function drCss(){if(document.getElementById('drCss'))return;const s=document.createElement('style');s.id='drCss';s.textContent=DR_CSS;document.head.appendChild(s)}
const drEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const drCol=v=>v>=90?'#2e9d4f':v>=78?'#7cb342':v>=65?'#f5a400':'#e53935';
function drPor(look,sz,p){try{if(typeof gearPortrait==='function'&&look){const r=gearPortrait(look,sz);if(r&&r.nodeType)return r;if(typeof r==='string'){const d=document.createElement('div');d.innerHTML=r.startsWith('data:')?`<img src="${r}" width="${sz}" height="${sz}" alt="">`:r;return d.firstChild||d}}}catch(e){}
 const d=document.createElement('div');d.className='drIni';const sk=look&&(look.sk||look.skin);d.style.background=typeof sk==='string'&&/^#/.test(sk)?sk:'#c9a27e';d.textContent=p?p.nm.split(' ').map(w=>w[0]).join(''):'?';return d}
function drTags(sc){return sc.S.map(t=>`<span class="drTg g">${t}</span>`).join('')+sc.W.map(t=>`<span class="drTg r">${t}</span>`).join('')}
function drCard(D,p,can,dim){const bars=DR_KEY[p.pos].map(k=>`<div class="drBar">${DR_AN[k]}<s><i style="width:${p.a[k]}%;background:${drCol(p.a[k])}"></i></s><b>${p.a[k]}</b></div>`).join('');
 return `<div class="drC${dim?' nd':''}" data-sc="${p.id}"><div class="drCt"><div class="drPor" data-por="${p.id}"></div><div class="drCi"><div class="t"><span class="drPos">${p.pos}</span><b>${drEsc(p.nm)}</b><span class="drOv">${p.ovr}</span></div>${p.school?'<div style="font:800 12px Nunito;color:#365582">'+drEsc(p.school)+' #'+p.num+'</div>':''}<div class="drC2">${drStars(p.st)}<small>40: ${p.sc.n.t40}s</small></div><div class="drTgs">${drTags(p.sc)}</div></div></div>${bars}<button class="drPickB" data-di="${p.id}"${can?'':' disabled'}>Draft</button></div>`}
function drScoutBox(cx,p){const D=cx.D;const can=drCan(D,cx.me,p.id)&&drOn(D)===cx.me;const r=drSimR(p);
 return `<div class="drMod" id="drScM"><div class="drModB" style="max-width:620px"><div class="drModH"><b>Scout report ${drEsc(p.school||"")}</b><span style="flex:1"></span><button class="srBtn" id="drScX" style="min-height:36px;background:#6b7280">Close</button></div>
 <div class="drScB"><div class="drScL"><div class="drPorB" data-por="${p.id}" data-big="1"></div><div style="font:900 17px Nunito;text-align:center">${drEsc(p.nm)}</div><div style="text-align:center"><span class="drPos">${p.pos}</span> ${drStars(p.st,15)}</div><div class="drBig" style="margin:4px auto">${p.ovr}<small>OVERALL</small></div></div>
 <div class="drScR"><div class="drTgs">${drTags(p.sc)}</div><ul class="drRep2">${p.sc.L.map(l=>`<li>${drEsc(l)}</li>`).join('')}</ul>
 <div class="drAll">${DR_AK.map(k=>`<div class="drBar">${DR_AN[k]}<s><i style="width:${p.a[k]}%;background:${drCol(p.a[k])}"></i></s><b>${p.a[k]}</b></div>`).join('')}</div>
 <div style="font:700 10.5px Nunito;color:#5a6274;margin-top:4px">Numbers are worked out from the game's own physics and catch/throw/tackle formulas (CPU-controlled at Normal level; when you control him: +5% catch chance and 20% tighter throws).</div></div></div>
 <div class="drModF"><span style="flex:1"></span><button class="srBtn" id="drScP" style="background:#2e9d4f;min-height:40px"${can?'':' disabled'}>${can?'Draft '+drEsc(p.nm.split(' ')[1]||p.nm):'Not your pick'}</button></div></div></div>`}
function drLazy(P){const items=[...P.querySelectorAll('[data-por]')];const cx=SRVX.cur;if(!cx)return;const tc=cx.teams&&cx.teams[cx.me]?cx.teams[cx.me].p:null;
 for(const el of items){if(el.dataset.done)continue;el.dataset.done=1;const p=cx.D.pool[+el.dataset.por];if(!p)continue;const big=!!el.dataset.big;
  if(typeof gearPortraitLazy==='function'&&p.look){const im=document.createElement('img');im.alt='';im.width=im.height=big?96:44;el.appendChild(im);if(big&&typeof gearPortrait==='function')im.src=gearPortrait(p.look,96,tc);else gearPortraitLazy(im,p.look,96,tc)}
  else el.appendChild(drPor(p.look,big?96:44,p))}}
const DR_SORT={st:(a,b)=>b.st-a.st||b.ovr-a.ovr,ovr:(a,b)=>b.ovr-a.ovr||b.st-a.st,t40:(a,b)=>a.sc.n.t40-b.sc.n.t40,nm:(a,b)=>a.nm.localeCompare(b.nm)};
const drVia='<span class="drVia">via TRADE</span>';
function drSide(D,t,T,label,on){const mine=drMine(D,t);const rows=[];for(const pos of DR_POS){const L=mine.filter(p=>p.pos===pos);const n=Math.max(DR_NEED[pos],L.length);for(let i=0;i<n;i++){const p=L[i];rows.push(p?`<div class="drSl"><em>${i>=DR_NEED[pos]?'BN':pos}</em><b>${drEsc(p.nm)}${D.pvia[p.id]?' '+drVia:''}</b>${drStars(p.st,10)}</div>`:`<div class="drSl op"><em>${pos}</em><b>open</b></div>`)}}
 return `<div class="drTm${on?' on':''}" data-dt="${t}"><h4>${logoSVG(T,26)}<span>${drEsc(label)}</span><small>${drFut(D,t).length} left</small></h4>${rows.join('')}</div>`}
function drStrip(D,cx){const a=[];for(let k=D.picks.length;k<Math.min(DR_N,D.picks.length+10);k++){const t=D.own[k];a.push(`<span class="drPk${t===cx.me?' me':''}${k===D.picks.length?' now':''}" data-pk="${k}" data-own="${t}">#${k+1} ${drEsc(cx.teams[t].a)}${D.via[k]?' '+drVia:''}</span>`)}return `<div class="drStrip" id="drStrip">${a.join('')}</div>`}
function drTB(cx){/* trade builder */const D=cx.D,me=cx.me,op=1-me,tb=cx.tb;
 ['give','get'].forEach(s=>{tb[s].picks=tb[s].picks.filter(k=>k>=D.picks.length&&D.own[k]===(s==='give'?me:op));tb[s].pl=tb[s].pl.filter(id=>D.ptm[id]===(s==='give'?me:op))});
 const col=(s,tm)=>{const o=tb[s];return `<div class="drTbC"><h5>${s==='give'?'You give':'You get from '+drEsc(cx.names[op])}</h5><div class="drTbL">${drFut(D,tm).map(k=>`<button class="drTbI${o.picks.includes(k)?' on':''}" data-tb="${s}" data-k="${k}">Pick #${k+1}${D.via[k]?' '+drVia:''}</button>`).join('')}
  ${drMine(D,tm).map(p=>`<button class="drTbI${o.pl.includes(p.id)?' on':''}" data-tb="${s}" data-id="${p.id}"><span class="drPos">${p.pos}</span> ${drEsc(p.nm)} ${drStars(p.st,10)}</button>`).join('')}</div></div>`};
 const vg=drVal(D,tb.give),vr=drVal(D,tb.get);
 return `<div class="drMod" id="drTbM"><div class="drModB"><div class="drModH"><b>Trade offer</b><span style="flex:1"></span><button class="srBtn" id="drTbX" style="min-height:36px;background:#6b7280">Close</button></div>
  <div class="drTbG">${col('give',me)}${col('get',op)}</div><div class="drModF"><span>Trade value: you give <b>${Math.round(vg)}</b> &middot; you get <b>${Math.round(vr)}</b></span><span style="flex:1"></span><button class="srBtn" id="drTbS" style="background:#2e9d4f;min-height:40px"${(tb.give.picks.length+tb.give.pl.length)&&(tb.get.picks.length+tb.get.pl.length)?'':' disabled'}>Send offer</button></div></div></div>`}
function drOfferBox(cx){const D=cx.D,of=D.offer;if(!of)return '';const mine=of.from===cx.me;
 if(mine)return `<div class="drMod" id="drOfM"><div class="drModB" style="max-width:420px"><div class="drModH"><b>Offer sent</b><span style="flex:1"></span><b id="drOfT"></b></div><div style="padding:10px;font:800 13px Nunito">You give: ${drEsc(drOfferTxt(D,of.give))}<br>You get: ${drEsc(drOfferTxt(D,of.get))}<br><br>Waiting for ${drEsc(cx.names[1-cx.me])} to answer. The draft clock is paused.</div></div></div>`;
 return `<div class="drMod" id="drOfM"><div class="drModB" style="max-width:440px"><div class="drModH" style="background:#ffd21a;color:#1d2433"><b>Trade offer from ${drEsc(cx.names[of.from])}</b><span style="flex:1"></span><b id="drOfT"></b></div><div style="padding:10px;font:800 13px Nunito">You get: ${drEsc(drOfferTxt(D,of.give))}<br>You give: ${drEsc(drOfferTxt(D,of.get))}<div style="display:flex;gap:8px;margin-top:10px"><button class="srBtn" id="drOfA" style="background:#2e9d4f;flex:1">Accept</button><button class="srBtn" id="drOfD" style="background:#c62828;flex:1">Decline</button></div></div></div></div>`}
/* cx: {panel, D, me, teams:[T0,T1], names:[n0,n1], pick(id), propose(of), answer(ok), done(ro), host} */
function drView(cx){drCss();SRVX.cur=cx;const P=cx.panel;const filt=cx.filt||'ALL';const D=cx.D;
 const k=D.picks.length,turn=drOn(D),mine=turn===cx.me;const sc=P.querySelector('.drList');const top=sc?sc.scrollTop:0;
 const n=drNeeds(D,cx.me);const avail=D.pool.filter(p=>D.picks.indexOf(p.id)<0);
 const cnt=pos=>avail.filter(p=>p.pos===pos).length;
 const q=(cx.q||'').toLowerCase().trim();const list=avail.filter(p=>(filt==='ALL'||p.pos===filt)&&(!q||(p.search||p.nm.toLowerCase()).includes(q)||!D.college&&p.sc.S.concat(p.sc.W).join(' ').toLowerCase().includes(q))).sort(DR_SORT[cx.sort||'st']);
 P.innerHTML=`<div class="srPan" id="drPan"><div class="srBox drBox" style="height:100%"><div class="srHd drHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1;min-width:0"><h2>Rivals Draft <span style="font:900 12px Nunito;background:#ffcf40;color:#14213d;border-radius:8px;padding:2px 8px;vertical-align:middle" title="${D.college?'2026 roster snapshot · simulated ratings':drClassOf(D.seed).d}">${D.college?'College 2026':drClassOf(D.seed).n}</span></h2><div style="font:800 12px Nunito;opacity:.9">Pick ${Math.min(k+1,DR_N)} of ${DR_N} &middot; Round ${Math.min(DR_N/2,Math.floor(k/2)+1)}${D.via[k]?' &middot; this pick came via TRADE':' &middot; snake order'}</div></div>
  <button class="srBtn" id="drTrade" style="background:#ef6c00;min-height:38px;padding:0 12px"${D.offer||D.done?' disabled':''}>Trade</button><div class="drTurn${mine?' me':''}" id="drTurn">${D.done?'Draft complete':D.offer?'Trade talks...':mine?'YOUR PICK':drEsc(cx.names[turn])+' is picking'}</div><div class="drClk" id="drClk">20</div></div>
  ${drStrip(D,cx)}
  <div class="drBody"><div class="drL"><div class="drF"><input id="drQ" placeholder="${D.college?'Player or school':'Search name or tag'}" value="${drEsc(cx.q||'')}" autocomplete="off"><select id="drSort">${[['st','Stars'],['ovr','Overall'],['t40','40 time'],['nm','Name']].map(o=>`<option value="${o[0]}"${(cx.sort||'st')===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><span class="drCnt">${list.length} found</span></div><div class="drF">${['ALL',...DR_POS].map(q=>`<button data-df="${q}" class="${q===filt?'on':''}">${q}${q!=='ALL'?`<em>${cnt(q)}</em>`:''}</button>`).join('')}</div>
  <div class="drList">${list.slice(0,D.college?(cx.limit||60):list.length).map(p=>drCard(D,p,mine&&drCan(D,cx.me,p.id),n[p.pos]<=(p.pos==='K'?0:-1))).join('')||'<div style="font:800 13px Nunito;color:#5a6274">Nobody left at this position.</div>'}${D.college&&list.length>(cx.limit||60)?'<button class="srBtn" id="drMore" style="background:#214a80">Show 60 more</button>':''}</div></div>
  <div class="drR">${[cx.me,1-cx.me].map(t=>drSide(D,t,cx.teams[t],t===cx.me?'You':cx.names[t],turn===t&&!D.done)).join('')}</div></div>
  ${D.offer?drOfferBox(cx):cx.tb?drTB(cx):cx.sc!=null&&D.picks.indexOf(cx.sc)<0?drScoutBox(cx,D.pool[cx.sc]):''}${cx.note?`<div class="drNote" id="drNote">${drEsc(cx.note)}</div>`:''}</div></div>`;
 const l2=P.querySelector('.drList');if(l2)l2.scrollTop=top;const $=s=>P.querySelector(s);
 if($('#drMore'))$('#drMore').onclick=()=>{cx.limit=(cx.limit||60)+60;drView(cx)};
 P.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{cx.limit=60;if(l2)l2.scrollTop=0;cx.filt=b.dataset.df;drView(cx)});
 P.querySelectorAll('[data-di]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=+b.dataset.di;if(drCan(D,cx.me,id)){cx.sc=null;cx.pick(id)}});
 P.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{cx.sc=+b.dataset.sc;drView(cx)});const scx=$('#drScX');if(scx){scx.onclick=()=>{cx.sc=null;drView(cx)};$('#drScP').onclick=()=>{const id=cx.sc;cx.sc=null;if(drCan(D,cx.me,id))cx.pick(id);else drView(cx)}}
 const qi=$('#drQ');qi.oninput=()=>{cx.limit=60;if(l2)l2.scrollTop=0;cx.q=qi.value;cx.qf=1;drView(cx)};if(cx.qf){cx.qf=0;const q2=$('#drQ');q2.focus();q2.setSelectionRange(q2.value.length,q2.value.length)}$('#drSort').onchange=e=>{cx.sort=e.target.value;drView(cx)};drLazy(P);
 const tr=$('#drTrade');if(tr)tr.onclick=()=>{cx.note='';cx.tb={give:{picks:[],pl:[]},get:{picks:[],pl:[]}};drView(cx)};
 if(cx.tb&&!D.offer){$('#drTbX').onclick=()=>{cx.tb=null;drView(cx)};P.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const o=cx.tb[b.dataset.tb];if(b.dataset.k!=null){const v=+b.dataset.k;o.picks=o.picks.includes(v)?o.picks.filter(x=>x!==v):[...o.picks,v]}else{const v=+b.dataset.id;o.pl=o.pl.includes(v)?o.pl.filter(x=>x!==v):[...o.pl,v]}drView(cx)});
  $('#drTbS').onclick=()=>{const of={from:cx.me,give:{picks:cx.tb.give.picks.slice(),pl:cx.tb.give.pl.slice()},get:{picks:cx.tb.get.picks.slice(),pl:cx.tb.get.pl.slice()}};cx.tb=null;cx.propose(of)}}
 const a=$('#drOfA'),dcl=$('#drOfD');if(a)a.onclick=()=>{a.disabled=dcl.disabled=true;cx.answer(1)};if(dcl)dcl.onclick=()=>{a.disabled=dcl.disabled=true;cx.answer(0)};
 drClock(cx)}
function drClock(cx){const P=cx.panel,D=cx.D;const e=P.querySelector('#drClk');if(!e)return;const now=performance.now();const s=Math.max(0,Math.ceil(((D.offer?D.pause+now:D.dl)-now)/1000));e.textContent=D.done?'--':D.offer?'II':String(s);e.className='drClk'+(s<=5&&!D.done&&!D.offer?' lo':'');
 const o=P.querySelector('#drOfT');if(o&&D.offer)o.textContent=Math.max(0,Math.ceil((D.offer.exp-now)/1000))+'s'}
function drOverview(cx){drCss();const D=cx.D,P=cx.panel;const ro=drRosters(D);
 const side=t=>{const T=cx.teams[t];const r=ro[t];const all=[...r.o,...r.d,r.k,...r.b].filter(e=>e.dr).sort((a,b)=>DR_POS.indexOf(a.pos)-DR_POS.indexOf(b.pos));
  return `<div data-ov="${t}"><div class="drOvH">${logoSVG(T,52)}<div style="min-width:0"><div style="font:900 16px Nunito">${drEsc(tName(T))}</div><div style="font:800 12px Nunito;color:#5a6274">${drEsc(t===cx.me?'You':cx.names[t])}</div></div><div class="drBig">${drTeamOvr(r)}<small>OVERALL</small></div></div>
   ${all.map(e=>`<div class="drSl" style="grid-template-columns:30px minmax(0,1fr) auto 26px"><em>${e.bench?'BN':e.pos}</em><b>${drEsc(e.nm)}${e.via?' '+drVia:''}</b>${drStars(e.sr,10)}<span class="drOv" style="font-size:12px;text-align:right">${e.ovr}</span></div>`).join('')}
   <div style="font:700 11px Nunito;color:#5a6274;margin-top:4px">Depth chart: two-star players fill the other spots and come in for injured starters (<span class="injI">+</span> marks injuries in the game).</div></div>`};
 P.innerHTML=`<div class="srPan" id="drOvwPan"><div class="srBox" style="max-width:820px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1;min-width:0"><h2>Team overview</h2><div style="font:800 12px Nunito;opacity:.9">Your drafted players play every snap. Ratings drive speed, cuts, catches, throws, tackles and kicks.</div></div>
  ${cx.host?'<button class="srBtn" id="drGo" style="background:#2e9d4f;min-height:44px">Kick off</button>':'<div class="drTurn" id="drWait">Waiting for the host to kick off...</div>'}</div><div class="srScroll"><div class="drOvw">${[cx.me,1-cx.me].map(side).join('')}</div></div></div></div>`;
 const b=P.querySelector('#drGo');if(b)b.onclick=()=>{b.disabled=true;cx.done(ro)};return ro}
/* ---------- host-side draft engine (local vs CPU, or the online host) ---------- */
function drOpen(D,of){if(!drTradeOk(D,of))return false;D.oid++;D.pause=Math.max(1000,D.dl-performance.now());D.offer=Object.assign({id:D.oid},of,{exp:performance.now()+15000});return true}
function drClose(D,ok){const of=D.offer;if(!of)return;D.offer=null;const good=ok&&drTradeOk(D,of);if(good)drTradeApply(D,of);D.dl=performance.now()+D.pause;D.lastT={id:of.id,ok:good?1:0}}
function drTick(D,cpu){/* true when the state changed */const now=performance.now();if(D.done)return false;
 if(D.offer){if(now>D.offer.exp){drClose(D,0);return true}return false}
 const t=drOn(D);if(cpu&&t===1&&now>cpu.at){drApply(D,drBest(D,1),0);D.dl=now+20000;return true}
 if(now>D.dl){drApply(D,drBest(D,t),1);D.dl=now+20000;return true}return false}
function drLocal(api,panel,teams,onDone){const D=newDraft(((Math.random()*1e9)|0)+1,SRVX.cpMerge?SRVX.cpMerge(SRVX.cpMine()):null);D.dl=performance.now()+20000;const cpu={at:0};
 const cx={panel,D,me:0,teams,names:['You','CPU'],host:1,done:ro=>{clearInterval(iv);SRVX.cur=null;onDone(ro)}};
 const next=()=>{cpu.at=performance.now()+650;if(D.done){SRVX.ro=drOverview(cx)}else drView(cx)};
 cx.pick=id=>{if(!drCan(D,0,id))return;drApply(D,id,0);D.dl=performance.now()+20000;next()};
 cx.propose=of=>{if(!drOpen(D,of)){cx.note='That trade is not valid any more.';next();return}drView(cx);const id=D.offer.id;setTimeout(()=>{if(!D.offer||D.offer.id!==id)return;const ok=drCpuOk(D,D.offer);drClose(D,ok);cx.note=ok?'CPU accepted the trade!':'CPU declined: not enough value.';next()},900)};
 cx.answer=()=>{};
 const iv=setInterval(()=>{if(!panel.isConnected||!panel.querySelector('#drPan,#drOvwPan')){clearInterval(iv);return}if(drTick(D,cpu))next();else drClock(cx)},200);
 SRVX.cur=cx;drView(cx);return cx}
/* ---------- online draft (host authority; the finished rosters go out once, inside the game cfg) ---------- */
SRVX.netRoom=(N,api,room,offs)=>{SRVX.chunky(room);
 offs.push(room.on('dr',m=>{if(N.host||m.isMe)return;const d=m.data;if(!d||d.c!==N.code||N.started)return;SRVX.clientDraft(N,api,d)}));
 offs.push(room.on('dp',m=>{if(!N.host||m.isMe)return;const d=m.data;const cx=N.dcx;if(!d||!cx||d.s!==cx.D.seed)return;
  const tm=SRVX.mhSide(N,d.ck);if(d.k!=null&&d.i!=null){if(d.k!==cx.D.picks.length||!drCan(cx.D,tm,d.i|0))return;drApply(cx.D,d.i|0,0);cx.D.dl=performance.now()+20000;cx.step();return}
  const ia=a=>(Array.isArray(a)?a:[]).slice(0,6).map(x=>x|0);
  if(d.of){const of=d.of;if(drOpen(cx.D,{from:tm,give:{picks:ia(of.give&&of.give.picks),pl:ia(of.give&&of.give.pl)},get:{picks:ia(of.get&&of.get.picks),pl:ia(of.get&&of.get.pl)}}))cx.step();return}
  if(d.ans!=null){const o=cx.D.offer;if(o&&o.from!==tm&&o.id===d.id){drClose(cx.D,!!d.ans);cx.step()}}}))};
SRVX.lobbyOpt=N=>N.host?`<div class="srOpt" style="justify-content:center">Mode: <button data-dm="0" class="${N.draftOn?'':'on'}">Quick match</button><button data-dm="1" id="srDraftOn" class="${N.draftOn?'on':''}">College Draft</button> Injuries: <button data-inj="1" class="${SRV_PREF.noInj?'':'on'}">On</button><button data-inj="0" id="srInjOff" class="${SRV_PREF.noInj?'on':''}">Off</button></div>`:'';
SRVX.lobbyBind=(N,p,re)=>{p.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{N.draftOn=b.dataset.dm==='1';re()});p.querySelectorAll('[data-inj]').forEach(b=>b.onclick=()=>{SRV_PREF.noInj=b.dataset.inj==='0';savePref();re()})};
function drPanel(api){return api.UI.hud.querySelector('#srPanel')}
function drWire(D){const now=performance.now();return{s:D.seed,p:D.picks,a:D.auto,own:D.own,via:D.via.map(x=>x?1:0),ptm:D.ptm,pv:D.pvia,l:Math.max(0,Math.round((D.offer?D.pause+now:D.dl)-now)),of:D.offer?Object.assign({},D.offer,{exp:undefined,ol:Math.max(0,Math.round(D.offer.exp-now))}):null,lt:D.lastT||null,nl:D.log.length}}
SRVX.netDraftStart=(N,api,startGame,myT,peerT)=>{if(!N.room)return;N.drafting=1;api.panelKey='menu';const D=newDraft(((Math.random()*1e9)|0)+1,SRVX.cpMerge?SRVX.cpMerge(SRVX.cpMine(),...Object.values(N.peerCu||{})):null,true);D.dl=performance.now()+20000;
 const cx={panel:drPanel(api),D,me:0,teams:[TEAMS[myT],TEAMS[peerT]],names:['You',N.peerName||'Friend'],host:1};N.dcx=cx;SRVX.cur=cx;
 const send=()=>{try{N.room.emit('dr',Object.assign(drWire(D),{cu:D.cu,c:N.code,t:[SRVX.spec(myT),SRVX.spec(peerT)],ti:[myT,peerT],hn:srvNameX(),sd:N.side||null}))}catch(e){}};
 cx.step=()=>{send();if(D.lastT&&cx.seenT!==D.lastT.id){cx.seenT=D.lastT.id;cx.note=D.lastT.ok?'Trade accepted!':'Trade declined.'}if(D.done){N.ro=drOverview(cx);SRVX.ro=N.ro}else drView(cx)};
 cx.pick=id=>{if(!drCan(D,0,id))return;drApply(D,id,0);D.dl=performance.now()+20000;cx.step()};
 cx.propose=of=>{of.from=0;if(drOpen(D,of))cx.step()};
 cx.answer=ok=>{const o=D.offer;if(o&&o.from===1){drClose(D,!!ok);cx.step()}};
 cx.done=ro=>{clearInterval(iv);N.ro=ro;N.rd=SRVX.rdPack(D);N.drafting=0;N.dcx=null;startGame()};
 let hb=0;const iv=setInterval(()=>{if(N.closed||N.started){clearInterval(iv);return}const now=performance.now();
  if(drTick(D,null)){cx.step();return}if(now-hb>1000){hb=now;send()}drClock(cx)},200);
 cx.step()};
function srvNameX(){try{return (window.PQMP&&PQMP.name)||(window.GBX&&GBX.nm)||'Host'}catch(e){return 'Host'}}
SRVX.clientDraft=(N,api,d)=>{let cx=N.dcx;
 if(!cx||cx.D.seed!==d.s){const D=newDraft(d.s,d.cu||null,true);const ti=[0,1].map(i=>d.t&&d.t[i]?SRVX.reg(d.t[i]):(d.ti&&d.ti[i]<SRVX.base?d.ti[i]|0:i));
  const me=d.sd&&d.sd[N.key]!=null?d.sd[N.key]|0:1;cx={panel:drPanel(api),D,me,teams:[TEAMS[ti[0]],TEAMS[ti[1]]],names:me===1?[String(N.peerName||d.hn||'Host').slice(0,24),'You']:['Your team','Opponents'],host:0,done:()=>{}};
  const em=o=>{try{N.room.emit('dp',Object.assign({s:cx.D.seed,ck:N.key},o))}catch(e){}};
  cx.pick=id=>{if(!drCan(cx.D,cx.me,id))return;em({i:id,k:cx.D.picks.length});const b=cx.panel.querySelector('#drTurn');if(b)b.textContent='Sending pick...'};
  cx.propose=of=>{em({of});cx.note='Offer sent...';drView(cx)};
  cx.answer=ok=>{const o=cx.D.offer;if(o)em({ans:ok?1:0,id:o.id})};
  N.dcx=cx;SRVX.cur=cx;N.drafting=1;api.panelKey='menu';cx.iv=setInterval(()=>{if(N.closed||N.started){clearInterval(cx.iv);return}drClock(cx)},250)}
 const D=cx.D,now=performance.now();const sig=[d.p.length,(d.own||[]).join(''),d.of?d.of.id:0,d.nl].join('|');const changed=sig!==cx.sig;cx.sig=sig;
 D.picks=d.p.slice(0,DR_N).map(x=>x|0);D.auto=(d.a||[]).slice();if(d.own&&d.own.length===DR_N)D.own=d.own.map(x=>x?1:0);D.via=(d.via||[]).map(x=>!!x);D.ptm={};for(const id of D.picks)D.ptm[id]=d.ptm&&d.ptm[id]!=null?d.ptm[id]|0:0;D.pvia=d.pv||{};
 while(D.log.length<(d.nl|0))D.log.push({});D.done=D.picks.length>=DR_N;
 if(d.of){D.offer=Object.assign({},d.of,{exp:now+(+d.of.ol||0)});D.pause=+d.l||0}else{D.offer=null;D.dl=now+(+d.l||0)}D.lastT=d.lt;
 if(changed&&d.lt&&cx.seenT!==d.lt.id){cx.seenT=d.lt.id;cx.note=d.lt.ok?'Trade accepted!':'Trade declined.'}
 if(changed||!cx.drawn){cx.drawn=1;if(D.done){SRVX.ro=drOverview(cx)}else drView(cx)}else drClock(cx)};
/* ---------- in-game: name + stars over the player you control; replay caption; injury report ---------- */
SRVX.hud=(st,me,view,H,cpuOnly)=>{let tg=H.querySelector('#drTag');if(!tg){drCss();tg=document.createElement('div');tg.id='drTag';tg.className='drTag';H.appendChild(tg);const r=document.createElement('div');r.id='drRepC';r.className='drRep';H.appendChild(r);const ij=document.createElement('div');ij.id='drInj';ij.className='drInj';H.appendChild(ij)}
 const rc=H.querySelector('#drRepC'),ij=H.querySelector('#drInj');const g=st.g;
 let med=H.querySelector('#srMedical');
 if(g.ph==='dead'&&(g.play?.medical||g.play?.late)){
  if(!med){
   med=document.createElement('div');med.id='srMedical';
   med.style.cssText='position:absolute;top:21%;left:50%;transform:translateX(-50%);width:min(90%,440px);text-align:center;background:#101c2ff0;color:white;border-top:4px solid #f57461;border-radius:8px;padding:12px;pointer-events:none;font:800 16px system-ui';
   H.appendChild(med)
  }
  const stage=g.phT<2?'Medical timeout · Emergency response':g.phT<4.4?g.play.medical+' · Transport to hospital':'Emergency transport · Out for the game';
  med.textContent=g.play.late?'LATE HIT  /  Officials separate the teams':'FICTIONAL EVENT  /  '+stage
 }else if(med)med.remove();
 const mp=!cpuOnly&&me.pid>=0&&st.P?st.P[me.pid]:null;let e=mp?drFind(st,mp.tm,mp.num,mp):null;
 /* classic programs have no named roster: the tag still shows the number and position */if(mp&&!(e&&e.nm))e={nm:'#'+mp.num,sr:0,pos:mp.role};if(e&&e.nm&&(g.ph==='live'||g.ph==='pre')&&!(g.ph==='pre'&&g.km&&g.km.hum)/* kick meter owns that space */&&view&&view.toScreen){const s=view.toScreen(mp.x,3.3,mp.z);if(s.on){const k=e.nm+e.sr+mp.i;if(tg.dataset.k!==k){tg.dataset.k=k;tg.innerHTML=(e.sr?drStars(e.sr,11)+' ':'')+drEsc(e.nm)+((e.pos||e.role||mp.role)?' <span style="opacity:.85;color:#ffd54f">'+drEsc(drPosL(e.pos||e.role||mp.role))+'</span>':'')}tg.style.display='block';{/* keep the tag on screen near the edges */const hw=tg.offsetWidth/2,W=H.clientWidth||innerWidth;tg.style.left=clamp(s.x,hw+4,W-hw-4)+'px';tg.style.top=clamp(s.y,tg.offsetHeight+4,(H.clientHeight||innerHeight)-48)+'px'/* stays above the commentary ticker */}}else tg.style.display='none'}else tg.style.display='none';
 if(g.ph==='replay'&&st.B&&st.B.c>=0&&st.P[st.B.c]){const p=st.P[st.B.c];const q=drFind(st,p.tm,p.num,p);if(q&&q.nm){const k='r'+q.nm;if(rc.dataset.k!==k){rc.dataset.k=k;rc.innerHTML=drStars(q.sr,12)+' '+drEsc(q.nm)+' &middot; '+drEsc(TEAMS[st.cfg.t[p.tm]].a)}rc.style.display='block'}else rc.style.display='none'}else rc.style.display='none';
 const L=g.inj||[];const k2=L.map(I=>I.tm+'-'+I.num+I.sev+I.lbl).join(',');if(ij.dataset.k!==k2){ij.dataset.k=k2;ij.innerHTML=L.length?'<b>INJURY REPORT</b><br>'+L.map(I=>`<span class="injI">+</span>${drEsc(TEAMS[st.cfg.t[I.tm]].a)} ${drEsc(I.nm)} (${drEsc(I.lbl)}) - ${INJ_SEV[I.sev]}`).join('<br>'):''}
 ij.style.display=L.length&&(g.ph==='call'||g.ph==='pre'||g.ph==='dead')?'block':'none'};
/* ---------- menu: Draft vs CPU + Team Builder buttons + injuries toggle ---------- */
SRVX.menu=(panel,api,get)=>{const row=panel.querySelector('.srNetRow');if(!row||panel.querySelector('#drCpu'))return;const d=document.createElement('div');d.className='srOpt';
 const paintI=()=>`Injuries: <button data-inj="1" class="${SRV_PREF.noInj?'':'on'}">On</button><button data-inj="0" class="${SRV_PREF.noInj?'on':''}">Off</button><small style="display:block">Insane difficulty · Frequent fictional medical emergencies in solo games when injuries are on</small>`;
 d.innerHTML=`<button id="drCpu" style="background:#6a1b9a;color:#fff">Draft vs CPU</button><button id="lmOpen" style="background:#ef6c00;color:#fff">Team Builder (custom team + logo)</button><button id="cpOpen" style="background:#00897b;color:#fff">Create Player</button><span id="drInjT">${paintI()}</span>`;row.insertAdjacentElement('beforebegin',d);
 const bindI=()=>d.querySelectorAll('[data-inj]').forEach(b=>b.onclick=()=>{SRV_PREF.noInj=b.dataset.inj==='0';savePref();d.querySelector('#drInjT').innerHTML=paintI();bindI()});bindI();
 d.querySelector('#drCpu').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();api.panelKey='menu';
 const reports=document.createElement('details');reports.style.cssText='width:100%;color:#203450;font:800 14px system-ui;padding:6px';
 reports.innerHTML='<summary style="cursor:pointer">Insane · Medical history (fictional)</summary><div></div>';d.appendChild(reports);
 reports.ontoggle=()=>{if(reports.open){let rows=[];try{rows=JSON.parse(localStorage.getItem('srv_medical_v1')||'[]')}catch(e){}reports.querySelector('div').innerHTML=caseList(rows)}};
  drLocal(api,panel,[TEAMS[o.my],TEAMS[o.op]],ro=>{api.panelKey='';api.newGame({t:[o.my,o.op],qlen:o.q*60,diff:o.d,ro})})};
 d.querySelector('#lmOpen').onclick=()=>{api.panelKey='menu';lmOpen(panel,api,get().my)};d.querySelector('#cpOpen').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op});savePref();api.panelKey='menu';cpOpen(panel,api)}};
SRVX.fns={newDraft,drPool,drRosters,drBest,drApply,drTurn,drTeamOvr,drSimR,drMk,DR_N};
if(typeof window!=='undefined')window.__srvDraft=SRVX;
/* ===== MULTI-HUMAN (2v1 / 2v2): control assignment when a team has more than one human (cfg.multi). Host-only sim code. ===== */
const MH_RC=[2,3,1,4,5];/* receiver choices for the 2nd human on offense: X, Z, RB, slot, TE */
function mhTeam(S,t){return S.cfg.hum.filter(c=>c.tm===t&&!c.bot)}
function mhCap(S,c){const H=mhTeam(S,c.tm);return !H.length||H[0]===c}
function mhEv(S,c,ev){const g=S.g;if(ev.pick&&g.ph==='call'&&mhCap(S,c)){const P_=PLAYS_O.find(p=>p.id===ev.pick)||PLAYS_D.find(p=>p.id===ev.pick);if(P_&&g.pick[c.tm]===ev.pick)(g.pkN=g.pkN||[null,null])[c.tm]={cn:g.cn|0,n:P_.n}}
 if(ev.sw&&g.ph==='pre'&&g.play&&g.play.o===c.tm&&g.play.k!=='ko'&&!mhCap(S,c)){const i=MH_RC.indexOf(c.opk!=null?c.opk:2);c.opk=MH_RC[(i+1)%MH_RC.length];c.fresh=null}}
function mhAssign(S){const g=S.g,pl=g.play,B=S.B;const car=carrier(S);
 for(const t of [0,1]){const H=mhTeam(S,t);if(!H.length)continue;const cap=H[0];
  if(!pl){H.forEach(c=>c.pid=-1);continue}
  const pre=g.ph==='pre'||g.ph==='call';
  if(pre){if(pl.k==='ko'){const base=t===pl.o?[5,0,10,1]:[9,10,5,4];H.forEach((c,i)=>c.pid=(t===pl.o?pl.o:pl.d)*11+base[i%4])}
   else if(t===pl.o){const sp=pl.oP&&(pl.oP.k==='punt'||pl.oP.k==='fg');cap.pid=pl.o*11+(sp?1:0);H.slice(1).forEach((c,i)=>{let k=sp?[2,3,9][i%3]:(c.opk!=null?c.opk:MH_RC[i%MH_RC.length]);c.pid=pl.o*11+k})}
   else{H.forEach((c,i)=>{if(c.fresh!==pl||c.pid<0||S.P[c.pid].tm!==t){const dk=c.dpick>=0&&c.dpick!=null?c.dpick:[5,9,4,6][i%4];c.pid=pl.d*11+dk}c.fresh=pl});if(pl.oP&&pl.oP.k==='punt')cap.pid=pl.d*11+9}}
  else if(g.ph==='live'){
   if(car&&car.tm===t){const own=H.find(c=>c.pid===car.i)||cap;own.pid=car.i}
   else if(B.st==='air'&&(B.kind==='pass'||B.kind==='pitch')&&B.tgt>=0&&S.P[B.tgt].tm===t){if(!H.some(c=>c.pid===B.tgt))cap.pid=B.tgt}
   else if((B.kind==='ko'||B.kind==='punt')&&B.st!=='held'&&t!==pl.o){if(!H.some(c=>c.pid===retMan(S)))cap.pid=retMan(S)}
   H.forEach(c=>{if(c.pid<0||S.P[c.pid].tm!==t)c.pid=t*11+5})}
  /* two humans never share a player */const used={};for(const c of H){if(used[c.pid]){let best=-1,bd=1e9;const me=S.P[c.pid];for(let k=0;k<11;k++){const p=S.P[t*11+k];if(used[p.i]||p.i===c.pid)continue;const d=hyp(p.x-me.x,p.z-me.z);if(d<bd){bd=d;best=p.i}}if(best>=0)c.pid=best}used[c.pid]=1}}
 for(const c of S.cfg.hum)if(c.bot)c.pid=-1}
function mhOther(S,c,p){return S.cfg.hum.some(h=>h!==c&&!h.bot&&h.pid===p.i)}
/* ---------- multi-human networking helpers (used by i_net) ---------- */
SRVX.mhPeers=(N,api,others,re)=>{N.peerCu={};others.forEach(q=>{const c=q.presence&&q.presence.cp;if(Array.isArray(c))N.peerCu[q.peer]=c.slice(0,CP_DRAFT)});const L=others.map(q=>({k:String(q.presence.k||q.peer),n:String(q.presence.n||'Friend').slice(0,24),peer:q.peer}));const old=(N.cl||[]).map(c=>c.k).join(',');N.cl=L;N.side=N.side||{};
 L.forEach((c,i)=>{if(N.side[c.k]==null)N.side[c.k]=i===0?1:i===1?0:1});const now=L.map(c=>c.k).join(',');
 if(N.started&&N.hs&&N.hs.length>1){const S=api.S;if(S)for(const h of N.hs){const hc=S.cfg.hum.find(c=>c.id==='p'+h.k);const here=L.some(c=>c.k===h.k);if(hc&&!here&&!hc.bot){hc.bot=true;api.say(h.n+' disconnected. The CPU takes their player.')}else if(hc&&here&&hc.bot&&!hc.idle){hc.bot=false}}}
 if(old!==now&&!N.started&&!N.drafting)re()};
SRVX.mhLobby=N=>{if(!N.host||!N.cl||N.cl.length<2)return '';return `<div class="srOpt" id="srParty" style="justify-content:center;flex-direction:column;align-items:stretch;gap:4px;max-width:420px;margin:6px auto">${N.cl.map(c=>`<div style="display:flex;align-items:center;gap:6px"><b style="flex:1;text-align:left">${drEsc(c.n)}</b><button data-side="${c.k}" data-v="0" class="${N.side[c.k]===0?'on':''}">Home (with you)</button><button data-side="${c.k}" data-v="1" class="${N.side[c.k]===1?'on':''}">Away</button></div>`).join('')}</div>`};
SRVX.mhBind=(N,p,re)=>p.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{N.side[b.dataset.side]=+b.dataset.v;re()});
SRVX.mhHost=N=>{const cl=N.cl||[];if(cl.length<2){N.hs=null;return{}}N.hs=cl.map(c=>({k:c.k,n:c.n,tm:N.side[c.k]|0}));if(!N.hs.some(h=>h.tm===1))N.hs[N.hs.length-1].tm=1;N.inK={};N.lastK={};
 return{peers:N.hs.map(h=>({id:'p'+h.k,tm:h.tm})),multi:1}};
SRVX.mhPids=(N,S)=>{if(!N.hs||N.hs.length<2)return null;const o={};for(const h of N.hs){const c=S.cfg.hum.find(x=>x.id==='p'+h.k);if(c)o[h.k]=c.pid}return o};
SRVX.mhMe=(N,d)=>{if(!d.hs||d.hs.length<2)return{tm:1,cap:1,multi:0};const me=d.hs.find(h=>h.k===N.key);const tm=me?me.tm:1;const first=tm===0?null:d.hs.find(h=>h.tm===1);return{tm,cap:tm===0?0:(first&&first.k===N.key?1:0),multi:1}};
SRVX.mhInput=(N,api,d)=>{/* route a client's input into its own IN slot; returns false for the 1v1 path */if(!N.hs||N.hs.length<2||!d.k)return false;const S=api.S;const ip=api.IN['p'+d.k];if(!ip||!S)return true;
 N.lastK[d.k]=performance.now();const hc=S.cfg.hum.find(c=>c.id==='p'+d.k);if(hc&&hc.bot&&hc.idle){hc.bot=false;hc.idle=0}
 ip.mx=+d.mx||0;ip.mz=+d.mz||0;ip.spr=d.spr?1:0;ip.ax=+d.ax||0;for(const e of d.e||[]){if(e[0]<=(N.inK[d.k]|0))continue;N.inK[d.k]=e[0];ip.ev[e[1]]=e[2]}return true};
SRVX.mhIdle=(N,api)=>{if(!N.hs||N.hs.length<2)return;const S=api.S,now=performance.now();for(const h of N.hs){const c=S.cfg.hum.find(x=>x.id==='p'+h.k);if(c&&!c.bot&&now-(N.lastK[h.k]||N.lastIn)>6000){c.bot=true;c.idle=1;api.say(h.n+' is not responding. The CPU takes their player.')}}};
SRVX.mhSide=(N,k)=>N.hs&&N.hs.length>1||N.cl&&N.cl.length>1?(N.side&&N.side[k]!=null?N.side[k]:1):1;
{const h0=SRVX.hud;SRVX.hud=(st,me,view,H,cpuOnly)=>{h0(st,me,view,H,cpuOnly);let e=H.querySelector('#drCall');if(!e){e=document.createElement('div');e.id='drCall';e.className='drRep';e.style.top='118px';H.appendChild(e)}
 const g=st.g;const pk=g.pkN&&g.pkN[me.tm];const show=me.cap===0&&(g.ph==='call'||g.ph==='pre');const txt=show?(pk&&pk.cn===(g.cn|0)?'Captain called: '+pk.n+(g.play&&g.play.o===me.tm&&g.ph==='pre'?' \u00b7 B = pick your receiver':''):'Your captain is calling the play...'):'';
 if(e.textContent!==txt)e.textContent=txt;e.style.display=txt?'block':'none'}}

/* ---------- transport safety: no single room event over ~3 KB (the relay/room API can reject big events and drop the connection) ---------- */
SRVX.CK=2800;
SRVX.chunky=room=>{if(!room||room.__ck)return;room.__ck=1;const H={},on0=room.on.bind(room),em0=room.emit.bind(room);const parts={};
 room.on=(t,f)=>{(H[t]=H[t]||[]).push(f);const off=on0(t,f);return ()=>{H[t]=(H[t]||[]).filter(x=>x!==f);if(typeof off==='function')off()}};
 const em1=(t,d,L)=>{SRVX.evMax=Math.max(SRVX.evMax|0,L);if(SRVX.strict&&L>4096){SRVX.drop=(SRVX.drop|0)+1;return Promise.resolve()}return em0(t,d)};
 room.emit=(t,d)=>{let s;try{s=JSON.stringify(d)}catch(e){return Promise.resolve()}if(s.length<=SRVX.CK||t==='ck')return em1(t,d,s.length);
  const id=Math.random().toString(36).slice(2,9),n=Math.ceil(s.length/SRVX.CK);let pr;for(let k=0;k<n;k++){const o={i:id,n,k,t:String(t),d:s.slice(k*SRVX.CK,(k+1)*SRVX.CK)};pr=em1('ck',o,JSON.stringify(o).length)}return pr||Promise.resolve()};
 on0('ck',m=>{const c=m&&m.data;if(!c||typeof c.i!=='string'||typeof c.d!=='string'||!(c.n>0&&c.n<200))return;const P=parts[c.i]=parts[c.i]||{n:c.n,got:{},c:0,ts:Date.now()};if(P.got[c.k]==null){P.got[c.k]=c.d;P.c++}
  for(const k in parts)if(Date.now()-parts[k].ts>30000)delete parts[k];
  if(P.c===P.n){delete parts[c.i];let d;try{let s='';for(let k=0;k<P.n;k++)s+=P.got[k];d=JSON.parse(s)}catch(e){return}const msg=Object.assign({},m,{data:d});(H[c.t]||[]).slice().forEach(f=>{try{f(msg)}catch(e){console.warn(e)}})}})};
/* compact draft result: seed + picks + team per pick (+ traded flags + custom players); both sides rebuild the same rosters */
SRVX.rdPack=D=>({s:D.seed,p:D.picks.slice(),t:D.picks.map(id=>D.ptm[id]|0).join(''),v:Object.keys(D.pvia||{}).map(Number),cu:D.cu||null});
SRVX.rdRo=rd=>{try{const D=newDraft(rd.s|0,rd.cu||null,true);D.picks=(rd.p||[]).map(x=>x|0);D.ptm={};D.picks.forEach((id,i)=>D.ptm[id]=+String(rd.t||'')[i]||0);D.pvia={};(rd.v||[]).forEach(id=>D.pvia[id]=1);D.done=true;return drRosters(D)}catch(e){console.warn('rdRo',e);return null}};

/* short position label for the selected-player tag */
function drPosL(r){r=String(r||'');return /^LB/.test(r)?'LB':/^CB/.test(r)?'CB':r==='FS'||r==='SS'?'S':/^DE/.test(r)?'DE':/^DT/.test(r)?'DT':r}
/* ===== TEAM BUILDER: custom teams with a layered logo (shape + mascot + collegiate letters), saved to localStorage.
   Custom teams live at the end of TEAMS. Online, the small team spec travels in presence / cfg and the other side registers it. */
const LM_KEY='srv_custom';const LM_BASE=TEAMS.length;SRVX.base=LM_BASE;
const LM_SHAPES=['shield','circle','diamond','banner','star','stripes','chevron','none'];
const LM_FONTS=['900 {S}px "Arial Black","Arial Bold",Impact,sans-serif','900 {S}px "Rockwell","Roboto Slab",Georgia,serif','italic 900 {S}px "Arial Black",Impact,sans-serif'];
const LM_FN=['Block','Slab','Italic'];
const LM_SW=['#bf5700','#9e1b32','#0021a5','#00274c','#154733','#461d7c','#f56600','#ffcb05','#c99700','#111111','#ffffff','#a7b1b7','#008e97','#e41c38','#5c2e1f','#7a0019'];
const lmHex=c=>/^#[0-9a-f]{6}$/i.test(String(c))?String(c).toLowerCase():null;
const lmMascots=()=>(typeof MASCOTS!=='undefined'&&typeof mascotDraw==='function')?Object.keys(MASCOTS):[];
function lmClean(t){if(!t||typeof t!=='object')return null;const s=v=>String(v==null?'':v).replace(/[<>"&]/g,'').slice(0,16);const cl=t.cl||{};
 const a=String(t.a||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);const p=lmHex(t.p)||'#1f3b73',sc=lmHex(t.s)||'#ffffff';
 return{id:String(t.id||'').replace(/[^a-z0-9]/gi,'').slice(0,16)||'c'+Math.random().toString(36).slice(2,9),c:s(t.c)||'Custom',n:s(t.n)||'Team',a:a.length>=2?a:'CUS',p,s:sc,h:p,r:[83,83,83],
  lg:['shield',(String(cl.tx||a).toUpperCase().replace(/[^A-Z]/g,'').slice(0,2))||'C'],
  cl:{b:LM_SHAPES.includes(cl.b)?cl.b:'shield',m:lmMascots().includes(cl.m)?cl.m:(typeof cl.m==='string'&&/^[a-z]{2,12}$/.test(cl.m)?cl.m:''),tx:String(cl.tx==null?a.slice(0,2):cl.tx).toUpperCase().replace(/[^A-Z]/g,'').slice(0,3),tc:lmHex(cl.tc)||sc,oc:lmHex(cl.oc)||'#111111',sz:clamp(+cl.sz||1,0.6,1.3),f:clamp(cl.f|0,0,LM_FONTS.length-1),L:lmCleanL(cl.L)}}}
let LM_LIST=(()=>{try{return (JSON.parse(localStorage.getItem(LM_KEY)||'[]')||[]).map(lmClean).filter(Boolean).slice(0,12)}catch(e){return[]}})();
LM_LIST.forEach(t=>TEAMS.push(t));
if(SRV_PREF.t!=null&&SRV_PREF.t>=TEAMS.length)delete SRV_PREF.t;if(SRV_PREF.o!=null&&SRV_PREF.o>=TEAMS.length)delete SRV_PREF.o;
const lmSave=()=>{try{localStorage.setItem(LM_KEY,JSON.stringify(LM_LIST))}catch(e){}};
SRVX.spec=i=>{const T=TEAMS[i];if(!T||!T.cl)return null;return{id:T.id,c:T.c,n:T.n,a:T.a,p:T.p,s:T.s,cl:T.cl}};
SRVX.reg=sp=>{const t=lmClean(sp);if(!t)return 0;const i=TEAMS.findIndex(T=>T.cl&&T.id===t.id);if(i>=0){if(TEAMS[i].tmp)Object.assign(TEAMS[i],t);return i}t.tmp=1;TEAMS.push(t);return TEAMS.length-1};
SRVX.tIdx=pr=>pr&&pr.ts?SRVX.reg(pr.ts):((pr&&pr.t|0)<LM_BASE?pr.t|0:0);
SRVX.mapT=d=>d.t.map((t,i)=>d.ts&&d.ts[i]?SRVX.reg(d.ts[i]):((t|0)<LM_BASE?t|0:0));
/* ---------- drawing (called from the start of logoDraw) ---------- */
function lmShape(x,b,r){x.beginPath();
 if(b==='circle'){x.arc(0,0,r,0,PI*2)}
 else if(b==='diamond'){x.moveTo(0,-r*1.02);x.lineTo(r*0.92,0);x.lineTo(0,r*1.02);x.lineTo(-r*0.92,0)}
 else if(b==='banner'){const w=r,h=r*0.62;x.moveTo(-w,-h);x.lineTo(w,-h);x.lineTo(w*0.82,0);x.lineTo(w,h);x.lineTo(-w,h);x.lineTo(-w*0.82,0)}
 else if(b==='stripes'){for(const o of [-0.62,0,0.62]){x.moveTo(-r*0.35+o*r,r*0.95);x.lineTo(o*r+r*0.05,r*0.95);x.lineTo(o*r+r*0.35,-r*0.95);x.lineTo(o*r-r*0.05,-r*0.95);x.closePath()}return}
 else if(b==='chevron'){x.moveTo(-r,-r*0.35);x.lineTo(0,r*0.45);x.lineTo(r,-r*0.35);x.lineTo(r,r*0.15);x.lineTo(0,r*0.95);x.lineTo(-r,r*0.15)}
 else if(b==='none'){return}
 else if(b==='star'){for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*0.5:r*1.04;x.lineTo(Math.cos(a)*q,Math.sin(a)*q+r*0.06)}}
 else{/* shield */x.moveTo(-r*0.86,-r*0.86);x.quadraticCurveTo(0,-r*1.04,r*0.86,-r*0.86);x.lineTo(r*0.86,-r*0.1);x.quadraticCurveTo(r*0.8,r*0.62,0,r*1.02);x.quadraticCurveTo(-r*0.8,r*0.62,-r*0.86,-r*0.1)}
 x.closePath()}
function lmDark(h){const c=parseInt(h.slice(1),16);return 'rgb('+[c>>16&255,c>>8&255,c&255].map(v=>Math.round(v*0.4)).join(',')+')'}
function clDraw(x,T,cx,cy,R){const c=T.cl;if(!c)return false;x.save();x.translate(cx,cy);x.lineJoin='round';
 const dk=lmDark(T.p);if(c.b!=='none'){lmShape(x,c.b,R*0.97);x.fillStyle=dk;x.fill();lmShape(x,c.b,R*0.85);x.fillStyle=T.s;x.fill();lmShape(x,c.b,R*0.74);x.fillStyle=T.p;x.fill()}
 const ms=lmMascots().includes(c.m)?c.m:'';const tx=c.tx||'';
 if(ms){try{mascotDraw(x,Object.assign({},T,{ms}),0,tx?-R*0.16:0,R*(tx?0.5:0.64))}catch(e){}}
 if(tx){const base=ms?0.4:(tx.length===1?1.0:tx.length===2?0.78:0.58);const fs=Math.max(4,R*base*c.sz);x.font=LM_FONTS[c.f].replace('{S}',fs.toFixed(1));x.textAlign='center';x.textBaseline='middle';
  const w=x.measureText(tx).width,maxW=R*(c.b==='star'?0.95:1.3);const sx=w>maxW?maxW/w:1;x.save();x.translate(0,ms?R*0.46:R*0.06);x.scale(sx,1);x.lineJoin='miter';x.miterLimit=3;
  x.lineWidth=fs*0.34;x.strokeStyle=dk;x.strokeText(tx,0,0);x.lineWidth=fs*0.19;x.strokeStyle=c.oc;x.strokeText(tx,0,0);x.fillStyle=c.tc;x.fillText(tx,0,0);x.restore()}
 (c.L||[]).forEach(ly=>{try{lmLayer(x,T,ly,R)}catch(e){}});x.restore();return true}
/* ---------- the builder panel ---------- */
const LM_CSS=`.lmG{display:grid;grid-template-columns:230px minmax(0,1fr);gap:12px}.lmPv{display:flex;flex-direction:column;align-items:center;gap:8px;background:#f3f5f9;border-radius:14px;padding:10px}
.lmPv canvas{width:190px;height:190px}.lmF{display:flex;flex-direction:column;gap:7px;min-width:0}.lmRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font:900 12.5px Nunito}.lmRow>label{min-width:78px}
.lmF input[type=text]{min-height:36px;border:2px solid #dfe4ee;border-radius:9px;padding:0 9px;font:800 14px Nunito;flex:1;min-width:90px;max-width:220px}
.lmSw{width:24px!important;height:24px!important;min-height:0!important;min-width:0!important;flex:none;border-radius:7px;border:2px solid #0002;padding:0;cursor:pointer;box-shadow:none}.lmRow input[type=color]{min-height:0!important}.lmB{justify-content:center}.lmSw.on{box-shadow:0 0 0 3px #1d2433}
.lmF input[type=color]{width:38px;height:30px;border:0;padding:0;background:none}
.lmB{min-height:40px;min-width:44px;border:2px solid #dfe4ee;border-radius:10px;background:#fff;padding:2px 6px;display:flex;flex-direction:column;align-items:center;font:800 10px Nunito;color:#1d2433}.lmB.on{border-color:#1d2433;background:#e8ecf3}.lmB canvas{width:34px;height:34px}
.lmSaved{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.lmCard{display:flex;align-items:center;gap:6px;background:#f3f5f9;border-radius:12px;padding:5px 8px;font:900 12px Nunito}.lmCard img{width:38px;height:38px}.lmCard button{min-height:32px;border:0;border-radius:8px;padding:0 9px;font:900 12px Nunito;background:#e8ecf3}
.lmJer{display:flex;gap:8px;align-items:center}.lmChip{border-radius:8px;padding:3px 8px;font:900 13px Nunito;display:flex;align-items:center;gap:5px}
@media (max-width:640px){.lmG{grid-template-columns:1fr}.lmPv{flex-direction:row;justify-content:center;flex-wrap:wrap}.lmPv canvas{width:120px;height:120px}.lmRow>label{min-width:100%}}
@media (max-height:460px){.lmG{grid-template-columns:170px minmax(0,1fr)}.lmPv canvas{width:130px;height:130px}}`;
function lmIcon(fn){const c=document.createElement('canvas');c.width=c.height=68;fn(c.getContext('2d'));return c}
function lmOpen(panel,api,cur){if(!document.getElementById('lmCss')){const s=document.createElement('style');s.id='lmCss';s.textContent=LM_CSS;document.head.appendChild(s)}
 let T=lmClean({c:'Austin',n:'Longhorns',a:'AUS',p:'#bf5700',s:'#ffffff',cl:{b:'shield',m:lmMascots().includes('longhorn')?'longhorn':'',tx:'A',tc:'#ffffff',oc:'#111111',sz:1,f:0}});let edit=null;
 const startFrom=i=>{const S0=TEAMS[i];if(S0&&S0.cl&&!S0.tmp){T=lmClean(S0);edit=S0.id}};if(cur!=null)startFrom(cur);
 const esc_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const sw=(k,v)=>LM_SW.map(c=>`<button class="lmSw${c===v?' on':''}" data-sw="${k}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')+`<input type="color" data-cp="${k}" value="${v}">`;
 const close=()=>{panel.innerHTML='';api.panelKey='';api.setupMenu()};
 function paint(){const ms=lmMascots();const mine=LM_LIST;
  panel.innerHTML=`<div class="srPan" id="lmPan"><div class="srBox" style="max-width:900px"><div class="srHd" style="background:linear-gradient(90deg,#ef6c00,#b84d00)"><div style="flex:1;min-width:0"><h2>Team Builder</h2><div style="font:800 12px Nunito;opacity:.92">Make your own program, colours and logo. It shows on the scoreboard, midfield and jerseys, online too.</div></div><button class="srBtn" id="lmSave" style="background:#2e9d4f;min-height:42px">Save &amp; use</button><button class="srBtn" id="lmX" style="min-height:42px">Back</button></div>
  <div class="srScroll"><div class="lmG"><div class="lmPv"><canvas id="lmCv" width="380" height="380"></canvas><div class="lmJer"><div class="lmChip" id="lmBug"></div><canvas id="lmJ" width="120" height="120" style="width:64px;height:64px"></canvas></div></div>
  <div class="lmF">
   <div class="lmRow"><label>School / city</label><input type="text" id="lmC" maxlength="14" value="${esc_(T.c)}"><input type="text" id="lmN" maxlength="14" value="${esc_(T.n)}" placeholder="Nickname"></div>
   <div class="lmRow"><label>Abbreviation</label><input type="text" id="lmA" maxlength="4" value="${esc_(T.a)}" style="max-width:90px;text-transform:uppercase"><span style="font:700 11px Nunito;color:#5a6274">2-4 letters</span></div>
   <div class="lmRow"><label>Primary</label>${sw('p',T.p)}</div><div class="lmRow"><label>Secondary</label>${sw('s',T.s)}</div>
   <div class="lmRow"><label>Shape</label><span id="lmShapes" style="display:flex;gap:5px;flex-wrap:wrap"></span></div>
   ${ms.length?`<div class="lmRow"><label>Mascot</label><span id="lmMs" style="display:flex;gap:5px;flex-wrap:wrap"></span></div>`:''}
   <div class="lmRow"><label>Letters</label><input type="text" id="lmTx" maxlength="3" value="${esc_(T.cl.tx)}" style="max-width:80px;text-transform:uppercase">${LM_FN.map((f,i)=>`<button class="lmB${T.cl.f===i?' on':''}" data-f="${i}" style="font:${LM_FONTS[i].replace('{S}','15')};min-width:56px">${f}</button>`).join('')}</div>
   <div class="lmRow"><label>Letter size</label><input type="range" id="lmSz" min="0.6" max="1.3" step="0.05" value="${T.cl.sz}" style="flex:1;max-width:220px"></div>
   <div class="lmRow"><label>Letter fill</label>${sw('tc',T.cl.tc)}</div><div class="lmRow"><label>Outline</label>${sw('oc',T.cl.oc)}</div>
   <div class="lmRow"><label>Add layer</label>${[['shape','Shape'],['text','Letters / numbers'],['icon','Icon'],['mascot','Mascot']].filter(q=>q[0]!=='mascot'||ms.length).map(q=>`<button class="lmB" data-addl="${q[0]}" style="min-width:60px">+ ${q[1]}</button>`).join('')}<span style="font:700 11px Nunito;color:#5a6274">${(T.cl.L||[]).length}/${LM_LMAX}</span></div>
   <div id="lmLy">${lmLayerUI(T,ms,esc_)}</div>
  </div></div>
  <div style="font:900 13px Nunito;margin-top:10px">Your saved teams</div><div class="lmSaved" id="lmSaved">${mine.length?'':'<span style="font:700 12px Nunito;color:#5a6274">None yet. Save one above.</span>'}</div></div></div></div>`;
  const $=s=>panel.querySelector(s);
  const shp=$('#lmShapes');LM_SHAPES.forEach(b=>{const e=document.createElement('button');e.className='lmB'+(T.cl.b===b?' on':'');e.dataset.b=b;e.appendChild(lmIcon(x=>{x.translate(34,34);lmShape(x,b,28);x.fillStyle=T.p;x.fill();x.lineWidth=4;x.strokeStyle=T.s;x.stroke()}));e.append(b);shp.appendChild(e)});
  const mse=$('#lmMs');if(mse){['',...ms].forEach(m=>{const e=document.createElement('button');e.className='lmB'+(T.cl.m===m?' on':'');e.dataset.m=m;if(m)e.appendChild(lmIcon(x=>{try{mascotDraw(x,Object.assign({},T,{ms:m}),34,36,30)}catch(er){}}));else e.append('none');if(m)e.append(m);mse.appendChild(e)})}
  const sv=$('#lmSaved');mine.forEach(S0=>{const d=document.createElement('div');d.className='lmCard';d.innerHTML=`${logoSVG(S0,38)}<span>${esc_(tName(S0))}<br><small style="opacity:.7">${esc_(S0.a)}</small></span><button data-use="${S0.id}" style="background:#2e9d4f;color:#fff">Use</button><button data-ed="${S0.id}">Edit</button><button data-del="${S0.id}" style="background:#fde2e2">Delete</button>`;sv.appendChild(d)});
  preview();
  const upd=()=>{T=lmClean(Object.assign({},T,{id:T.id,c:$('#lmC').value,n:$('#lmN').value,a:$('#lmA').value,cl:Object.assign({},T.cl,{tx:$('#lmTx').value,sz:+$('#lmSz').value})}));preview()};
  ['#lmC','#lmN','#lmA','#lmTx','#lmSz'].forEach(s=>$(s).oninput=upd);
  panel.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{setC(b.dataset.sw,b.dataset.c)});panel.querySelectorAll('[data-cp]').forEach(b=>b.oninput=()=>setC(b.dataset.cp,b.value));
  panel.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{upd();T.cl.b=b.dataset.b;paint()});panel.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{upd();T.cl.m=b.dataset.m;paint()});
  panel.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{upd();T.cl.f=+b.dataset.f;paint()});
  panel.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{const i=TEAMS.findIndex(x=>x.cl&&x.id===b.dataset.use);if(i>=0){SRV_PREF.t=i;if(SRV_PREF.o===i)SRV_PREF.o=0;savePref()}close()});
  panel.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{startFrom(TEAMS.findIndex(x=>x.cl&&x.id===b.dataset.ed));paint()});
  panel.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del;const i=TEAMS.findIndex(x=>x.cl&&x.id===id);LM_LIST=LM_LIST.filter(x=>x.id!==id);lmSave();
   if(i>=0){TEAMS.splice(i,1);['t','o'].forEach(k=>{if(SRV_PREF[k]===i)delete SRV_PREF[k];else if(SRV_PREF[k]>i)SRV_PREF[k]--});savePref()}if(edit===id)edit=null;paint()});
  panel.querySelectorAll('[data-addl]').forEach(b=>b.onclick=()=>{upd();const L=T.cl.L=T.cl.L||[];if(L.length>=LM_LMAX)return;const k=b.dataset.addl;L.push(lmCleanLy({k,v:k==='shape'?'circle':k==='text'?'7':k==='icon'?'bolt':(ms[0]||''),c:k==='shape'?T.s:'#ffcb05',o:'#111111',x:0,y:0,s:k==='shape'?0.5:0.6,r:0,f:0}));paint()});
  panel.querySelectorAll('[data-ly]').forEach(e=>{const i=+e.dataset.ly,f=e.dataset.lf;const ev=e.tagName==='BUTTON'?'onclick':(e.type==='range'||e.type==='color'||e.type==='text')?'oninput':'onchange';
   e[ev]=()=>{const L=T.cl.L||[];const ly=L[i];if(!ly)return;if(f==='del'){L.splice(i,1);upd();paint();return}if(f==='up'||f==='dn'){const j=i+(f==='up'?1:-1);if(j>=0&&j<L.length){L[i]=L[j];L[j]=ly}upd();paint();return}
    let v=e.dataset.v!=null?e.dataset.v:e.value;if(['x','y','s','r','f'].includes(f))v=+v;ly[f]=v;L[i]=lmCleanLy(ly);if(e.type==='range'||e.type==='text'||e.type==='color')preview();else paint()}});
  $('#lmX').onclick=close;
  $('#lmSave').onclick=()=>{upd();let i=edit?TEAMS.findIndex(x=>x.cl&&x.id===edit&&!x.tmp):-1;if(i>=0){T.id=edit;Object.assign(TEAMS[i],T);LM_LIST=LM_LIST.map(x=>x.id===edit?TEAMS[i]:x)}else{if(LM_LIST.length>=12){const old=LM_LIST.shift();const j=TEAMS.indexOf(old);if(j>=0)TEAMS.splice(j,1)}T.id='c'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);const t=Object.assign({},T);TEAMS.push(t);LM_LIST.push(t);i=TEAMS.length-1}
   lmSave();SRV_PREF.t=i;if(SRV_PREF.o===i)SRV_PREF.o=0;savePref();close()}}
 function setC(k,v){const $=s=>panel.querySelector(s);const keep={c:$('#lmC').value,n:$('#lmN').value,a:$('#lmA').value,tx:$('#lmTx').value,sz:+$('#lmSz').value};
  const t=Object.assign({},T,{c:keep.c,n:keep.n,a:keep.a,cl:Object.assign({},T.cl,{tx:keep.tx,sz:keep.sz})});if(k==='p'||k==='s')t[k]=v;else t.cl[k]=v;T=lmClean(t);paint()}
 function preview(){const cv=panel.querySelector('#lmCv');if(!cv)return;const x=cv.getContext('2d');x.clearRect(0,0,380,380);logoDraw(x,T,190,190,170);
  const bug=panel.querySelector('#lmBug');bug.style.background=T.p;bug.style.color=lum(T.p)>0.6?'#111':'#fff';bug.innerHTML=logoSVG(T,24)+'<span>'+esc_(T.a)+'</span><span>21</span>';
  const j=panel.querySelector('#lmJ').getContext('2d');j.clearRect(0,0,120,120);j.fillStyle=T.p;j.beginPath();j.moveTo(30,14);j.lineTo(48,8);j.quadraticCurveTo(60,20,72,8);j.lineTo(90,14);j.lineTo(112,40);j.lineTo(96,54);j.lineTo(90,46);j.lineTo(90,112);j.lineTo(30,112);j.lineTo(30,46);j.lineTo(24,54);j.lineTo(8,40);j.closePath();j.fill();j.lineWidth=4;j.strokeStyle=T.s;j.stroke();
  j.font='900 40px Nunito,Arial Black';j.textAlign='center';j.textBaseline='middle';j.lineWidth=6;j.strokeStyle=T.s;j.strokeText('7',60,72);j.fillStyle=lum(T.p)>0.6?'#111':'#fff';j.fillText('7',60,72)}
 paint();SRVX.lm={get T(){return T}}}

/* ---------- free-form logo layers: shapes, letters/numbers, icons, mascots; each with colour, outline, size, position, rotation ---------- */
const LM_LMAX=8;const LM_ICONS=['bolt','flame','crown','anchor','paw','wing','horn','star'];
function lmCleanLy(l){if(!l||typeof l!=='object')return null;const k=['shape','text','icon','mascot'].includes(l.k)?l.k:'shape';let v=String(l.v==null?'':l.v);
 if(k==='shape')v=LM_SHAPES.includes(v)&&v!=='none'?v:'circle';else if(k==='icon')v=LM_ICONS.includes(v)?v:'bolt';else if(k==='text')v=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'1';else v=/^[a-z]{2,12}$/.test(v)?v:'';
 const n=(q,a,b,d)=>clamp(isFinite(+q)?+q:d,a,b);return{k,v,c:lmHex(l.c)||'#ffffff',o:lmHex(l.o)||'#111111',x:+n(l.x,-1,1,0).toFixed(2),y:+n(l.y,-1,1,0).toFixed(2),s:+n(l.s,0.15,1.6,0.6).toFixed(2),r:Math.round(n(l.r,-180,180,0)),f:n(l.f|0,0,LM_FONTS.length-1,0)|0}}
function lmCleanL(L){return Array.isArray(L)?L.slice(0,LM_LMAX).map(lmCleanLy).filter(Boolean):[]}
function lmIconPath(x,k,r){x.beginPath();const P=pts=>{pts.forEach(([a,b],i)=>i?x.lineTo(a*r,b*r):x.moveTo(a*r,b*r));x.closePath()};
 if(k==='bolt')P([[0.15,-1],[-0.55,0.1],[-0.05,0.1],[-0.25,1],[0.55,-0.2],[0.05,-0.2],[0.3,-1]]);
 else if(k==='flame'){x.moveTo(0,r);x.bezierCurveTo(-0.75*r,r,-0.85*r,0.2*r,-0.45*r,-0.25*r);x.bezierCurveTo(-0.35*r,0.1*r,-0.15*r,0.15*r,-0.1*r,0);x.bezierCurveTo(-0.3*r,-0.5*r,0,-0.8*r,0.1*r,-r);x.bezierCurveTo(0.2*r,-0.55*r,0.85*r,-0.3*r,0.7*r,0.35*r);x.bezierCurveTo(0.6*r,0.8*r,0.35*r,r,0,r);x.closePath()}
 else if(k==='crown')P([[-0.9,0.6],[-0.95,-0.55],[-0.45,-0.05],[0,-0.75],[0.45,-0.05],[0.95,-0.55],[0.9,0.6]]);
 else if(k==='anchor'){x.lineWidth=r*0.22;x.lineCap='round';x.moveTo(0,-0.75*r);x.lineTo(0,0.85*r);x.moveTo(-0.45*r,-0.35*r);x.lineTo(0.45*r,-0.35*r);x.moveTo(-0.8*r,0.25*r);x.quadraticCurveTo(-0.6*r,0.95*r,0,0.9*r);x.quadraticCurveTo(0.6*r,0.95*r,0.8*r,0.25*r);x.moveTo(0.22*r,-0.85*r);x.arc(0,-0.85*r,0.22*r,0,PI*2);return 'stroke'}
 else if(k==='paw'){x.ellipse(0,0.35*r,0.5*r,0.42*r,0,0,PI*2);for(const [a,b,q] of [[-0.62,-0.2,0.2],[-0.25,-0.62,0.22],[0.25,-0.62,0.22],[0.62,-0.2,0.2]]){x.moveTo(a*r+q*r,b*r);x.ellipse(a*r,b*r,q*r,q*1.25*r,0,0,PI*2)}}
 else if(k==='wing'){x.moveTo(-0.9*r,0.2*r);x.quadraticCurveTo(-0.2*r,-0.95*r,0.95*r,-0.75*r);x.lineTo(0.6*r,-0.45*r);x.lineTo(0.9*r,-0.35*r);x.lineTo(0.5*r,-0.05*r);x.lineTo(0.8*r,0.05*r);x.lineTo(0.35*r,0.3*r);x.lineTo(0.6*r,0.42*r);x.quadraticCurveTo(-0.3*r,0.75*r,-0.9*r,0.2*r);x.closePath()}
 else if(k==='horn'){x.moveTo(-0.95*r,-0.6*r);x.quadraticCurveTo(-0.6*r,0.2*r,-0.15*r,0.15*r);x.lineTo(0.15*r,0.15*r);x.quadraticCurveTo(0.6*r,0.2*r,0.95*r,-0.6*r);x.quadraticCurveTo(0.55*r,0.55*r,0.12*r,0.5*r);x.lineTo(0.08*r,0.85*r);x.lineTo(-0.08*r,0.85*r);x.lineTo(-0.12*r,0.5*r);x.quadraticCurveTo(-0.55*r,0.55*r,-0.95*r,-0.6*r);x.closePath()}
 else{for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*0.45:r;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath()}return 'fill'}
function lmLayer(x,T,l,R){if(!l)return;x.save();x.translate(l.x*R*0.8,l.y*R*0.8);x.rotate(l.r*PI/180);const r=R*l.s;x.lineJoin='round';
 if(l.k==='shape'){lmShape(x,l.v,r);x.lineWidth=Math.max(1,r*0.1);x.strokeStyle=l.o;x.stroke();x.fillStyle=l.c;x.fill()}
 else if(l.k==='icon'){const m=lmIconPath(x,l.v,r);if(m==='stroke'){const w=x.lineWidth;x.strokeStyle=l.o;x.lineWidth=w*1.7;x.stroke();x.strokeStyle=l.c;x.lineWidth=w;x.stroke()}else{x.lineWidth=Math.max(1,r*0.14);x.strokeStyle=l.o;x.stroke();x.fillStyle=l.c;x.fill()}}
 else if(l.k==='text'&&l.v){const fs=Math.max(4,r*(l.v.length===1?1.5:l.v.length===2?1.15:0.85));x.font=LM_FONTS[l.f].replace('{S}',fs.toFixed(1));x.textAlign='center';x.textBaseline='middle';x.lineJoin='miter';x.miterLimit=3;x.lineWidth=fs*0.2;x.strokeStyle=l.o;x.strokeText(l.v,0,0);x.fillStyle=l.c;x.fillText(l.v,0,0)}
 else if(l.k==='mascot'&&lmMascots().includes(l.v)){try{mascotDraw(x,Object.assign({},T,{ms:l.v}),0,0,r)}catch(e){}}
 x.restore()}
function lmLayerUI(T,ms,E){const L=T.cl.L||[];if(!L.length)return '<div style="font:700 11.5px Nunito;color:#5a6274">Stack shapes, letters, numbers, icons and mascots. Each layer has its own colour, outline, size, position and rotation.</div>';
 const SW=['#ffffff','#111111','#ffcb05','#bf5700','#9e1b32','#0021a5','#154733','#a7b1b7'];
 return L.map((l,i)=>{const vals=l.k==='shape'?LM_SHAPES.filter(q=>q!=='none'):l.k==='icon'?LM_ICONS:l.k==='mascot'?ms:null;
  return `<div class="lmLy" style="border:2px solid #dfe4ee;border-radius:10px;padding:5px 6px;margin:3px 0;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font:800 11px Nunito">
  <b style="min-width:54px">${i+1}. ${l.k}</b>${vals?`<select data-ly="${i}" data-lf="v">${vals.map(v=>`<option${v===l.v?' selected':''}>${v}</option>`).join('')}</select>`:`<input type="text" data-ly="${i}" data-lf="v" maxlength="3" value="${E(l.v)}" style="max-width:60px;min-height:30px;text-transform:uppercase"><select data-ly="${i}" data-lf="f">${LM_FN.map((f,j)=>`<option value="${j}"${j===l.f?' selected':''}>${f}</option>`).join('')}</select>`}
  ${l.k!=='mascot'?`<span>Fill</span>${SW.map(c=>`<button class="lmSw${c===l.c?' on':''}" data-ly="${i}" data-lf="c" data-v="${c}" style="background:${c}"></button>`).join('')}<input type="color" data-ly="${i}" data-lf="c" value="${l.c}"><span>Outline</span><input type="color" data-ly="${i}" data-lf="o" value="${l.o}">`:''}
  <span>Size</span><input type="range" data-ly="${i}" data-lf="s" min="0.15" max="1.6" step="0.05" value="${l.s}" style="width:80px"><span>X</span><input type="range" data-ly="${i}" data-lf="x" min="-1" max="1" step="0.05" value="${l.x}" style="width:70px"><span>Y</span><input type="range" data-ly="${i}" data-lf="y" min="-1" max="1" step="0.05" value="${l.y}" style="width:70px"><span>Rotate</span><input type="range" data-ly="${i}" data-lf="r" min="-180" max="180" step="5" value="${l.r}" style="width:80px">
  <button class="lmB" data-ly="${i}" data-lf="up" title="Bring forward" style="min-height:30px;min-width:30px">\u25b2</button><button class="lmB" data-ly="${i}" data-lf="dn" title="Send back" style="min-height:30px;min-width:30px">\u25bc</button><button class="lmB" data-ly="${i}" data-lf="del" title="Delete layer" style="min-height:30px;min-width:30px;background:#fde2e2">\u2715</button></div>`}).join('')}
/* ===== 64-team picker (conference tabs), Create a Team (ftCreateTeamUI), custom FT teams in TEAMS, online team spec, save migration ===== */
/* custom FT teams sit after the team builder ones; T.ftc marks them, T.gone hides one deleted this session */
function ftSync(){const L=ftCustomList();const ids={};L.forEach(t=>{ids[t.id]=1;const i=TEAMS.findIndex(T=>T.ftc&&T.ft===t.id);const G=ftGameTeam(t);G.ftc=1;if(i>=0){delete TEAMS[i].gone;delete TEAMS[i].tmp;Object.assign(TEAMS[i],G)}else TEAMS.push(G)});
 TEAMS.forEach((T,i)=>{if(T.ftc&&!T.tmp&&!ids[T.ft]){T.gone=1;['t','o'].forEach(k=>{if(SRV_PREF[k]===i)SRV_PREF[k]=k==='t'?0:1})}});try{savePref()}catch(e){}}
ftSync();
/* saved preferences from v10 and older index the 16 v1 teams */
/* v15: the 16 classic programs are back at CL_BASE.. (64-79); everything that was after the 64 FT teams moved up by 16 */
if(!SRV_PREF.expanded){
 if(SRV_PREF.tv===3||SRV_PREF.tv===2)for(const k of ['t','o'])if(SRV_PREF[k]>=(SRV_PREF.tv===3?80:64))SRV_PREF[k]+=FT_BASE-80;
 SRV_PREF.expanded=true;savePref();
}
if(SRV_PREF.tv===2){['t','o'].forEach(k=>{if(SRV_PREF[k]!=null&&SRV_PREF[k]>=CL_BASE)SRV_PREF[k]+=TEAMS_V1.length});SRV_PREF.tv=3;['t','o'].forEach(k=>{if(SRV_PREF[k]!=null&&!TEAMS[SRV_PREF[k]])delete SRV_PREF[k]});savePref()}
if(SRV_PREF.tv!==3){['t','o'].forEach(k=>{if(SRV_PREF[k]!=null)SRV_PREF[k]=teamV1(SRV_PREF[k])});SRV_PREF.tv=3;['t','o'].forEach(k=>{if(SRV_PREF[k]!=null&&!TEAMS[SRV_PREF[k]])delete SRV_PREF[k]});savePref()}
if(SRV_PREF.ftv!==FT_TV){['t','o'].forEach(k=>{if(SRV_PREF[k]!=null&&SRV_PREF[k]<FT_V1IDS.length)SRV_PREF[k]=ftMigIdx(SRV_PREF[k])});if(SRV_PREF.o===SRV_PREF.t&&SRV_PREF.t!=null){const cf=(TEAMS[SRV_PREF.t].ftT||{}).conf;let j=TEAMS.findIndex((T,i)=>i!==SRV_PREF.t&&i<FT_BASE&&T.ftT&&T.ftT.conf===cf);SRV_PREF.o=j>=0?j:CL_BASE+1}SRV_PREF.ftv=FT_TV;savePref()}
if(SRV_PREF.t==null){SRV_PREF.t=CL_BASE;if(SRV_PREF.o==null)SRV_PREF.o=CL_BASE+1}/* never picked: classic Columbus vs Ann Arbor, as in v10 */
/* online: a custom FT team travels as its cleaned object */
(()=>{const sp0=SRVX.spec,rg0=SRVX.reg;
 SRVX.spec=i=>{const T=TEAMS[i];if(T&&T.ftc)return{ftc:ftCleanTeam(T.ftT)};return sp0(i)};
 SRVX.reg=sp=>{if(sp&&sp.ftc){const t=ftCleanTeam(sp.ftc);if(!t)return 0;const i=TEAMS.findIndex(T=>T.ftc&&T.ft===t.id);if(i>=0){if(TEAMS[i].tmp)Object.assign(TEAMS[i],ftGameTeam(t),{ftc:1,tmp:1});return i}const G=ftGameTeam(t);G.ftc=1;G.tmp=1;TEAMS.push(G);return TEAMS.length-1}return rg0(sp)}})();
const ftGrp=i=>{const T=TEAMS[i];if(!T||T.hs||T.gone||T.tmp)return null;if(T.ftc||T.cl)return 'cus';return T.ftT?T.ftT.conf:'cus'};
const SRV_CF={};
const FTP_CSS=`.ftTabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 0 6px;padding-bottom:2px}.ftTabs::-webkit-scrollbar{display:none}
.ftTabs button{flex:0 0 auto;border:0;border-radius:9px;padding:0 11px;min-height:34px;font:900 11.5px Nunito;letter-spacing:.4px;background:#e7eaf0;color:#3a4256;box-shadow:inset 0 -2px 0 rgba(0,0,0,.12)}
.ftTabs button.on{color:#fff;box-shadow:inset 0 -2px 0 rgba(0,0,0,.3)}.ftTabs button i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1px}
#srv .ftCg{display:none}#srv .ftCg.on{display:grid}.ftCn{font:800 11.5px Nunito;color:#5a6274;margin:-2px 0 5px}.ftCn b{color:#1d2433}
.srTeam.ftMk{background:repeating-linear-gradient(135deg,#f1f3f7 0 8px,#e6e9f0 8px 16px)!important;color:#1d2433;border:3px dashed #9aa3b5;justify-content:center;font:900 12px Nunito}.srTeam.ftMk b{font-size:24px;line-height:1}
.ftEmpty{grid-column:1/-1;font:700 12px Nunito;color:#5a6274;padding:6px 2px}
#ftcWrap{position:absolute;inset:0;pointer-events:auto;background:rgba(10,14,24,.78);display:flex;align-items:center;justify-content:center;padding:58px 10px 10px;z-index:5}
#ftcWrap .ftcHost{width:min(1000px,100%);height:min(720px,100%);background:#fff;border-radius:16px;overflow:hidden;position:relative}
@media (max-height:460px){#ftcWrap{padding:52px 6px 6px}#ftcWrap .ftcHost{height:100%}}`;
function ftPickCss(){if(document.getElementById('ftpCss'))return;const st=document.createElement('style');st.id='ftpCss';st.textContent=FTP_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
/* the team grid for the setup menu: one tab per conference + Custom; every group is in the DOM, the tab only toggles which one shows */
function srvPick(sel,dk){try{ftPickCss()}catch(e){}const cur=SRV_CF[dk]||ftGrp(sel)||FT_CONFS[0].id;const groups=FT_CONFS.map(c=>[c.id,c.sh,c.c,c.n+' &middot; '+c.rg]).concat([['cus','CUSTOM','#ef6c00','Your own programs']]);
 const card=(T,i)=>`<button class="srTeam${i===sel?' sel':''}" data-${dk}="${i}" style="background:linear-gradient(160deg,${T.p},${shade(T.p,-30)})">${logoSVG(T,52)}<span>${esc(T.c)}</span><small>${esc(T.n)}</small></button>`;
 const tabs=`<div class="ftTabs" data-ft="${dk}">${groups.map(g=>`<button data-cf="${g[0]}" class="${g[0]===cur?'on':''}" style="${g[0]===cur?'background:'+g[2]:''}"><i style="background:${g[2]}"></i>${g[1]}</button>`).join('')}</div>`;
 const grids=groups.map(g=>{const L=[];TEAMS.forEach((T,i)=>{if(ftGrp(i)===g[0])L.push(card(T,i))});if(g[0]==='cus')L.push(`<button class="srTeam ftMk" data-mk="${dk}"><b>+</b>Create a Team</button>`);
  return `<div class="srTeams ftCg${g[0]===cur?' on':''}" data-cg="${g[0]}">${L.join('')}</div>`}).join('');
 const gi=groups.find(g=>g[0]===cur)||groups[0];return tabs+`<div class="ftCn" data-cn="${dk}"><b>${esc(gi[1])}</b> ${gi[3]}</div>`+grids}
function ftCreate(panel,api,dk){ftPickCss();api.panelKey='menu';
 panel.innerHTML=`<div id="ftcWrap"><div class="ftcHost" id="ftcHost"></div></div>`;const back=()=>{ftSync();api.panelKey='';api.setupMenu()};
 ftCreateTeamUI(document.getElementById('ftcHost'),t=>{ftSync();const i=TEAMS.findIndex(T=>T.ftc&&T.ft===t.id);if(i>=0){SRV_PREF[dk==='op'?'o':'t']=i;SRV_CF[dk]='cus';savePref()}},{onClose:back})}
(()=>{const m0=SRVX.menu;SRVX.menu=(panel,api,get)=>{m0(panel,api,get);try{
 panel.querySelectorAll('.ftTabs').forEach(tb=>{const dk=tb.dataset.ft;const wrap=tb.parentNode;tb.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{const v=b.dataset.cf;SRV_CF[dk]=v;
  tb.querySelectorAll('[data-cf]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.style.background=on?x.querySelector('i').style.background:''});
  let n=tb.nextElementSibling;const g=FT_CONFS.find(c=>c.id===v);if(n&&n.dataset.cn)n.innerHTML=g?`<b>${esc(g.sh)}</b> ${esc(g.n)} &middot; ${esc(g.rg)}`:'<b>CUSTOM</b> Your own programs';
  while(n&&n.dataset){if(n.dataset.cg)n.classList.toggle('on',n.dataset.cg===v);else if(!n.dataset.cn)break;n=n.nextElementSibling}})});
 panel.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();ftCreate(panel,api,b.dataset.mk)});
 const lm=panel.querySelector('#lmOpen');if(lm)lm.textContent='Classic logo maker';
 }catch(e){console.warn(e)}}})();
/* ===== CUSTOM PLAYERS: build your own prospect with an upgrade-token budget; joins the draft pool (vs CPU and online) =====
   Every attribute starts at 50. Raising it costs tokens, and each point costs more the higher it goes, so nobody can max everything.
   Stars + overall + scout report use the same formulas as generated prospects (drOvr / drScout). */
const CP_BASE=50,CP_BUDGET=280,CP_MAX=6,CP_DRAFT=4;
/* star tier picks the token budget: 5 stars buys far more than 1 star */
const CP_TB=[0,80,170,280,450,700];let CP_SEL=null,CP_KEY=null;const cpBud=t=>CP_TB[clamp(t|0||3,1,5)];
/* height (inches) / weight (lb): position defaults; bigger = stronger + tougher but slower, taller = better contested catches but less agile */
const CP_HW={QB:[75,220],RB:[70,212],WR:[73,195],TE:[77,250],OL:[77,315],DL:[76,290],LB:[74,240],CB:[71,190],S:[72,205],K:[72,190]};
const cpHt=i=>Math.floor(i/12)+"'"+(i%12)+'"';
function cpHWAdj(pos,a,ht,wt){const d=CP_HW[pos]||[73,210];const dh=(ht||d[0])-d[0],dw=((wt||d[1])-d[1])/10;const o=Object.assign({},a);const add=(k,v)=>{if(o[k]!=null)o[k]=clamp(Math.round(o[k]+v),20,99)};
 add('str',dw*1.2);add('blk',dw*.9);add('dur',dw*.6);add('spd',-dw*.9);add('agi',-dw*.7);add('cat',dh*1.2);add('tha',dh*.5);add('agi',-dh*.6);return o}
function cpStep(l){return l<60?1:l<70?2:l<80?3:l<90?4:5}/* tokens to go from l to l+1 */
function cpCost(a){let t=0;for(const k of DR_AK){const v=clamp(a[k]|0,CP_BASE,99);for(let l=CP_BASE;l<v;l++)t+=cpStep(l)}return t}
function cpStars(pos,a,t){if(t)return clamp(t|0,1,5);const o=drOvr(pos,a);let st=o>=86?5:o>=77?4:o>=69?3:o>=60?2:1;const k=DR_KEY[pos];if(st<5&&a[k[0]]>=97&&a[k[1]]>=95)st=5;/* elite specialist */return st}
const CP_LK=['sk','hr','hc','fh','gr','hb','mg','sl','gl','vi','eb','fw'];
function cpLook(c){const L=typeof gearProspectLook==='function'?gearProspectLook('cu'+(c.sd|0)):null;if(!L)return null;const o=c.lk||{};for(const k of CP_LK)if(o[k]!=null)L[k]=o[k];return L}
function cpClean(c){if(!c||typeof c!=='object')return null;const pos=DR_POS.includes(c.pos)?c.pos:'WR';const a={};for(const k of DR_AK)a[k]=clamp(Math.round(+((c.a||{})[k])||CP_BASE),CP_BASE,99);
 const t=clamp((c.t|0)||3,1,5);if(cpCost(a)>cpBud(t))return null;const hd=CP_HW[pos]||[73,210];const ht=clamp(Math.round(+c.ht||hd[0]),64,82),wt=clamp(Math.round(+c.wt||hd[1]),150,360);/* over budget = rejected (also for anything received online) */
 const lk={};const src=c.lk&&typeof c.lk==='object'?c.lk:{};for(const k of CP_LK){const v=src[k];if(typeof v==='number'&&isFinite(v))lk[k]=v;else if(typeof v==='string'&&/^[#\w]{1,12}$/.test(v))lk[k]=v}
 return{id:String(c.id||'').replace(/[^\w]/g,'').slice(0,12)||Math.random().toString(36).slice(2,10),nm:String(c.nm||'Custom Player').replace(/[<>&"]/g,'').slice(0,20).trim()||'Custom Player',pos,a,t,ht,wt,sd:(c.sd|0)||1,lk,on:c.on?1:0}}
let CP=(()=>{try{const L=JSON.parse(localStorage.getItem('srv_cplayers')||'[]');return Array.isArray(L)?L.map(cpClean).filter(Boolean).slice(0,CP_MAX):[]}catch(e){return[]}})();
const cpSave=()=>{try{localStorage.setItem('srv_cplayers',JSON.stringify(CP))}catch(e){}};
/* compact wire form [id,name,pos,[11 attrs],seed,look] */
function cpWire(c){return[c.id,c.nm,c.pos,DR_AK.map(k=>c.a[k]),c.sd,c.lk,[c.t||3,c.ht||0,c.wt||0]]}
function cpUnwire(w){if(!Array.isArray(w))return null;const a={};DR_AK.forEach((k,i)=>a[k]=Array.isArray(w[3])?w[3][i]:CP_BASE);return cpClean({id:w[0],nm:w[1],pos:w[2],a,sd:w[4],lk:w[5],t:Array.isArray(w[6])?w[6][0]:3,ht:Array.isArray(w[6])?w[6][1]:0,wt:Array.isArray(w[6])?w[6][2]:0})}
SRVX.cpMine=()=>CP.filter(c=>c.on).slice(0,CP_DRAFT).map(cpWire);
SRVX.cpMerge=(...lists)=>{const out=[],seen={};for(const L of lists)for(const w of (Array.isArray(L)?L:[]).slice(0,CP_DRAFT)){const c=cpUnwire(w);if(c&&!seen[c.id]){seen[c.id]=1;out.push(cpWire(c))}}return out.slice(0,CP_DRAFT*4)};
/* a custom player as a draft prospect (called from drPool) */
function cpProspect(w){const c=cpUnwire(w);if(!c)return null;const aa=cpHWAdj(c.pos,c.a,c.ht,c.wt);return{nm:c.nm,pos:c.pos,st:c.t||cpStars(c.pos,c.a),a:aa,ovr:drOvr(c.pos,aa),ht:c.ht,wt:c.wt,cu:1,cid:c.id,look:cpLook(c)}}
/* ---------- creator UI ---------- */
const CP_CSS=`#cpPan .srBox{max-width:960px;height:100%}.cpG{display:grid;grid-template-columns:250px minmax(0,1fr);gap:12px;padding:10px;overflow:auto;min-height:0;flex:1}
.cpL{display:flex;flex-direction:column;gap:6px;background:#f3f5f9;border-radius:14px;padding:10px;align-items:stretch}.cpPor{width:120px;height:120px;border-radius:16px;overflow:hidden;margin:0 auto;background:#e3e8f0}.cpPor img{width:120px;height:120px;display:block}
.cpAt{cursor:pointer;border-radius:8px}.cpAt.sel{outline:3px solid #00897b;outline-offset:1px;background:#e0f2f1}.cpStar{display:flex;gap:4px}.cpStar button{flex:1;min-height:38px;border:2px solid #dfe4ee;border-radius:10px;background:#fff;font:900 13px Nunito;color:#14213d;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;padding:2px 0}.cpStar button small{font:800 9px Nunito;opacity:.65}.cpStar button.on{background:#ffcb05;border-color:#e0a800}.cpHW{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;font:800 12px Nunito;color:#14213d}.cpHW b{margin-left:auto}.cpL .cpHW input{width:100%;min-height:22px;accent-color:#00897b;padding:0;border:0}.cpHWn{font:700 10px Nunito;color:#5a6274}
.cpL input,.cpL select{min-height:34px;border:2px solid #dfe4ee;border-radius:9px;padding:0 8px;font:800 13px Nunito;width:100%;box-sizing:border-box}.cpRow{display:flex;gap:6px;align-items:center;font:800 11.5px Nunito}.cpRow>span{width:74px;flex:none;color:#5a6274}.cpRow select{flex:1;min-width:0}
.cpSw{display:flex;flex-wrap:wrap;gap:3px}.cpSw button{width:22px;height:22px;min-height:0!important;border-radius:6px;border:2px solid #fff;box-shadow:0 0 0 1px #c8cfdb;padding:0;cursor:pointer}.cpSw button.on{box-shadow:0 0 0 3px #1f3b73}
.cpTok{display:flex;align-items:center;gap:8px;font:900 13px Nunito;background:#14213d;color:#fff;border-radius:12px;padding:6px 10px;position:sticky;top:0;z-index:2}.cpTok b{font-size:20px;color:#ffcb05}.cpTok .ov{margin-left:auto;font-size:18px}
.cpA{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 12px;margin:6px 0}.cpAt{display:grid;grid-template-columns:42px 34px minmax(0,1fr) 34px 30px;gap:4px;align-items:center;font:900 12px Nunito}
.cpAt button{min-height:30px;border:0;border-radius:8px;background:#1f3b73;color:#fff;font:900 16px Nunito;cursor:pointer;padding:0}.cpAt button[disabled]{background:#c9ced8;cursor:default}.cpAt s{height:9px;background:#e8ecf3;border-radius:5px;overflow:hidden;display:block}.cpAt s i{display:block;height:100%}.cpAt em{font:800 9.5px Nunito;color:#5a6274;font-style:normal;text-align:right}
.cpAt.key{background:#fff6d6;border-radius:8px}.cpSaved{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.cpCard{display:flex;align-items:center;gap:6px;border:2px solid #dfe4ee;border-radius:12px;padding:4px 6px;font:800 12px Nunito}.cpCard img{width:36px;height:36px;border-radius:8px}
.cpCard button{min-height:30px;border:0;border-radius:8px;padding:0 8px;font:900 11px Nunito;cursor:pointer;background:#e8ecf3}.cpCard button.on{background:#2e9d4f;color:#fff}.cpRep{margin:4px 0 0 16px;padding:0;font:700 12px/1.4 Nunito}
@media (max-width:520px) and (min-height:461px){.cpG{grid-template-columns:minmax(0,1fr)!important}.cpL{display:grid;grid-template-columns:90px minmax(0,1fr);gap:6px 10px;align-content:start}.cpL>*:not(.cpPor){grid-column:1/-1}.cpL>.cpPor{grid-row:span 2}.cpL>#cpNm,.cpL>#cpPos{grid-column:2}}@media (max-width:640px),(max-height:460px){.cpG{grid-template-columns:190px minmax(0,1fr);gap:8px;padding:6px}.cpPor,.cpPor img{width:80px;height:80px}.cpA{grid-template-columns:1fr}}`;
function cpOpen(panel,api,editId){drCss();if(!document.getElementById('cpCss')){const s=document.createElement('style');s.id='cpCss';s.textContent=CP_CSS;document.head.appendChild(s)}
 const old=editId?CP.find(c=>c.id===editId):null;let c=old?JSON.parse(JSON.stringify(old)):{id:'',nm:'',pos:'WR',a:Object.fromEntries(DR_AK.map(k=>[k,CP_BASE])),sd:((Math.random()*1e6)|0)+1,lk:{},on:1};
 const E=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));const ti=SRV_PREF.t|0;
 const look=()=>cpLook(c);const por=(L,sz)=>typeof gearPortrait==='function'&&L?gearPortrait(L,sz,ti):'';
 const opt=(k,list)=>`<select data-lk="${k}">${list.map(([v,n])=>`<option value="${E(JSON.stringify(v))}"${JSON.stringify((look()||{})[k])===JSON.stringify(v)?' selected':''}>${E(n)}</option>`).join('')}</select>`;
 const G=typeof GR_OPT==='object'?GR_OPT:{};const cols=(typeof GR_COLS!=='undefined'?GR_COLS:[['#ffffff','White'],['#16181d','Black']]).filter(x=>!/^[ps]$/.test(x[0]));
 const sw=(k,list,withNone,bgf)=>`<div class="cpSw">${withNone?`<button data-lk="${k}" data-v="0" title="None" style="background:repeating-linear-gradient(45deg,#fff 0 4px,#d32f2f 4px 6px)" class="${!(look()||{})[k]?'on':''}"></button>`:''}${list.map((v,i)=>{const val=typeof v==='number'?v:v;const bg=bgf?bgf(v):v;return `<button data-lk="${k}" data-v="${E(JSON.stringify(val))}" style="background:${bg}" class="${JSON.stringify((look()||{})[k])===JSON.stringify(val)?'on':''}"></button>`}).join('')}</div>`;
 c.t=c.t||3;{const hd=CP_HW[c.pos]||[73,210];c.ht=c.ht||hd[0];c.wt=c.wt||hd[1]}
 const paint=()=>{const BUD=cpBud(c.t);const used=cpCost(c.a),left=BUD-used;const aa=cpHWAdj(c.pos,c.a,c.ht,c.wt);const p={nm:c.nm||'Custom Player',pos:c.pos,a:aa,st:c.t,ovr:drOvr(c.pos,aa)};const sc=drScout(p);const key=DR_KEY[c.pos];const L=look();
  panel.innerHTML=`<div class="srPan" id="cpPan"><div class="srBox"><div class="srHd" style="background:linear-gradient(90deg,#00695c,#00897b)"><div style="flex:1;min-width:0"><h2>Create Player</h2><div style="font:800 12px Nunito;opacity:.92">Pick a star level: more stars = way more upgrade tokens (1\u2605 ${CP_TB[1]} up to 5\u2605 ${CP_TB[5]}). Higher levels cost more. Ticked players join your drafts (max ${CP_DRAFT}).</div></div><button class="srBtn" id="cpSave" style="background:#ffcb05;color:#14213d;min-height:42px">Save</button><button class="srBtn" id="cpX" style="min-height:42px">Back</button></div>
  <div class="cpG"><div class="cpL"><div class="cpPor" id="cpPor">${L?`<img alt="" src="${por(L,120)}">`:''}</div>
   <input id="cpNm" maxlength="20" placeholder="Player name" value="${E(c.nm)}"><select id="cpPos">${DR_POS.map(q=>`<option${q===c.pos?' selected':''}>${q}</option>`).join('')}</select><div class="cpStar">${[1,2,3,4,5].map(n=>`<button data-tier="${n}" class="${n===c.t?'on':''}" title="${CP_TB[n]} tokens">${n}\u2605<small>${CP_TB[n]}</small></button>`).join('')}</div><label class="cpHW">Height <b>${cpHt(c.ht)}</b><input type="range" id="cpHt" min="64" max="82" value="${c.ht}"></label><label class="cpHW">Weight <b>${c.wt} lb</b><input type="range" id="cpWt" min="150" max="360" step="5" value="${c.wt}"></label><div class="cpHWn">Heavier: stronger, tougher, slower. Taller: better contested catches, less agile.</div>
   <div class="cpRow"><span>Skin</span></div>${sw('sk',GR_SKIN.map((_,i)=>i),0,i=>GR_SKIN[i])}
   <div class="cpRow"><span>Hair</span>${opt('hr',G.hr||[])}</div><div class="cpRow"><span>Hair colour</span></div>${sw('hc',GR_HAIRC.map((_,i)=>i),0,i=>GR_HAIRC[i])}
   <div class="cpRow"><span>Facial hair</span>${opt('fh',G.fh||[])}</div><div class="cpRow"><span>Grill</span>${opt('gr',G.gr||[])}</div><div class="cpRow"><span>Face</span>${opt('fw',G.fw||[])}</div>
   <div class="cpRow"><span>Headband</span></div>${sw('hb',cols.map(x=>x[0]),1)}<div class="cpRow"><span>Mouthguard</span></div>${sw('mg',cols.map(x=>x[0]),1)}
   <div class="cpRow"><span>Sleeves</span>${opt('sl',G.sl||[])}</div><div class="cpRow"><span>Visor</span>${opt('vi',G.vi||[])}</div><div class="cpRow"><span>Gloves</span></div>${sw('gl',cols.map(x=>x[0]))}
   <button class="srBtn" id="cpRnd" style="min-height:34px;background:#6b7280">Random look</button></div>
  <div style="min-width:0"><div class="cpTok" title="Tip: click a rating, then use the arrow keys (Shift = 5 at a time)">Tokens left <b id="cpLeft">${left}</b><span style="opacity:.8">of ${BUD}</span><span class="ov">${drStars(p.st,14)} OVR ${p.ovr}</span></div>
   <div class="cpA">${DR_AK.map(k=>{const v=c.a[k],nx=v<99?cpStep(v):0;return `<div class="cpAt${key.includes(k)?' key':''}${CP_SEL===k?' sel':''}" data-bar="${k}"><span>${DR_AN[k]}</span><button data-at="${k}" data-d="-1"${v<=CP_BASE?' disabled':''}>-</button><div><s><i style="width:${v}%;background:${drCol(v)}"></i></s><em>${v<99?'next +1 costs '+nx:'maxed'}</em></div><button data-at="${k}" data-d="1"${v>=99||nx>left?' disabled':''}>+</button><b>${v}</b></div>`}).join('')}</div>
   <div style="font:800 11px Nunito;color:#5a6274"><b>Fast upgrades:</b> click a rating, then use the arrow keys (hold Shift for 5 at a time), or hold + / -. Click anywhere else when done. Highlighted = the ${c.pos} key ratings that make the overall. Your star level sets your token budget and the stars scouts see. Height and weight shift the ratings shown here.</div>
   <div class="drTgs" style="margin-top:6px">${drTags(sc)}</div><ul class="cpRep">${sc.L.map(l=>`<li>${E(l)}</li>`).join('')}</ul>
   <h3 style="font:900 14px Nunito;margin:8px 0 2px">Your players (${CP.length}/${CP_MAX})</h3><div class="cpSaved">${CP.map(q=>`<div class="cpCard">${typeof gearPortrait==='function'?`<img alt="" src="${por(cpLook(q),48)}">`:''}<div><b>${E(q.nm)}</b><br>${q.pos} ${drStars(cpStars(q.pos,q.a,q.t),10)} ${drOvr(q.pos,cpHWAdj(q.pos,q.a,q.ht,q.wt))} &middot; ${cpHt(q.ht||73)} ${q.wt||''}lb</div><button data-on="${q.id}" class="${q.on?'on':''}">${q.on?'In drafts':'Bench'}</button><button data-ed="${q.id}">Edit</button><button data-sh="${q.id}" title="Copy share code">Share</button><button data-del="${q.id}">\u2715</button></div>`).join('')||'<span style="font:700 12px Nunito;color:#5a6274">None yet.</span>'}</div><div style="display:flex;gap:6px;margin-top:8px"><input id="cpImp" placeholder="Paste a friend's player code" style="flex:1;min-width:0;min-height:36px;border:2px solid #dfe4ee;border-radius:10px;padding:0 8px;font:700 12px Nunito"><button class="srBtn" id="cpImpB" style="min-height:36px">Import</button></div></div></div>
  <div id="cpMsg" style="font:900 12px Nunito;color:#a32020;padding:0 10px 6px"></div></div></div>`;
  const $=s=>panel.querySelector(s);
  const paint1=k=>{const BUD=cpBud(c.t),left=BUD-cpCost(c.a);const aa=cpHWAdj(c.pos,c.a,c.ht,c.wt);const lf=$('#cpLeft');if(lf)lf.textContent=left;const ov=panel.querySelector('.cpTok .ov');if(ov)ov.innerHTML=drStars(c.t,14)+' OVR '+drOvr(c.pos,aa);
   panel.querySelectorAll('[data-bar]').forEach(r=>{const kk=r.dataset.bar,v=c.a[kk],nx=v<99?cpStep(v):0;const i=r.querySelector('s i');if(i){i.style.width=v+'%';i.style.background=drCol(v)}const em=r.querySelector('em');if(em)em.textContent=v<99?'next +1 costs '+nx:'maxed';const b=r.querySelector('b');if(b)b.textContent=v;const mi=r.querySelector('[data-d="-1"]'),pl=r.querySelector('[data-d="1"]');if(mi)mi.disabled=v<=CP_BASE;if(pl)pl.disabled=v>=99||nx>left;r.classList.toggle('sel',kk===CP_SEL)})};
  $('#cpNm').oninput=e=>{c.nm=e.target.value};$('#cpPos').onchange=e=>{const hd0=CP_HW[c.pos]||[73,210];const keep=c.ht!==hd0[0]||c.wt!==hd0[1];c.pos=e.target.value;if(!keep){const hd=CP_HW[c.pos]||[73,210];c.ht=hd[0];c.wt=hd[1]}paint()};
  panel.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{c.t=+b.dataset.tier;const B=cpBud(c.t);let g=0;while(cpCost(c.a)>B&&g++<2000){let mk=null;for(const k of DR_AK)if(c.a[k]>CP_BASE&&(!mk||c.a[k]>c.a[mk]))mk=k;if(!mk)break;c.a[mk]--}paint()});
  {const hs=$('#cpHt'),ws=$('#cpWt');const hw=()=>{c.ht=+hs.value;c.wt=+ws.value;hs.previousElementSibling.textContent=cpHt(c.ht);ws.previousElementSibling.textContent=c.wt+' lb'};if(hs){hs.oninput=hw;hs.onchange=()=>{hw();paint()}}if(ws){ws.oninput=hw;ws.onchange=()=>{hw();paint()}}}
  const bump=(k,d,n)=>{let ch=0;for(let i=0;i<(n||1);i++){const v=c.a[k];if(d>0&&v<99&&cpCost(c.a)+cpStep(v)<=cpBud(c.t)){c.a[k]=v+1;ch=1}else if(d<0&&v>CP_BASE){c.a[k]=v-1;ch=1}else break}return ch};
  panel.querySelectorAll('[data-at]').forEach(b=>{let tm=null,iv=null;const k=b.dataset.at,d=+b.dataset.d;const stop=()=>{clearTimeout(tm);clearInterval(iv);tm=iv=null};
   b.onpointerdown=e=>{e.preventDefault();b._pd=1;CP_SEL=k;if(bump(k,d))paint1(k);tm=setTimeout(()=>{iv=setInterval(()=>{if(!bump(k,d)){stop();paint();return}paint1(k)},45)},320);const up=()=>{stop();removeEventListener('pointerup',up);removeEventListener('pointercancel',up);paint()};addEventListener('pointerup',up);addEventListener('pointercancel',up)};b.onclick=e=>{e.preventDefault();if(b._pd){b._pd=0;return}CP_SEL=k;bump(k,d);paint()}});
  panel.querySelectorAll('[data-bar]').forEach(r=>r.addEventListener('click',e=>{if(e.target.closest('[data-at]'))return;CP_SEL=CP_SEL===r.dataset.bar?null:r.dataset.bar;panel.querySelectorAll('[data-bar]').forEach(x=>x.classList.toggle('sel',x.dataset.bar===CP_SEL))}));
  if(CP_KEY)removeEventListener('keydown',CP_KEY,true);CP_KEY=e=>{if(!document.getElementById('cpPan')){removeEventListener('keydown',CP_KEY,true);CP_KEY=null;return}if(!CP_SEL||/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(e.key==='Escape'||e.key==='Enter'){CP_SEL=null;paint();return}if(!d)return;e.preventDefault();e.stopPropagation();bump(CP_SEL,d,e.shiftKey?5:1);paint1(CP_SEL)};addEventListener('keydown',CP_KEY,true);
  document.getElementById('cpPan').addEventListener('click',e=>{if(CP_SEL&&!e.target.closest('[data-bar]')){CP_SEL=null;panel.querySelectorAll('[data-bar].sel').forEach(x=>x.classList.remove('sel'))}});
  panel.querySelectorAll('select[data-lk]').forEach(s=>s.onchange=()=>{c.lk[s.dataset.lk]=JSON.parse(s.value);paint()});
  panel.querySelectorAll('button[data-lk]').forEach(b=>b.onclick=()=>{c.lk[b.dataset.lk]=JSON.parse(b.dataset.v);paint()});
  $('#cpRnd').onclick=()=>{c.sd=((Math.random()*1e6)|0)+1;c.lk={};paint()};
  panel.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{const q=CP.find(x=>x.id===b.dataset.on);if(!q)return;if(!q.on&&CP.filter(x=>x.on).length>=CP_DRAFT){$('#cpMsg').textContent='Only '+CP_DRAFT+' custom players can be in drafts at once.';return}q.on=q.on?0:1;cpSave();paint()});
  const cpCode=q=>{try{return 'GCP1'+btoa(unescape(encodeURIComponent(JSON.stringify(cpWire(q)))))}catch(e){return ''}};
  const cpRead=t=>{try{t=String(t||'').trim().replace(/\s+/g,'');if(t.slice(0,4)!=='GCP1')return null;return cpUnwire(JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))))}catch(e){return null}};
  const cpM=(t,ok)=>{const m=$('#cpMsg');if(m){m.style.color=ok?'#1b6b33':'';m.textContent=t}};
  panel.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const q=CP.find(x=>x.id===b.dataset.sh);if(!q)return;const code=cpCode(q);const ip=$('#cpImp');if(ip)ip.value=code;const fb=()=>{try{ip&&ip.select()}catch(e){}cpM('Code for '+q.nm+' is in the box below. Copy it and send it to a friend.',1)};try{navigator.clipboard.writeText(code).then(()=>cpM('Share code for '+q.nm+' copied! Send it to a friend.',1),fb)}catch(e){fb()}});
  {const ib=$('#cpImpB');if(ib)ib.onclick=()=>{const q=cpRead(($('#cpImp')||{}).value);if(!q){cpM('That code does not work. Make sure you copied all of it.');return}if(CP.length>=CP_MAX){cpM('You can keep '+CP_MAX+' players. Delete one first.');return}q.id=Math.random().toString(36).slice(2,10);q.on=CP.filter(x=>x.on).length<CP_DRAFT?1:0;CP.push(q);cpSave();paint();cpM('Imported '+q.nm+'! '+(q.on?'He joins your next draft.':'Tick "In drafts" to use him.'),1)}}
  panel.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>cpOpen(panel,api,b.dataset.ed));
  panel.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{CP=CP.filter(x=>x.id!==b.dataset.del);cpSave();if(c.id===b.dataset.del)c.id='';paint()});
  $('#cpSave').onclick=()=>{c.nm=($('#cpNm').value||'').trim();if(!c.nm){$('#cpMsg').textContent='Give your player a name.';return}const q=cpClean(Object.assign({},c,{id:c.id||Math.random().toString(36).slice(2,10)}));if(!q){$('#cpMsg').textContent='Over the token budget.';return}
   const i=CP.findIndex(x=>x.id===q.id);if(i>=0)CP[i]=q;else{if(CP.length>=CP_MAX){$('#cpMsg').textContent='You can keep '+CP_MAX+' players. Delete one first.';return}q.on=CP.filter(x=>x.on).length<CP_DRAFT?1:0;CP.push(q)}c=JSON.parse(JSON.stringify(q));cpSave();paint();const m=$('#cpMsg');m.style.color='#1b6b33';m.textContent='Saved! '+(q.on?'He joins your next draft.':'Tick "In drafts" to use him.')};
  $('#cpX').onclick=()=>{api.panelKey='';api.setupMenu()}};
 paint()}
SRVX.cpOpen=cpOpen;SRVX.cpFns={cpCost,cpStars,cpClean,cpWire,cpUnwire,cpProspect,CP_BUDGET,CP_BASE};
/* ===== Play designer: draw your own plays (window.__saturdayRivals playbook -> "Create Play") =====
   A custom play is stored as a small def {n,f,k,pos,rt,run,drop} in localStorage 'srv_plays' and registered into the same
   tables the built-in plays use (PLAYS_O, FORMS, RT), so the sim, the AI blocking and the playbook art treat it exactly
   like a built-in. Online, the def rides along with the pick (ev.cpd) so the host's authoritative sim can run it; the
   opponent's playbook never lists it and its art is never drawn on the other screen. */
const PD_STORE='srv_plays';
const PD_EL=['X','Z','S','TE','RB'];/* eligible skill players we can move / route */
const PD_FORMS={
 SG:{n:'Shotgun',gun:1,QB:[0,-5],RB:[2,-5.2],S:[-11,-1.2],X:[-20,-0.8],Z:[19,-1.15],TE:[4.1,-0.9]},
 I:{n:'I-Form',gun:0,QB:[0,-1.25],RB:[0,-7],S:[0,-4.6],X:[-19,-0.8],Z:[19,-1.15],TE:[4.1,-0.9]},
 SB:{n:'Singleback',gun:0,QB:[0,-1.25],RB:[0,-6.2],S:[-10,-1.2],X:[-19,-0.8],Z:[19,-1.15],TE:[4.1,-0.9]},
 EMP:{n:'Empty',gun:1,QB:[0,-5],RB:[11,-1.3],S:[-12,-1.2],X:[-20,-0.8],Z:[19,-1.15],TE:[4.1,-0.9]},
 PIS:{n:'Pistol',gun:1,QB:[0,-3.6],RB:[0,-6.4],S:[-10,-1.2],X:[-19,-0.8],Z:[19,-1.15],TE:[4.1,-0.9]}};
const PD_PRE=[['go','Go'],['slant','Slant'],['out','Out'],['dig','In'],['post','Post'],['corner','Corner'],['curl','Curl'],['wheel','Wheel'],['flat','Flat'],['drag','Drag']];
const PD_GAP={A:0.7,B:2.0,C:3.4,E:6.6};
const PD_RC={X:'#ffeb3b',Z:'#ff7043',S:'#4fc3f7',TE:'#ce93d8',RB:'#ffffff'};
const PD_LINE=-1.0;/* D above this = on the line of scrimmage */
const pdNum=(v,a,b,d)=>{v=+v;return isFinite(v)?clamp(v,a,b):d};
const pdSide=(key,L)=>key==='RB'||L>=0.5?1:-1;/* same rule the sim uses for custom formations */
function pdHash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
/* sanitise anything that came from storage or the network */
function pdClean(d){if(!d||typeof d!=='object')return null;const f=PD_FORMS[d.f]?d.f:'SG';const F=PD_FORMS[f];const k=['pass','run','pa'].includes(d.k)?d.k:'pass';
 const pos={},rt={};for(const key of PD_EL){const p=d.pos&&d.pos[key];pos[key]=[pdNum(p&&p[0],-25,25,F[key][0]),pdNum(p&&p[1],-8,-0.55,F[key][1])];
  const r=d.rt&&d.rt[key];if(!r){rt[key]={t:'blk',w:[]};continue}const t=String(r.t||'draw').slice(0,8);const w=(Array.isArray(r.w)?r.w:[]).slice(0,10).map(q=>[pdNum(q&&q[0],-50,50,0),pdNum(q&&q[1],-10,46,0)]);
  rt[key]={t:t==='blk'?'blk':w.length?t:'blk',w:t==='blk'?[]:w,e:r.e==='set'?'set':'go'}}
 const run={c:d.run&&d.run.c==='QB'?'QB':'RB',gap:d.run&&PD_GAP[d.run.gap]!=null?d.run.gap:'B',dir:d.run&&d.run.dir<0?-1:1,lead:d.run&&['S','TE','RB'].includes(d.run.lead)?d.run.lead:''};
 return{v:1,n:String(d.n||'My Play').replace(/[<>]/g,'').slice(0,22)||'My Play',f,k,pos,rt,run,drop:[0,3,5].includes(+d.drop)?+d.drop:3}}
function pdLegal(d){let on=0;const msg=[];for(const key of PD_EL){const p=d.pos[key];if(p[1]>PD_LINE)on++}
 if(on!==2)msg.push(on<2?'Need 7 on the line: move '+(2-on)+' more player'+(2-on>1?'s':'')+' up to the line.':'Too many on the line: only 2 of your skill players can be on it.');
 for(let i=0;i<PD_EL.length;i++){const a=d.pos[PD_EL[i]];if(a[1]>PD_LINE&&Math.abs(a[0])<3.6)msg.push(PD_EL[i]+' is lined up on top of a lineman.');
  for(let j=i+1;j<PD_EL.length;j++){const b=d.pos[PD_EL[j]];if(hyp(a[0]-b[0],a[1]-b[1])<1.2)msg.push(PD_EL[i]+' and '+PD_EL[j]+' are on top of each other.')}
  const Q=PD_FORMS[d.f].QB;if(hyp(a[0]-Q[0],a[1]-Q[1])<1.2)msg.push(PD_EL[i]+' is on top of the QB.')}
 if(d.k==='run'&&d.run.lead&&d.run.lead===d.run.c)msg.push('The ball carrier cannot be the lead blocker.');
 return msg}
function pdRunPath(d){const F=PD_FORMS[d.f],r=d.run,g=PD_GAP[r.gap]*r.dir;const P0=r.c==='QB'?F.QB:d.pos.RB;
 if(r.c==='QB')return{c:'QB',p:F.gun?[[g*0.5,-2.6],[g,-0.5],[g*1.05,3]]:[[g*0.4,-0.5],[g,2.5]],h:0};
 if(r.gap==='E'){const s=r.dir;return{c:'RB',p:[[P0[0]+3*s,Math.min(-3,P0[1]+1.2)],[5.8*s,-3.2],[6.8*s,-0.4],[7.4*s,6]],h:0.25,toss:1}}
 return{c:'RB',p:[[lerp(P0[0],g,0.35),Math.min(-2.4,lerp(P0[1],-1,0.45))],[g*0.95,-0.6],[g*1.05,4]],h:clamp(0.35+Math.abs(P0[1])*0.03,0.35,0.6)}}
/* register a def into the game tables; returns the play object */
function pdRegister(def,remote){const d=pdClean(def);if(!d)return null;const id='cu_'+pdHash(JSON.stringify(d));
 const old=PLAYS_O.find(p=>p.id===id);if(old){if(!remote&&old.remote)old.remote=0;return old}
 const F=PD_FORMS[d.f];FORMS[id]={n:F.n,gun:F.gun,QB:F.QB.slice(),RB:d.pos.RB.slice(),S:d.pos.S.slice(),X:d.pos.X.slice(),Z:d.pos.Z.slice(),TE:d.pos.TE.slice()};
 const p={id,n:d.n,k:d.k==='pa'?'pass':d.k,f:id,custom:1,remote:remote?1:0,def:d,blk:{}};let nR=0;
 if(d.k==='run'){p.run=pdRunPath(d);if(d.run.lead)p.blk[d.run.lead]='lead';p.d='Your play. '+(d.run.c==='QB'?'QB keeper':'Handoff')+(d.run.gap==='E'?' to the edge':' through the '+d.run.gap+' gap')+(d.run.dir<0?' left.':' right.')}
 else{p.r={};for(const key of PD_EL){const r=d.rt[key];if(r.t==='blk'||!r.w.length){p.r[key]=d.k==='pa'&&key==='RB'?'fake':'blk';continue}
   const side=pdSide(key,d.pos[key][0]);const nm=id+'_'+key;const w=r.w;const last=w[w.length-1],prev=w.length>1?w[w.length-2]:[0,0];
   RT[nm]={p:w.map(q=>[q[0]*side,q[1]]),e:r.t==='draw'?(last[1]<prev[1]-0.3?'set':'go'):r.e};p.r[key]=nm;nR++}
  p.drop=d.drop;if(d.drop===0)p.quick=1;if(d.k==='pa')p.pa=1;p.d='Your play. '+(d.k==='pa'?'Play-action, ':'')+nR+' route'+(nR===1?'':'s')+'.'}
 const fi=PLAYS_O.findIndex(q=>q.id==='fg');PLAYS_O.splice(fi>=0?fi:PLAYS_O.length,0,p);return p}
function pdUnregister(id){const i=PLAYS_O.findIndex(p=>p.id===id&&p.custom);if(i>=0)PLAYS_O.splice(i,1)}
function pdLoad(){try{return (JSON.parse(localStorage.getItem(PD_STORE)||'[]')||[]).map(pdClean).filter(Boolean).slice(0,40)}catch(e){return[]}}
function pdSaveAll(L){try{localStorage.setItem(PD_STORE,JSON.stringify(L))}catch(e){}}
function pdMine(){return PLAYS_O.filter(p=>p.custom&&!p.remote)}
pdLoad().forEach(d=>pdRegister(d,0));
function pdNewDef(f){const F=PD_FORMS[f||'SG'];const d={n:'My Play '+(pdMine().length+1),f:f||'SG',k:'pass',pos:{},rt:{},run:{c:'RB',gap:'B',dir:1,lead:''},drop:3};
 PD_EL.forEach(k=>d.pos[k]=F[k].slice());const pre={X:'go',Z:'out',S:'slant',TE:'curl',RB:'blk'};PD_EL.forEach(k=>d.rt[k]=pdPreset(k,d.pos[k],pre[k]));return pdClean(d)}
function pdPreset(key,pos,name){if(name==='blk')return{t:'blk',w:[]};const R=RT[name];const side=pdSide(key,pos[0]);return{t:name,e:R.e,w:R.p.map(q=>[+(q[0]*side).toFixed(2),Math.min(q[1],30)])}}
/* ---------- playbook hook: adds "Create Play" + edit / delete on your own cards ---------- */
const pdDelPend={id:'',t:0};
function pdDecorate(panel,o){/* o: {off, ev:()=>ev object, hold(), release(), toast(msg)} */
 if(!o.off)return;const hd=panel.querySelector('.srHd');if(hd&&!hd.querySelector('#pdNew')){const b=document.createElement('button');b.id='pdNew';b.className='srBtn';b.textContent='+ Create Play';b.style.cssText='background:#2e9d4f;min-height:38px;padding:0 12px;font-size:14px;white-space:nowrap';b.onclick=e=>{e.stopPropagation();pdEditor(panel,o,null)};const tabs=hd.querySelector('#srTabs');hd.insertBefore(b,tabs||null)}
 panel.querySelectorAll('.srCard[data-p^="cu_"]').forEach(card=>{const P=PLAYS_O.find(p=>p.id===card.dataset.p);if(!P||P.remote)return;
  const orig=card.onclick;card.onclick=e=>{try{o.ev().cpd=P.def}catch(x){}orig&&orig.call(card,e)};
  const row=document.createElement('div');row.className='pdCardRow';row.innerHTML='<i>MY PLAY</i><span role="button" data-a="ed">Edit</span><span role="button" data-a="del">Delete</span>';
  row.querySelector('[data-a=ed]').addEventListener('click',e=>{e.stopPropagation();e.preventDefault();pdEditor(panel,o,P)});
  const del=row.querySelector('[data-a=del]');if(pdDelPend.id===P.id&&performance.now()-pdDelPend.t<3000){del.dataset.sure=1;del.textContent='Tap again'}del.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();if(del.dataset.sure||pdDelPend.id===P.id&&performance.now()-pdDelPend.t<3000){pdDelPend.id='';const L=pdLoad().filter(d=>'cu_'+pdHash(JSON.stringify(d))!==P.id);pdSaveAll(L);pdUnregister(P.id);o.release()}else{pdDelPend.id=P.id;pdDelPend.t=performance.now();del.dataset.sure=1;del.textContent='Tap again';setTimeout(()=>{if(del.isConnected){del.dataset.sure='';del.textContent='Delete'}},2500)}});
  card.appendChild(row)});
 if(!panel.querySelector('#pdCss')){const st=document.createElement('style');st.id='pdCss';st.textContent=PD_CSS;panel.appendChild(st)}}
const PD_CSS=`.pdCardRow{display:flex;gap:6px;align-items:center;margin-top:2px}.pdCardRow i{white-space:nowrap;font:900 10px Nunito;font-style:normal;color:#2e9d4f;letter-spacing:1px;margin-right:auto}.pdCardRow span{font:900 11px Nunito!important;color:#1f3b73!important;background:#e3e9f5;border-radius:7px;padding:3px 8px}
.pdBody{display:flex;gap:10px;min-height:0;flex:1;padding:8px;overflow:hidden}.pdField{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;background:#1e5a23;border-radius:12px;overflow:hidden;position:relative}
.pdField svg{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}.pdSide{flex:0 0 300px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;font:800 12.5px Nunito;color:#1d2433}
.pdSide h4{margin:2px 0 0;font:900 11px Nunito;letter-spacing:1px;color:#5a6274;text-transform:uppercase}.pdChips{display:flex;flex-wrap:wrap;gap:4px}
.pdChips button{border:0;border-radius:9px;background:#e9edf4;color:#1d2433;font:900 12.5px Nunito;padding:6px 9px;min-height:32px;cursor:pointer}.pdChips button.on{background:#1f3b73;color:#fff}.pdChips button:disabled{opacity:.35}
.pdMsg{border-radius:9px;padding:6px 9px;font:800 12px Nunito;background:#e8f5e9;color:#1b5e20}.pdMsg.bad{background:#ffebee;color:#b71c1c}.pdHelp{font:700 11.5px/1.35 Nunito;color:#5a6274}
.pdName{flex:1;min-width:90px;max-width:220px;border:0;border-radius:10px;padding:0 10px;min-height:38px;font:900 15px Nunito;color:#1d2433}
.pdSel{display:flex;align-items:center;gap:6px;font:900 14px Nunito}.pdSel b{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid #1d2433}
@media (max-width:900px){.pdSide{flex-basis:250px}.pdChips button{padding:5px 7px;min-height:30px;font-size:12px}.pdBody{padding:6px;gap:6px}}`;
/* ---------- the editor ---------- */
function pdEditor(panel,o,P){o.hold();let d=P?JSON.parse(JSON.stringify(P.def)):pdNewDef('SG');const editId=P?P.id:null;let sel='X',drag=null,msgT='';
 panel.innerHTML=`<div class="srPan" id="pdEd"><div class="srBox" style="max-width:1120px;height:100%"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><h2 style="white-space:nowrap">${P?'Edit Play':'Create Play'}</h2><input class="pdName" id="pdName" maxlength="22" autocomplete="off" spellcheck="false"><span style="flex:1"></span><button class="srBtn" id="pdCancel" style="background:#6b7280;min-height:38px;padding:0 12px;font-size:14px">Cancel</button><button class="srBtn" id="pdSave" style="background:#2e9d4f;min-height:38px;padding:0 14px;font-size:14px">Save play</button></div>
  <div class="pdBody"><div class="pdField" id="pdField"></div><div class="pdSide" id="pdSide"></div></div></div><style>${PD_CSS}</style></div>`;
 const $=s=>panel.querySelector(s);const nm=$('#pdName');nm.value=d.n;nm.oninput=()=>{d.n=nm.value};
 $('#pdCancel').onclick=()=>o.release();
 $('#pdSave').onclick=()=>{d.n=(nm.value||'').trim()||d.n;const c=pdClean(d);const bad=pdLegal(c);if(bad.length){msgT=bad[0];side();return}
  let L=pdLoad();if(editId){L=L.filter(x=>'cu_'+pdHash(JSON.stringify(x))!==editId);pdUnregister(editId)}L.push(c);pdSaveAll(L);const np=pdRegister(c,0);try{o.toast&&o.toast('Saved "'+c.n+'" to your playbook')}catch(e){}o.release(np)};
 /* field: x = L (offense's right +), y = -D. Viewport 54 x 36 yards */
 const VX=-27,VY=-24,VW=54,VH=34;const fld=$('#pdField');
 fld.innerHTML=`<svg id="pdSvg" viewBox="${VX} ${VY} ${VW} ${VH}" preserveAspectRatio="xMidYMid meet"></svg>`;const svg=fld.firstChild;
 const toF=e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return{L:0,D:0};const q=pt.matrixTransform(m.inverse());return{L:q.x,D:-q.y}};
 const QB=()=>PD_FORMS[d.f].QB;
 const routeable=k=>d.k!=='run'&&PD_EL.includes(k);
 const fmt=v=>(+v).toFixed(2);
 function draw(){let s=`<rect x="${VX}" y="${VY}" width="${VW}" height="${VH}" fill="#2f7d32"/>`;
  for(let y=-5;y<=20;y+=5)s+=`<line x1="${-26.67}" x2="26.67" y1="${-y}" y2="${-y}" stroke="#fff" stroke-opacity="${y===0?0:.35}" stroke-width=".15"/>`;
  for(let y=-9;y<=22;y++)s+=`<line x1="-3.4" x2="-2.8" y1="${-y}" y2="${-y}" stroke="#fff" stroke-opacity=".35" stroke-width=".12"/><line x1="2.8" x2="3.4" y1="${-y}" y2="${-y}" stroke="#fff" stroke-opacity=".35" stroke-width=".12"/>`;
  s+=`<rect x="-26.67" y="${VY}" width="53.34" height="${VH}" fill="none" stroke="#fff" stroke-width=".3"/><line x1="-26.67" x2="26.67" y1="0" y2="0" stroke="#7fb2ff" stroke-width=".35"/><line x1="-26.67" x2="26.67" y1="-10" y2="-10" stroke="#ffe14d" stroke-width=".25" stroke-dasharray="1 .6"/>`;
  s+=`<text x="25.8" y="-.5" text-anchor="end" font-size="1.3" font-weight="900" fill="#cfe3ff">LINE OF SCRIMMAGE</text><text x="25.8" y="-10.5" text-anchor="end" font-size="1.2" font-weight="900" fill="#ffe14d">10 YARDS</text>`;
  const arrow=(pts,c,w,dash)=>{if(pts.length<2)return '';let p='';pts.forEach((q,i)=>p+=(i?'L':'M')+fmt(q[0])+' '+fmt(-q[1]));const a=pts[pts.length-2],b=pts[pts.length-1];const an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);const hx=b[0],hy=-b[1],L=1.3;
   return `<path d="${p}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray=".8 .5"':''}/><path d="M${fmt(hx)} ${fmt(hy)} L${fmt(hx-L*Math.cos(an-0.45))} ${fmt(hy-L*Math.sin(an-0.45))} L${fmt(hx-L*Math.cos(an+0.45))} ${fmt(hy-L*Math.sin(an+0.45))}Z" fill="${c}"/>`};
  if(d.k==='run'){const c=pdClean(d);const r=pdRunPath(c);const p0=r.c==='QB'?QB():d.pos.RB;s+=arrow([p0].concat(r.p.map(q=>[q[0],Math.min(q[1],20)])),'#ff5252',.45);
   if(d.run.lead){const lp=d.pos[d.run.lead];const h=r.p[r.p.length-1];s+=arrow([lp,[h[0],1.5]],'#e0e0e0',.3,1)}
   for(const g of ['A','B','C','E'])for(const dir of [-1,1]){const x=PD_GAP[g]*dir;const on=d.run.gap===g&&d.run.dir===dir;s+=`<g data-gap="${g}" data-dir="${dir}" style="cursor:pointer"><circle cx="${x}" cy="-2.3" r="${on?.95:.75}" fill="${on?'#ff5252':'#ffffff'}" fill-opacity="${on?1:.25}" stroke="#fff" stroke-width=".12"/><text x="${x}" y="-1.88" text-anchor="middle" font-size="1.1" font-weight="900" fill="${on?'#fff':'#e8f5e9'}">${g==='E'?'E':g}</text></g>`}}
  else{for(const k of PD_EL){const r=d.rt[k],p0=d.pos[k];if(r.t==='blk'){if(d.k==='pa'&&k==='RB'){s+=arrow([p0,[1.2,-2.5]],'#bdbdbd',.3,1)}else s+=`<path d="M${fmt(p0[0]-.8)} ${fmt(-p0[1]-1.3)} L${fmt(p0[0]+.8)} ${fmt(-p0[1]-1.3)}" stroke="#bdbdbd" stroke-width=".35"/>`;continue}
    const pts=[p0].concat(r.w.map(q=>[clamp(p0[0]+q[0],-26.4,26.4),Math.min(p0[1]+q[1],9.5-VY-0.5)]));s+=arrow(pts.map(q=>[q[0],Math.min(q[1],-VY-0.6)]),PD_RC[k],k===sel?.5:.36);
    if(k===sel)r.w.forEach(q=>{s+=`<circle cx="${fmt(clamp(p0[0]+q[0],-26.4,26.4))}" cy="${fmt(-Math.min(p0[1]+q[1],-VY-0.6))}" r=".45" fill="#fff" stroke="${PD_RC[k]}" stroke-width=".2"/>`})}
   const qd=PD_FORMS[d.f].gun?-5-d.drop*0.4:-1.4-d.drop*1.15;if(d.drop)s+=`<line x1="0" x2="0" y1="${-QB()[1]}" y2="${-qd}" stroke="#bdbdbd" stroke-width=".25" stroke-dasharray=".6 .4"/>`}
  for(const k in OL_POS){const q=OL_POS[k];s+=`<circle cx="${q[0]}" cy="${-q[1]}" r=".85" fill="#e0e0e0" stroke="#1d2433" stroke-width=".15"/>`}
  s+=`<circle cx="${QB()[0]}" cy="${-QB()[1]}" r="1" fill="#fff" stroke="#1d2433" stroke-width=".18"/><text x="${QB()[0]}" y="${-QB()[1]+.42}" text-anchor="middle" font-size="1.05" font-weight="900" fill="#1d2433">QB</text>`;
  for(const k of PD_EL){const q=d.pos[k];const col=d.k==='run'?(k===d.run.c?'#ff5252':'#ffffff'):(d.rt[k].t==='blk'?'#ffffff':PD_RC[k]);
   s+=`<g data-k="${k}" style="cursor:grab">${k===sel?`<circle cx="${fmt(q[0])}" cy="${fmt(-q[1])}" r="1.75" fill="#ffe14d" fill-opacity=".35" stroke="#ffe14d" stroke-width=".2"/>`:''}<circle cx="${fmt(q[0])}" cy="${fmt(-q[1])}" r="1.3" fill="${col}" stroke="#1d2433" stroke-width=".2"/><text x="${fmt(q[0])}" y="${fmt(-q[1]+.42)}" text-anchor="middle" font-size="${k.length>1?.95:1.15}" font-weight="900" fill="#1d2433">${k}</text></g>`}
  svg.innerHTML=s}
 function chips(list,cur,attr){return `<div class="pdChips">${list.map(([v,l,dis])=>`<button data-${attr}="${v}" class="${String(v)===String(cur)?'on':''}"${dis?' disabled':''}>${l}</button>`).join('')}</div>`}
 function side(){const bad=pdLegal(pdClean(d));const sd=$('#pdSide');let h='';
  h+=`<h4>Formation</h4>${chips(Object.keys(PD_FORMS).map(k=>[k,PD_FORMS[k].n]),d.f,'f')}`;
  h+=`<h4>Play type</h4>${chips([['pass','Pass'],['run','Run'],['pa','Play-action']],d.k,'k')}`;
  if(d.k==='run'){h+=`<h4>Ball carrier</h4>${chips([['RB','Running back'],['QB','QB keeper']],d.run.c,'c')}<h4>Hole</h4>${chips([['A','A gap'],['B','B gap'],['C','C gap'],['E','Edge (toss)']],d.run.gap,'g')}${chips([[-1,'Left'],[1,'Right']],d.run.dir,'dir')}<h4>Lead blocker</h4>${chips([['','None'],['S','Slot / FB'],['TE','Tight end'],['RB','Running back',d.run.c==='RB']],d.run.lead,'lead')}
   <div class="pdHelp">Tap a hole on the field to aim the run. Everyone else blocks for the carrier.</div>`}
  else{const r=d.rt[sel];h+=`<h4>Routes</h4><div class="pdSel"><b style="background:${PD_RC[sel]}"></b>${sel==='RB'?'Running back':sel==='TE'?'Tight end':sel==='S'?'Slot':sel==='X'?'Split end (X)':'Flanker (Z)'}<span style="font:700 11.5px Nunito;color:#5a6274">${r.t==='blk'?'blocks':r.t==='draw'?'your route':'preset: '+((PD_PRE.find(p=>p[0]===r.t)||[0,r.t])[1])}</span></div>
   ${chips(PD_PRE.map(([v,l])=>[v,l]).concat((sel==='TE'||sel==='RB')?[['blk','Block']]:[]),r.t,'rt')}<div class="pdChips"><button data-act="undo"${r.w.length?'':' disabled'}>Undo point</button><button data-act="clear"${r.w.length?'':' disabled'}>Clear route</button></div>
   <div class="pdHelp">Tap a player to pick him, then tap or drag on the field to draw his route point by point. Drag a player to move him.</div>
   <h4>QB drop</h4>${chips([[0,'Quick'],[3,'Normal'],[5,'Deep']],d.drop,'drop')}`}
  h+=`<div class="pdMsg${bad.length||msgT?' bad':''}">${esc(msgT||bad[0]||'Legal formation: 7 on the line. Ready to save.')}</div>`;msgT='';
  sd.innerHTML=h;
  sd.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{d.f=b.dataset.f;const F=PD_FORMS[d.f];PD_EL.forEach(k=>{d.pos[k]=F[k].slice();const r=d.rt[k];if(r.t!=='blk'&&r.t!=='draw')d.rt[k]=pdPreset(k,d.pos[k],r.t)});upd()});
  sd.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{d.k=b.dataset.k;upd()});
  sd.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{d.run.c=b.dataset.c;if(d.run.lead===d.run.c)d.run.lead='';upd()});
  sd.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{d.run.gap=b.dataset.g;upd()});sd.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{d.run.dir=+b.dataset.dir;upd()});
  sd.querySelectorAll('[data-lead]').forEach(b=>b.onclick=()=>{d.run.lead=b.dataset.lead;upd()});
  sd.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{d.rt[sel]=pdPreset(sel,d.pos[sel],b.dataset.rt);upd()});
  sd.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{d.drop=+b.dataset.drop;upd()});
  sd.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const r=d.rt[sel];if(b.dataset.act==='undo')r.w.pop();else r.w=[];if(!r.w.length&&r.t!=='draw')r.t='draw';upd()});
  $('#pdSave').style.opacity=bad.length?0.55:1}
 function upd(){draw();side()}
 const hitPlayer=f=>{let best=null,bd=1.9;for(const k of PD_EL){const q=d.pos[k];const dd=hyp(q[0]-f.L,q[1]-f.D);if(dd<bd){bd=dd;best=k}}return best};
 const addPt=f=>{if(!routeable(sel))return;const r=d.rt[sel];if(r.t!=='draw'){r.t='draw';r.w=[]}if(r.w.length>=10)return;const p0=d.pos[sel];const q=[+(clamp(f.L,-26.4,26.4)-p0[0]).toFixed(2),+(clamp(f.D,-9,9.5-VY)-p0[1]).toFixed(2)];
  const lp=r.w.length?r.w[r.w.length-1]:[0,0];if(hyp(q[0]-lp[0],q[1]-lp[1])<1.2)return;r.w.push(q);draw()};
 const place=(k,f)=>{let L=clamp(f.L,-25,25),D=clamp(f.D,-8,-0.55);if(D>PD_LINE)D=-0.85;else D=Math.min(D,-1.15);
  if(D>PD_LINE&&Math.abs(L)<3.6)L=L<0?-3.6:3.6;const Q=QB();if(hyp(L-Q[0],D-Q[1])<1.25)return;for(const k2 of PD_EL)if(k2!==k&&hyp(L-d.pos[k2][0],D-d.pos[k2][1])<1.25)return;
  d.pos[k]=[+L.toFixed(2),+D.toFixed(2)];const r=d.rt[k];if(r.t!=='blk'&&r.t!=='draw')d.rt[k]=pdPreset(k,d.pos[k],r.t);draw()};
 svg.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const f=toF(e);
  if(d.k==='run'){const gp=e.target.closest&&e.target.closest('[data-gap]');if(gp){d.run.gap=gp.dataset.gap;d.run.dir=+gp.dataset.dir;upd();return}}
  const k=hitPlayer(f);try{svg.setPointerCapture(e.pointerId)}catch(x){}
  if(k){drag={k,mode:'pick',f0:f,id:e.pointerId};if(k!==sel){sel=k;upd()}return}
  if(routeable(sel)){drag={mode:'draw',id:e.pointerId};addPt(f);side()}});
 svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const f=toF(e);if(drag.mode==='pick'&&hyp(f.L-drag.f0.L,f.D-drag.f0.D)>0.6)drag.mode='move';
  if(drag.mode==='move')place(drag.k,f);else if(drag.mode==='draw')addPt(f)});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const m=drag.mode;drag=null;if(m==='move'||m==='draw')side()};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 upd();return{get def(){return d},set sel(v){sel=v;upd()},upd}}
window.__srvPlayDraw={register:pdRegister,clean:pdClean,legal:pdLegal,load:pdLoad,forms:PD_FORMS};
/* ===== LEGEND (cfg.diff 3) and INSANE (cfg.diff 4) difficulty: a CPU coach that scouts you during the game =====
   No rating boosts over All-Star (catching, speed and contest values stay at the All-Star level). Legend wins with:
   - play calls picked against what you actually call (recency-weighted, by down & distance), from a measured
     play-vs-coverage outcome table (LG_T, made with lt/matrix.js: CPU vs CPU, Normal, ~14k snaps)
   - an offense that adapts to the coverages you call and to what has worked against you this game
   - defenders that jump the routes you keep throwing (faster break on the ball), tighter man trail, quicker pass-rush sheds
   - a QB that throws it away instead of forcing it, almost no pre-snap penalties */
const LG_O=['dive','toss','power','zone','slants','curlflat','mesh','verts','postcorner','smash','screen','paboot'],LG_D=['c2','c3','c1','c0','fire','gl','c4','prev'];
/* LG_T[o][d] = [mean yards, P(gain>=3), P(>=6), P(>=10), P(>=20), turnover rate] */
const LG_T={"dive":{"c2":[3.7,0.84,0.04,0,0,0.03],"c3":[3.9,0.8,0.04,0.01,0.01,0.02],"c1":[1.7,0.21,0.06,0.03,0.03,0.05],"c0":[2.8,0.13,0.11,0.1,0.09,0.03],"fire":[3.5,0.74,0.04,0.02,0.02,0.03],"gl":[3.5,0.15,0.12,0.11,0.09,0.03],"c4":[5.4,0.86,0.15,0.04,0.03,0.02],"prev":[6.6,0.98,0.88,0.05,0.01,0.03]},"toss":{"c2":[2.1,0.35,0.02,0.01,0,0.01],"c3":[2.3,0.58,0.07,0.02,0.01,0.04],"c1":[-0.5,0.1,0.04,0.02,0.01,0.04],"c0":[0.7,0.06,0.06,0.06,0.01,0.03],"fire":[6.5,0.98,0.25,0.07,0.04,0.01],"gl":[-0.3,0.1,0.1,0.1,0.08,0.04],"c4":[4.2,0.89,0.13,0.02,0,0.04],"prev":[5.9,0.99,0.25,0.05,0.01,0.01]},"power":{"c2":[5.8,0.96,0.17,0.05,0.02,0.02],"c3":[5.7,0.96,0.25,0.03,0.02,0.03],"c1":[4.1,0.88,0.06,0.03,0.03,0.07],"c0":[1.1,0.16,0.03,0.03,0.02,0.03],"fire":[1,0.3,0.09,0.02,0.01,0],"gl":[-0.8,0.08,0.01,0.01,0.01,0.01],"c4":[5.7,0.94,0.26,0.02,0.01,0.01],"prev":[7.6,0.99,0.93,0.11,0,0.03]},"zone":{"c2":[4.1,0.9,0.09,0.01,0.01,0.01],"c3":[4.2,0.97,0.08,0.01,0.01,0.02],"c1":[1.1,0.14,0.04,0,0,0.01],"c0":[8.5,0.37,0.34,0.28,0.18,0.04],"fire":[3.1,0.37,0.06,0.02,0.02,0.02],"gl":[4.9,0.16,0.16,0.15,0.13,0.03],"c4":[4,0.96,0.09,0.01,0,0.01],"prev":[6.1,0.98,0.23,0.05,0.01,0.03]},"slants":{"c2":[17.6,0.99,0.91,0.73,0.28,0.02],"c3":[21.6,1,0.97,0.72,0.36,0],"c1":[15.9,1,0.86,0.67,0.29,0.01],"c0":[24.1,1,0.95,0.8,0.36,0],"fire":[12.5,1,0.72,0.61,0.08,0],"gl":[23.3,1,1,0.7,0.36,0],"c4":[12.4,0.99,0.89,0.72,0.04,0.02],"prev":[13.2,0.99,0.92,0.75,0.06,0.01]},"curlflat":{"c2":[2.5,0.58,0.2,0.04,0.02,0.01],"c3":[3.5,0.65,0.21,0.07,0.03,0.01],"c1":[6.4,0.86,0.31,0.22,0.03,0],"c0":[1.7,0.63,0.22,0.22,0.01,0.2],"fire":[-7.6,0.02,0.01,0.01,0.01,0.1],"gl":[-2,0.07,0.05,0.05,0.01,0.03],"c4":[3.5,0.73,0.21,0.04,0.02,0.01],"prev":[4.4,0.81,0.22,0.07,0.01,0.01]},"mesh":{"c2":[29.6,0.97,0.97,0.97,0.53,0.03],"c3":[2.6,0.24,0.17,0.12,0.02,0.02],"c1":[31.3,1,1,1,0.73,0.02],"c0":[22.8,0.87,0.87,0.87,0.45,0.03],"fire":[0.4,0.38,0.22,0.2,0.06,0.07],"gl":[27,0.92,0.92,0.92,0.65,0.01],"c4":[1.4,0.45,0.14,0.09,0.01,0.04],"prev":[6.3,0.62,0.61,0.29,0.02,0.01]},"verts":{"c2":[39.5,1,1,1,1,0.01],"c3":[35.5,0.99,0.99,0.99,0.77,0.01],"c1":[30.2,1,1,0.97,0.89,0.07],"c0":[22.3,0.8,0.8,0.8,0.67,0.06],"fire":[-6.5,0.02,0.02,0.02,0.02,0.05],"gl":[23.8,0.83,0.83,0.83,0.72,0.02],"c4":[33.7,1,1,0.99,0.99,0.04],"prev":[22.6,0.99,0.99,0.98,0.63,0.04]},"postcorner":{"c2":[27.4,1,1,1,0.98,0.08],"c3":[25.1,0.99,0.99,0.99,0.98,0.09],"c1":[26.2,1,1,0.99,0.99,0.06],"c0":[18,0.81,0.8,0.8,0.79,0.24],"fire":[20.3,0.87,0.87,0.85,0.84,0.15],"gl":[-0.9,0.05,0.05,0.05,0.05,0],"c4":[31.3,1,1,1,1,0.01],"prev":[30,1,1,0.99,0.98,0.1]},"smash":{"c2":[16.4,0.99,0.99,0.98,0.13,0.05],"c3":[28.6,1,1,0.99,0.65,0.03],"c1":[19.8,1,1,1,0.51,0.01],"c0":[9.2,0.6,0.59,0.59,0.24,0.23],"fire":[-7.1,0.05,0.05,0.05,0.02,0.11],"gl":[-2.8,0.05,0.05,0.05,0.01,0.03],"c4":[26.5,0.99,0.99,0.99,0.56,0.04],"prev":[17.3,0.99,0.99,0.9,0.31,0.02]},"screen":{"c2":[-1.3,0.15,0.07,0.03,0.01,0.02],"c3":[-1.9,0.08,0.04,0.01,0.01,0.01],"c1":[-2.6,0.2,0.13,0.06,0.02,0.04],"c0":[-6.9,0.07,0.04,0.02,0.01,0.11],"fire":[-3.7,0.14,0.07,0.02,0,0.08],"gl":[-5.6,0.09,0.06,0.03,0.02,0.07],"c4":[-1.8,0.11,0.1,0.02,0,0.01],"prev":[-0.8,0.16,0.07,0.05,0.01,0.02]},"paboot":{"c2":[8.4,0.56,0.44,0.24,0.09,0.02],"c3":[21,0.81,0.79,0.72,0.66,0.05],"c1":[26.2,0.97,0.97,0.97,0.9,0.08],"c0":[27.5,0.96,0.94,0.93,0.9,0.11],"fire":[10.7,0.66,0.55,0.38,0.21,0.04],"gl":[28.2,0.95,0.95,0.95,0.94,0.06],"c4":[4.8,0.55,0.32,0.19,0.03,0.02],"prev":[7.2,0.57,0.52,0.37,0.02,0.02]}};
function lgS(S){return S.lg||(S.lg={o:[],d:[],thr:[],cpu:{},last:[],said:-9,n:0})}
/* recency-weighted frequency of a human's calls, with extra weight on calls made in the same down & distance bucket */
const lgBk=g=>g.togo<=3?0:g.togo<=7?1:2;
function lgDist(hist,ids,bk){const w={};ids.forEach(i=>w[i]=0.35);let f=1;for(let k=hist.length-1;k>=0&&k>=hist.length-24;k--){const h=hist[k];if(w[h.id]!=null)w[h.id]+=f*(h.b===bk?1.6:0.7);f*=0.88}
 let s=0;for(const i in w)s+=w[i];for(const i in w)w[i]/=s;return w}
function lgSucc(c,togo){if(!c)return 0.4;if(togo<=3)return c[1];if(togo<=6)return lerp(c[1],c[2],(togo-3)/3);if(togo<=10)return lerp(c[2],c[3],(togo-6)/4);return lerp(c[3],c[4],clamp((togo-10)/10,0,1))}
/* value of a matchup for the offense: chunk yards, moving the chains, giving the ball away */
function lgVal(o,d,g){const c=LG_T[o]&&LG_T[o][d];if(!c)return 4;const near=100-g.yl;return Math.min(c[0],18,near)*0.45+lgSucc(c,Math.min(g.togo,near))*(g.down>=3?16:9)-c[5]*26}
function lgSoft(sc,rng,temp){/* pick from a softmax over scores: strong but not a lookup you can farm */const ks=Object.keys(sc);const mx=Math.max(...ks.map(k=>sc[k]));let s=0;const e={};ks.forEach(k=>{e[k]=Math.exp((sc[k]-mx)/temp);s+=e[k]});let r=rng*s;for(const k of ks){r-=e[k];if(r<=0)return k}return ks[0]}
function lgPick(S,t,r){const g=S.g;const L=lgS(S);const hum=opp(t);if(!isHum(S,hum))return null;
 const lead=g.sc[t]-g.sc[hum];
 if(t!==g.poss){/* ---- Legend defense vs the human offense ---- */
  if(g.try===2||100-g.yl<4)return null;
  const P=lgDist(L.o,LG_O,lgBk(g));const sc={};
  for(const d of LG_D){if(d==='gl'&&g.togo>2)continue;if(d==='prev'&&!(g.togo>=15||g.q>=4&&g.clk<90&&lead>0&&lead<=8))continue;
   let v=0;for(const o of LG_O)v+=P[o]*lgVal(o,d,g);sc[d]=-v}
  const pick=lgSoft(sc,r,S.cfg.diff>=4?1.0:2.6);
  /* tell the player (sometimes) that the CPU coach has a read on them */
  let top=null,tp=0;for(const o in P)if(P[o]>tp){tp=P[o];top=o}
  const rep=L.o.slice(-5).filter(h=>h.id===top).length;
  if(tp>0.3&&rep>=3&&L.n-L.said>=5){L.said=L.n;const nm=(PLAYS_O.find(p=>p.id===top)||{}).n||top;say(S,pickS(S,['The defense has a read on that '+nm+'. They have seen it '+rep+' times.','Legend defense adjusts: they are sitting on the '+nm+'.','You keep going to the '+nm+'. The defense knows it.']),1)}
  return pick}
 /* ---- Legend offense vs the human defense ---- */
 if(g.try||g.down===4||g.ot&&g.down===4)return null;if(!g.ot&&g.q>=4&&g.clk<40&&lead>0)return null;if(g.togo<=1&&r<0.5)return null;
 const P=lgDist(L.d,LG_D,lgBk(g));const sc={};const late=!g.ot&&g.q>=4&&g.clk<240;
 for(const o of LG_O){let v=0;for(const d of LG_D)v+=P[d]*lgVal(o,d,g);
  const me=L.cpu[o];if(me&&me.n)v=lerp(v,me.y*0.45+me.s*(g.down>=3?16:9),me.n/(me.n+4));/* what has really worked against this player today */
  const k=PLAYS_O.find(p=>p.id===o).k;if(late&&lead>0&&k==='run')v+=3;if(late&&lead<0&&k==='pass')v+=2.5;if(late&&lead<-8&&(o==='verts'||o==='postcorner'))v+=2;
  if(L.last.length>=2&&L.last[L.last.length-1]===o&&L.last[L.last.length-2]===o)v-=6;/* stay unpredictable */
  sc[o]=v}
 const pick=lgSoft(sc,r,S.cfg.diff>=4?1.0:2.2);L.last.push(pick);if(L.last.length>6)L.last.shift();return pick}
function lgSnap(S){const g=S.g,pl=g.play;if(!pl||!pl.oP||pl.k==='ko')return;const L=lgS(S);L.n++;const b=lgBk(g);
 if(isHum(S,pl.o)&&LG_O.includes(pl.oP.id))L.o.push({id:pl.oP.id,b});
 if(isHum(S,pl.d)&&pl.dP&&LG_D.includes(pl.dP.id))L.d.push({id:pl.dP.id,b});
 if(L.o.length>60)L.o.shift();if(L.d.length>60)L.d.shift()}
function lgAfter(S){const g=S.g,pl=g.play;if(!pl||!pl.res||!pl.oP||pl.pen)return;const L=lgS(S);
 if(isHum(S,pl.o)&&pl.thrown){const r=S.P[S.B.tgt];const rt=r&&r.job&&r.job.rt;if(rt){L.thr.push(rt);if(L.thr.length>12)L.thr.shift()}}
 if(!isHum(S,pl.o)&&LG_O.includes(pl.oP.id)){const gain=ylOf(S,pl.o,pl.res.z)-pl.los;const to=pl.int!=null||pl.res.ct>=0&&pl.res.ct!==pl.o;const e=L.cpu[pl.oP.id]||(L.cpu[pl.oP.id]={n:0,y:0,s:0});
  e.n++;e.y+=((to?-12:Math.min(gain,20))-e.y)/e.n;e.s+=((!to&&gain>=Math.min(g.togo,6)?1:0)-e.s)/e.n}}
/* defenders break on routes you keep throwing: reaction-time multiplier (decision speed only, no extra speed) */
function lgReact(S,tgt){const L=lgS(S);const r=S.P[tgt];const rt=r&&r.job&&r.job.rt;const n=rt?L.thr.filter(x=>x===rt).length:0;
 if(S.cfg.diff>=4){/* insane: also jumps lazy (lobbed, floated) throws */const lazy=S.B&&S.B.pw!=null&&S.B.pw<0.4?0.8:1;return (n>=4?0.42:n>=3?0.52:n>=2?0.65:0.78)*lazy}
 return n>=4?0.62:n>=3?0.72:n>=2?0.82:0.92}
/* insane: the CPU QB hunts the weakest cover man (lowest coverage rating) and whoever the human is steering */
function lgWeak(S,c){const pl=S.g.play;let q=null,qd=1e9;for(let k=0;k<11;k++){const d=S.P[pl.d*11+k];if(d.st)continue;const e=hyp(d.x-c.x,d.z-c.z);if(e<qd){qd=e;q=d}}if(!q||qd>6)return 0;return clamp((84-q.r.cov)*0.05,0,1.4)+(ctlOf(S,q)?0.9:0)}
/* ROOKIE (cfg.diff 0): the CPU coach is a step behind. Some of its calls are the soft answer to what you did last snap. */
function rkPick(S,t,r){const g=S.g;const L=lgS(S);const hum=opp(t);if(!isHum(S,hum)||r>0.4||g.try||g.down===4)return null;
 if(t!==g.poss){const h=L.o[L.o.length-1];if(!h||100-g.yl<4)return null;let b=null,bv=-1e9;for(const d of LG_D){if(d==='gl')continue;const v=lgVal(h.id,d,g);if(v>bv){bv=v;b=d}}return b}
 const h=L.d[L.d.length-1];if(!h)return null;let b=null,bv=1e9;for(const o of LG_O){if(o==='screen')continue;const v=lgVal(o,h.id,g);if(v<bv){bv=v;b=o}}return b}
/* ===== SEASON MODE: 7-game schedule vs the other programs, live standings, a 4-team playoff (two bowls + the title game) and a trophy.
   State: localStorage 'srv_season' (one object, see seaNew), trophies in 'srv_trophies'. Other games each week are simulated from team ratings.
   Built to be wrapped by a multi-year mode later:
   - s.ro    : optional roster object for the player's team (same shape as mkRoster / drRoster output); used for every game when set
   - s.str   : optional {teamIndex: strength} overrides for the quick-sim (prestige etc.)
   - SRVX.season.hooks.newSeason / afterGame / seasonDone : arrays of callbacks (s) => void
   - SRVX.season.neu(ti,diff,q,opts) creates a season; opts {yr, ro, str} carry state across years ===== */
const SEA_KEY='srv_season',SEA_TROPH='srv_trophies',SEA_WEEKS=7;
const SEA_PO=[['Frosted Pastry Bowl','Semifinal'],['Cheddar Crunch Bowl','Semifinal'],['Saturday Rivals Title Game','Championship']];
const SEA_HK={newSeason:[],afterGame:[],seasonDone:[]};const seaFire=(k,s)=>{for(const f of SEA_HK[k])try{f(s)}catch(e){console.warn(e)}};
/* team indices are re-resolved from stable keys (s.ky) on load, so custom teams can move; v10 saves (16 old teams, no keys) start fresh */
const seaRemap=s=>{if(!s.ky||s.ky.length!==s.lg.length)return null;if(s.ftv!==FT_TV){s.ky=ftMigKeys(s.ky);s.ftv=FT_TV}const M={};for(let k=0;k<s.lg.length;k++){const j=teamIdx(s.ky[k]);if(j<0)return null;M[s.lg[k]]=j}
 if(s.lg.every(i=>M[i]===i))return s;const f=i=>M[i]!=null?M[i]:i;s.lg=s.lg.map(f);s.ti=f(s.ti);if(s.champ!=null)s.champ=f(s.champ);const mm=m=>{m.a=f(m.a);m.b=f(m.b)};s.wk.forEach(W=>W.forEach(mm));if(s.po)s.po.forEach(mm);(s.log||[]).forEach(l=>{if(l.o!=null)l.o=f(l.o)});
 const rk=o=>{if(!o)return o;const n={};for(const k in o)n[f(+k)]=o[k];return n};s.rec=rk(s.rec);s.str=rk(s.str);return s};
const seaLoad=()=>{try{const s=JSON.parse(localStorage.getItem(SEA_KEY)||'null');return s&&s.v===1&&Array.isArray(s.lg)&&seaRemap(s)&&s.lg.every(i=>TEAMS[i])?s:null}catch(e){return null}};
const seaSave=s=>{try{s.ky=s.lg.map(teamKey);s.ftv=FT_TV;localStorage.setItem(SEA_KEY,JSON.stringify(s))}catch(e){}};
const seaTrophies=()=>{try{const a=JSON.parse(localStorage.getItem(SEA_TROPH)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
function seaStr(ti,s){if(s&&s.str&&s.str[ti]!=null)return +s.str[ti];const T=TEAMS[ti];const r=T&&T.r||[80,80,80];return (r[0]+r[1]+r[2])/3}
function seaNew(ti,diff,q,opts){opts=opts||{};const seed=((Math.random()*1e9)|0)+1;const rng=mkRng(seed);/* league: your conference + one other conference (16 teams); custom teams get a random conference + 7 more */
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};const T0=TEAMS[ti];const cf=T0&&T0.ftT&&FT_CONFS.some(c=>c.id===T0.ftT.conf)?T0.ftT.conf:null;
 const inC=id=>{const L=[];for(let i=0;i<FT_BASE;i++)if(TEAMS[i].ftT&&TEAMS[i].ftT.conf===id&&i!==ti)L.push(i);return L};
 const others=shuf(FT_CONFS.map(c=>c.id).filter(id=>id!==cf));let base;
 if(!opts.lg)base=(cf?shuf(inC(cf)):[]).concat(shuf(others.flatMap(inC)));else base=opts.lg.filter(i=>i!==ti);const lg=[ti,...base.slice(0,15)];
 /* circle-method round robin, first SEA_WEEKS rounds */const n=lg.length,arr=lg.slice(),wk=[];for(let r=0;r<SEA_WEEKS;r++){const m=[];for(let k=0;k<n/2;k++){const a=arr[k],b=arr[n-1-k];m.push(r%2?[b,a]:[a,b])}wk.push(m.map(x=>({a:x[0],b:x[1],s:null})));arr.splice(1,0,arr.pop())}
 const rec={};lg.forEach(i=>rec[i]={w:0,l:0,pf:0,pa:0});
 const prev=seaLoad();const s={v:1,seed,yr:opts.yr||(prev&&prev.yr?prev.yr+1:1),ti,diff,q,lg,wk,w:0,rec,po:null,champ:null,done:0,elim:0,ro:opts.ro||null,str:opts.str||null,log:[]};seaFire('newSeason',s);return s}
function seaSimScore(a,b,rng,s){const da=seaStr(a,s)-seaStr(b,s);const pts=adv=>{let x=0;for(let d=0;d<11;d++){const r=rng();const td=0.24+adv*0.012,fg=0.13;if(r<td){x+=rng()<0.06?8:7}else if(r<td+fg)x+=3}if(rng()<0.03)x+=2;return x};
 let x=pts(da+1.2),y=pts(-da);if(x===y){if(rng()<0.5+da*0.03)x+=3;else y+=3}return[x,y]}
function seaRecord(s,a,b,sa,sb){const A=s.rec[a],B=s.rec[b];if(!A||!B)return;A.pf+=sa;A.pa+=sb;B.pf+=sb;B.pa+=sa;if(sa>sb){A.w++;B.l++}else if(sb>sa){B.w++;A.l++}}
function seaTable(s){return s.lg.slice().sort((x,y)=>{const X=s.rec[x],Y=s.rec[y];return (Y.w-Y.l)-(X.w-X.l)||(Y.pf-Y.pa)-(X.pf-X.pa)||Y.pf-X.pf||seaStr(y,s)-seaStr(x,s)})}
function seaMine(s){/* this week's game for the player, or null */if(s.done)return null;if(s.w<SEA_WEEKS){return s.wk[s.w].find(m=>m.a===s.ti||m.b===s.ti)}const g=s.po&&s.po.find(m=>!m.s&&(m.a===s.ti||m.b===s.ti));return g||null}
function seaFinal(s){if(s.po&&s.po.length===3&&s.po[2].s&&!s.done){const f=s.po[2];s.champ=f.s[0]>f.s[1]?f.a:f.b;s.done=1;
  if(s.champ===s.ti&&!s.troph){s.troph=1;const L=seaTrophies();L.push({yr:s.yr,t:tName(TEAMS[s.ti]),d:s.diff,rec:s.rec[s.ti].w+'-'+s.rec[s.ti].l});try{localStorage.setItem(SEA_TROPH,JSON.stringify(L.slice(-40)))}catch(e){}}
  seaFire('seasonDone',s)}}
/* finish the current week: sim every unplayed game, then move on (playoff seeding after week 7) */
function seaAdvance(s){if(s.done)return;const rng=mkRng(s.seed+s.w*977+13);
 if(s.w<SEA_WEEKS){for(const m of s.wk[s.w])if(!m.s){m.s=seaSimScore(m.a,m.b,rng,s);seaRecord(s,m.a,m.b,m.s[0],m.s[1])}s.w++;
  if(s.w===SEA_WEEKS){const t=seaTable(s);s.seeds=t.slice(0,4);s.po=[{a:t[0],b:t[3],k:0,s:null},{a:t[1],b:t[2],k:1,s:null}];if(!s.seeds.includes(s.ti))s.elim=1}
  return}
 for(const m of s.po)if(!m.s)m.s=seaSimScore(m.a,m.b,rng,s);
 if(s.po.length===2){const w=m=>m.s[0]>m.s[1]?m.a:m.b;s.po.push({a:w(s.po[0]),b:w(s.po[1]),k:2,s:null});if(s.po[2].a!==s.ti&&s.po[2].b!==s.ti)s.elim=1}
 seaFinal(s);s.w++}
function seaPlayed(s,sc,box){/* sc = [my score, their score]; box = optional team stats of the game */const m=seaMine(s);if(!m)return;const mineA=m.a===s.ti;m.s=mineA?[sc[0],sc[1]]:[sc[1],sc[0]];if(s.w<SEA_WEEKS)seaRecord(s,m.a,m.b,m.s[0],m.s[1]);
 m.me=1;(s.log=s.log||[]).push({w:s.w,o:mineA?m.b:m.a,sc:sc.slice(),box:box||null});seaFire('afterGame',s);seaAdvance(s);seaSave(s)}
/* ---------- UI ---------- */
const SEA_CSS=`.seaBox{max-width:900px}.seaHd .sub{font:800 12.5px Nunito;opacity:.9}.seaHd img,.seaHd svg{flex:none}
.seaTabs{display:flex;gap:6px;padding:8px 12px 0;flex-wrap:wrap}.seaTabs button{min-height:40px;border:0;border-radius:10px;padding:0 14px;font:900 13px Nunito;background:#e8ecf3;color:#1d2433}.seaTabs button.on{background:#1d2433;color:#fff}
.seaMu{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;background:linear-gradient(120deg,#f3f6fb,#e6ebf4);border-radius:16px;padding:10px 12px}
.seaMu .tm{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;font:900 15px Nunito;min-width:0}.seaMu .tm small{font:800 12px Nunito;color:#5a6274}.seaMu .vs{font:900 22px "Baloo 2",Nunito;color:#5a6274;text-align:center}.seaMu .vs small{display:block;font:900 11px Nunito;letter-spacing:1px;color:#c62828}
.seaAct{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.seaAct .srBtn{flex:1;min-width:140px}
.seaTbl{width:100%;border-collapse:collapse;font:800 13px Nunito}.seaTbl th{font:900 11px Nunito;color:#5a6274;text-align:right;padding:4px 6px;letter-spacing:.5px}.seaTbl th:nth-child(2){text-align:left}
.seaTbl td{padding:3px 6px;text-align:right;border-top:1px solid #eef1f6;font-variant-numeric:tabular-nums}.seaTbl td:nth-child(2){text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}.seaTbl td:nth-child(2) img,.seaTbl td:nth-child(2) svg{width:20px;height:20px;vertical-align:middle;margin-right:6px}
.seaTbl tr.me td{background:#fff6d6}.seaTbl tr.cut td{border-top:3px dashed #2e9d4f}.seaRes{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 10px;font:800 12.5px Nunito;margin-top:6px}
.seaRes div{display:flex;justify-content:space-between;background:#f6f8fb;border-radius:8px;padding:4px 8px}.seaRes div.me{background:#fff6d6}.seaRes b.w{color:#2e7d32}
.seaSch{display:flex;flex-direction:column;gap:4px}.seaSch div{display:grid;grid-template-columns:70px 1fr 90px;gap:8px;align-items:center;background:#f6f8fb;border-radius:9px;padding:5px 10px;font:800 13px Nunito}.seaSch div.cur{outline:3px solid #ffcb05}.seaSch div svg,.seaSch div img{width:20px;height:20px;vertical-align:middle}
.seaSch em{font-style:normal;font:900 12px Nunito;text-align:right}.seaSch em.w{color:#2e7d32}.seaSch em.l{color:#c62828}
.seaNote{font:700 12px Nunito;color:#5a6274;margin-top:8px}
.srRivB{margin:8px auto 0;max-width:460px;text-align:center;font:800 12.5px Nunito;color:#fff;background:linear-gradient(90deg,#7a1020,#b8860b,#7a1020);border-radius:10px;padding:6px 10px;box-shadow:0 2px 0 rgba(0,0,0,.25)}.srRivB b{letter-spacing:1.5px;margin-right:6px;color:#ffe08a}.seaH3{font:900 13px Nunito;margin-top:10px}.seaDiff{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.seaDiff button{min-height:58px;border:2px solid #dfe4ee;border-radius:12px;background:#fff;color:#1d2433;font:900 14px Nunito;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px}
.seaDiff button small{font:700 10px/1.2 Nunito;color:#5a6274}.seaDiff button.on{border-color:#1d2433;background:#fffbe6}.seaDiff button.lg.on{background:#1d1033;color:#ffcb05;border-color:#ffcb05}.seaDiff button.lg.on small{color:#e9ddff}
#srv .srOpt button.srIns{background:#5a0b0b;color:#ff8a65}#srv .srOpt button.srIns.on{background:#ff3d00;color:#fff;box-shadow:0 0 0 2px #5a0b0b}.seaDiff button.ins.on{background:#3a0505;color:#ff8a65;border-color:#ff3d00}#srv .srOpt button.srLgd{background:#2a1846;color:#ffcb05}#srv .srOpt button.srLgd.on{background:#ffcb05;color:#2a1846;box-shadow:0 0 0 2px #2a1846}
.seaTro{position:absolute;inset:0;pointer-events:auto;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 35%,#2b3b78 0%,#0b1230 70%)}
.seaTro .in{position:relative;z-index:2;text-align:center;color:#fff;display:flex;flex-direction:column;align-items:center;gap:6px;padding:56px 12px 12px;max-height:100%}
.seaTro h1{margin:0;font:900 clamp(26px,5vw,52px) "Baloo 2",Nunito;letter-spacing:2px;color:#ffd54f;text-shadow:0 4px 0 rgba(0,0,0,.35)}.seaTro .t{font:900 clamp(13px,2.2vw,20px) Nunito;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
.seaTro svg.cup{width:clamp(80px,26vh,220px);height:auto;filter:drop-shadow(0 10px 24px rgba(255,200,40,.35));animation:seaRise .9s cubic-bezier(.2,1.4,.4,1) both}
.seaTro .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.seaTro .srBtn{min-width:150px}
.seaTro i.cf{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;z-index:1;animation:seaFall linear infinite}
@keyframes seaFall{0%{transform:translateY(-20px) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}@keyframes seaRise{0%{transform:scale(.3) translateY(60px);opacity:0}100%{transform:none;opacity:1}}
@media (max-height:460px){.seaMu{padding:6px 10px}.seaMu .tm svg,.seaMu .tm img{width:40px;height:40px}.seaAct{margin-top:6px}.seaAct .srBtn{min-height:44px}.seaDiff button{min-height:44px}.seaDiff button small{display:none}.seaTro .in{padding-top:46px;gap:3px}.seaTro .srBtn{min-height:44px}.seaTabs{padding-top:6px}}`;
function seaCss(){if(document.getElementById('seaCss'))return;const st=document.createElement('style');st.id='seaCss';st.textContent=SEA_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
const seaRecTxt=(s,i)=>{const r=s.rec[i];return r?r.w+'-'+r.l:''};
const seaDiffPick=(d,dk)=>`<div class="seaDiff">${SRV_DIFF.map((v,i)=>`<button data-${dk}="${i}" class="${i===d?'on':''}${i>=3?' lg':''}${i===4?' ins':''}">${v[0]}<small>${esc(v[1])}</small></button>`).join('')}</div>`;

// Mutate the same save object used by the hub's Play and Sim handlers.
function bindDifficulty(panel,state,save,load,live=false){
 const row=document.createElement('div');
 row.style.cssText='display:flex;align-items:center;gap:10px;padding:4px 12px;background:#122744;color:white;flex:none;flex-wrap:wrap';
 row.innerHTML='<label style="display:flex;align-items:center;gap:9px;font:800 14px system-ui">Difficulty <select id="srDifficulty" style="width:auto;min-height:40px;padding:5px 10px;border:1px solid #89aecc;background:white;color:#122744;border-radius:8px;font:700 16px system-ui"></select></label><span role="status" style="font:600 12px system-ui;flex:1;min-width:74px">Next game</span>';
 const select=row.querySelector('select'),status=row.querySelector('span');
 SRV_DIFF.forEach(([name],i)=>select.add(new Option(name,i)));
 select.value=String(state.diff??1);
 select.onchange=()=>{
  const next=Number(select.value);
  if(!SRV_DIFF[next])return;
  state.diff=next;save(state);
  let saved=false;
  try{saved=load()?.diff===next}catch(e){}
  status.textContent=saved?(live?'Active now':'Saved for next game'):'Could not save';
 };
 panel.querySelector('.srHd').after(row);
 if(!live&&state.diff===4)panel.querySelector('.srScroll')?.insertAdjacentHTML('afterbegin',recoveryCard(state));
}
const seaBack=api=>{api.panelKey='';api.setupMenu()};
/* entry screen: continue / start a new season */
function seaStart(panel,api,get){seaCss();api.panelKey='menu';const o=get();let d=SRV_PREF.sd!=null?SRV_PREF.sd:Math.min(o.d,4),q=SRV_PREF.sq||2;let conf=0;
 const paint=()=>{const s=seaLoad();const T=TEAMS[o.my];const tr=seaTrophies();const live=s&&!s.done;
  panel.innerHTML=`<div class="srPan" id="seaPan"><div class="srBox seaBox"><div class="srHd seaHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)">${logoSVG(T,44)}<div style="flex:1;min-width:0"><h2>Season</h2><div class="sub">7 games, standings, a 4-team playoff and the title game. Saves after every game.</div></div><button class="srBtn" id="seaBack" style="background:#6b7280;min-height:44px">Back</button></div>
  <div class="srScroll">${live?`<div class="seaMu" style="grid-template-columns:auto 1fr auto"><span>${logoSVG(TEAMS[s.ti],46)}</span><div style="font:900 15px Nunito;min-width:0">Season ${s.yr}: ${esc(tName(TEAMS[s.ti]))} <span style="color:#5a6274">(${seaRecTxt(s,s.ti)}, ${SRV_DIFF[s.diff][0]})</span><div style="font:700 12px Nunito;color:#5a6274">${s.w<SEA_WEEKS?'Week '+(s.w+1)+' of '+SEA_WEEKS:'Playoffs'}</div></div><button class="srBtn" id="seaCont" style="background:#2e9d4f">Continue</button></div>`:''}
   <div style="font:900 14px Nunito;margin:10px 0 6px">New season with <span style="color:${T.p}">${esc(tName(T))}</span> <span style="font:700 12px Nunito;color:#5a6274">(change team on the main menu)</span></div>
   ${seaDiffPick(d,'sd')}
   <div class="srOpt">Quarter length: ${[2,3,4,6].map(v=>`<button data-sq="${v}" class="${v===q?'on':''}">${v} min</button>`).join('')}</div>
   <div class="seaAct"><button class="srBtn" id="seaNew" style="background:${live?'#c62828':'#2e9d4f'}">${live?(conf?'Tap again to replace the saved season':'Start over (replaces saved season)'):'Start season'}</button></div>
   ${tr.length?`<div class="seaNote">Trophy case: ${tr.slice(-6).map(x=>'\u2605 '+esc(x.t)+' (S'+x.yr+', '+esc((SRV_DIFF[x.d]||['?'])[0])+')').join(' &middot; ')}</div>`:''}</div></div></div>`;
  panel.querySelector('#seaBack').onclick=()=>seaBack(api);
  panel.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{d=+b.dataset.sd;SRV_PREF.sd=d;savePref();paint()});
  panel.querySelectorAll('[data-sq]').forEach(b=>b.onclick=()=>{q=+b.dataset.sq;SRV_PREF.sq=q;savePref();paint()});
  const c=panel.querySelector('#seaCont');if(c)c.onclick=()=>seaHub(panel,api);
  panel.querySelector('#seaNew').onclick=()=>{const cur=seaLoad();if(cur&&!cur.done&&!conf){conf=1;paint();return}const s=seaNew(o.my,d,q);seaSave(s);seaHub(panel,api)}};
 paint()}
function seaHub(panel,api,tab){seaCss();api.panelKey='menu';const s=seaLoad();if(!s){seaBack(api);return}
 tab=tab||'wk';const T=TEAMS[s.ti];const m=seaMine(s);const opp=m?(m.a===s.ti?m.b:m.a):-1;const O=opp>=0?TEAMS[opp]:null;
 const stage=s.w<SEA_WEEKS?'Week '+(s.w+1)+' of '+SEA_WEEKS:s.done?'Season complete':m?SEA_PO[m.k][1]:'Playoffs';
 const lastWk=s.w>0&&s.w<=SEA_WEEKS?s.wk[s.w-1]:null;
 const resList=L=>`<div class="seaRes">${L.filter(x=>x.s).map(x=>{const me=x.a===s.ti||x.b===s.ti;const wa=x.s[0]>x.s[1];return `<div class="${me?'me':''}"><span>${wa?'<b class="w">':''}${esc(TEAMS[x.a].a)} ${x.s[0]}${wa?'</b>':''}</span><span>${!wa?'<b class="w">':''}${x.s[1]} ${esc(TEAMS[x.b].a)}${!wa?'</b>':''}</span></div>`}).join('')}</div>`;
 let body='';
 if(tab==='wk'){
  if(m){const bowl=s.w>=SEA_WEEKS?SEA_PO[m.k][0]:'';body=`<div class="seaMu"><div class="tm">${logoSVG(T,58)}${esc(tName(T))}<small>${seaRecTxt(s,s.ti)}</small></div><div class="vs">VS${bowl?'<small>'+esc(bowl.toUpperCase())+'</small>':''}</div><div class="tm">${logoSVG(O,58)}${esc(tName(O))}<small>${seaRecTxt(s,opp)}</small></div></div><div class="seaNote" style="text-align:center;font-weight:900;color:#1d2433">Forecast: ${esc(wxTxt(seaWx(s,m)))}</div>${(()=>{const tr=ftTrophy(s.ti,opp);return tr?`<div class="srRivB"><b>RIVALRY</b> ${esc(tr.name)} &middot; playing for ${esc(tr.trophy)}</div>`:''})()}
   <div class="seaAct"><button class="srBtn" id="seaPlay" style="background:#2e9d4f">Play ${s.w<SEA_WEEKS?'week '+(s.w+1):'the '+esc(bowl)}</button><button class="srBtn" id="seaSim" style="background:#6b7280">Sim this game</button></div>`}
  else if(s.done){const C=TEAMS[s.champ];body=`<div class="seaMu" style="grid-template-columns:auto 1fr"><span>${logoSVG(C,58)}</span><div style="font:900 16px Nunito">${esc(tName(C))} won the title.<div style="font:700 12.5px Nunito;color:#5a6274">${s.champ===s.ti?'That is you. Nice work, coach.':'Your season is over. Run it back next year.'}</div></div></div><div class="seaAct"><button class="srBtn" id="seaAgain" style="background:#2e9d4f">Start season ${s.yr+1}</button>${s.champ===s.ti?'<button class="srBtn" id="seaTro" style="background:#b8860b">See the trophy</button>':''}</div>`}
  else{body=`<div class="seaMu" style="grid-template-columns:1fr"><div style="font:900 15px Nunito">${s.elim?'Your season is over. The playoffs go on without you.':'Waiting on the other games.'}</div></div><div class="seaAct"><button class="srBtn" id="seaSimW" style="background:#1f3b73">Sim ${s.po&&s.po.length===3?'the title game':'the semifinals'}</button></div>`}
  if(s.po){body+=`<div class="seaH3">Playoffs</div>${resList(s.po)}${s.po.filter(x=>!x.s).map(x=>`<div class="seaNote">${esc(SEA_PO[x.k][0])}: ${esc(tName(TEAMS[x.a]))} vs ${esc(tName(TEAMS[x.b]))}</div>`).join('')}`}
  if(lastWk&&!s.po)body+=`<div class="seaH3">Week ${s.w} results</div>${resList(lastWk)}`;
  if(!s.po)body+=`<div class="seaNote">Top 4 after week ${SEA_WEEKS} make the playoff: #1 vs #4 in the ${SEA_PO[0][0]}, #2 vs #3 in the ${SEA_PO[1][0]}.</div>`}
 else if(tab==='st'){const t=seaTable(s);body=`<table class="seaTbl"><tr><th>#</th><th>TEAM</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>DIFF</th></tr>${t.map((i,k)=>{const r=s.rec[i];return `<tr class="${i===s.ti?'me':''}${k===4?' cut':''}"><td>${k+1}</td><td>${logoSVG(TEAMS[i],20)}${esc(tName(TEAMS[i]))}</td><td>${r.w}</td><td>${r.l}</td><td>${r.pf}</td><td>${r.pa}</td><td>${r.pf-r.pa>0?'+':''}${r.pf-r.pa}</td></tr>`}).join('')}</table><div class="seaNote">Green dashes: the playoff line (top 4).</div>`}
 else{body=`<div class="seaSch">${s.wk.map((W,k)=>{const x=W.find(y=>y.a===s.ti||y.b===s.ti);const op=x.a===s.ti?x.b:x.a;let r='<em></em>';if(x.s){const my=x.a===s.ti?x.s[0]:x.s[1],th=x.a===s.ti?x.s[1]:x.s[0];r=`<em class="${my>th?'w':'l'}">${my>th?'W':'L'} ${my}-${th}</em>`}return `<div class="${k===s.w?'cur':''}"><span>Week ${k+1}</span><span>${logoSVG(TEAMS[op],20)} ${esc(tName(TEAMS[op]))}</span>${r}</div>`}).join('')}</div>`}
 panel.innerHTML=`<div class="srPan" id="seaHub" style="--bp:${T.p};--bs:${T.s}"><div class="srBox seaBox"><div class="srHd seaHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-40)})">${logoSVG(T,44)}<div style="flex:1;min-width:0"><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tName(T))} &middot; ${seaRecTxt(s,s.ti)}</h2><div class="sub">Season ${s.yr} &middot; ${stage}</div></div><button class="srBtn" id="seaBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="seaTabs">${[['wk','This week'],['st','Standings'],['sc','Schedule']].map(x=>`<button data-st="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div><div class="srScroll">${body}</div></div></div>`;
 bindDifficulty(panel,s,seaSave,seaLoad);
 const $=id=>panel.querySelector('#'+id);
 $('seaBack').onclick=()=>seaBack(api);panel.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>seaHub(panel,api,b.dataset.st));
 if($('seaPlay'))$('seaPlay').onclick=()=>seaGo(api,s);
 if($('seaSim'))$('seaSim').onclick=()=>{const mineA=m.a===s.ti;const sc=seaSimScore(m.a,m.b,mkRng(s.seed+s.w*31+7),s);seaPlayed(s,mineA?sc:[sc[1],sc[0]]);const n=seaLoad();if(n&&n.done&&n.champ===n.ti)seaTrophy(panel,api,n);else seaHub(panel,api)};
 if($('seaSimW'))$('seaSimW').onclick=()=>{seaAdvance(s);seaSave(s);seaHub(panel,api)};
 if($('seaAgain'))$('seaAgain').onclick=()=>{const n=seaNew(s.ti,s.diff,s.q,{ro:s.ro,str:s.str});seaSave(n);seaHub(panel,api)};
 if($('seaTro'))$('seaTro').onclick=()=>seaTrophy(panel,api,s)}
/* weather for a season game: the home side's region, later weeks bring snow up north */
function seaWx(s,m){const h=m.a;return wxFor(wxConfOf(h)||wxConfOf(s.ti),s.w/Math.max(1,SEA_WEEKS),(s.yr||1)*7919+s.w*131+m.a*17+m.b*3)}
function seaGo(api,s){const m=seaMine(s);if(!m)return;const opp=m.a===s.ti?m.b:m.a;const wk=s.w;const seed=((Math.random()*1e9)|0)+1;
 const ro=s.ro?[s.ro,mkRoster(opp,seed+1)]:undefined;
 api.panelKey='';api.newGame({rehab:rehabList(s).filter(i=>i.until>injuryWeek(s)),t:[s.ti,opp],qlen:(s.q||2)*60,diff:s.diff,seed,ro,wx:seaWx(s,m),hook:{kind:'season',end:(st,panel,A)=>seaEnd(st,panel,A,wk)}})}
function seaEnd(st,panel,api,wk){seaCss();const S=api.S;let s=seaLoad();if(!s)return;const g=st.g;const my=g.sc[0],th=g.sc[1];
 if(!S.seaRec){S.seaRec=1;if(s.w===wk&&seaMine(s)){saveRecovery(s,S);seaPlayed(s,[my,th],g.stats)}s=seaLoad()}
 const T=TEAMS[S.cfg.t[0]],O=TEAMS[S.cfg.t[1]];const won=my>th;const champ=s&&s.done&&s.champ===s.ti;
 panel.innerHTML=`<div class="srPan" id="seaEnd"><div class="srBox" style="max-width:600px"><div class="srHd" style="background:${won?T.p:'#3a4152'}"><div style="flex:1"><h2>${won?'Win!':my===th?'Tie':'Loss'}${s?' &middot; '+seaRecTxt(s,s.ti):''}</h2><div style="font:800 13px Nunito;opacity:.9">${champ?'CHAMPIONS!':won?'The season rolls on.':'Shake it off. Next week matters.'}${(()=>{const tr=ftTrophy(S.cfg.t[0],S.cfg.t[1]);return tr?'<div style="margin-top:3px">'+(won?'&#127942; '+esc(tr.trophy)+' is yours. '+esc(tr.name)+' win!':esc(tr.trophy)+' goes to '+esc(tName(O))+'.')+'</div>':''})()}</div></div></div>
  <div class="srScroll"><div style="display:flex;justify-content:center;align-items:center;gap:18px;font:900 40px 'Baloo 2',Nunito">${logoSVG(T,56)}<span>${my} - ${th}</span>${logoSVG(O,56)}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px"><button class="srBtn" id="seaNext" style="background:${champ?'#b8860b':'#2e9d4f'};flex:1">${champ?'Lift the trophy':'Season hub'}</button><button class="srBtn" id="seaEx" style="background:#6b7280;flex:1">Exit</button></div>${statTableX(st)}</div></div></div>`;
 panel.querySelector('#seaNext').onclick=()=>{if(champ)seaTrophy(panel,api,s);else seaHub(panel,api)};panel.querySelector('#seaEx').onclick=()=>api.UI.x.click()}
function statTableX(st){try{const s=st.g.stats;const r=(n,a,b)=>`<tr><td style="text-align:right;padding:2px 10px;font-weight:900">${a}</td><td style="text-align:center;color:#5a6274;padding:2px 8px">${n}</td><td style="padding:2px 10px;font-weight:900">${b}</td></tr>`;
 return `<table style="margin:6px auto 0;border-collapse:collapse;font:700 13px Nunito">${r('Passing yards',s[0].py,s[1].py)}${r('Rushing yards',s[0].ry,s[1].ry)}${r('Turnovers',s[0].to,s[1].to)}</table>`}catch(e){return ''}}
function seaTrophy(panel,api,s){seaCss();api.panelKey='menu';const T=TEAMS[s.ti];const cols=[T.p,T.s,'#ffd54f','#ffffff'];
 let cf='';for(let i=0;i<46;i++){cf+=`<i class="cf" style="left:${(i*37)%100}%;background:${cols[i%4]};animation-duration:${2.6+(i*13%20)/10}s;animation-delay:-${(i*7%30)/10}s"></i>`}
 panel.innerHTML=`<div class="seaTro" id="seaTroP">${cf}<div class="in">${seaCup()}<h1>CHAMPIONS</h1><div class="t">${logoSVG(T,30)} ${esc(tName(T))} &middot; Season ${s.yr} &middot; ${seaRecTxt(s,s.ti)} &middot; ${SRV_DIFF[s.diff][0]}</div>
  <div class="row"><button class="srBtn" id="seaTN" style="background:#2e9d4f">Next season</button><button class="srBtn" id="seaTH" style="background:#1f3b73">Season hub</button><button class="srBtn" id="seaTB" style="background:#6b7280">Main menu</button></div></div></div>`;
 panel.querySelector('#seaTN').onclick=()=>{const n=seaNew(s.ti,s.diff,s.q,{ro:s.ro,str:s.str});seaSave(n);seaHub(panel,api)};panel.querySelector('#seaTH').onclick=()=>seaHub(panel,api,'wk');panel.querySelector('#seaTB').onclick=()=>seaBack(api)}
function seaCup(cls){return `<svg class="${cls||'cup'}" viewBox="0 0 200 230"><defs><linearGradient id="seaG" x1="0" x2="1"><stop offset="0" stop-color="#a8781a"/><stop offset=".45" stop-color="#ffe082"/><stop offset=".6" stop-color="#ffd54f"/><stop offset="1" stop-color="#9c6b12"/></linearGradient></defs>
  <path d="M52 30 Q14 30 18 66 Q22 98 62 104" fill="none" stroke="url(#seaG)" stroke-width="11"/><path d="M148 30 Q186 30 182 66 Q178 98 138 104" fill="none" stroke="url(#seaG)" stroke-width="11"/>
  <path d="M44 18 H156 Q156 104 112 122 L112 150 Q112 160 128 166 L72 166 Q88 160 88 150 L88 122 Q44 104 44 18Z" fill="url(#seaG)"/><rect x="40" y="12" width="120" height="12" rx="5" fill="#ffe9a8"/>
  <path d="M80 62 Q100 42 120 62 Q100 82 80 62Z" fill="#fff3c4"/><path d="M90 62 H110 M95 57 V67 M100 57 V67 M105 57 V67" stroke="#7a4e10" stroke-width="1.8"/>
  <rect x="58" y="166" width="84" height="20" rx="4" fill="#5d3a1a"/><rect x="48" y="186" width="104" height="30" rx="5" fill="#432812"/><rect x="66" y="193" width="68" height="15" rx="3" fill="url(#seaG)"/></svg>`}
SRVX.season={load:seaLoad,save:seaSave,neu:seaNew,advance:seaAdvance,played:seaPlayed,table:seaTable,mine:seaMine,hub:seaHub,start:seaStart,trophy:seaTrophy,simScore:seaSimScore,hooks:SEA_HK,KEY:SEA_KEY,WEEKS:SEA_WEEKS};
/* ===== PROSPECT PATH: single-player career. Create a 1-3 star high school prospect (QB, RB or WR), play short games with weekly missions,
   climb the star ratings, watch recruiting interest heat up, take official visits, sign with a college, win the starting job,
   spend XP on ratings and finish on draft day with a legacy screen. Saved in localStorage 'srv_career'. ===== */
const CR_KEY='srv_career';
/* side: the unit you play in games (o = offense snaps only, d = defense snaps only); k = your slot in that unit (OKEYS / DKEYS order) */
const CR_POS={QB:{k:0,side:'o',n:'Quarterback',role:'QB',key:['tha','thp','agi','spd']},RB:{k:1,side:'o',n:'Running Back',role:'RB',key:['spd','agi','str','cat']},WR:{k:2,side:'o',n:'Wide Receiver',role:'X',key:['spd','cat','agi','str']},
 TE:{k:5,side:'o',n:'Tight End',role:'TE',key:['cat','blk','str','spd']},OL:{k:6,side:'o',n:'Offensive Line',role:'LT',key:['blk','str','agi','spd']},
 DL:{k:0,side:'d',n:'Edge Rusher',role:'DEL',key:['str','tak','spd','agi']},LB:{k:5,side:'d',n:'Linebacker',role:'LBM',key:['tak','cov','spd','str']},CB:{k:7,side:'d',n:'Cornerback',role:'CBL',key:['cov','spd','agi','cat']},S:{k:9,side:'d',n:'Safety',role:'FS',key:['cov','tak','spd','agi']}};
const crSide=c=>(CR_POS[c.pos]||CR_POS.QB).side;
const CR_AN={spd:'Speed',str:'Strength',agi:'Agility',cat:'Hands',thp:'Arm power',tha:'Accuracy',tak:'Tackling',blk:'Blocking',cov:'Coverage',kpw:'Kick power',dur:'Toughness'};
/* original high school programs (only used inside this mode) */
const CR_HS=[
 {id:'gfg',c:'Granite Falls',n:'Grizzlies',a:'GFG',p:'#2f4f7f',s:'#f2b134',h:'#2f4f7f',lg:['shield','GF'],r:[74,73,73]},
 {id:'crc',c:'Cedar Ridge',n:'Comets',a:'CRC',p:'#0f6b4f',s:'#f4f1e8',h:'#0f6b4f',lg:['star','CR'],r:[70,72,71]},
 {id:'ivm',c:'Iron Valley',n:'Miners',a:'IVM',p:'#3d3d3d',s:'#e3a21a',h:'#3d3d3d',lg:['block','IV'],r:[73,71,74]},
 {id:'lvl',c:'Lakeview',n:'Lynx',a:'LVL',p:'#1b6fb5',s:'#ffffff',h:'#1b6fb5',lg:['circle','LV'],r:[71,74,70]},
 {id:'php',c:'Pine Hollow',n:'Pioneers',a:'PHP',p:'#6b3e1f',s:'#e8d3a2',h:'#6b3e1f',lg:['oval','PH'],r:[68,69,70]},
 {id:'rmr',c:'Red Mesa',n:'Roadrunners',a:'RMR',p:'#b33a1f',s:'#f6c445',h:'#b33a1f',lg:['wing','RM'],r:[75,76,72]},
 {id:'hpm',c:'Harbor Point',n:'Mariners',a:'HPM',p:'#123a5e',s:'#7fd3e8',h:'#123a5e',lg:['round','HP'],r:[72,70,73]},
 {id:'scs',c:'Silver Creek',n:'Stallions',a:'SCS',p:'#5b5f66',s:'#c0392b',h:'#5b5f66',lg:['diamond','SC'],r:[76,74,75]},
 {id:'nff',c:'North Fork',n:'Foxes',a:'NFF',p:'#d2601a',s:'#1c1c1c',h:'#d2601a',lg:['check','NF'],r:[69,71,69]}];

// Keep the original ids available for saved careers.
const prepClass=window.cfbRecruits||[];
const prepNext=window.cfbRecruits2028||[];
const dyClass=d=>d.yr===1?prepClass:d.yr===2?prepNext:[];
const prepSchools=[
 ['md26','Mater Dei','Monarchs','MD','CA','#ac162e','#bfc4ca'],
 ['img26','IMG Academy','Ascenders','IMG','FL','#15437b','#e8edff'],
 ['sfa26','St. Frances Academy','Panthers','SFA','MD','#171719','#e6b641'],
 ['jax26','Jackson','Aggies','JAX','AL','#581c86','#efc453'],
 ['sc26','Sierra Canyon','Trailblazers','SC','CA','#162947','#90cfff'],
 ['tfa26','The First Academy','Royals','TFA','FL','#153375','#f7c44a'],
 ['mn26','Miami Northwestern','Bulls','MNW','FL','#143fa0','#ffc928'],
 ['dc26','Douglas County','Tigers','DC','GA','#172459','#d7d9df'],
 ['gr26','Grimsley','Whirlies','GRI','NC','#164b91','#91c5f8']
].map(([id,c,n,a,prep,p,s])=>({id,c,n,a,prep,p,s,h:p,lg:['shield',a.slice(0,2)],r:[72,72,72]}));
CR_HS.push(...prepSchools);
function prepRoster(T,ro){
 const slots={QB:[0],RB:[1],WR:[2,3,4],TE:[5],OT:[6,10],IOL:[7,9,8],Edge:[11,14],DL:[12,13],LB:[16,15,17],CB:[18,19],S:[20,21]};
 const line=ro.o.concat(ro.d);
 for(const [rank,name,pos,school,state] of prepClass){
  if(school!==T.c||state!==T.prep)continue;
  const player=line[slots[pos]?.shift()];if(!player)continue;
  player.nm=name;player.ovr=Math.round(96-12*(rank||prepClass.length)/prepClass.length);
  const bonus=player.ovr-72;
  for(const key of RK){
   if(key==='spd'||key==='acc')player.r[key]*=1+bonus/320;
   else player.r[key]=clamp(Math.round(player.r[key]+bonus*.6),5,99)
  }
 }
 return ro
}
const CR_PRO=['Harbor City Krakens','Copper Canyon Coyotes','Northgate Huskies','Prairie Storm','Coastline Riptide','Iron Bay Anchors','Summit Peaks','Capital Sentinels','Delta Thunder','Redwood Rangers','Gulf Shore Pelicans','Ironwood Bison'];
const CR_PH=[{k:'hs',y:1,n:'High School Junior'},{k:'hs',y:2,n:'High School Senior'},{k:'col',y:1,n:'College Freshman'},{k:'col',y:2,n:'College Sophomore'}];
const CR_WEEKS=4;
/* v10 careers used the 16 old teams: map them onto the 64 programs (tv 2) */
/* team data v2: a v1 career keeps its school / offers / interest, mapped to the program in the same town */
function crMigFT(c){if(c.ftv===FT_TV)return;if(c.tv===2||c.tv===3){const f=i=>typeof i==='number'?ftMigIdx(i):i;if(c.ints){const n={};for(const k in c.ints){const j=f(+k);n[j]=Math.max(n[j]||0,c.ints[k])}c.ints=n}if(c.commit>=0)c.commit=f(c.commit);['visits','offers','vsel'].forEach(k=>{if(Array.isArray(c[k]))c[k]=[...new Set(c[k].map(f))]})}c.ftv=FT_TV}
function crMig(c){crMigFT(c);if(c.tv===3||c.tv===2){/* v15: classic programs joined the league, give them recruiting interest */const R=mkRng((c.seed||7)+99);c.ints=c.ints||{};for(let i=0;i<FT_BASE;i++)if(c.ints[i]==null)c.ints[i]=Math.round(4+R()*10+(crTier(i)<=c.st?8:0));c.tv=3;return c}const m=i=>i>=0&&i<16?teamV1(i):i;const ni={};const R=mkRng(c.seed||7);for(let i=0;i<FT_BASE;i++)ni[i]=Math.round(4+R()*10+(crTier(i)<=c.st?8:0));
 for(const k in (c.ints||{}))if(+k<16)ni[m(+k)]=c.ints[k];c.ints=ni;if(c.commit>=0)c.commit=m(c.commit);['visits','offers'].forEach(k=>{if(Array.isArray(c[k]))c[k]=c[k].map(x=>typeof x==='number'?m(x):x)});c.tv=3;return c}
const crLoad=()=>{try{const c=JSON.parse(localStorage.getItem(CR_KEY)||'null');return c&&c.v===1&&CR_POS[c.pos]?crMig(c):null}catch(e){return null}};
const crSave=c=>{try{localStorage.setItem(CR_KEY,JSON.stringify(c))}catch(e){}};
function crHsIdx(id){/* register the high school programs as hidden teams (TEAMS[i].hs) when needed */let i=TEAMS.findIndex(T=>T.hs&&T.id===id);if(i>=0)return i;const d=CR_HS.find(h=>h.id===id);if(!d)return 0;TEAMS.push(Object.assign({hs:1},JSON.parse(JSON.stringify(d))));return TEAMS.length-1}
function crTier(ti){/* 3 = elite, 2 = power, 1 = rising: by program prestige (1-6) */const T=TEAMS[ti];const p=T&&T.ftT?T.ftT.prestige:3;return p>=5?3:p>=3?2:1}
const CR_TN=['','Rising','Power','Elite'];const CR_NEED=[0,1,3,4];/* stars a school wants before it will offer */
function crOvr(c){return drOvr(c.pos,c.a)}
function crStarTxt(st){const f=Math.floor(st+1e-6);let s='';for(let i=0;i<5;i++)s+=i<f?'\u2605':'\u2606';return s}
function crStage(c){if(c.done)return 'Career complete';if(c.ph>=CR_PH.length)return 'Draft day';const P=CR_PH[c.ph];return P.n+', week '+Math.min(c.wk+1,CR_WEEKS)}
function crNew(o){const P=CR_POS[o.pos];const rng=mkRng(o.sd||((Math.random()*1e9)|0)+1);const a={};const pr=DR_PROF[o.pos];
 DR_AK.forEach((k,i)=>{a[k]=clamp(Math.round(36+o.st*6*pr[i]+pr[i]*10+rng()*6),30,80)});if(o.a)DR_AK.forEach(k=>{if(o.a[k]!=null)a[k]=clamp(Math.round(o.a[k]*0.82),30,82)});
 const hs=o.hs||'gfg';const ints={};for(let i=0;i<FT_BASE;i++)ints[i]=Math.round(4+rng()*10+(crTier(i)<=o.st?8:0));
 return{v:1,tv:3,ftv:FT_TV,nm:o.nm,pos:o.pos,num:o.num|0,st:o.st,st0:o.st,a,xp:0,lvl:1,sp:0,ph:0,wk:0,hs,diff:o.diff!=null?o.diff:1,ints,visits:[],offers:[],commit:-1,depth:2,job:0,
  sea:{g:0,w:0,m:0},tot:{g:0,w:0,m:0,py:0,ptd:0,ry:0,rtd:0,rec:0,recy:0,rectd:0},log:[],awards:[],step:'',seed:(rng()*1e9)|0,done:0}}
/* ---------- missions ---------- */
function crMis(c){const lv=c.ph;const sc=1+lv*0.18;const R=mkRng(c.seed+c.ph*97+c.wk*13);const pick=L=>{const out=[];const pool=L.slice();while(out.length<3&&pool.length){out.push(pool.splice(Math.floor(R()*pool.length),1)[0])}return out};
 const r5=v=>Math.max(5,Math.round(v/5)*5);
 const L={QB:[{k:'py',t:r5(110*sc),n:'Throw for {t} yards'},{k:'ptd',t:lv>=2?2:1,n:'Throw {t} touchdown pass{s}'},{k:'noint',t:1,n:'No interceptions'},{k:'cmp',t:60,n:'Complete 60% of your passes (min 6 att.)'},{k:'long',t:20,n:'Complete a 20+ yard pass'},{k:'win',t:1,n:'Win the game'}],
  RB:[{k:'ry',t:r5(60*sc),n:'Run for {t} yards'},{k:'rtd',t:1,n:'Score a rushing touchdown'},{k:'brk',t:12,n:'Break off a 12+ yard run'},{k:'car',t:Math.round(7*sc),n:'Carry it {t} times'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}],
  WR:[{k:'rec',t:Math.round(3*sc),n:'Make {t} catches'},{k:'recy',t:r5(55*sc),n:'Gain {t} receiving yards'},{k:'rectd',t:1,n:'Catch a touchdown'},{k:'long',t:20,n:'Make a 20+ yard catch'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}],
  TE:[{k:'rec',t:Math.round(2*sc),n:'Make {t} catches'},{k:'recy',t:r5(35*sc),n:'Gain {t} receiving yards'},{k:'rectd',t:1,n:'Catch a touchdown'},{k:'try',t:r5(50*sc),n:'Your team runs for {t} yards'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}],
  OL:[{k:'nosk',t:1,n:'Allow no sacks'},{k:'try',t:r5(60*sc),n:'Your team runs for {t} yards'},{k:'pts',t:Math.round(14+lv*3),n:'Your offense scores {t}+ points on your drives'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}],
  DL:[{k:'sk',t:1,n:'Record a sack'},{k:'tk',t:Math.round(3*sc),n:'Make {t} tackles'},{k:'stop',t:Math.max(1,Math.round(sc)),n:'Force {t} stop{s} (punt or turnover)'},{k:'win',t:1,n:'Win the game'}],
  LB:[{k:'tk',t:Math.round(4*sc),n:'Make {t} tackles'},{k:'sk',t:1,n:'Record a sack'},{k:'stop',t:Math.max(1,Math.round(sc)),n:'Force {t} stop{s} (punt or turnover)'},{k:'pbu',t:1,n:'Break up a pass or pick one off'},{k:'win',t:1,n:'Win the game'}],
  CB:[{k:'pbu',t:Math.max(1,Math.round(sc)),n:'Break up {t} pass{s} (INTs count)'},{k:'int',t:1,n:'Intercept a pass'},{k:'tk',t:Math.round(2*sc),n:'Make {t} tackles'},{k:'stop',t:Math.max(1,Math.round(sc)),n:'Force {t} stop{s} (punt or turnover)'},{k:'win',t:1,n:'Win the game'}],
  S:[{k:'tk',t:Math.round(3*sc),n:'Make {t} tackles'},{k:'int',t:1,n:'Intercept a pass'},{k:'pbu',t:1,n:'Break up a pass or pick one off'},{k:'stop',t:Math.max(1,Math.round(sc)),n:'Force {t} stop{s} (punt or turnover)'},{k:'win',t:1,n:'Win the game'}]};
 return pick(L[c.pos]||L.WR).map(m=>({k:m.k,t:m.t,n:m.n.replace('{t}',m.t).replace('{s}',m.t>1?'es':'')}))}
function crMisVal(m,s,won){switch(m.k){case 'win':return won?1:0;case 'noint':return s.int===0&&s.att>0?1:0;case 'noto':return s.to===0?1:0;case 'cmp':return s.att>=6?Math.round(100*s.cmp/s.att):0;case 'long':return s.long;case 'brk':return s.long;case 'nosk':return (s.skA|0)===0&&(s.snaps|0)>0?1:0;case 'pbu':return (s.pbu|0)+(s.int|0);default:return s[m.k]||0}}
const crMisOk=(m,s,won)=>crMisVal(m,s,won)>=m.t;
/* per-play stat tracking for your player (cfg.hook.play, called at the start of afterPlay) */
function crTrack(S){const g=S.g,pl=g.play,r=pl&&pl.res;if(!r||!pl.oP||pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg'||g.try)return;if(pl.pen&&!pl.penDone&&r.why!=='td'){}
 const M=S.crM;if(!M)return;const s=S.crS;const i=M.i;
 if(M.side==='d'){if(pl.d!==0)return;s.snaps=(s.snaps|0)+1;if(pl.tkBy===i)s.tk=(s.tk|0)+1;if(pl.sack===i){s.sk=(s.sk|0)+1;s.big=(s.big|0)+1}if(pl.int===i){s.int++;s.big=(s.big|0)+1}if(pl.pbu===i)s.pbu=(s.pbu|0)+1;return}
 if(pl.o!==0)return;s.snaps=(s.snaps|0)+1;if(pl.sack!=null)s.skA=(s.skA|0)+1;if(pl.k==='run'&&pl.int==null){s.try=(s.try|0)+Math.round(ylOf(S,0,r.z)-pl.los)}if(pl.drop===i)s.drop=(s.drop|0)+1;if(pl.cfb&&pl.cfb.i===i){s.cfb=(s.cfb|0)+1;if(pl.caught===i)s.cfbC=(s.cfbC|0)+1;else if(pl.cfbW)say(S,'QB saw your call, but '+pl.cfbW+'.')}const gain=Math.round(ylOf(S,0,r.z)-pl.los);const td=r.why==='td'&&r.ct===0;
 if(pl.int!=null)s.to++;else if(r.ct>=0&&r.ct!==0)s.to++;
 if(M.pos==='QB'){if(pl.thrown&&pl.k==='pass'){s.att++;if(pl.caught!=null&&r.ct===0){s.cmp++;s.py+=gain;if(td)s.ptd++;s.long=Math.max(s.long,gain)}if(pl.int!=null)s.int++}
  if(r.c===i&&pl.caught==null&&pl.int==null){s.ry+=gain;if(td)s.rtd++}}
 else if(M.pos==='RB'){if(pl.k==='run'&&r.c===i&&pl.int==null){s.car++;s.ry+=gain;if(td)s.rtd++;s.long=Math.max(s.long,gain)}if(pl.caught===i&&r.ct===0){s.rec++;s.recy+=gain;if(td)s.rectd++}}
 else{if(pl.caught===i&&r.ct===0){s.rec++;s.recy+=gain;if(td)s.rectd++;s.long=Math.max(s.long,gain)}}}
/* ---------- in-game roster: you in your team's lineup ---------- */
function crRoster(c,ti,seed){const ro=mkRoster(ti,seed);const P=CR_POS[c.pos];const U=P.side==='d'?ro.d:ro.o;const e=U[P.k];const num=c.num||e.num;
 [...ro.o,...ro.d,ro.k,ro.p].forEach(x=>{if(x!==e&&x.num===num){let n=num;const used={};[...ro.o,...ro.d,ro.k,ro.p].forEach(y=>used[y.num]=1);for(n=2;used[n];n++);x.num=n}});
 U[P.k]=Object.assign({},e,{num,r:drSimR({a:c.a,st:Math.round(c.st),id:7}),nm:c.nm,sr:Math.round(c.st),pos:c.pos,ovr:crOvr(c),dr:1,cu:1,plk:crLook(c)});return ro}
/* your look: a seeded prospect look plus everything you changed in the Appearance editor */
function crLook(c){const L=gearProspectLook('cr'+(c.seed|0))||{};return Object.assign(L,c.lk||{})}
function crLookEdit(panel,api,c,tab){const ti=crTeam(c);api.panelKey='menu';gearLookEditor(panel,{ti,look:crLook(c),num:c.num|0,nm:c.nm,sub:c.pos+' \u00b7 '+(TEAMS[ti]?TEAMS[ti].c:''),title:'Appearance',
 onSave:(L,n)=>{const k=crLoad()||c;k.lk=L;if(n>=0&&n<=99)k.num=n;crSave(k)},back:()=>crHub(panel,api,tab||'pl')})}
function crTeam(c){return c.ph<2?crHsIdx(c.hs):c.commit}
function crOpp(c){const R=mkRng(c.seed+c.ph*31+c.wk*7+3);if(c.ph<2){const L=CR_HS.filter(h=>h.id!==c.hs&&!!h.prep===!!TEAMS[crTeam(c)].prep);return crHsIdx(L[(c.wk*2+c.ph*3+Math.floor(R()*2))%L.length].id)}
 const me=TEAMS[c.commit];const cf=me&&me.ftT?me.ftT.conf:'';const L=[];for(let i=0;i<FT_BASE;i++)if(i!==c.commit&&(!cf||cf==="ind"||TEAMS[i].ftT.conf===cf))L.push(i);return L[(c.wk*3+c.ph*5+Math.floor(R()*L.length))%L.length]}
/* ---------- progression ---------- */
const crLvlXp=l=>200+l*60;
function crAward(c,res){/* res: {done:[bools], won, stats}; applies XP, stars, interest, depth chart. Returns a summary for the results screen */const rk0=crRankSnap(c);
 const n=res.done.filter(Boolean).length;const col=c.ph>=2;const starter=col&&c.depth===1;let xp=n*(col?130:100)+(res.won?60:0)+20;if(starter)xp=Math.round(xp*1.5);
 /* highlight plays: a big game moves the needle (XP, stars, interest, the depth chart) */const s0=res.stats||{};const bigB=(s0.big|0)+((s0.long|0)>=40?1:0)+((s0.ry|0)>=150?1:0)+((s0.py|0)>=300?1:0)+((s0.recy|0)>=120?1:0)+((s0.tk|0)>=8?1:0);xp+=bigB*75+(bigB>=2?50:0);if(bigB>=2)c.bo=(c.bo|0)+1;
 const out={xp,n,won:res.won,lv0:c.lvl,st0:c.st,ints:[],promo:0,big:bigB,rk0};c.xp+=xp;while(c.xp>=crLvlXp(c.lvl)){c.xp-=crLvlXp(c.lvl);c.lvl++;c.sp+=3}
 if(!col){c.st=clamp(c.st+n*0.17+(res.won?0.05:0)+bigB*0.08,1,5);const R=mkRng(c.seed+c.ph*11+c.wk*5);
  for(let i=0;i<FT_BASE;i++){const tier=crTier(i);const fit=Math.floor(c.st+1e-6)>=CR_NEED[tier]?1:0.45;const v=Math.round((n*5+(res.won?3:0)+R()*3+bigB*3)*fit*(c.ints[i]>60?0.8:1));const b=c.ints[i];c.ints[i]=clamp(b+v,0,100);if(crHeat(b)!==crHeat(c.ints[i]))out.ints.push([i,crHeat(c.ints[i])])}}
 else{c.job+=n+(bigB?1:0);if(c.depth===2&&c.job>=3){c.depth=1;out.promo=1}}
 c.sea.g++;c.sea.m+=n;if(res.won)c.sea.w++;c.tot.g++;c.tot.m+=n;if(res.won)c.tot.w++;const s=res.stats;['py','ptd','ry','rtd','rec','recy','rectd','tk','sk','pbu','dint'].forEach(k=>c.tot[k]=(c.tot[k]||0)+((k==='dint'?(crSide(c)==='d'?s.int:0):s[k])||0));
 c.log.push({ph:c.ph,wk:c.wk,o:res.opp,sc:res.sc,n});if(c.log.length>40)c.log.shift();
 out.lv=c.lvl;out.st=c.st;c.wk++;out.rk1=crRanks(c);if(c.wk>=CR_WEEKS)crEndYear(c,out);return out}
const crHeat=v=>v>=70?'Hot':v>=35?'Warm':'Cold';
/* ---------- rankings: state / national / position, weekly arrows; college: position + award watch + draft round ---------- */
const CR_STATE={gfg:['Montana',14],crc:['Ohio',120],ivm:['Pennsylvania',95],lvl:['Michigan',75],php:['Georgia',170],rmr:['Texas',260],hpm:['Florida',240],scs:['California',230],nff:['Alabama',85]};
for(const h of prepSchools)CR_STATE[h.id]=({CA:['California',230],FL:['Florida',240],AL:['Alabama',85],MD:['Maryland',55],GA:['Georgia',170],NC:['North Carolina',95]})[h.prep];
const CR_PSH={QB:.07,RB:.08,WR:.14,TE:.05,OL:.2,DL:.12,LB:.1,CB:.1,S:.08};
const CR_CLASS=2400;
function crComp(c){const ovr=crOvr(c);const g=c.tot.g||0;const rate=g?c.tot.m/(g*3):0.4;return clamp(0.78+(c.st-1)/4*0.2+0.0009*(ovr-60)+(rate-0.4)*0.012,0.75,0.9999)}
function crNatOf(v){const P=[[1,1],[0.9834,32],[0.95,140],[0.89,350],[0.85,800],[0.8,1800],[0.75,2400]];for(let i=1;i<P.length;i++)if(v>=P[i][0]){const a=P[i-1],b=P[i];return Math.max(1,Math.round(a[1]+(b[1]-a[1])*(a[0]-v)/(a[0]-b[0])))}return CR_CLASS}
function crRanks(c){const R=mkRng(c.seed+c.ph*131+c.wk*17+3);const comp=crComp(c);const drift=1+(R()-0.5)*0.06;const nat=clamp(Math.round(crNatOf(comp)*drift),1,CR_CLASS);
 const st=CR_STATE[c.hs]||['Texas',260];const sh=CR_PSH[c.pos]||0.1;const pos=Math.max(1,Math.round(nat*sh*(1+(R()-0.5)*0.15)));const state=Math.max(1,Math.round(nat*st[1]/CR_CLASS*(1+(R()-0.5)*0.2)));
 const o={comp:+comp.toFixed(4),nat,pos,state,stN:st[0],stars:comp>=0.9834?5:comp>=0.89?4:comp>=0.8?3:2};
 if(c.ph>=2){const g=c.sea.g||0;const rate=g?c.sea.m/(g*3):0;const ovr=crOvr(c);const sc=ovr*0.6+rate*30+(c.depth===1?8:0)+(c.sea.w||0)*1.2;o.cpos=clamp(Math.round(140-(sc-55)*3.2+(R()-0.5)*6),1,140);
  o.watch=c.depth===1&&g>=1&&sc>78?clamp(Math.round(60-(sc-78)*3.5),1,50):0;const dsc=ovr*0.55+rate*22+(c.depth===1?6:0)+(c.awards.length*3)+(c.ph-2)*2;o.round=dsc>=86?1:dsc>=82?2:dsc>=78?3:dsc>=74?4:dsc>=71?5:dsc>=68?6:dsc>=65?7:0}
 return o}
function crRankSnap(c){const r=crRanks(c);c.rk=c.rk||[];c.rk.push({ph:c.ph,wk:c.wk,nat:r.nat,pos:r.pos,state:r.state,cpos:r.cpos||0,watch:r.watch||0,round:r.round||0});if(c.rk.length>30)c.rk.shift();return r}
function crArrow(now,prev){if(prev==null||!now||!prev||now===prev)return '<small style="color:#8a93a6">&ndash;</small>';const up=now<prev;return `<small style="color:${up?'#2e7d32':'#c62828'};font-weight:900">${up?'&#9650;':'&#9660;'}${Math.abs(prev-now)}</small>`}
function crRankStrip(c){const r=crRanks(c);const pv=(c.rk||[]).slice(-1)[0]||null;const col=c.ph>=2;
 const cell=(lab,v,p)=>`<div class="crRk"><small>${lab}</small><b>#${v}</b>${crArrow(v,p)}</div>`;
 return `<div class="crSec"><h3>${col?'Where you rank':'Your simulated ranking'}</h3><div class="crRkG">${col?cell(c.pos+' (college)',r.cpos,pv&&pv.cpos)+`<div class="crRk"><small>GOLDEN HELMET WATCH</small><b>${r.watch?'#'+r.watch:'&mdash;'}</b>${r.watch?crArrow(r.watch,pv&&pv.watch):''}</div><div class="crRk"><small>DRAFT PROJECTION</small><b>${r.round?'Round '+r.round:'UDFA'}</b></div>`
  :cell('NATIONAL',r.nat,pv&&pv.nat)+cell(c.pos+' NATIONALLY',r.pos,pv&&pv.pos)+cell('IN '+r.stN.toUpperCase(),r.state,pv&&pv.state)+`<div class="crRk"><small>COMPOSITE</small><b>${r.comp.toFixed(4)}</b><small>${'\u2605'.repeat(r.stars)}</small></div>`}</div></div>`}
function crRankPage(c){const r=crRanks(c);const col=c.ph>=2;const my=col?r.cpos:r.pos;const R=mkRng(c.seed*7+c.ph*13+c.wk);

 if(!col&&prepClass.length){
  const list=rs=>rs.map(([nat,n,pos,school,state,pr,score,sr])=>`<tr><td>${nat?'#'+nat:'—'}</td><td>${esc(n)}<br><small>${esc(school)} · ${esc(state)}${sr?' #'+sr:''}</small></td><td>${esc(pos)} #${pr}</td><td>${esc(score)}</td></tr>`).join('');
  const table=rs=>`<div style="overflow:auto"><table class="seaTbl crRkT"><tr><th>Nat.</th><th>Prospect</th><th>Pos.</th><th>Score</th></tr>${list(rs)}</table></div>`;
  const group=prepClass.filter(a=>a[2]===c.pos||(c.pos==='OL'&&['OT','IOL'].includes(a[2]))||(c.pos==='DL'&&a[2]==='Edge'));
  return `${crRankStrip(c)}<div class="crSec"><h3>2027 · 247Sports Composite</h3>
  <p>Published national and position ranks · ${prepClass.length}-player snapshot with tied ranks. Your career results do not change this list.</p>
  <details open><summary style="cursor:pointer">${c.pos} prospects</summary>${table(group)}</details>
  <details><summary style="cursor:pointer;padding:12px 0">All ${prepClass.length} recruits</summary>${table(prepClass)}</details>
  <details><summary style="cursor:pointer;padding:12px 0">Class of 2028 · ${prepNext.length} recruits</summary>${table(prepNext)}</details></div>`
 }
 const FN=DR_FN,LN=DR_LN;const rows=[];const base=Math.max(1,Math.min(my-12,my<=25?1:my-12));const top=my<=25?1:base;
 for(let i=top;i<top+25;i++){if(i===my){rows.push(`<tr class="me"><td>${i}</td><td>${esc(c.nm)} (you)</td><td>${col?esc(TEAMS[c.commit]?TEAMS[c.commit].a:''):esc((CR_STATE[c.hs]||['TX'])[0])}</td><td>${col?crOvr(c):r.comp.toFixed(4)}</td></tr>`);continue}
  const nm=FN[Math.floor(R()*FN.length)]+' '+LN[Math.floor(R()*LN.length)];const st=Object.values(CR_STATE)[Math.floor(R()*9)][0];const cv=col?clamp(Math.round(crOvr(c)+(my-i)*0.45+(R()-0.5)*2),55,99):clamp(r.comp+(my-i)*0.0009+(R()-0.5)*0.0003,0.75,0.9999);
  rows.push(`<tr><td>${i}</td><td>${esc(nm)}</td><td>${col?esc(TEAMS[Math.floor(R()*FT_BASE)].a):esc(st)}</td><td>${col?cv:cv.toFixed(4)}</td></tr>`)}
 const hist=(c.rk||[]).slice(-8).map(h=>col?h.cpos:h.pos).filter(Boolean);
 return `${crRankStrip(c)}<div class="crSec"><h3>${col?'Top '+c.pos+'s in college football':'Top '+c.pos+' prospects, national'}</h3><table class="seaTbl crRkT"><tr><th>#</th><th>PLAYER</th><th>${col?'TEAM':'STATE'}</th><th>${col?'OVR':'RATING'}</th></tr>${rows.join('')}</table>
  <div class="seaNote">${col?'College position rank moves with your OVR, weekly missions, the starting job and wins. Golden Helmet watch needs the starting job and a big season. Draft projection: OVR, production, awards.':'Rankings move every week: missions and wins raise your stars and composite, and the other prospects move too. A better ranking means more interest and bigger offers.'}${hist.length>1?' Last weeks at your position: '+hist.map(v=>'#'+v).join(' &rarr; ')+'.':''}</div></div>`}
function crEndYear(c,out){const col=c.ph>=2;
 if(col&&c.depth===1){const m=c.sea.m;if(m>=11){c.awards.push('Golden Helmet Trophy (player of the year), year '+(c.ph-1));out.award='Golden Helmet Trophy'}else if(m>=8){c.awards.push('All-Conference, year '+(c.ph-1));out.award='All-Conference'}}
 c.step=c.ph===0?'visits':c.ph===1?'signing':c.ph===2?'next':'draft';c.sea={g:0,w:0,m:0}}
function crOffers(c){const L=[];const stars=Math.floor(c.st+1e-6);for(let i=0;i<FT_BASE;i++){const t=crTier(i);const need=[0,20,45,60][t];if(stars>=CR_NEED[t]&&c.ints[i]>=need)L.push(i)}
 if(L.length<2){const low=[];for(let i=0;i<FT_BASE;i++)if(crTier(i)===1&&!L.includes(i))low.push(i);low.sort((a,b)=>c.ints[b]-c.ints[a]);L.push(...low.slice(0,2-L.length))}
 return L.sort((a,b)=>c.ints[b]-c.ints[a]).slice(0,8).sort((a,b)=>crTier(b)-crTier(a)||c.ints[b]-c.ints[a])}
function crDraft(c){const sc=crOvr(c)+Math.floor(c.st)*3+c.awards.length*5+(c.depth===1?4:0)+Math.min(8,c.tot.m*0.25);
 const rd=sc>=104?1:sc>=98?2:sc>=93?3:sc>=88?4:sc>=84?5:sc>=80?6:sc>=76?7:0;const R=mkRng(c.seed+999);const pick=rd?(rd-1)*32+1+Math.floor(R()*32):0;return{sc:Math.round(sc),rd,pick,team:CR_PRO[Math.floor(R()*CR_PRO.length)]}}
/* ---------- UI ---------- */
const CR_CSS=`.crRkG{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.crRk{background:#f3f5f9;border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:1px;min-width:0}.crRk small{font:800 9.5px Nunito;letter-spacing:.4px;color:#5a6274;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crRk b{font:900 18px 'Baloo 2',Nunito;color:#1d2433;line-height:1.1}
.crRkT tr.me td{background:#fff3c4;font-weight:900}.crRkT td{padding:4px 6px}
@media (max-width:620px){.crRkG{grid-template-columns:repeat(2,1fr)}}
.crBox{max-width:920px}.crHd{background:linear-gradient(90deg,#2a0f4a,#6a1b9a)}.crHd .sub{font:800 12.5px Nunito;opacity:.9}
.crCard{display:flex;align-items:center;gap:10px}.crJ{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;font:900 22px "Baloo 2",Nunito;color:#fff;flex:none;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}
.crStars{color:#ffcb05;letter-spacing:1px;font-size:15px;text-shadow:0 1px 0 rgba(0,0,0,.3)}.crG{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:10px}@media (max-width:700px){.crG{grid-template-columns:1fr}}
.crSec{background:#f4f6fa;border-radius:14px;padding:8px 10px}.crSec h3{margin:0 0 6px;font:900 13px Nunito;letter-spacing:.4px;color:#5a2a86;text-transform:uppercase}
.crMis{display:flex;flex-direction:column;gap:5px}.crMis div{display:flex;align-items:center;gap:8px;background:#fff;border-radius:10px;padding:6px 8px;font:800 13px Nunito}.crMis div i{width:22px;height:22px;border-radius:50%;border:2px solid #b8bfcc;flex:none;font-style:normal;display:flex;align-items:center;justify-content:center;font:900 13px Nunito;color:#fff}
.crMis div.ok i{background:#2e9d4f;border-color:#2e9d4f}.crMis div.no i{background:#c62828;border-color:#c62828}.crMis div em{margin-left:auto;font-style:normal;color:#5a6274;font:800 12px Nunito}
.crBar{height:10px;border-radius:6px;background:#e3e7ef;overflow:hidden}.crBar i{display:block;height:100%;background:linear-gradient(90deg,#8e44ad,#c86dd7);transition:width .8s}
.crBd{display:flex;flex-direction:column;gap:4px}.crBd div{display:grid;grid-template-columns:24px minmax(0,1fr) 72px 54px;gap:6px;align-items:center;font:800 12.5px Nunito;background:#fff;border-radius:9px;padding:4px 7px}.crBd div img,.crBd div svg{width:22px;height:22px}
.crBd span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crHeat{font:900 11px Nunito;border-radius:6px;padding:2px 6px;text-align:center;color:#fff}.crHeat.Cold{background:#5b8bd6}.crHeat.Warm{background:#e0a10a}.crHeat.Hot{background:#d84315}
.crTier{font:900 10px Nunito;color:#5a6274;text-align:right}.crAt{display:grid;grid-template-columns:86px minmax(0,1fr) 30px 44px;gap:6px;align-items:center;font:800 12.5px Nunito;margin:3px 0}.crAt s{height:9px;background:#e3e7ef;border-radius:5px;overflow:hidden;display:block}.crAt s i{display:block;height:100%;background:#6a1b9a}
.crAt button{min-height:40px;border:0;border-radius:9px;background:#6a1b9a;color:#fff;font:900 18px Nunito}.crAt button[disabled]{background:#c9ced8}
.crPos{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.crPos button,.crSt button{min-height:52px;border:2px solid #dfe4ee;border-radius:12px;background:#fff;color:#1d2433;font:900 14px Nunito;display:flex;flex-direction:column;align-items:center;justify-content:center}
.crPos button small,.crSt button small{font:700 10.5px Nunito;color:#5a6274}.crPos button.on,.crSt button.on{border-color:#6a1b9a;background:#f3e5f5}.crSt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.crIn{min-height:44px;border:2px solid #dfe4ee;border-radius:10px;padding:0 10px;font:900 15px Nunito;width:100%;box-sizing:border-box;color:#1d2433}.crLbl{font:900 12px Nunito;color:#5a6274;margin:8px 0 4px}
.crPick{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px}.crPick button{min-height:56px;border:2px solid #dfe4ee;border-radius:12px;background:#fff;display:grid;grid-template-columns:34px 1fr;gap:8px;align-items:center;text-align:left;padding:4px 8px;color:#1d2433;font:900 13px Nunito}.crPick button img,.crPick button svg{width:32px;height:32px}
.crPick button small{display:block;font:700 11px Nunito;color:#5a6274}.crPick button.on{border-color:#6a1b9a;background:#f3e5f5}.crPick button[disabled]{opacity:.45}
.crBig{font:900 clamp(22px,4vw,38px) "Baloo 2",Nunito;text-align:center;margin:4px 0}.crCen{text-align:center;font:800 13px Nunito;color:#5a6274}
.crDraft{position:absolute;inset:0;pointer-events:auto;background:radial-gradient(ellipse at 50% 30%,#3a1d6e,#0d0820 75%);display:flex;color:#fff;overflow:auto}
.crDraft .in{text-align:center;padding:56px 14px 14px;max-width:760px;margin:auto}.crDraft h1{margin:0;font:900 clamp(24px,4.6vw,46px) "Baloo 2",Nunito;color:#ffcb05;letter-spacing:1px}.crDraft .pk{font:900 clamp(15px,2.4vw,22px) Nunito;opacity:0;animation:crIn .7s forwards}
.crDraft .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}.crLeg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin-top:10px}.crLeg div{background:rgba(255,255,255,.1);border-radius:10px;padding:6px;font:800 12px Nunito}.crLeg b{display:block;font:900 20px "Baloo 2",Nunito;color:#ffcb05}
@keyframes crIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (max-height:460px){.crSec{padding:6px 8px}.crMis div{padding:4px 8px}.crPos button,.crSt button{min-height:44px}.crDraft .in{padding:8px 120px 8px}.crDraft h1{font-size:26px}.crDraft .pk{font-size:14px!important}.crLeg{grid-template-columns:repeat(6,1fr);margin-top:6px}.crLeg div{padding:4px}.crLeg b{font-size:16px}.crDraft .row{margin-top:6px}.crDraft .srBtn{min-height:44px}.crBd div{padding:3px 7px}}`;
function crCss(){if(document.getElementById('crCss'))return;const st=document.createElement('style');st.id='crCss';st.textContent=CR_CSS+SEA_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
const crJersey=(c,T)=>`<div class="crJ" style="background:${T?T.p:'#6a1b9a'};color:${T&&lum(T.p)>0.6?'#111':'#fff'}">${c.num||'?'}</div>`;
const crBack=api=>{api.panelKey='';api.setupMenu()};
function crOpen(panel,api){crCss();api.panelKey='menu';const c=crLoad();if(c&&!c.done)crHub(panel,api);else crCreate(panel,api,c)}
function crCreate(panel,api,old){crCss();api.panelKey='menu';let pos='QB',st=2,nm='',num=7,diff=SRV_PREF.cd!=null?SRV_PREF.cd:1,hs='md26',imp=null;
 const saved=(typeof CP!=='undefined'?CP:[]).filter(x=>CR_POS[x.pos]);
 const paint=()=>{const ovr=crOvr(crNew({pos,st,nm:'x',a:imp&&imp.a}));
  panel.innerHTML=`<div class="srPan" id="crNewP"><div class="srBox crBox"><div class="srHd crHd"><div style="flex:1;min-width:0"><h2>Prospect Path</h2><div class="sub">Build your high school prospect. Every week brings missions. Every mission moves your stock.</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="crG"><div>
   <div class="crLbl" style="margin-top:0">NAME</div><input class="crIn" id="crNm" maxlength="18" placeholder="Your player's name" value="${esc(nm)}" autocomplete="off" spellcheck="false">
   <div class="crLbl">POSITION</div><div class="crPos">${Object.keys(CR_POS).map(k=>`<button data-pos="${k}" class="${k===pos?'on':''}">${k}<small>${CR_POS[k].n}</small></button>`).join('')}</div>
   <div class="crLbl">STARTING RATING</div><div class="crSt">${[1,2,3].map(v=>`<button data-st="${v}" class="${v===st?'on':''}"><span class="crStars">${crStarTxt(v)}</span><small>${['Unknown walk-on','Under the radar','On the map'][v-1]}</small></button>`).join('')}</div>
   ${saved.length?`<div class="crLbl">OR START FROM A SAVED CREATED PLAYER (ratings scaled down to high school)</div><div class="crPick">${saved.map(x=>`<button data-imp="${esc(x.id)}" class="${imp&&imp.id===x.id?'on':''}"><span class="crJ" style="width:32px;height:32px;font-size:13px;background:#00897b">${x.pos}</span><span>${esc(x.nm)}<small>${x.pos} &middot; ${x.t}\u2605 created</small></span></button>`).join('')}</div>`:''}
  </div><div>
   <div class="crLbl" style="margin-top:0">JERSEY NUMBER</div><input class="crIn" id="crNum" type="number" min="1" max="99" value="${num}">
   <div class="crLbl">HIGH SCHOOL · 2027</div><div class="crPick">${prepSchools.map(h=>`<button data-hs="${h.id}" class="${h.id===hs?'on':''}">${logoSVG(h,32)}<span>${esc(h.c)}<small>${esc(h.n)}</small></span></button>`).join('')}</div>
   <div class="seaNote">Ranked recruits at this school · ${prepClass.filter(a=>a[3]===TEAMS[crHsIdx(hs)].c&&a[4]===TEAMS[crHsIdx(hs)].prep).map(a=>'#'+a[0]+' '+esc(a[1])+' ('+esc(a[2])+')').join(' · ')}. Ratings, numbers and remaining roster spots are simulated. Your player takes the starting spot at their position.</div>
   <div class="crLbl">DIFFICULTY</div>${seaDiffPick(diff,'cd')}
   <div class="crSec" style="margin-top:8px"><div class="crCard">${crJersey({num},TEAMS[crHsIdx(hs)])}<div style="flex:1;font:900 15px Nunito"><span id="crPvN">${esc(nm||'Your player')}</span><div style="font:800 12px Nunito;color:#5a6274">${pos} &middot; <span class="crStars">${crStarTxt(st)}</span> &middot; OVR ${ovr}</div></div></div></div>
   <div class="seaAct"><button class="srBtn" id="crGo" style="background:#2e9d4f">${old&&!old.done?'Start (replaces saved career)':'Start career'}</button></div>
  </div></div></div></div></div>`;
  const $=id=>panel.querySelector('#'+id);$('crBack').onclick=()=>crBack(api);
  $('crNm').oninput=e=>{nm=e.target.value.replace(/[<>&"]/g,'');const pv=panel.querySelector('#crPvN');if(pv)pv.textContent=nm||'Your player'};$('crNum').onchange=e=>{num=clamp(Math.round(+e.target.value)||1,1,99);paint()};
  panel.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{pos=b.dataset.pos;imp=null;num=pos==='QB'?7:pos==='RB'?22:11;paint()});
  panel.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{st=+b.dataset.st;paint()});panel.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>{hs=b.dataset.hs;paint()});
  panel.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{diff=+b.dataset.cd;SRV_PREF.cd=diff;savePref();paint()});
  panel.querySelectorAll('[data-imp]').forEach(b=>b.onclick=()=>{const x=saved.find(y=>y.id===b.dataset.imp);if(!x)return;imp=x;pos=x.pos;nm=x.nm;paint()});
  $('crGo').onclick=()=>{nm=($('crNm').value||'').replace(/[<>&"]/g,'').trim().slice(0,18);if(!nm){$('crNm').focus();$('crNm').style.borderColor='#e53935';return}
   const c=crNew({nm,pos,st,num,diff,hs,a:imp&&imp.a});crSave(c);/* make your look before the first game (Save or Cancel both go on to the hub) */crLookEdit(panel,api,c,'wk')}};
 paint()}
function crHub(panel,api,tab){crCss();api.panelKey='menu';const c=crLoad();if(!c){crCreate(panel,api);return}
 if(c.step==='visits')return crVisits(panel,api,c);if(c.step==='signing')return crSigning(panel,api,c);if(c.step==='draft'||c.done)return crDraftDay(panel,api,c);if(c.step==='next'){c.step='';c.ph++;c.wk=0;crSave(c)}
 tab=tab||'wk';const ti=crTeam(c);const T=TEAMS[ti];const col=c.ph>=2;const ovr=crOvr(c);const P=CR_PH[c.ph];
 if(!(c.mis&&c.mis.ph===c.ph&&c.mis.wk===c.wk)){c.mis={ph:c.ph,wk:c.wk,L:crMis(c)};crSave(c)}const mis=c.mis.L;
 const oi=crOpp(c);const O=TEAMS[oi];let body='';
 if(tab==='wk'){body=`<div class="crG"><div class="crSec"><h3>Week ${c.wk+1} of ${CR_WEEKS} &middot; ${esc(P.n)}</h3><div class="seaMu"><div class="tm">${logoSVG(T,50)}${esc(T.c)}<small>${esc(T.n)}</small></div><div class="vs">VS</div><div class="tm">${logoSVG(O,50)}${esc(O.c)}<small>${esc(O.n)}</small></div></div>
   <div class="seaAct"><button class="srBtn" id="crPlay" style="background:#2e9d4f">Play the game</button><button class="srBtn" id="crSim" style="background:#6b7280;flex:.6">Sim</button></div>
   <div class="seaNote">${col?(c.depth===1?'You are the <b>starter</b>. XP is worth 1.5x.':'Depth chart: <b>#2</b>. Complete '+Math.max(0,3-c.job)+' more mission'+(3-c.job===1?'':'s')+' to win the starting job.'):'Scouts are watching. Missions raise your stars and recruiting interest.'}</div></div>
  <div class="crSec"><h3>This week's missions</h3><div class="crMis">${mis.map(m=>`<div><i></i>${esc(m.n)}</div>`).join('')}</div><div class="seaNote">You wear #${c.num} for ${esc(T.a)} and play <b>only your position</b>: ${crSide(c)==='d'?'defensive snaps only, your offense is simulated':'offensive snaps only, your defense is simulated'}. ${rtgDrives(c,crBig(c))} drives this game${c.pos!=='QB'&&crSide(c)==='o'?' &middot; <b>CALL FOR BALL</b> when you are open':''}.</div></div>${crRankStrip(c)}</div>`}
 else if(tab==='rk'){body=crRankPage(c)}
 else if(tab==='rc'){const L=[];for(let i=0;i<FT_BASE;i++)L.push(i);L.sort((a,b)=>c.ints[b]-c.ints[a]);
  body=col?`<div class="crSec"><h3>Depth chart &middot; ${esc(tName(T))} ${c.pos}</h3><div class="crBd"><div style="grid-template-columns:30px 1fr 80px"><b>#1</b><span>${c.depth===1?esc(c.nm)+' (you)':'Senior starter'}</span><span class="crHeat ${c.depth===1?'Hot':'Warm'}">${c.depth===1?'STARTER':'VETERAN'}</span></div><div style="grid-template-columns:30px 1fr 80px"><b>#2</b><span>${c.depth===1?'Senior backup':esc(c.nm)+' (you)'}</span><span class="crHeat Cold">${c.depth===1?'BACKUP':'BACKUP'}</span></div></div><div class="seaNote">Job points: ${Math.min(c.job,3)} / 3 ${c.depth===1?'(job won)':''}</div></div>`
  :`<div class="crSec"><h3>Recruiting board</h3><div class="crBd">${L.slice(0,10).map(i=>`<div>${logoSVG(TEAMS[i],22)}<span>${esc(tName(TEAMS[i]))}</span><span class="crTier">${CR_TN[crTier(i)]} &middot; ${CR_NEED[crTier(i)]}\u2605+</span><span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></div>`).join('')}</div><div class="seaNote">Elite programs only offer 4-star prospects and up. Visits after your junior year, signing day after your senior year.</div></div>`}
 else if(tab==='pl'){const key=CR_POS[c.pos].key;body=`<div class="crG"><div class="crSec"><h3>Ratings &middot; OVR ${ovr}</h3>${DR_AK.filter(k=>key.includes(k)||['dur','str','spd','agi'].includes(k)).map(k=>`<div class="crAt"><span>${CR_AN[k]}</span><s><i style="width:${c.a[k]}%"></i></s><b>${c.a[k]}</b><button data-up="${k}" ${c.sp>0&&c.a[k]<99?'':'disabled'}>+</button></div>`).join('')}<div class="seaNote">Skill points: <b>${c.sp}</b>. You earn 3 every level. Key ratings for a ${c.pos}: ${key.map(k=>CR_AN[k]).join(', ')}.</div></div>
  <div class="crSec"><h3>Level ${c.lvl}</h3><div class="crBar"><i style="width:${Math.round(100*c.xp/crLvlXp(c.lvl))}%"></i></div><div class="seaNote">${c.xp} / ${crLvlXp(c.lvl)} XP</div><h3 style="margin-top:10px">Career</h3><div style="font:800 13px/1.6 Nunito">Games ${c.tot.g} &middot; Wins ${c.tot.w} &middot; Missions ${c.tot.m}<br>${c.pos==='QB'?'Pass yds '+c.tot.py+' &middot; Pass TD '+c.tot.ptd+' &middot; Rush yds '+c.tot.ry:c.pos==='RB'?'Rush yds '+c.tot.ry+' &middot; Rush TD '+c.tot.rtd+' &middot; Rec '+c.tot.rec:'Rec '+c.tot.rec+' &middot; Rec yds '+c.tot.recy+' &middot; Rec TD '+c.tot.rectd}${c.awards.length?'<br>Awards: '+c.awards.map(esc).join(', '):''}${c.commit>=0?'<br>Signed with '+esc(tName(TEAMS[c.commit])):''}</div>
  <div class="seaAct"><button class="srBtn" id="crQuit" style="background:#c62828;flex:none;min-width:0">${c.qq?'Tap again to delete this career':'Retire (delete career)'}</button></div></div></div>`}
 panel.innerHTML=`<div class="srPan" id="crHubP" style="--bp:${T?T.p:"#1b2c5e"};--bs:${T?T.s:"#c9a227"}"><div class="srBox crBox"><div class="srHd crHd">${crJersey(c,T)}<div style="flex:1;min-width:0"><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.nm)} <span class="crStars">${crStarTxt(c.st)}</span></h2><div class="sub">${c.pos} &middot; OVR ${ovr} &middot; Lv ${c.lvl} &middot; ${esc(crStage(c))}</div></div><button class="srBtn" id="crLook" style="background:rgba(255,255,255,.18);min-height:44px">Appearance</button><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="seaTabs">${[['wk','This week'],['rk','Rankings'],['rc',col?'Depth chart':'Recruiting'],['pl','Player'+(c.sp?' ('+c.sp+')':'')]].map(x=>`<button data-ct="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div><div class="srScroll">${body}</div></div></div>`;
 bindDifficulty(panel,c,crSave,crLoad);
 const $=id=>panel.querySelector('#'+id);$('crBack').onclick=()=>crBack(api);if($('crLook'))$('crLook').onclick=()=>crLookEdit(panel,api,c,tab);panel.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>crHub(panel,api,b.dataset.ct));
 panel.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up;if(c.sp>0&&c.a[k]<99){c.a[k]++;c.sp--;crSave(c)}crHub(panel,api,'pl')});
 if($('crQuit'))$('crQuit').onclick=()=>{if(!c.qq){c.qq=1;crSave(c);crHub(panel,api,'pl');return}try{localStorage.removeItem(CR_KEY)}catch(e){}crCreate(panel,api)};
 if($('crPlay'))$('crPlay').onclick=()=>crGo(api,c,ti,oi);
 if($('crSim'))$('crSim').onclick=()=>{/* simulated week: your rating decides how many missions you hit */const R=mkRng(c.seed+c.ph*71+c.wk*19+5);const ovr=crOvr(c);const p=clamp(0.25+(ovr-60)*0.012,0.15,0.8);
  const done=mis.map(()=>R()<p);const sst={};mis.forEach((m,i)=>{if(m.k!=='win'&&m.k!=='noint'&&m.k!=='noto'&&m.k!=='cmp'&&m.k!=='long'&&m.k!=='brk')sst[m.k]=done[i]?m.t+Math.floor(R()*m.t*0.3):Math.floor(m.t*(0.3+R()*0.6))});if(c.pos==='QB'){sst.py=sst.py||Math.round(60+R()*120);sst.ptd=sst.ptd!=null?sst.ptd:Math.floor(R()*2)}else if(c.pos==='RB'){sst.ry=sst.ry||Math.round(25+R()*60);sst.rtd=sst.rtd!=null?sst.rtd:(R()<0.3?1:0)}else if(crSide(c)==='d'){sst.tk=sst.tk||2+Math.floor(R()*5);sst.sk=sst.sk!=null?sst.sk:(R()<(c.pos==='DL'?0.45:0.15)?1:0);sst.int=sst.int!=null?sst.int:(R()<(c.pos==='CB'||c.pos==='S'?0.2:0.06)?1:0);sst.pbu=sst.pbu||(R()<0.4?1:0)}else if(c.pos==='OL'){sst.snaps=20;sst.skA=sst.nosk!=null?0:(R()<0.5?0:1);sst.try=sst.try||Math.round(50+R()*80)}else{sst.recy=sst.recy||Math.round(20+R()*50);sst.rec=sst.rec||2+Math.floor(R()*3);sst.rectd=sst.rectd!=null?sst.rectd:(R()<0.3?1:0)}const sc=seaSimScore(ti,oi,R);const won=sc[0]>sc[1];const out=crAward(c,{done,won,stats:sst,opp:oi,sc});c.qq=0;crSave(c);crResult(panel,api,c,{mis,done,won,sc,ti,oi,out,stats:null,sim:1})}}
function crGo(api,c,ti,oi){const seed=((Math.random()*1e9)|0)+1;const ro=[crRoster(c,ti,seed),mkRoster(oi,seed+1)];const ph=c.ph,wk=c.wk;
 const P=CR_POS[c.pos];const nD=rtgDrives(c,crBig(c));api.panelKey='';api.newGame({rehab:rehabList(c).filter(i=>i.until>injuryWeek(c)),t:[ti,oi],qlen:120,diff:c.diff,seed,ro,lock:{side:P.side,k:P.k},rtg:{tm:0,side:P.side,n:nD,k:P.k,dr:0,log:[],rs:(seed%2147483646)+1},hook:{kind:'career',play:crTrack,end:(st,panel,A)=>crEnd(st,panel,A,ph,wk)}});
 const S=api.S;if(S){S.crM={i:CR_POS[c.pos].k,pos:c.pos,side:CR_POS[c.pos].side};S.crS={py:0,ptd:0,int:0,att:0,cmp:0,ry:0,rtd:0,car:0,rec:0,recy:0,rectd:0,long:0,to:0};try{api.say('Number '+c.num+', '+c.nm+', is in the lineup for '+TEAMS[ti].c+'.')}catch(e){}}}
/* drive outcomes from the game-day log: your stops on defense, your points on offense */
function crRtgStats(S,s){const R=S.cfg.rtg;if(!R)return;s.drives=R.n;s.stop=0;s.pts=0;for(const L of R.log){if(!L.mine)continue;if(R.side==='d'){if(/Punt|Interception|Fumble|downs|Missed|End of half|Safety|Defensive/.test(L.res))s.stop++}else{s.pts+=L.res==='Touchdown'?7:L.res==='Field goal'?3:0}}}
const crBig=c=>c.wk>=CR_WEEKS-1;/* the last game of each stretch (senior night, rivalry / bowl) gets more drives */
function crEnd(st,panel,api,ph,wk){crCss();const S=api.S;let c=crLoad();if(!c)return;const g=st.g;
 if(!S.crRes&&c.ph===ph&&c.wk===wk){saveRecovery(c,S);const s=S.crS||{};crRtgStats(S,s);const won=g.sc[0]>g.sc[1];const mis=(c.mis&&c.mis.L)||crMis(c);const done=mis.map(m=>crMisOk(m,s,won));
  const ti=S.cfg.t[0],oi=S.cfg.t[1];const out=crAward(c,{done,won,stats:s,opp:oi,sc:g.sc.slice()});c.qq=0;crSave(c);S.crRes={mis,done,won,sc:g.sc.slice(),ti,oi,out,stats:s}}
 if(S.crRes)crResult(panel,api,crLoad(),S.crRes)}
function crLine(pos,s){const side=(CR_POS[pos]||{}).side;if(side==='d')return `${s.tk|0} tkl, ${s.sk|0} sk, ${s.int|0} INT, ${s.pbu|0} PBU${s.stop!=null?' · '+s.stop+'/'+(s.drives||0)+' stops':''}`;
 if(pos==='QB')return `${s.cmp}/${s.att}, ${s.py} yds, ${s.ptd} TD, ${s.int} INT`;if(pos==='RB')return `${s.car} car, ${s.ry} yds, ${s.rtd} TD`;if(pos==='OL')return `${s.snaps|0} snaps, ${s.skA|0} sacks allowed, team ${s.try|0} rush yds`;
 return `${s.rec} rec, ${s.recy} yds, ${s.rectd} TD${s.drop?' · '+s.drop+' drop'+(s.drop>1?'s':''):''}${s.cfb?' · called for it '+s.cfb+'x':''}`}
function crResult(panel,api,c,R){crCss();api.panelKey=R.sim?'menu':'end';const T=TEAMS[R.ti],O=TEAMS[R.oi];const o=R.out;const s=R.stats;
 const line=s?crLine(c.pos,s):'Simulated game';
 const upSt=Math.floor(o.st+1e-6)>Math.floor(o.st0+1e-6);
 panel.innerHTML=`<div class="srPan" id="crRes"><div class="srBox crBox" style="max-width:680px"><div class="srHd" style="background:${R.won?T.p:'#3a4152'}"><div style="flex:1"><h2>${R.won?'Win':'Loss'} ${R.sc[0]}-${R.sc[1]} vs ${esc(O.c)}</h2><div style="font:800 13px Nunito;opacity:.9">${esc(c.nm)}: ${esc(line)}</div></div></div>
  <div class="srScroll"><div class="crG"><div class="crSec"><h3>Missions</h3><div class="crMis">${R.mis.map((m,i)=>`<div class="${R.done[i]?'ok':'no'}"><i>${R.done[i]?'\u2713':'\u2715'}</i>${esc(m.n)}${s?`<em>${crMisVal(m,s,R.won)}${m.k==='cmp'?'%':''}</em>`:''}</div>`).join('')}</div></div>
  <div class="crSec"><h3>Progress</h3><div style="font:900 22px 'Baloo 2',Nunito;color:#6a1b9a">+${o.xp} XP</div>${o.lv>o.lv0?`<div style="font:900 13px Nunito;color:#2e7d32">LEVEL UP! Level ${o.lv}: +${(o.lv-o.lv0)*3} skill points</div>`:''}
   <div class="crBar" style="margin:4px 0"><i style="width:${Math.round(100*c.xp/crLvlXp(c.lvl))}%"></i></div>
   ${c.ph<2||o.ints.length?`<div style="font:800 13px Nunito">Stars: <span class="crStars">${crStarTxt(o.st)}</span> ${upSt?'<b style="color:#2e7d32">UP!</b>':''}</div>${o.ints.slice(0,4).map(x=>`<div style="font:800 12.5px Nunito">${esc(tName(TEAMS[x[0]]))} is now <span class="crHeat ${x[1]}">${x[1]}</span></div>`).join('')}`:''}
   ${o.big?`<div style="font:900 13px Nunito;color:#e65100">${o.big>=2?'<b style="background:linear-gradient(90deg,#ff6f00,#d81b60);color:#fff;border-radius:6px;padding:1px 7px;letter-spacing:.06em">BREAKOUT</b> ':''}HIGHLIGHT GAME! ${o.big} big play${o.big>1?'s':''}: +${o.big*75+(o.big>=2?50:0)} XP${c.ph<2?', more stars and interest':', a step up the depth chart'}</div>`:''}
   ${o.rk0&&o.rk1?(c.ph>=2?`<div style="font:800 12.5px Nunito">${esc(c.pos)} rank: #${o.rk1.cpos} ${crArrow(o.rk1.cpos,o.rk0.cpos)} &middot; Draft: ${o.rk1.round?'Round '+o.rk1.round:'UDFA'}${o.rk1.watch?' &middot; Golden Helmet watch #'+o.rk1.watch:''}</div>`:`<div style="font:800 12.5px Nunito">National #${o.rk1.nat} ${crArrow(o.rk1.nat,o.rk0.nat)} &middot; ${esc(c.pos)} #${o.rk1.pos} ${crArrow(o.rk1.pos,o.rk0.pos)} &middot; ${esc(o.rk1.stN)} #${o.rk1.state} ${crArrow(o.rk1.state,o.rk0.state)}</div>`):''}
   ${o.promo?'<div style="font:900 14px Nunito;color:#2e7d32">You won the starting job!</div>':''}${o.award?`<div style="font:900 14px Nunito;color:#b8860b">Award: ${esc(o.award)}</div>`:''}</div></div>
  <div class="seaAct"><button class="srBtn" id="crNext" style="background:#2e9d4f">Continue</button>${R.sim?'':'<button class="srBtn" id="crEx" style="background:#6b7280;flex:.5">Exit</button>'}</div></div></div></div>`;
 panel.querySelector('#crNext').onclick=()=>crHub(panel,api);const ex=panel.querySelector('#crEx');if(ex)ex.onclick=()=>api.UI.x.click()}
function crVisits(panel,api,c){api.panelKey='menu';const L=[];for(let i=0;i<FT_BASE;i++)if(c.ints[i]>=20)L.push(i);if(L.length<3)for(let i=0;i<16&&L.length<6;i++)if(!L.includes(i))L.push(i);L.sort((a,b)=>c.ints[b]-c.ints[a]);const sel=c.vsel||[];
 panel.innerHTML=`<div class="srPan" id="crVisP"><div class="srBox crBox"><div class="srHd crHd"><div style="flex:1;min-width:0"><h2>Official visits</h2><div class="sub">Junior year is in the books. Pick 2 campuses to visit: each visit is a big interest boost.</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="crPick">${L.slice(0,10).map(i=>`<button data-vi="${i}" class="${sel.includes(i)?'on':''}">${logoSVG(TEAMS[i],32)}<span>${esc(tName(TEAMS[i]))}<small>${CR_TN[crTier(i)]} &middot; wants ${CR_NEED[crTier(i)]}\u2605+ &middot; <span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></small></span></button>`).join('')}</div>
  <div class="seaAct"><button class="srBtn" id="crVGo" style="background:#2e9d4f" ${sel.length===2?'':'disabled'}>${sel.length===2?'Go on the visits':'Pick '+(2-sel.length)+' more'}</button></div></div></div></div>`;
 panel.querySelector('#crBack').onclick=()=>crBack(api);
 panel.querySelectorAll('[data-vi]').forEach(b=>b.onclick=()=>{const i=+b.dataset.vi;let s=c.vsel||[];s=s.includes(i)?s.filter(x=>x!==i):s.concat(i).slice(-2);c.vsel=s;crSave(c);crVisits(panel,api,c)});
 const go=panel.querySelector('#crVGo');go.onclick=()=>{if((c.vsel||[]).length!==2)return;c.visits=c.vsel.slice();c.visits.forEach(i=>c.ints[i]=clamp(c.ints[i]+26,0,100));c.vsel=null;c.step='';c.ph=1;c.wk=0;crSave(c);
  panel.innerHTML=`<div class="srPan bd"><div class="srBox crBox" style="max-width:560px"><div class="srHd crHd"><h2 style="flex:1">Visits done</h2></div><div class="srScroll">${c.visits.map(i=>`<div class="crBd"><div>${logoSVG(TEAMS[i],22)}<span>${esc(tName(TEAMS[i]))}</span><span class="crTier">${CR_TN[crTier(i)]}</span><span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></div></div>`).join('')}<div class="seaNote">The coaches loved meeting you. Now go have a big senior year.</div><div class="seaAct"><button class="srBtn" id="crVN" style="background:#2e9d4f">Start senior year</button></div></div></div></div>`;
  panel.querySelector('#crVN').onclick=()=>crHub(panel,api)}}
function crSigning(panel,api,c){api.panelKey='menu';const L=crOffers(c);
 panel.innerHTML=`<div class="srPan" id="crSignP"><div class="srBox crBox"><div class="srHd crHd"><div style="flex:1;min-width:0"><h2>Signing day &middot; <span class="crStars">${crStarTxt(c.st)}</span></h2><div class="sub">${L.length} scholarship offer${L.length===1?'':'s'}. Pick your school. Elite programs mean tougher depth charts but bigger draft stock.</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="crPick">${L.map(i=>`<button data-sg="${i}">${logoSVG(TEAMS[i],32)}<span>${esc(tName(TEAMS[i]))}<small>${CR_TN[crTier(i)]} program &middot; ${crHeat(c.ints[i])} interest${c.visits.includes(i)?' &middot; visited':''}</small></span></button>`).join('')}</div><div class="seaNote">Schools that are not on this list did not offer: raise your stars and interest to get the elite ones.</div></div></div></div>`;
 panel.querySelector('#crBack').onclick=()=>crBack(api);
 panel.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sg;c.commit=i;c.offers=L;c.step='';c.ph=2;c.wk=0;c.job=0;c.depth=c.st>=4.6&&crTier(i)<3?1:2;crSave(c);const T=TEAMS[i];
  panel.innerHTML=`<div class="srPan bd" style="--bp:${T.p};--bs:${T.s}"><div class="srBox crBox" style="max-width:560px"><div class="srHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-40)})"><h2 style="flex:1">Committed!</h2></div><div class="srScroll" style="text-align:center">${logoSVG(T,96)}<div class="crBig">${esc(c.nm)} signs with ${esc(tName(T))}</div><div class="crCen">${c.depth===1?'You walk in as the day-one starter.':'You start as the #2 '+c.pos+'. Win the job with missions.'}</div><div class="seaAct"><button class="srBtn" id="crSN" style="background:#2e9d4f">Report to campus</button></div></div></div></div>`;
  panel.querySelector('#crSN').onclick=()=>crHub(panel,api)})}
function crDraftDay(panel,api,c){api.panelKey='menu';const D=crDraft(c);if(!c.done){c.done=1;c.draft=D;crSave(c)}const d=c.draft||D;
 panel.innerHTML=`<div class="crDraft" id="crDraftP"><div class="in"><h1>DRAFT DAY</h1>
  <div class="pk" style="animation-delay:.3s">${d.rd?`With pick #${d.pick} in round ${d.rd}...`:'Seven rounds go by...'}</div>
  <div class="pk" style="animation-delay:1.3s;font-size:clamp(20px,3.6vw,34px);color:#ffcb05">${d.rd?'the '+esc(d.team)+' select '+esc(c.nm)+'!':esc(c.nm)+' signs with the '+esc(d.team)+' as a free agent!'}</div>
  <div class="pk" style="animation-delay:2s">${c.pos}, ${esc(c.commit>=0?tName(TEAMS[c.commit]):'')} &middot; <span class="crStars">${crStarTxt(c.st)}</span> &middot; OVR ${crOvr(c)}</div>
  <div class="crLeg pk" style="animation-delay:2.4s"><div><b>${c.tot.g}</b>games</div><div><b>${c.tot.w}</b>wins</div><div><b>${c.tot.m}</b>missions</div>${c.pos==='QB'?`<div><b>${c.tot.py}</b>pass yards</div><div><b>${c.tot.ptd}</b>pass TD</div>`:c.pos==='RB'?`<div><b>${c.tot.ry}</b>rush yards</div><div><b>${c.tot.rtd}</b>rush TD</div>`:`<div><b>${c.tot.recy}</b>rec yards</div><div><b>${c.tot.rectd}</b>rec TD</div>`}<div><b>${c.awards.length}</b>awards</div></div>
  ${c.awards.length?`<div class="pk" style="animation-delay:2.6s;font:800 13px Nunito;margin-top:6px">${c.awards.map(esc).join(' &middot; ')}</div>`:''}
  <div class="row pk" style="animation-delay:2.8s"><button class="srBtn" id="crNewC" style="background:#2e9d4f">New career</button><button class="srBtn" id="crMenu" style="background:#6b7280">Main menu</button></div></div></div>`;
 panel.querySelector('#crNewC').onclick=()=>crCreate(panel,api,null);panel.querySelector('#crMenu').onclick=()=>crBack(api)}
SRVX.career={load:crLoad,save:crSave,neu:crNew,award:crAward,offers:crOffers,draft:crDraft,mis:crMis,open:crOpen,hub:crHub,KEY:CR_KEY,HS:CR_HS,tier:crTier,hsIdx:crHsIdx};
/* ---------- Prospect Path game day ----------
   You are ONE player. You play only your unit's scrimmage snaps (offense OR defense), for a fixed number of drives.
   Everything else (the other unit, kicks, PATs, the rest of the game) is simulated in an instant from team strength,
   shown on a short drive-summary card, with the score and clock moved on. After your last drive the game sims to a final.
   cfg.rtg = {tm (your team index 0/1), side 'o'|'d', n (drives), k (roster slot), dr: done, cur, log[], seed}
   cfg.lock = {side, k}  (assignCtl keeps you on that player and nobody else) */
const RTG_TD=0.18,RTG_FG=0.15;
function rtgRng(R){R.rs=(R.rs*1103515245+12345)&0x7fffffff;return R.rs/0x7fffffff}
function rtgStr(S,t){const T=TEAMS[S.cfg.t[t]]||{};const r=T.r||[78,78,78];let v=(r[0]+r[1]+r[2])/3;const ro=S.ro&&S.ro[t];if(ro&&ro.o){/* your own lineup counts (your player, depth changes) */let s=0,n=0;for(const p of ro.o.concat(ro.d)){const q=p.r||{};s+=(q.awr||70)*0.5+(q.str||60)*0.2+(q.spd||7)*3;n++}v=v*0.7+(s/n)*0.3}
 if(!isHum(S,t))v+=[-4,0,2,4,6][S.cfg.diff|0]||0;return v}
/* the share of the game that has been played (0..1) and a setter */
function rtgFrac(S){const g=S.g,q=S.cfg.qlen||120;if(g.ot)return 1;return clamp(((g.q-1)*q+(q-g.clk))/(4*q),0,1)}
function rtgSetFrac(S,f){const g=S.g,q=S.cfg.qlen||120;f=clamp(f,0,0.999);const qq=Math.min(4,Math.floor(f*4)+1);if(qq>g.q||qq===g.q&&q*(1-(f*4-(qq-1)))<g.clk){g.q=qq;g.clk=Math.max(8,Math.round(q*(1-(f*4-(qq-1)))))}}
/* one simulated possession: points + a realistic one-liner */
function rtgPoss(S,t,R){const da=rtgStr(S,t)-rtgStr(S,1-t);const r=rtgRng(R);const td=clamp(RTG_TD+0.25*da/50,0.05,0.6);let pts=0,res;
 const plays=3+Math.floor(rtgRng(R)*8);let yds=Math.round(plays*(2+rtgRng(R)*6));
 if(r<td){pts=rtgRng(R)<0.95?7:6;res=pts===7?'Touchdown':'Touchdown, PAT missed';yds=Math.max(yds,25)}
 else if(r<td+RTG_FG){pts=3;res='Field goal';yds=Math.max(yds,30)}
 else{const z=rtgRng(R);res=z<0.62?'Punt':z<0.76?'Interception':z<0.86?'Fumble':z<0.95?'Turnover on downs':'Missed field goal'}
 return{t,pts,res,plays,yds:Math.min(yds,80)}}
function rtgAddPts(S,t,n){if(!n)return;S.g.sc[t]+=n;try{addPts(S,t,n)}catch(e){}}
function rtgName(S,t){const T=TEAMS[S.cfg.t[t]];return T?T.c:'Team '+(t+1)}
/* where your k-th drive starts: (poss-relative yard line) */
function rtgSpot(R,k){if(k===0)return 25;const z=rtgRng(R);return z<0.6?20+Math.floor(rtgRng(R)*16):z<0.85?55+Math.floor(rtgRng(R)*16):30+Math.floor(rtgRng(R)*10)}
/* engine hook: the next snap is about to be set up (call) or a kickoff (ko). true = we took over. */
function rtgIntercept(S,kind){const R=S.cfg.rtg;if(!R||R.busy)return false;const g=S.g;if(g.ph==='end'||g.over)return false;
 if(kind==='call'&&!g.try&&!g.ot&&(R.side==='o'?g.poss===R.tm:g.poss!==R.tm)){if(!R.cur)R.cur={yl:g.yl,cn:g.cn||0,sc:g.sc.slice(),f:rtgFrac(S)};/* the clock may not run out on you before your LAST drive */if(g.q===4&&R.dr<R.n-1&&g.clk<45)g.clk=45;return false}
 if(g.ot)return false;/* overtime is played out for real */
 R.busy=1;try{rtgTurn(S,kind)}catch(e){console.warn(e)}R.busy=0;return true}
function rtgDriveRes(S,R){const g=S.g,pl=g.play||{};const me=R.side==='o'?R.tm:1-R.tm;const ds=[g.sc[0]-R.cur.sc[0],g.sc[1]-R.cur.sc[1]];
 const off=R.side==='o'?R.tm:1-R.tm;/* the team that had the ball on your drive */
 if(g.try){const t=g.tryT!=null?g.tryT:g.poss;return t===off?'Touchdown':'Defensive touchdown'}
 if(ds[off]>=3)return 'Field goal';if(ds[1-off]>=2&&ds[1-off]<6)return 'Safety';if(ds[1-off]>=6)return 'Defensive touchdown';
 if(pl.oP&&pl.oP.k==='punt')return 'Punt';if(pl.oP&&pl.oP.k==='fg')return 'Missed field goal';if(pl.int!=null)return 'Interception';
 if(g.ph==='half'||g.ph==='qend'||g.clk<=0.01)return 'End of half';if(pl.res&&pl.res.ct>=0&&pl.res.ct!==off)return 'Fumble';return 'Turnover on downs'}
function rtgTurn(S,kind){const g=S.g,R=S.cfg.rtg;const lines=[];R.started=R.started||R.dr>0||!!R.cur;
 if(R.cur){/* your drive is over */const res=rtgDriveRes(S,R);const plays=Math.max(1,(g.cn||0)-R.cur.cn+(kind==='ko'?1:0));const off=R.side==='o'?R.tm:1-R.tm;
  if(g.try){const t=g.tryT!=null?g.tryT:g.poss;if(rtgRng(R)<0.95)rtgAddPts(S,t,1);g.try=0;g.tryT=null}
  R.log.push({mine:1,t:off,res,plays});R.dr++;R.cur=null;S.rtgLast={res,plays,k:R.dr}}
 else if(g.try){const t=g.tryT!=null?g.tryT:g.poss;if(rtgRng(R)<0.95)rtgAddPts(S,t,1);g.try=0;g.tryT=null}
 if(R.dr>=R.n){rtgFinish(S);return}
  if(!R.started){/* opening: straight to your first drive, Q1, from the 25 */R.started=1;const offU=R.side==='o'?R.tm:1-R.tm;Object.assign(g,{poss:offU,yl:25,down:1,togo:10,try:0,tryT:null,hash:0,run:false});g.flag=null;
  R.card={k:1,n:R.n,last:null,lines:[],sc:g.sc.slice(),q:g.q,clk:g.clk,T:S.t};R.busy=1;startCall(S);R.busy=0;R.cur={yl:25,cn:g.cn||0,sc:g.sc.slice(),f:rtgFrac(S)};return}
 /* the gap until your next drive: the other unit's possession, plus the odd extra pair to fill a real game */
 const myT=R.tm,f0=rtgFrac(S);const fN=R.n<=1?0.1:Math.max(f0+0.03,0.04+0.72*R.dr/(R.n-1));const list=[];
 const offU=R.side==='o'?myT:1-myT;/* the team that has the ball on your drives */
 list.push(1-offU);/* after your drive the other side gets it */
 const extra=R.quick?0:Math.max(0,Math.round((12-R.n)/R.n*(0.6+rtgRng(R)*0.8))-1);for(let i=0;i<extra;i++){list.push(offU);list.push(1-offU)}
 for(const t of list){const p=rtgPoss(S,t,R);rtgAddPts(S,t,p.pts);R.log.push({mine:0,t,res:p.res,plays:p.plays,yds:p.yds});lines.push(p)}
 if(fN<0.5&&f0<0.5){rtgSetFrac(S,fN)}else if(f0<0.5&&fN>=0.5){/* halftime falls in the gap */rtgSetFrac(S,Math.max(fN,0.5))}else rtgSetFrac(S,fN);
 if(!R.quick&&R.dr===R.n-1&&Math.abs(g.sc[0]-g.sc[1])>8){/* keep the last drive meaningful: a late swing in the sim */const tr=g.sc[0]>g.sc[1]?1:0;const need=Math.abs(g.sc[0]-g.sc[1])-(rtgRng(R)<0.5?4:7);if(need>0&&rtgRng(R)<0.7){const p={t:tr,pts:need>=6?7:3,res:need>=6?'Touchdown':'Field goal',plays:5+Math.floor(rtgRng(R)*5),yds:40+Math.floor(rtgRng(R)*35)};rtgAddPts(S,tr,p.pts);R.log.push({mine:0,t:tr,res:p.res,plays:p.plays,yds:p.yds});lines.push(p)}}
 rtgSetFrac(S,Math.max(rtgFrac(S),R.dr===R.n-1?Math.max(0.74,fN):fN));
 R.card={k:R.dr+1,n:R.n,last:S.rtgLast||null,lines:lines.map(p=>({who:p.t===myT?'you':'opp',t:p.t,res:p.res,plays:p.plays,yds:p.yds,pts:p.pts})),sc:g.sc.slice(),q:g.q,clk:g.clk,T:S.t};
 /* line up your next drive */
 const poss=offU;const yl=rtgSpot(R,R.dr);Object.assign(g,{poss,yl,down:1,togo:10,try:0,tryT:null,hash:0,run:false});g.flag=null;
 R.busy=1;startCall(S);R.busy=0;R.cur={yl,cn:g.cn||0,sc:g.sc.slice(),f:rtgFrac(S)};say(S,'Drive '+(R.dr+1)+' of '+R.n+'. '+(R.side==='o'?'Your offense takes over':'Your defense is up')+'.')}
/* Play mode for Quick Play / Season / Dynasty: offense only or defense only; the other side's possessions are simmed */
function rtgModeCfg(side,tm,qlen){const n={120:6,240:8,360:9,480:10}[qlen]||8;return{tm:tm|0,side,n,k:-1,dr:0,log:[],rs:((Math.random()*2e9)|0)+1,free:1}}
/* super sim: the rest of the game, right now */
function rtgSuperSim(S,tm){if(!S||S.cfg.net)return false;const g=S.g;if(g.ph==='end'||g.over)return false;let R=S.cfg.rtg;
 if(!R)R=S.cfg.rtg={tm:tm|0,side:'o',n:0,dr:0,log:[],rs:((Math.random()*2e9)|0)+1,free:1,ss:1};
 else{if(R.done)return false;if(R.cur){R.log.push({mine:1,t:R.side==='o'?R.tm:1-R.tm,res:'Super sim',plays:Math.max(1,(g.cn||0)-R.cur.cn)});R.cur=null}R.dr=R.n;R.ss=1}
 if(g.try){const t=g.tryT!=null?g.tryT:g.poss;if(rtgRng(R)<0.95)rtgAddPts(S,t,1);g.try=0;g.tryT=null}
 R.busy=1;try{rtgFinish(S)}catch(e){console.warn(e)}R.busy=0;return true}
/* all your drives are done: the rest of the game in one go */
function rtgFinish(S){const g=S.g,R=S.cfg.rtg;const f=rtgFrac(S);let left=Math.round((1-f)*10*(0.7+rtgRng(R)*0.5));const lines=[];let t=g.poss;
 // Each played regulation possession has exactly one CPU counterpart.
 if(R.quick&&!R.ss){left=1;t=R.side==='o'?R.tm:1-R.tm}
 for(let i=0;i<left;i++){t=1-t;const p=rtgPoss(S,t,R);rtgAddPts(S,t,p.pts);lines.push(p);R.log.push({mine:0,t,res:p.res,plays:p.plays,yds:p.yds})}
 if(g.sc[0]===g.sc[1]){/* overtime, simmed */const w=rtgRng(R)<0.5+(rtgStr(S,0)-rtgStr(S,1))/60?0:1;const p={t:w,pts:rtgRng(R)<0.6?7:3,res:'Overtime winner',plays:6,yds:25};rtgAddPts(S,w,p.pts);lines.push(p);R.log.push({mine:0,t:w,res:p.res,plays:6,yds:25})}
 R.fin={lines:lines.map(p=>({who:p.t===R.tm?'you':'opp',t:p.t,res:p.res,pts:p.pts})),sc:g.sc.slice()};g.q=4;g.clk=0;R.done=1;endGame(S)}
/* the real clock ran out on your last drive: it still counts */
function rtgEnd(S){const R=S.cfg.rtg;if(!R||R.done||R.busy)return;if(R.cur){const off=R.side==='o'?R.tm:1-R.tm;const ds=S.g.sc[off]-R.cur.sc[off];R.log.push({mine:1,t:off,res:ds>=6?'Touchdown':ds>=3?'Field goal':'End of game',plays:Math.max(1,(S.g.cn||0)-R.cur.cn)});R.dr++;R.cur=null}R.done=1;R.fin=R.fin||{lines:[],sc:S.g.sc.slice()}}
/* QB read when you call for the ball: open (>= 1 yd, past your break or a quick route) -> it comes to you now; covered -> he keeps reading */
function rtgCallRead(S,qb,pr){const g=S.g,pl=g.play;const r=S.P[pl.cfb.i];if(!r||r.st||!pl.rcv||!pl.rcv.includes(r.i)){pl.cfbW='not in the route';return false}
 const T0=hyp(r.x-qb.x,r.z-qb.z)/22;const c=predict(S,r,T0+0.1);let open=99;for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st)continue;open=Math.min(open,hyp(q.x-c.x,q.z-c.z)-maxSp(q)*T0*0.45)}
 const broke=!r.pts||r.ri>=Math.min(2,r.pts.length)||pl.oP.quick||r.job&&(r.job.rt==='screen'||r.job.rt==='flat');
 if(!broke){pl.cfbW='before your break';return false}if(open<0.8){pl.cfbW='you were covered';return false}if(pr>0.85&&open<1.6){pl.cfbW='he was under pressure';return false}
 const D=hyp(r.x-qb.x,r.z-qb.z);const pw=D<10?0.85:D>28?0.45:0.7;pl.cfbW='';pl.cfbT=1;throwBall(S,qb,r.i,pw);return true}
/* ---------- HUD: drive counter, drive card, your assignment ---------- */
const RTG_CSS=`#rtgDr{position:absolute;left:50%;transform:translateX(-50%);top:46px;z-index:6;pointer-events:none;font:900 11.5px Nunito;letter-spacing:.6px;color:#fff;background:rgba(20,24,34,.82);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px 11px;white-space:nowrap}
#rtgDr b{color:#ffd54f}
#rtgCard{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(8,11,18,.55);pointer-events:auto}
#rtgCard .rc{width:min(440px,92vw);max-height:86vh;overflow:auto;background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:700 13px Nunito;color:#1d2433}
#rtgCard .rh{padding:10px 14px;color:#fff;border-radius:16px 16px 0 0;display:flex;align-items:center;gap:10px}#rtgCard .rh h3{margin:0;font:900 16px 'Baloo 2',Nunito;flex:1}
#rtgCard .rs{font:900 20px 'Baloo 2',Nunito;letter-spacing:.5px}
#rtgCard .rl{padding:8px 14px 2px}#rtgCard .rl div{display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid #eef0f4}#rtgCard .rl i{font-style:normal;font:900 10.5px Nunito;border-radius:6px;padding:2px 6px;color:#fff;flex:0 0 auto}
#rtgCard .rl span{flex:1}#rtgCard .rl b{font-weight:900}
#rtgCard .rb{display:flex;justify-content:flex-end;padding:8px 14px 12px}#rtgCard button{border:0;border-radius:12px;min-height:44px;padding:0 18px;font:900 14px Nunito;color:#fff;background:#2e7d32;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#rtgSvg{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:visible}
@media (max-height:460px){#rtgDr{top:40px;font-size:10.5px}#rtgCard .rc{max-height:92vh}#rtgCard .rl div{padding:3px 0}}`;
function rtgHud(st,me,view,H,cpuOnly){const R=st&&st.cfg&&st.cfg.rtg;let dr=H.querySelector('#rtgDr');
 if(!R){if(dr)dr.style.display='none';const c=document.getElementById('rtgCard');if(c)c.remove();const sv=H.querySelector('#rtgSvg');if(sv)sv.style.display='none';return}
 if(!document.getElementById('rtgCss')){const s=document.createElement('style');s.id='rtgCss';s.textContent=RTG_CSS;document.head.appendChild(s)}
 if(!dr){dr=document.createElement('div');dr.id='rtgDr';H.appendChild(dr)}
 const g=st.g;const k=Math.min(R.n,R.dr+(R.cur?1:0));const txt=R.done?'FINAL':`DRIVE <b>${Math.max(1,k)}</b> OF ${R.n} &middot; ${R.side==='o'?'OFFENSE':'DEFENSE'}`;if(dr.dataset.k!==txt){dr.dataset.k=txt;dr.innerHTML=txt}dr.style.display=g.ph==='replay'?'none':'block';
 /* the drive card */
 if(R.card&&!R.card.shown){R.card.shown=1;rtgCardShow(st,R)}
 /* your assignment, before the snap: the route line or your man / zone */
 let sv=H.querySelector('#rtgSvg');if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='rtgSvg';H.appendChild(sv)}
 const mp=me.pid>=0&&st.P?st.P[me.pid]:null;const pl=g.play;
 if(!st.cfg.lock||!mp||!pl||!view||!view.toScreen||!(g.ph==='pre'||g.ph==='live'&&pl.t<0.6)||pl.k==='ko'){sv.style.display='none';return}
 const j=mp.job||{};let d='',cl='#ffd54f',extra='';const P=(x,z,y)=>{const s=view.toScreen(x,y||0.05,z);return s.on?s:null};
 if(mp.tm===pl.o&&mp.pts&&mp.pts.length){const pts=[[mp.x,mp.z]].concat(mp.pts.slice(mp.ri||0));const L=pts.map(q=>P(q[0],q[1])).filter(Boolean);if(L.length>1){d='M'+L.map(s=>s.x.toFixed(0)+' '+s.y.toFixed(0)).join(' L');const e=L[L.length-1];extra=`<circle cx="${e.x}" cy="${e.y}" r="5" fill="${cl}"/>`}}
 else if(mp.tm===pl.d&&j.t==='man'&&j.tg>=0&&st.P[j.tg]){const a=P(mp.x,mp.z),b=P(st.P[j.tg].x,st.P[j.tg].z);if(a&&b){d=`M${a.x.toFixed(0)} ${a.y.toFixed(0)} L${b.x.toFixed(0)} ${b.y.toFixed(0)}`;cl='#ff7043';extra=`<circle cx="${b.x}" cy="${b.y}" r="9" fill="none" stroke="${cl}" stroke-width="3"/>`}}
 else if(mp.tm===pl.d&&j.t==='zone'){const c=P(j.x,j.z);const e=P(j.x+5,j.z);if(c&&e){const r=Math.max(10,Math.abs(e.x-c.x));extra=`<ellipse cx="${c.x}" cy="${c.y}" rx="${r}" ry="${r*0.45}" fill="rgba(79,195,247,.22)" stroke="#4fc3f7" stroke-width="2.5"/>`}}
 else if(mp.tm===pl.d&&j.t==='rush'){const a=P(mp.x,mp.z),b=P(mp.x*0.7,mp.z-g.A[pl.o]*-1*0+(pl.los!=null?0:0));const q=st.P[pl.o*11];const c=q?P(q.x,q.z):null;if(a&&c){d=`M${a.x.toFixed(0)} ${a.y.toFixed(0)} L${c.x.toFixed(0)} ${c.y.toFixed(0)}`;cl='#ef5350'}}
 const key=d+extra;if(sv.dataset.k!==key){sv.dataset.k=key;sv.innerHTML=(d?`<path d="${d}" fill="none" stroke="${cl}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${mp.tm===pl.o?'0':'10 7'}" opacity=".92"/>`:'')+extra}sv.style.display='block'}
function rtgCardShow(st,R){const root=document.getElementById('srv')||document.body;let el=document.getElementById('rtgCard');if(el)el.remove();const c=R.card;const T=TEAMS[st.cfg.t[R.tm]],O=TEAMS[st.cfg.t[1-R.tm]];
 const q=c.q>4?'OT':'Q'+c.q;const mm=Math.floor(c.clk/60),ss=Math.floor(c.clk%60);
 const tag=(who)=>who==='you'?`<i style="background:${T.p}">${esc(T.a)}</i>`:`<i style="background:${O.p}">${esc(O.a)}</i>`;
 const unit=(who)=>R.side==='o'?(who==='you'?'Your offense (other series)':'Your defense'):(who==='you'?'Your offense':'Your defense (other series)');
 const last=c.last?`<div><i style="background:#ffb300;color:#1d2433">YOU</i><span>Your drive: <b>${esc(c.last.res)}</b> &middot; ${c.last.plays} play${c.last.plays===1?'':'s'}</span></div>`:'';
 const L=c.lines.map(p=>`<div>${tag(p.who)}<span>${esc(unit(p.who))}: ${p.plays} plays, ${p.yds} yds &middot; <b>${esc(p.res)}</b></span>${p.pts?`<b>+${p.pts}</b>`:''}</div>`).join('');
 el=document.createElement('div');el.id='rtgCard';el.innerHTML=`<div class="rc"><div class="rh" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-35)})"><h3>${c.k===1?'Kickoff':'Meanwhile...'}</h3><span class="rs">${esc(T.a)} ${c.sc[R.tm]} &ndash; ${c.sc[1-R.tm]} ${esc(O.a)}</span></div>
  <div class="rl">${last}${L}</div><div class="rb"><span style="flex:1;align-self:center;font:800 12px Nunito;color:#5a6274">${q} &middot; ${mm}:${String(ss).padStart(2,'0')} &middot; Drive ${c.k} of ${c.n} next</span><button id="rtgGo">${R.side==='o'?'TAKE THE FIELD':'DEFENSE, UP'} &#9654;</button></div></div>`;
 root.appendChild(el);const go=()=>{clearTimeout(el._t);el.remove()};el.querySelector('#rtgGo').onclick=go;el.addEventListener('pointerdown',e=>{if(e.target===el)go()});el._t=setTimeout(go,c.k===1?2600:5200)}
(()=>{const h0=SRVX.hud;SRVX.hud=(st,me,view,H,cpuOnly)=>{h0(st,me,view,H,cpuOnly);try{rtgHud(st,me,view,H,cpuOnly)}catch(e){console.warn(e)}}})();
/* a career game: drives by stage of career and the size of the game */
function rtgDrives(c,big){if(c.ph<2)return big?5:4;if(c.depth>1)return 2;return big?7:6}
/* ===== DYNASTY (coach mode): multi-season program building on the 64 FT programs.
   State: localStorage 'srv_dynasty' (one object, see dyNew). Built from the season hooks idea: a dynasty year is
   11 regular weeks with variable conference sizes, conference championships, a 12-team playoff + bowls,
   then the offseason (awards, graduation + draft, transfer portal, signing day, progression, staff) and the next year.
   Team indices 0..FT_BASE-1 are the FT programs in FT_TEAMS order (stable). ===== */
const DY_KEY='srv_dynasty',DY_REG=11;
const DY_PH=['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6','Week 7','Week 8','Week 9','Week 10','Rivalry Week','Conference Championships','Playoff First Round & Bowls','Playoff Quarterfinals','Playoff Semifinals','National Title Game'];
const DY_QF=['Frosted Pastry Bowl','Cheddar Crunch Bowl','Maple Syrup Bowl','Golden Taco Bowl'],DY_SF=['Thunder Peak Bowl','Lighthouse Bowl'],DY_FIN='Saturday Rivals National Title Game';
const DY_BOWLS=['Pickle Barrel Bowl','Cinnamon Roll Bowl','Hot Sauce Bowl','Lumberjack Pancake Bowl','Cactus Cooler Bowl','Bayou Gumbo Bowl','Snow Globe Bowl','Popcorn Kernel Bowl','Root Beer Float Bowl','Funnel Cake Bowl','Harbor Lights Bowl','Prairie Wind Bowl','Peach Cobbler Bowl','Glacier Bowl','Copper Kettle Classic','Sunflower Seed Bowl'];
const DY_MOT=[['pt','Playing time'],['win','Winning'],['prox','Close to home'],['pres','Prestige'],['nil','NIL money'],['coach','Head coach'],['fac','Facilities']];
const DY_MOTN=Object.fromEntries(DY_MOT);
const DY_ACT={scout:['Scout',10,0],dm:['Light contact',10,3],fam:['Family outreach',25,8],soft:['Soft pitch',20,6],hard:['Hard pitch',40,14],visit:['Campus visit',15,15]};
const DY_ACTH={scout:'Reveals his true rating (3 levels); level 2 shows any dealbreaker, level 3 shows GEM / BUST',dm:'A text or DM: small boost',fam:'Talk to his family: bigger boost and it reveals any dealbreaker',soft:'Pitch one category: +6 x fit',hard:'Pitch one category hard: +14 x fit, but -6 if it is not something he cares about',visit:'Bring him to campus (once a season, 4 visits a week): big boost if you are winning'};
const DY_GM={'A+':1.3,A:1.2,'A-':1.1,'B+':1.05,B:1,'B-':0.9,'C+':0.8,C:0.75,'C-':0.65,'D+':0.55,D:0.5,F:0.25};
const DY_GI=['F','D','D+','C-','C','C+','B-','B','B+','A-','A','A+'];
const DY_PM=[0.2,0.35,0.55,0.8,1.1,1.5];
const DY_NILB=[0,0.3,0.525,0.825,1.2,1.65,2.25];/* $M per year by prestige (base, before boosters / recruiting perks) */
const DY_ASK=[0,1,3,15,60,200];/* $K a recruit expects by stars (QB x1.6, OL / DE x1.2) */
const DY_SK={rec:['Recruiting','More weekly hours, bigger interest gains, a stronger NIL pitch'],off:['Offense','Offensive players develop faster; the offense sims better'],def:['Defense','Defensive players develop faster; the defense sims better'],dev:['Development','Every player gains more each offseason']};
const DY_SKC=[1,1,2,2,3];/* skill point cost of tier 1..5 */
const DY_GROUP={QB:'off',RB:'off',WR:'off',TE:'off',OL:'off',DE:'def',DT:'def',LB:'def',CB:'def',S:'def',K:'off',P:'def'};
const DY_TGT=Object.fromEntries(FT_POS);/* target roster counts */
/* custom program (Create-a-Team): it takes the slot of a low-prestige program in the chosen conference while a
   dynasty screen or dynasty game is up; the menu puts the real program back (dyCustRestore) so other modes never see it */
const DY_ORIG={};
function dyCustRestore(){for(const k in DY_ORIG){TEAMS[k]=DY_ORIG[k];delete DY_ORIG[k]}}
function dyCustSlot(cf){let b=-1;for(let i=0;i<FT_BASE;i++){const T=DY_ORIG[i]||TEAMS[i];if(T.ftT.conf!==cf)continue;if(b<0||T.ftT.prestige<(DY_ORIG[b]||TEAMS[b]).ftT.prestige)b=i}return b}
/* a v1 dynasty keeps its program: the town it was in now sits at another slot, so the two swap places for this save (each keeps the slot's conference) */
function dyTsw(d){if(!d||!d.tsw)return;const [a,b]=d.tsw;if(!(a>=0&&a<FT_BASE&&b>=0&&b<FT_BASE))return;if(TEAMS[a]&&TEAMS[a].dyw===b)return;const A=DY_ORIG[a]||TEAMS[a],B=DY_ORIG[b]||TEAMS[b];if(DY_ORIG[a]==null)DY_ORIG[a]=A;if(DY_ORIG[b]==null)DY_ORIG[b]=B;
 TEAMS[a]=Object.assign({},B,{ftT:Object.assign({},B.ftT,{conf:A.ftT.conf}),dyw:b});TEAMS[b]=Object.assign({},A,{ftT:Object.assign({},A.ftT,{conf:B.ftT.conf}),dyw:a})}
function dyCustApply(d){dyTsw(d);if(!d||!d.cust||!d.cust.t)return;const k=d.cust.slot;if(!(k>=0&&k<FT_BASE))return;const cur=TEAMS[k];if(cur&&cur.dyc===d.cust.t.id)return;
 dyCustRestore();const o=TEAMS[k];const c=ftCleanTeam(d.cust.t);if(!c||!o||!o.ftT)return;
 const ft=Object.assign({},c,{conf:o.ftT.conf,prestige:Math.max(1,Math.min(6,d.cust.pr|0||1)),rivalry:null,rival:''});
 const G=ftGameTeam(ft);G.dyc=c.id;DY_ORIG[k]=o;TEAMS[k]=G}
/* v15: the 16 classic programs joined the league (indices 64..79). Older saves get them with neutral records; they enter the schedule next year. */
function dyMig(d){if(d.nT===FT_BASE)return;d.pres=d.pres||{};d.var=d.var||{};for(let i=0;i<FT_BASE;i++){if(d.pres[i]==null)d.pres[i]=TEAMS[i].ftT.prestige;if(d.var[i]==null)d.var[i]=0;if(d.rec&&!d.rec[i])d.rec[i]={w:0,l:0,cw:0,cl:0,pf:0,pa:0}}d.nT=FT_BASE}
/* read the save without swapping teams in (main menu badge) */
const dyPeek=()=>{try{const d=JSON.parse(localStorage.getItem(DY_KEY)||'null');if(!(d&&d.v===1&&TEAMS[d.ti]))return null;d._ab=d.cust&&d.cust.t&&d.ti===d.cust.slot?String(d.cust.t.abbr||'').slice(0,4):TEAMS[d.ti].a;return d}catch(e){return null}};
const dyLoad=()=>{try{const d=JSON.parse(localStorage.getItem(DY_KEY)||'null');if(d&&d.v===1){dyMig(d);if(d.ftv!==FT_TV){if(!d.cust&&d.ti<FT_V1IDS.length){const j=ftMigIdx(d.ti);if(j!==d.ti)d.tsw=[d.ti,j]}d.ftv=FT_TV}}if(d&&(d.cust||d.tsw))dyCustApply(d);if(d&&d.v===1&&!d.rv2&&TEAMS[d.ti]){d.rv2=1;try{if(d.ph!=="off")d.hrs=dyHours(d)}catch(e){}}if(d?.v===1)dyPrep(d);return d&&d.v===1&&TEAMS[d.ti]&&TEAMS[d.ti].ftT?d:null}catch(e){return null}};
(()=>{const m0=SRVX.menu;SRVX.menu=(panel,api,get)=>{dyCustRestore();m0(panel,api,get)}})();
const dySave=d=>{try{localStorage.setItem(DY_KEY,JSON.stringify(d))}catch(e){console.warn(e)}};
const dyT=i=>TEAMS[i];const dyFT=i=>TEAMS[i].ftT;
const dyConfOf=i=>dyFT(i).conf;
const dyConfTeams=cf=>{const L=[];for(let i=0;i<FT_BASE;i++)if(dyConfOf(i)===cf)L.push(i);return L};
const dyMoney=k=>k>=1000?'$'+(k/1000).toFixed(k>=10000?0:2).replace(/\.?0+$/,'')+'M':'$'+Math.round(k)+'K';
const dyStars=n=>'\u2605'.repeat(Math.max(0,Math.round(n)))+'\u2606'.repeat(Math.max(0,5-Math.round(n)));
const dyGrade=v=>v>=0.93?'A+':v>=0.85?'A':v>=0.78?'A-':v>=0.71?'B+':v>=0.64?'B':v>=0.57?'B-':v>=0.5?'C+':v>=0.43?'C':v>=0.36?'C-':v>=0.28?'D+':v>=0.2?'D':'F';
/* ---------- roster ---------- */
function dyPlayerFrom(p,dev){return{id:p.id,nm:p.name,pos:p.pos,num:p.num,yr:p.yr,st:p.stars,ovr:p.ovr,ht:p.ht,wt:p.wt,r:p.r,dev:dev,ps:{}}}
function dyRosterNew(ti,seed){const R=ftRoster(dyFT(ti),seed);const rng=mkRng(seed*7+3);const pl=R.players.map(p=>dyPlayerFrom(p,+(0.7+rng()*0.8).toFixed(2)));const d={pl,dep:{}};dyDepth(d);return d}
function dyDepth(ro){/* keep the user's order for players still here, then add the rest by OVR */const out={};for(const [pos] of FT_POS){const cur=(ro.dep&&ro.dep[pos]||[]).filter(id=>ro.pl.some(p=>p.id===id&&p.pos===pos));
  const rest=ro.pl.filter(p=>p.pos===pos&&!cur.includes(p.id)).sort((a,b)=>b.ovr-a.ovr).map(p=>p.id);out[pos]=cur.concat(rest)}ro.dep=out;return ro}
function dyAutoDepth(ro){ro.dep={};return dyDepth(ro)}
function dyStarters(ro){const by=id=>ro.pl.find(p=>p.id===id);const s=(pos,k)=>by(ro.dep[pos][k]||ro.dep[pos][0]);
 return [s('QB',0),s('RB',0),s('WR',0),s('WR',1),s('WR',2),s('TE',0)].concat([0,1,2,3,4].map(k=>s('OL',k))).concat([s('DE',0),s('DT',0),s('DT',1),s('DE',1),s('LB',0),s('LB',1),s('LB',2),s('CB',0),s('CB',1),s('S',0),s('S',1),s('K',0),s('P',0)]).filter(Boolean)}
function dyOvr(ro){const S=dyStarters(ro);return S.length?Math.round(S.reduce((a,p)=>a+p.ovr,0)/S.length):60}
function dyGameRo(ro,lk){const R={players:ro.pl.map(p=>({id:p.id,name:p.nm,pos:p.pos,num:p.num,ht:p.ht,wt:p.wt,r:p.r,ovr:p.ovr})),depth:ro.dep};const G=ftGameRoster(R);
 if(G&&lk)for(const e of [...G.o,...G.d,G.k,G.p])if(e&&lk[e.ftId])e.plk=Object.assign({},lk[e.ftId]);return G}
/* default appearance of a roster player (what the game shows when no custom look is saved) */
const DY_LKROLE={QB:'QB',RB:'RB',WR:'X',TE:'TE',OL:'LT',DE:'DEL',DT:'DTL',LB:'LBM',CB:'CBL',S:'FS',K:'K',P:'P'};
function dyLookOf(d,p){if(d.lk&&d.lk[p.id])return Object.assign({},d.lk[p.id]);try{return gearLook(d.ti,DY_LKROLE[p.pos]||'QB')}catch(e){return gearProspectLook('dy'+p.id)}}
/* recompute ratings after an OVR change, the same way ftRoster derives them */
/* per-player game stats for your team (cfg.hook.play): standouts progress right after the game */
function dyTrack(S){const g=S.g,pl=g.play,r=pl&&pl.res;if(!r||!pl.oP||pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg'||g.try)return;const ro=S.ro&&S.ro[0];if(!ro)return;const M=S.dyPS=S.dyPS||{};
 const id=(u,k)=>{const e=k!=null&&k>=0&&k<11&&ro[u]&&ro[u][k];return e?e.ftId:null};const add=(f,k,v)=>{if(f==null)return;const o=M[f]=M[f]||{y:0,td:0,tk:0,sk:0,int:0,rec:0};o[k]+=v};
 if(pl.o===0){if(pl.int!=null||r.ct!==0||r.c==null)return;const gain=Math.round(ylOf(S,0,r.z)-pl.los);const td=r.why==='td';const f=id('o',r.c);add(f,'y',gain);if(td)add(f,'td',1);
  if(pl.caught!=null){add(f,'rec',1);const q=id('o',0);if(q!=null&&q!==f){add(q,'y',gain*0.5);if(td)add(q,'td',1)}}}
 else if(pl.d===0){add(id('d',pl.tkBy),'tk',1);if(pl.sack!=null)add(id('d',pl.sack),'sk',1);if(pl.int!=null)add(id('d',pl.int),'int',1)}}
const dyGScore=o=>o.y/10+o.td*6+o.tk+o.sk*3+o.int*4+o.rec*0.5;
function dyStandouts(d,M){const L=[];if(!M)return L;for(const f in M){const p=d.ro.pl.find(x=>String(x.id)===String(f));if(!p)continue;const sc=dyGScore(M[f]);if(sc>=8)L.push({p,sc,o:M[f]})}
 L.sort((a,b)=>b.sc-a.sc);const out=[];for(const e of L.slice(0,3)){const p=e.p,o0=p.ovr;const up=e.sc>=16?2:1;p.ovr=clamp(p.ovr+up,40,99);dyRerate(p,p.ovr-o0);p.ssn=(p.ssn||0)+e.sc;
  let bo=0;if(p.bo!==d.yr&&(e.sc>=16||p.ssn>=45)){p.bo=d.yr;bo=1}const o=e.o;const line=[o.y>=1?Math.round(o.y)+' yds':'',o.td?o.td+' TD':'',o.rec?o.rec+' rec':'',o.tk?o.tk+' tkl':'',o.sk?o.sk+' sack'+(o.sk>1?'s':''):'',o.int?o.int+' INT':''].filter(Boolean).join(', ');
  out.push({nm:p.nm,num:p.num,pos:p.pos,o0,o1:p.ovr,bo,line})}return out}
function dyRerate(p,dOvr){if(!dOvr)return;const r=p.r;for(const k of FT_RK){if(k==='spd')r.spd=+(r.spd*(1+dOvr/300)).toFixed(2);else if(k==='acc')r.acc=+(r.acc*(1+dOvr/400)).toFixed(2);else r[k]=clamp(Math.round(r[k]+dOvr*0.65),15,99)}}
/* ---------- strength (sim) ---------- */
function dyStr(d,i){if(i===d.ti){const sk=d.coach.sk;const st=d.staff||{};return 72+0.7*(dyOvr(d.ro)-61.5)+(sk.off+sk.def)*0.25+((st.oc?st.oc.st:0)+(st.dc?st.dc.st:0))*0.18}
 const p=d.pres[i]||3;return 72+3*p+((d.var&&d.var[i])||0)}
function dySimScore(d,a,b,rng,neutral){const da=dyStr(d,a)-dyStr(d,b);const pts=adv=>{let x=0;for(let k=0;k<11;k++){const r=rng();const td=0.24+adv*0.012,fg=0.13;if(r<td){x+=rng()<0.06?8:7}else if(r<td+fg)x+=3}if(rng()<0.03)x+=2;return x};
 let x=pts(da+(neutral?0:1.2)),y=pts(-da);if(x===y){if(rng()<0.5+da*0.03)x+=3;else y+=3}return[x,y]}
/* ---------- schedule ---------- */
function dySchedule(d,rng){
 const weeks=Array.from({length:DY_REG},()=>[]),all=Array.from({length:FT_BASE},(_,i)=>i);
 const met=all.map(()=>new Set());
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list;
 }
 // Reserve rivalry week first. Smaller leagues play extra nonconference
 // games once they have exhausted their opponents. No school plays twice.
 for(let w=DY_REG-1;w>=0;w--){
  const pool=shuffle(all.slice()),games=weeks[w];
  while(pool.length){
   const a=pool.pop(),cf=dyConfOf(a);
   let best=-1,score=-1;
   for(let j=0;j<pool.length;j++){
    const b=pool[j];if(met[a].has(b))continue;
    const same=cf!=='ind'&&cf===dyConfOf(b);
    const value=(w===DY_REG-1&&ftTrophy(a,b)?10:0)+(same===(w>=4)?1:0);
    if(value>score){score=value;best=j}
   }
   let b;
   if(best>=0)b=pool.splice(best,1)[0];
   else{
    // Swap with an earlier pair if the last opponents have already met.
    const last=pool.pop(),pair=games.find(m=>!met[a].has(m.a)&&!met[last].has(m.b));
    b=pair.a;pair.a=last;
   }
   games.push(rng()<.5?{a,b,s:null}:{a:b,b:a,s:null});
  }
  for(const m of games){
   const {a,b}=m;met[a].add(b);met[b].add(a);
   if(dyConfOf(a)!=='ind'&&dyConfOf(a)===dyConfOf(b))m.cf=1;
   const tr=ftTrophy(a,b);
   if(tr){m.riv=1;m.tro=tr.trophy;m.rn=tr.name}
  }
 }
 return weeks;
}
/* ---------- recruits ---------- */
const DY_RPOS=[['QB',6],['RB',8],['WR',14],['TE',6],['OL',22],['DE',10],['DT',8],['LB',12],['CB',12],['S',8],['K',2],['P',1]];
function dyRecruits(d,rng,ranked=false){const rows=dyClass(d),L=[];const FN=FT_FN,LN=FT_LN;let id=0;
 for(const [pos,n] of (ranked?rows.map(row=>[({OT:"OL",IOL:"OL",Edge:"DE",DL:"DT",ATH:"WR"})[row[2]]||row[2],1]):DY_RPOS))for(let k=0;k<n;k++){const x=rng();const row=ranked&&rows[id];const st=row?(row[0]&&row[0]<=32?5:row[6]>=.89?4:3):x<0.04?5:x<0.2?4:x<0.55?3:x<0.85?2:1;const cf=FT_CONFS[Math.floor(rng()*FT_CONFS.length)].id;
  const mots=DY_MOT.map(m=>m[0]).sort(()=>rng()-0.5).slice(0,3);const nm=FN[Math.floor(rng()*FN.length)]+' '+LN[Math.floor(rng()*LN.length)];
  const sb=Math.round(50+st*4.6);const gs=(rng()+rng()+rng()-1.5)*2*2;const ovr=clamp(Math.round(sb+gs*2),42,88);const db=rng()<0.22?{k:mots[Math.floor(rng()*3)],g:rng()<0.5?'B':'C+'}:null;const cand=[];for(let t=0;t<40&&cand.length<5;t++){const j=Math.floor(rng()*FT_BASE);if(j===d.ti||cand.includes(j))continue;const p=d.pres[j]||3;if(st>=4&&p<3&&rng()<0.7)continue;if(st<=2&&p>=5&&rng()<0.7)continue;cand.push(j)}
  L.push({id:(row?'prep'+(26+d.yr)+'_':'r'+d.yr+'_')+(id++),...(row?{prep:id,rank:row[0]}:{}),nm:row?row[1]:nm,pos,st,ovr,cf,mot:mots,dev:+(0.7+rng()*0.9).toFixed(2),i:Math.round(rng()*12),riv:cand.map(j=>({t:j,i:Math.round(rng()*20)})),off:0,nil:0,cm:-1,bd:0,act:{},hard:0,sb,sc:0,db,dbR:0})}
 return L}

// Keep existing offers and IDs intact when loading an older Year 1 save.
function dyPrep(d){
 const rows=dyClass(d);
 if(!d.recP||d.signDone||!rows.length)return;
 const ids=new Set(d.recP.filter(r=>r.prep).map(r=>r.id));
 if(ids.size<rows.length)d.recP.push(...dyRecruits(d,mkRng(d.seed+27007),true).filter(r=>!ids.has(r.id)))
}
function dyNeed(d,pos){const n=d.ro.pl.filter(p=>p.pos===pos&&p.yr<4).length+d.recP.filter(r=>r.cm===d.ti&&r.pos===pos).length;const t=DY_TGT[pos]||4;return clamp(1-(n-t*0.6)/(t*0.8),0,1)}
/* how well my school fits a motivation (0..1) */
function dyFit(d,r,m){const p=d.pres[d.ti]||3;const H=d.hist;const last=H.length?H[H.length-1]:null;
 if(m==='pt')return clamp(0.15+dyNeed(d,r.pos)*0.85,0,1);
 if(m==='win'){const w=last?last.w/(last.w+last.l||1):0.35+p*0.08;const cur=d.rec[d.ti];const c=cur&&cur.w+cur.l?cur.w/(cur.w+cur.l):w;return clamp(w*0.5+c*0.5,0,1)}
 if(m==='prox'){const me=dyConfOf(d.ti);if(me===r.cf)return 0.95;const near={mag:['sat','brl','lst','clw'],sat:['mag','brl','cle'],brl:['sat','mag','lks','cle'],lks:['brl','bpr','cle'],bpr:['lks','lst','smt','clw'],lst:['bpr','mag','smt','clw'],smt:['pac','bpr','lst'],pac:['smt','clw'],cle:['lks','brl','sat'],clw:['mag','lst','bpr','pac']};return (near[me]||[]).includes(r.cf)?0.6:0.22}
 if(m==='pres')return clamp((p-1)/5,0.05,1);
 if(m==='nil'){const ask=dyAsk(r);return r.nil?clamp(0.3+0.7*r.nil/ask,0,1):clamp(0.12+p*0.04,0,1)}
 if(m==='coach')return clamp(0.3+d.coach.lvl*0.06+d.coach.sk.rec*0.06,0,1);
 if(m==='fac')return clamp(0.15+p*0.13+d.coach.sk.dev*0.03,0,1);return 0.5}
function dyPitch(d,r){let s=0,w=0;r.mot.forEach((m,k)=>{const wt=[1.5,1.1,0.8][k];s+=dyFit(d,r,m)*wt;w+=wt});return s/w}
function dyHours(d){return Math.round((300+100*(d.pres[d.ti]||3))*(1+d.coach.sk.rec*0.05)*(d.w===0&&d.ph!=='off'?1.25:1))}
/* recruiting helpers: NIL expectation, scouting, dealbreakers, funnel */
function dyAsk(r){return Math.round(DY_ASK[r.st]*(r.pos==='QB'?1.6:r.pos==='OL'||r.pos==='DE'?1.2:1))}
const dySc=r=>r.sb==null?3:(r.sc|0);
function dyROvr(r){const sc=dySc(r);if(sc>=3){const dv=r.sb==null?0:r.ovr-r.sb;return{t:''+r.ovr,tag:dv>=5?'GEM':dv<=-5?'BUST':''}}const est=Math.round(r.sb+(r.ovr-r.sb)*sc/3),w=[8,6,3][sc];return{t:(est-w)+'-'+(est+w),tag:''}}
function dyDbOk(d,r){return !r.db||DY_GI.indexOf(dyGrade(dyFit(d,r,r.db.k)))>=DY_GI.indexOf(r.db.g)}
const dyCap=(d,r)=>dyDbOk(d,r)?100:40;
const dySg=r=>!!(r.sg||r.hard);
function dyFunN(d){return d.ph==='off'?3:d.w>=7?3:d.w>=4?5:0}
function dyFunTxt(d,r){if(dySg(r))return 'SIGNED';if(r.cm>=0)return 'VERBAL';const n=dyFunN(d);return n?'TOP '+n:'OPEN'}
function dyActCost(d,r,a){const A=DY_ACT[a];if(a==='scout')return 10*(dySc(r)+1);if(a==='visit'){const f=dyFit(d,r,'prox');return f>=0.9?15:f>=0.5?27:45}return A[1]}
function dyNilEff(r,x){const e=dyAsk(r);if(!x)return 0;if(x<0.5*e-0.5)return -5;return 20*clamp(x/e-0.7,-0.5,1.3)}
function dyNilBudget(d){const p=clamp(d.pres[d.ti]||3,1,6);const h=d.hist&&d.hist[d.hist.length-1];const boost=h&&h.ti===d.ti&&h.w>=10?1.1:1;return Math.round(1500*DY_PM[p-1]*(1+d.coach.sk.rec*0.05)*boost)}
/* roster NIL and transfer risk */
function dyNilAsk(p){const a=p.ovr>=85?120:p.ovr>=80?60:p.ovr>=75?25:p.ovr>=72?10:0;return Math.round(a*(p.pos==='QB'?1.6:1))}
function dyRisk(){return 0}
function dyPay(d,p){const ask=dyNilAsk(p);if(!ask)return 'He is not asking for NIL money.';if(p.nilP)return '';if(dyNilUsed(d)+ask>d.nilB)return 'Over your NIL budget ('+dyMoney(d.nilB)+').';p.nilP=ask;return ''}
function dyDoAct(d,r,a,cat){const A=DY_ACT[a];if(!A)return 'Unknown action.';if(r.cm>=0&&r.cm!==d.ti&&dySg(r))return 'This recruit has signed elsewhere.';if(r.cut)return 'He dropped you from his list.';if(dySg(r)&&r.cm===d.ti)return 'He has signed with you.';
 const cost=dyActCost(d,r,a);if(d.hrs<cost)return 'Not enough hours left this week.';
 if(a==='scout'){if(dySc(r)>=3)return 'Already fully scouted.'}else if(r.act[a+'w']===d.w)return 'Already done this week.';
 if(a==='visit'){if(r.act.visit)return 'Only one campus visit per recruit each season.';const vn=d.vis&&d.vis.w===d.w&&d.vis.yr===d.yr?d.vis.n:0;if(vn>=4)return 'Four campus visits a week is the limit.';d.vis={w:d.w,yr:d.yr,n:vn+1}}
 const mult=(1.25-r.st*0.12)*(1+d.coach.sk.rec*0.05)*(r.off?1:0.8);let g=0;const rng=mkRng(d.seed+d.w*97+d.yr*13+Math.round(r.i*7)+r.nm.length);
 if(a==='scout'){r.sc=dySc(r)+1;if(r.sc>=2)r.dbR=1}
 else if(a==='dm'||a==='fam'){g=A[2]*(0.6+dyPitch(d,r)*0.8)*mult;if(a==='fam')r.dbR=1}
 else if(a==='soft'||a==='hard'){const k=cat||r.mot[0];const cf=[1,0.7,0.4][r.mot.indexOf(k)]||0;g=cf?A[2]*cf*DY_GM[dyGrade(dyFit(d,r,k))]*mult:(a==='soft'?-1:-6);r.lp=k}
 else if(a==='visit'){const cats=DY_MOT.map(m=>m[0]).sort(()=>rng()-0.5).slice(0,3);const L=d.log&&d.log[d.log.length-1];const won=d.recs&&d.recs.streak>0;const rk=d.rank&&d.rank.indexOf(d.ti)>=0&&d.rank.indexOf(d.ti)<25;
  const vs=cats.reduce((s,k)=>s+DY_GM[dyGrade(dyFit(d,r,k))],0)/3+(won?0.2:-0.1)+(rk?0.15:0);g=A[2]*vs*mult;r.act.visit=1;r.vs=+vs.toFixed(2)}
 r.i=clamp(r.i+g,0,Math.max(dyCap(d,r),Math.min(r.i,100)));if(a!=='scout')r.act[a+'w']=d.w;d.hrs-=cost;return ''}
function dyOffer(d,r){if(r.off)return '';if(d.recP.filter(x=>x.off).length>=25)return 'You can have 25 scholarship offers out at a time.';r.off=1;r.i=clamp(r.i+4,0,100);return ''}
function dyNil(d,r,lv){/* lv 0..4: none, 50%, 100%, 150%, 200% of what he expects */if(r.cut)return 'He dropped you from his list.';const amt=Math.round(dyAsk(r)*[0,0.5,1,1.5,2][lv]);const used=dyNilUsed(d)-r.nil;if(used+amt>d.nilB)return 'Over your NIL budget ('+dyMoney(d.nilB)+').';
 const e=dyNilEff(r,amt);r.i=clamp(r.i+e-(r.nilE||0),0,Math.max(dyCap(d,r),Math.min(r.i,100)));r.nilE=e;r.nil=amt;return ''}
const dyNilUsed=d=>d.recP.reduce((a,r)=>a+(r.cm===d.ti||r.cm<0&&r.off?r.nil:0),0)+d.ro.pl.reduce((a,p)=>a+(p.nilP|0),0);
/* end of a recruiting week: rivals push, commits happen */
function dyRecWeek(d,rng){const news=[];const N=dyFunN(d);const me=d.ti;const cared=r=>r.off||r.i>=25;
 for(const r of d.recP){if(dySg(r))continue;
  for(const v of r.riv){if(v.cut)continue;const p=d.pres[v.t]||3;v.i=clamp(v.i+(2+rng()*6)*(0.6+p*0.13)*(1.2-r.st*0.08),0,100)}
  /* passive pull: prestige, an offer, in-region, a win streak */if(!r.cut){const pas=0.8*((d.pres[me]||3)-3)+(r.off?2:0)+(dyConfOf(me)===r.cf?2:0)+Math.min(3,(d.recs&&d.recs.streak)|0)*0.5;r.i=clamp(r.i+pas,0,Math.max(dyCap(d,r),Math.min(r.i,100)))}
  r.riv.sort((a,b)=>b.i-a.i);
  /* the funnel: OPEN -> TOP 5 (week 5) -> TOP 3 (week 8); a dealbreaker keeps you out of his top 3 */
  const L=[{t:me,i:r.cut?-1:dyDbOk(d,r)?r.i:Math.min(r.i,40),me:1}].concat(r.riv.filter(v=>!v.cut)).sort((a,b)=>b.i-a.i);
  if(N&&L.length>N)for(const x of L.slice(N)){if(x.t===r.cm)continue;if(x.me){if(!r.cut){r.cut=1;if(cared(r))news.push({t:'cut',r:r.id})}}else{const v=r.riv.find(q=>q.t===x.t);if(v)v.cut=1}}
  const R=L.filter(x=>!(x.me&&r.cut)&&!(!x.me&&(r.riv.find(q=>q.t===x.t)||{}).cut));const b=R[0],s2=R[1];const okMe=r.off&&dyDbOk(d,r)&&!r.cut;
  if(r.cm<0){/* verbal: interest 85+ and a 15-point lead */if(b&&b.i>=85&&(!s2||b.i>=s2.i+15)&&(!b.me||okMe)){r.cm=b.t;if(b.me||cared(r))news.push({t:b.me?'cm':'lost',r:r.id,to:b.t})}}
  else{/* a verbal can flip if someone gets within 5 */const cur=r.cm===me?r.i:(r.riv.find(v=>v.t===r.cm)||{i:0}).i;const ch=R.find(x=>x.t!==r.cm);
   if(ch&&ch.i>=cur-5&&rng()<0.1&&(!ch.me||okMe)){const was=r.cm;r.cm=ch.t;if(ch.me||was===me)news.push({t:ch.me?'cm':'flip',r:r.id,to:ch.t})}}
  /* early signing period at the end of the regular season */
  if(r.cm>=0&&!r.esp&&d.w>=DY_REG-1){r.esp=1;if(rng()<0.8){r.sg=1;if(r.cm===me)news.push({t:'sign',r:r.id})}}}
 d.hrs=dyHours(d);return news}
/* ---------- season ---------- */
function dyNew(o){const seed=o.seed||((Math.random()*1e9)|0)+1;const rng=mkRng(seed);const pres={};for(let i=0;i<FT_BASE;i++)pres[i]=dyFT(i).prestige;
 const d={v:1,seed,yr:1,ti:o.ti,diff:o.diff!=null?o.diff:1,q:o.q||2,pres,var:{},coach:{nm:o.nm||'Coach',lvl:1,xp:0,sp:1,sk:{rec:0,off:0,def:0,dev:0},sec:60,jobs:[{ti:o.ti,y0:1}]},staff:{oc:null,dc:null},
  nT:FT_BASE,ftv:FT_TV,ro:dyRosterNew(o.ti,seed),hist:[],recs:{gw:0,gl:0,titles:0,ctitles:0,bowls:0,best:null,maxPts:0,streak:0,bestStreak:0,gh:[]},ps:{},news:[],ph:'reg',os:0,sl:null};
 dySeason(d);return d}
function dySeason(d){const rng=mkRng(d.seed+d.yr*7919);for(let i=0;i<FT_BASE;i++)d.var[i]=+((rng()-0.5)*6).toFixed(2);
 d.sch=dySchedule(d,rng);d.w=0;d.rec={};for(let i=0;i<FT_BASE;i++)d.rec[i]={w:0,l:0,cw:0,cl:0,pf:0,pa:0};d.ccg=null;d.po=null;d.bowls=null;d.champ=null;d.ph='reg';d.os=0;
 d.nilB=dyNilBudget(d);for(const p of d.ro.pl)p.nilP=0;d.goals=dyGoals(d,rng);
 d.recP=dyRecruits(d,rng);dyPrep(d);d.rcN=[];d.hrs=dyHours(d);d.board=[];d.feat=dyFeatured(d);d.ps={};d.awards=null;d.sl=null;d.pre=dyRank(d).slice(0,25);d.rank=d.pre.slice();d.log=[];return d}
/* recruits live in d.recP; the board (ids) in d.board; d.rec is the standings table */
function dyFeatured(d){/* the players the awards race follows: QB, RB, WR, a defender per team (synthetic for CPU teams, real for mine) */const F={};
 for(let i=0;i<FT_BASE;i++){if(i===d.ti){const by=id=>d.ro.pl.find(p=>p.id===id);const pick=pos=>by(d.ro.dep[pos][0]);const def=['LB','DE','CB','S'].map(pick).filter(Boolean).sort((a,b)=>b.ovr-a.ovr)[0];
   F[i]=[['QB',pick('QB')],['RB',pick('RB')],['WR',pick('WR')],['DEF',def]].map(([k,p])=>p?{k,id:p.id,nm:p.nm,ovr:p.ovr,pos:p.pos}:null).filter(Boolean)}
  else{const R=ftRoster(dyFT(i),d.seed+d.yr);const top=pos=>R.players.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr)[0];const def=['LB','DE','CB','S'].map(top).sort((a,b)=>b.ovr-a.ovr)[0];
   F[i]=[['QB',top('QB')],['RB',top('RB')],['WR',top('WR')],['DEF',def]].map(([k,p])=>({k,id:p.id,nm:p.name,ovr:p.ovr,pos:p.pos}))}}return F}
function dyStatGame(d,i,pts,won,rng,box){/* box = real team stats for my played games */const F=d.feat[i];if(!F)return;for(const f of F){const s=d.ps[f.id]||(d.ps[f.id]={g:0,y:0,td:0,tk:0,sk:0,int:0,w:0,t:i});s.g++;if(won)s.w++;const q=(f.ovr-70)/20;
  if(f.k==='QB'){s.y+=box?box.py:Math.round(170+q*90+(rng()-0.5)*120);s.td+=box?Math.round(pts/7*0.6):Math.max(0,Math.round(pts/7*0.62+(rng()-0.5)*1.4))}
  else if(f.k==='RB'){s.y+=box?Math.round(box.ry*0.65):Math.round(70+q*55+(rng()-0.5)*70);s.td+=Math.max(0,Math.round(pts/7*0.3+(rng()-0.5)))}
  else if(f.k==='WR'){s.y+=box?Math.round(box.py*0.42):Math.round(62+q*45+(rng()-0.5)*60);s.td+=Math.max(0,Math.round(pts/7*0.25+(rng()-0.5)))}
  else{s.tk+=Math.round(5+q*3+rng()*4);if(rng()<0.35+q*0.2)s.sk++;if(rng()<0.12+q*0.1)s.int++}}}
function dyRecord(d,m,neutralCC){const A=d.rec[m.a],B=d.rec[m.b];const [x,y]=m.s;A.pf+=x;A.pa+=y;B.pf+=y;B.pa+=x;if(x>y){A.w++;B.l++;if(m.cf){A.cw++;B.cl++}}else{B.w++;A.l++;if(m.cf){B.cw++;A.cl++}}}
function dyGames(d){/* games of the current phase */if(d.w<DY_REG)return d.sch[d.w];if(d.w===DY_REG)return d.ccg||[];if(d.w===12)return (d.po&&d.po.r1||[]).concat(d.bowls||[]);if(d.w===13)return d.po.qf;if(d.w===14)return d.po.sf;if(d.w===15)return d.po.f;return[]}
function dyMine(d){if(d.ph!=='reg')return null;return dyGames(d).find(m=>!m.s&&(m.a===d.ti||m.b===d.ti))||null}
function dyConfTable(d,cf){return dyConfTeams(cf).sort((x,y)=>{const X=d.rec[x],Y=d.rec[y];return Y.cw/Math.max(1,Y.cw+Y.cl)-X.cw/Math.max(1,X.cw+X.cl)||(Y.w-Y.l)-(X.w-X.l)||(Y.pf-Y.pa)-(X.pf-X.pa)||dyStr(d,y)-dyStr(d,x)})}
function dyRank(d){/* poll: record, margin, schedule, a little program reputation */const sc={};for(let i=0;i<FT_BASE;i++){const r=d.rec[i];const g=r.w+r.l;let sos=0,n=0;
  for(let k=0;k<Math.min(d.w,DY_REG);k++){const m=d.sch[k].find(x=>x.a===i||x.b===i);if(m&&m.s){const o=m.a===i?m.b:m.a;const R=d.rec[o];sos+=(R.w+1)/(R.w+R.l+2);n++}}
  sc[i]=(g?(r.w-r.l)*4.2+(r.pf-r.pa)/g*0.12+(n?sos/n:0.5)*9:0)+dyStr(d,i)*(g?0.25:1)+(d.pres[i]||3)*(g>4?0.5:1.5)+(d.ccg&&d.ccg.some(m=>m.s&&((m.a===i&&m.s[0]>m.s[1])||(m.b===i&&m.s[1]>m.s[0])))?3:0)}
 const L=[];for(let i=0;i<FT_BASE;i++)L.push(i);return L.sort((a,b)=>sc[b]-sc[a])}
const dyWin=m=>m.s[0]>m.s[1]?m.a:m.b,dyLose=m=>m.s[0]>m.s[1]?m.b:m.a;
function dyPlaySim(d,m,rng){m.s=dySimScore(d,m.a,m.b,rng,!!m.neu);dyAfterResult(d,m,null,rng)}
function dyAfterResult(d,m,box,rng){if(d.w<DY_REG)dyRecord(d,m);else{const A=d.rec[m.a],B=d.rec[m.b];if(m.s[0]>m.s[1]){A.w++;B.l++}else{B.w++;A.l++}A.pf+=m.s[0];A.pa+=m.s[1];B.pf+=m.s[1];B.pa+=m.s[0]}
 dyStatGame(d,m.a,m.s[0],m.s[0]>m.s[1],rng,m.a===d.ti?box:null);dyStatGame(d,m.b,m.s[1],m.s[1]>m.s[0],rng,m.b===d.ti?box:null);
 if(m.a===d.ti||m.b===d.ti){const me=m.a===d.ti;const my=me?m.s[0]:m.s[1],th=me?m.s[1]:m.s[0];const won=my>th;const R=d.recs;if(won){R.gw++;R.streak++;R.bestStreak=Math.max(R.bestStreak,R.streak);R.ls=0}else{R.gl++;R.streak=0;R.ls=(R.ls|0)+1;if(R.ls===3)d.coach.sec=clamp(d.coach.sec-5,0,100)}R.maxPts=Math.max(R.maxPts,my);
  d.log.push({w:d.w,o:me?m.b:m.a,my,th,riv:m.riv?1:0,tro:m.tro||'',k:m.k||''});d.coach.xp+=won?60:15;if(m.riv)d.coach.sec=clamp(d.coach.sec+(won?4:-4),0,100);dyLevel(d)}}
function dyLevel(d){const C=d.coach;let need=C.lvl*900;while(C.xp>=need){C.xp-=need;C.lvl++;C.sp+=2;need=C.lvl*900;d.news.unshift({t:'lvl',l:C.lvl})}}
/* finish the current phase: sim every unplayed game, then advance */
function dyAdvance(d){if(d.ph!=='reg')return;const rng=mkRng(d.seed+d.yr*131+d.w*977+5);for(const m of dyGames(d))if(!m.s)dyPlaySim(d,m,rng);
 const news=dyRecWeek(d,rng);d.rcN=news.concat(d.rcN||[]).slice(0,30);
 if(d.w===DY_REG){/* champions crowned */d.cch={};for(const m of d.ccg)d.cch[m.cf]=dyWin(m)}
 if(d.w===12){for(const m of d.po.r1)m.w=dyWin(m);const r1=d.po.r1.map(dyWin);const s=d.po.seeds;d.po.qf=[[s[0],r1[3]],[s[1],r1[2]],[s[2],r1[1]],[s[3],r1[0]]].map((x,k)=>({a:x[0],b:x[1],s:null,k:DY_QF[k],neu:1}))}
 else if(d.w===13){const w=d.po.qf.map(dyWin);d.po.sf=[{a:w[0],b:w[3],s:null,k:DY_SF[0],neu:1},{a:w[1],b:w[2],s:null,k:DY_SF[1],neu:1}]}
 else if(d.w===14){const w=d.po.sf.map(dyWin);d.po.f=[{a:w[0],b:w[1],s:null,k:DY_FIN,neu:1}]}
 else if(d.w===15){d.champ=dyWin(d.po.f[0]);d.w++;d.rank=dyRank(d).slice(0,25);dySeasonEnd(d);return}
 d.w++;
 if(d.w===DY_REG){/* conference championships: top two by conference record */d.ccg=FT_CONFS.filter(c=>c.id!=="ind"&&dyConfTeams(c.id).length>1).map(c=>{const t=dyConfTable(d,c.id);return{a:t[0],b:t[1],s:null,cf:c.id,k:c.n+' Championship',neu:1}})}
 if(d.w===12){/* 12-team playoff: top 4 ranked conference champions get byes, 5th-best champion is guaranteed in, the rest at-large */const rk=dyRank(d);d.rank=rk.slice(0,25);const ch=Object.values(d.cch);const chR=ch.sort((a,b)=>rk.indexOf(a)-rk.indexOf(b));
  const byes=chR.slice(0,4);const auto=chR[4];const rest=rk.filter(i=>!byes.includes(i)&&i!==auto).slice(0,7);const other=rest.concat([auto]).sort((a,b)=>rk.indexOf(a)-rk.indexOf(b));const seeds=byes.concat(other);
  d.po={seeds,r1:[[4,11],[5,10],[6,9],[7,8]].map(([x,y])=>({a:seeds[x],b:seeds[y],s:null,k:'First Round',po:1}))};
  /* bowls: next-best teams with 6+ wins, paired by rank */const el=rk.filter(i=>!seeds.includes(i)&&d.rec[i].w>=6);const B=[];for(let k=0;k+1<el.length&&B.length<DY_BOWLS.length;k+=2)B.push({a:el[k],b:el[k+1],s:null,k:DY_BOWLS[B.length],bowl:1,neu:1});d.bowls=B}
 if(d.w<12)d.rank=dyRank(d).slice(0,25)}
function dyPlayed(d,sc,box){/* sc = [my score, their score] from a real game */const m=dyMine(d);if(!m)return;const me=m.a===d.ti;m.s=me?[sc[0],sc[1]]:[sc[1],sc[0]];m.me=1;dyAfterResult(d,m,box,mkRng(d.seed+d.w*41+d.yr));dyAdvance(d);dySave(d)}
function dyStage(d){if(d.ph==='off')return 'Offseason';return DY_PH[Math.min(d.w,DY_PH.length-1)]||'Season over'}
function dyMyStatus(d){/* where my season stands after the regular season */if(d.w<DY_REG)return '';const me=d.ti;if(d.po&&d.po.seeds.includes(me)){const lost=['r1','qf','sf','f'].some(k=>(d.po[k]||[]).some(m=>m.s&&dyLose(m)===me));return lost?'out':'alive'}if(d.bowls&&d.bowls.some(m=>m.a===me||m.b===me))return 'bowl';return 'done'}
/* ---------- season end: awards, prestige, job security ---------- */
const DY_AW=[['gh','Golden Helmet Trophy','Player of the year'],['qb','Silver Arm Award','Best quarterback'],['rb','Iron Legs Award','Best running back'],['wr','Sure Hands Award','Best receiver'],['df','Brick Wall Award','Best defender'],['coy','Clipboard Award','Coach of the year']];
function dyAwardsCalc(d){const S=[];for(const id in d.ps){const s=d.ps[id];const F=(d.feat[s.t]||[]).find(f=>f.id===id);if(!F)continue;let v;
  if(F.k==='QB')v=s.y/26+s.td*5+s.w*3;else if(F.k==='RB')v=s.y/13+s.td*6+s.w*2.5;else if(F.k==='WR')v=s.y/13+s.td*6+s.w*2.5;else v=(s.tk*0.9+s.sk*5+s.int*8)*1.15+s.w*2.5;S.push({id,k:F.k,nm:F.nm,pos:F.pos,t:s.t,v,s})}
 S.sort((a,b)=>b.v-a.v);const best=k=>S.filter(x=>x.k===k);const fin=S.slice(0,4);
 const pre=d.pre||[];let coy=null,cv=-99;for(let i=0;i<FT_BASE;i++){const r=d.rec[i];const exp=3+(d.pres[i]||3)*1.3;const v=r.w-exp+(d.champ===i?4:0);if(v>cv){cv=v;coy=i}}
 const AA={};AA.QB=best('QB').slice(0,1);AA.RB=best('RB').slice(0,2);AA.WR=best('WR').slice(0,3);AA.DEF=best('DEF').slice(0,4);
 return{fin,gh:fin[0],qb:best('QB')[0],rb:best('RB')[0],wr:best('WR')[0],df:best('DEF')[0],coy,aa:AA}}
function dySeasonEnd(d){const me=d.ti,r=d.rec[me];d.awards=dyAwardsCalc(d);const rk=d.rank.indexOf(me);const cf=d.cch&&Object.entries(d.cch).find(([k,v])=>v===me);const st=dyMyStatus(d);
 const bowl=d.bowls&&d.bowls.find(m=>m.a===me||m.b===me);const poRes=d.po.seeds.includes(me)?(d.champ===me?'National champions':['f','sf','qf','r1'].map(k=>(d.po[k]||[]).find(m=>m.s&&dyLose(m)===me)).filter(Boolean).map(m=>'Lost in the '+m.k)[0]||''):'';
 const h={yr:d.yr,ti:me,w:r.w,l:r.l,cw:r.cw,cl:r.cl,rk:rk>=0?rk+1:0,pres:d.pres[me],cf:cf?1:0,bowl:bowl?(bowl.k+(bowl.s?(dyWin(bowl)===me?' (W)':' (L)'):'')):'',po:poRes,champ:d.champ===me?1:0,nc:d.champ,gh:d.awards.gh?{nm:d.awards.gh.nm,t:d.awards.gh.t}:null,ovr:dyOvr(d.ro),cls:0};
 d.hist.push(h);const R=d.recs;if(h.champ)R.titles++;if(h.cf)R.ctitles++;if(bowl&&bowl.s&&dyWin(bowl)===me)R.bowls++;if(!R.best||h.w>R.best.w)R.best={yr:h.yr,w:h.w,l:h.l};if(d.awards.gh&&d.awards.gh.t===me)R.gh.push({yr:d.yr,nm:d.awards.gh.nm});
 /* coach XP + job security */const exp=3+(d.pres[me]||3)*1.2;const C=d.coach;C.xp+=(cf?300:0)+(h.champ?800:0)+(poRes&&!h.champ?150:0)+(rk>=0&&rk<10?150:0);dyLevel(d);
 const G=d.goals||dyGoals(d,mkRng(d.seed+d.yr));const ph0=d.ph;d.ph='off';const met=G.map(g=>dyGoalSt(d,g)===1);d.ph=ph0;const pat=(1.3-0.1*(d.pres[me]||3))*(d.yr===(C.jobs&&C.jobs.length?C.jobs[C.jobs.length-1].y0:1)?0.6:1);
 const dS=Math.round(met.reduce((s,m)=>s+(m?12:-15),0)*pat+(h.champ?10:0)+(cf?4:0));C.sec=clamp(C.sec+dS,0,100);h.dS=dS;h.sec=C.sec;h.goals=G.map((g,i)=>({tx:g.tx,ok:met[i]}));
 /* prestige moves for every program */d.presD={};for(let i=0;i<FT_BASE;i++){const q=d.rec[i];const e=3+(d.pres[i]||3)*1.2;let v=q.w-e+(d.champ===i?4:0)+(d.cch&&Object.values(d.cch).includes(i)?1.5:0)+(d.rank.indexOf(i)>=0&&d.rank.indexOf(i)<10?1:0);
  const rng=mkRng(d.seed+i*31+d.yr);const p0=d.pres[i];if(v>=3.2&&p0<6&&rng()<0.75)d.pres[i]++;else if(v<=-3.2&&p0>1&&rng()<0.75)d.pres[i]--;if(d.pres[i]!==p0)d.presD[i]=d.pres[i]-p0}
 d.ph='off';d.os=0;d.offers=dyJobOffers(d);d.fired=C.sec<20&&dyTenure(d)>=3?1:0}
function dyJobOffers(d){/* hot coaches get calls from bigger programs; fired coaches get offers from smaller ones */const me=d.ti,p=d.pres[me],C=d.coach;const rng=mkRng(d.seed+d.yr*17);const L=[];
 const fired=C.sec<20&&dyTenure(d)>=3;const h=d.hist[d.hist.length-1];const hot=!fired&&h&&(h.w>=10||h.champ||h.w-(3+p*1.2)>=3);if(!fired&&!hot)return[];
 const pool=[];for(let i=0;i<FT_BASE;i++){if(i===me)continue;const q=d.pres[i];if(fired?(q<=Math.max(2,p-1)):(q>=p&&q<=p+2))pool.push(i)}pool.sort(()=>rng()-0.5);return pool.slice(0,3)}
/* ---------- offseason ---------- */
const DY_OS=[['awards','Awards night'],['grad','Graduation & draft'],['portal','Transfer portal'],['sign','Signing day'],['prog','Player progression'],['staff','Coach & staff'],['next','Next season']];
function dyGrad(d){
 if(d.gradDone)return d.gradDone;
 const sr=[],dr=[];
 d.ro.pl=d.ro.pl.filter(p=>{
  if(p.yr<4)return true;
  if(p.ovr>=86)dr.push([p.nm,p.pos,p.ovr,['1st','2nd','3rd'][clamp(Math.floor((92-p.ovr)/3),0,2)]+' round']);
  else sr.push([p.nm,p.pos,p.ovr]);
  return false
 });
 dyDepth(d.ro);
 return d.gradDone={sr,dr}
}
function dyPortal(d){/* Incoming transfers only */if(d.portal)return d.portal;const rng=mkRng(d.seed+d.yr*61);const left=[];
 dyDepth(d.ro);const pool=[];const FN=FT_FN,LN=FT_LN;for(let k=0;k<24;k++){const pos=FT_POS[Math.floor(rng()*10)][0];const ovr=Math.round(66+rng()*20);const from=Math.floor(rng()*FT_BASE);if(from===d.ti)continue;
  pool.push({id:'pt'+d.yr+'_'+k,nm:FN[Math.floor(rng()*FN.length)]+' '+LN[Math.floor(rng()*LN.length)],pos,ovr,yr:2+Math.floor(rng()*2),from,ask:Math.round((ovr-60)*(ovr-60)*0.9),wantP:clamp(Math.round((ovr-62)/4.5),1,6),st:0})}
 pool.sort((a,b)=>b.ovr-a.ovr);d.portal={left,pool,adds:0};return d.portal}
function dyPortalTry(d,id){const P=d.portal;const x=P.pool.find(q=>q.id===id);if(!x||x.st)return '';if(P.adds>=4)return 'Portal limit: 4 transfers a year.';const nilLeft=d.nilB-dyNilUsed(d)-(P.spent||0);
 const p=d.pres[d.ti];const ch=clamp(0.35+(p-x.wantP)*0.2+(nilLeft>=x.ask?0.25:-0.15)+d.coach.sk.rec*0.04,0.05,0.95);const rng=mkRng(d.seed+d.yr*7+id.length*13+P.adds*101+(P.tries=(P.tries||0)+1));
 if(rng()<ch){x.st=1;P.adds++;if(nilLeft>=x.ask)P.spent=(P.spent||0)+x.ask;const R=ftGeneratedRoster(dyFT(d.ti),d.seed+d.yr*3+P.adds);const base=R.players.find(q=>q.pos===x.pos)||R.players[0];
  const pl=dyPlayerFrom(Object.assign({},base,{id:x.id,name:x.nm,yr:x.yr,stars:3,ovr:x.ovr,num:base.num,r:JSON.parse(JSON.stringify(base.r))}),1);dyRerate(pl,x.ovr-base.ovr);d.ro.pl.push(pl);dyDepth(d.ro);return 'ok'}
 x.st=-1;return 'no'}
function dySign(d){/* signing day: uncommitted recruits pick, soft commits can flip; my class joins the roster */if(d.signDone)return d.signDone;const rng=mkRng(d.seed+d.yr*71);const res={signed:[],lost:[],flip:[]};
 for(const r of d.recP){if(r.cm<0){const top=r.riv.filter(v=>!v.cut).sort((a,b)=>b.i-a.i)[0]||r.riv.slice().sort((a,b)=>b.i-a.i)[0];if(r.off&&!r.cut&&dyDbOk(d,r)&&r.i>=48&&(!top||r.i>=top.i-4+dyPitch(d,r)*10)){r.cm=d.ti}else if(top)r.cm=top.t;if(r.off&&r.cm!==d.ti&&r.i>=30)res.lost.push([r.nm,r.pos,r.st,r.cm])}
  else if(r.cm===d.ti&&!dySg(r)){const top=r.riv.slice().sort((a,b)=>b.i-a.i)[0];if(top&&top.i>r.i+12&&rng()<0.4){r.cm=top.t;res.flip.push([r.nm,r.pos,r.st,top.t])}}
  if(r.cm===d.ti)res.signed.push(r)}
 const R=ftGeneratedRoster(dyFT(d.ti),d.seed+d.yr*5);for(const r of res.signed){const base=R.players.filter(p=>p.pos===r.pos)[0]||R.players[0];const used=new Set(d.ro.pl.map(p=>p.num));let num=base.num;let g=0;while(used.has(num)&&g++<99)num=(num%99)+1;
  const pl=dyPlayerFrom(Object.assign({},base,{id:r.id,name:r.nm,yr:1,stars:r.st,ovr:r.ovr,num,r:JSON.parse(JSON.stringify(base.r))}),r.dev);dyRerate(pl,r.ovr-base.ovr);pl.fr=1;d.ro.pl.push(pl)}
 res.walk=dyFill(d);dyDepth(d.ro);const pts=res.signed.reduce((a,r)=>a+[0,1,3,7,14,24][r.st],0);let better=0;for(let i=0;i<FT_BASE;i++){if(i===d.ti)continue;const v=(d.pres[i]||3)*22+mkRng(d.seed+i*3+d.yr)()*40-4;if(v>pts)better++}
 res.rank=better+1;res.pts=pts;res.signed=res.signed.map(r=>[r.nm,r.pos,r.st,r.ovr]);d.hist[d.hist.length-1].cls=res.rank;d.coach.xp+=Math.max(0,(40-res.rank)*12);dyLevel(d);d.signDone=res;return res}
function dyFill(d){/* walk-ons keep every position group playable */const R=ftGeneratedRoster(dyFT(d.ti),d.seed+d.yr*9+1);let n=0;const used=new Set(d.ro.pl.map(p=>p.num));
 for(const [pos,t] of FT_POS){let have=d.ro.pl.filter(p=>p.pos===pos).length;const want=Math.max(pos==='K'||pos==='P'?1:2,Math.round(t*0.8));const src=R.players.filter(p=>p.pos===pos).sort((a,b)=>a.ovr-b.ovr);let k=0;
  while(have<want&&k<src.length){const b=src[k++];let num=b.num,g=0;while(used.has(num)&&g++<99)num=(num%99)+1;used.add(num);const o=clamp(Math.round(48+Math.random()*8),40,60);const pl=dyPlayerFrom(Object.assign({},b,{id:'w'+d.yr+'_'+pos+k,yr:1,stars:1,ovr:o,num,r:JSON.parse(JSON.stringify(b.r))}),0.8);dyRerate(pl,o-b.ovr);pl.wo=1;d.ro.pl.push(pl);have++;n++}}return n}
function dyProg(d){if(d.progDone)return d.progDone;const rng=mkRng(d.seed+d.yr*83);const sk=d.coach.sk,st=d.staff;const up=[];
 for(const p of d.ro.pl){const g=DY_GROUP[p.pos];const base=[0,4.2,3.2,2.2,1.2][p.yr]||1;const stf=g==='off'?(st.oc?st.oc.st:0):(st.dc?st.dc.st:0);
  const mult=p.dev*(1+sk.dev*0.08+(g==='off'?sk.off:sk.def)*0.05+stf*0.03);if(p.pot==null)p.pot=clamp(p.ovr+Math.round(p.dev*14),55,99);let dv=base*mult+(rng()-0.4)*2.4+Math.min(3,Math.floor((p.ssn||0)/30));p.ssn=0;if(dv>0){dv*=(d.prg||1);if(p.ovr>=80)dv*=clamp(1-(p.ovr-80)/30,0.3,1)}dv=Math.round(dv);const o0=p.ovr;p.ovr=clamp(Math.min(p.ovr+dv,Math.max(p.pot,p.ovr)),40,99);dyRerate(p,p.ovr-o0);if(!p.fr)p.yr++;delete p.fr;up.push([p.nm,p.pos,o0,p.ovr])}
 dyDepth(d.ro);up.sort((a,b)=>(b[3]-b[2])-(a[3]-a[2]));d.progDone={top:up.slice(0,10),ovr:dyOvr(d.ro)};return d.progDone}
function dyStaffPool(d){if(d.staffPool)return d.staffPool;const rng=mkRng(d.seed+d.yr*97);const FN=FT_FN,LN=FT_LN;const mk=k=>{const st=1+Math.floor(rng()*5);return{k,nm:FN[Math.floor(rng()*FN.length)]+' '+LN[Math.floor(rng()*LN.length)],st,cost:st*st*60+Math.round(rng()*40)}};
 d.staffPool={oc:[mk('oc'),mk('oc'),mk('oc')],dc:[mk('dc'),mk('dc'),mk('dc')]};return d.staffPool}
const dyStaffBudget=d=>[0,300,500,800,1200,1700,2300][d.pres[d.ti]];
function dyHire(d,k,i){const c=d.staffPool[k][i];if(!c)return '';const other=k==='oc'?d.staff.dc:d.staff.oc;if((other?other.cost:0)+c.cost>dyStaffBudget(d))return 'Over your staff budget ('+dyMoney(dyStaffBudget(d))+').';d.staff[k]=c;return ''}
function dySkill(d,k){const C=d.coach;const t=C.sk[k];if(t>=5)return 'Maxed out.';const c=DY_SKC[t];if(C.sp<c)return 'Need '+c+' skill point'+(c>1?'s':'')+'.';C.sp-=c;C.sk[k]++;return ''}
function dyTakeJob(d,i){/* move to a new program: its roster, its prestige, a fresh start on job security */d.ti=i;d.ro=dyRosterNew(i,d.seed+d.yr*11);d.coach.sec=55;d.coach.jobs.push({ti:i,y0:d.yr+1});d.staff={oc:null,dc:null};d.fired=0;d.offers=[]}
function dyNextYear(d){d.yr++;d.ghRev=0;d.gradDone=null;d.portal=null;d.signDone=null;d.progDone=null;d.staffPool=null;d.presD=null;dySeason(d)}
/* ---------- exposed for tests and for later modes ---------- */
SRVX.dynasty={KEY:DY_KEY,load:dyLoad,peek:dyPeek,custApply:dyCustApply,custRestore:dyCustRestore,custSlot:dyCustSlot,save:dySave,neu:dyNew,advance:dyAdvance,played:dyPlayed,mine:dyMine,str:dyStr,rank:dyRank,grad:dyGrad,portal:dyPortal,sign:dySign,prog:dyProg,next:dyNextYear,skill:dySkill,hire:dyHire,act:dyDoAct,offer:dyOffer,nil:dyNil,fit:dyFit,pitch:dyPitch,nilB:p=>DY_NILB[p],hours:dyHours,ask:dyAsk,rovr:dyROvr,dbOk:dyDbOk,fun:dyFunTxt,risk:dyRisk,pay:dyPay,goals:dyGoals,goalSt:dyGoalSt,seat:s=>dySeat(s),budget:dyNilBudget,recWeek:dyRecWeek,used:dyNilUsed,cost:dyActCost};

/* ---------- contract goals and the hot seat ---------- */
function dyGoals(d,rng){const me=d.ti,p=d.pres[me]||3;const X=clamp(Math.round(3+p*1.15),4,10);const G=[{k:'win',n:X,tx:'Win '+X+' games'}];
 let riv=null;try{for(const wk of d.sch||[])for(const m of wk||[])if((m.a===me||m.b===me)&&(m.tro||m.rn||m.riv)){riv=m.a===me?m.b:m.a;break}}catch(e){}
 if(riv!=null)G.push({k:'riv',o:riv,tx:'Beat '+TEAMS[riv].c+' (rivalry)'});else G.push({k:'t25',tx:'Finish in the Top 25'});
 G.push(p>=5?{k:'po',tx:'Make the playoff'}:p>=3&&G[1].k!=='t25'?{k:'t25',tx:'Finish in the Top 25'}:{k:'bowl',tx:'Reach a bowl game'});return G}
function dyGoalSt(d,g){/* 1 met, 0 still open, -1 missed */const me=d.ti,r=d.rec[me]||{w:0,l:0};const end=d.ph==='off';
 if(g.k==='win'){if(r.w>=g.n)return 1;if(end)return -1;return r.w+Math.max(0,DY_REG-d.w)<g.n?-1:0}
 if(g.k==='riv'){for(const wk of d.sch||[])for(const m of wk||[])if((m.a===me&&m.b===g.o||m.b===me&&m.a===g.o)&&m.s)return dyWin(m)===me?1:-1;return end?-1:0}
 if(g.k==='t25'){if(!end)return 0;const k=d.rank?d.rank.indexOf(me):-1;return k>=0&&k<25?1:-1}
 if(g.k==='po'){if(d.po)return d.po.seeds.includes(me)?1:-1;return end?-1:0}
 if(g.k==='bowl'){if(d.po&&d.po.seeds.includes(me)||d.bowls&&d.bowls.some(m=>m.a===me||m.b===me))return 1;return d.bowls||end?-1:0}return 0}
/* seasons at the current school (the first two are a honeymoon: no firing) */
function dyTenure(d){const J=d.coach.jobs;const y0=J&&J.length?J[J.length-1].y0:1;return d.yr-y0+1}
const dySeat=s=>s>=60?['Safe','#2e7d32']:s>=40?['Warm','#e08a00']:s>=20?['Hot seat','#c62828']:['On the brink','#7f0000'];
/* ===== DYNASTY screens: create, hub (8 tabs), recruit card, offseason stepper, awards night, result screen ===== */
const DY_CSS=`.dyGB{border-radius:5px;padding:0 5px;font:900 10px Nunito;color:#fff}.dyGB.g{background:#2e7d32}.dyGB.b{background:#c62828}.dyDB{color:#1f3b73;font:900 10.5px Nunito}.dyDB.bad{color:#c62828}.dyDBx{margin:6px 0;padding:6px 9px;border-radius:9px;background:#eef3ff;font:800 12.5px Nunito;color:#1f3b73}.dyDBx.bad{background:#fdeaea;color:#c62828}.dyDBx.ok{background:#e8f5e9;color:#2e7d32}.dyDBx.unk{background:#f3f4f6;color:#5a6274}.dyGoal{display:flex;gap:8px;align-items:center;font:800 13px Nunito;padding:3px 0}.dyGoal i{font-style:normal;width:20px;text-align:center;font-weight:900}
.dyProg{margin:10px 0 4px;border:2px solid #e0c36a;border-radius:12px;background:#fffaf0;padding:8px 10px}.dyProgH{font:900 12px Nunito;letter-spacing:.08em;color:#8a6a12;margin-bottom:4px}.dyProgR{display:flex;justify-content:space-between;align-items:center;gap:8px;font:800 13.5px Nunito;padding:4px 0;border-top:1px solid #f0e2b6}.dyProgR small{color:#5a6274;font-weight:700}.dyProgR>span:last-child{display:flex;gap:6px;align-items:center;white-space:nowrap}.dyProgN{font:700 11.5px Nunito;color:#5a6274;margin-top:4px}.dyBO{background:linear-gradient(90deg,#ff6f00,#d81b60);color:#fff;border-radius:6px;padding:1px 6px;font:900 10.5px Nunito;letter-spacing:.06em}
.dyTabs{display:flex;flex:none;gap:5px;padding:8px 12px 0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.dyTabs::-webkit-scrollbar{display:none}.dyTabs button{flex:0 0 auto;min-height:38px;border:0;border-radius:10px;padding:0 12px;font:900 12.5px Nunito;background:#e8ecf3;color:#1d2433}.dyTabs button.on{background:#1d2433;color:#fff}
.dyKpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin-top:8px}.dyKpi div{background:#f3f6fb;border-radius:10px;padding:6px 10px;font:800 11px Nunito;color:#5a6274}.dyKpi b{display:block;font:900 17px "Baloo 2",Nunito;color:#1d2433;line-height:1.1}
.dyList{display:flex;flex-direction:column;gap:4px}.dyRow{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;background:#f6f8fb;border-radius:10px;padding:5px 9px;font:800 12.5px Nunito;min-height:34px}.dyRow.me{background:#fff6d6}.dyRow small{color:#5a6274;font:700 11px Nunito}
.dyRow img{width:22px;height:22px;display:inline-block!important;vertical-align:middle}.dyRow span img{margin-right:5px}.dyRk{font:900 12px Nunito;color:#5a6274;min-width:22px;text-align:right}.dyBar{height:8px;border-radius:5px;background:#e3e8f0;position:relative;overflow:hidden}.dyBar i{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:#2e9d4f}.dyBar u{position:absolute;top:0;bottom:0;width:3px;background:#c62828}
.dyRec{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;background:#f6f8fb;border-radius:12px;padding:7px 10px;border:2px solid transparent;text-align:left;width:100%;color:#1d2433}.dyRec.cm{border-color:#2e9d4f;background:#effaf1}.dyRec.lost{opacity:.55}
.dyRec .nm{font:900 13px Nunito}.dyRec .nm small{font:800 11px Nunito;color:#5a6274;margin-left:6px}.dyRec .st{font:900 12px Nunito;color:#e0a200;letter-spacing:1px}.dyRec .mo{grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap}.dyRec .mo span{font:800 10.5px Nunito;background:#fff;border-radius:6px;padding:1px 6px;color:#3a4256}
.dyRec .mo span b{color:#1f3b73}.dyFlt{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}.dyFlt button{min-height:34px;border:0;border-radius:8px;padding:0 10px;font:900 11.5px Nunito;background:#e8ecf3;color:#1d2433}.dyFlt button.on{background:#1f3b73;color:#fff}
.dyAct{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px;margin-top:8px}.dyAct button{min-height:46px;border:0;border-radius:11px;background:#1f3b73;color:#fff;font:900 12.5px Nunito;line-height:1.1}.dyAct button small{display:block;font:700 10.5px Nunito;opacity:.85}.dyAct button:disabled{background:#c5ccd8;color:#6b7280}
.dyGr{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:5px;margin-top:6px}.dyGr div{background:#f3f6fb;border-radius:9px;padding:5px 9px;font:800 11.5px Nunito;display:flex;justify-content:space-between;align-items:center}.dyGr div b{font:900 15px Nunito}.dyGr div.hi{outline:2px solid #ffcb05}
.dySk{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.dySk>div{background:#f6f8fb;border-radius:12px;padding:8px 10px}.dySk h4{margin:0 0 2px;font:900 13px Nunito}.dySk p{margin:0 0 6px;font:700 11px Nunito;color:#5a6274}.dySk .tr{display:flex;gap:4px}.dySk .tr i{flex:1;height:12px;border-radius:4px;background:#dfe4ee}.dySk .tr i.on{background:#2e9d4f}
.dyMeter{height:14px;border-radius:8px;background:linear-gradient(90deg,#c62828,#ffb300 35%,#2e9d4f 70%);position:relative;margin:6px 0}.dyMeter i{position:absolute;top:-4px;width:6px;height:22px;border-radius:3px;background:#1d2433;box-shadow:0 0 0 2px #fff}
.dySteps{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin-bottom:8px}.dySteps span{flex:0 0 auto;font:900 11px Nunito;padding:6px 9px;border-radius:8px;background:#eef1f6;color:#8a93a6}.dySteps span.on{background:#1d2433;color:#fff}.dySteps span.dn{background:#d6f0dc;color:#2e7d32}
.dyGH{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.dyGH div{background:linear-gradient(160deg,#20263a,#0e1220);color:#fff;border-radius:14px;padding:10px 6px;text-align:center;font:800 11.5px Nunito;position:relative;transition:transform .5s,box-shadow .5s}.dyGH div b{display:block;font:900 14px Nunito;margin:4px 0 2px}.dyGH div img{width:40px;height:40px;margin:0 auto}
.dyGH div.win{transform:scale(1.06);box-shadow:0 0 0 3px #ffd54f,0 8px 30px rgba(255,200,40,.5);background:linear-gradient(160deg,#5b4300,#1d1400)}.dyGH div.win::before{content:'GOLDEN HELMET';position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#ffd54f;color:#1d1400;font:900 9.5px Nunito;letter-spacing:1px;padding:1px 6px;border-radius:5px;white-space:nowrap}
.dyBk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font:800 11px Nunito}.dyBk div{display:flex;flex-direction:column;gap:4px}.dyBk h5{margin:0;font:900 10.5px Nunito;color:#5a6274;letter-spacing:.5px}.dyBk p{margin:0;background:#f6f8fb;border-radius:8px;padding:4px 6px;display:flex;flex-direction:column;gap:1px}.dyBk p span{display:flex;justify-content:space-between;gap:4px;white-space:nowrap;overflow:hidden}.dyBk p span.w{color:#2e7d32;font-weight:900}.dyBk p span.me{background:#fff6d6;border-radius:4px}
.dyModal{position:absolute;inset:0;background:rgba(10,14,24,.6);display:flex;align-items:center;justify-content:center;padding:56px 10px 10px;z-index:4}.dyModal>div{background:#fff;color:#1d2433;border-radius:16px;width:min(620px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden}.dyModal .hd{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1f3b73;color:#fff}.dyModal .hd h3{flex:1;margin:0;font:900 15px Nunito}.dyModal .bd{overflow:auto;padding:8px 12px 12px}
.dyMsg{font:800 12px Nunito;color:#c62828;min-height:16px;margin-top:4px}.dyMsg.ok{color:#2e7d32}
@media (max-height:460px){.dyModal{padding:50px 6px 6px}.dyGH{grid-template-columns:repeat(4,1fr)}.dyGH div{padding:8px 4px}.dyGH div img{width:30px;height:30px}.dyBk{font-size:10px}}`;
function dyCss(){seaCss();if(document.getElementById('dyCss'))return;const st=document.createElement('style');st.id='dyCss';st.textContent=DY_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
const dyLg=(i,s)=>logoSVG(TEAMS[i],s||22);const dyNm=i=>esc(tName(TEAMS[i]));const dyAb=i=>esc(TEAMS[i].a);
const dyRkTxt=(d,i)=>{const k=(d.rank||[]).indexOf(i);return k>=0?'#'+(k+1)+' ':''};const dyRecTxt=(d,i)=>{const r=d.rec[i];return r?r.w+'-'+r.l:''};
const dyPresTxt=p=>'\u2605'.repeat(p)+'<span style="opacity:.3">'+'\u2605'.repeat(6-p)+'</span>';
function dyOpen(panel,api){dyCss();const d=dyLoad();if(d)dyHub(panel,api,d);else dyCreate(panel,api)}
function dyBack(api){api.panelKey='';api.setupMenu()}
/* ---------- create ---------- */
function dyCusPick(CL,CT,ccf,cpr,slot){if(!CL.length)return `<div class="seaNote" style="margin:8px 0">No custom programs yet. Build one first: main menu &rsaquo; team picker &rsaquo; <b>CUSTOM</b> tab &rsaquo; <b>Create a Team</b>. Then come back here.</div>`;
 const O=slot>=0?(DY_ORIG[slot]||TEAMS[slot]):null;
 return `<div class="srTeams">${CL.map(t=>{const G=ftGameTeam(t);return `<button class="srTeam${t.id===CT.id?' sel':''}" data-dcu="${esc(t.id)}" style="background:linear-gradient(160deg,${G.p},${shade(G.p,-30)})">${logoSVG(G,44)}<span>${esc(t.city)}</span><small>${esc(t.nick)}</small></button>`}).join('')}</div>
 <div class="seaH3">Conference for ${esc(CT.city)}</div><div class="srOpt" style="flex-wrap:wrap">${FT_CONFS.map(c=>`<button data-dcc="${c.id}" class="${c.id===ccf?'on':''}">${esc(c.sh)}</button>`).join('')}</div>
 <div class="srOpt">Starting prestige: ${[1,2].map(v=>`<button data-dcp="${v}" class="${v===cpr?'on':''}">${'\u2605'.repeat(v)}</button>`).join('')}</div>
 <div class="seaNote">A brand-new program: it takes the place of ${O?esc(tName(O)):'a program'} (the lowest-prestige team in the ${esc((FT_CONFS.find(c=>c.id===ccf)||{}).n||'')}) for this dynasty only. Low prestige means a small NIL budget (${dyMoney(DY_NILB[cpr]*1000)} a year) and a long climb.</div>`}
function dyCreate(panel,api){dyCss();dyCustRestore();api.panelKey='menu';let cf=SRV_CF.dy&&FT_CONFS.some(c=>c.id===SRV_CF.dy)?SRV_CF.dy:FT_CONFS[0].id,ti=-1,diff=SRV_PREF.d!=null?SRV_PREF.d:1,q=2;const prev=dyPeek();
 const CL=ftCustomList();let cu=CL.length?CL[0].id:null,ccf=(FT_CONFS.find(c=>!c.cls)||FT_CONFS[0]).id,cpr=1;if(cf==='cus'&&!CL.length)cf=FT_CONFS[0].id;
 const paint=()=>{const cus=cf==='cus';const T=cus?[]:dyConfTeams(cf);if(!cus&&(ti<0||dyConfOf(ti)!==cf&&!T.includes(ti)))ti=T[0];const CT=CL.find(t=>t.id===cu)||CL[0];const slot=cus?dyCustSlot(ccf):-1;
  panel.innerHTML=`<div class="srPan" id="dyNew"><div class="srBox seaBox"><div class="srHd seaHd" style="background:linear-gradient(90deg,#3b1d0f,#7a3b12)"><div style="flex:1"><h2>Dynasty</h2><div class="sub">Coach a program for as many seasons as you like: recruit, develop, win the conference, chase the title.</div></div><button class="srBtn" id="dyBk" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="seaH3" style="margin-top:0">Coach name</div><input id="dyCn" maxlength="18" value="${esc(SRV_PREF.coach||'')}" placeholder="Coach name" style="width:100%;max-width:320px;min-height:40px;border:2px solid #dfe4ee;border-radius:10px;padding:0 10px;font:800 14px Nunito">
  <div class="seaH3">Program <span style="font:700 11.5px Nunito;color:#5a6274">(stars = prestige: it sets your NIL budget, recruiting pull and what the fans expect)</span></div>
  <div class="ftTabs">${FT_CONFS.map(c=>`<button data-dc="${c.id}" class="${c.id===cf?'on':''}" style="${c.id===cf?'background:'+c.c:''}"><i style="background:${c.c}"></i>${esc(c.sh)}</button>`).join('')}<button data-dc="cus" class="${cus?'on':''}" style="${cus?'background:#5a3fc0':''}"><i style="background:#5a3fc0"></i>CUSTOM</button></div>
  ${cus?dyCusPick(CL,CT,ccf,cpr,slot):''}<div class="srTeams"${cus?' style="display:none"':''}>${T.map(i=>{const t=TEAMS[i];return `<button class="srTeam${i===ti?' sel':''}" data-dt="${i}" style="background:linear-gradient(160deg,${t.p},${shade(t.p,-30)})">${logoSVG(t,44)}<span>${esc(t.c)}</span><small>${esc(t.n)}</small><small style="color:#ffd54f;letter-spacing:-1px">${'\u2605'.repeat(dyFT(i).prestige)}</small></button>`}).join('')}</div>
  ${cus?'':`<div class="seaNote">${esc(dyFT(ti).stadium.name)} &middot; ${(dyFT(ti).stadium.cap/1000).toFixed(0)}K seats &middot; ${esc(dyFT(ti).vibe)}. NIL budget ${dyMoney(DY_NILB[dyFT(ti).prestige]*1000)} a year.${dyFT(ti).rivalry&&dyFT(ti).rivalry.name?' Rival: '+esc(ftName(ftTeam(dyFT(ti).rivalry.vs)))+' in '+esc(dyFT(ti).rivalry.name)+(dyFT(ti).rivalry.trophy?' (for '+esc(dyFT(ti).rivalry.trophy)+')':'')+'.':''}</div>`}
  <div class="seaH3">Difficulty (your games)</div>${seaDiffPick(diff,'dd')}
  <div class="srOpt">Quarter length: ${[2,3,4,6].map(v=>`<button data-dq="${v}" class="${v===q?'on':''}">${v} min</button>`).join('')}</div>
  ${prev?`<div class="seaNote" style="color:#c62828">Starting a new dynasty replaces your saved one (${prev.cust&&prev.ti===prev.cust.slot?esc(prev.cust.t.city+' '+prev.cust.t.nick):dyNm(prev.ti)}, year ${prev.yr}).</div>`:''}
  <div class="seaAct">${cus&&!CT?'':`<button class="srBtn" id="dyGoN" style="background:#2e9d4f">Start the dynasty with ${cus?esc(CT.city+' '+CT.nick):esc(tName(TEAMS[ti]))}</button>`}</div></div></div></div>`;
  const $=id=>panel.querySelector('#'+id);$('dyBk').onclick=()=>dyBack(api);
  panel.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>{cf=b.dataset.dc;SRV_CF.dy=cf;ti=cf==='cus'?ti:dyConfTeams(cf)[0];keep();paint()});
  panel.querySelectorAll('[data-dcu]').forEach(b=>b.onclick=()=>{cu=b.dataset.dcu;keep();paint()});panel.querySelectorAll('[data-dcc]').forEach(b=>b.onclick=()=>{ccf=b.dataset.dcc;keep();paint()});panel.querySelectorAll('[data-dcp]').forEach(b=>b.onclick=()=>{cpr=+b.dataset.dcp;keep();paint()});panel.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{ti=+b.dataset.dt;keep();paint()});
  panel.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>{diff=+b.dataset.dd;keep();paint()});panel.querySelectorAll('[data-dq]').forEach(b=>b.onclick=()=>{q=+b.dataset.dq;keep();paint()});
  if($('dyGoN'))$('dyGoN').onclick=()=>{keep();let t=ti,cust=null;if(cus){cust={slot,pr:cpr,t:ftCleanTeam(CT)};dyCustApply({cust});t=slot}const d=dyNew({ti:t,diff,q,nm:SRV_PREF.coach||'Coach'});if(cust)d.cust=cust;dySave(d);dyHub(panel,api,d,'home')}};
 const keep=()=>{const i=panel.querySelector('#dyCn');if(i){SRV_PREF.coach=i.value.replace(/[<>&"]/g,'').trim().slice(0,18);savePref()}};
 paint()}
/* ---------- hub ---------- */
const DY_TABS=[['home','Home'],['sch','Schedule'],['conf','Conference'],['top','Top 25'],['rec','Recruiting'],['ros','Roster'],['fantasy','Fantasy Portal'],['coach','Coach'],['hist','History']];
function dyHub(panel,api,d,tab,opt){dyCss();api.panelKey='menu';d=d||dyLoad();if(d&&(d.cust||d.tsw))dyCustApply(d);if(!d){dyCreate(panel,api);return}tab=tab||'home';opt=opt||{};const me=d.ti,T=TEAMS[me];
 let body='';try{body=DY_VIEW[tab](d,opt)}catch(e){console.warn(e);body='<div class="seaNote">Could not show this page.</div>'}if(d.ph==='off')dySave(d);/* offseason steps compute (and keep) their results the first time they are shown */
 panel.innerHTML=`<div class="srPan" id="dyHub" style="--bp:${T.p};--bs:${T.s}"><div class="srBox seaBox" style="max-width:940px"><div class="srHd seaHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-40)})">${logoSVG(T,44)}<div style="flex:1;min-width:0"><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${dyRkTxt(d,me)}${esc(tName(T))} &middot; ${dyRecTxt(d,me)}</h2><div class="sub">Year ${d.yr} &middot; ${esc(dyStage(d))} &middot; ${/^coach\b/i.test(d.coach.nm)?esc(d.coach.nm):'Coach '+esc(d.coach.nm)}</div></div><button class="srBtn" id="dyBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="dyTabs">${DY_TABS.map(x=>`<button data-dyt="${x[0]}" class="${x[0]===tab?'on':''}">${x[0]==='home'&&d.ph==='off'?'Offseason':x[1]}</button>`).join('')}</div><div class="srScroll" id="dyBody">${body}</div></div></div>`;
 bindDifficulty(panel,d,dySave,dyLoad);
 const $=id=>panel.querySelector('#'+id);$('dyBack').onclick=()=>dyBack(api);panel.querySelectorAll('[data-dyt]').forEach(b=>b.onclick=()=>dyHub(panel,api,dyLoad(),b.dataset.dyt));
 try{DY_BIND[tab]&&DY_BIND[tab](panel,api,d,opt)}catch(e){console.warn(e)}}
const DY_VIEW={},DY_BIND={};
/* home: this week, or the offseason stepper */
DY_VIEW.home=(d)=>{if(d.ph==='off')return dyOffView(d);const me=d.ti;const m=dyMine(d);let h='';
 if(m){const op=m.a===me?m.b:m.a;const home=m.neu?'Neutral site':m.a===me?'Home':'Away';const lab=m.k?esc(m.k):d.w<DY_REG?(m.riv?'Rivalry week':'Week '+(d.w+1))+(m.cf?' &middot; '+esc(ftConf(dyConfOf(me)).sh):' &middot; non-conference'):'';
  h+=`<div class="seaMu"><div class="tm">${dyLg(me,54)}<span>${dyRkTxt(d,me)}${dyNm(me)}</span><small>${dyRecTxt(d,me)} &middot; OVR ${dyOvr(d.ro)}</small></div><div class="vs">VS<small>${home}</small></div><div class="tm">${dyLg(op,54)}<span>${dyRkTxt(d,op)}${dyNm(op)}</span><small>${dyRecTxt(d,op)} &middot; ${dyPresTxt(d.pres[op])}</small></div></div>
  <div class="seaNote" style="text-align:center;font-weight:900;color:#1d2433">${lab}${m.tro?' &middot; playing for '+esc(m.tro):''}${m.rn?' &middot; '+esc(m.rn):''} &middot; Forecast: ${esc(wxTxt(dyWx(d,m)))}</div>
  <div class="seaAct"><button class="srBtn" id="dyPlay" style="background:#2e9d4f">Play the game</button><button class="srBtn" id="dySim" style="background:#1f3b73">Sim the game</button></div>`}
 else{const st=dyMyStatus(d);h+=`<div class="seaMu" style="grid-template-columns:1fr"><div style="font:900 15px Nunito">${d.w>=DY_REG?(st==='done'?'No postseason this year. Watch the bracket play out.':st==='out'?'Your season is over. The playoff rolls on.':'Waiting on the other games.'):'Bye week.'}</div></div><div class="seaAct"><button class="srBtn" id="dySimW" style="background:#1f3b73">Sim ${esc(DY_PH[d.w]||'')}</button><button class="srBtn" id="dySimE" style="background:#6b4a12">Sim to the end of the season</button></div>`}
 const nilU=dyNilUsed(d);h+=`<div class="dyKpi"><div>Recruiting hours<b>${d.hrs} / ${dyHours(d)}</b></div><div>NIL used<b>${dyMoney(nilU)} / ${dyMoney(d.nilB)}</b></div><div>Commits<b>${d.recP.filter(r=>r.cm===d.ti).length}</b></div><div>Job security<b style="color:${dySeat(d.coach.sec)[1]}">${dySeat(d.coach.sec)[0]} (${d.coach.sec})</b></div><div>Prestige<b style="color:#e0a200;letter-spacing:-1px">${dyPresTxt(d.pres[d.ti])}</b></div></div>`;
 if(!d.goals)try{d.goals=dyGoals(d,mkRng(d.seed+d.yr))}catch(e){d.goals=[]}
 if(d.goals.length){const pat=1.3-0.1*(d.pres[d.ti]||3);h+=`<div class="seaH3">Season goals <span style="font:700 11px Nunito;color:#5a6274">(each met +${Math.round(12*pat)} job security, each missed -${Math.round(15*pat)}; below 20 at season's end you are fired)</span></div><div class="dyList" style="padding:6px 10px">${d.goals.map(g=>{const s=dyGoalSt(d,g);return `<div class="dyGoal"><i style="color:${s>0?'#2e7d32':s<0?'#c62828':'#8a93a6'}">${s>0?'&#10003;':s<0?'&#10007;':'&#8226;'}</i><span>${esc(g.tx)}</span></div>`}).join('')}</div>`}
 const N=(d.rcN||[]).slice(0,6);if(N.length)h+=`<div class="seaH3">Recruiting news</div><div class="dyList">${N.map(n=>{const r=d.recP.find(x=>x.id===n.r);if(!r)return '';return `<div class="dyRow ${n.t==='cm'?'me':''}"><span class="dyRec" style="padding:0;background:none"><span class="st">${dyStars(r.st)}</span></span><span>${esc(r.nm)} <small>${r.pos}</small></span><small>${n.t==='cm'?'<b style="color:#2e7d32">VERBAL to you</b>':n.t==='sign'?'<b style="color:#2e7d32">SIGNED with you</b>':n.t==='cut'?'<b style="color:#6b7280">Dropped you from his list</b>':n.t==='flip'?'<b style="color:#c62828">Flipped to '+dyAb(n.to)+'</b>':'Verbal to '+dyAb(n.to)}</small></div>`}).join('')}</div>`;
 const L=d.log.slice(-3).reverse();if(L.length)h+=`<div class="seaH3">Recent games</div><div class="dyList">${L.map(g=>`<div class="dyRow"><span>${dyLg(g.o)}</span><span>${g.my>g.th?'<b style="color:#2e7d32">W</b>':'<b style="color:#c62828">L</b>'} ${g.my}-${g.th} vs ${dyNm(g.o)}${g.tro?' <small>('+esc(g.tro)+(g.my>g.th?' stays home':' lost')+')</small>':''}</span><small>${esc(g.k||DY_PH[g.w]||'')}</small></div>`).join('')}</div>`;
 if(d.po)h+=`<div class="seaH3">12-team playoff</div>${dyBracket(d)}`;
 return h};
DY_BIND.home=(panel,api,d)=>{const $=id=>panel.querySelector('#'+id);
 if($('dyPlay'))$('dyPlay').onclick=()=>dyGo(api,d);
 if($('dySim'))$('dySim').onclick=()=>{const m=dyMine(d);const me=m.a===d.ti;const sc=dySimScore(d,m.a,m.b,mkRng(d.seed+d.w*31+d.yr*7),!!m.neu);dyPlayed(d,me?sc:[sc[1],sc[0]],null);dyHub(panel,api,dyLoad(),'home')};
 if($('dySimW'))$('dySimW').onclick=()=>{dyAdvance(d);dySave(d);dyHub(panel,api,dyLoad(),'home')};
 if($('dySimE'))$('dySimE').onclick=()=>{let g=0;while(d.ph==='reg'&&!dyMine(d)&&g++<30)dyAdvance(d);dySave(d);dyHub(panel,api,dyLoad(),'home')};
 dyOffBind(panel,api,d)};
function dyBracket(d){const P=d.po,me=d.ti;const g=(m,lab)=>{if(!m)return `<p><span>TBD</span><span>TBD</span></p>`;const w=m.s?dyWin(m):-1;const row=i=>`<span class="${i===w?'w':''}${i===me?' me':''}">${dyAb(i)} ${P.seeds.indexOf(i)>=0?'<small>('+(P.seeds.indexOf(i)+1)+')</small>':''}<b>${m.s?(i===m.a?m.s[0]:m.s[1]):''}</b></span>`;return `<p>${row(m.a)}${row(m.b)}</p>`};
 return `<div class="dyBk"><div><h5>FIRST ROUND</h5>${P.r1.map(m=>g(m)).join('')}</div><div><h5>QUARTERFINALS</h5>${[0,1,2,3].map(k=>P.qf?g(P.qf[k]):`<p><span>${dyAb(P.seeds[k])} <small>(${k+1})</small></span><span>TBD</span></p>`).join('')}</div><div><h5>SEMIFINALS</h5>${[0,1].map(k=>g(P.sf&&P.sf[k])).join('')}</div><div><h5>TITLE GAME</h5>${g(P.f&&P.f[0])}${d.champ!=null?`<p style="background:#fff6d6"><span><b>CHAMPION</b></span><span>${dyLg(d.champ,18)} ${dyNm(d.champ)}</span></p>`:''}</div></div>`}
DY_VIEW.fantasy=d=>d.ph==='off'?'<div class="seaNote">Fantasy transfers reopen next season.</div>':`
 <div class="seaH3">Fantasy Portal</div>
 <p class="seaNote">Search college rosters and add a player immediately. This optional mode ignores real transfer availability. New starters go to the top of their position. Seniors graduate after this season.</p>
 <input type="search" id="dyCollegeSearch" aria-label="Search college players" placeholder="Player or college" style="width:100%;padding:10px;font-size:16px;border:1px solid #aab4c3;border-radius:9px">
 <div id="dyCollegeNotice" role="status"></div><div id="dyCollegeResults" class="dyList"></div>`;
DY_BIND.fantasy=(panel,api,d)=>{
 const search=panel.querySelector('#dyCollegeSearch');if(!search)return;
 const list=panel.querySelector('#dyCollegeResults'),notice=panel.querySelector('#dyCollegeNotice'),pool=[];
 for(let i=0;i<FT_BASE;i++){
  const t=dyFT(i);if(i===d.ti||!window.cfbRosters?.[t?.espn])continue;
  for(const p of ftRoster(t,1).players)if(!p.fill)pool.push({p,i,key:(p.name+' '+t.city+' '+t.nick).toLowerCase()})
 }
 pool.sort((a,b)=>b.p.ovr-a.p.ovr);
 let limit=30;
 function show(){
  const q=search.value.trim().toLowerCase(),taken=new Set([...(d.fantasyIds||[]),...d.ro.pl.map(p=>p.id)]);
  const hits=pool.filter(x=>x.key.includes(q)&&!taken.has(x.p.id));
  list.innerHTML=hits.slice(0,limit).map(({p,i},j)=>`<button class="dyRec" data-addcollege="${j}"><span class="nm">${esc(p.name)} · ${p.pos}<small>${esc(dyFT(i).city)} · ${p.cls} · ${p.ovr} OVR</small></span><b>+ Add to roster</b></button>`).join('')||'<p>No available matches.</p>';
  if(hits.length>limit){const more=document.createElement('button');more.className='srBtn';more.textContent='Show more';more.onclick=()=>{limit+=30;show()};list.append(more)}
  list.querySelectorAll('[data-addcollege]').forEach(b=>b.onclick=()=>{
   const {p}=hits[+b.dataset.addcollege];
   if(d.ro.pl.some(x=>x.id===p.id))return;
   const add=dyPlayerFrom(p,1);
   d.ro.pl.push(add);dyDepth(d.ro);
   d.ro.dep[p.pos]=[p.id,...d.ro.dep[p.pos].filter(id=>id!==p.id)];
   (d.fantasyIds||=[]).push(p.id);dySave(d);
   notice.textContent=p.name+' joined your roster as starting '+p.pos+'.';show()
  })
 }
 search.oninput=()=>{limit=30;show()};show()
};
/* schedule */
DY_VIEW.sch=d=>{const me=d.ti;const rows=d.sch.map((W,k)=>{const m=W.find(x=>x.a===me||x.b===me);if(!m)return '';const op=m.a===me?m.b:m.a;let r='';if(m.s){const my=m.a===me?m.s[0]:m.s[1],th=m.a===me?m.s[1]:m.s[0];r=`<em class="${my>th?'w':'l'}">${my>th?'W':'L'} ${my}-${th}</em>`}else r='<em></em>';
  return `<div class="${k===d.w&&d.ph==='reg'?'cur':''}"><span>${k===10?'Rivalry':'Week '+(k+1)}</span><span>${m.a===me?'vs':'at'} ${dyLg(op,20)} ${dyRkTxt(d,op)}${dyNm(op)}${m.cf?'':' <small style="color:#5a6274">(non-conf)</small>'}${m.tro?' <small style="color:#b8860b">'+esc(m.tro)+'</small>':''}</span>${r}</div>`});


 const post=[];if(d.ccg){const m=d.ccg.find(x=>x.a===me||x.b===me);if(m)post.push(m)}if(d.po)['r1','qf','sf','f'].forEach(k=>(d.po[k]||[]).forEach(m=>{if(m.a===me||m.b===me)post.push(m)}));if(d.bowls)d.bowls.forEach(m=>{if(m.a===me||m.b===me)post.push(m)});
 return `<div class="seaSch">${rows.join('')}${post.map(m=>{const op=m.a===me?m.b:m.a;let r='<em></em>';if(m.s){const my=m.a===me?m.s[0]:m.s[1],th=m.a===me?m.s[1]:m.s[0];r=`<em class="${my>th?'w':'l'}">${my>th?'W':'L'} ${my}-${th}</em>`}return `<div><span>Post</span><span>${dyLg(op,20)} ${dyNm(op)} <small style="color:#5a6274">${esc(m.k||'')}</small></span>${r}</div>`}).join('')}</div>`};
/* conference standings */
DY_VIEW.conf=(d,o)=>{const cf=o.cf||dyConfOf(d.ti);const t=dyConfTable(d,cf);const C=ftConf(cf);
 return `<div class="ftTabs">${FT_CONFS.map(c=>`<button data-dcf="${c.id}" class="${c.id===cf?'on':''}" style="${c.id===cf?'background:'+c.c:''}"><i style="background:${c.c}"></i>${esc(c.sh)}</button>`).join('')}</div>
 <table class="seaTbl"><tr><th>#</th><th>${esc(C.n).toUpperCase()}</th><th>CONF</th><th>ALL</th><th>PF</th><th>PA</th><th>RANK</th></tr>${t.map((i,k)=>{const r=d.rec[i];const rk=(d.rank||[]).indexOf(i);return `<tr class="${i===d.ti?'me':''}${k===2?' cut':''}"><td>${k+1}</td><td>${dyLg(i,20)}${dyNm(i)}</td><td>${r.cw}-${r.cl}</td><td>${r.w}-${r.l}</td><td>${r.pf}</td><td>${r.pa}</td><td>${rk>=0?rk+1:''}</td></tr>`}).join('')}</table>
 <div class="seaNote">${cf==='ind'?'Independents compete for at-large bids without a conference title game.':'The top two by conference win percentage meet in the '+esc(C.n)+' Championship.'} ${d.cch&&d.cch[cf]!=null?'Champion: '+dyNm(d.cch[cf])+'.':''}</div>`};
DY_BIND.conf=(panel,api,d)=>panel.querySelectorAll('[data-dcf]').forEach(b=>b.onclick=()=>dyHub(panel,api,d,'conf',{cf:b.dataset.dcf}));
/* top 25 */
DY_VIEW.top=d=>{const R=d.rank||[];return `<div class="dyList">${R.slice(0,25).map((i,k)=>`<div class="dyRow ${i===d.ti?'me':''}"><span class="dyRk">${k+1}</span><span>${dyLg(i)} ${dyNm(i)} <small>${dyRecTxt(d,i)} &middot; ${esc(ftConf(dyConfOf(i)).sh)}</small></span><small style="color:#e0a200;letter-spacing:-1px">${'\u2605'.repeat(d.pres[i])}</small></div>`).join('')}</div>${d.po?`<div class="seaH3">Playoff bracket</div>${dyBracket(d)}`:''}${d.bowls&&d.bowls.length?`<div class="seaH3">Bowls</div><div class="seaRes">${d.bowls.map(m=>`<div class="${m.a===d.ti||m.b===d.ti?'me':''}"><span>${esc(m.k)}: ${dyAb(m.a)} vs ${dyAb(m.b)}</span>${m.s?`<b class="w">${dyAb(dyWin(m))} ${Math.max(...m.s)}-${Math.min(...m.s)}</b>`:''}</div>`).join('')}</div>`:''}<div class="seaNote">The poll weighs record, margin and strength of schedule. Top four conference champions get playoff byes.</div>`};
/* recruiting */
DY_VIEW.rec=(d,o)=>{const year=String(2026+d.yr),preview=o.f==='preview',rows=preview?prepNext:dyClass(d),real=d.recP.some(r=>r.prep),f=o.f||(real?year:'all'),page=o.page||0,sf=o.s||0;let L=d.recP.slice();if(preview)L=rows.map(([rank,nm,pos],i)=>({rank,nm,pos,prep:i+1,st:rank<=32?5:+rows[i][6]>=.89?4:3}));else if(f===year)L=L.filter(r=>r.prep);else if(f==='board')L=L.filter(r=>r.off||r.cm===d.ti||r.i>=25);else if(f!=='all')L=L.filter(r=>r.pos===f);if(sf)L=L.filter(r=>r.st>=sf);
 if(o.query){const q=o.query.toLowerCase().trim();L=L.filter(r=>[r.nm,...(r.prep?rows[r.prep-1].slice(2,5):[])].join(' ').toLowerCase().includes(q))}
 L.sort((a,b)=>(f===year||preview)?a.prep-b.prep:(b.cm===d.ti)-(a.cm===d.ti)||(b.off-a.off)||b.st-a.st||b.i-a.i);const nilU=dyNilUsed(d);
 return `<div class="dyKpi"><div>Hours left this week<b>${d.hrs} / ${dyHours(d)}</b></div><div>NIL used<b>${dyMoney(nilU)} / ${dyMoney(d.nilB)}</b></div><div>Offers out<b>${d.recP.filter(r=>r.off&&r.cm<0).length} / 25</b></div><div>Committed<b>${d.recP.filter(r=>r.cm===d.ti).length}</b></div></div>
 <div class="dyFlt">${[...(real?[year]:[]),...(d.yr===1?['preview']:[]),'board','all','QB','RB','WR','TE','OL','DE','DT','LB','CB','S','K'].map(x=>`<button data-rf="${x}" class="${x===f?'on':''}">${x==='preview'?'2028 preview':x===year?'Class of '+year:x==='board'?'My board':x==='all'?'All':x}</button>`).join('')}<button data-rs="${sf>=4?0:sf>=3?4:3}" class="${sf?'on':''}">${sf?sf+'\u2605+':'Any \u2605'}</button></div>
 <div class="dyFlt"><input type="search" id="dyFind" placeholder="Player or high school" aria-label="Player or high school" value="${esc(o.query||'')}" style="padding:8px;border-radius:8px;border:1px solid #aab4c3;font-size:16px;max-width:100%">
 <button data-page="${page-1}" ${page?'':'disabled'}>Previous</button><b>${L.length?page*60+1:0}–${Math.min(L.length,page*60+60)} of ${L.length}</b><button data-page="${page+1}" ${(page+1)*60<L.length?'':'disabled'}>Next</button></div>
 <div class="dyList">${L.slice(page*60,page*60+60).map(r=>{if(preview)return `<div class="seaNote"><b>#${r.rank} ${esc(r.nm)}</b> · ${esc(r.pos)} #${rows[r.prep-1][5]} · ${esc(rows[r.prep-1].slice(3,5).join(', '))} · Recruit in Year 2</div>`;const top=r.riv.slice().sort((a,b)=>b.i-a.i)[0];const mine=r.cm===d.ti,gone=r.cm>=0&&!mine;
  const ov=dyROvr(r);return `<button class="dyRec ${mine?'cm':''}${gone?' lost':''}${r.cut?' lost':''}" data-rc="${r.id}"><span class="nm">${r.prep&&r.rank?'#'+r.rank+' ':''}${esc(r.nm)}<small>${r.pos} &middot; ${r.prep?'#'+rows[r.prep-1][5]+' · '+esc(rows[r.prep-1].slice(3,5).join(', '))+(rows[r.prep-1][7]?' #'+rows[r.prep-1][7]:''):esc(ftConf(r.cf)?.sh||'Regional')} &middot; OVR ${ov.t}${ov.tag?` <b class="dyGB ${ov.tag==='GEM'?'g':'b'}">${ov.tag}</b>`:''}${r.dbR&&r.db?` <b class="dyDB${dyDbOk(d,r)?'':' bad'}" title="Dealbreaker">&#128274; ${DY_MOTN[r.db.k]} ${r.db.g}+</b>`:''}</small></span><span class="st">${dyStars(r.st)}</span>
  <span class="mo">${r.mot.map(m=>`<span>${DY_MOTN[m]} <b>${dyGrade(dyFit(d,r,m))}</b></span>`).join('')}${r.off?'<span style="background:#1f3b73;color:#fff">OFFERED</span>':''}${r.nil?'<span style="background:#2e9d4f;color:#fff">NIL '+dyMoney(r.nil)+'</span>':''}${mine?'<span style="background:#2e9d4f;color:#fff">'+(dySg(r)?'SIGNED':'VERBAL')+'</span>':gone?'<span>'+(dySg(r)?'Signed with ':'Verbal to ')+dyAb(r.cm)+'</span>':r.cut?'<span style="background:#6b7280;color:#fff">DROPPED YOU</span>':'<span style="background:#eef1f6">'+dyFunTxt(d,r)+'</span>'}</span>
  <span class="mo" style="align-items:center"><span style="flex:1;background:none;padding:0"><span class="dyBar" style="display:block"><i style="width:${Math.round(r.i)}%"></i>${top?`<u style="left:${Math.round(top.i)}%"></u>`:''}</span></span><span>You ${Math.round(r.i)}${top?' &middot; '+dyAb(top.t)+' '+Math.round(top.i):''}</span></span></button>`}).join('')}</div>
 <div class="seaNote">Green bar: their interest in you. Red line: the best rival school. His list narrows to a TOP 5 after week 4 and a TOP 3 after week 7; drop out and he stops listening. He gives a verbal at 85+ interest with a 15-point lead (you must have offered); verbals can flip until he signs (early signing at the end of the regular season, the rest on signing day). OVR is a scouting estimate until you scout him fully. Tap a recruit to pitch.</div>`};
DY_BIND.rec=(panel,api,d,o)=>{panel.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>dyHub(panel,api,d,'rec',{f:b.dataset.rf,s:o.s}));panel.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>dyHub(panel,api,d,'rec',{f:o.f,query:o.query,s:+b.dataset.rs}));
 const find=panel.querySelector('#dyFind');
 find.oninput=()=>{const at=find.selectionStart;dyHub(panel,api,d,'rec',{...o,page:0,query:find.value});const next=panel.querySelector('#dyFind');next.focus();next.setSelectionRange(at,at)};
 panel.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>dyHub(panel,api,d,'rec',{...o,page:+b.dataset.page}));
 panel.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>dyRecruitCard(panel,api,d,b.dataset.rc,o))};
function dyRecruitCard(panel,api,d,id,o,msg,ok){const r=d.recP.find(x=>x.id===id);if(!r)return;const mine=r.cm===d.ti,gone=r.cm>=0&&!mine;const box=panel.querySelector('.srBox');let M=panel.querySelector('.dyModal');if(!M){M=document.createElement('div');M.className='dyModal';box.parentNode.appendChild(M)}
 const ask=dyAsk(r);const lv=r.nil>=ask*2?4:r.nil>=ask*1.5?3:r.nil>=ask?2:r.nil>0?1:0;const used=k=>k==='scout'?dySc(r)>=3:k==='visit'?!!r.act.visit:r.act[k+'w']===d.w;const pc=o.pc&&DY_MOTN[o.pc]?o.pc:r.mot[0];const ov=dyROvr(r);
 const dbl=r.dbR?(r.db?`<div class="dyDBx${dyDbOk(d,r)?'':' bad'}">&#128274; <b>Dealbreaker:</b> ${DY_MOTN[r.db.k]} must be ${r.db.g} or better. You are ${dyGrade(dyFit(d,r,r.db.k))}.${dyDbOk(d,r)?' You clear it.':' His interest in you stops at 40 and you cannot make his top 3.'}</div>`:'<div class="dyDBx ok">No dealbreaker.</div>'):'<div class="dyDBx unk">Dealbreaker: unknown. Family outreach or Scout level 2 reveals it.</div>';
 const sch=[{t:d.ti,i:r.i,me:1,cut:r.cut}].concat(r.riv).sort((a,b)=>(a.cut?1:0)-(b.cut?1:0)||b.i-a.i);
 M.innerHTML=`<div><div class="hd"><h3>${esc(r.nm)} &middot; ${r.pos} &middot; <span style="color:#ffd54f">${dyStars(r.st)}</span></h3><button class="srBtn" id="dyRcX" style="background:rgba(0,0,0,.35);min-height:40px">Close</button></div><div class="bd">
  <div style="font:800 12px Nunito;color:#5a6274">${esc(ftConf(r.cf)?.sh||'Regional')} &middot; OVR ${ov.t}${ov.tag?` <b class="dyGB ${ov.tag==='GEM'?'g':'b'}">${ov.tag}</b>`:''} <small>(scouted ${dySc(r)}/3)</small> &middot; <b>${r.cut?'Dropped you':dyFunTxt(d,r)}</b> &middot; ${mine?'<b style="color:#2e7d32">'+(dySg(r)?'Signed with you':'Verbal to you (keep recruiting, he can flip)')+'</b>':gone?(dySg(r)?'Signed with ':'Verbal to ')+dyNm(r.cm):'Uncommitted'}</div>${dbl}
  <div class="seaH3">Your pitch grades <span style="font:700 11px Nunito;color:#5a6274">(highlighted = what matters to him, most important first)</span></div>
  <div class="dyGr">${DY_MOT.map(([k,n])=>`<div class="${r.mot.includes(k)?'hi':''}"><span>${r.mot.includes(k)?(r.mot.indexOf(k)+1)+'. ':''}${n}</span><b>${dyGrade(dyFit(d,r,k))}</b></div>`).join('')}</div>
  <div class="seaH3">His list <span style="font:700 11px Nunito;color:#5a6274">(${dyFunTxt(d,r)})</span></div><div class="dyList">${sch.map(v=>`<div class="dyRow ${v.me?'me':''}" style="${v.cut?'opacity:.45':''}"><span>${dyLg(v.t)}</span><span><span class="dyBar" style="display:block"><i style="width:${Math.round(v.i)}%;${v.me?'':'background:#c62828'}"></i></span><small>${v.me?'You':dyNm(v.t)} &middot; ${'\u2605'.repeat(d.pres[v.t])}${v.cut?' &middot; cut':''}</small></span><b>${Math.round(v.i)}</b></div>`).join('')}</div>
  ${gone?'':`<div class="seaH3">Spend hours (${d.hrs} left this week)</div><div class="dyFlt" style="padding:0 0 6px">${DY_MOT.map(([k,n])=>`<button data-pc="${k}" class="${k===pc?'on':''}">${n}</button>`).join('')}</div>
  <div class="dyAct">${Object.entries(DY_ACT).map(([k,a])=>{const c=dyActCost(d,r,k);return `<button data-ra="${k}" title="${DY_ACTH[k]}" ${used(k)||d.hrs<c||r.cut?'disabled':''}>${k==='scout'?'Scout '+Math.min(3,dySc(r)+1):k==='soft'||k==='hard'?a[0]+': '+DY_MOTN[pc]:a[0]}<small>${c} h${k==='visit'?' &middot; once a season':k==='scout'?' &middot; '+dySc(r)+'/3':''}</small></button>`}).join('')}</div>
  <div class="seaH3">Scholarship &amp; NIL <span style="font:700 11px Nunito;color:#5a6274">(he expects about ${dyMoney(ask)}; budget left ${dyMoney(d.nilB-dyNilUsed(d))})</span></div>
  <div class="dyAct"><button id="dyOff" ${r.off?'disabled':''} style="background:#2e9d4f">${r.off?'Scholarship offered':'Offer a scholarship'}</button>${[0,1,2,3,4].map(k=>`<button data-rn="${k}" style="background:${k===lv?'#ffcb05;color:#1d2433':'#3a4256'}">${k?'NIL '+dyMoney(Math.round(ask*[0,0.5,1,1.5,2][k])):'No NIL'}</button>`).join('')}</div>`}
  <div class="dyMsg ${ok?'ok':''}">${esc(msg||'')}</div></div></div>`;
 const re=(m,k)=>{dySave(d);dyRecruitCard(panel,api,d,id,o,m,k)};
 M.querySelector('#dyRcX').onclick=()=>{dySave(d);dyHub(panel,api,d,'rec',o)};
 M.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{o.pc=b.dataset.pc;re('')});
 M.querySelectorAll('[data-ra]').forEach(b=>b.onclick=()=>{const i0=r.i,s0=dySc(r);const e=dyDoAct(d,r,b.dataset.ra,pc);const dv=Math.round(r.i-i0);re(e||(b.dataset.ra==='scout'?'Scouted: level '+dySc(r)+' of 3'+(dySc(r)>=3?' (true OVR '+r.ovr+')':''):(dv>=0?'Interest +'+dv:'Interest '+dv+' (he does not care about that)')+(r.i>=40&&!dyDbOk(d,r)?' (capped by his dealbreaker)':'')),!e)});
 const of=M.querySelector('#dyOff');if(of)of.onclick=()=>{const e=dyOffer(d,r);re(e||'Offer sent.',!e)};
 M.querySelectorAll('[data-rn]').forEach(b=>b.onclick=()=>{const e=dyNil(d,r,+b.dataset.rn);re(e||(r.nil?'NIL offer: '+dyMoney(r.nil):'NIL offer withdrawn.'),!e)})}
/* roster + depth chart */
DY_VIEW.ros=(d,o)=>{const pos=o.pos||'QB';const ids=d.ro.dep[pos]||[];const by=id=>d.ro.pl.find(p=>p.id===id);const S0=dyStarters(d.ro);
 return `<div class="dyKpi"><div>Team OVR (starters)<b>${dyOvr(d.ro)}</b></div><div>Players<b>${d.ro.pl.length}</b></div><div>Seniors<b>${d.ro.pl.filter(p=>p.yr>=4).length}</b></div><div>Freshmen<b>${d.ro.pl.filter(p=>p.yr===1).length}</b></div></div>
 <div class="dyFlt">${FT_POS.map(([p])=>`<button data-rp="${p}" class="${p===pos?'on':''}">${p} <small>${(d.ro.dep[p]||[]).length}</small></button>`).join('')}<button id="dyAuto" style="background:#6b4a12;color:#fff">Auto depth chart</button></div>
 <div class="dyList">${ids.map((id,k)=>{const p=by(id);if(!p)return '';const st=k<({QB:1,RB:1,WR:3,TE:1,OL:5,DE:2,DT:2,LB:3,CB:2,S:2,K:1,P:1}[pos]||1);return `<div class="dyRow ${st?'me':''}"><span class="dyRk">${k+1}</span><span>#${p.num} ${esc(p.nm)} <small>${['','FR','SO','JR','SR'][p.yr]||'SR'} &middot; ${dyStars(p.st||2)}${p.wo?' &middot; walk-on':''}${p.bo===d.yr?' &middot; <b class="dyBO">BREAKOUT</b>':''}${p.dev>=1.3?' &middot; <b style="color:#6a1b9a">STAR DEV</b>':p.dev>=1.05?' &middot; quick dev':''}</small></span><span style="display:flex;gap:6px;align-items:center"><b style="font:900 15px Nunito">${p.ovr}</b><button class="srBtn" data-lk="${id}" title="Edit appearance" style="min-height:34px;padding:0 10px;font-size:12px;background:${d.lk&&d.lk[id]?'#6a1b9a':'#37474f'}">Look</button>${k?`<button class="srBtn" data-up="${id}" style="min-height:34px;padding:0 10px;font-size:12px;background:#1f3b73">Move up</button>`:'<small>STARTER</small>'}</span></div>`}).join('')}</div>
 <div class="seaNote">Highlighted players start. Your depth chart is used in every game you play or sim. Tap <b>Look</b> to change a player's hair, face, gear and number. Players stay through senior year regardless of NIL or playing time. NIL left: <b>${dyMoney(d.nilB-dyNilUsed(d))}</b>.</div>`};
DY_BIND.ros=(panel,api,d,o)=>{const pos=o.pos||'QB';panel.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>dyHub(panel,api,d,'ros',{pos:b.dataset.rp}));
 panel.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const L=d.ro.dep[pos];const k=L.indexOf(b.dataset.up);if(k>0){[L[k-1],L[k]]=[L[k],L[k-1]];dySave(d)}dyHub(panel,api,d,'ros',{pos})});
 const a=panel.querySelector('#dyAuto');if(a)a.onclick=()=>{dyAutoDepth(d.ro);dySave(d);dyHub(panel,api,d,'ros',{pos})}
 panel.querySelectorAll('[data-pay]').forEach(b=>b.onclick=e=>{e.preventDefault();const p=d.ro.pl.find(x=>String(x.id)===b.dataset.pay);if(!p)return;const er=dyPay(d,p);dySave(d);dyHub(panel,api,d,'ros',{pos});if(er){const n=panel.querySelector('#dyBody .seaNote');if(n)n.insertAdjacentHTML('afterbegin','<b style="color:#c62828">'+esc(er)+'</b> ')}});
 panel.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{const p=d.ro.pl.find(x=>x.id===b.dataset.lk||String(x.id)===b.dataset.lk);if(!p)return;dyLookEdit(panel,api,d,p,pos)})};
function dyLookEdit(panel,api,d,p,pos){const T=TEAMS[d.ti];const taken=d.ro.pl.filter(x=>x!==p&&x.pos===p.pos).map(x=>x.num);
 gearLookEditor(panel,{ti:d.ti,look:dyLookOf(d,p),num:p.num|0,nm:p.nm,sub:p.pos+' \u00b7 '+(T?tName(T):''),title:'Player Appearance',taken,
  onSave:(L,n)=>{const k=dyLoad()||d;k.lk=k.lk||{};k.lk[p.id]=L;const q=k.ro.pl.find(x=>x.id===p.id);if(q&&n>=0&&n<=99)q.num=n;dySave(k)},back:()=>dyHub(panel,api,dyLoad()||d,'ros',{pos})})}
/* coach: level, skill tree, staff, job security, career */
DY_VIEW.coach=(d,o)=>{const C=d.coach;const need=C.lvl*900;const st=d.staff;
 return `<div class="dyKpi"><div>Coach level<b>${C.lvl}</b></div><div>XP<b>${C.xp} / ${need}</b></div><div>Skill points<b>${C.sp}</b></div><div>Career record<b>${d.recs.gw}-${d.recs.gl}</b></div></div>
 <div class="dyFlt">Progression speed: ${[0.5,1,1.5,2].map(v=>`<button data-prg="${v}" class="${(d.prg||1)===v?'on':''}">${v}&times;</button>`).join('')}<small style="font:700 11.5px Nunito;color:#5a6274;align-self:center">Players grow toward their potential; gains slow above 80 OVR.</small></div>
 <div class="seaH3">Job security</div><div class="dyMeter"><i style="left:calc(${C.sec}% - 3px)"></i></div><div class="seaNote" style="margin-top:0">${C.sec<25?'<b style="color:#c62828">Hot seat.</b> Another bad year and the athletic director moves on.':C.sec<50?'The boosters are restless. Win more than '+Math.round(3+d.pres[d.ti]*1.2)+' games.':'You are safe. Fans expect about '+Math.round(3+d.pres[d.ti]*1.2)+' wins a year.'}</div>
 <div class="seaH3">Skill tree</div><div class="dySk">${Object.entries(DY_SK).map(([k,v])=>`<div><h4>${v[0]} <span style="color:#5a6274;font-size:11px">tier ${C.sk[k]}/5</span></h4><p>${v[1]}</p><div class="tr">${[0,1,2,3,4].map(t=>`<i class="${t<C.sk[k]?'on':''}"></i>`).join('')}</div><button class="srBtn" data-sk="${k}" ${C.sk[k]>=5||C.sp<DY_SKC[C.sk[k]]?'disabled':''} style="margin-top:6px;min-height:38px;width:100%;background:${C.sk[k]>=5?'#9aa3b5':'#2e9d4f'}">${C.sk[k]>=5?'Maxed':'Unlock tier '+(C.sk[k]+1)+' ('+DY_SKC[C.sk[k]]+' pt'+(DY_SKC[C.sk[k]]>1?'s':'')+')'}</button></div>`).join('')}</div>
 <div class="dyMsg" id="dySkM"></div>
 <div class="seaH3">Staff</div><div class="dyList">${[['oc','Offensive coordinator'],['dc','Defensive coordinator']].map(([k,n])=>`<div class="dyRow"><span><b>${k.toUpperCase()}</b></span><span>${st[k]?esc(st[k].nm)+' <small style="color:#e0a200">'+dyStars(st[k].st)+'</small>':'<small>Vacant: hire one in the offseason</small>'}</span><small>${n}</small></div>`).join('')}</div>
 <div class="seaH3">Coaching career</div><div class="dyList">${C.jobs.map(j=>`<div class="dyRow"><span>${dyLg(j.ti)}</span><span>${dyNm(j.ti)}</span><small>from year ${j.y0}</small></div>`).join('')}</div>`};
DY_BIND.coach=(panel,api,d)=>{panel.querySelectorAll('[data-prg]').forEach(b=>b.onclick=()=>{d.prg=+b.dataset.prg;dySave(d);dyHub(panel,api,d,'coach')});dyBindSk(panel,api,d)};const dyBindSk=(panel,api,d)=>panel.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const e=dySkill(d,b.dataset.sk);dySave(d);dyHub(panel,api,d,'coach');if(e){const m=panel.querySelector('#dySkM');if(m)m.textContent=e}});
/* history + records */
DY_VIEW.hist=d=>{const R=d.recs;const H=d.hist.slice().reverse();
 return `<div class="dyKpi"><div>All-time<b>${R.gw}-${R.gl}</b></div><div>National titles<b>${R.titles}</b></div><div>Conference titles<b>${R.ctitles}</b></div><div>Bowl wins<b>${R.bowls}</b></div><div>Best season<b>${R.best?R.best.w+'-'+R.best.l+' (Y'+R.best.yr+')':'-'}</b></div><div>Longest win streak<b>${R.bestStreak}</b></div><div>Most points in a game<b>${R.maxPts}</b></div><div>Golden Helmets<b>${R.gh.length}</b></div></div>
 <div class="seaH3">Seasons</div>${H.length?`<table class="seaTbl"><tr><th>YR</th><th>TEAM</th><th>REC</th><th>CONF</th><th>RANK</th><th>POSTSEASON</th><th>CLASS</th></tr>${H.map(h=>`<tr class="${h.champ?'me':''}"><td>${h.yr}</td><td>${dyLg(h.ti,20)}${dyAb(h.ti)}</td><td>${h.w}-${h.l}</td><td>${h.cw}-${h.cl}${h.cf?' &#9733;':''}</td><td>${h.rk||'-'}</td><td style="text-align:left;white-space:nowrap">${esc(h.champ?'NATIONAL CHAMPIONS':h.po||h.bowl||'-')}</td><td>${h.cls?'#'+h.cls:'-'}</td></tr>`).join('')}</table>`:'<div class="seaNote">Finish a season to start your history book.</div>'}
 ${d.hist.length?`<div class="seaH3">Golden Helmet Trophy winners</div><div class="dyList">${H.filter(h=>h.gh).map(h=>`<div class="dyRow ${h.gh.t===d.ti?'me':''}"><span class="dyRk">Y${h.yr}</span><span>${esc(h.gh.nm)} <small>${dyNm(h.gh.t)}</small></span>${dyLg(h.gh.t)}</div>`).join('')}</div>`:''}
 ${d.hist.length?`<div class="seaH3">National champions</div><div class="dyList">${H.map(h=>`<div class="dyRow ${h.nc===d.ti?'me':''}"><span class="dyRk">Y${h.yr}</span><span>${dyNm(h.nc)}</span>${dyLg(h.nc)}</div>`).join('')}</div>`:''}`};
/* ---------- offseason ---------- */
function dyOffView(d){const k=DY_OS[d.os][0];const steps=`<div class="dySteps">${DY_OS.map((s,i)=>`<span class="${i===d.os?'on':i<d.os?'dn':''}">${i+1}. ${s[1]}</span>`).join('')}</div>`;let h='';const me=d.ti;
 if(d.fired&&k!=='awards'){h=`<div class="seaMu" style="grid-template-columns:1fr;background:#fdeaea"><div style="font:900 16px Nunito;color:#c62828">You have been fired by ${dyNm(me)}.</div><div style="font:800 12.5px Nunito">${d.offers.length?'These programs want to talk:':'No one is calling right now. Take some time off, or start a new dynasty.'}</div></div>
   <div class="dyList" style="margin-top:8px">${d.offers.map(i=>`<div class="dyRow"><span>${dyLg(i,30)}</span><span>${dyNm(i)} <small style="color:#e0a200">${'\u2605'.repeat(d.pres[i])}</small></span><button class="srBtn" data-job="${i}" style="min-height:40px;background:#2e9d4f">Take the job</button></div>`).join('')}</div>
   <div class="seaAct"><button class="srBtn" id="dyRetire" style="background:#6b7280">${d.offers.length?'Retire instead':'Retire (end the dynasty)'}</button></div>`;return steps+h}
 if(k==='awards')h=dyAwardsView(d);
 else if(k==='grad'){const G=dyGrad(d);const h0=d.hist[d.hist.length-1];const pd=Object.entries(d.presD||{});
  h=`<div class="dyKpi"><div>Season<b>${h0.w}-${h0.l}</b></div><div>Job security<b>${h0.dS>=0?'+':''}${h0.dS} &rarr; ${h0.sec}</b></div><div>Prestige<b style="color:#e0a200;letter-spacing:-1px">${dyPresTxt(d.pres[me])}</b></div></div>
  <div class="seaH3">Graduating seniors (${G.sr.length})</div><div class="seaRes">${G.sr.map(p=>`<div><span>${esc(p[0])} <small>${p[1]}</small></span><b>${p[2]}</b></div>`).join('')||'<div>None</div>'}</div>
  <div class="seaH3">Declared for the pro draft (${G.dr.length})</div><div class="seaRes">${G.dr.map(p=>`<div><span>${esc(p[0])} <small>${p[1]} &middot; ${p[3]}</small></span><b>${p[2]}</b></div>`).join('')||'<div>No senior draft picks</div>'}</div>
  ${pd.length?`<div class="seaH3">Prestige changes</div><div class="seaRes">${pd.map(([i,v])=>`<div class="${+i===me?'me':''}"><span>${dyNm(+i)}</span><b style="color:${v>0?'#2e7d32':'#c62828'}">${v>0?'&#9650;':'&#9660;'} ${'\u2605'.repeat(d.pres[i])}</b></div>`).join('')}</div>`:''}
  ${d.offers&&d.offers.length?`<div class="seaH3">Job offers: bigger programs are calling</div><div class="dyList">${d.offers.map(i=>`<div class="dyRow"><span>${dyLg(i,30)}</span><span>${dyNm(i)} <small style="color:#e0a200">${'\u2605'.repeat(d.pres[i])}</small></span><button class="srBtn" data-job="${i}" style="min-height:40px;background:#1f3b73">Take the job</button></div>`).join('')}</div><div class="seaNote">Taking a job means a new roster and a fresh start on job security. Your coach level, skills and history come with you.</div>`:''}`}
 else if(k==='portal'){const P=dyPortal(d);h=`<div class="dyKpi"><div>Transfers added<b>${P.adds} / 4</b></div><div>NIL left<b>${dyMoney(d.nilB-dyNilUsed(d)-(P.spent||0))}</b></div><div>Left your program<b>${P.left.length}</b></div></div>
  ${P.left.length?`<div class="seaH3">Entered the portal (buried on your depth chart)</div><div class="seaRes">${P.left.map(p=>`<div><span>${esc(p[0])} <small>${p[1]}</small></span><b>${p[2]}</b></div>`).join('')}</div>`:''}
  <div class="seaH3">Available transfers</div><div class="dyList">${P.pool.map(x=>`<div class="dyRow ${x.st>0?'me':''}"><span><b>${x.ovr}</b></span><span>${esc(x.nm)} <small>${x.pos} &middot; ${['','FR','SO','JR','SR'][x.yr]} &middot; from ${dyAb(x.from)} &middot; wants ${'\u2605'.repeat(x.wantP)}+ &middot; NIL ${dyMoney(x.ask)}</small></span>${x.st>0?'<small style="color:#2e7d32;font-weight:900">SIGNED</small>':x.st<0?'<small style="color:#c62828">Went elsewhere</small>':`<button class="srBtn" data-pt="${x.id}" style="min-height:38px;background:#1f3b73" ${P.adds>=4?'disabled':''}>Pitch</button>`}</div>`).join('')}</div>`}
 else if(k==='sign'){const S=dySign(d);h=`<div class="dyKpi"><div>Class rank<b>#${S.rank}</b></div><div>Signed<b>${S.signed.length}</b></div><div>Flipped away<b style="color:${S.flip.length?'#c62828':'inherit'}">${S.flip.length}</b></div><div>Walk-ons<b>${S.walk||0}</b></div></div>
  <div class="seaH3">Your class</div><div class="seaRes">${S.signed.map(p=>`<div class="me"><span>${esc(p[0])} <small>${p[1]}</small></span><b style="color:#e0a200">${dyStars(p[2])}</b></div>`).join('')||'<div>Nobody signed. Recruit harder next year.</div>'}</div>
  ${S.flip.length?`<div class="seaH3">Flipped on signing day</div><div class="seaRes">${S.flip.map(p=>`<div><span>${esc(p[0])} <small>${p[1]} &middot; to ${dyAb(p[3])}</small></span><b>${dyStars(p[2])}</b></div>`).join('')}</div>`:''}
  ${S.lost.length?`<div class="seaH3">Offered but signed elsewhere</div><div class="seaRes">${S.lost.slice(0,12).map(p=>`<div><span>${esc(p[0])} <small>${p[1]} &middot; ${dyAb(p[3])}</small></span><b>${dyStars(p[2])}</b></div>`).join('')}</div>`:''}`}
 else if(k==='prog'){const P=dyProg(d);h=`<div class="dyKpi"><div>Team OVR<b>${P.ovr}</b></div><div>Players<b>${d.ro.pl.length}</b></div></div><div class="seaH3">Biggest jumps</div><div class="seaRes">${P.top.map(p=>`<div><span>${esc(p[0])} <small>${p[1]}</small></span><b>${p[2]} &rarr; <span style="color:#2e7d32">${p[3]}</span></b></div>`).join('')}</div><div class="seaNote">Development skill, coordinators and each player's dev trait drive these gains.</div>`}
 else if(k==='staff'){const P=dyStaffPool(d);const st=d.staff;h=`<div class="dyKpi"><div>Staff budget<b>${dyMoney(dyStaffBudget(d))}</b></div><div>Skill points<b>${d.coach.sp}</b></div></div>
  ${['oc','dc'].map(k2=>`<div class="seaH3">${k2==='oc'?'Offensive':'Defensive'} coordinator: ${st[k2]?esc(st[k2].nm)+' '+dyStars(st[k2].st):'vacant'}</div><div class="dyList">${P[k2].map((c,i)=>`<div class="dyRow ${st[k2]&&st[k2].nm===c.nm?'me':''}"><span style="color:#e0a200;font-weight:900">${dyStars(c.st)}</span><span>${esc(c.nm)} <small>${dyMoney(c.cost)} a year</small></span><button class="srBtn" data-hire="${k2}:${i}" style="min-height:38px;background:#1f3b73">Hire</button></div>`).join('')}</div>`).join('')}
  <div class="dyMsg" id="dyHM"></div><div class="seaNote">Spend skill points on the Coach tab.</div>`}
 else if(k==='next'){h=`<div class="seaMu" style="grid-template-columns:auto 1fr"><span>${dyLg(me,56)}</span><div style="font:900 15px Nunito">Year ${d.yr+1} is next for ${dyNm(me)}.<div style="font:800 12px Nunito;color:#5a6274">Team OVR ${dyOvr(d.ro)} &middot; prestige ${'\u2605'.repeat(d.pres[me])} &middot; ${d.ro.pl.length} players</div></div></div>`}
 const last=d.os>=DY_OS.length-1;return steps+h+`<div class="seaAct">${d.os>0?'<button class="srBtn" id="dyOsB" style="background:#6b7280;flex:0 0 auto;min-width:96px">Previous</button>':''}<button class="srBtn" id="dyOsN" style="background:${last?'#2e9d4f':'#1f3b73'}">${last?'Start year '+(d.yr+1):'Continue: '+DY_OS[d.os+1][1]}</button></div>`}
function dyOffBind(panel,api,d){if(d.ph!=='off')return;const $=id=>panel.querySelector('#'+id);const re=()=>{dySave(d);dyHub(panel,api,d,'home')};
 if($('dyOsN'))$('dyOsN').onclick=()=>{if(d.os>=DY_OS.length-1){dyNextYear(d);dySave(d);dyHub(panel,api,d,'home');return}d.os++;re()};if($('dyOsB'))$('dyOsB').onclick=()=>{d.os=Math.max(0,d.os-1);re()};
 panel.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{dyTakeJob(d,+b.dataset.job);d.os=Math.max(d.os,1);re()});
 let b2=0;if($('dyRetire'))$('dyRetire').onclick=()=>{if(!b2){b2=1;$('dyRetire').textContent='Tap again to retire';return}try{localStorage.removeItem(DY_KEY)}catch(e){}dyBack(api)};
 panel.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{dyPortalTry(d,b.dataset.pt);re()});
 panel.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.hire.split(':');const e=dyHire(d,k,+i);dySave(d);dyHub(panel,api,d,'home');const m=panel.querySelector('#dyHM');if(m&&e)m.textContent=e});
 const rv=$('dyReveal');if(rv)rv.onclick=()=>{d.ghRev=1;dySave(d);const w=panel.querySelector('.dyGH .gw');panel.querySelectorAll('.dyGH div').forEach(x=>x.style.opacity='.45');if(w){w.style.opacity='1';w.classList.add('win')}rv.remove();const t=panel.querySelector('#dyGhT');if(t)t.style.display='block'}}
function dyAwardsView(d){const A=d.awards;if(!A||!A.gh)return '<div class="seaNote">No awards this year.</div>';const me=d.ti;const card=(x,win)=>`<div class="${win?'gw':''}${win&&d.ghRev?' win':''}" style="${d.ghRev&&!win?'opacity:.45':''}">${dyLg(x.t,40)}<b>${esc(x.nm)}</b>${x.pos} &middot; ${dyAb(x.t)}<br><small>${x.k==='DEF'?x.s.tk+' tkl &middot; '+x.s.sk+' sk &middot; '+x.s.int+' int':x.s.y+' yds &middot; '+x.s.td+' TD'}</small></div>`;
 const aw=(k,n,x)=>x?`<div class="dyRow ${x.t===me?'me':''}"><span>${dyLg(x.t)}</span><span><b>${n}</b> <small>${esc(x.nm)}, ${x.pos}, ${dyNm(x.t)}</small></span><small>${x.k==='DEF'?x.s.tk+' tkl':x.s.y+' yds'}</small></div>`:'';
 return `<div class="seaMu" style="grid-template-columns:1fr;background:linear-gradient(120deg,#20263a,#0e1220);color:#fff"><div style="font:900 18px 'Baloo 2',Nunito;color:#ffd54f;letter-spacing:1px">GOLDEN HELMET TROPHY</div><div style="font:800 12px Nunito;opacity:.85">The nation's best player. Four finalists are in the room...</div></div>
 <div class="dyGH">${A.fin.map((x,i)=>card(x,i===0)).join('')}</div>${d.ghRev?'':'<div class="seaAct"><button class="srBtn" id="dyReveal" style="background:#b8860b">Open the envelope</button></div>'}
 <div id="dyGhT" style="${d.ghRev?'':'display:none'}"><div class="seaH3">And the Golden Helmet Trophy goes to ${esc(A.gh.nm)} of ${dyNm(A.gh.t)}!</div>
 <div class="seaH3">Position awards</div><div class="dyList">${aw('qb','Silver Arm Award',A.qb)}${aw('rb','Iron Legs Award',A.rb)}${aw('wr','Sure Hands Award',A.wr)}${aw('df','Brick Wall Award',A.df)}<div class="dyRow ${A.coy===me?'me':''}"><span>${dyLg(A.coy)}</span><span><b>Clipboard Award</b> <small>Coach of the year: ${A.coy===me?'Coach '+esc(d.coach.nm):'head coach of '+dyNm(A.coy)}</small></span><small>${dyRecTxt(d,A.coy)}</small></div></div>
 <div class="seaH3">All-Americans (first team)</div><div class="seaRes">${Object.entries(A.aa).map(([k,L])=>L.map(x=>`<div class="${x.t===me?'me':''}"><span>${k} &middot; ${esc(x.nm)}</span><b>${dyAb(x.t)}</b></div>`).join('')).join('')}</div></div>`}
/* ---------- playing a game ---------- */
/* weather: home side's region (neutral sites use yours), snow grows late in the year */
function dyWx(d,m){return wxFor(wxConfOf(m.neu?d.ti:m.a),Math.min(1,d.w/13),d.seed+d.yr*977+d.w*31+m.a*7+m.b)}
function dyGo(api,d){const m=dyMine(d);if(!m)return;const op=m.a===d.ti?m.b:m.a;const wk=d.w,yr=d.yr;const seed=((Math.random()*1e9)|0)+1;let ro;
 function dyOpponent(d,op){
  const roster=ftRoster(dyFT(op),d.seed+d.yr);
  for(const p of roster.players)if(d.fantasyIds?.includes(p.id)){
   const depth=roster.depth[p.pos];
   if(depth.length>1)roster.depth[p.pos]=depth.filter(id=>id!==p.id)
  }
  return ftGameRoster(roster)
 }
 try{ro=[dyGameRo(d.ro,d.lk),dyOpponent(d,op)]}catch(e){console.warn(e);ro=undefined}
 api.panelKey='';api.newGame({rehab:rehabList(d).filter(i=>i.until>injuryWeek(d)),t:[d.ti,op],qlen:(d.q||2)*60,diff:d.diff,seed,ro,wx:dyWx(d,m),hook:{kind:'dynasty',play:dyTrack,end:(st,panel,A)=>dyEnd(st,panel,A,wk,yr)}})}
function dyEnd(st,panel,api,wk,yr){dyCss();const S=api.S;let d=dyLoad();if(!d)return;const g=st.g;const my=g.sc[0],th=g.sc[1];const op=S.cfg.t[1];
 if(!S.dyRec){S.dyRec=1;if(d.w===wk&&d.yr===yr&&dyMine(d)){saveRecovery(d,S);dyPlayed(d,[my,th],g.stats&&g.stats[0]);d=dyLoad();try{S.dyUp=dyStandouts(d,S.dyPS);dySave(d)}catch(e){console.warn(e)}}d=dyLoad()}
 const UP=S.dyUp||[];const prog=UP.length?`<div class="dyProg"><div class="dyProgH">PLAYER PROGRESSION</div>${UP.map(u=>`<div class="dyProgR"><span>#${u.num} ${esc(u.nm)} <small>${u.pos} &middot; ${esc(u.line)}</small></span><span>${u.bo?'<b class="dyBO">BREAKOUT</b>':''}<b>${u.o0} &rarr; ${u.o1}</b></span></div>`).join('')}<div class="dyProgN">Big games raise OVR right away; a big season adds more in the offseason.</div></div>`:'';
 const T=TEAMS[S.cfg.t[0]],O=TEAMS[op];const won=my>th;const L=d.log[d.log.length-1];const champ=d.champ===d.ti&&d.ph==='off';
 panel.innerHTML=`<div class="srPan" id="dyEnd"><div class="srBox" style="max-width:600px"><div class="srHd" style="background:${won?T.p:'#3a4152'}"><div style="flex:1"><h2>${champ?'NATIONAL CHAMPIONS!':won?'Win!':my===th?'Tie':'Loss'} &middot; ${dyRecTxt(d,d.ti)}</h2><div style="font:800 13px Nunito;opacity:.9">${L&&L.tro?(won?'The '+esc(L.tro)+' is yours.':'The '+esc(L.tro)+' goes to '+esc(tName(O))+'.'):won?'Big win for the program.':'The film room awaits.'}</div></div></div>
  <div class="srScroll"><div style="display:flex;justify-content:center;align-items:center;gap:18px;font:900 40px 'Baloo 2',Nunito">${logoSVG(T,56)}<span>${my} - ${th}</span>${logoSVG(O,56)}</div>
  ${prog}<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px"><button class="srBtn" id="dyNext" style="background:#2e9d4f;flex:1">Dynasty hub</button><button class="srBtn" id="dyEx" style="background:#6b7280;flex:1">Exit</button></div>${statTableX(st)}</div></div></div>`;
 panel.querySelector('#dyNext').onclick=()=>dyHub(panel,api,dyLoad(),'home');panel.querySelector('#dyEx').onclick=()=>api.UI.x.click()}
SRVX.dynasty.open=dyOpen;SRVX.dynasty.hub=dyHub;
/* ===== DRAG-TO-THROW (touch; mouse too): slingshot passing for the QB =====
   Thumb down on the right half of the screen and pull BACK. The throw goes the opposite way of the pull (screen-up = downfield),
   pull length = power and distance (short = soft touch pass, long = bullet / deep shot). A dotted arc and a landing ring preview the spot,
   the receiver closest to it lights up. Release throws to that spot (you can lead a man into space). Drag back to the start to cancel.
   The left half stays the run stick. Keyboard 1-5 and the gamepad keep working as before. */
const THR_CSS=`#thrZ{position:absolute;top:56px;bottom:0;right:0;width:50%;pointer-events:none;touch-action:none;z-index:1}#thrZ.on{pointer-events:auto}
#thrC{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.srRcv.aim{box-shadow:0 0 0 4px #ffe14d,0 0 18px 6px rgba(255,225,77,.8)!important;transform:scale(1.22)}
#thrTip{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:min(300px,40vw);background:rgba(10,14,28,.9);border:2px solid #ffe14d;border-radius:14px;padding:10px 12px 10px 58px;font:800 13px/1.35 Nunito;color:#fff;pointer-events:none;z-index:3;display:none}
#thrTip b{color:#ffe14d}#thrTip i{position:absolute;left:12px;top:50%;width:34px;height:34px;margin-top:-17px;border-radius:50%;background:rgba(255,255,255,.85);animation:thrPull 1.6s ease-in-out infinite}
@keyframes thrPull{0%,15%{transform:translate(0,-18px)}60%,80%{transform:translate(-4px,16px)}100%{transform:translate(0,-18px)}}
@media (max-height:460px){#thrTip{font-size:12px;padding:8px 10px 8px 52px;top:44%}#thrZ{top:48px}}`;
function thrMk(o){/* o: {H, touch, S(), view(), me(), ev(), cpu(), rcv() } */
 const st=document.createElement('style');st.textContent=THR_CSS;o.H.appendChild(st);
 const Z=document.createElement('div');Z.id='thrZ';o.H.appendChild(Z);const C=document.createElement('canvas');C.id='thrC';o.H.appendChild(C);const cx=C.getContext('2d');
 const tip=document.createElement('div');tip.id='thrTip';tip.innerHTML='<i></i><b>Slingshot passing:</b> put your thumb down here and pull <b>back</b>. Aim with the angle, power with the length. Let go to throw, slide back to cancel.';o.H.appendChild(tip);
 let D=null,active=false,aimR=-1,lastDraw=0;const T={};
 const MAXR=()=>Math.min(innerWidth,innerHeight)*0.36;
 function ok(){const S=o.S();if(!S||o.cpu())return false;const g=S.g,pl=g.play||{},me=o.me();const st=S;const p=st.P[me.pid];return g.ph==='live'&&pl.k==='pass'&&!pl.thrown&&!pl.scr&&st.B.st==='held'&&st.B.c===me.pid&&p&&p.role==='QB'}
 /* screen pull -> world spot */
 function aim(){const S=o.S(),v=o.view();if(!D||!S||!v)return null;const me=o.me();const qb=S.P[me.pid];if(!qb)return null;
  const dx=D.x0-D.x,dy=D.y0-D.y;const len=Math.hypot(dx,dy);if(len<22)return{cancel:1};const pw=clamp((len-22)/(MAXR()-22),0,1);
  const cam=v.CAM;const fw=new THREE.Vector3();cam.getWorldDirection(fw);fw.y=0;if(fw.lengthSq()<1e-4)fw.set(0,0,1);fw.normalize();const rx=-fw.z,rz=fw.x;
  const sx=dx/len,sy=-dy/len;/* screen: up is downfield */let wx=rx*sx+fw.x*sy,wz=rz*sx+fw.z*sy;const wl=Math.hypot(wx,wz)||1;wx/=wl;wz/=wl;
  const maxD=Math.min(thpMax(qb),52);const dist=4+pw*(maxD-4);const tx=clamp(qb.x+wx*dist,-HW-1,HW+1),tz=clamp(qb.z+wz*dist,-EZ_LIM,EZ_LIM);
  const v0=(14+12*pw)*thpF(qb);const Tt=hyp(tx-qb.x,tz-qb.z)/v0+0.05;
  /* receiver nearest to where the ball lands (using where he will be by then) */const pl=S.g.play;let best=-1,bd=1e9;(pl.rcv||[]).forEach((ri,i)=>{const r=S.P[ri];if(!r||r.st)return;const px=r.x+r.vx*Tt*0.7,pz=r.z+r.vz*Tt*0.7;const d=hyp(px-tx,pz-tz);if(d<bd){bd=d;best=i}});
  return{tx,tz,pw,T:Tt,qb,r:best,near:bd}}
 function draw(a){const W=C.clientWidth,H=C.clientHeight;if(C.width!==W||C.height!==H){C.width=W;C.height=H}cx.clearRect(0,0,W,H);if(!a||!D)return;const v=o.view();
  /* the pull line */cx.lineWidth=3;cx.strokeStyle='rgba(255,255,255,.55)';cx.setLineDash([]);cx.beginPath();cx.moveTo(D.x0,D.y0);cx.lineTo(D.x,D.y);cx.stroke();cx.fillStyle='rgba(255,255,255,.3)';cx.beginPath();cx.arc(D.x0,D.y0,14,0,7);cx.fill();
  if(a.cancel){cx.fillStyle='rgba(255,255,255,.8)';cx.font='900 13px Nunito';cx.textAlign='center';cx.fillText('pull back to aim',D.x0,D.y0-24);return}
  const col=a.pw>0.72?'#ff8a3d':a.pw>0.35?'#ffe14d':'#9be7ff';const h=G_*a.T*a.T/8;const N=22;
  for(let i=1;i<=N;i++){const u=i/N;const x=lerp(a.qb.x,a.tx,u),z=lerp(a.qb.z,a.tz,u),y=lerp(1.9,1.3,u)+4*h*u*(1-u);const s=v.toScreen(x,y,z);if(!s.on)continue;cx.fillStyle=col;cx.globalAlpha=0.35+0.65*u;cx.beginPath();cx.arc(s.x,s.y,2.2+u*2.2,0,7);cx.fill()}cx.globalAlpha=1;
  /* landing ring: project a circle on the turf */cx.strokeStyle=col;cx.lineWidth=3;cx.beginPath();for(let k=0;k<=24;k++){const an=k/24*PI*2;const s=v.toScreen(a.tx+Math.cos(an)*1.3,0.05,a.tz+Math.sin(an)*1.3);k?cx.lineTo(s.x,s.y):cx.moveTo(s.x,s.y)}cx.stroke();
  const c0=v.toScreen(a.tx,0.05,a.tz);cx.fillStyle=col;cx.font='900 12px Nunito';cx.textAlign='center';cx.fillText(a.pw>0.72?'BULLET':a.pw>0.35?'FIRM':'TOUCH',c0.x,c0.y+22)}
 const down=e=>{if(!ok())return;if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();e.stopPropagation();D={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};try{Z.setPointerCapture(e.pointerId)}catch(x){}tip.style.display='none'};
 const move=e=>{if(!D||e.pointerId!==D.id)return;D.x=e.clientX;D.y=e.clientY};
 const up=e=>{if(!D||e.pointerId!==D.id)return;D.x=e.clientX;D.y=e.clientY;const a=aim();D=null;draw(null);setAim(-1);
  if(!a||a.cancel||a.r<0||!ok())return;o.ev().thr={r:a.r,pw:a.pw<0.33?Math.max(0.12,a.pw):a.pw,sx:+a.tx.toFixed(2),sz:+a.tz.toFixed(2)};T.n=(T.n||0)+1;if(!SRV_PREF.thrTip){SRV_PREF.thrTip=1;savePref()}};
 const cancel=e=>{if(D&&e.pointerId===D.id){D=null;draw(null);setAim(-1)}};
 Z.addEventListener('pointerdown',down);Z.addEventListener('pointermove',move);Z.addEventListener('pointerup',up);Z.addEventListener('pointercancel',cancel);
 function setAim(i){/* the HUD rewrites the icon classes every frame, so re-apply */aimR=i;const L=o.rcv();L.forEach((b,k)=>b.classList.toggle('aim',k===i))}
 function frame(){const on=ok();active=on;Z.classList.toggle('on',on);const L=o.rcv();if(o.touch)L.forEach(b=>b.style.pointerEvents=on?'none':'');
  tip.style.display=on&&o.touch&&!SRV_PREF.thrTip&&!D?'block':'none';
  if(!on){if(D){D=null;draw(null)}setAim(-1);if(lastDraw){lastDraw=0;draw(null)}return}
  if(D){const a=aim();draw(a);lastDraw=1;setAim(a&&!a.cancel?a.r:-1)}else if(lastDraw){lastDraw=0;draw(null)}}
 return{frame,aim,get drag(){return D},stats:T,zone:Z,
  /* test hook: simulate a pull from (x0,y0) to (x,y) in screen px and return the aim */probe:(x0,y0,x,y)=>{D={id:-1,x0,y0,x,y};const a=aim();D=null;return a}}}
/* ===== WEATHER: clear / rain / snow / wind. S.cfg.wx = {k, mph, dir}. dir is the angle the wind blows TOWARD in field
   coordinates (x across, z along the field). Effects (all through S.cfg.wx, so a clear game is untouched):
   - passes drift with the wind (the flight visibly bends), kicks are pushed by it (head / tail / crosswind)
   - rain + snow: a wetter ball (a bit less accurate, tackles can knock it loose), slick turf (less traction, cuts can slip)
   - snow + rain: kicks carry a little less
   HUD: a small "WIND 12 mph" tag with an arrow that follows the camera, plus cheap 2D rain / snow particles.
   Picked in the Quick Play menu (an option row, no in-game buttons); Season + Dynasty roll it by region and week. ===== */
const WXC={fum:0,slip:0};
const WX_KINDS=[['clear','Clear'],['rain','Rain'],['snow','Snow'],['wind','Windy'],['rand','Random']];
const WX_NAME={clear:'Clear',rain:'Rain',snow:'Snow',wind:'Windy'};
/* regional odds by conference: rain, snow (late season), strong wind */
const WX_CLIM={lst:[.12,.03,.22],mag:[.22,.02,.1],sat:[.3,0,.12],brl:[.2,.12,.1],lks:[.17,.34,.2],bpr:[.12,.24,.3],smt:[.06,.28,.18],pac:[.22,.04,.12],cle:[.18,.16,.15],clw:[.15,.06,.2]};
function wxMake(k,rng){rng=rng||Math.random;const dir=rng()*PI*2;
 const mph=k==='wind'?Math.round(13+rng()*12):k==='clear'?Math.round(rng()*7):Math.round(3+rng()*9);
 return{k,mph,dir:+dir.toFixed(3)}}
function wxPick(v){if(!v||v==='clear')return null;if(v==='rand'){const r=Math.random();v=r<.4?'clear':r<.62?'rain':r<.8?'wind':'snow';if(v==='clear')return wxMake('clear')}
 return WX_NAME[v]?wxMake(v):null}
/* season / dynasty: deterministic from the save seed, the week and the home team's region */
function wxFor(conf,frac,seed){const c=WX_CLIM[conf]||[.15,.08,.15];const rng=mkRng((seed|0)*31+7);rng();
 const snow=c[1]*clamp((frac-0.45)/0.45,0,1),r=rng();
 const k=r<snow?'snow':r<snow+c[0]?'rain':r<snow+c[0]+c[2]?'wind':'clear';return wxMake(k,rng)}
const wxConfOf=i=>{const T=TEAMS[i];return T&&T.ftT?T.ftT.conf:''};
const wxOn=S=>S&&S.cfg&&S.cfg.wx&&S.cfg.wx.k?S.cfg.wx:null;
const wxWet=S=>{const w=wxOn(S);return w&&(w.k==='rain'||w.k==='snow')?w.k:''};
function wxVec(S){const w=wxOn(S);if(!w||!w.mph)return{x:0,z:0,m:0};return{x:Math.sin(w.dir)*w.mph,z:Math.cos(w.dir)*w.mph,m:w.mph}}
function wxTrac(S){const k=wxWet(S);return k==='snow'?0.8:k==='rain'?0.88:1}
/* a pass: the ball drifts by half the wind push over its flight; the extra lands on the target spot, the flight bends into it */
function wxThrow(S,B){B.wdx=0;B.wdz=0;const w=wxOn(S);if(!w)return;const v=wxVec(S),T=B.T||1;const a=0.06;
 B.wdx=0.5*a*v.x*T*T;B.wdz=0.5*a*v.z*T*T;
 const wet=wxWet(S);if(wet){/* slick ball: a little extra spray */const e=(wet==='snow'?0.35:0.3)*(0.4+T*0.4),an=S.rng()*PI*2,r=Math.abs(gauss(S))*e;B.wdx+=Math.cos(an)*r;B.wdz+=Math.sin(an)*r}
 B.tx+=B.wdx;B.tz+=B.wdz;B.tx=clamp(B.tx,-HW-2,HW+2)}
/* kicks: wind acceleration every step, a little drag in rain / snow */
const WX_KA=0.07;
function wxKickStep(S,B){const w=wxOn(S);if(!w)return;const v=wxVec(S);B.vx+=v.x*WX_KA*DT;B.vz+=v.z*WX_KA*DT;
 const wet=wxWet(S);if(wet){const k=wet==='snow'?0.075:0.05;B.vx*=1-k*DT;B.vz*=1-k*DT}}
/* at launch: CPU kickers play the wind (not perfectly), and the landing guess the returners use includes it */
function wxKickLaunch(S,B,hum){const w=wxOn(S);if(!w)return;const v=wxVec(S),T=B.T||2;
 if(!hum){const f=0.75+S.rng()*0.25;B.vx-=v.x*WX_KA*T*0.5*f;if(B.kind==='fg')B.vz-=v.z*WX_KA*T*0.5*f}
 B.tx=B.x+B.vx*T+0.5*v.x*WX_KA*T*T;B.tz=B.z+B.vz*T+0.5*v.z*WX_KA*T*T}
/* a regular tackle in the wet can jar it loose */
function wxFumble(S,c){const k=wxWet(S);if(!k)return false;if(S.force.wxFum){S.force.wxFum=0;WXC.fum++;return true}if(c.role==='K'||c.role==='P')return false;const f=S.rng()<(k==='rain'?0.022:0.018);if(f)WXC.fum++;return f}
/* hard cuts on slick turf (players without the ball) */
function wxSlip(S,p,el,sp){const k=wxWet(S);if(!k||p.st||S.g.ph!=='live'||S.B.c===p.i)return;if(p.slc>0){p.slc-=DT;return}
 if(sp<5.6||el<sp*1.15)return;p.slc=2.5;if(!(S.force.wxSlip||S.rng()<(k==='snow'?0.2:0.14)))return;S.force.wxSlip=0;
 WXC.slip++;p.st=1;p.dn=0.55;p.mv=null;p.vx*=0.4;p.vz*=0.4;evt(S,'slip',{p:p.i});
 const pl=S.g.play,c=S.B.st==='held'?S.P[S.B.c]:null;if(pl&&p.tm===pl.d&&c&&hyp(c.x-p.x,c.z-p.z)<9)say(S,['He slips on the '+(k==='snow'?'snow':'wet turf')+'!','Lost his footing!','Down goes the defender, the field is slick!'][S.rng()*3|0])}
/* ---------- menu row (Quick Play setup) ---------- */
(()=>{const m0=SRVX.menu;SRVX.menu=(panel,api,get)=>{m0(panel,api,get);try{wxRow(panel)}catch(e){console.warn(e)}}})();
function wxRow(panel){if(panel.querySelector('#wxRow'))return;const q=panel.querySelector('#srMenu [data-q]');const row=q&&q.closest('.srOpt');if(!row)return;
 const cur=SRV_PREF.wx||'clear';const d=document.createElement('div');d.className='srOpt';d.id='wxRow';
 d.innerHTML='Weather: '+WX_KINDS.map(([k,n])=>`<button data-wx="${k}" class="${k===cur?'on':''}">${n}</button>`).join('');row.parentNode.insertBefore(d,row.nextSibling);
 d.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{SRV_PREF.wx=b.dataset.wx;savePref();d.querySelectorAll('[data-wx]').forEach(x=>x.classList.toggle('on',x===b))})}
/* ---------- HUD tag + particles ---------- */
let WXH=null;
function wxHudInit(){if(WXH&&WXH.c.isConnected)return WXH;const root=document.getElementById('srv');if(!root)return null;const cv=root.querySelector('canvas');
 const c=document.createElement('canvas');c.id='srWxC';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';if(cv&&cv.parentNode===root)root.insertBefore(c,cv.nextSibling);else root.insertBefore(c,root.firstChild);
 const t=document.createElement('div');t.id='srWx';t.style.cssText='display:none;position:absolute;left:12px;top:56px;background:rgba(10,16,30,.82);color:#fff;font:900 11.5px Nunito;letter-spacing:1px;padding:3px 9px 3px 7px;border-radius:7px;box-shadow:0 2px 6px rgba(0,0,0,.4);pointer-events:none;white-space:nowrap';
 root.appendChild(t);WXH={c,x:c.getContext('2d'),t,P:[],k:'',last:0,sig:''};return WXH}
function wxFrame(st,view,on){const w=on&&st?wxOn(st):null;const H=wxHudInit();if(!H)return;const spr=document.getElementById('srSpr');
 if(!w){if(H.k){H.k='';H.x.clearRect(0,0,H.c.width,H.c.height);H.t.style.display='none';if(spr)spr.style.top='56px'}return}
 const now=performance.now(),dt=Math.min(0.05,H.last?(now-H.last)/1000:0.016);H.last=now;
 /* tag: icon + kind + wind with an arrow rotated to match the camera */
 let ang=0;if(w.mph>0&&view&&view.toScreen){const bx=st.B?st.B.x:0,bz=st.B?st.B.z:0;const v=wxVec(st);const a=view.toScreen(bx,1,bz),b=view.toScreen(bx+v.x/v.m*6,1,bz+v.z/v.m*6);ang=Math.atan2(b.y-a.y,b.x-a.x)}
 const ic=w.k==='rain'?'\u2602 RAIN \u00b7 ':w.k==='snow'?'\u2744 SNOW \u00b7 ':'';const sig=ic+w.mph+'|'+Math.round(ang*12);
 if(sig!==H.sig){H.sig=sig;H.t.innerHTML=ic+(w.mph>0?'WIND '+w.mph+' mph <b style="display:inline-block;vertical-align:-3px;margin-left:4px;transform:rotate('+ang.toFixed(2)+'rad)"><svg width="15" height="15" viewBox="0 0 14 14"><path d="M1.5 7h9.5M7.5 3l4 4-4 4" stroke="#ffd54f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></b>':'CALM')}
 H.t.style.display='block';if(spr)spr.style.top='86px';
 /* particles: rain streaks / snow flakes, count scaled to the screen so phones stay cheap */
 const c=H.c,W=c.clientWidth|0,Hh=c.clientHeight|0;if(!W||!Hh)return;const dpr=Math.min(1.5,devicePixelRatio||1);
 if(c.width!==Math.round(W*dpr)||c.height!==Math.round(Hh*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(Hh*dpr)}const x=H.x;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,Hh);
 if(w.k!=='rain'&&w.k!=='snow'){H.k=w.k;H.P.length=0;return}
 const N=Math.round(clamp(W*Hh/(w.k==='rain'?5200:7000),40,170));if(H.k!==w.k){H.P.length=0;H.k=w.k}
 while(H.P.length<N)H.P.push({x:Math.random()*W,y:Math.random()*Hh,s:0.5+Math.random()*0.8,o:Math.random()*6});H.P.length=N;
 const sx=Math.cos(ang)*w.mph*(w.k==='rain'?9:6);/* screen drift from the wind */
 if(w.k==='rain'){x.fillStyle='rgba(30,40,60,.10)';x.fillRect(0,0,W,Hh);x.strokeStyle='rgba(200,215,235,.55)';x.lineWidth=1.1;x.beginPath();
  for(const p of H.P){const vy=620*p.s,vx=sx*p.s;p.x+=vx*dt;p.y+=vy*dt;if(p.y>Hh){p.y=-10;p.x=Math.random()*W}if(p.x>W+10)p.x-=W+20;if(p.x<-10)p.x+=W+20;x.moveTo(p.x,p.y);x.lineTo(p.x-vx*0.022,p.y-vy*0.022)}x.stroke()}
 else{x.fillStyle='rgba(235,240,250,.07)';x.fillRect(0,0,W,Hh);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();
  for(const p of H.P){p.o+=dt*1.6;const vy=55*p.s+25,vx=sx*p.s+Math.sin(p.o)*14;p.x+=vx*dt;p.y+=vy*dt;if(p.y>Hh){p.y=-6;p.x=Math.random()*W}if(p.x>W+6)p.x-=W+12;if(p.x<-6)p.x+=W+12;const r=1+p.s*1.5;x.moveTo(p.x+r,p.y);x.arc(p.x,p.y,r,0,PI*2)}x.fill()}}
/* forecast text for the season / dynasty screens */
function wxTxt(w){if(!w)return 'Clear';return (WX_NAME[w.k]||'Clear')+(w.mph>=10?' \u00b7 wind '+w.mph+' mph':w.k==='wind'?' \u00b7 '+w.mph+' mph':'')}
SRVX.wx={make:wxMake,pick:wxPick,forecast:wxFor,txt:wxTxt,thr:wxThrow,kickStep:wxKickStep,trac:wxTrac,C:WXC,KA:WX_KA};
/* ===== MODES ROW on the main menu: Quick Play (first, = Kick off) + Season + Dynasty + Prospect Path (career). Wraps SRVX.menu (draft / team builder row) without touching it. ===== */
const MD_CSS=`.mdRow{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:8px;margin:0 0 10px}.mdRow button{min-height:58px;border:0;border-radius:14px;color:#fff;text-align:left;padding:6px 12px 6px 56px;position:relative;box-shadow:0 4px 0 rgba(0,0,0,.22);font:900 16px "Baloo 2",Nunito;line-height:1.1}
.mdRow button small{display:block;font:700 11.5px Nunito;opacity:.9;margin-top:2px}.mdRow button i{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:20px}
.mdRow button i svg.mdI{width:24px;height:28px}.mdRow button b.cont{position:absolute;right:6px;top:-8px;box-shadow:0 2px 4px #0006;font:900 9.5px Nunito;letter-spacing:.6px;background:#ffcb05;color:#1d2433;border-radius:6px;padding:1px 6px}
@media (max-height:460px){.mdRow{gap:6px}.mdRow button{min-height:50px;font-size:14.5px;padding:5px 8px 5px 46px}.mdRow button i{left:8px;width:30px;height:30px}.mdRow button small{font-size:10px}}`;
(()=>{const m0=SRVX.menu;SRVX.menu=(panel,api,get)=>{m0(panel,api,get);try{mdRow(panel,api,get)}catch(e){console.warn(e)}}})();
function mdRow(panel,api,get){if(panel.querySelector('#mdRow'))return;const sc=panel.querySelector('#srMenu .srScroll');if(!sc)return;
 if(!document.getElementById('mdCss')){const st=document.createElement('style');st.id='mdCss';st.textContent=MD_CSS+SEA_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
 const s=seaLoad(),c=typeof crLoad==='function'?crLoad():null,dy=typeof dyPeek==='function'?dyPeek():null;
 const d=document.createElement('div');d.className='mdRow';d.id='mdRow';
 d.innerHTML=`<button id="mdQuick" style="background:linear-gradient(135deg,#2e9d4f,#17602d)"><i><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5l11 7-11 7z" fill="#fff"/></svg></i>Quick Play<small>Full game, offense only or defense only</small></button><button id="mdSeason" style="background:linear-gradient(135deg,#b8860b,#7a5200)"><i>${seaCup('mdI')}</i>Season${s&&!s.done?'<b class="cont">CONTINUE</b>':''}<small>${s&&!s.done?esc(TEAMS[s.ti].a)+' '+seaRecTxt(s,s.ti)+' &middot; '+(s.w<SEA_WEEKS?'week '+(s.w+1):'playoffs'):'Schedule, standings, playoffs, trophy'}</small></button>
  <button id="mdDynasty" style="background:linear-gradient(135deg,#a0441a,#4a1d08)"><i><svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 9h16v10H4z" fill="#ffcb05"/><path d="M3 9l9-5 9 5z" fill="#fff"/><path d="M7 11v6M10.5 11v6M13.5 11v6M17 11v6" stroke="#7a3b12" stroke-width="1.6"/></svg></i>Dynasty${dy?'<b class="cont">CONTINUE</b>':''}<small>${dy?esc(dy._ab||TEAMS[dy.ti].a)+' &middot; year '+dy.yr+' &middot; '+esc(dyStage(dy)):'Coach mode: recruit, NIL, portal, playoff'}</small></button>
  <button id="mdCareer" style="background:linear-gradient(135deg,#6a1b9a,#2a0f4a)"><i><svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffcb05" stroke="#7a5200" stroke-width="1.2"/></svg></i>Prospect Path${c&&!c.done?'<b class="cont">CONTINUE</b>':''}<small>${c&&!c.done?esc(c.nm)+' &middot; '+crStage(c):'Your player: high school, recruiting, college, draft day'}</small></button>`;
 sc.insertBefore(d,sc.firstChild);
 d.querySelector('#mdQuick').onclick=()=>{panel.querySelector('#srRolePicker').showModal()};d.querySelector('#mdSeason').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();seaStart(panel,api,get)};
 d.querySelector('#mdDynasty').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();dyOpen(panel,api)};d.querySelector('#mdCareer').onclick=()=>{if(typeof crOpen==='function')crOpen(panel,api)}}
/* ---------- online 1v1 (host authoritative) ----------
   Room 'srv-<CODE>' through window.claude.use('room') (mpq.js).
   Host runs the only simulation. The friend sends inputs (stick + button events with ids, resent until acked).
   Host sends snapshots at 20 Hz; the friend interpolates 100 ms behind and predicts their own player.
   Host is team 0, the friend team 1, so each of you plays offense and defense as possession changes.
   Topics: hi (hello + team), cfg (start a game), in (friend input), sn (snapshot), rm (rematch), bye. */
const SRV_CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function srvCode(){let s='';for(let i=0;i<4;i++)s+=SRV_CODE_CH[Math.floor(Math.random()*SRV_CODE_CH.length)];return s}
function srvName(){try{return (window.PQMP&&PQMP.name)||(window.GBX&&GBX.nm)||'Coach'}catch(e){return 'Coach'}}
const r2=v=>Math.round(v*100)/100;
function snapG(g){const o=Object.assign({},g);o.pick=[!!g.pick[0],!!g.pick[1]];if(g.play)o.play=Object.assign({},g.play,{oP:g.play.oP?(g.play.oP.id||g.play.oP):null,dP:g.play.dP?(g.play.dP.id||g.play.dP):null,tch:null});return o}
function unsnapG(o){const g=JSON.parse(JSON.stringify(o));if(g.play){if(typeof g.play.oP==='string')g.play.oP=PLAYS_O.find(p=>p.id===g.play.oP)||(/^cu_/.test(g.play.oP)?{id:g.play.oP,n:'Custom play',k:g.play.k,f:'SG',r:{},blk:{},run:{c:'RB',p:[[0,-1],[0,4]],h:0.5},custom:1,remote:1}:null);if(typeof g.play.dP==='string')g.play.dP=PLAYS_D.find(p=>p.id===g.play.dP)||null}return g}
const PF=['x','z','f','vx','vz','st','mk','mt','md','an','hb','num','role','stam','pre','cele','big'];
function snapP(P){return P.map(p=>PF.map(k=>{const v=p[k];return typeof v==='number'?r2(v):v}))}
function srvNetStart(api,o){
 /* o: {code, host:1|0, t:[my, op], q} */
 const code=String(o.code||srvCode()).toUpperCase();const host=!!o.host;
 const N={host,client:!host,code,key:Math.random().toString(36).slice(2,10),room:null,peer:null,peerName:'',game:0,closed:false,started:false,
  lastIn:0,lastSn:0,evBuf:[],stepN:0,pend:[],evId:0,ack:0,lastSend:0,buf:[],off:null,pred:{x:0,z:0,id:-1},rm:[0,0],bot:false,lp:-1,status:'Connecting...'};
 let myT=o.t?o.t[0]:0,myOp=o.t?o.t[1]:1;const qlen=(o.q||4)*60;let peerT=null;let hostT=null;
 const offs=[];const panel=()=>api.UI.hud.querySelector('#srPanel');
 const esc_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* ---- waiting room panel ---- */
 function lobbyUI(){if(N.started||N.drafting)return;const p=panel();if(!p)return;api.panelKey='menu';
  const T=TEAMS[myT];const pt=peerT!=null?TEAMS[peerT]:null;
  p.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:560px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1"><h2>Friends match</h2><div style="font:800 12.5px Nunito;opacity:.9">${host?'You host. Share the code with your friend.':'Joining your friend.'}</div></div></div>
  <div class="srScroll" style="text-align:center"><div style="font:800 13px Nunito;color:#5a6274">Join code</div><div id="srCode" style="font:900 46px 'Baloo 2',Nunito;letter-spacing:8px;color:#1d2433">${code}</div>
  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin:8px 0">${logoSVG(T,48)}<b style="font:900 18px Nunito">${esc_(tName(T))}</b><span style="font:900 16px Nunito;color:#5a6274">vs</span>${pt?logoSVG(pt,48)+'<b style="font:900 18px Nunito">'+esc_(tName(pt))+'</b>':'<b style="font:900 16px Nunito;color:#5a6274">waiting...</b>'}</div>
  <div id="srNetSt" style="font:800 14px Nunito;margin:6px 0">${esc_(N.status)}</div>
  ${SRVX.mhLobby(N)}${SRVX.lobbyOpt(N)}${host?`<button class="srBtn" id="srNetGo" style="background:#2e9d4f;min-width:220px;${N.peer?'':'opacity:.45'}" ${N.peer?'':'disabled'}>Kick off</button>`:''}
  <div style="font:700 12px Nunito;color:#5a6274;margin-top:8px">${host?'Friends in your party lobby get an invite automatically. ':''}You are ${host?'the home team':'the away team'}. You both play offense and defense: whoever has the ball is on offense. Pick plays in secret!</div></div></div></div>`;
  const b=p.querySelector('#srNetGo');SRVX.lobbyBind(N,p,lobbyUI);SRVX.mhBind(N,p,lobbyUI);if(b)b.onclick=()=>{if(N.peer){if(N.draftOn)SRVX.netDraftStart(N,api,startGame,myT,peerT!=null?peerT:myOp);else startGame()}}}
 function setStatus(s){N.status=s;const e=api.UI.hud.querySelector('#srNetSt');if(e)e.textContent=s;else if(!N.started)lobbyUI()}
 /* ---- connect ---- */
 (async()=>{try{if(!window.claude||!window.claude.use)throw new Error('no room api');const NS=await window.claude.use('room');if(N.closed)return;const room=await NS.join('srv-'+code.toLowerCase());if(N.closed){try{room.leave()}catch(e){}return}N.room=room;SRVX.netRoom(N,api,room,offs);
   room.presence({r:host?'h':'c',n:srvName(),t:myT,ts:SRVX.spec(myT),k:N.key,gr:gearNetOut(myT),cp:SRVX.cpMine()});
   offs.push(room.onPeers(ch=>{const others=ch.peers.filter(q=>!q.isMe&&q.presence&&(q.presence.r===(host?'c':'h')));const cur=others[0]||null;
    if(cur&&host)try{gearPeer(cur.presence.gr)}catch(e){}
    if(cur&&(!N.peer||N.peer!==cur.peer)){N.peer=cur.peer;N.peerName=String(cur.presence.n||'Friend').slice(0,24);if(host){peerT=SRVX.tIdx(cur.presence);if(peerT===myT)peerT=myOp}else hostT=SRVX.tIdx(cur.presence);
     setStatus(host?N.peerName+' is here. Press Kick off!':'Connected to '+N.peerName+'. Waiting for the kickoff...');if(N.bot)unbot();if(!N.started)lobbyUI()}
    if(!cur&&N.peer){const was=N.peer;N.peer=null;if(N.started)friendGone();else{peerT=null;setStatus(host?'Your friend left. Waiting...':'The host left.');lobbyUI()}}
    else if(cur&&host&&!N.started){const t=SRVX.tIdx(cur.presence);const pt=t===myT?myOp:t;if(pt!==peerT){peerT=pt;lobbyUI()}}if(host)SRVX.mhPeers(N,api,others,lobbyUI)}));
   offs.push(room.on('cfg',m=>{if(host||m.isMe)return;const d=m.data;if(!d||d.c!==code)return;N.game=d.n;N.started=true;N.rm=[0,0];N.buf.length=0;N.off=null;N.lastSn=performance.now();
    N.drafting=0;try{gearNetIn(d.gr)}catch(e){}{const mm=SRVX.mhMe(N,d);N.hs=d.hs||null;api.netClientGame({t:SRVX.mapT(d),qlen:d.q,seed:d.s,meTm:mm.tm,cap:mm.cap,multi:mm.multi,ro:d.rd?SRVX.rdRo(d.rd):(d.ro||null)})}N.status='';}));
   offs.push(room.on('sn',m=>{if(host||m.isMe)return;const d=m.data;if(!d||d.n!==N.game||!N.started)return;onSnap(d)}));
   offs.push(room.on('in',m=>{if(!host||m.isMe)return;const d=m.data;if(!d||!N.started||d.n!==N.game)return;onInput(d)}));
   offs.push(room.on('rm',m=>{if(m.isMe)return;const d=m.data;if(!d)return;N.rm[1]=1;api.netRm&&api.netRm();if(host&&N.rm[0])startGame()}));
   offs.push(room.on('bye',m=>{if(m.isMe)return;if(N.hs&&N.hs.length>1)return;if(N.started)friendGone();else{N.peer=null;peerT=null;setStatus('Your friend left.');}}));
   setStatus(host?'Waiting for your friend to join with the code...':'Looking for the host...');
   if(host)partyInvite(code,true);
  }catch(e){console.warn('srv net',e);setStatus('Online play is not available here: '+(e.message||e))}})();
 lobbyUI();
 /* ---- host: start / restart a game ---- */
 function startGame(){if(!host||!N.room)return;N.game++;N.started=true;N.rm=[0,0];N.bot=false;N.lastIn=performance.now();
  const t=[myT,peerT!=null?peerT:myOp];const seed=((Math.random()*1e9)|0)+1;
  const ro=N.ro||null;const mh=SRVX.mhHost(N);N.room.emit('cfg',{c:code,n:N.game,t,q:qlen,s:seed,rd:ro?N.rd||null:null,ro:ro&&!N.rd?ro:null,ts:t.map(SRVX.spec),hs:N.hs,gr:gearNetPack(t)});api.netHostGame(Object.assign({t,qlen,seed,ro},mh));N.evBuf.length=0;N.stepN=0;N.inEv=0}
 /* ---- host side ---- */
 N.afterStep=evs=>{if(!host||!N.started)return;const S=api.S;S.picked=[!!S.g.pick[0],!!S.g.pick[1]];for(const e of evs)N.evBuf.push(e);N.stepN++;
  SRVX.mhIdle(N,api);if(N.peer&&!N.bot&&performance.now()-N.lastIn>5000)botTake();
  if(N.stepN%3===0&&N.room){const pc=S.cfg.hum.find(c=>c.id==='peer');const msg={n:N.game,t:r2(S.t),g:snapG(S.g),P:snapP(S.P),B:Object.assign({},S.B),ev:N.evBuf.splice(0),pid:pc?pc.pid:-1,ack:N.inEv|0,pids:SRVX.mhPids(N,S),acks:N.hs&&N.hs.length>1?N.inK:null};try{N.room.emit('sn',msg)}catch(e){}}};
 function onInput(d){const IN=api.IN;const S=api.S;if(!S)return;N.lastIn=performance.now();if(SRVX.mhInput(N,api,d))return;if(N.bot)unbot();const ip=IN.peer||(IN.peer={mx:0,mz:0,ev:{}});ip.mx=+d.mx||0;ip.mz=+d.mz||0;ip.spr=d.spr?1:0;ip.ax=+d.ax||0;
  for(const e of d.e||[]){if(e[0]<=(N.inEv|0))continue;N.inEv=e[0];ip.ev[e[1]]=e[2]}}
 function botTake(){const S=api.S;if(!S)return;const pc=S.cfg.hum.find(c=>c.id==='peer');if(!pc||pc.bot)return;pc.bot=true;N.bot=true;const g=S.g;if(g.ph==='call'&&!g.pick[pc.tm])g.pick[pc.tm]=cpuPick(S,pc.tm);
  api.say(N.peerName+' disconnected. The CPU takes over '+TEAMS[S.cfg.t[pc.tm]].c+'.');api.banner('FRIEND LEFT','CPU takes over','#ffd54f')}
 function unbot(){const S=api.S;if(!S||!host)return;const pc=S.cfg.hum.find(c=>c.id==='peer');if(pc&&pc.bot){pc.bot=false;N.bot=false;api.say(N.peerName+' is back in the game.')}}
 /* ---- client side ---- */
 function onSnap(d){const now=performance.now()/1000;N.lastSn=performance.now();const off=d.t-now;N.off=N.off==null?off:Math.max(N.off-0.002,Math.min(off,N.off+0.5));if(off>N.off)N.off=off;
  N.buf.push(d);while(N.buf.length>40)N.buf.shift();
  const S=api.S;if(!S)return;S.g=unsnapG(d.g);S.picked=d.g.pick;S.mePid=d.pids&&d.pids[N.key]!=null?d.pids[N.key]:d.pid;Object.assign(S.B,d.B);
  for(let i=0;i<S.P.length;i++){const a=d.P[i],p=S.P[i];for(let k=2;k<PF.length;k++)p[PF[k]]=a[k]}
  {const ak=d.acks&&d.acks[N.key]!=null?d.acks[N.key]:d.ack;N.pend=N.pend.filter(e=>e[0]>ak)}if(d.ev&&d.ev.length)api.handleEv(d.ev)}
 N.frame=dt=>{const S=api.S;if(!S||!N.started)return;const now=performance.now();
  /* collect button events typed this frame */const ev=api.IN.me.ev;for(const k in ev){N.pend.push([++N.evId,k,ev[k]])}api.IN.me.ev={};
  if(now-N.lastSend>=50&&N.room){N.lastSend=now;const I=api.IN.me;try{N.room.emit('in',{k:N.key,n:N.game,mx:r2(I.mx||0),mz:r2(I.mz||0),spr:I.spr?1:0,ax:r2(I.ax||0),e:N.pend.slice(-24)})}catch(e){}}
  if(now-N.lastSn>6000&&!N.closed){hostGone()}};
 N.view=()=>{const S=api.S;const b=N.buf;if(!b.length||N.off==null)return S;const rt=performance.now()/1000+N.off-0.1;let a=b[0],c=b[b.length-1];
  for(let i=0;i<b.length-1;i++){if(b[i].t<=rt&&b[i+1].t>=rt){a=b[i];c=b[i+1];break}}if(rt>=c.t)a=c;
  const u=c.t>a.t?clamp((rt-a.t)/(c.t-a.t),0,1):1;
  for(let i=0;i<S.P.length;i++){const p=S.P[i],A=a.P[i],C=c.P[i];if(!A||!C)continue;const jump=Math.abs(C[0]-A[0])+Math.abs(C[1]-A[1])>6;const w=jump?1:u;p.x=A[0]+(C[0]-A[0])*w;p.z=A[1]+(C[1]-A[1])*w;let df=C[2]-A[2];while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;p.f=A[2]+df*w}
  const BA=a.B,BC=c.B;if(BA&&BC&&BA.st===BC.st){const jump=Math.abs(BC.x-BA.x)+Math.abs(BC.z-BA.z)>8;const w=jump?1:u;S.B.x=BA.x+(BC.x-BA.x)*w;S.B.y=BA.y+(BC.y-BA.y)*w;S.B.z=BA.z+(BC.z-BA.z)*w}
  /* prediction: my own player reacts to the stick at once, then eases back onto the host's position */
  const me=S.mePid;const g=S.g;const pr=N.pred;if(me==null||me<0){pr.id=-1}else{const p=S.P[me];if(pr.id!==me){pr.id=me;pr.x=0;pr.z=0}
   const I=api.IN.me;const can=(g.ph==='live'||g.ph==='pre'&&g.play&&g.play.d===p.tm)&&!p.st;const dt=Math.min(0.05,N.lastV?(performance.now()-N.lastV)/1000:0.016);
   if(can){const m=Math.hypot(I.mx||0,I.mz||0);if(m>0.12){const sp=6.4*(I.spr?1:0.8);pr.x+=(I.mx/Math.max(1,m))*sp*dt*0.9;pr.z+=(I.mz/Math.max(1,m))*sp*dt*0.9}}
   const k=Math.exp(-dt/0.22);pr.x*=k;pr.z*=k;const L=Math.hypot(pr.x,pr.z);if(L>2.2){pr.x*=2.2/L;pr.z*=2.2/L}if(!can){pr.x*=0.5;pr.z*=0.5}
   p.x+=pr.x;p.z+=pr.z;if(S.B.st==='held'&&S.B.c===me){S.B.x+=pr.x;S.B.z+=pr.z}}
  N.lastV=performance.now();return S};
 N.pick=id=>{N.lp=api.S&&api.S.g?api.S.g.cn:-1};
 N.rematch=()=>{if(N.bot||!N.peer){/* friend is gone: just play the CPU again */const S=api.S;N.close();api.netLocal({t:S.cfg.t.slice(),qlen:S.cfg.qlen,diff:1});return}
  N.rm[0]=1;try{N.room.emit('rm',{n:N.game})}catch(e){}if(host&&N.rm[1])startGame();api.netRm&&api.netRm()};
 function friendGone(){if(host){botTake();N.peer=null}else hostGone()}
 function hostGone(){if(N.closed)return;const S=api.S;N.close();if(!S)return;api.netTakeover();api.banner('HOST LEFT','CPU takes over','#ffd54f');api.say('The host left. The CPU takes over '+TEAMS[S.cfg.t[0]].c+'. Keep playing!')}
 N.close=()=>{if(N.closed)return;N.closed=true;try{N.room&&N.room.emit('bye',{})}catch(e){}offs.forEach(f=>{try{f()}catch(e){}});try{N.room&&N.room.leave()}catch(e){}N.room=null;if(host)partyInvite(code,false);if(api.NETis(N))api.netClear()};
 return N}
/* party lobby: tell friends in the lobby about the match, and show an invite when a friend hosts one */
function partyInvite(code,on){try{if(!window.GBX)return;if(on){GBX.go={g:'fb',c:code,n:(GBX.uid||'u')+'-'+code}}else if(GBX.go&&GBX.go.g==='fb')GBX.go=null;window.PQMPF&&PQMPF.send()}catch(e){}}
{const seen={};let toast=null;
 setInterval(()=>{try{if(!window.gbLob)return;const L=gbLob();if(!L.on||!L.peers.length)return;for(const p of L.peers){const g=p.gx&&p.gx.go;if(!g||g.g!=='fb'||!g.c||seen[g.n])continue;seen[g.n]=1;if(window.GBX&&GBX.go&&GBX.go.n===g.n)continue;if(SRV_LIVE&&SRV_LIVE.api&&SRV_LIVE.api.netOn())continue;
   if(toast)toast.remove();const d=document.createElement('div');toast=d;d.id='srInvite';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:400;background:#14213d;color:#fff;border:3px solid #ffd21a;border-radius:16px;padding:12px 14px;font:800 15px Nunito;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:94vw;box-shadow:0 10px 30px rgba(0,0,0,.5)';
   const tx=document.createElement('span');tx.textContent=String(p.n||'A friend').slice(0,24)+' wants to play you in Saturday Rivals!';const j=document.createElement('button');j.textContent='Join';j.id='srInvJoin';j.style.cssText='min-height:42px;border:0;border-radius:10px;background:#2e9d4f;color:#fff;font:900 15px Nunito;padding:0 18px;cursor:pointer';
   const n=document.createElement('button');n.textContent='Not now';n.style.cssText='min-height:42px;border:0;border-radius:10px;background:#ffffff22;color:#fff;font:800 14px Nunito;padding:0 12px;cursor:pointer';d.append(tx,j,n);document.body.appendChild(d);
   const kill=()=>{d.remove();if(toast===d)toast=null};n.onclick=kill;setTimeout(kill,25000);
   j.onclick=()=>{kill();try{const gi=document.getElementById('gbIntro')||window.gbIntroEl;gi&&gi.remove&&gi.remove()}catch(e){}const ex=document.querySelector('#axO');if(ex){const b=ex.querySelector('#srExit')||ex.querySelector('button');try{b&&b.click()}catch(e){}const ex2=document.querySelector('#axO');ex2&&ex2.remove()}
    saturdayRivals({net:{code:g.c,host:0,t:[SRV_PREF.t!=null?SRV_PREF.t:1,SRV_PREF.o!=null?SRV_PREF.o:0]}})};break}}catch(e){}},1000)}
window.__saturdayRivalsGo=()=>saturdayRivals();
})();
