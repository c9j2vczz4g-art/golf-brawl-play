/* Saturday Rivals - original college football for Game Clash. Built from agFB/src. */
(function(){'use strict';
/* ===== Saturday Rivals: original cartoon college football (window.__saturdayRivals) =====
   Fictional city-named programs with familiar colours. No real schools, mascots, logos or music. */
const SRV={};
const TEAMS=[
 {c:'Columbus',n:'Scarlet',a:'CLB',p:'#bb0000',s:'#a7b1b7',h:'#c9ced2',lg:['shield','C'],r:[88,86,84]},
 {c:'Ann Arbor',ms:'wolverine',n:'Gold',a:'AAG',p:'#00274c',s:'#ffcb05',h:'#00274c',lg:['circle','AA'],r:[87,85,84]},
 {c:'Tuscaloosa',ms:'elephant',n:'Crimson',a:'TUS',p:'#9e1b32',s:'#ffffff',h:'#9e1b32',lg:['round','T'],r:[89,85,90]},
 {c:'Athens',ms:'bulldog',n:'Red',a:'ATH',p:'#ba0c2f',s:'#111111',h:'#ba0c2f',lg:['oval','A'],r:[86,84,90]},
 {c:'Austin',ms:'longhorn',n:'Burnt Orange',a:'AUS',p:'#bf5700',s:'#ffffff',h:'#ffffff',lg:['star','A'],r:[85,86,82]},
 {c:'Baton Rouge',ms:'tiger',n:'Purple',a:'BTR',p:'#461d7c',s:'#fdd023',h:'#fdd023',lg:['diamond','BR'],r:[84,90,85]},
 {c:'South Bend',n:'Gold',a:'SBG',p:'#0c2340',s:'#c99700',h:'#c99700',lg:['shield','SB'],r:[83,82,86]},
 {c:'Eugene',n:'Green',a:'EUG',p:'#154733',s:'#fee123',h:'#154733',lg:['wing','E'],r:[86,92,79]},
 {c:'Norman',n:'Crimson',a:'NOR',p:'#841617',s:'#fdf9d8',h:'#841617',lg:['circle','N'],r:[90,84,80]},
 {c:'Upstate',n:'Orange',a:'UPS',p:'#f56600',s:'#522d80',h:'#f56600',lg:['diamond','U'],r:[84,85,85]},
 {c:'Happy Valley',n:'Blue',a:'HVB',p:'#041e42',s:'#ffffff',h:'#ffffff',lg:['round','HV'],r:[80,80,88]},
 {c:'Tallahassee',n:'Garnet',a:'TAL',p:'#782f40',s:'#ceb888',h:'#ceb888',lg:['spear','T'],r:[83,88,82]},
 {c:'Los Angeles',n:'Cardinal',a:'LAC',p:'#990000',s:'#ffc72c',h:'#990000',lg:['shield','LA'],r:[85,84,79]},
 {c:'Gainesville',ms:'gator',n:'Blue',a:'GNV',p:'#0021a5',s:'#fa4616',h:'#0021a5',lg:['oval','G'],r:[82,86,81]},
 {c:'Lincoln',n:'Red',a:'LIN',p:'#e41c38',s:'#f5f1e7',h:'#ffffff',lg:['block','L'],r:[78,80,83]},
 {c:'Knoxville',n:'Orange',a:'KNX',p:'#ff8200',s:'#ffffff',h:'#ffffff',lg:['check','K'],r:[82,82,82]}
];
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
function mkRoster(ti,seed){const T=TEAMS[ti];const rng=mkRng(seed*31+ti*977+5);const used={};
 return{o:OKEYS.map(k=>mkPlayerR(k,T.r,rng,used)),d:DKEYS.map(k=>mkPlayerR(k,T.r,rng,used)),k:mkPlayerR('K',T.r,rng,used),p:mkPlayerR('P',T.r,rng,used)}}

function newSim(cfg){const seed=cfg.seed||((Math.random()*1e9)|0)+1;const S={seed,rng:mkRng(seed),cfg,t:0,ev:[],cm:[],P:[],B:null,force:{},
  ro:cfg.ro?JSON.parse(JSON.stringify(cfg.ro)):[mkRoster(cfg.t[0],seed),mkRoster(cfg.t[1],seed+1)]};
 for(let tm=0;tm<2;tm++)for(let k=0;k<11;k++)S.P.push({i:tm*11+k,tm,k,role:'',x:0,z:0,vx:0,vz:0,f:0,dvx:0,dvz:0,st:0,dn:0,eng:-1,engN:0,sh:0,cool:{},tkc:0,mv:null,mvc:0,stam:1,job:null,num:0,r:ROLE_R.QB,an:0,hold:0,spr:0,lean:0,air:0,cele:0});
 try{gearRoster(S)}catch(e){}
 S.B={st:'held',c:-1,x:0,y:1,z:0,vx:0,vy:0,vz:0,t:0,T:0};
 const g=S.g={q:1,clk:cfg.qlen,sc:[0,0],A:[1,-1],poss:0,yl:35,down:1,togo:10,hash:0,ph:'ko',phT:0,pick:[null,null],play:null,ot:0,otP:0,otStart:-1,otScore:null,run:false,
  first:0,try:0,msg:'',flag:null,km:null,stats:[st0(),st0()],tr:0,half2:0,koTeam:0,over:0,res:null,pc:25,lastPlay:'',big:0};
 /* coin toss: the human (team 0) receives */
 g.koTeam=1;setupKick(S,'ko',1,35);return S}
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
const evt=(S,k,o)=>S.ev.push(Object.assign({k},o||{}));
const opp=t=>1-t;
const team=(S,t)=>TEAMS[S.cfg.t[t]];
/* ---------- lineups ---------- */
function setP(p,ros,role,x,z,f){p.role=role;p.num=ros.num;p.r=ros.r;p.x=x;p.z=z;p.vx=p.vz=p.dvx=p.dvz=0;p.f=f;p.st=0;p.dn=0;p.eng=-1;p.engN=0;p.sh=0;p.cool={};p.tkc=0;p.mv=null;p.mvc=0;p.job=null;p.hold=0;p.air=0;p.cele=0;p.lean=0;p.ri=0;p.pts=null;p.read=0;p.bt=-1}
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
function setupKick(S,kind,kt,yl){const g=S.g;injTick(S);g.poss=kt;g.play={k:kind,o:kt,d:opp(kt),los:yl,oP:{k:kind,f:'KO',n:kind==='ko'?'Kickoff':'Free Kick'},dP:{},t:0,snap:0};g.yl=yl;g.hash=0;g.ph='pre';g.phT=0;g.flag=null;
 g.km=mkKm(S,kt);kickLine(S);evt(S,'line')}
function mkKm(S,kt){return{ph:'aim',aim:0,pw:0,ac:0,t:0,hum:isHum(S,kt),cpuT:1.3+S.rng()*0.8}}
function isHum(S,t){return S.cfg.hum.some(c=>c.tm===t&&!c.bot)}
/* ---------- play calling ---------- */
function startCall(S){const g=S.g;g.cn=(g.cn||0)+1;g.ph='call';g.phT=0;g.pick=[null,null];g.pc=25;
 for(let t=0;t<2;t++)if(!isHum(S,t))g.pick[t]=cpuPick(S,t);evt(S,'call')}
function legalO(S,id){const g=S.g;if(id==='punt'||id==='fg')return !g.try&&!(g.ot&&id==='punt');if(id==='kneel')return !g.try;return true}
function cpuPick(S,t){const g=S.g,r=S.rng();if(S.cfg.diff>=3&&typeof lgPick==='function'){const lv=lgPick(S,t,r);if(lv)return lv}else if(S.cfg.diff===0&&typeof rkPick==='function'){const lv=rkPick(S,t,r);if(lv)return lv}if(t!==g.poss){/* defense */const tg=g.togo;let L;if(g.try===2||100-g.yl<4)L=['gl','c0','c1','gl'];else if(tg>=12)L=['c4','c2','prev','c3','fire'];else if(tg<=2)L=['gl','c1','c0','fire','c3'];else L=['c2','c3','c1','fire','c4','c0','c3','c2'];return L[Math.floor(r*L.length)]}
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
 if(g.ph==='call'){if(g.pick[0]&&g.pick[1]&&g.phT>0.25)beginPlay(S);else{g.pc-=DT;if(g.pc<=-5&&S.cfg.net){for(let t=0;t<2;t++)if(!g.pick[t])g.pick[t]=cpuPick(S,t)}}}
 else if(g.ph==='pre'){prePhase(S,IN)}
 else if(g.ph==='live'){g.play.t+=DT;livePhase(S,IN);if(!g.ot&&g.ph==='live'){g.clk=Math.max(0,g.clk-DT)}}
 else if(g.ph==='dead'){physics(S,IN,1);const r=g.play&&g.play.res;if(g.phT>(r&&r.long?2.2:1.6)+(g.play&&g.play.inj?2.4:0)){if(r&&r.long&&!g.play.rp&&!S.cfg.fast&&!S.cfg.noReplay){g.play.rp=1;g.ph='replay';g.phT=0;evt(S,'replay')}else afterPlay(S)}}
 else if(g.ph==='replay'){let sk=false;for(const c of S.cfg.hum){const i=IN[c.id];if(i&&i.ev&&i.ev.skip)sk=true}if(g.phT>6.5||sk&&g.phT>0.6){g.ph='dead';g.phT=99;afterPlay(S)}}
 else if(g.ph==='try'){/* waiting for 1/2 choice */if(!isHum(S,g.poss)||g.phT>12)chooseTry(S,cpuTry(S))}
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
  if(pid>=0&&S.P[pid].tm!==t)pid=t*11+5;c.pid=pid}}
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
 /* predicted landing */const T=2*B.vy/G_;B.T=T;B.tx=B.x+B.vx*T;B.tz=B.z+B.vz*T;B.tgt=-1;pl.kicked=1;kp.mv={k:'kick',t:0};evt(S,'kick',{kind});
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
  if(B.kind==='ko'||B.kind==='punt'||B.kind==='fg'){B.x+=B.vx*DT;B.z+=B.vz*DT;B.y+=B.vy*DT;B.vy-=G_*DT;
   if(B.kind==='fg'){const A=g.A[pl.o];if(!pl.fgDone&&A*B.z>=60){pl.fgDone=1;const good=Math.abs(B.x)<3.1&&B.y>3.33;pl.fgGood=good;evt(S,good?'fgGood':'fgMiss');}
    if(B.y<=0.2||pl.fgDone&&B.t>B.T*0.85||Math.abs(B.z)>68){endPlay(S,'fg');}return}
   /* kick catch */if(B.y<2.4&&B.vy<0){let best=null,bd=1.8;for(let k=0;k<11;k++){const p=S.P[pl.d*11+k];if(p.st)continue;const dd=hyp(p.x-B.x,p.z-B.z);if(dd<bd){bd=dd;best=p}}
    if(best&&(best.role==='KR'||best.role==='FS'||bd<1.2)){const A=g.A[pl.d];B.st='held';B.c=best.i;pl.ret=best.i;evt(S,'catch',{p:best.i});
     if(A*B.z<-50.2||S.force.tb){endPlay(S,'tb');return}say(S,'Fielded by '+pN(S,best)+' at the '+ydTxt(S,pl.d,ylOf(S,pl.d,B.z))+'.');return}}
   if(B.y<=0.15){/* landed, not caught */const A=g.A[pl.d];if(A*B.z<-50||Math.abs(B.z)>60){endPlay(S,'tb');return}
    if(B.kind==='punt'){B.z+=-A*3.5;endPlay(S,'downed');return}
    B.st='loose';B.y=0.15;B.vx*=0.3;B.vz*=0.3;B.vy=0}return}
  /* pass / pitch / snap: parabola */const u=Math.min(1,B.t/B.T);B.x=lerp(B.ox,B.tx,u);B.z=lerp(B.oz,B.tz,u);B.y=lerp(B.oy,B.ty,u)+4*B.h*u*(1-u);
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
 let err=((1-qb.r.thr/100)*D*0.09+press*1.1+(qb.mvRun?0.6:0))/df;if(hum)err*=0.8;
 const ea=S.rng()*PI*2,er=Math.abs(gauss(S))*err*0.6;B.er=+er.toFixed(3);tx+=Math.cos(ea)*er;tz+=Math.sin(ea)*er;tx=clamp(tx,-HW-2,HW+2);
 B.st='air';B.kind='pass';B.c=-1;B.ox=B.x;B.oy=1.9;B.oz=B.z;B.tx=tx;B.tz=tz;B.ty=1.3;B.T=hyp(tx-qb.x,tz-qb.z)/v+0.05;B.t=0;B.h=G_*B.T*B.T/8;B.tgt=tgt;B.pw=pw;pl.thrown=1;pl.att=1;qb.mv={k:'throw',t:0};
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
 B.st='dead';B.y=0.15;B.x=bx;B.z=bz;pl.inc=out;endPlay(S,'inc')}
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
   const hl=mateLv(S,p.tm)>=2;const lag=(0.15+(1-p.r.cov/100)*0.9)*(hl?(!isHum(S,p.tm)&&S.cfg.diff>=3?(S.cfg.diff>=4?0.36:0.45):0.5):1);const rv=r.vx*lag,rz=r.vz*lag;const ld=hl?0.4:0.2;const tx=r.x+r.vx*ld,tz=r.z+r.vz*ld+A*(hl?0.7:1.1);/* cushion on the goal side */
   const d=hyp(r.x-p.x,r.z-p.z);const sf=d>3?1:0.98;if(t<lag){steer(p,p.x,p.z,0);return}steer(p,tx-rv*0.4,tz-rz*0.4,sf*dfac,0.5);return}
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
 if(t<tMin||pl.thrown)return;if(((S.t*60)|0)%6)return;
 let best=-1,bs=-1e9,bo=0;for(const ri of pl.rcv){const r=S.P[ri];if(r.st)continue;const T0=hyp(r.x-qb.x,r.z-qb.z)/22;const c=predict(S,r,T0+0.1);let open=99;
  for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st)continue;const dd=hyp(q.x-c.x,q.z-c.z)-maxSp(q)*T0*0.45;open=Math.min(open,dd)}
  const D=fromW(S,o,pl.los,g.hash,c.x,c.z).D;let sc=open*1.6+Math.min(D,25)*0.12+(D>=g.togo?1.4:0)-(r.job.rt==='screen'?0:0);if(oP.screen&&r.job.rt==='screen')sc+=t>1.4?6:0;if(S.cfg.diff>=4&&typeof lgWeak==='function')sc+=lgWeak(S,c);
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
 let tg=null,ts=-1e9;for(const ri of pl.rcv){const r=S.P[ri];if(r.st)continue;const d=hyp(r.x-j.x,r.z-j.z);if(d>R+(deep?4:2))continue;const D=fromW(S,o,pl.los,g.hash,r.x,r.z).D;const sc=deep?D:-d;if(sc>ts){ts=sc;tg=r}}
 /* RB/TE leaking out count too */
 if(!tg){const w=toW(S,o,pl.los,g.hash,fromW(S,o,pl.los,g.hash,j.x,j.z).L,j.D);let tz=w.z;if(deep){let md=-1e9;for(const ri of pl.rcv){const r=S.P[ri];const D=fromW(S,o,pl.los,g.hash,r.x,r.z).D;if(D>md)md=D}const zz=toW(S,o,pl.los,g.hash,0,Math.max(j.D,md+3)).z;tz=zz}
  /* eye the QB */const qL=fromW(S,o,pl.los,g.hash,qb.x,qb.z).L;const tx=lerp(j.x,toW(S,o,pl.los,g.hash,qL,0).x,deep?0.12:0.2);steer(p,tx,tz,0.75,1);return}
 const hz=mateLv(S,p.tm)>=2;let tx=tg.x+tg.vx*(hz?0.45:0.25),tz=tg.z+tg.vz*(hz?0.45:0.25)+A*(deep?2.2:0.6);
 const ox=tx-j.x,oz=tz-j.z,od=hyp(ox,oz),lim=(deep?10:7)+(hz?2.5:0);if(od>lim){tx=j.x+ox/od*lim;tz=j.z+oz/od*lim}
 steer(p,tx,tz,1,0.4)}
function ballHawk(S,p){const g=S.g,pl=g.play,B=S.B;const rem=Math.max(0.05,B.T-B.t);
 if(!p.react)p.react=pl.t+(0.2+(1-p.r.awr/100)*0.5)*(mateLv(S,p.tm)>=2?0.7:1)*(S.cfg.diff>=3&&!isHum(S,p.tm)&&typeof lgReact==='function'?lgReact(S,B.tgt):1);if(pl.t<p.react&&!(p.job&&p.job.t==='man'&&p.job.tg===B.tgt)){/* keep doing the job */if(p.job.t==='man'){const r=S.P[p.job.tg];if(r)steer(p,r.x,r.z+g.A[pl.o]*0.8,1)}return}
 const d=hyp(B.tx-p.x,B.tz-p.z);const reach=maxSp(p)*rem;
 if(d<reach+3)steer(p,B.tx,B.tz,1,0.2);else{const r=S.P[B.tgt];if(r)steer(p,lerp(r.x,B.tx,0.5),lerp(r.z,B.tz,0.5),1)}}
function pursue(S,p,c){if(!c)return;const d=hyp(c.x-p.x,c.z-p.z);if(p.job&&p.job.t==='rush'&&d<2.5){steer(p,c.x,c.z,1);return}
 const it=intercept(p,c,d<4?0.4:1.8);/* keep leverage toward our own goal */const A=S.g.A[c.tm];steer(p,it.x,it.z+A*Math.min(1.2,d*0.08),1)}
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
function doMove(S,p,k,dir){if(p.st||p.mvc>0||p.mv&&p.mv.k!=='throw')return;const g=S.g;
 const mv={k,t:0,dir:dir||1};p.mv=mv;p.mvc={juke:0.85,spin:1.05,stiff:0.9,dive:9,swat:0.9}[k]||0.8;
 if(k==='juke'){const f=Math.atan2(p.vx,p.vz)||0;const sp=Math.max(maxSp(p)*0.95,6)*agF(p);const lx=Math.cos(f)*dir,lz=-Math.sin(f)*dir;/* right of travel = (cos f, -sin f) */const fx=Math.sin(f),fz=Math.cos(f);p.vx=lx*sp+fx*sp*0.35;p.vz=lz*sp+fz*sp*0.35;mv.vx=p.vx;mv.vz=p.vz;evt(S,'mv',{p:p.i,m:k})}
 if(k==='dive'){const sp=Math.hypot(p.vx,p.vz);let fx=Math.sin(p.f),fz=Math.cos(p.f);if(sp>0.5){fx=p.vx/sp;fz=p.vz/sp}mv.vx=fx*8.5;mv.vz=fz*8.5;evt(S,'mv',{p:p.i,m:k})}
 if(k==='spin'||k==='stiff'||k==='swat')evt(S,'mv',{p:p.i,m:k})}
/* ---------- physics: integrate, input, engagement ---------- */
function physics(S,IN,pre){const g=S.g,pl=g.play;for(const p of S.P)p.hIn=0;
 for(const c of S.cfg.hum){if(c.bot||c.pid<0)continue;const p=S.P[c.pid];const inp=IN[c.id];if(!inp)continue;const ev=inp.ev||{};
  if(pre){/* only defenders may move before the snap */if(p.tm!==pl.d||pl.k==='ko'||g.ph!=='pre')continue}
  if(ev.sw&&p.tm!==(carrier(S)||{tm:-1}).tm){switchD(S,c)}
  const q=S.P[c.pid];const mag=hyp(inp.mx||0,inp.mz||0);const car=carrier(S)===q;
  if(!q.st&&!(q.mv&&(q.mv.k==='dive'||q.mv.k==='juke'&&q.mv.t<0.25))){
   if(mag>0.12){let sp=maxSp(q)*(inp.spr&&q.stam>0.05?1:0.8);if(q.role==='QB'&&carrier(S)===q&&!pl.scr&&pl.k==='pass')sp*=0.85;q.dvx=inp.mx/Math.max(1,mag)*sp;q.dvz=inp.mz/Math.max(1,mag)*sp;q.hIn=1}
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
   if(m.k==='spin'){p.dvx*=0.88;p.dvz*=0.88}
   const life={juke:0.4,spin:0.5,stiff:0.55,swat:0.55,throw:0.4,kick:0.6}[m.k];if(life&&m.t>life)p.mv=null}
  if(pre&&(g.ph!=='pre'||!p.hIn)){p.dvx=p.dvz=0}
  /* engaged defenders crawl */if(p.engN>0){const b=S.P[p.eng];const dn=p.engN>1?0.07:0.2;p.dvx*=dn;p.dvz*=dn;if(b&&b.job&&g.play&&(g.play.k==='run'||runMode(S,carrier(S)))){const A=g.A[b.tm];const dr=clamp((b.r.blk-p.r.str)/30+0.9+(p.engN>1?0.6:0),0.2,1.8);p.dvz+=A*dr;
     if(g.play.k==='run'&&g.play.oP.run&&b.tm===g.play.o){const hp=g.play.oP.run.p;const hL=hp[hp.length-1][0];const qL=fromW(S,b.tm,g.play.los,g.hash,p.x,p.z).L;const sg=qL>=hL?1:-1;p.dvx+=-A*sg*1.3}}
   p.sh+=DT*(p.shR||0.6);if(p.sh>1.6)shed(S,p)}
  const ac=13*p.r.acc*(p.mv&&p.mv.k==='juke'?2:1);let ex=p.dvx-p.vx,ez=p.dvz-p.vz;const el=hyp(ex,ez),mx=ac*DT;if(el>mx){ex*=mx/el;ez*=mx/el}p.vx+=ex;p.vz+=ez;
  /* near the end line / sideline: players without the ball brake smoothly instead of running into the wall */if(Math.abs(p.z)>58.6&&p.z*p.vz>0&&S.B.c!==p.i){const k=clamp((60-Math.abs(p.z))/1.4,0,1);p.vz*=k*k;if(p.dvz*p.z>0)p.dvz=p.vz}if(Math.abs(p.x)>HW-1&&p.x*p.vx>0&&S.B.c!==p.i){const k=clamp((HW+0.3-Math.abs(p.x))/1.3,0,1);p.vx*=k*k}
  p.x+=p.vx*DT;p.z+=p.vz*DT;ezWall(p);
  const sp=hyp(p.vx,p.vz);if(p.fq!=null&&sp<1){p.f=angLerp(p.f,p.fq,0.15)}else if(sp>0.6)p.f=angLerp(p.f,Math.atan2(p.vx,p.vz),0.25);p.fq=null;
  p.an+=sp*DT*1.7;p.tkc=Math.max(0,p.tkc-DT);for(const k in p.cool){p.cool[k]-=DT;if(p.cool[k]<=0)delete p.cool[k]}}
 if(g.ph==='live')engage(S);
 /* soft collisions */const P=S.P;for(let i=0;i<22;i++){const a=P[i];if(a.st)continue;for(let j=i+1;j<22;j++){const b=P[j];if(b.st)continue;if(a.eng===j||b.eng===i)continue;const dx=b.x-a.x,dz=b.z-a.z;const d2=dx*dx+dz*dz;if(d2>0.5||d2<1e-6)continue;const d=Math.sqrt(d2),push=(0.71-d)*0.5;const nx=dx/d,nz=dz/d;
  const ca=S.B.c===i&&S.B.st==='held',cb=S.B.c===j&&S.B.st==='held';if((ca||cb)&&a.tm!==b.tm)continue;a.x-=nx*push;a.z-=nz*push;b.x+=nx*push;b.z+=nz*push}}}
function angLerp(a,b,t){let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return a+d*t}
function switchD(S,c){const g=S.g,B=S.B;let best=null,bd=1e9;for(let k=0;k<11;k++){const p=S.P[c.tm*11+k];if(p.i===c.pid||p.st&&g.ph==='live'||S.cfg.multi&&mhOther(S,c,p))continue;const d=hyp(p.x-B.x,p.z-B.z);if(d<bd){bd=d;best=p}}if(best){c.pid=best.i;c.dpick=best.k;evt(S,'sw',{p:best.i})}}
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
  if(m&&m.k==='juke'&&m.t<0.4)p*=0.45*agT(c);if(m&&m.k==='spin'&&m.t<0.5)p*=front?0.5:0.7;if(m&&m.k==='stiff'&&m.t<0.55&&front)p*=0.45+(q.r.str-c.r.str)/300;if(dv)p=Math.min(0.95,p+0.25);if(!front)p*=0.92;
  if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown)p=Math.min(0.95,p+0.18);if(q.engN)p*=0.5;if(c.role==='K'||c.role==='P')p=0.95;
  if(!ctlOf(S,q))p*=dF(S,q.tm,[0.85,1,1.1,1.11,1.13]);if(!ctlOf(S,c))p=Math.min(0.97,p*dF(S,c.tm,[1.06,1,0.96,0.955,0.95]));
  q.tkc=0.75;
  if(S.force.noTackle)p=0;
  if(S.rng()<p){c.st=1;c.dn=9;q.tk=1;evt(S,'tackle',{p:q.i,c:c.i});injHit(S,q,c);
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
 if(why==='tackle'&&c&&g.A[c.tm]*z<-50&&!(pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg')&&c.tm===pl.o)pl.res.why='safety';
 else if(why==='tackle'&&c&&g.A[c.tm]*z<-50)pl.res.why='tb';
 if(why==='oob'&&c&&g.A[c.tm]*z<-50){pl.res.why=c.tm===pl.o&&pl.k!=='ko'&&pl.oP.k!=='punt'?'safety':'tb'}
 if(pl.res.why==='safety')pl.res.long=1}
function afterPlay(S){const g=S.g,pl=g.play,r=pl.res,o=pl.o,d=pl.d;const st=g.stats;if(S.cfg.diff>=3&&typeof lgAfter==='function')try{lgAfter(S)}catch(e){}if(S.cfg.hook&&S.cfg.hook.play)try{S.cfg.hook.play(S)}catch(e){}g.big=0;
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
function endGame(S){const g=S.g;g.ph='end';g.phT=0;g.over=1;const w=g.sc[0]>g.sc[1]?0:g.sc[1]>g.sc[0]?1:-1;g.res={w};evt(S,'end',{w});say(S,w<0?'It ends in a tie.':'Final: '+team(S,w).c+' '+team(S,w).n+' wins it '+Math.max(g.sc[0],g.sc[1])+' to '+Math.min(g.sc[0],g.sc[1])+'!',1)}
/* ================= RENDER (reads a sim state or a network snapshot) ================= */
function cTex(w,h,dr){const c=document.createElement('canvas');c.width=w;c.height=h;dr(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t}
function logoDraw(x,T,cx,cy,R){if(T.cl&&clDraw(x,T,cx,cy,R))return;if(T.ms&&mascotDraw(x,T,cx,cy,R))return;/* original collegiate letter marks on the fictional city initials */const L=String(T.lg[1]||T.c[0]).slice(0,2);x.save();x.translate(cx,cy);x.lineJoin='miter';x.miterLimit=3;x.textAlign='center';x.textBaseline='middle';
 const two=L.length>1,fs=Math.round(R*(two?1.5:1.95));x.font='900 '+fs+'px "Rockwell","Roboto Slab","Georgia","Times New Roman",serif';
 const dark=shade(T.p,-55),glyph=(ch,ox,oy)=>{x.lineWidth=R*.34;x.strokeStyle=dark;x.strokeText(ch,ox,oy);x.lineWidth=R*.2;x.strokeStyle=T.s;x.strokeText(ch,ox,oy);x.fillStyle=T.p;x.fillText(ch,ox,oy)};
 const sx=Math.min(1,(R*1.9)/Math.max(1,x.measureText(L).width*(two?.78:1)));x.scale(sx,1);
 if(two){const w=x.measureText(L[0]).width*.36;glyph(L[0],-w,-R*.12);glyph(L[1],w,R*.2);x.save();x.beginPath();x.rect(-w*2.2,-R*1.2,w*2.2,R*.95);x.clip();glyph(L[0],-w,-R*.12);x.restore()}
 else{x.shadowColor='rgba(0,0,0,.35)';x.shadowOffsetY=R*.06;x.shadowBlur=R*.08;glyph(L,0,R*.06)}
 x.restore()}
function logoSVG(T,sz){const c=document.createElement('canvas');c.width=c.height=96;logoDraw(c.getContext('2d'),T,48,48,40);return `<img src="${c.toDataURL()}" width="${sz}" height="${sz}" alt="" style="display:block">`}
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
  x.fillStyle='#3f8f3a';x.fillRect(0,0,w,h);for(let i=-10;i<10;i++){x.fillStyle=i%2?'#469c40':'#3c8a37';x.fillRect(X(-HW),Y(i*5),HW*2*PX,5*PX)}
  /* end zones */[[-1,TM[1]],[1,TM[0]]].forEach(([s,T])=>{const z0=s>0?50:-60;x.fillStyle=T.p;x.fillRect(X(-HW),Y(z0),HW*2*PX,10*PX);x.save();x.translate(X(0),Y(z0+5));x.rotate(s>0?PI:0);x.font='900 '+(6.2*PX)+'px "Baloo 2",Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=PX*.5;x.strokeStyle=T.s;x.fillStyle='#fff';const tx=T.c.toUpperCase();const sc=Math.min(1,(HW*1.8*PX)/x.measureText(tx).width);x.scale(sc,1);x.strokeText(tx,0,0);x.fillText(tx,0,0);x.restore()});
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
 const FANS=[];const ROWS=13,RH=1.25,RD=1.9;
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
  const r=Math.random();const home=f[3]===0?0.72:f[3]===1?0.25:0.5;const T=r<home?TM[0]:r<0.9?TM[1]:null;col.set(T?(Math.random()<0.7?T.p:T.s):MIX[(Math.random()*3)|0]);body.setColorAt(i,col);col.set(SK[(Math.random()*SK.length)|0]);head.setColorAt(i,col)}
 SC.add(body);SC.add(head);
 /* the band: a block in the near end-zone stands, uniforms in home colours */
 const band=new T3.Group;SC.add(band);const bU=M(0xffffff),bH=M(TM[0].p),brass=M(0xe0b84a);const BANDM=[];
 for(let i=0;i<8;i++)for(let r=0;r<3;r++){const g=new T3.Group;g.position.set(-8+i*2.2,0.9+r*RH+0.45,-(66+r*RD)+0.2);band.add(g);box(g,bU,0,0,0,0.62,0.9,0.5);box(g,bH,0,0.65,0,0.5,0.5,0.5);box(g,bU,0,0.98,0,0.12,0.25,0.12);const h=new T3.Mesh(new T3.TorusGeometry(0.3,0.08,6,12),brass);h.position.set(0.25,0.3,0.32);g.add(h);BANDM.push(g)}
 /* scoreboards above both end stands */
 let sbKey='';const sbTex=cTex(512,256,()=>{});const sbMat=new T3.MeshBasicMaterial({map:sbTex});
 [-1,1].forEach(sz=>{const g=new T3.Group;g.position.set(0,24,sz*(66+10*RD+3));g.rotation.y=sz>0?PI:0;SC.add(g);box(g,M(0x1d2027),0,0,0,30,15.5,1);const s=new T3.Mesh(new T3.PlaneGeometry(28.5,14),sbMat);s.position.z=0.55;g.add(s);cyl(g,M(0x30343c),-10,-14,0,0.6,0.6,14);cyl(g,M(0x30343c),10,-14,0,0.6,0.6,14)});
 function drawSB(g){const k=[g.sc[0],g.sc[1],g.q,Math.ceil(g.clk),g.down,g.togo,g.ot].join(',');if(k===sbKey)return;sbKey=k;const c=sbTex.image,x=c.getContext('2d');x.fillStyle='#0b0d12';x.fillRect(0,0,512,256);
  [0,1].forEach(i=>{const T=TM[i];const X=i?384:128;x.fillStyle=T.p;x.fillRect(X-118,14,236,56);x.fillStyle='#fff';x.font='900 38px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(T.c.toUpperCase().slice(0,12),X,44);x.fillStyle='#ffd54a';x.font='900 96px Nunito,Arial Black,monospace';x.fillText(String(g.sc[i]),X,138)});
  x.fillStyle='#ff5252';x.font='900 40px Nunito,monospace';x.textAlign='center';x.fillText(g.ot?'OT'+(g.ot>1?g.ot:''):'Q'+Math.min(4,g.q),256,110);x.fillStyle='#fff';x.font='900 46px Nunito,monospace';x.fillText(g.ot?'--':fmtClk(g.clk),256,160);
  x.fillStyle='#9ad0ff';x.font='800 30px Nunito,monospace';x.fillText(ord(g.down)+' & '+(g.togo>=100-g.yl?'Goal':g.togo),256,222);sbTex.needsUpdate=true}
 /* ---- line of scrimmage / first-down / ball spot ---- */
 const losM=new T3.Mesh(new T3.PlaneGeometry(HW*2,0.28),new T3.MeshBasicMaterial({color:0x2f7bff,transparent:true,opacity:.85,depthWrite:false}));losM.rotation.x=-PI/2;losM.position.y=0.03;SC.add(losM);
 const fdM=new T3.Mesh(new T3.PlaneGeometry(HW*2,0.28),new T3.MeshBasicMaterial({color:0xffe600,transparent:true,opacity:.9,depthWrite:false}));fdM.rotation.x=-PI/2;fdM.position.y=0.035;SC.add(fdM);
 /* ---- players ---- */
 const GEO={leg:new T3.BoxGeometry(0.3,0.92,0.32),torso:new T3.BoxGeometry(0.78,0.72,0.46),pads:new T3.BoxGeometry(1.0,0.3,0.58),arm:new T3.BoxGeometry(0.22,0.72,0.22),helm:new T3.SphereGeometry(0.36,16,12),mask:new T3.TorusGeometry(0.2,0.035,5,10,PI),num:new T3.PlaneGeometry(0.56,0.5),shadow:new T3.CircleGeometry(0.62,16),hand:new T3.SphereGeometry(0.11,6,5),stripe:new T3.BoxGeometry(0.1,0.1,0.75)};
 const shadowM=new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
 const numCache={};const numTex=(tm,n)=>{const k=tm+'-'+n;if(numCache[k])return numCache[k];const T=TM[tm];const t=cTex(128,112,(x,w,h)=>{x.font='900 96px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle=T.p;x.fillStyle=T.jn||'#ffffff';x.strokeText(String(n),w/2,h/2+6);x.fillText(String(n),w/2,h/2+6)});return numCache[k]=new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})};
 const PM=[];for(let tm=0;tm<2;tm++){const T=TM[tm];const jer=M(T.p),pant=M(T.pt||(tm===0?T.s:'#f4f4f4')),helm=new T3.MeshPhongMaterial({color:T.h,shininess:80,specular:0x666666}),mask=M(0xdddddd),skin=M(0x8d5a3b),sock=M(T.p),glove=M(0xf5f5f5),str=M(T.s);
  for(let k=0;k<11;k++){const g=new T3.Group;SC.add(g);const body=new T3.Group;g.add(body);
   const hip=new T3.Group;hip.position.y=1.0;body.add(hip);
   const lL=new T3.Group,lR=new T3.Group;lL.position.set(-0.18,0,0);lR.position.set(0.18,0,0);hip.add(lL);hip.add(lR);[lL,lR].forEach(l=>{const m=new T3.Mesh(GEO.leg,pant);m.position.y=-0.46;l.add(m);const s=new T3.Mesh(new T3.BoxGeometry(0.31,0.3,0.33),sock);s.position.y=-0.78;l.add(s)});
   const tor=new T3.Group;tor.position.y=1.0;body.add(tor);const tm_=new T3.Mesh(GEO.torso,jer);tm_.position.y=0.38;tor.add(tm_);const pd=new T3.Mesh(GEO.pads,jer);pd.position.y=0.78;tor.add(pd);
   const nF=new T3.Mesh(GEO.num,null),nB=new T3.Mesh(GEO.num,null);nF.position.set(0,0.42,0.235);nB.position.set(0,0.48,-0.235);nB.rotation.y=PI;tor.add(nF);tor.add(nB);
   const aL=new T3.Group,aR=new T3.Group;aL.position.set(-0.52,0.8,0);aR.position.set(0.52,0.8,0);tor.add(aL);tor.add(aR);[aL,aR].forEach(a=>{const m=new T3.Mesh(GEO.arm,jer);m.position.y=-0.32;a.add(m);const h=new T3.Mesh(GEO.hand,glove);h.position.y=-0.72;a.add(h)});
   const hd=new T3.Group;hd.position.y=1.24;tor.add(hd);const hm=new T3.Mesh(GEO.helm,helm);hm.scale.set(1,0.95,1.08);hd.add(hm);const sp=new T3.Mesh(GEO.stripe,str);sp.position.set(0,0.33,0);hd.add(sp);const fm=new T3.Mesh(GEO.mask,mask);fm.position.set(0,-0.08,0.3);fm.rotation.set(PI/2+0.5,0,PI);hd.add(fm);const fm2=fm.clone();fm2.scale.set(0.85,0.85,0.85);fm2.position.y=-0.15;hd.add(fm2);
   const sh=new T3.Mesh(GEO.shadow,shadowM);sh.rotation.x=-PI/2;sh.position.y=0.02;SC.add(sh);
   PM.push({g,body,hip,lL,lR,tor,aL,aR,hd,nF,nB,sh,num:-1,spin:0,fall:0,px:0,pz:0})}}
 /* ball */const ballG=new T3.Group;SC.add(ballG);const bm=new T3.Mesh(new T3.SphereGeometry(0.17,14,10),M(0x7a3b16));bm.scale.set(1,1,1.65);ballG.add(bm);const lace=box(ballG,M(0xffffff),0,0.16,0,0.05,0.02,0.22);const bSh=new T3.Mesh(GEO.shadow,shadowM);bSh.scale.set(0.35,0.35,0.35);bSh.rotation.x=-PI/2;SC.add(bSh);
 /* target ring for passes / kicks */const ring=new T3.Mesh(new T3.RingGeometry(0.7,0.95,24),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=0.05;SC.add(ring);
 const meR=new T3.Mesh(new T3.RingGeometry(0.75,0.98,28),new T3.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.95,depthWrite:false}));meR.rotation.x=-PI/2;meR.position.y=0.04;SC.add(meR);
 const aimL=new T3.Mesh(new T3.PlaneGeometry(0.3,14),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));aimL.rotation.x=-PI/2;aimL.position.y=0.05;SC.add(aimL);
 /* flag */const flagM=new T3.Mesh(new T3.BoxGeometry(0.4,0.06,0.4),M(0xffe600));SC.add(flagM);flagM.visible=false;
 const resize=()=>{const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()};resize();
 const cam={p:new V(0,14,-40),l:new V(0,0,0),mode:''};
 let tAcc=0;
 function update(st,dt,view){/* st: {g,P,B,me(pid),side(team of viewer)} */tAcc+=dt;const g=st.g,P=st.P,B=st.B;crowdU.uT.value=tAcc;crowdU.uA.value=lerp(crowdU.uA.value,view.hype?0.55:0.1,0.05);
  BANDM.forEach((b,i)=>{b.position.y=0.9+(i%3)*RH+0.45+Math.max(0,Math.sin(tAcc*7+i*0.7))*0.12;b.rotation.y=Math.sin(tAcc*3.5+i)*0.25});
  drawSB(g);
  const pl=g.play||{};const o=g.poss;const A=g.A[o];
  const losZ=A*((pl.los!=null&&g.ph!=='call'?pl.los:g.yl)-50);losM.position.z=losZ;losM.visible=g.ph!=='end'&&pl.k!=='ko'&&!view.replay;
  const fdYl=(pl.los!=null&&g.ph!=='call'?pl.los:g.yl)+g.togo;fdM.position.z=A*(fdYl-50);fdM.visible=losM.visible&&fdYl<100&&!g.try&&!(pl.oP&&(pl.oP.k==='fg'||pl.oP.k==='punt'));
  for(let i=0;i<22;i++){const p=P[i],m=PM[i];if(!p)continue;if(m.num!==p.num){m.num=p.num;const mt=numTex(p.tm,p.num);m.nF.material=mt;m.nB.material=mt}gearSync(m,p,TM,st);
   m.g.position.set(p.x,0,p.z);m.sh.position.set(p.x,0.02,p.z);if(m.big!==p.big){m.big=p.big;m.body.scale.set(p.big?1.28:1,p.big?1.04:1,p.big?1.15:1)}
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
   if(p.hb){/* ball carrier tucks it */aRx=-0.6;aRz=0.25}
   if(p.lean){m.body.rotation.x+=0.5}
   m.aL.rotation.x=aLx;m.aR.rotation.x=aRx;m.aL.rotation.z=aLz;m.aR.rotation.z=-aRz;
   if(mk==='juke'){m.body.rotation.z=(p.md||1)*0.35}else m.body.rotation.z*=0.8;if(mk)hitsPose(m,p,dt,tAcc)}
  /* ball */if(B){ballG.position.set(B.x,B.y,B.z);bSh.position.set(B.x,0.03,B.z);if(B.st==='air'){ballG.rotation.set(0,0,0);const vx=B.vx!=null&&(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')?B.vx:(B.tx-B.ox),vz=B.vx!=null&&(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')?B.vz:(B.tz-B.oz);ballG.rotation.y=Math.atan2(vx,vz);if(B.kind==='ko'||B.kind==='punt'||B.kind==='fg')ballG.rotation.x=tAcc*14;else bm.rotation.z=tAcc*20}else if(B.st==='tee'||B.kind==='hold'){ballG.rotation.set(-PI/2+0.15,0,0)}else{ballG.rotation.set(0,(B.c>=0&&P[B.c]?P[B.c].f:0),0);bm.rotation.z=0}
   ring.visible=B.st==='air'&&(B.kind==='pass'||B.kind==='ko'||B.kind==='punt')&&!view.replay;if(ring.visible){ring.position.x=B.tx;ring.position.z=B.tz;ring.material.color.set(B.kind==='pass'?0xffffff:0xffb74d)}}
  /* me ring */const me=view.me>=0?P[view.me]:null;meR.visible=!!me&&!view.replay&&g.ph!=='end';if(me){meR.position.x=me.x;meR.position.z=me.z;meR.scale.setScalar(1+Math.sin(tAcc*6)*0.06)}
  /* kick aim line */const km=g.km;aimL.visible=!!(km&&km.hum&&view.kicker&&g.ph==='pre'&&km.ph!=='go');if(aimL.visible){const kp=P[view.me]||{x:0,z:0};const yaw=(km.aim||0)*0.13;const Ak=g.A[pl.o];aimL.position.set(kp.x-Ak*Math.sin(yaw)*8,0.06,kp.z+Ak*Math.cos(yaw)*8);aimL.rotation.z=-yaw*Ak+(Ak<0?PI:0)}
  flagM.visible=!!(pl.pen&&(g.ph==='live'||g.ph==='dead')&&!view.replay);if(flagM.visible){flagM.position.set(pl.pen.x,0.05,pl.pen.z+1)}
  camUpdate(st,dt,view)}
 function postVis(){for(const [g,z] of posts){const c=CAM.position;g.visible=!(Math.sign(z)*c.z>Math.abs(z)-8&&Math.abs(c.z-z)<16)}}
 function camUpdate(st,dt,view){const g=st.g,P=st.P,B=st.B,pl=g.play||{};const o=pl.o!=null?pl.o:g.poss,A=g.A[o];let p,l,k=0.08;
  const losZ=A*((pl.los!=null?pl.los:g.yl)-50);const hx=g.hash||0;
  const car=B&&B.st==='held'&&B.c>=0?P[B.c]:null;
  if(view.replay){const f=view.replay;const t=f.t;const cx=f.cx,cz=f.cz;const a=t*0.25+view.rA;p=new V(cx+Math.cos(a)*24,9,cz+Math.sin(a)*24);l=new V(cx,1,cz);k=0.12}
  else if(g.ph==='end'||g.ph==='half'||g.ph==='qend'&&0){p=new V(-60,26,Math.sin(tAcc*0.1)*30);l=new V(0,0,0);k=0.02}
  else if(pl.k==='ko'||pl.oP&&pl.oP.k==='punt'&&(pl.kicked||g.ph==='live')){/* kicks: behind the receiving side once the ball is up */const tgt=car||B;const Ar=car?g.A[car.tm]:-A;if(g.ph==='pre'){if(view.side===o||view.me<0){p=new V(hx,7,losZ-A*13);l=new V(hx,0,losZ+A*25)}else{const kr=P[(1-o)*11+9]||{x:0,z:losZ+A*60};p=new V(kr.x*0.5,8,kr.z+A*14);l=new V(kr.x*0.5,0,kr.z-A*30)}}else{p=new V(tgt.x*0.6,9,tgt.z-Ar*14);l=new V(tgt.x*0.8,0.5,tgt.z+Ar*8)}k=0.06}
  else if(g.ph==='call'){const Av=view.side===o?A:-A;p=new V(hx,13,losZ-Av*20);l=new V(hx,0,losZ+Av*8);k=0.05}
  else if(view.side!==o&&view.me>=0&&P[view.me]&&P[view.me].tm!==o&&(g.ph==='pre'||g.ph==='live'||g.ph==='dead')){/* defense: aerial chase cam ~10 yd behind YOUR player at all times */const dm=P[view.me];const tg=car||(B&&B.st==='air'?{x:B.tx!=null?B.tx:B.x,z:B.tz!=null?B.tz:B.z}:null);let lx=dm.x,lz=dm.z-A*8;if(tg){const w=0.22;lx=lerp(lx,tg.x,w);lz=lerp(lz,tg.z,w)}const cz=Math.max(-68,Math.min(68,dm.z+A*10));p=new V(dm.x*0.9,9.5,cz);l=new V(lx,0.6,lz);k=0.14}
  else{const off=view.side===o;
   if(g.ph==='live'&&car&&(pl.res||runMode2(pl,car))){const Ac=g.A[car.tm];const vx=car.vx||0,vz=car.vz||0;const back=off||car.tm===view.side?11:14;p=new V(car.x*0.85-vx*0.15,off||car.tm===view.side?6.2:9,car.z-Ac*back-vz*0.25);l=new V(car.x,1.2,car.z+Ac*7);k=0.1}
   else if(g.ph==='live'&&B&&B.st==='air'&&B.kind==='pass'){const Av=off?A:-A;p=new V(lerp(hx,B.tx,0.4),off?7:10,lerp(losZ-Av*12,B.tz-Av*16,0.45));l=new V(B.x,1,lerp(B.z,B.tz,0.6));k=0.06}
   else if(g.ph==='dead'&&pl.res){const Av=off?A:-A;p=new V(pl.res.x*0.7,8,pl.res.z-Av*13);l=new V(pl.res.x,0.5,pl.res.z+Av*4);k=0.04}
   else if(off){/* Madden-style: low behind the backfield */const qb=P[o*11]||{x:hx,z:losZ};const qd=Math.max(0,A*(losZ-qb.z));p=new V(qb.x*0.5+hx*0.5,7.4,losZ-A*(13+qd*0.6));l=new V(hx,0,losZ+A*13);k=0.07}
   else{/* defense: behind YOUR defender, facing the offense */const dm=view.me>=0?P[view.me]:null;if(dm&&dm.tm!==o){const dd=Math.max(0,Math.min(16,A*(dm.z-losZ)));const mx=Math.max(-22,Math.min(22,dm.x));p=new V(mx*0.6+hx*0.4,8.5+dd*0.18,losZ+A*(dd+11.5));l=new V(mx*0.4+hx*0.6,0.4,losZ-A*6);k=0.1}else{p=new V(hx,12,losZ+A*19);l=new V(hx,0,losZ-A*5);k=0.08}}}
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
const GR_OPT={hr:[['fade','Fade'],['buzz','Buzz cut'],['bald','Bald'],['hightop','High-top'],['braids','Braids'],['dreads','Long dreads'],['dreadS','Short dreads'],['twists','Twists'],['curly','Curly top'],['mullet','Mullet'],['bun','Man bun'],['pony','Ponytail'],['long','Long flowing']],
 fh:[[0,'None'],['stub','Stubble'],['mus','Mustache'],['goat','Goatee'],['beard','Full beard']],br:[[0,'Straight'],[1,'Arched'],[2,'Thick'],[3,'Thin']],fw:[[0.92,'Narrow'],[0.96,'Slim'],[1,'Medium'],[1.04,'Broad'],[1.08,'Wide']],fl:[[0.95,'Short'],[1,'Medium'],[1.05,'Long']],es:[[0.075,'Close'],[0.085,'Medium'],[0.095,'Wide']],ns:[[0.85,'Small'],[1,'Medium'],[1.2,'Large'],[1.35,'Big']],er:[[0.85,'Small'],[1,'Medium'],[1.2,'Large']],gr:[[0,'None'],['gold','Gold grill'],['silver','Silver grill']],
 hs:[['classic','Classic Shell'],['speed','Speed Shell'],['flex','Pro Flex Helmet']],fm:[['open','Open'],['bar','Bar'],['cage','Cage']],vi:[[0,'None'],['clear','Clear'],['tint','Tinted'],['chrome','Chrome']],
 sl:[[0,'None'],['L','Left'],['R','Right'],['B','Both']],wb:[[0,'None'],[1,'One'],[2,'Both']],ks:[[0,'None'],['knee','Knee'],['leg','Full leg']],so:[['high','High'],['low','Low']]};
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
 const L={sk:Math.floor(r()*GR_SKIN.length),hr:w({fade:16,buzz:9,bald:5,hightop:6,braids:9,dreads:12,dreadS:8,twists:8,curly:8,mullet:5,bun:5,pony:5,long:6}),hc:pick([0,0,0,0,0,1,1,1,2,2,3,4,5,6,7,8,9])};
 L.ht=/dread|twist|braid/.test(L.hr)&&r()<0.25?pick(['#dcb46c','#d8a92b','#b44b26','#ff5fa8']):0;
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
function grB(){const T3=THREE,parts=[],e=new T3.Euler(),q=new T3.Quaternion(),v=new T3.Vector3(),s=new T3.Vector3();
 const A={add(g,c,x,y,z,sx,sy,sz,rx,ry,rz){e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);parts.push([g,new T3.Matrix4().compose(v.set(x,y,z),q,s.set(sx,sy,sz)),new T3.Color(c)]);return A},
  box(c,x,y,z,a,b,d,rx,ry,rz){return A.add(grPrim('box',()=>new T3.BoxGeometry(1,1,1)),c,x,y,z,a,b,d,rx,ry,rz)},
  sph(c,x,y,z,a,b,d,rx,ry,rz){return A.add(grPrim('sph',()=>new T3.SphereGeometry(1,14,10)),c,x,y,z,a,b,d,rx,ry,rz)},
  lo(c,x,y,z,a,b,d){return A.add(grPrim('sphL',()=>new T3.SphereGeometry(1,7,5)),c,x,y,z,a,b,d)},
  cyl(c,x,y,z,r,h,rx,ry,rz,r2){return A.add(grPrim('cyl',()=>new T3.CylinderGeometry(1,1,1,7)),c,x,y,z,r,h,r2||r,rx,ry,rz)},
  taper(c,x,y,z,r,h,rx,ry,rz){return A.add(grPrim('tap',()=>new T3.CylinderGeometry(1,0.7,1,6)),c,x,y,z,r,h,r,rx,ry,rz)},
  part(k,f,c,x,y,z,a,b,d,rx,ry,rz){return A.add(grPrim(k,f),c,x,y,z,a,b,d,rx,ry,rz)},
  build(){let n=0;for(const p of parts)n+=p[0].attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);const nm=new T3.Matrix3(),vv=new T3.Vector3();let o=0;
   for(const [g,mx,c] of parts){const pa=g.attributes.position,na=g.attributes.normal;nm.getNormalMatrix(mx);for(let i=0;i<pa.count;i++,o++){vv.fromBufferAttribute(pa,i).applyMatrix4(mx);P[o*3]=vv.x;P[o*3+1]=vv.y;P[o*3+2]=vv.z;
     vv.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[o*3]=vv.x;N[o*3+1]=vv.y;N[o*3+2]=vv.z;C[o*3]=c.r;C[o*3+1]=c.g;C[o*3+2]=c.b}}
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
 else if(H==='buzz'){cap('b',1.08,mix(skin,hair,0.6),1.01,1.01,1.01)}
 else if(H==='fade'){cap('f',1.02,hair,1.02,1.02,1.02);backB(shade(hair,30),1.02)}
 else if(H==='hightop'){cap('f',1.02,mix(skin,hair,0.75),1.015,1.015,1.015);b.cyl(hair,0,top+0.06,cz,0.19*fw,0.2,0,0,0,0.2*fw)}
 else if(H==='braids'){cap('b',1.3,mix(skin,hair,0.7),1.01,1.01,1.01);for(let i=-3;i<=3;i++){b.part('rowF',()=>new T3.SphereGeometry(1,2,8,PI/2-0.06,0.12,0.0,0.95),hair,0,cy,cz,hx*1.045,hy*1.045,hz*1.045,0,0,i*0.24).part('rowB',()=>new T3.SphereGeometry(1,2,12,3*PI/2-0.06,0.12,0.0,2.1),hair,0,cy,cz,hx*1.045,hy*1.045,hz*1.045,0,0,i*0.24)}hairOut(b,false)}
 else if(H==='dreadS'||H==='twists'){cap('f',1.25,hair,1.05,1.05,1.05);const n=H==='twists'?16:12;for(let i=0;i<n;i++){const a=i*2.399,rr=0.55+((i*5)%4)*0.13,x=Math.sin(a)*rr*hx,z=Math.cos(a)*rr*hz;const yy=cy+hy*Math.sqrt(Math.max(0.05,1-rr*rr))*0.98;
   if(H==='twists')b.lo(hair,x,yy+0.02,cz+z,0.05,0.06,0.05);else b.taper(hair,x*1.1,yy+0.04,cz+z*1.1,0.03,0.14,-z*1.2,0,x*1.2)}
  if(L.ht)b.lo(L.ht,0,top+0.04,cz,0.05,0.03,0.05)}
 else if(H==='curly'){cap('c',1.3,hair,1.12,1.14,1.12);for(let i=0;i<14;i++){const a=i*2.399,rr=0.25+((i*3)%5)*0.15,x=Math.sin(a)*rr*hx*1.1,z=Math.cos(a)*rr*hz*1.1;b.lo(hair,x,cy+hy*1.08*Math.sqrt(Math.max(0.1,1-rr*rr)),cz+z,0.07,0.06,0.07)}}
 else if(H==='mullet'){cap('f',1.1,hair,1.04,1.04,1.04);backB(hair,1.05);for(let i=0;i<7;i++){const a=PI-0.9+i*0.3;b.taper(hair,Math.sin(a)*0.22,-0.18,cz+Math.cos(a)*0.22,0.05,0.24,-Math.cos(a)*0.15,0,0)}}
 else if(H==='bun'){cap('c',1.35,hair,1.05,1.05,1.05);backB(hair,1.05);b.sph(hair,0,top-0.03,cz-0.17,0.085,0.075,0.08)}
 else{cap('c',1.02,hair,1.06,1.07,1.06);backB(hair,1.06);hairOut(b,false)}
 if(L.hb&&!du)b.part('hband',()=>new T3.CylinderGeometry(1,1,1,18,1,true),cx(L.hb),0,cy+hy*0.55,cz,hx*1.04*0.86,0.05,hz*1.04*0.86)}
const GR_HS=[0.36,0.342,0.389];/* helmet shell radii (x,y,z) */
function gearGeo(L,C){const key=JSON.stringify(L)+'|'+[C.jer,C.pant,C.helm,C.str].join();let G=GRGEO.get(key);if(G)return G;
 const T3=THREE,cx=v=>v==='p'?C.jer:v==='s'?C.str:v==='h'?C.helm:v;const skin=GR_SKIN[L.sk|0]||GR_SKIN[3],hair=GR_HAIRC[L.hc|0]||GR_HAIRC[0];
 const str=C.str&&C.str.toLowerCase()!==String(C.helm).toLowerCase()?C.str:C.jer;const dk=shade(C.helm,-45),dkk='#1b1d22';
 /* ---- legs ---- */
 const leg=s=>{const b=grB();b.box(C.pant,0,-0.25,0,0.31,0.54,0.33).box(str,s*0.158,-0.25,0,0.02,0.5,0.07).box(C.pant,0,-0.47,0.16,0.26,0.13,0.06);
  b.box(L.ks==='leg'?cx(L.ksc):skin,0,-0.71,0,0.245,0.38,0.265);if(L.ks==='knee')b.box(cx(L.ksc),0,-0.585,0,0.265,0.13,0.285);
  if(L.so==='low')b.box(cx(L.soc),0,-0.85,0,0.262,0.09,0.282);else b.box(cx(L.soc),0,-0.755,0,0.262,0.27,0.282);
  const cl=cx(L.cl);b.box(cl,0,-0.925,0.05,0.28,0.12,0.42).box(String(cl).toLowerCase()==='#ffffff'?'#2a2c31':'#f2f2f2',0,-0.985,0.05,0.29,0.03,0.43).box(cl==='#16181d'||cl==='#ffffff'?str:'#ffffff',s*0.141,-0.92,0.04,0.012,0.05,0.22);return b.build()};
 /* ---- torso ---- */
 const tb=grB();tb.box(C.jer,0,0.38,0,0.78,0.72,0.46).box(C.jer,0,0.78,0,1.0,0.3,0.58).box(str,-0.37,0.78,0,0.07,0.305,0.585).box(str,0.37,0.78,0,0.07,0.305,0.585)
  .box(C.pant,0,-0.05,0,0.74,0.2,0.44).box('#1f2126',0,0.04,0,0.79,0.07,0.47).box(skin,0,1.01,0.01,0.19,0.24,0.19);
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
  if(L.hr==='dreads')strands(b,on,on?11:15,on?1.2:2.15,on?0.3:0.255,0.037,on?0.34:0.42,0.04,L.ht);
  else if(L.hr==='pony'){const y0=on?-0.24:-0.04,z0=on?-0.35:-0.27;b.box(L.ht||'#1b1d22',0,y0+0.02,z0,0.085,0.045,0.085).taper(hair,0,y0-0.17,z0-0.06,0.068,0.34,0.38,0,0)}
  else if(L.hr==='long')strands(b,on,on?8:11,on?1.0:1.75,on?0.27:0.235,0.062,on?0.36:0.44,0.025,0);
  else if(on&&L.hr==='braids')strands(b,on,7,0.9,0.29,0.022,0.24,0.03,L.ht);
  else if(on&&L.hr==='mullet')strands(b,on,9,0.95,0.28,0.05,0.16,0.02,0);
  else if(on&&L.hr==='bun')b.sph(hair,0,-0.26,-0.36,0.07,0.065,0.065);
  if(on&&L.du)b.box(cx(L.du),-0.05,-0.36,-0.33,0.07,0.26,0.02,0.2,0,0.08).box(cx(L.du),0.05,-0.34,-0.33,0.07,0.22,0.02,0.2,0,-0.08)};
 hairOut(hm,true);
 /* ---- bare head (helmet off: celebrations, Locker Room) ---- */
 const bh=grB();grBare(bh,L,skin,hair,face,hairOut,cx);
 hc.sph('#2a2c31',0,-0.07,0.06,0.24,0.27,0.24);G={legL:leg(-1),legR:leg(1),tor:tb.build(),armL:arm(-1),armR:arm(1),hS:hs.build(),hM:hm.build(),hC:hc.build(),bare:bh.build()};
 if(GRGEO.size>160){const k0=GRGEO.keys().next().value;GRGEO.delete(k0)}GRGEO.set(key,G);return G}
/* team colours as the stock model uses them */
const grCols=(T,tm)=>({jer:T.p,pant:T.pt||(tm===0?T.s:'#f4f4f4'),helm:T.h||T.p,str:T.s||'#ffffff'});
/* hook from f_render: put the look on a model (in-game PM entry or a Locker Room rig) */
function gearApply(m,L,T,tm){const T3=THREE,M=grMats();m._look=L;
 if(!m._gm){[m.lL,m.lR,m.tor,m.aL,m.aR,m.hd].forEach(o=>o.children.forEach(c=>{if(c.isMesh&&c!==m.nF&&c!==m.nB)c.visible=false}));
  const mk=(par,mat)=>{const x=new T3.Mesh(new T3.BufferGeometry(),mat);par.add(x);return x};
  m._gm={lL:mk(m.lL,M.m),lR:mk(m.lR,M.m),tor:mk(m.tor,M.m),aL:mk(m.aL,M.m),aR:mk(m.aR,M.m),hS:mk(m.hd,M.s),hM:mk(m.hd,M.m),bare:mk(m.hd,M.m),carry:mk(m.aR,M.s),carryM:mk(m.aR,M.m)};
  const c=m._gm.carry,c2=m._gm.carryM;[c,c2].forEach(x=>{x.position.set(0.16,-0.82,0.05);x.rotation.set(0.25,PI/2,0.2);x.scale.setScalar(0.72)})}
 const G=gearGeo(L,grCols(T,tm)),g=m._gm;g.lL.geometry=G.legL;g.lR.geometry=G.legR;g.tor.geometry=G.tor;g.aL.geometry=G.armL;g.aR.geometry=G.armR;g.hS.geometry=G.hS;g.hM.geometry=G.hM;g.bare.geometry=G.bare;g.carry.geometry=G.hS;g.carryM.geometry=G.hC;
 m._ho=null;gearHelm(m,false)}
function gearHelm(m,off){if(!m._gm||m._ho===off)return;m._ho=off;const g=m._gm;g.hS.visible=g.hM.visible=!off;g.bare.visible=g.carry.visible=g.carryM.visible=off}
/* per frame, per player (cheap): re-dress when the player in this slot changes, helmet off while celebrating */
function gearSync(m,p,TM,st){try{const key=p.tm+':'+p.num;if(m._gk!==key){const ro=st&&st.ro&&st.ro[p.tm];if(!ro&&m._look)return;m._gk=key;const ti=st&&st.cfg?st.cfg.t[p.tm]:p.tm;let L=null;
   if(ro){const e=[].concat(ro.o||[],ro.d||[],[ro.k,ro.p]).find(x=>x&&x.num===p.num);if(e)L=e.look||gearLook(ti,e.role,st.cfg&&st.cfg.net&&GEAR_FORCE?GEAR_FORCE[p.tm]:GS.t[ti])}
   if(!L)L=gearLook(ti,'n'+p.num,null);gearApply(m,L,TM[p.tm],p.tm)}
  gearHelm(m,!!(p.cele&&m._look&&m._look.ho))}catch(e){if(!gearSync.w){gearSync.w=1;console.warn('gear',e)}}}
/* ---------- a stand-alone rig (Locker Room preview, test line-ups) ---------- */
function grRig(){const T3=THREE,g=new T3.Group,body=new T3.Group;g.add(body);const hip=new T3.Group;hip.position.y=1.0;body.add(hip);const lL=new T3.Group,lR=new T3.Group;lL.position.x=-0.18;lR.position.x=0.18;hip.add(lL,lR);
 const tor=new T3.Group;tor.position.y=1.0;body.add(tor);const aL=new T3.Group,aR=new T3.Group;aL.position.set(-0.52,0.8,0);aR.position.set(0.52,0.8,0);tor.add(aL,aR);const hd=new T3.Group;hd.position.y=1.24;tor.add(hd);
 const pl=new T3.PlaneGeometry(0.56,0.5);const nF=new T3.Mesh(pl,new T3.MeshBasicMaterial({transparent:true,depthWrite:false})),nB=new T3.Mesh(pl,nF.material);nF.position.set(0,0.42,0.236);nB.position.set(0,0.48,-0.236);nB.rotation.y=PI;tor.add(nF,nB);
 const sh=new T3.Mesh(new T3.CircleGeometry(0.62,20),new T3.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false}));sh.rotation.x=-PI/2;sh.position.y=0.01;g.add(sh);
 return{g,body,hip,lL,lR,tor,aL,aR,hd,nF,nB}}
function grNum(rig,T,num){const old=rig.nF.material.map;const t=cTex(128,112,(x,w,h)=>{x.font='900 96px Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle=T.p;x.fillStyle=T.jn||'#ffffff';x.strokeText(String(num),w/2,h/2+6);x.fillText(String(num),w/2,h/2+6)});rig.nF.material.map=t;rig.nF.material.needsUpdate=true;if(old)old.dispose()}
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
 const sample=mkRoster(ti,1);const sampleNum=r=>{const e=[].concat(sample.o,sample.d,[sample.k,sample.p]).find(x=>x.role===r);return e?e.num:0};
 const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const enc=v=>encodeURIComponent(JSON.stringify(v));
 const cHex=v=>v==='p'?T.p:v==='s'?T.s:v;const look=()=>gearLook(ti,role,D);const cur=()=>D.pl[role]||{};
 const flash=t=>{const e=panel.querySelector('#grSaved');if(e){e.textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>{e.textContent=''},1400)}};
 const persist=quiet=>{GS.sel=GS.sel||{};GS.sel[ti]=role;gearSave();if(!quiet)flash('Saved \u2713')};
 const later=()=>{clearTimeout(saveT);saveT=setTimeout(()=>persist(true),250)};
 const label=r=>{const c=D.pl[r]||{};return c.nm||(r==='QB'?'Your star':'')};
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
 const fp=clamp(0.07+(q.r.str-c.r.str)/200+(q.r.tak-70)/260+(blind?0.12:0)+(sackish&&blind?0.15:0)+timing*0.05,0.03,0.6);
 const fum=fx?fx==='fum':S.rng()<fp;
 const dl=hyp(m.vx,m.vz)||1,ux=m.vx/dl,uz=m.vz/dl;
 c.st=1;c.dn=fum?1.8:9;c.vx=ux*13;c.vz=uz*13;c.mv={k:'tk',t:0,dir:S.rng()<0.5?1:2};
 q.mv={k:'tkr',t:0,dir:1};q.vx=ux*4;q.vz=uz*4;q.tk=1;
 const sack=sackish&&ylOf(S,pl.o,c.z)<pl.los;
 g.slo=0.14;pl.hl=(fum||sack||timing>=1)?2:1;pl.bigHit=(pl.bigHit||0)+1;
 evt(S,'bighit',{p:q.i,c:c.i,x:c.x,z:c.z,fum:fum?1:0,blind:blind?1:0,sack:sack?1:0,tim:timing});
 say(S,(sack&&blind&&fum?'STRIP SACK! From the blind side! ':'')+hxPick(S,["Oh, that's gotta hurt!",'He got LIT UP!','BOOM! #'+q.num+' brings the thunder!','Whoa! You felt that one in the cheap seats!','Knocked him into next week!','Somebody check the license plate on that truck!']),1);
 hxStreak(S,q);hxTalk(S,q,0.7);
 if(fum){hxFumble(S,c,q,ux,uz);return}
 if(sack){pl.sack=q.i;evt(S,'sk',{p:q.i,x:c.x,z:c.z})}
 if(hxSwg(q)>55)pl.flexer=q.i;
 evt(S,'tackle',{p:q.i,c:c.i,mine:1});endPlay(S,'tackle')}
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
 const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type='square';o.frequency.setValueAtTime(1150,t);o.frequency.exponentialRampToValueAtTime(420,t+0.06);g.gain.setValueAtTime(big?0.12:0.07,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.08);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+0.1)}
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
  case 'bighit':HXF.shake=1;HXF.punch=1;hxClack(1);setTimeout(()=>hxOooh(0.32),60);hxCrowd(0.3,2);hxSparks(X,e.x,e.z,12);hxStampShow('BIG HIT!',e.fum?'FUMBLE!':e.sack?(e.blind?'BLIND-SIDE SACK!':'SACK!'):'',e.fum?'#ff8a80':'#ffe14d');break;
  case 'truck':HXF.shake=0.6;HXF.punch=0.5;hxClack(1);setTimeout(()=>hxOooh(0.25),60);hxSparks(X,e.x,e.z,8,'#ffb74d');hxStampShow('TRUCKED!','','#ffb74d');break;
  case 'whiff':hxSwoosh();hxPop(X,at().x,at().z,'WHIFF!','#cfd8dc');break;
  case 'lunge':hxSwoosh();break;
  case 'tkl':if(e.ty==='gang'){HXF.shake=0.35;hxClack(0);hxStampShow('GANG TACKLE!','','#9ad0ff')}else if(e.ty==='gl'){HXF.shake=0.4;hxClack(1);hxOooh(0.3,1);hxStampShow('GOAL-LINE STAND!','','#9ad0ff')}else if(e.ty==='shoe')hxPop(X,e.x,e.z,'SHOESTRING!','#fff');else if(e.ty==='push')hxPop(X,e.x,e.z,'PUSHED OUT!','#fff');else if(e.ty==='dive')hxPop(X,e.x,e.z,'DIVING STOP!','#fff');break;
  case 'hlc':HXF.punch=0.7;hxOooh(0.3,1);hxCrowd(0.28,2.2);hxSparks(X,e.x,e.z,10,'#9ad0ff');hxStampShow('WHAT A CATCH!',{1:'ONE-HANDED!',2:'TOE TAP!',3:'MOSSED HIM!',4:'FULL EXTENSION!',5:'BACK SHOULDER!',6:'JUGGLE... SECURED!'}[e.ty],'#9ad0ff');break;
  case 'fum':hxStampShow('FUMBLE!',e.d?'DEFENSE BALL!':'OFFENSE RECOVERS','#ff8a80');hxCrowd(0.3,2);break;
  case 'sk':HXF.shake=Math.max(HXF.shake,0.5);hxClack(1);hxOooh(0.28,1);hxStampShow('SACK!','','#ffd54f');break;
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
 if(k==='tk'){if(d===1){/* rocked: back flip onto the turf */const a=u(t/0.75);m.body.rotation.x=-a*(PI*2+1.45);m.body.position.y=0.32+S1(a*PI)*1.5;m.lL.rotation.x=-1.2*S1(a*PI);m.lR.rotation.x=-0.6*S1(a*PI);m.aL.rotation.x=m.aR.rotation.x=-2.6*S1(a*PI);m.aL.rotation.z=0.9;m.aR.rotation.z=-0.9}
   else if(d===2){/* helicopter spin to the ground */const a=u(t/0.8);m.g.rotation.y+=a*PI*3;m.body.rotation.z=S1(a*PI)*1.2;m.body.position.y=0.32+S1(a*PI)*1.1;m.aL.rotation.z=1.4*S1(a*PI);m.aR.rotation.z=-1.4*S1(a*PI);m.lL.rotation.x=-0.8*S1(a*PI*2)}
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
/* ================= UI / GAME SHELL ================= */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`#srv{position:absolute;inset:0;font-family:Nunito,system-ui,sans-serif;color:#fff;pointer-events:none;user-select:none;-webkit-user-select:none}
#srv *{box-sizing:border-box}
#srv button{pointer-events:auto;font-family:Nunito,system-ui,sans-serif;cursor:pointer}
.srBug{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border-radius:12px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.45);font-weight:900;white-space:nowrap;max-width:calc(100vw - 230px)}
.srBug .tm{display:flex;align-items:center;gap:6px;padding:4px 10px 4px 6px;font-size:15px;min-width:92px}
.srBug .tm img{width:26px;height:26px}.srBug .tm .srSc{font-size:22px;margin-left:auto;padding-left:8px;font-variant-numeric:tabular-nums}
.srBug .tm.pos .srAb:after{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#ffe14d;margin-left:5px;vertical-align:middle}
.srBug .mid{background:#10141e;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:2px 10px;font-size:13px;min-width:84px}
.srBug .mid b{font-size:17px;font-variant-numeric:tabular-nums}
.srBug .dd{background:#ffe14d;color:#1b1b1b;display:flex;flex-direction:column;justify-content:center;padding:2px 10px;font-size:14px;min-width:96px}
.srBug .dd small{font-size:11px;font-weight:800;opacity:.75}
.srPc{position:absolute;top:62px;left:50%;transform:translateX(-50%);background:rgba(16,20,30,.82);border-radius:8px;padding:2px 9px;font:900 13px Nunito;display:none}
.srTick{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);max-width:min(720px,calc(100vw - 420px));background:linear-gradient(90deg,#0d1b3d,#16295a);border-left:5px solid #ffe14d;border-radius:8px;padding:6px 14px;font:800 15px Nunito;opacity:0;transition:opacity .3s;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.srTick.on{opacity:.96}.srTick i{font-style:normal;color:#ffe14d;font-weight:900;margin-right:8px;font-size:12px;letter-spacing:1px}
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
.srTop button.off{background:rgba(255,255,255,.55);color:#5a6274}.srTick.cc{border-left-color:#7fd3ff}.srTick.cc i{color:#7fd3ff}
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
.srTeam{border:3px solid transparent;border-radius:12px;padding:5px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:900 11px/1.1 Nunito;text-align:center;min-height:64px}.srTeam img{width:40px;height:40px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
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
/* ===== Announce booth: two fictional announcers on speechSynthesis, one line at a time, short queue, never blocks ===== */
const BOOTH=[{n:'Hank Delgado',sh:'HANK',role:'Play-by-play',rate:1.12,pitch:1.02},{n:'Ray "Bulldozer" Bodine',sh:'RAY',role:'Color',rate:1.0,pitch:0.72}];
function mkBooth(o){const SS=window.speechSynthesis||null;let q=[],cur=null,curT=0,curMax=0,gap=0,vo=null,dead=false;const st={said:0,spoken:0,dropped:0,last:''};
 const pickV=()=>{let L=[];try{L=SS.getVoices()||[]}catch(e){}if(!L.length)return null;const en=L.filter(v=>/^en/i.test(v.lang));const P=en.length?en:L;
  const a=P.find(v=>/en-US/i.test(v.lang))||P[0];const b=P.find(v=>v!==a&&v.lang===a.lang)||P.find(v=>v!==a)||a;return[a,b]};
 function start(it){cur=it;curT=0;it.on=1;st.spoken++;st.last=it.s;try{o.onLine&&o.onLine(it)}catch(e){}
  const voice=SS&&o.enabled();curMax=voice?1.4+it.s.length*0.085:Math.max(1.1,0.6+it.s.length*0.03);if(!voice)return;
  if(!vo)vo=pickV();try{const u=new SpeechSynthesisUtterance(it.s.replace(/#(\d+)/g,'number $1').replace(/\bOT\b/g,'overtime'));const B=BOOTH[it.w];u.rate=B.rate;u.pitch=B.pitch;u.volume=1;if(vo&&vo[it.w])u.voice=vo[it.w];
   u.onend=u.onerror=()=>{if(cur===it){cur=null;gap=it.w===0?0.12:0.25}};SS.speak(u)}catch(e){cur=null}}
 return{st,get busy(){return !!cur||q.length>0},
  say(w,s,big,pri){if(dead||!s)return;st.said++;if(s===st.prev){const R=['Once again, ','Again, ','And again, '];s=R[st.said%3]+(/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s)}st.prev=s;const it={w,s,big:!!big,age:0,pri:pri||0};
   if(big){const k=q.filter(x=>x.big);st.dropped+=q.length-k.length;q=k;if(cur&&!cur.big){try{SS&&SS.cancel()}catch(e){}cur=null;gap=0.05}}
   q.push(it);while(q.length>1){let i=q.findIndex(x=>!x.big);if(i<0)i=0;q.splice(i,1);st.dropped++}},
  tick(dt){if(dead)return;for(const x of q)x.age+=dt;const n=q.length;q=q.filter(x=>x.age<(x.big?5:3));st.dropped+=n-q.length;
   if(cur){curT+=dt;if(curT>curMax){if(SS&&o.enabled()){try{SS.cancel()}catch(e){}}cur=null;gap=0.1}return}
   if(gap>0){gap-=dt;return}if(q.length)start(q.shift())},
  cancel(){q=[];cur=null;try{SS&&SS.cancel()}catch(e){}},
  dispose(){dead=true;q=[];cur=null;try{SS&&SS.cancel()}catch(e){}}}}
SRV.mkBand=mkBand;SRV.bnCompile=bnCompile;SRV.BN_PIECES=BN_PIECES;
/* ---------- the game shell ---------- */
let SRV_LIVE=null;
const srvNxT=i=>{let j=(i+1)%TEAMS.length,n=0;while(TEAMS[j]&&TEAMS[j].hs&&n++<99)j=(j+1)%TEAMS.length;return j};
const SRV_DIFF=[['Rookie','Forgiving CPU: slower reads, more mistakes'],['Pro','A fair fight'],['All-Star','Quick, sharp CPU'],['Legend','Scouts your play calls and adapts. Fast pass rush, tight windows, almost no mistakes'],['Insane','Legend, fully locked in: reads every tendency, jumps lazy throws, instant pressure, attacks your weakest defender, no errors']];
function srvOverlay(title,onExit){let o=document.getElementById('axO');if(o)o.remove();o=document.createElement('div');o.id='axO';o.style.cssText='position:fixed;inset:0;z-index:300;background:#0d1320;overflow:hidden;font-family:Nunito,system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none';
 const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';o.appendChild(cv);const hud=document.createElement('div');hud.style.cssText='position:absolute;inset:0;pointer-events:none';o.appendChild(hud);
 const x=document.createElement('button');x.textContent='\u2715 Exit';x.id='srExit';x.style.cssText='position:absolute;left:12px;top:12px;z-index:5;pointer-events:auto;padding:8px 14px;border-radius:12px;border:0;background:rgba(255,255,255,.92);color:#1d2433;font:900 14px Nunito,system-ui;cursor:pointer;min-height:36px';x.onclick=()=>{try{onExit&&onExit()}catch(e){console.warn(e)}o.remove();try{if(typeof window.gbHome==='function')window.gbHome()}catch(e){}};o.appendChild(x);
 const ld=document.createElement('div');ld.textContent='Loading '+title+'...';ld.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:900 26px Nunito,system-ui';hud.appendChild(ld);document.body.appendChild(o);return{o,cv,hud,ld,x}}
const SRV_PREF=(()=>{try{return JSON.parse(localStorage.getItem('srv_pref')||'{}')}catch(e){return{}}})();
const savePref=()=>{try{localStorage.setItem('srv_pref',JSON.stringify(SRV_PREF))}catch(e){}};
function saturdayRivals(opts){opts=opts||{};if(SRV_LIVE){try{SRV_LIVE.kill()}catch(e){}}
 let run=true,view=null,S=null,raf=0;const offs=[];const on=(t,e,f,o)=>{t.addEventListener(e,f,o);offs.push(()=>t.removeEventListener(e,f,o))};
 try{if(window.GBX){GBX.gm='fb'}}catch(e){}
 const NETH=opts.net||null;/* phase 2 hooks */
 const kill=()=>{run=false;cancelAnimationFrame(raf);offs.forEach(f=>{try{f()}catch(e){}});offs.length=0;try{view&&view.dispose()}catch(e){}view=null;try{if(window.GBX&&GBX.gm==='fb')GBX.gm=''}catch(e){}try{BTH.dispose()}catch(e){}try{BAND.dispose()}catch(e){}try{AU.close()}catch(e){}try{speechSynthesis.cancel()}catch(e){}try{NET&&NET.close&&NET.close()}catch(e){}SRV_LIVE=null;window.__srvTest=null};
 const UI=srvOverlay('Saturday Rivals',kill);SRV_LIVE={kill,UI,api:null};
 const st=document.createElement('style');st.textContent=CSS;UI.o.appendChild(st);
 const H=document.createElement('div');H.id='srv';UI.hud.appendChild(H);
 const AU=mkAudio();AU.setMute(!!SRV_PREF.mute);
 const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
 let NET=null;
 const start=()=>{try{UI.ld.remove()}catch(e){}if(opts.net){NET=srvNetStart(api,opts.net);return}if(opts.auto){newGame(Object.assign({t:[SRV_PREF.t||0,SRV_PREF.o!=null?SRV_PREF.o:1],qlen:(SRV_PREF.q||4)*60,diff:SRV_PREF.d!=null?SRV_PREF.d:1},opts.auto));return}setupMenu()};
 /* ---------- HUD skeleton ---------- */
 H.innerHTML=`<div class="srBug" id="srBug" style="display:none"></div><div class="srPc" id="srPc"></div><div class="srTop" id="srTop"><button id="srSnd" title="All game sound"></button><button id="srMus" title="Marching band music"></button><button id="srVoc" title="Announcers read the play-by-play out loud"></button><button id="srHelp">Controls</button></div>
 <div class="srBan" id="srBan"></div><div class="srTick" id="srTick"></div><div class="srKm" id="srKm"><div class="lb" id="srKmL"></div><div class="bar"><div class="pw" id="srKmP"></div></div><div class="acc"><div class="nd" id="srKmA"></div></div></div>
 <div class="srHint" id="srHint" style="display:none"></div><div id="srRep" style="display:none;position:absolute;left:50%;top:66px;transform:translateX(-50%);background:#c62828;color:#fff;font:900 14px Nunito;letter-spacing:3px;padding:4px 12px;border-radius:8px">INSTANT REPLAY</div><div class="srSta" id="srSta"><i></i></div><div id="srSpr" style="display:none;position:absolute;left:12px;top:56px;background:#4fc3f7;color:#0d1320;font:900 12px Nunito;letter-spacing:1.5px;padding:3px 9px;border-radius:7px;box-shadow:0 2px 6px rgba(0,0,0,.4)">SPRINT ON</div><div id="srRcvs"></div>
 <div class="srPad" id="srPad"><i></i></div><div class="srBtns" id="srBtns"></div><div id="srPanel"></div>`;
 const $=id=>H.querySelector('#'+id);
 let THR=null;try{THR=thrMk({H,touch:matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0),S:()=>NET&&NET.client?NET.view():S,view:()=>view,me:()=>me,ev:()=>ev(),cpu:()=>cpuOnly,rcv:()=>rcvEls})}catch(x){console.warn(x)}
 const sndB=$('srSnd');const paintSnd=()=>{sndB.textContent=AU.mute?'Sound: off':'Sound: on'};paintSnd();sndB.onclick=e=>{e.stopPropagation();AU.setMute(!AU.mute);SRV_PREF.mute=AU.mute;savePref();paintSnd();if(AU.mute)BTH.cancel();else unlock()};
 const musB=$('srMus'),vocB=$('srVoc');const paintMV=()=>{musB.textContent=SRV_PREF.music===false?'Music: off':'Music: on';vocB.textContent=voiceOn()?'Voice: on':'Voice: off';musB.classList.toggle('off',SRV_PREF.music===false);vocB.classList.toggle('off',!voiceOn());sndB.classList.toggle('off',AU.mute);const cb=H.querySelector('#srVoice');if(cb)cb.checked=voiceOn()};
 musB.onclick=e=>{e.stopPropagation();SRV_PREF.music=SRV_PREF.music===false;savePref();BAND.setMusic(SRV_PREF.music!==false);paintMV()};
 vocB.onclick=e=>{e.stopPropagation();SRV_PREF.voice=!voiceOn();savePref();if(!SRV_PREF.voice)BTH.cancel();paintMV()};
 $('srHelp').onclick=e=>{e.stopPropagation();showHelp()};
 const panel=$('srPanel');let panelKey='';
 const closePanel=()=>{panel.innerHTML='';panelKey=''};
 /* ---------- setup menu ---------- */
 function setupMenu(){const P=SRV_PREF;let my=P.t!=null?P.t:0,op=P.o!=null?P.o:1,q=P.q||4,d=P.d!=null?P.d:1;if(op===my)op=srvNxT(my);
  let lobN=0;try{const L=window.gbLob&&gbLob();if(L&&L.on)lobN=L.peers.length}catch(e){}
  const paint=()=>{const tb=(sel,dk)=>TEAMS.map((T,i)=>T.hs?'':`<button class="srTeam${i===sel?' sel':''}" data-${dk}="${i}" style="background:linear-gradient(160deg,${T.p},${shade(T.p,-30)})">${logoSVG(T,52)}<span>${esc(T.c)}</span><small>${esc(T.n)}</small></button>`).join('');
   panel.innerHTML=`<div class="srPan" id="srMenu"><div class="srBox" style="max-width:860px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1"><h2>Saturday Rivals</h2><div style="font:700 12.5px Nunito;opacity:.85">College football. Pick your program and your rival.</div></div><button class="srBtn" id="srLock" style="background:#7a4a12;min-height:44px">Locker Room</button><button class="srBtn" id="srGo" style="background:#2e9d4f;min-height:44px">Kick off</button></div>
    <div class="srScroll"><div style="font:900 14px Nunito;margin:2px 0 6px">Your team: <span style="color:${TEAMS[my].p}">${esc(tName(TEAMS[my]))}</span></div><div class="srTeams">${tb(my,'my')}</div>
    <div style="font:900 14px Nunito;margin:12px 0 6px">Opponent: <span style="color:${TEAMS[op].p}">${esc(tName(TEAMS[op]))}</span></div><div class="srTeams">${tb(op,'op')}</div>
    <div class="srOpt">Quarter length: ${[2,4,6,8].map(v=>`<button data-q="${v}" class="${v===q?'on':''}">${v} min</button>`).join('')}</div>
    <div class="srOpt">Difficulty: ${SRV_DIFF.map((v,i)=>`<button data-d="${i}" class="${i===d?'on':''}${i===3?' srLgd':''}${i===4?' srIns':''}" title="${v[1]}">${v[0]}</button>`).join('')}</div>
    <div class="srOpt srNetRow">Play a friend online: <button id="srHost" style="background:#1f3b73;color:#fff">Host a match</button><span style="color:#5a6274">or</span><input id="srJoinC" maxlength="4" placeholder="CODE" autocomplete="off" spellcheck="false"><button id="srJoin" style="background:#2e9d4f;color:#fff">Join</button></div>
    ${lobN?`<div style="font:800 12.5px Nunito;color:#1f3b73">${lobN} friend${lobN>1?'s are':' is'} in your party lobby. Host a match and they get an invite.</div>`:''}
    <div style="font:700 12px Nunito;color:#5a6274;margin-top:4px">All programs, colours and logos are made up for this game. Bowl season (Frosted Pastry Bowl, Cheddar Crunch Bowl) is coming later.</div></div></div></div>`;
   panel.querySelectorAll('[data-my]').forEach(b=>b.onclick=()=>{my=+b.dataset.my;if(op===my)op=srvNxT(my);paint()});
   panel.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{op=+b.dataset.op;if(op===my)my=srvNxT(op);paint()});
   panel.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=+b.dataset.q;paint()});panel.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d=+b.dataset.d;paint()});
   $('srGo').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();newGame({t:[my,op],qlen:q*60,diff:d})}
   $('srLock').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();gearLocker(panel,{ti:my,back:()=>{paint();panelKey='menu'}})};
   $('srHost').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:1,t:[my,op],q})};
   const jc=$('srJoinC');jc.oninput=()=>{jc.value=jc.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
   $('srJoin').onclick=()=>{const c=jc.value.trim();if(c.length<4){jc.focus();jc.style.outline='3px solid #e53935';return}Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:0,code:c,t:[my,op],q})};SRVX.menu(panel,api,()=>({my,op,q,d}))};
  paint();panelKey='menu'}
 /* ---------- game ---------- */
 const IN={};let me={id:'me',tm:0,pid:-1,dpick:5};let viewSide=0;let cpuOnly=false;let speed=1;
 const VS={me:-1,side:0,replay:null,hype:0,snapCam:1,kicker:0,rA:0};
 function newGame(cfg){closePanel();if(view){view.dispose();view=null;/* a lost WebGL context cannot be reused: give the new renderer a fresh canvas */const nc=UI.cv.cloneNode(false);UI.cv.replaceWith(nc);UI.cv=nc}
  cpuOnly=!!cfg.cpuOnly;me={id:'me',tm:cfg.meTm||0,pid:-1,dpick:5,cap:cfg.cap==null?1:cfg.cap};let hum=cpuOnly?[]:[me];
  /* online: the host also simulates the friend's team; the friend keeps a shadow sim that snapshots are written into */
  if(cfg.peer)hum=[me,{id:'peer',tm:1-me.tm,pid:-1,dpick:5}];if(cfg.peers)hum=[me,...cfg.peers.map(q=>({id:q.id,tm:q.tm,pid:-1,dpick:5}))];if(cfg.shadow)hum=[{id:'host',tm:1-me.tm,pid:-1,dpick:5},me];
  S=newSim({multi:cfg.multi?1:0,ro:cfg.ro,inj:SRV_PREF.noInj?0:1,t:cfg.t,qlen:cfg.qlen||240,diff:cfg.diff!=null?cfg.diff:1,hum,seed:cfg.seed,fast:0,net:cfg.peer||cfg.peers||cfg.shadow?1:0,hook:cfg.hook||null,wx:cfg.wx||null});IN.me={mx:0,mz:0,spr:0,ax:0,ev:{}};if(cfg.peer)IN.peer={mx:0,mz:0,spr:0,ax:0,ev:{}};else delete IN.peer;if(cfg.peers)cfg.peers.forEach(q=>IN[q.id]={mx:0,mz:0,spr:0,ax:0,ev:{}});
  view=mkView(UI.cv,{t:cfg.t});VS.snapCam=1;$('srBug').style.display='flex';replayBuf.length=0;lastCm=-1;
  try{window.__srvTest&&(window.__srvTest.S=S)}catch(e){}
  firstSnap=false;snapN=0;twoMin={};lastPoss=-1;rx=null;BTH.cancel();
  if(!cfg.shadow)say(S,'Welcome to '+tName(TEAMS[cfg.t[0]])+' against '+tName(TEAMS[cfg.t[1]])+'. '+team(S,1).c+' kicks off.');
  if(!raf)loop()}
 /* ---------- input ---------- */
 const KEY={};let thrHold=null;
 const kmap=e=>{const k=e.key.toLowerCase();/* shifted digits still throw */return {'!':'1','@':'2','#':'3','$':'4','%':'5'}[k]||(e.code&&/^Digit[1-5]$/.test(e.code)?e.code.slice(5):k)};let sprT=0,sprPl=null;
 const isGameKey=k=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','r','b','x','q','e','f','1','2','3','4','5','enter','tab'].includes(k);
 on(window,'keydown',e=>{if(!document.getElementById('axO')||!S)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=kmap(e);if(!isGameKey(k))return;e.preventDefault();e.stopImmediatePropagation();if(KEY[k])return;KEY[k]=1;press(k)},true);
 on(window,'keyup',e=>{const k=kmap(e);if(!KEY[k])return;KEY[k]=0;if('12345'.includes(k)&&k.length===1)release(+k-1)},true);
 on(window,'blur',()=>{for(const k in KEY)KEY[k]=0});
 const ev=()=>IN.me?IN.me.ev:{};
 function press(k){const g=S.g;const E=ev();
  if(k==='shift'||k==='r'){/* sprint is a tap toggle (no holding Shift: avoids Sticky Keys and Shift+key mixups); resets every play */sprT=sprT?0:1;return}
  if(g.ph==='replay'&&(k===' '||k==='enter')){E.skip=1;return}
  if(k===' '){if(g.ph==='pre'){if(g.km&&g.km.hum&&g.play&&g.play.o===me.tm)E.kick=1;else E.snap=1}else E.spin=1}
  if(k==='enter'&&g.ph==='pre')E.snap=1;
  if(k==='b')E.sw=1;if(k==='x')E.dive=1;if(k==='q')E.juke=1;if(k==='e')E.juke=-1;if(k==='f')E.stiff=1;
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
    if(act==='juke'){E.juke=padV.x>0.2?-1:1;return}E[act]=1},{passive:false});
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
 function loop(){raf=requestAnimationFrame(tick)}
 function tick(now){if(!run)return;raf=requestAnimationFrame(tick);const dt=Math.min(0.25,(now-last)/1000);last=now;if(!S||!view)return;
  pollInput();
  if(api.manual){}else if(NET&&NET.client){NET.frame(dt)}else{acc+=dt*speed*hitsSlow(S);let n=0;const cap=Math.max(16,speed*2);while(acc>=DT&&n<cap){step(S,IN);acc-=DT;n++;handleEv(S.ev);if(NET&&NET.afterStep)NET.afterStep(S.ev);S.ev.length=0;if(!S)break}if(n>=cap)acc=0}
  const st=NET&&NET.client?NET.view():S;draw(st,dt)}
 function draw(st,dt){const g=st.g;me.pid=st.mePid!=null?st.mePid:me.pid;
  VS.me=cpuOnly?-1:me.pid;VS.side=cpuOnly?(g.play?g.play.o:0):me.tm;VS.kicker=g.km&&g.play&&g.play.o===me.tm&&!cpuOnly;
  VS.hype=Math.max(0,VS.hype-dt);
  /* replay recording */if(g.ph==='live'||g.ph==='dead'&&g.phT<1.5){recT+=dt;if(recT>=0.05){recT=0;replayBuf.push(snapFrame(st));if(replayBuf.length>170)replayBuf.shift()}}
  if(g.ph==='pre'&&replayBuf.length&&g.phT<0.2){replayBuf.length=0}
  let vs=st;if(g.ph==='replay'&&replayBuf.length){if(!VS.replay){const r=g.play&&g.play.res;VS.replay={t:0,cx:r?r.x:0,cz:r?r.z:0};VS.rA=Math.random()*6;repFrame=Math.max(0,replayBuf.length-120)}VS.replay.t+=dt;repFrame=Math.min(replayBuf.length-1,repFrame+dt*20*0.8);const fr=replayBuf[Math.floor(repFrame)];vs={g,P:fr.P,B:fr.B};const c=fr.B.c>=0?fr.P[fr.B.c]:fr.B;VS.replay.cx=lerp(VS.replay.cx,c.x,0.08);VS.replay.cz=lerp(VS.replay.cz,c.z,0.08)}else if(VS.replay){VS.replay=null;VS.snapCam=1}
  view.update(vs,dt,VS);hud(st,dt);view.render();try{bandFrame(st,dt);BTH.tick(dt)}catch(x){console.warn(x)}}
 function snapFrame(st){return{P:st.P.map(p=>({x:p.x,z:p.z,f:p.f,st:p.st,mk:p.mk,mt:p.mt,md:p.md,an:p.an,vx:p.vx,vz:p.vz,hb:p.hb,num:p.num,tm:p.tm,pre:p.pre,cele:p.cele,big:p.big})),B:Object.assign({},st.B)}}
 /* ---------- events -> sound, banners, ticker ---------- */
 function banner(t,sub,col,ms){const b=$('srBan');b.innerHTML=esc(t)+(sub?'<small>'+esc(sub)+'</small>':'');b.style.color=col||'#fff';b.classList.add('on');banT=ms||1800}
 function handleEv(E){for(const e of E){try{boothEv(e);bandEv(e)}catch(x){console.warn(x)}try{hitsEv(e,{st:curSt(),view,VS,banner})}catch(x){console.warn(x)}switch(e.k){
  case 'whistle':AU.whistle();break;case 'snap':AU.hit();break;case 'hit':if(Math.random()<0.25)AU.hit();break;case 'tackle':AU.hit();if(S.g.play&&S.g.play.k!=='kneel')AU.roar(0);break;case 'kick':AU.kick();break;
  case 'catch':AU.roar(0);break;case 'int':banner('INTERCEPTION','','#ff8a80');AU.roar(1);VS.hype=3;break;case 'sack':banner('SACK','','#ffd54f',1400);AU.roar(1);break;
  case 'score':{const T=TEAMS[S.cfg.t[e.t]];if(e.pts===6)banner('TOUCHDOWN',tName(T),T.s==='#ffffff'||T.s==='#111111'?'#ffe14d':T.s,2400);else if(e.pts===3)banner('FIELD GOAL IS GOOD','',  '#ffe14d');else banner('SAFETY','','#ffd54f');AU.roar(1);AU.horn();VS.hype=4;break}
  case 'fgMiss':banner('NO GOOD','','#ff8a80');break;case 'fd':if(S.g.ph!=='replay')banner('FIRST DOWN','','#ffe14d',1100);break;
  case 'flag':banner('FLAG',PEN[e.c][0],'#ffe600',1600);break;case 'qend':banner(S.g.q===2?'HALFTIME':S.g.q>=4?'END OF REGULATION':'END OF Q'+S.g.q,'','#fff',2000);break;
  case 'ot':banner('OVERTIME',S.g.ot>1?'Round '+S.g.ot:'Ball at the 25','#ffe14d',2200);break;case 'end':AU.horn();break;case 'replay':banner('REPLAY','','#9ad0ff',1200);break;
  case 'cm':ticker(e.s,e.big);break}}try{boothFlush()}catch(x){console.warn(x)}}
 function bandEv(e){switch(e.k){case 'score':BAND.sting(e.pts===6?'td':e.pts===3?'fg':'fd');BAND.crowd(e.pts===6?0.12:0.07,e.pts===6?2.5:1.5);break;case 'fd':BAND.sting('fd');break;
  case 'int':BAND.crowd(0.1,2);break;case 'sack':BAND.crowd(0.07,1.2);break;case 'end':BAND.crowd(0.1,3);break}}
 const tick_=$('srTick');function ticker(s,big){try{const L=api.cmLog;L.push(s);if(L.length>400)L.shift()}catch(e){}tick_.innerHTML='<i>'+(big?'BIG PLAY &middot; ':'')+'HANK</i>'+esc(s);tick_.classList.remove('cc');tick_.classList.add('on');tickT=Math.max(3,1+s.length*0.06);
  /* the voice only calls the key moments: kickoff, one result line per play, scores, turnovers, flags, halftime, final */if(big||SAY_OK.test(s))BTH.say(0,s,big)}
 const SAY_OK=/^(Welcome|Final)|kicks off|picks up|runs for|no gain|for a loss|Incomplete|TOUCHDOWN|GOOD|No good|good\.|INTERCEPT|SACK|SAFETY|Turnover on downs|Touchback|brings it back|Punt downed|takes over|Onside|recovers|Flag|declined|Holding|Offsides|False Start|Interference|Delay of Game|half|regulation|quarter|OVERTIME|overtime|tie/;
  /* ---------- stadium band + announce booth ---------- */
 const BAND=mkBand({ctx:()=>AU.ctx(),music:SRV_PREF.music!==false});
 const voiceOn=()=>SRV_PREF.voice!==false;
 const BTH=mkBooth({enabled:()=>!AU.mute&&voiceOn(),onLine:it=>{const B=BOOTH[it.w];if(it.w===0){try{api.boothLog.push(B.sh+': '+it.s);if(api.boothLog.length>300)api.boothLog.shift()}catch(e){}return}tick_.innerHTML='<i>'+(it.big?'BIG PLAY &middot; ':'')+B.sh+'</i>'+esc(it.s);tick_.classList.toggle('cc',it.w===1);tick_.classList.add('on');tickT=Math.max(3.2,1+it.s.length*0.07);try{api.boothLog.push(B.sh+': '+it.s);if(api.boothLog.length>300)api.boothLog.shift()}catch(e){}}});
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
  case 'cm':{const s=e.s;let m=/(?:picks up|runs for) (\d+)/.exec(s);if(m){const y=+m[1];const n=(/#(\d+)/.exec(s)||[])[1];if(y>=18){react('big',4,{y,n});BAND.crowd(0.09,1.6)}else if(y>=4)react('gain',1,{y});else react('stuff',1)}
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
   if(g.ph==='end')name='win';else if(g.ph==='half'||g.ph==='qend'&&g.q===2)name='half';
   else if(!firstSnap&&g.q===1&&!g.ot)name='anthem';
   else{const offT=g.ph==='call'||g.ph==='try'||pl.k==='ko'?g.poss:(pl.o!=null?pl.o:g.poss);const myT=cpuOnly?0:me.tm;
    if(offT!==lastPoss){if(lastPoss>=0&&offT===myT)bandIdx++;lastPoss=offT}
    name=offT===myT||pl.k==='ko'&&g.ph!=='live'?BN_LOOPS[bandIdx%BN_LOOPS.length]:'def'}
   duck=g.ph==='live'?0:g.ph==='pre'?0.6:g.ph==='replay'?0.6:1;base=g.ph==='end'?0.05:0.04;
   /* two-minute feel */if(!g.ot&&(g.q===2||g.q===4)&&g.clk<=120&&g.clk>1&&!twoMin[g.q]&&g.ph!=='qend'){twoMin[g.q]=1}}
  BAND.update(name,duck);BAND.setBase(base)}
 paintMV();
 /* menus have no render loop: keep the band + booth going there at a gentle rate */
 {const mT=setInterval(()=>{if(!run)return;if(!S||!view){try{bandFrame(null,0.25);BTH.tick(0.25)}catch(x){}}},250);offs.push(()=>clearInterval(mT))}
 /* ---------- HUD per frame ---------- */
 let bugKey='';const rcvEls=[];
 function hud(st,dt){const g=st.g;const pl=g.play||{};
  if(banT>0){banT-=dt*1000;if(banT<=0)$('srBan').classList.remove('on')}if(tickT>0){tickT-=dt;if(tickT<=0)tick_.classList.remove('on')}
  /* scorebug */const T0=TEAMS[st.cfgT?st.cfgT[0]:S.cfg.t[0]],T1=TEAMS[st.cfgT?st.cfgT[1]:S.cfg.t[1]];const yl=pl.los!=null&&g.ph!=='call'?pl.los:g.yl;
  const dd=g.ph==='try'||g.try?(g.try===2?'2-PT TRY':'PAT'):pl.k==='ko'?'KICKOFF':ord(g.down)+' & '+(g.togo>=100-yl?'Goal':g.togo);const spot=pl.k==='ko'?'':ballOn(g.poss,yl,g);
  const k=[g.sc[0],g.sc[1],g.q,Math.ceil(g.clk),dd,spot,g.poss,g.ot].join('|');
  if(k!==bugKey){bugKey=k;const tm=(T,i)=>`<div class="tm${g.poss===i?' pos':''}" style="background:${T.p};color:${lum(T.p)>0.6?'#111':'#fff'}">${logoSVG(T,26)}<span class="srAb">${T.a}</span><span class="srSc">${g.sc[i]}</span></div>`;
   $('srBug').innerHTML=tm(T0,0)+tm(T1,1)+`<div class="mid"><span>${g.ot?'OT'+(g.ot>1?g.ot:''):'Q'+Math.min(4,g.q)}</span><b>${g.ot?'--:--':fmtClk(g.clk)}</b></div><div class="dd">${esc(dd)}<small>${esc(spot)}</small></div>`}
  /* play clock */const pc=$('srPc');if(g.ph==='pre'&&pl.k!=='ko'&&pl.o===me.tm&&!cpuOnly&&!(g.km&&g.km.ph!=='aim')){const left=Math.max(0,Math.ceil(25-g.phT));pc.style.display='block';pc.textContent='Play clock '+left;pc.style.color=left<=5?'#ff8a80':'#fff'}else pc.style.display='none';
  /* receiver icons */const rl=pl.rcv||[];const showR=!cpuOnly&&g.ph==='live'&&pl.k==='pass'&&!pl.thrown&&!pl.scr&&st.B.st==='held'&&st.B.c===me.pid&&st.P[me.pid]&&st.P[me.pid].role==='QB';
  const box=$('srRcvs');while(rcvEls.length<5){const b=document.createElement('button');b.className='srRcv';const i=rcvEls.length;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();thrHold={r:i,t:performance.now()}});const up=e=>{e.preventDefault();release(i)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);box.appendChild(b);rcvEls.push(b)}
  rcvEls.pin=[];for(let i=0;i<5;i++){const b=rcvEls[i];const p=showR&&rl[i]!=null?st.P[rl[i]]:null;if(!p){b.style.display='none';continue}const s=view.toScreen(p.x,2.9,p.z);if(!s.on){b.style.display='none';continue}b.style.display='flex';{/* off-screen receiver: pin the badge to the screen edge so it can still be tapped */const W=innerWidth,H=innerHeight,ex=Math.min(W-26,Math.max(26,s.x));let ey=Math.min(H-26,Math.max(70,s.y));if(ex!==s.x||ey!==s.y){const pin=rcvEls.pin;for(let k=0;k<4&&pin.some(q=>Math.abs(q[0]-ex)<44&&Math.abs(q[1]-ey)<44);k++)ey=ey+46>H-26?ey-46:ey+46;pin.push([ex,ey])}b.style.left=ex+'px';b.style.top=ey+'px';b.style.opacity=ex!==s.x||ey!==s.y?'0.85':''}b.textContent=String(i+1);
   let sep=99;for(let j=0;j<11;j++){const q=st.P[pl.d*11+j];if(q.st)continue;sep=Math.min(sep,hyp(q.x-p.x,q.z-p.z))}b.className='srRcv '+(sep>3?'open':sep>1.6?'cov':'tight');b.style.transform=thrHold&&thrHold.r===i?'scale(1.25)':''}
  if(THR)try{THR.frame()}catch(x){console.warn(x)}
  if(g.play!==sprPl){sprPl=g.play;sprT=0}{const se=$('srSpr');const on=!!sprT&&(g.ph==='pre'||g.ph==='live');if(se.style.display!==(on?'block':'none'))se.style.display=on?'block':'none'}
  /* kick meter */const km=g.km;const kmE=$('srKm');if(km&&km.hum&&g.ph==='pre'&&pl.o===me.tm&&!cpuOnly&&km.ph!=='go'){kmE.style.display='block';$('srKmP').style.width=(km.pw*100)+'%';$('srKmA').style.left=(50+clamp(km.ac,-1,1)*50)+'%';$('srKmL').textContent=km.ph==='aim'?(touch?'Aim with the stick, then tap KICK':'Aim with A / D, then press Space'):km.ph==='pow'?'Set the POWER':'Set the ACCURACY (stop in the green)'}else kmE.style.display='none';
  /* stamina */const sta=$('srSta');const mp=me.pid>=0&&!cpuOnly?st.P[me.pid]:null;if(mp&&g.ph==='live'&&mp.stam!=null&&mp.stam<0.99){const s=view.toScreen(mp.x,-0.2,mp.z);sta.style.display='block';sta.style.left=s.x+'px';sta.style.top=(s.y+14)+'px';sta.firstChild.style.width=(mp.stam*100)+'%'}else sta.style.display='none';
  $('srRep').style.display=g.ph==='replay'?'block':'none';
  /* context controls */ctx(st);
  panels(st);SRVX.hud(st,me,view,H,cpuOnly)}
 function ballOn(t,yl,g){yl=Math.round(yl);if(yl===50)return 'Ball on the 50';return 'Ball on '+(yl<50?TEAMS[S.cfg.t[t]].a+' ':TEAMS[S.cfg.t[1-t]].a+' ')+(yl<50?yl:100-yl)}
 function ctx(st){const g=st.g,pl=g.play||{};const mp=me.pid>=0?st.P[me.pid]:null;let L=[],hint='';
  if(cpuOnly||panelKey){L=[]}
  else if(g.ph==='replay'){L=['skip:SKIP'];hint='<b>Space</b> skip replay'}
  else if(g.ph==='pre'){if(g.km&&g.km.hum&&pl.o===me.tm){L=['kick:KICK'];hint='<b>A/D</b> aim &middot; <b>Space</b> power, then accuracy'}else if(pl.o===me.tm&&pl.k!=='ko'){L=['snap:SNAP'];hint='<b>Space</b> snap the ball'}else if(pl.k!=='ko'){L=['sw:SWITCH'];hint='<b>WASD</b> move your defender &middot; <b>B</b> switch &middot; stay behind the line!'+hitsHint(st.P[me.pid],1)}}
  else if(g.ph==='live'&&mp){const car=st.B.st==='held'&&st.B.c===mp.i;
   if(car&&mp.role==='QB'&&pl.k==='pass'&&!pl.thrown&&!pl.scr){L=['spr:SPRINT'];hint=touch?'<b>Pull back</b> on the right side to throw &middot; stick to scramble':'<b>1-5</b> throw (hold = bullet, tap = lob) &middot; or <b>drag back</b> with the mouse on the right side &middot; <b>WASD</b> scramble'}
   else if(car){L=['spr:SPRINT','juke:JUKE','spin:SPIN','stiff:STIFF ARM','dive:DIVE'];hint='<b>Shift</b> / <b>R</b> sprint on/off &middot; <b>Q/E</b> juke &middot; <b>Space</b> spin &middot; <b>F</b> stiff arm &middot; <b>X</b> dive'}
   else if(mp.tm!==(pl.o)||st.B.st==='held'&&st.P[st.B.c]&&st.P[st.B.c].tm!==mp.tm){L=hitsBtns(st,mp)||['spr:SPRINT','sw:SWITCH','dive:TACKLE','hit:HIT'];if(st.B.st==='air')L.push('spin:SWAT');hint='<b>Shift</b> / <b>R</b> sprint on/off &middot; <b>B</b> switch &middot; <b>X</b> dive tackle &middot; <b>C</b> hit stick'+hitsHint(mp,0)+(st.B.st==='air'?' &middot; <b>Space</b> swat':'')}
   else{L=['spr:SPRINT','dive:DIVE'];hint='<b>X</b> diving catch'}}
  if(touch)setBtns(L);else{const h=$('srHint');if(hint&&!panelKey){h.style.display='block';h.innerHTML=hint}else h.style.display='none'}
  btns.style.display=touch&&!panelKey?'grid':'none';pad.style.display=touch&&!panelKey?'block':'none'}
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
   <div class="srScroll"><div style="display:flex;justify-content:center;align-items:center;gap:18px;font:900 40px 'Baloo 2',Nunito">${logoSVG(TEAMS[S.cfg.t[0]],56)}<span>${g.sc[0]} - ${g.sc[1]}</span>${logoSVG(TEAMS[S.cfg.t[1]],56)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px"><button class="srBtn" id="srRe" style="background:#2e9d4f;flex:1">${NET?(NET.rm[0]?'Waiting for '+esc(NET.peerName||'your friend')+'...':NET.rm[1]?'Accept rematch':'Rematch'):'Play again'}</button>${NET?'':'<button class="srBtn" id="srNew" style="flex:1">New teams</button>'}<button class="srBtn" id="srEx" style="background:#6b7280;flex:1">Exit</button></div>${statTable(st)}</div></div></div>`;
   $('srRe').onclick=()=>{if(NET&&NET.rematch){NET.rematch();return}newGame({t:S.cfg.t.slice(),qlen:S.cfg.qlen,diff:S.cfg.diff,ro:S.cfg.ro,wx:S.cfg.wx})};const nb=$('srNew');if(nb)nb.onclick=()=>{panelKey='';S=null;setupMenu()};$('srEx').onclick=()=>UI.x.click();return}}
 function statTable(st){const s=st.g.stats;const row=(n,a,b)=>`<tr><td style="text-align:right;padding:3px 10px;font-weight:900">${a}</td><td style="text-align:center;color:#5a6274;padding:3px 8px">${n}</td><td style="padding:3px 10px;font-weight:900">${b}</td></tr>`;const T0=TEAMS[S.cfg.t[0]],T1=TEAMS[S.cfg.t[1]];
  const q=i=>s[i].pts.map((v,j)=>j<4||st.g.ot>0?v:null).filter(v=>v!=null).join(' &middot; ');
  return `<table style="margin:8px auto 0;border-collapse:collapse;font:700 14px Nunito"><tr><td style="text-align:right;padding:3px 10px;color:${T0.p};font-weight:900">${T0.a}</td><td></td><td style="padding:3px 10px;color:${T1.p};font-weight:900">${T1.a}</td></tr>${row('By quarter',q(0),q(1))}${row('Passing yards',s[0].py,s[1].py)}${row('Completions',s[0].cmp+'/'+s[0].att,s[1].cmp+'/'+s[1].att)}${row('Rushing yards',s[0].ry,s[1].ry)}${row('First downs',s[0].fd,s[1].fd)}${row('Turnovers',s[0].to,s[1].to)}${row('Sacks',s[0].skD||0,s[1].skD||0)}${row('Penalties',s[0].pen,s[1].pen)}</table>`}
 function playbook(st,off){const g=st.g;const T=TEAMS[S.cfg.t[me.tm]];const list=off?PLAYS_O.filter(p=>!p.remote&&legalO(S,p.id)&&!(g.try&&(p.k==='fg'||p.k==='kneel'))):PLAYS_D;
  const tabs=off?[['all','All'],['run','Run'],['pass','Pass'],['st','Special']]:[['all','All']];
  const sel=p=>pbTab==='all'||pbTab==='st'&&(p.k==='fg'||p.k==='punt'||p.k==='kneel')||p.k===pbTab;
  const yl=g.yl;const sit=g.try?(g.try===2?'Two-point try from the 3':'Try'):ord(g.down)+' & '+(g.togo>=100-yl?'Goal':g.togo)+' &middot; '+esc(ballOn(g.poss,yl,g));
  const sug=cpuPick(Object.assign({},S,{rng:()=>0.37}),g.poss===me.tm?me.tm:me.tm);
  const card=p=>{const tag=off?(p.k==='run'?['RUN','#c62828']:p.k==='pass'?(p.r&&(p.r.X==='go'||p.r.X==='post')?['DEEP','#6a1b9a']:['PASS','#1565c0']):['SPECIAL','#455a64']):((p.a&&Object.values(p.a).filter(a=>a[0]==='rush').length>0)?['BLITZ','#c62828']:/Man|Cover 1|Cover 0/.test(p.n)?['MAN','#ef6c00']:['ZONE','#1565c0']);
   return `<button class="srCard" data-p="${p.id}"><div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b>${esc(p.n)}</b><em style="background:${tag[1]}">${tag[0]}</em></div>${rteSVG(p,!off)}<span>${esc(off?(FORMS[p.f]?FORMS[p.f].n+'. ':'')+p.d:p.d)}</span></button>`};
  panel.innerHTML=`<div class="srPan"><div class="srBox"><div class="srHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-35)})"><div style="flex:1;min-width:0"><h2>${off?'Call your play':'Call your defense'}</h2><div style="font:800 12.5px Nunito;opacity:.92">${sit}</div></div><div class="srTabs" id="srTabs">${tabs.map(t=>`<button data-tab="${t[0]}" class="${t[0]===pbTab?'on':''}">${t[1]}</button>`).join('')}</div></div>
   <div class="srScroll"><div class="srGrid">${list.filter(sel).map(card).join('')}</div></div></div></div>`;
  panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{pbTab=b.dataset.tab;panelKey='';});
  panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ev().pick=b.dataset.p;panel.innerHTML='';panelKey='picked';if(NET&&NET.pick)NET.pick(b.dataset.p)});
  try{pdDecorate(panel,{off,ev,hold:()=>{panelKey='help'},release:()=>{panel.innerHTML='';panelKey=''},toast:s=>banner(s,'','#ffe14d',1500)})}catch(x){console.warn(x)}}
 function showHelp(){panelKey='help';panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:640px"><div class="srHd" style="background:#1f3b73"><h2 style="flex:1">Controls</h2><button class="srBtn" id="srHX" style="min-height:38px">Close</button></div><div class="srScroll" style="font:700 14px/1.6 Nunito">
  <b>Keyboard</b>: WASD move &middot; Shift or R: tap to turn sprint on / off (stamina; it turns off every play) &middot; Space snap / spin / kick &middot; Q / E juke left / right &middot; F stiff arm &middot; X dive or dive tackle &middot; B switch to the defender nearest the ball &middot; 1-5 throw to a receiver (hold for a bullet, tap for a lob).<br>
  <b>Controller</b>: left stick move &middot; RT sprint &middot; A snap / spin / kick &middot; B switch &middot; X dive &middot; Y stiff arm &middot; LB / RB juke &middot; as the QB, A B X Y RB throw to receivers 1-5.<br>
  <b>Phone</b>: left stick to move, buttons on the right change with the situation. Tap a receiver icon to throw, hold it for a bullet.<br>
  <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="srVoice" ${voiceOn()?'checked':''}> Read the commentary out loud</label></div></div></div>`;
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
function drPool(seed,cu){const rng=mkRng(seed*7+13);const used={},pool=[];const CL=drClassOf(seed);DR_CB=CL.b||{};
 for(const pos of DR_POS){const st=drStarsFor(DR_POOLN[pos],rng,CL.w,(CL.pp||{})[pos]||0);for(let i=0;i<st.length;i++){const p=drMk(pos,st[i],rng,used);const role=DR_SLOT[pos][0];
  pool.push(p)}}
 if(Array.isArray(cu)&&typeof cpProspect==='function')for(const w of cu){const q=cpProspect(w);if(q)pool.push(q)}
 DR_CB={};pool.sort((a,b)=>b.st-a.st||b.ovr-a.ovr);pool.forEach((p,i)=>{p.id=i;if(!p.cu)p.look=typeof gearProspectLook==='function'?gearProspectLook(seed+'-'+i):null;p.sc=drScout(p)});return pool}
/* ---------- scouting: every number comes from the same formulas the sim runs ---------- */
const DR_E3=(()=>{/* E|gauss| for the sim's gauss() = (u1+u2+u3-1.5)*1.4, exact by integration */let s=0;const N=60;for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let k=0;k<N;k++)s+=Math.abs((i+j+k+1.5)/N-1.5);return s/(N*N*N)*1.4})();
function drSprint(r,hb){/* the exact physics loop for a player you steer with sprint held, starting from a standstill on fresh legs (hb: carrying the ball = 0.9x) */let v=0,x=0,st=1,t=0,top=0,t40=0;const a=13*r.acc*DT;
 for(let i=0;i<900&&!t40;i++){const tgt=r.spd*(0.72+0.28*st)*(hb?0.9:1)*(st>0.05?1:0.8);st=Math.max(0,st-DT*0.16);v=v<tgt?Math.min(tgt,v+a):Math.max(tgt,v-a);const x0=x;x+=v*DT;t+=DT;top=Math.max(top,v);if(x>=40)t40=t-DT+(40-x0)/(x-x0)*DT}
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
function newDraft(seed,cu){cu=Array.isArray(cu)&&cu.length?cu:null;const own=[];for(let k=0;k<DR_N;k++)own.push(drTurn(k));return{seed,cu,pool:drPool(seed,cu),picks:[],ptm:{},own,via:[],pvia:{},auto:[],dl:0,done:false,offer:null,oid:0,log:[]}}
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
function drRoster(D,t){const rng=mkRng(D.seed*13+t*101+7);const used={};const mine=drMine(D,t).slice().sort((a,b)=>b.ovr-a.ovr);const by={};const extra={};
 const ent=(p,role)=>({num:drNum(role,rng,used),r:drSimR(p),role,nm:p.nm,sr:p.st,pos:p.pos,ovr:p.ovr,dr:p.id!=null?1:0,via:p.id!=null&&D.pvia[p.id]?1:0,plk:p.look||undefined,cu:p.cu?1:undefined});
 const dn={};D.pool.forEach(p=>dn[p.nm]=1);
 for(const pos of DR_POS){const L=mine.filter(p=>p.pos===pos);DR_SLOT[pos].forEach((role,i)=>{by[role]=L[i]||drMk(pos,2,rng,dn)});if(L.length>DR_SLOT[pos].length)extra[pos]=L[DR_SLOT[pos].length]}
 for(const role in DR_DEPTH){const d=drMk(DR_DEPTH[role],2,rng,dn);by[role]=d}
 const o=OKEYS.map(k=>ent(by[k],k)),d=DKEYS.map(k=>ent(by[k],k));
 const b=Object.keys(DR_BENCH).map(pos=>Object.assign(ent(extra[pos]||drMk(pos,2,rng,dn),DR_BENCH[pos]),{bench:1}));
 return{o,d,k:ent(by.K,'K'),p:ent(by.P,'P'),b}}
function drRosters(D){return[drRoster(D,0),drRoster(D,1)]}
function drTeamOvr(ro){const all=[...ro.o,...ro.d,ro.k];let s=0,w=0;all.forEach(e=>{const k=e.dr?1.4:1;s+=e.ovr*k;w+=k});return Math.round(s/w)}
/* ---------- sim helpers used by c_step / d_ai / e_rules (neutral when a roster has no drafted attributes) ---------- */
function thpF(p){const v=p&&p.r&&p.r.thp;return v?0.82+v*0.0025:1}
function thpMax(p){const v=p&&p.r&&p.r.thp;return v?30+v*0.38:99}
function kpF(p){const v=p&&p.r&&p.r.kpw;return v?0.86+v*0.0016:1}
function agF(p){const v=p&&p.r&&p.r.agi;return v?0.8+v*0.0025:1}
function agT(p){const v=p&&p.r&&p.r.agi;return v?clamp(1.25-(v-50)*0.0092,0.75,1.35):1}
function catF(p){const v=p&&p.r&&p.r.agi&&p.r.cat;return v?1.35-v*0.0045:1}
/* AI level for the CPU players around a human: in PvP (or with cfg.mates) both humans' teammates play at the Hard CPU level */
function mateLv(S,tm){return isHum(S,tm)?(S.cfg.net||S.cfg.mates?2:-1):S.cfg.diff}
function dF(S,tm,arr){const l=mateLv(S,tm);return l<0?1:arr[l]}
const drMap=new WeakMap();
function drFind(S,tm,num){const ro=S&&S.ro&&S.ro[tm];if(!ro)return null;let m=drMap.get(ro);if(!m){m={};[...ro.o,...ro.d,ro.k,ro.p,...(ro.b||[])].forEach(e=>{if(e)m[e.num]=e});drMap.set(ro,m)}return m[num]||null}
function pN(S,p){if(!p)return '#?';const e=drFind(S,p.tm,p.num);return e&&e.nm?e.nm:'#'+p.num}
/* ---------- injuries ---------- */
const INJ_L=['ankle','shoulder','knee','hamstring','wrist','ribs'];
const INJ_SEV={sh:'shaken up',q:'out for the quarter',g:'out for the game'};
function injBench(S,tm){const ro=S.ro[tm];if(ro.b)return ro.b;/* stock rosters: make a 2nd string once (host only) */const T=team(S,tm);const rng=mkRng(S.seed*3+tm*17+1);const used={};[...ro.o,...ro.d,ro.k,ro.p].forEach(e=>used[e.num]=1);
 const tr=T.r.map(v=>v-9);ro.b=Object.keys(DR_BENCH).map(pos=>{const e=mkPlayerR(DR_BENCH[pos],tr,rng,used);e.bench=1;e.pos=pos;return e});drMap.delete(ro);return ro.b}
function injSlot(S,p){/* where in the roster is the player p (by number) */const ro=S.ro[p.tm];for(const sl of ['o','d']){const k=ro[sl].findIndex(e=>e.num===p.num);if(k>=0)return{sl,k,e:ro[sl][k]}}if(ro.k.num===p.num)return{sl:'k',k:0,e:ro.k};if(ro.p.num===p.num)return{sl:'p',k:0,e:ro.p};return null}
function injHit(S,q,c){/* q tackled c */const g=S.g;(S.tkLog=S.tkLog||[]).push({p:q.i,h:S.cfg.hum.map(h=>h.bot?-1:h.pid)});if(S.tkLog.length>80)S.tkLog.shift();if(S.cfg.inj===0||!g.play||g.play.k==='kneel')return;
 const pw=hyp(q.vx-c.vx,q.vz-c.vz)+(q.mv&&q.mv.k==='dive'?2:0);const f=S.force.inj;
 if(pw>14&&!f){g.play.bigHit=1;say(S,pickS(S,['BOOM! What a hit by '+pN(S,q)+'!','Ooh, that one is going to leave a mark!','He got lit up! Big hit by '+pN(S,q)+'.']),1);evt(S,'bighit',{p:q.i})}
 const who=f?c:c;const dur=(who.r&&who.r.dur)||70;let ch=f?1:Math.max(0,pw-7)*0.0075*(1.6-dur/100);if(!f&&(g.inj||[]).filter(x=>x.tm===who.tm).length>=2)ch=0;
 if(!(S.rng()<ch))return;S.force.inj=null;const sl=injSlot(S,who);if(!sl)return;
 const bench=injBench(S,who.tm);const pos=sl.e.pos||DR_ROLEPOS[sl.e.role]||DR_ROLEPOS[OKEYS[sl.k]];let bi=bench.findIndex(e=>(e.pos||DR_ROLEPOS[e.role])===(pos==='K'?'P':pos));if(bi<0)bi=bench.findIndex(e=>!e.inj);if(bi<0&&sl.sl!=='k'&&sl.sl!=='p')return;
 const r=S.rng();const sev=f&&f.sev?f.sev:r<0.62?'sh':r<0.9?'q':'g';const lbl=INJ_L[(S.rng()*INJ_L.length)|0];
 const I={tm:who.tm,sl:sl.sl,k:sl.k,num:sl.e.num,nm:pN(S,who),lbl,sev,cn:g.cn|0,q:g.q,back:sev==='sh'?(g.cn|0)+(f&&f.plays?f.plays:3):0,bn:-1};
 if(bi>=0&&sl.sl!=='k'&&sl.sl!=='p'){const sub=bench.splice(bi,1)[0];I.bn=sub.num;I.e=sl.e;S.ro[who.tm][sl.sl][sl.k]=Object.assign({},sub,{role:sl.e.role})}else I.e=sl.e;
 (g.inj=g.inj||[]).push(I);g.play.inj=1;who.dn=Math.max(who.dn,4);
 say(S,pickS(S,[I.nm+' is shaken up on that one. Trainers are out there.','Trainers are out there for '+I.nm+'.','We have an injury on the field. It looks like '+I.nm+'.']),1);
 say(S,I.nm+' ('+lbl+') is '+INJ_SEV[sev]+(I.bn>=0?'. '+pN(S,{tm:who.tm,num:I.bn})+' comes in.':'.'));evt(S,'inj',{tm:who.tm,num:I.num})}
function injTick(S){/* before each play: players whose time is up come back */const g=S.g;if(!g.inj||!g.inj.length)return;
 for(const I of g.inj){if(I.ret)continue;const up=I.sev==='sh'?(g.cn|0)>=I.back:I.sev==='q'?g.q>I.q:false;if(!up)continue;I.ret=1;
  const ro=S.ro[I.tm];if(I.bn>=0){const cur=ro[I.sl][I.k];ro[I.sl][I.k]=I.e;const b=ro.b||(ro.b=[]);const sub=Object.assign({},cur);sub.role=DR_BENCH[sub.pos]||sub.role;b.push(sub)}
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
 return `<div class="drC${dim?' nd':''}" data-sc="${p.id}"><div class="drCt"><div class="drPor" data-por="${p.id}"></div><div class="drCi"><div class="t"><span class="drPos">${p.pos}</span><b>${drEsc(p.nm)}</b><span class="drOv">${p.ovr}</span></div><div class="drC2">${drStars(p.st)}<small>40: ${p.sc.n.t40}s</small></div><div class="drTgs">${drTags(p.sc)}</div></div></div>${bars}<button class="drPickB" data-di="${p.id}"${can?'':' disabled'}>Draft</button></div>`}
function drScoutBox(cx,p){const D=cx.D;const can=drCan(D,cx.me,p.id)&&drOn(D)===cx.me;const r=drSimR(p);
 return `<div class="drMod" id="drScM"><div class="drModB" style="max-width:620px"><div class="drModH"><b>Scout report</b><span style="flex:1"></span><button class="srBtn" id="drScX" style="min-height:36px;background:#6b7280">Close</button></div>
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
 const q=(cx.q||'').toLowerCase().trim();const list=avail.filter(p=>(filt==='ALL'||p.pos===filt)&&(!q||p.nm.toLowerCase().includes(q)||p.sc.S.concat(p.sc.W).join(' ').toLowerCase().includes(q))).sort(DR_SORT[cx.sort||'st']);
 P.innerHTML=`<div class="srPan" id="drPan"><div class="srBox drBox" style="height:100%"><div class="srHd drHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1;min-width:0"><h2>Rivals Draft <span style="font:900 12px Nunito;background:#ffcf40;color:#14213d;border-radius:8px;padding:2px 8px;vertical-align:middle" title="${drClassOf(D.seed).d}">${drClassOf(D.seed).n}</span></h2><div style="font:800 12px Nunito;opacity:.9">Pick ${Math.min(k+1,DR_N)} of ${DR_N} &middot; Round ${Math.min(DR_N/2,Math.floor(k/2)+1)}${D.via[k]?' &middot; this pick came via TRADE':' &middot; snake order'}</div></div>
  <button class="srBtn" id="drTrade" style="background:#ef6c00;min-height:38px;padding:0 12px"${D.offer||D.done?' disabled':''}>Trade</button><div class="drTurn${mine?' me':''}" id="drTurn">${D.done?'Draft complete':D.offer?'Trade talks...':mine?'YOUR PICK':drEsc(cx.names[turn])+' is picking'}</div><div class="drClk" id="drClk">20</div></div>
  ${drStrip(D,cx)}
  <div class="drBody"><div class="drL"><div class="drF"><input id="drQ" placeholder="Search name or tag" value="${drEsc(cx.q||'')}" autocomplete="off"><select id="drSort">${[['st','Stars'],['ovr','Overall'],['t40','40 time'],['nm','Name']].map(o=>`<option value="${o[0]}"${(cx.sort||'st')===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><span class="drCnt">${list.length} shown</span></div><div class="drF">${['ALL',...DR_POS].map(q=>`<button data-df="${q}" class="${q===filt?'on':''}">${q}${q!=='ALL'?`<em>${cnt(q)}</em>`:''}</button>`).join('')}</div>
  <div class="drList">${list.map(p=>drCard(D,p,mine&&drCan(D,cx.me,p.id),n[p.pos]<=(p.pos==='K'?0:-1))).join('')||'<div style="font:800 13px Nunito;color:#5a6274">Nobody left at this position.</div>'}</div></div>
  <div class="drR">${[cx.me,1-cx.me].map(t=>drSide(D,t,cx.teams[t],t===cx.me?'You':cx.names[t],turn===t&&!D.done)).join('')}</div></div>
  ${D.offer?drOfferBox(cx):cx.tb?drTB(cx):cx.sc!=null&&D.picks.indexOf(cx.sc)<0?drScoutBox(cx,D.pool[cx.sc]):''}${cx.note?`<div class="drNote" id="drNote">${drEsc(cx.note)}</div>`:''}</div></div>`;
 const l2=P.querySelector('.drList');if(l2)l2.scrollTop=top;const $=s=>P.querySelector(s);
 P.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{cx.filt=b.dataset.df;drView(cx)});
 P.querySelectorAll('[data-di]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=+b.dataset.di;if(drCan(D,cx.me,id)){cx.sc=null;cx.pick(id)}});
 P.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{cx.sc=+b.dataset.sc;drView(cx)});const scx=$('#drScX');if(scx){scx.onclick=()=>{cx.sc=null;drView(cx)};$('#drScP').onclick=()=>{const id=cx.sc;cx.sc=null;if(drCan(D,cx.me,id))cx.pick(id);else drView(cx)}}
 const qi=$('#drQ');qi.oninput=()=>{cx.q=qi.value;cx.qf=1;drView(cx)};if(cx.qf){cx.qf=0;const q2=$('#drQ');q2.focus();q2.setSelectionRange(q2.value.length,q2.value.length)}$('#drSort').onchange=e=>{cx.sort=e.target.value;drView(cx)};drLazy(P);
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
SRVX.lobbyOpt=N=>N.host?`<div class="srOpt" style="justify-content:center">Mode: <button data-dm="0" class="${N.draftOn?'':'on'}">Quick match</button><button data-dm="1" id="srDraftOn" class="${N.draftOn?'on':''}">Draft (star prospects)</button> Injuries: <button data-inj="1" class="${SRV_PREF.noInj?'':'on'}">On</button><button data-inj="0" id="srInjOff" class="${SRV_PREF.noInj?'on':''}">Off</button></div>`:'';
SRVX.lobbyBind=(N,p,re)=>{p.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{N.draftOn=b.dataset.dm==='1';re()});p.querySelectorAll('[data-inj]').forEach(b=>b.onclick=()=>{SRV_PREF.noInj=b.dataset.inj==='0';savePref();re()})};
function drPanel(api){return api.UI.hud.querySelector('#srPanel')}
function drWire(D){const now=performance.now();return{s:D.seed,p:D.picks,a:D.auto,own:D.own,via:D.via.map(x=>x?1:0),ptm:D.ptm,pv:D.pvia,l:Math.max(0,Math.round((D.offer?D.pause+now:D.dl)-now)),of:D.offer?Object.assign({},D.offer,{exp:undefined,ol:Math.max(0,Math.round(D.offer.exp-now))}):null,lt:D.lastT||null,nl:D.log.length}}
SRVX.netDraftStart=(N,api,startGame,myT,peerT)=>{if(!N.room)return;N.drafting=1;api.panelKey='menu';const D=newDraft(((Math.random()*1e9)|0)+1,SRVX.cpMerge?SRVX.cpMerge(SRVX.cpMine(),...Object.values(N.peerCu||{})):null);D.dl=performance.now()+20000;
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
 if(!cx||cx.D.seed!==d.s){const D=newDraft(d.s,d.cu||null);const ti=[0,1].map(i=>d.t&&d.t[i]?SRVX.reg(d.t[i]):(d.ti&&d.ti[i]<SRVX.base?d.ti[i]|0:i));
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
 const mp=!cpuOnly&&me.pid>=0&&st.P?st.P[me.pid]:null;const e=mp?drFind(st,mp.tm,mp.num):null;
 if(e&&e.nm&&(g.ph==='live'||g.ph==='pre')&&view&&view.toScreen){const s=view.toScreen(mp.x,3.3,mp.z);if(s.on){const k=e.nm+e.sr;if(tg.dataset.k!==k){tg.dataset.k=k;tg.innerHTML=drStars(e.sr,11)+' '+drEsc(e.nm)+' <span style="opacity:.7">'+drEsc(e.pos)+'</span>'}tg.style.display='block';tg.style.left=s.x+'px';tg.style.top=s.y+'px'}else tg.style.display='none'}else tg.style.display='none';
 if(g.ph==='replay'&&st.B&&st.B.c>=0&&st.P[st.B.c]){const p=st.P[st.B.c];const q=drFind(st,p.tm,p.num);if(q&&q.nm){const k='r'+q.nm;if(rc.dataset.k!==k){rc.dataset.k=k;rc.innerHTML=drStars(q.sr,12)+' '+drEsc(q.nm)+' &middot; '+drEsc(TEAMS[st.cfg.t[p.tm]].a)}rc.style.display='block'}else rc.style.display='none'}else rc.style.display='none';
 const L=g.inj||[];const k2=L.map(I=>I.num+I.sev).join(',');if(ij.dataset.k!==k2){ij.dataset.k=k2;ij.innerHTML=L.length?'<b>INJURY REPORT</b><br>'+L.map(I=>`<span class="injI">+</span>${drEsc(TEAMS[st.cfg.t[I.tm]].a)} ${drEsc(I.nm)} (${drEsc(I.lbl)}) - ${INJ_SEV[I.sev]}`).join('<br>'):''}
 ij.style.display=L.length&&(g.ph==='call'||g.ph==='pre'||g.ph==='dead')?'block':'none'};
/* ---------- menu: Draft vs CPU + Team Builder buttons + injuries toggle ---------- */
SRVX.menu=(panel,api,get)=>{const row=panel.querySelector('.srNetRow');if(!row||panel.querySelector('#drCpu'))return;const d=document.createElement('div');d.className='srOpt';
 const paintI=()=>`Injuries: <button data-inj="1" class="${SRV_PREF.noInj?'':'on'}">On</button><button data-inj="0" class="${SRV_PREF.noInj?'on':''}">Off</button>`;
 d.innerHTML=`<button id="drCpu" style="background:#6a1b9a;color:#fff">Draft vs CPU</button><button id="lmOpen" style="background:#ef6c00;color:#fff">Team Builder (custom team + logo)</button><button id="cpOpen" style="background:#00897b;color:#fff">Create Player</button><span id="drInjT">${paintI()}</span>`;row.insertAdjacentElement('beforebegin',d);
 const bindI=()=>d.querySelectorAll('[data-inj]').forEach(b=>b.onclick=()=>{SRV_PREF.noInj=b.dataset.inj==='0';savePref();d.querySelector('#drInjT').innerHTML=paintI();bindI()});bindI();
 d.querySelector('#drCpu').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();api.panelKey='menu';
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
SRVX.rdRo=rd=>{try{const D=newDraft(rd.s|0,rd.cu||null);D.picks=(rd.p||[]).map(x=>x|0);D.ptm={};D.picks.forEach((id,i)=>D.ptm[id]=+String(rd.t||'')[i]||0);D.pvia={};(rd.v||[]).forEach(id=>D.pvia[id]=1);D.done=true;return drRosters(D)}catch(e){console.warn('rdRo',e);return null}};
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
const seaLoad=()=>{try{const s=JSON.parse(localStorage.getItem(SEA_KEY)||'null');return s&&s.v===1&&Array.isArray(s.lg)&&s.lg.every(i=>TEAMS[i])?s:null}catch(e){return null}};
const seaSave=s=>{try{localStorage.setItem(SEA_KEY,JSON.stringify(s))}catch(e){}};
const seaTrophies=()=>{try{const a=JSON.parse(localStorage.getItem(SEA_TROPH)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
function seaStr(ti,s){if(s&&s.str&&s.str[ti]!=null)return +s.str[ti];const T=TEAMS[ti];const r=T&&T.r||[80,80,80];return (r[0]+r[1]+r[2])/3}
function seaNew(ti,diff,q,opts){opts=opts||{};const seed=((Math.random()*1e9)|0)+1;const rng=mkRng(seed);const base=[];for(let i=0;i<16&&i<TEAMS.length;i++)if(i!==ti&&!TEAMS[i].hs)base.push(i);
 for(let i=base.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[base[i],base[j]]=[base[j],base[i]]}const lg=[ti,...base.slice(0,15)];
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
.seaNote{font:700 12px Nunito;color:#5a6274;margin-top:8px}.seaH3{font:900 13px Nunito;margin-top:10px}.seaDiff{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.seaDiff button{min-height:58px;border:2px solid #dfe4ee;border-radius:12px;background:#fff;color:#1d2433;font:900 14px Nunito;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px}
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
  if(m){const bowl=s.w>=SEA_WEEKS?SEA_PO[m.k][0]:'';body=`<div class="seaMu"><div class="tm">${logoSVG(T,58)}${esc(tName(T))}<small>${seaRecTxt(s,s.ti)}</small></div><div class="vs">VS${bowl?'<small>'+esc(bowl.toUpperCase())+'</small>':''}</div><div class="tm">${logoSVG(O,58)}${esc(tName(O))}<small>${seaRecTxt(s,opp)}</small></div></div>
   <div class="seaAct"><button class="srBtn" id="seaPlay" style="background:#2e9d4f">Play ${s.w<SEA_WEEKS?'week '+(s.w+1):'the '+esc(bowl)}</button><button class="srBtn" id="seaSim" style="background:#6b7280">Sim this game</button></div>`}
  else if(s.done){const C=TEAMS[s.champ];body=`<div class="seaMu" style="grid-template-columns:auto 1fr"><span>${logoSVG(C,58)}</span><div style="font:900 16px Nunito">${esc(tName(C))} won the title.<div style="font:700 12.5px Nunito;color:#5a6274">${s.champ===s.ti?'That is you. Nice work, coach.':'Your season is over. Run it back next year.'}</div></div></div><div class="seaAct"><button class="srBtn" id="seaAgain" style="background:#2e9d4f">Start season ${s.yr+1}</button>${s.champ===s.ti?'<button class="srBtn" id="seaTro" style="background:#b8860b">See the trophy</button>':''}</div>`}
  else{body=`<div class="seaMu" style="grid-template-columns:1fr"><div style="font:900 15px Nunito">${s.elim?'Your season is over. The playoffs go on without you.':'Waiting on the other games.'}</div></div><div class="seaAct"><button class="srBtn" id="seaSimW" style="background:#1f3b73">Sim ${s.po&&s.po.length===3?'the title game':'the semifinals'}</button></div>`}
  if(s.po){body+=`<div class="seaH3">Playoffs</div>${resList(s.po)}${s.po.filter(x=>!x.s).map(x=>`<div class="seaNote">${esc(SEA_PO[x.k][0])}: ${esc(tName(TEAMS[x.a]))} vs ${esc(tName(TEAMS[x.b]))}</div>`).join('')}`}
  if(lastWk&&!s.po)body+=`<div class="seaH3">Week ${s.w} results</div>${resList(lastWk)}`;
  if(!s.po)body+=`<div class="seaNote">Top 4 after week ${SEA_WEEKS} make the playoff: #1 vs #4 in the ${SEA_PO[0][0]}, #2 vs #3 in the ${SEA_PO[1][0]}.</div>`}
 else if(tab==='st'){const t=seaTable(s);body=`<table class="seaTbl"><tr><th>#</th><th>TEAM</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>DIFF</th></tr>${t.map((i,k)=>{const r=s.rec[i];return `<tr class="${i===s.ti?'me':''}${k===4?' cut':''}"><td>${k+1}</td><td>${logoSVG(TEAMS[i],20)}${esc(tName(TEAMS[i]))}</td><td>${r.w}</td><td>${r.l}</td><td>${r.pf}</td><td>${r.pa}</td><td>${r.pf-r.pa>0?'+':''}${r.pf-r.pa}</td></tr>`}).join('')}</table><div class="seaNote">Green dashes: the playoff line (top 4).</div>`}
 else{body=`<div class="seaSch">${s.wk.map((W,k)=>{const x=W.find(y=>y.a===s.ti||y.b===s.ti);const op=x.a===s.ti?x.b:x.a;let r='<em></em>';if(x.s){const my=x.a===s.ti?x.s[0]:x.s[1],th=x.a===s.ti?x.s[1]:x.s[0];r=`<em class="${my>th?'w':'l'}">${my>th?'W':'L'} ${my}-${th}</em>`}return `<div class="${k===s.w?'cur':''}"><span>Week ${k+1}</span><span>${logoSVG(TEAMS[op],20)} ${esc(tName(TEAMS[op]))}</span>${r}</div>`}).join('')}</div>`}
 panel.innerHTML=`<div class="srPan" id="seaHub"><div class="srBox seaBox"><div class="srHd seaHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-40)})">${logoSVG(T,44)}<div style="flex:1;min-width:0"><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tName(T))} &middot; ${seaRecTxt(s,s.ti)}</h2><div class="sub">Season ${s.yr} &middot; ${stage} &middot; ${SRV_DIFF[s.diff][0]}</div></div><button class="srBtn" id="seaBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="seaTabs">${[['wk','This week'],['st','Standings'],['sc','Schedule']].map(x=>`<button data-st="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div><div class="srScroll">${body}</div></div></div>`;
 const $=id=>panel.querySelector('#'+id);
 $('seaBack').onclick=()=>seaBack(api);panel.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>seaHub(panel,api,b.dataset.st));
 if($('seaPlay'))$('seaPlay').onclick=()=>seaGo(api,s);
 if($('seaSim'))$('seaSim').onclick=()=>{const mineA=m.a===s.ti;const sc=seaSimScore(m.a,m.b,mkRng(s.seed+s.w*31+7),s);seaPlayed(s,mineA?sc:[sc[1],sc[0]]);const n=seaLoad();if(n&&n.done&&n.champ===n.ti)seaTrophy(panel,api,n);else seaHub(panel,api)};
 if($('seaSimW'))$('seaSimW').onclick=()=>{seaAdvance(s);seaSave(s);seaHub(panel,api)};
 if($('seaAgain'))$('seaAgain').onclick=()=>{const n=seaNew(s.ti,s.diff,s.q,{ro:s.ro,str:s.str});seaSave(n);seaHub(panel,api)};
 if($('seaTro'))$('seaTro').onclick=()=>seaTrophy(panel,api,s)}
function seaGo(api,s){const m=seaMine(s);if(!m)return;const opp=m.a===s.ti?m.b:m.a;const wk=s.w;const seed=((Math.random()*1e9)|0)+1;
 const ro=s.ro?[s.ro,mkRoster(opp,seed+1)]:undefined;
 api.panelKey='';api.newGame({t:[s.ti,opp],qlen:(s.q||2)*60,diff:s.diff,seed,ro,hook:{kind:'season',end:(st,panel,A)=>seaEnd(st,panel,A,wk)}})}
function seaEnd(st,panel,api,wk){seaCss();const S=api.S;let s=seaLoad();if(!s)return;const g=st.g;const my=g.sc[0],th=g.sc[1];
 if(!S.seaRec){S.seaRec=1;if(s.w===wk&&seaMine(s))seaPlayed(s,[my,th],g.stats);s=seaLoad()}
 const T=TEAMS[S.cfg.t[0]],O=TEAMS[S.cfg.t[1]];const won=my>th;const champ=s&&s.done&&s.champ===s.ti;
 panel.innerHTML=`<div class="srPan" id="seaEnd"><div class="srBox" style="max-width:600px"><div class="srHd" style="background:${won?T.p:'#3a4152'}"><div style="flex:1"><h2>${won?'Win!':my===th?'Tie':'Loss'}${s?' &middot; '+seaRecTxt(s,s.ti):''}</h2><div style="font:800 13px Nunito;opacity:.9">${champ?'CHAMPIONS!':won?'The season rolls on.':'Shake it off. Next week matters.'}</div></div></div>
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
const CR_POS={QB:{k:0,n:'Quarterback',role:'QB',key:['tha','thp','agi','spd']},RB:{k:1,n:'Running Back',role:'RB',key:['spd','agi','str','cat']},WR:{k:2,n:'Wide Receiver',role:'X',key:['spd','cat','agi','str']}};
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
const CR_PRO=['Harbor City Krakens','Copper Canyon Coyotes','Northgate Huskies','Prairie Storm','Coastline Riptide','Iron Bay Anchors','Summit Peaks','Capital Sentinels','Delta Thunder','Redwood Rangers','Gulf Shore Pelicans','Ironwood Bison'];
const CR_PH=[{k:'hs',y:1,n:'High School Junior'},{k:'hs',y:2,n:'High School Senior'},{k:'col',y:1,n:'College Freshman'},{k:'col',y:2,n:'College Sophomore'}];
const CR_WEEKS=4;
const crLoad=()=>{try{const c=JSON.parse(localStorage.getItem(CR_KEY)||'null');return c&&c.v===1&&CR_POS[c.pos]?c:null}catch(e){return null}};
const crSave=c=>{try{localStorage.setItem(CR_KEY,JSON.stringify(c))}catch(e){}};
function crHsIdx(id){/* register the high school programs as hidden teams (TEAMS[i].hs) when needed */let i=TEAMS.findIndex(T=>T.hs&&T.id===id);if(i>=0)return i;const d=CR_HS.find(h=>h.id===id);if(!d)return 0;TEAMS.push(Object.assign({hs:1},JSON.parse(JSON.stringify(d))));return TEAMS.length-1}
function crTier(ti){/* 3 = elite, 2 = power, 1 = rising: by team strength among the 16 programs */const L=[];for(let i=0;i<16&&i<TEAMS.length;i++)L.push(i);L.sort((a,b)=>seaStr(b)-seaStr(a));const r=L.indexOf(ti);return r<5?3:r<11?2:1}
const CR_TN=['','Rising','Power','Elite'];const CR_NEED=[0,1,3,4];/* stars a school wants before it will offer */
function crOvr(c){return drOvr(c.pos,c.a)}
function crStarTxt(st){const f=Math.floor(st+1e-6);let s='';for(let i=0;i<5;i++)s+=i<f?'\u2605':'\u2606';return s}
function crStage(c){if(c.done)return 'Career complete';if(c.ph>=CR_PH.length)return 'Draft day';const P=CR_PH[c.ph];return P.n+', week '+Math.min(c.wk+1,CR_WEEKS)}
function crNew(o){const P=CR_POS[o.pos];const rng=mkRng(o.sd||((Math.random()*1e9)|0)+1);const a={};const pr=DR_PROF[o.pos];
 DR_AK.forEach((k,i)=>{a[k]=clamp(Math.round(36+o.st*6*pr[i]+pr[i]*10+rng()*6),30,80)});if(o.a)DR_AK.forEach(k=>{if(o.a[k]!=null)a[k]=clamp(Math.round(o.a[k]*0.82),30,82)});
 const hs=o.hs||'gfg';const ints={};for(let i=0;i<16&&i<TEAMS.length;i++)ints[i]=Math.round(4+rng()*10+(crTier(i)<=o.st?8:0));
 return{v:1,nm:o.nm,pos:o.pos,num:o.num|0,st:o.st,st0:o.st,a,xp:0,lvl:1,sp:0,ph:0,wk:0,hs,diff:o.diff!=null?o.diff:1,ints,visits:[],offers:[],commit:-1,depth:2,job:0,
  sea:{g:0,w:0,m:0},tot:{g:0,w:0,m:0,py:0,ptd:0,ry:0,rtd:0,rec:0,recy:0,rectd:0},log:[],awards:[],step:'',seed:(rng()*1e9)|0,done:0}}
/* ---------- missions ---------- */
function crMis(c){const lv=c.ph;const sc=1+lv*0.18;const R=mkRng(c.seed+c.ph*97+c.wk*13);const pick=L=>{const out=[];const pool=L.slice();while(out.length<3&&pool.length){out.push(pool.splice(Math.floor(R()*pool.length),1)[0])}return out};
 const r5=v=>Math.max(5,Math.round(v/5)*5);
 const L={QB:[{k:'py',t:r5(110*sc),n:'Throw for {t} yards'},{k:'ptd',t:lv>=2?2:1,n:'Throw {t} touchdown pass{s}'},{k:'noint',t:1,n:'No interceptions'},{k:'cmp',t:60,n:'Complete 60% of your passes (min 6 att.)'},{k:'long',t:20,n:'Complete a 20+ yard pass'},{k:'win',t:1,n:'Win the game'}],
  RB:[{k:'ry',t:r5(60*sc),n:'Run for {t} yards'},{k:'rtd',t:1,n:'Score a rushing touchdown'},{k:'brk',t:12,n:'Break off a 12+ yard run'},{k:'car',t:Math.round(7*sc),n:'Carry it {t} times'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}],
  WR:[{k:'rec',t:Math.round(3*sc),n:'Make {t} catches'},{k:'recy',t:r5(55*sc),n:'Gain {t} receiving yards'},{k:'rectd',t:1,n:'Catch a touchdown'},{k:'long',t:20,n:'Make a 20+ yard catch'},{k:'noto',t:1,n:'No turnovers by your team'},{k:'win',t:1,n:'Win the game'}]};
 return pick(L[c.pos]).map(m=>({k:m.k,t:m.t,n:m.n.replace('{t}',m.t).replace('{s}',m.t>1?'es':'')}))}
function crMisVal(m,s,won){switch(m.k){case 'win':return won?1:0;case 'noint':return s.int===0&&s.att>0?1:0;case 'noto':return s.to===0?1:0;case 'cmp':return s.att>=6?Math.round(100*s.cmp/s.att):0;case 'long':return s.long;case 'brk':return s.long;default:return s[m.k]||0}}
const crMisOk=(m,s,won)=>crMisVal(m,s,won)>=m.t;
/* per-play stat tracking for your player (cfg.hook.play, called at the start of afterPlay) */
function crTrack(S){const g=S.g,pl=g.play,r=pl&&pl.res;if(!r||!pl.oP||pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg'||g.try)return;if(pl.pen&&!pl.penDone&&r.why!=='td'){}
 const M=S.crM;if(!M||pl.o!==0)return;const s=S.crS;const i=M.i;const gain=Math.round(ylOf(S,0,r.z)-pl.los);const td=r.why==='td'&&r.ct===0;
 if(pl.int!=null)s.to++;else if(r.ct>=0&&r.ct!==0)s.to++;
 if(M.pos==='QB'){if(pl.thrown&&pl.k==='pass'){s.att++;if(pl.caught!=null&&r.ct===0){s.cmp++;s.py+=gain;if(td)s.ptd++;s.long=Math.max(s.long,gain)}if(pl.int!=null)s.int++}
  if(r.c===i&&pl.caught==null&&pl.int==null){s.ry+=gain;if(td)s.rtd++}}
 else if(M.pos==='RB'){if(pl.k==='run'&&r.c===i&&pl.int==null){s.car++;s.ry+=gain;if(td)s.rtd++;s.long=Math.max(s.long,gain)}if(pl.caught===i&&r.ct===0){s.rec++;s.recy+=gain;if(td)s.rectd++}}
 else{if(pl.caught===i&&r.ct===0){s.rec++;s.recy+=gain;if(td)s.rectd++;s.long=Math.max(s.long,gain)}}}
/* ---------- in-game roster: you in your team's lineup ---------- */
function crRoster(c,ti,seed){const ro=mkRoster(ti,seed);const P=CR_POS[c.pos];const e=ro.o[P.k];const num=c.num||e.num;
 [...ro.o,...ro.d,ro.k,ro.p].forEach(x=>{if(x!==e&&x.num===num){let n=num;const used={};[...ro.o,...ro.d,ro.k,ro.p].forEach(y=>used[y.num]=1);for(n=2;used[n];n++);x.num=n}});
 ro.o[P.k]=Object.assign({},e,{num,r:drSimR({a:c.a,st:Math.round(c.st),id:7}),nm:c.nm,sr:Math.round(c.st),pos:c.pos,ovr:crOvr(c),dr:1,cu:1});return ro}
function crTeam(c){return c.ph<2?crHsIdx(c.hs):c.commit}
function crOpp(c){const R=mkRng(c.seed+c.ph*31+c.wk*7+3);if(c.ph<2){const L=CR_HS.filter(h=>h.id!==c.hs);return crHsIdx(L[(c.wk*2+c.ph*3+Math.floor(R()*2))%L.length].id)}
 const L=[];for(let i=0;i<16;i++)if(i!==c.commit)L.push(i);return L[(c.wk*3+c.ph*5+Math.floor(R()*L.length))%L.length]}
/* ---------- progression ---------- */
const crLvlXp=l=>200+l*60;
function crAward(c,res){/* res: {done:[bools], won, stats}; applies XP, stars, interest, depth chart. Returns a summary for the results screen */
 const n=res.done.filter(Boolean).length;const col=c.ph>=2;const starter=col&&c.depth===1;let xp=n*(col?130:100)+(res.won?60:0)+20;if(starter)xp=Math.round(xp*1.5);
 const out={xp,n,won:res.won,lv0:c.lvl,st0:c.st,ints:[],promo:0};c.xp+=xp;while(c.xp>=crLvlXp(c.lvl)){c.xp-=crLvlXp(c.lvl);c.lvl++;c.sp+=3}
 if(!col){c.st=clamp(c.st+n*0.17+(res.won?0.05:0),1,5);const R=mkRng(c.seed+c.ph*11+c.wk*5);
  for(let i=0;i<16&&i<TEAMS.length;i++){const tier=crTier(i);const fit=Math.floor(c.st+1e-6)>=CR_NEED[tier]?1:0.45;const v=Math.round((n*5+(res.won?3:0)+R()*3)*fit*(c.ints[i]>60?0.8:1));const b=c.ints[i];c.ints[i]=clamp(b+v,0,100);if(crHeat(b)!==crHeat(c.ints[i]))out.ints.push([i,crHeat(c.ints[i])])}}
 else{c.job+=n;if(c.depth===2&&c.job>=3){c.depth=1;out.promo=1}}
 c.sea.g++;c.sea.m+=n;if(res.won)c.sea.w++;c.tot.g++;c.tot.m+=n;if(res.won)c.tot.w++;const s=res.stats;['py','ptd','ry','rtd','rec','recy','rectd'].forEach(k=>c.tot[k]+=s[k]||0);
 c.log.push({ph:c.ph,wk:c.wk,o:res.opp,sc:res.sc,n});if(c.log.length>40)c.log.shift();
 out.lv=c.lvl;out.st=c.st;c.wk++;if(c.wk>=CR_WEEKS)crEndYear(c,out);return out}
const crHeat=v=>v>=70?'Hot':v>=35?'Warm':'Cold';
function crEndYear(c,out){const col=c.ph>=2;
 if(col&&c.depth===1){const m=c.sea.m;if(m>=11){c.awards.push('Golden Helmet (player of the year), year '+(c.ph-1));out.award='Golden Helmet'}else if(m>=8){c.awards.push('All-Conference, year '+(c.ph-1));out.award='All-Conference'}}
 c.step=c.ph===0?'visits':c.ph===1?'signing':c.ph===2?'next':'draft';c.sea={g:0,w:0,m:0}}
function crOffers(c){const L=[];const stars=Math.floor(c.st+1e-6);for(let i=0;i<16&&i<TEAMS.length;i++){const t=crTier(i);const need=[0,20,45,60][t];if(stars>=CR_NEED[t]&&c.ints[i]>=need)L.push(i)}
 if(L.length<2){const low=[];for(let i=0;i<16;i++)if(crTier(i)===1&&!L.includes(i))low.push(i);low.sort((a,b)=>c.ints[b]-c.ints[a]);L.push(...low.slice(0,2-L.length))}
 return L.sort((a,b)=>crTier(b)-crTier(a)||c.ints[b]-c.ints[a])}
function crDraft(c){const sc=crOvr(c)+Math.floor(c.st)*3+c.awards.length*5+(c.depth===1?4:0)+Math.min(8,c.tot.m*0.25);
 const rd=sc>=104?1:sc>=98?2:sc>=93?3:sc>=88?4:sc>=84?5:sc>=80?6:sc>=76?7:0;const R=mkRng(c.seed+999);const pick=rd?(rd-1)*32+1+Math.floor(R()*32):0;return{sc:Math.round(sc),rd,pick,team:CR_PRO[Math.floor(R()*CR_PRO.length)]}}
/* ---------- UI ---------- */
const CR_CSS=`.crBox{max-width:920px}.crHd{background:linear-gradient(90deg,#2a0f4a,#6a1b9a)}.crHd .sub{font:800 12.5px Nunito;opacity:.9}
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
function crCreate(panel,api,old){crCss();api.panelKey='menu';let pos='QB',st=2,nm='',num=7,diff=SRV_PREF.cd!=null?SRV_PREF.cd:1,hs='gfg',imp=null;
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
   <div class="crLbl">HIGH SCHOOL</div><div class="crPick">${CR_HS.slice(0,3).map(h=>`<button data-hs="${h.id}" class="${h.id===hs?'on':''}">${logoSVG(h,32)}<span>${esc(h.c)}<small>${esc(h.n)}</small></span></button>`).join('')}</div>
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
   const c=crNew({nm,pos,st,num,diff,hs,a:imp&&imp.a});crSave(c);crHub(panel,api)}};
 paint()}
function crHub(panel,api,tab){crCss();api.panelKey='menu';const c=crLoad();if(!c){crCreate(panel,api);return}
 if(c.step==='visits')return crVisits(panel,api,c);if(c.step==='signing')return crSigning(panel,api,c);if(c.step==='draft'||c.done)return crDraftDay(panel,api,c);if(c.step==='next'){c.step='';c.ph++;c.wk=0;crSave(c)}
 tab=tab||'wk';const ti=crTeam(c);const T=TEAMS[ti];const col=c.ph>=2;const ovr=crOvr(c);const P=CR_PH[c.ph];
 if(!(c.mis&&c.mis.ph===c.ph&&c.mis.wk===c.wk)){c.mis={ph:c.ph,wk:c.wk,L:crMis(c)};crSave(c)}const mis=c.mis.L;
 const oi=crOpp(c);const O=TEAMS[oi];let body='';
 if(tab==='wk'){body=`<div class="crG"><div class="crSec"><h3>Week ${c.wk+1} of ${CR_WEEKS} &middot; ${esc(P.n)}</h3><div class="seaMu"><div class="tm">${logoSVG(T,50)}${esc(T.c)}<small>${esc(T.n)}</small></div><div class="vs">VS</div><div class="tm">${logoSVG(O,50)}${esc(O.c)}<small>${esc(O.n)}</small></div></div>
   <div class="seaAct"><button class="srBtn" id="crPlay" style="background:#2e9d4f">Play the game</button><button class="srBtn" id="crSim" style="background:#6b7280;flex:.6">Sim</button></div>
   <div class="seaNote">${col?(c.depth===1?'You are the <b>starter</b>. XP is worth 1.5x.':'Depth chart: <b>#2</b>. Complete '+Math.max(0,3-c.job)+' more mission'+(3-c.job===1?'':'s')+' to win the starting job.'):'Scouts are watching. Missions raise your stars and recruiting interest.'}</div></div>
  <div class="crSec"><h3>This week's missions</h3><div class="crMis">${mis.map(m=>`<div><i></i>${esc(m.n)}</div>`).join('')}</div><div class="seaNote">Your player wears #${c.num} for ${esc(T.a)}. Get your player the ball: you run the whole offense.</div></div></div>`}
 else if(tab==='rc'){const L=[];for(let i=0;i<16&&i<TEAMS.length;i++)L.push(i);L.sort((a,b)=>c.ints[b]-c.ints[a]);
  body=col?`<div class="crSec"><h3>Depth chart &middot; ${esc(tName(T))} ${c.pos}</h3><div class="crBd"><div style="grid-template-columns:30px 1fr 80px"><b>#1</b><span>${c.depth===1?esc(c.nm)+' (you)':'Senior starter'}</span><span class="crHeat ${c.depth===1?'Hot':'Warm'}">${c.depth===1?'STARTER':'VETERAN'}</span></div><div style="grid-template-columns:30px 1fr 80px"><b>#2</b><span>${c.depth===1?'Senior backup':esc(c.nm)+' (you)'}</span><span class="crHeat Cold">${c.depth===1?'BACKUP':'BACKUP'}</span></div></div><div class="seaNote">Job points: ${Math.min(c.job,3)} / 3 ${c.depth===1?'(job won)':''}</div></div>`
  :`<div class="crSec"><h3>Recruiting board</h3><div class="crBd">${L.slice(0,10).map(i=>`<div>${logoSVG(TEAMS[i],22)}<span>${esc(tName(TEAMS[i]))}</span><span class="crTier">${CR_TN[crTier(i)]} &middot; ${CR_NEED[crTier(i)]}\u2605+</span><span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></div>`).join('')}</div><div class="seaNote">Elite programs only offer 4-star prospects and up. Visits after your junior year, signing day after your senior year.</div></div>`}
 else if(tab==='pl'){const key=CR_POS[c.pos].key;body=`<div class="crG"><div class="crSec"><h3>Ratings &middot; OVR ${ovr}</h3>${DR_AK.filter(k=>key.includes(k)||['dur','str','spd','agi'].includes(k)).map(k=>`<div class="crAt"><span>${CR_AN[k]}</span><s><i style="width:${c.a[k]}%"></i></s><b>${c.a[k]}</b><button data-up="${k}" ${c.sp>0&&c.a[k]<99?'':'disabled'}>+</button></div>`).join('')}<div class="seaNote">Skill points: <b>${c.sp}</b>. You earn 3 every level. Key ratings for a ${c.pos}: ${key.map(k=>CR_AN[k]).join(', ')}.</div></div>
  <div class="crSec"><h3>Level ${c.lvl}</h3><div class="crBar"><i style="width:${Math.round(100*c.xp/crLvlXp(c.lvl))}%"></i></div><div class="seaNote">${c.xp} / ${crLvlXp(c.lvl)} XP</div><h3 style="margin-top:10px">Career</h3><div style="font:800 13px/1.6 Nunito">Games ${c.tot.g} &middot; Wins ${c.tot.w} &middot; Missions ${c.tot.m}<br>${c.pos==='QB'?'Pass yds '+c.tot.py+' &middot; Pass TD '+c.tot.ptd+' &middot; Rush yds '+c.tot.ry:c.pos==='RB'?'Rush yds '+c.tot.ry+' &middot; Rush TD '+c.tot.rtd+' &middot; Rec '+c.tot.rec:'Rec '+c.tot.rec+' &middot; Rec yds '+c.tot.recy+' &middot; Rec TD '+c.tot.rectd}${c.awards.length?'<br>Awards: '+c.awards.map(esc).join(', '):''}${c.commit>=0?'<br>Signed with '+esc(tName(TEAMS[c.commit])):''}</div>
  <div class="seaAct"><button class="srBtn" id="crQuit" style="background:#c62828;flex:none;min-width:0">${c.qq?'Tap again to delete this career':'Retire (delete career)'}</button></div></div></div>`}
 panel.innerHTML=`<div class="srPan" id="crHubP"><div class="srBox crBox"><div class="srHd crHd">${crJersey(c,T)}<div style="flex:1;min-width:0"><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.nm)} <span class="crStars">${crStarTxt(c.st)}</span></h2><div class="sub">${c.pos} &middot; OVR ${ovr} &middot; Lv ${c.lvl} &middot; ${esc(crStage(c))} &middot; ${SRV_DIFF[c.diff][0]}</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="seaTabs">${[['wk','This week'],['rc',col?'Depth chart':'Recruiting'],['pl','Player'+(c.sp?' ('+c.sp+')':'')]].map(x=>`<button data-ct="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div><div class="srScroll">${body}</div></div></div>`;
 const $=id=>panel.querySelector('#'+id);$('crBack').onclick=()=>crBack(api);panel.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>crHub(panel,api,b.dataset.ct));
 panel.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up;if(c.sp>0&&c.a[k]<99){c.a[k]++;c.sp--;crSave(c)}crHub(panel,api,'pl')});
 if($('crQuit'))$('crQuit').onclick=()=>{if(!c.qq){c.qq=1;crSave(c);crHub(panel,api,'pl');return}try{localStorage.removeItem(CR_KEY)}catch(e){}crCreate(panel,api)};
 if($('crPlay'))$('crPlay').onclick=()=>crGo(api,c,ti,oi);
 if($('crSim'))$('crSim').onclick=()=>{/* simulated week: your rating decides how many missions you hit */const R=mkRng(c.seed+c.ph*71+c.wk*19+5);const ovr=crOvr(c);const p=clamp(0.25+(ovr-60)*0.012,0.15,0.8);
  const done=mis.map(()=>R()<p);const sst={};mis.forEach((m,i)=>{if(m.k!=='win'&&m.k!=='noint'&&m.k!=='noto'&&m.k!=='cmp'&&m.k!=='long'&&m.k!=='brk')sst[m.k]=done[i]?m.t+Math.floor(R()*m.t*0.3):Math.floor(m.t*(0.3+R()*0.6))});if(c.pos==='QB'){sst.py=sst.py||Math.round(60+R()*120);sst.ptd=sst.ptd!=null?sst.ptd:Math.floor(R()*2)}else if(c.pos==='RB'){sst.ry=sst.ry||Math.round(25+R()*60);sst.rtd=sst.rtd!=null?sst.rtd:(R()<0.3?1:0)}else{sst.recy=sst.recy||Math.round(20+R()*50);sst.rec=sst.rec||2+Math.floor(R()*3);sst.rectd=sst.rectd!=null?sst.rectd:(R()<0.3?1:0)}const sc=seaSimScore(ti,oi,R);const won=sc[0]>sc[1];const out=crAward(c,{done,won,stats:sst,opp:oi,sc});c.qq=0;crSave(c);crResult(panel,api,c,{mis,done,won,sc,ti,oi,out,stats:null,sim:1})}}
function crGo(api,c,ti,oi){const seed=((Math.random()*1e9)|0)+1;const ro=[crRoster(c,ti,seed),mkRoster(oi,seed+1)];const ph=c.ph,wk=c.wk;
 api.panelKey='';api.newGame({t:[ti,oi],qlen:120,diff:c.diff,seed,ro,hook:{kind:'career',play:crTrack,end:(st,panel,A)=>crEnd(st,panel,A,ph,wk)}});
 const S=api.S;if(S){S.crM={i:CR_POS[c.pos].k,pos:c.pos};S.crS={py:0,ptd:0,int:0,att:0,cmp:0,ry:0,rtd:0,car:0,rec:0,recy:0,rectd:0,long:0,to:0};try{api.say('Number '+c.num+', '+c.nm+', is in the lineup for '+TEAMS[ti].c+'.')}catch(e){}}}
function crEnd(st,panel,api,ph,wk){crCss();const S=api.S;let c=crLoad();if(!c)return;const g=st.g;
 if(!S.crRes&&c.ph===ph&&c.wk===wk){const s=S.crS||{};const won=g.sc[0]>g.sc[1];const mis=(c.mis&&c.mis.L)||crMis(c);const done=mis.map(m=>crMisOk(m,s,won));
  const ti=S.cfg.t[0],oi=S.cfg.t[1];const out=crAward(c,{done,won,stats:s,opp:oi,sc:g.sc.slice()});c.qq=0;crSave(c);S.crRes={mis,done,won,sc:g.sc.slice(),ti,oi,out,stats:s}}
 if(S.crRes)crResult(panel,api,crLoad(),S.crRes)}
function crResult(panel,api,c,R){crCss();api.panelKey=R.sim?'menu':'end';const T=TEAMS[R.ti],O=TEAMS[R.oi];const o=R.out;const s=R.stats;
 const line=s?(c.pos==='QB'?`${s.cmp}/${s.att}, ${s.py} yds, ${s.ptd} TD, ${s.int} INT`:c.pos==='RB'?`${s.car} car, ${s.ry} yds, ${s.rtd} TD`:`${s.rec} rec, ${s.recy} yds, ${s.rectd} TD`):'Simulated game';
 const upSt=Math.floor(o.st+1e-6)>Math.floor(o.st0+1e-6);
 panel.innerHTML=`<div class="srPan" id="crRes"><div class="srBox crBox" style="max-width:680px"><div class="srHd" style="background:${R.won?T.p:'#3a4152'}"><div style="flex:1"><h2>${R.won?'Win':'Loss'} ${R.sc[0]}-${R.sc[1]} vs ${esc(O.c)}</h2><div style="font:800 13px Nunito;opacity:.9">${esc(c.nm)}: ${esc(line)}</div></div></div>
  <div class="srScroll"><div class="crG"><div class="crSec"><h3>Missions</h3><div class="crMis">${R.mis.map((m,i)=>`<div class="${R.done[i]?'ok':'no'}"><i>${R.done[i]?'\u2713':'\u2715'}</i>${esc(m.n)}${s?`<em>${crMisVal(m,s,R.won)}${m.k==='cmp'?'%':''}</em>`:''}</div>`).join('')}</div></div>
  <div class="crSec"><h3>Progress</h3><div style="font:900 22px 'Baloo 2',Nunito;color:#6a1b9a">+${o.xp} XP</div>${o.lv>o.lv0?`<div style="font:900 13px Nunito;color:#2e7d32">LEVEL UP! Level ${o.lv}: +${(o.lv-o.lv0)*3} skill points</div>`:''}
   <div class="crBar" style="margin:4px 0"><i style="width:${Math.round(100*c.xp/crLvlXp(c.lvl))}%"></i></div>
   ${c.ph<2||o.ints.length?`<div style="font:800 13px Nunito">Stars: <span class="crStars">${crStarTxt(o.st)}</span> ${upSt?'<b style="color:#2e7d32">UP!</b>':''}</div>${o.ints.slice(0,4).map(x=>`<div style="font:800 12.5px Nunito">${esc(tName(TEAMS[x[0]]))} is now <span class="crHeat ${x[1]}">${x[1]}</span></div>`).join('')}`:''}
   ${o.promo?'<div style="font:900 14px Nunito;color:#2e7d32">You won the starting job!</div>':''}${o.award?`<div style="font:900 14px Nunito;color:#b8860b">Award: ${esc(o.award)}</div>`:''}</div></div>
  <div class="seaAct"><button class="srBtn" id="crNext" style="background:#2e9d4f">Continue</button>${R.sim?'':'<button class="srBtn" id="crEx" style="background:#6b7280;flex:.5">Exit</button>'}</div></div></div></div>`;
 panel.querySelector('#crNext').onclick=()=>crHub(panel,api);const ex=panel.querySelector('#crEx');if(ex)ex.onclick=()=>api.UI.x.click()}
function crVisits(panel,api,c){api.panelKey='menu';const L=[];for(let i=0;i<16&&i<TEAMS.length;i++)if(c.ints[i]>=20)L.push(i);if(L.length<3)for(let i=0;i<16&&L.length<6;i++)if(!L.includes(i))L.push(i);L.sort((a,b)=>c.ints[b]-c.ints[a]);const sel=c.vsel||[];
 panel.innerHTML=`<div class="srPan" id="crVisP"><div class="srBox crBox"><div class="srHd crHd"><div style="flex:1;min-width:0"><h2>Official visits</h2><div class="sub">Junior year is in the books. Pick 2 campuses to visit: each visit is a big interest boost.</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="crPick">${L.slice(0,10).map(i=>`<button data-vi="${i}" class="${sel.includes(i)?'on':''}">${logoSVG(TEAMS[i],32)}<span>${esc(tName(TEAMS[i]))}<small>${CR_TN[crTier(i)]} &middot; wants ${CR_NEED[crTier(i)]}\u2605+ &middot; <span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></small></span></button>`).join('')}</div>
  <div class="seaAct"><button class="srBtn" id="crVGo" style="background:#2e9d4f" ${sel.length===2?'':'disabled'}>${sel.length===2?'Go on the visits':'Pick '+(2-sel.length)+' more'}</button></div></div></div></div>`;
 panel.querySelector('#crBack').onclick=()=>crBack(api);
 panel.querySelectorAll('[data-vi]').forEach(b=>b.onclick=()=>{const i=+b.dataset.vi;let s=c.vsel||[];s=s.includes(i)?s.filter(x=>x!==i):s.concat(i).slice(-2);c.vsel=s;crSave(c);crVisits(panel,api,c)});
 const go=panel.querySelector('#crVGo');go.onclick=()=>{if((c.vsel||[]).length!==2)return;c.visits=c.vsel.slice();c.visits.forEach(i=>c.ints[i]=clamp(c.ints[i]+26,0,100));c.vsel=null;c.step='';c.ph=1;c.wk=0;crSave(c);
  panel.innerHTML=`<div class="srPan"><div class="srBox crBox" style="max-width:560px"><div class="srHd crHd"><h2 style="flex:1">Visits done</h2></div><div class="srScroll">${c.visits.map(i=>`<div class="crBd"><div>${logoSVG(TEAMS[i],22)}<span>${esc(tName(TEAMS[i]))}</span><span class="crTier">${CR_TN[crTier(i)]}</span><span class="crHeat ${crHeat(c.ints[i])}">${crHeat(c.ints[i])}</span></div></div>`).join('')}<div class="seaNote">The coaches loved meeting you. Now go have a big senior year.</div><div class="seaAct"><button class="srBtn" id="crVN" style="background:#2e9d4f">Start senior year</button></div></div></div></div>`;
  panel.querySelector('#crVN').onclick=()=>crHub(panel,api)}}
function crSigning(panel,api,c){api.panelKey='menu';const L=crOffers(c);
 panel.innerHTML=`<div class="srPan" id="crSignP"><div class="srBox crBox"><div class="srHd crHd"><div style="flex:1;min-width:0"><h2>Signing day &middot; <span class="crStars">${crStarTxt(c.st)}</span></h2><div class="sub">${L.length} scholarship offer${L.length===1?'':'s'}. Pick your school. Elite programs mean tougher depth charts but bigger draft stock.</div></div><button class="srBtn" id="crBack" style="background:rgba(0,0,0,.35);min-height:44px">Back</button></div>
  <div class="srScroll"><div class="crPick">${L.map(i=>`<button data-sg="${i}">${logoSVG(TEAMS[i],32)}<span>${esc(tName(TEAMS[i]))}<small>${CR_TN[crTier(i)]} program &middot; ${crHeat(c.ints[i])} interest${c.visits.includes(i)?' &middot; visited':''}</small></span></button>`).join('')}</div><div class="seaNote">Schools that are not on this list did not offer: raise your stars and interest to get the elite ones.</div></div></div></div>`;
 panel.querySelector('#crBack').onclick=()=>crBack(api);
 panel.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sg;c.commit=i;c.offers=L;c.step='';c.ph=2;c.wk=0;c.job=0;c.depth=c.st>=4.6&&crTier(i)<3?1:2;crSave(c);const T=TEAMS[i];
  panel.innerHTML=`<div class="srPan"><div class="srBox crBox" style="max-width:560px"><div class="srHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-40)})"><h2 style="flex:1">Committed!</h2></div><div class="srScroll" style="text-align:center">${logoSVG(T,96)}<div class="crBig">${esc(c.nm)} signs with ${esc(tName(T))}</div><div class="crCen">${c.depth===1?'You walk in as the day-one starter.':'You start as the #2 '+c.pos+'. Win the job with missions.'}</div><div class="seaAct"><button class="srBtn" id="crSN" style="background:#2e9d4f">Report to campus</button></div></div></div></div>`;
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
/* ===== MODES ROW on the main menu: Quick Play (first, = Kick off) + Season + Prospect Path (career). Wraps SRVX.menu (draft / team builder row) without touching it. ===== */
const MD_CSS=`.mdRow{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:8px;margin:0 0 10px}.mdRow button{min-height:58px;border:0;border-radius:14px;color:#fff;text-align:left;padding:6px 12px 6px 56px;position:relative;box-shadow:0 4px 0 rgba(0,0,0,.22);font:900 16px "Baloo 2",Nunito;line-height:1.1}
.mdRow button small{display:block;font:700 11.5px Nunito;opacity:.9;margin-top:2px}.mdRow button i{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:20px}
.mdRow button i svg.mdI{width:24px;height:28px}.mdRow button b.cont{position:absolute;right:8px;top:6px;font:900 9.5px Nunito;letter-spacing:.6px;background:#ffcb05;color:#1d2433;border-radius:6px;padding:1px 6px}
@media (max-height:460px){.mdRow button{min-height:50px;font-size:15px}.mdRow button small{font-size:10.5px}}`;
(()=>{const m0=SRVX.menu;SRVX.menu=(panel,api,get)=>{m0(panel,api,get);try{mdRow(panel,api,get)}catch(e){console.warn(e)}}})();
function mdRow(panel,api,get){if(panel.querySelector('#mdRow'))return;const sc=panel.querySelector('#srMenu .srScroll');if(!sc)return;
 if(!document.getElementById('mdCss')){const st=document.createElement('style');st.id='mdCss';st.textContent=MD_CSS+SEA_CSS;(document.getElementById('srv')||document.body).appendChild(st)}
 const s=seaLoad(),c=typeof crLoad==='function'?crLoad():null;
 const d=document.createElement('div');d.className='mdRow';d.id='mdRow';
 d.innerHTML=`<button id="mdQuick" style="background:linear-gradient(135deg,#2e9d4f,#17602d)"><i><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5l11 7-11 7z" fill="#fff"/></svg></i>Quick Play<small>One tap: kick off now with the teams below</small></button><button id="mdSeason" style="background:linear-gradient(135deg,#b8860b,#7a5200)"><i>${seaCup('mdI')}</i>Season${s&&!s.done?'<b class="cont">CONTINUE</b>':''}<small>${s&&!s.done?esc(TEAMS[s.ti].a)+' '+seaRecTxt(s,s.ti)+' &middot; '+(s.w<SEA_WEEKS?'week '+(s.w+1):'playoffs'):'Schedule, standings, playoffs, trophy'}</small></button>
  <button id="mdCareer" style="background:linear-gradient(135deg,#6a1b9a,#2a0f4a)"><i><svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffcb05" stroke="#7a5200" stroke-width="1.2"/></svg></i>Prospect Path${c&&!c.done?'<b class="cont">CONTINUE</b>':''}<small>${c&&!c.done?esc(c.nm)+' &middot; '+crStage(c):'Your player: high school, recruiting, college, draft day'}</small></button>`;
 sc.insertBefore(d,sc.firstChild);
 d.querySelector('#mdQuick').onclick=()=>{const g=panel.querySelector('#srGo');if(g)g.click()};d.querySelector('#mdSeason').onclick=()=>{const o=get();Object.assign(SRV_PREF,{t:o.my,o:o.op,q:o.q,d:o.d});savePref();seaStart(panel,api,get)};
 d.querySelector('#mdCareer').onclick=()=>{if(typeof crOpen==='function')crOpen(panel,api)}}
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
