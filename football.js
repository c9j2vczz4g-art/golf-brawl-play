/* Saturday Rivals - original college football for Game Clash. Built from agFB/src. */
(function(){'use strict';
/* ===== Saturday Rivals: original cartoon college football (window.__saturdayRivals) =====
   Fictional city-named programs with familiar colours. No real schools, mascots, logos or music. */
const SRV={};
const TEAMS=[
 {c:'Columbus',n:'Scarlet',a:'CLB',p:'#bb0000',s:'#a7b1b7',h:'#c9ced2',lg:['shield','C'],r:[88,86,84]},
 {c:'Ann Arbor',n:'Gold',a:'AAG',p:'#00274c',s:'#ffcb05',h:'#00274c',lg:['circle','AA'],r:[87,85,84]},
 {c:'Tuscaloosa',n:'Crimson',a:'TUS',p:'#9e1b32',s:'#ffffff',h:'#9e1b32',lg:['round','T'],r:[89,85,90]},
 {c:'Athens',n:'Red',a:'ATH',p:'#ba0c2f',s:'#111111',h:'#ba0c2f',lg:['oval','A'],r:[86,84,90]},
 {c:'Austin',n:'Burnt Orange',a:'AUS',p:'#bf5700',s:'#ffffff',h:'#ffffff',lg:['star','A'],r:[85,86,82]},
 {c:'Baton Rouge',n:'Purple',a:'BTR',p:'#461d7c',s:'#fdd023',h:'#fdd023',lg:['diamond','BR'],r:[84,90,85]},
 {c:'South Bend',n:'Gold',a:'SBG',p:'#0c2340',s:'#c99700',h:'#c99700',lg:['shield','SB'],r:[83,82,86]},
 {c:'Eugene',n:'Green',a:'EUG',p:'#154733',s:'#fee123',h:'#154733',lg:['wing','E'],r:[86,92,79]},
 {c:'Norman',n:'Crimson',a:'NOR',p:'#841617',s:'#fdf9d8',h:'#841617',lg:['circle','N'],r:[90,84,80]},
 {c:'Upstate',n:'Orange',a:'UPS',p:'#f56600',s:'#522d80',h:'#f56600',lg:['diamond','U'],r:[84,85,85]},
 {c:'Happy Valley',n:'Blue',a:'HVB',p:'#041e42',s:'#ffffff',h:'#ffffff',lg:['round','HV'],r:[80,80,88]},
 {c:'Tallahassee',n:'Garnet',a:'TAL',p:'#782f40',s:'#ceb888',h:'#ceb888',lg:['spear','T'],r:[83,88,82]},
 {c:'Los Angeles',n:'Cardinal',a:'LAC',p:'#990000',s:'#ffc72c',h:'#990000',lg:['shield','LA'],r:[85,84,79]},
 {c:'Gainesville',n:'Blue',a:'GNV',p:'#0021a5',s:'#fa4616',h:'#0021a5',lg:['oval','G'],r:[82,86,81]},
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
  ro:[mkRoster(cfg.t[0],seed),mkRoster(cfg.t[1],seed+1)]};
 for(let tm=0;tm<2;tm++)for(let k=0;k<11;k++)S.P.push({i:tm*11+k,tm,k,role:'',x:0,z:0,vx:0,vz:0,f:0,dvx:0,dvz:0,st:0,dn:0,eng:-1,engN:0,sh:0,cool:{},tkc:0,mv:null,mvc:0,stam:1,job:null,num:0,r:ROLE_R.QB,an:0,hold:0,spr:0,lean:0,air:0,cele:0});
 S.B={st:'held',c:-1,x:0,y:1,z:0,vx:0,vy:0,vz:0,t:0,T:0};
 const g=S.g={q:1,clk:cfg.qlen,sc:[0,0],A:[1,-1],poss:0,yl:35,down:1,togo:10,hash:0,ph:'ko',phT:0,pick:[null,null],play:null,ot:0,otP:0,otStart:-1,otScore:null,run:false,
  first:0,try:0,msg:'',flag:null,km:null,stats:[st0(),st0()],tr:0,half2:0,koTeam:0,over:0,res:null,pc:25,lastPlay:'',big:0};
 /* coin toss: the human (team 0) receives */
 g.koTeam=1;setupKick(S,'ko',1,35);return S}
function st0(){return{py:0,ry:0,cmp:0,att:0,to:0,sk:0,fd:0,pen:0,pts:[0,0,0,0,0]}}
const ofs=(S,t)=>S.g.A[t];
const zOf=(S,t,yl)=>S.g.A[t]*(yl-50);
const ylOf=(S,t,z)=>S.g.A[t]*z+50;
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
function setupKick(S,kind,kt,yl){const g=S.g;g.poss=kt;g.play={k:kind,o:kt,d:opp(kt),los:yl,oP:{k:kind,f:'KO',n:kind==='ko'?'Kickoff':'Free Kick'},dP:{},t:0,snap:0};g.yl=yl;g.hash=0;g.ph='pre';g.phT=0;g.flag=null;
 g.km=mkKm(S,kt);kickLine(S);evt(S,'line')}
function mkKm(S,kt){return{ph:'aim',aim:0,pw:0,ac:0,t:0,hum:isHum(S,kt),cpuT:1.3+S.rng()*0.8}}
function isHum(S,t){return S.cfg.hum.some(c=>c.tm===t&&!c.bot)}
/* ---------- play calling ---------- */
function startCall(S){const g=S.g;g.cn=(g.cn||0)+1;g.ph='call';g.phT=0;g.pick=[null,null];g.pc=25;
 for(let t=0;t<2;t++)if(!isHum(S,t))g.pick[t]=cpuPick(S,t);evt(S,'call')}
function legalO(S,id){const g=S.g;if(id==='punt'||id==='fg')return !g.try&&!(g.ot&&id==='punt');if(id==='kneel')return !g.try;return true}
function cpuPick(S,t){const g=S.g,r=S.rng();if(t!==g.poss){/* defense */const tg=g.togo;let L;if(g.try===2||100-g.yl<4)L=['gl','c0','c1','gl'];else if(tg>=12)L=['c4','c2','prev','c3','fire'];else if(tg<=2)L=['gl','c1','c0','fire','c3'];else L=['c2','c3','c1','fire','c4','c0','c3','c2'];return L[Math.floor(r*L.length)]}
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
function beginPlay(S){const g=S.g,o=g.poss,d=opp(o);const oP=PLAYS_O.find(p=>p.id===g.pick[o]),dP=PLAYS_D.find(p=>p.id===g.pick[d]);
 g.play={k:oP.k,o,d,los:g.yl,oP,dP,t:0,snap:0,hand:0,thrown:0,res:null,pen:null};g.flag=null;g.ph='pre';g.phT=0;g.pc=25;g.lastPlay=oP.n;
 if(oP.k==='fg'||oP.k==='punt')g.km=mkKm(S,o);else g.km=null;
 lineUp(S);evt(S,'line')}
/* ---------- the snap ---------- */
function snap(S){const g=S.g,pl=g.play;if(g.ph!=='pre'||pl.snap)return;
 if(pl.k==='ko'){return}
 /* runoff between plays */if(g.run&&!g.ot){g.clk=Math.max(0,g.clk-(g.q===2||g.q===4?(g.clk<120?6:14):16))}
 /* pre-snap penalties */
 const fs=S.force.pen==='fs'||(!isHum(S,pl.o)&&S.rng()<[0.01,0.012,0.012][S.cfg.diff]&&pl.k!=='kneel');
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
 else if(oP.f==='SG'||oP.k==='kneel'&&0){snapTo(S,qb,0.32)}else{S.B.st='held';S.B.c=qb.i}
 /* jobs */
 for(let k=0;k<11;k++){const p=OP(k),key=OKEYS[k];p.job={t:'pblk'};p.read=0;
  if(oP.k==='run'){p.job={t:'rblk'};if(key==='X'||key==='Z'||key==='S'&&oP.blk.S!=='lead')p.job={t:'stalk'};if(oP.blk[key]==='lead')p.job={t:'lead'};if(key===oP.run.c)p.job={t:'carry'};if(key==='QB'&&oP.run.c!=='QB')p.job={t:'hand'};if(key==='RB'&&oP.run.c==='QB')p.job={t:'lead'}}
  else if(oP.k==='pass'){const rt=oP.r[key];if(key==='QB')p.job={t:'qb'};else if(rt==='fake')p.job={t:'fake'};else if(rt&&rt!=='blk')p.job={t:'route',rt};}
  else if(oP.k==='kneel'){p.job={t:key==='QB'?'kneel':'pblk'}}
  else if(oP.k==='fg'){p.job={t:key==='QB'?'holder':key==='RB'?'kicker':'pblk'}}
  else if(oP.k==='punt'){p.job={t:key==='RB'?'punter':(key==='X'||key==='Z')?'gunner':'pblk'}}
  if(p.job.t==='route'){const R=RT[p.job.rt];const side=(fromW(S,o,pl.los,g.hash,p.x,p.z).L>=0.5||key==='RB'&&oP.f!=='SG'||key==='RB'&&fromW(S,o,pl.los,g.hash,p.x,p.z).L>=0)?1:-1;
   const L0=fromW(S,o,pl.los,g.hash,p.x,p.z);p.pts=R.p.map(q=>{const L=L0.L+q[0]*side,D=L0.D+q[1];const w=toW(S,o,pl.los,g.hash,L,D);return[clamp(w.x,-HW+0.8,HW-0.8),w.z]});p.ri=0;p.job.e=R.e;p.job.side=side}
  if(p.job.t==='carry'){const L0=fromW(S,o,pl.los,g.hash,p.x,p.z);p.pts=oP.run.p.map(q=>{const w=toW(S,o,pl.los,g.hash,q[0]+(oP.run.c==='QB'?0:0),q[1]);return[w.x,w.z]});p.ri=0}
  if(p.job.t==='fake'){const w=toW(S,o,pl.los,g.hash,1.2,-2.5);p.pts=[[w.x,w.z]];p.ri=0}
 }
 if(oP.k==='run'&&oP.run.c==='QB'){byKey.QB.job={t:'carry'};const w=oP.run.p.map(q=>toW(S,o,pl.los,g.hash,q[0],q[1]));byKey.QB.pts=w.map(q=>[q.x,q.z]);byKey.QB.ri=0}
 for(let k=0;k<11;k++){const p=DPp(k),key=DKEYS[k];let a=(dP.a&&dP.a[key])||['rush',D_BASE[key][0]];if(oP.k==='fg')a=['rush',0];if(oP.k==='punt'){a=key==='FS'?['ret']:key==='CBL'?['m','X']:key==='CBR'?['m','Z']:key==='SS'?['z',0,14]:['rush',0]}
  if(a[0]==='rush')p.job={t:'rush',L:a[1]};else if(a[0]==='m')p.job={t:'man',tg:byKey[a[1]]?byKey[a[1]].i:-1};else if(a[0]==='z'){const w=toW(S,o,pl.los,g.hash,a[1],a[2]);p.job={t:'zone',x:clamp(w.x,-HW+1,HW-1),z:w.z,D:a[2]}}else p.job={t:a[0]};
  p.read=0.4+(/^(CB|FS|SS)/.test(key)?0.35:0)+(1-p.r.awr/100)*1.0*(isHum(S,d)?1:[1.3,1,0.8][S.cfg.diff])}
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
function steer(p,tx,tz,sf,arr){const dx=tx-p.x,dz=tz-p.z,d=hyp(dx,dz);if(d<0.05){p.dvx=p.dvz=0;return d}const v=maxSp(p)*(sf==null?1:sf)*(arr&&d<arr?d/arr:1);p.dvx=dx/d*v;p.dvz=dz/d*v;return d}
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
  if(ev.pick&&g.ph==='call')pickPlay(S,c.tm,ev.pick);
  if(ev.tryc&&g.ph==='try'&&c.tm===g.poss)chooseTry(S,ev.tryc);
  if(ev.cont&&g.ph==='half')afterHalf(S)}
 if(g.ph==='half'&&g.phT>9)afterHalf(S);
 assignCtl(S);
 if(g.ph==='call'){if(g.pick[0]&&g.pick[1]&&g.phT>0.25)beginPlay(S);else{g.pc-=DT;if(g.pc<=-5&&S.cfg.net){for(let t=0;t<2;t++)if(!g.pick[t])g.pick[t]=cpuPick(S,t)}}}
 else if(g.ph==='pre'){prePhase(S,IN)}
 else if(g.ph==='live'){g.play.t+=DT;livePhase(S,IN);if(!g.ot&&g.ph==='live'){g.clk=Math.max(0,g.clk-DT)}}
 else if(g.ph==='dead'){physics(S,IN,1);const r=g.play&&g.play.res;if(g.phT>(r&&r.long?2.2:1.6)){if(r&&r.long&&!g.play.rp&&!S.cfg.fast&&!S.cfg.noReplay){g.play.rp=1;g.ph='replay';g.phT=0;evt(S,'replay')}else afterPlay(S)}}
 else if(g.ph==='replay'){let sk=false;for(const c of S.cfg.hum){const i=IN[c.id];if(i&&i.ev&&i.ev.skip)sk=true}if(g.phT>6.5||sk&&g.phT>0.6){g.ph='dead';g.phT=99;afterPlay(S)}}
 else if(g.ph==='try'){/* waiting for 1/2 choice */if(!isHum(S,g.poss)||g.phT>12)chooseTry(S,cpuTry(S))}
 else if(g.ph==='qend'){if(g.phT>2.2)nextQuarter(S)}
 for(const c of S.cfg.hum){const i=IN[c.id];if(i)i.ev={}}
 decorate(S)}
function decorate(S){const B=S.B,g=S.g;for(const p of S.P){p.mk=p.mv?p.mv.k:'';p.mt=p.mv?p.mv.t:0;p.md=p.mv?p.mv.dir:0;p.pre=g.ph==='pre'&&!(g.play&&g.play.k==='ko')&&!p.hIn&&/^(LT|LG|C|RG|RT|DEL|DTL|DTR|DER|TE)$/.test(p.role)?1:0;p.hb=B.st==='held'&&B.c===p.i?1:0;p.big=/^(LT|LG|C|RG|RT|DEL|DTL|DTR|DER)$/.test(p.role)?1:0;p.cele=g.ph==='dead'&&g.play&&g.play.res&&g.play.res.why==='td'&&p.tm===g.play.res.ct?1:0}}
function cpuTry(S){const g=S.g,t=g.poss;const lead=g.sc[t]-g.sc[opp(t)];if(g.ot>=2)return 2;if(g.q>=4&&g.clk<300&&[-2,-5,-10,1,5,-9].includes(lead))return 2;return 1}
function chooseTry(S,n){const g=S.g;if(g.ph!=='try')return;if(g.ot>=2)n=2;g.try=n;g.yl=97;g.down=1;g.togo=100-g.yl;g.hash=0;
 if(n===1){g.pick[g.poss]='fg';g.pick[opp(g.poss)]='c2';beginPlay(S)}else{startCall(S)}}
function assignCtl(S){const g=S.g;for(const c of S.cfg.hum){const t=c.tm;let pid=c.pid;const pl=g.play;if(!pl){c.pid=-1;continue}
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
   if(km.ph==='pow'){km.t+=DT;const u=(km.t/1.25)%2;km.pw=u<1?u:2-u}else if(km.ph==='acc'){km.t+=DT;km.ac=Math.sin(km.t*5.2)*(0.9+km.pw*0.4)}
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
function cpuKick(S){const g=S.g,pl=g.play,km=g.km;const df=[0.8,1,1.15][S.cfg.diff];const human=isHum(S,pl.o);const sk=human?1:df;
 const err=(S.rng()-.5)*2*(0.28/sk);
 if(pl.k==='ko'){km.pw=clamp(0.82+(S.rng()-.5)*0.2,0,1);km.aim=(S.rng()-.5)*0.6;km.ac=err*0.6}
 else if(pl.oP.k==='fg'){const d=100-pl.los+17;const need=fgNeed(d);km.pw=clamp(need+0.06+S.rng()*0.06,0,1);km.aim=0;km.ac=err*(0.5+d/60)*0.9}
 else{km.pw=clamp(0.75+S.rng()*0.22,0,1);km.aim=0;km.ac=err*0.5}
 if(S.force.kick==='good'){S.force.kick=null;km.ac=0;km.aim=0;if(pl.oP.k==='fg')km.pw=Math.max(km.pw,fgNeed(100-pl.los+17)+0.05)}}
function fgNeed(d){for(let pw=0;pw<=1.001;pw+=0.01){const v=14.9+11.6*pw,hv=v*Math.cos(0.66),vy=v*Math.sin(0.66);const t=(d+0.5)/hv;if(0.25+vy*t-G_*t*t/2>4.2)return pw}return 1}
function koJobs(S){const pl=S.g.play;for(let k=0;k<11;k++){const p=S.P[pl.o*11+k];p.job=k===5?{t:'kicker'}:{t:'cover',L:fromW(S,pl.o,pl.los,0,p.x,p.z).L}}
 for(let k=0;k<11;k++){const p=S.P[pl.d*11+k];p.job=p.role==='KR'?{t:'ret'}:{t:'kblk'}}
 kickBall(S,S.P[pl.o*11+5],'ko')}
/* ---------- kicks ---------- */
function kickBall(S,kp,kind){const g=S.g,pl=g.play,km=g.km,A=g.A[pl.o];const B=S.B;const pw=km.pw,ac=km.ac,aim=km.aim;
 let v,ang;if(kind==='ko'){v=21+7*pw;ang=0.78}else if(kind==='punt'){v=18+8.2*pw;ang=0.98}else{v=14.9+11.6*pw;ang=0.66}
 if(pw>0.93)v*=1+(pw-0.93)*0.5;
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
 physics(S,IN,0);if(g.ph!=='live')return;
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
     if(A*B.z<-50.2||S.force.tb){endPlay(S,'tb');return}say(S,'Fielded by #'+best.num+' at the '+ydTxt(S,pl.d,ylOf(S,pl.d,B.z))+'.');return}}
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
function throwBall(S,qb,tgt,pw){const g=S.g,pl=g.play,B=S.B;if(B.st!=='held'||B.c!==qb.i||pl.thrown)return;const A=g.A[pl.o];
 if(A*qb.z-(pl.los-50)>0.3)return;/* past the line */
 const rcv=S.P[tgt];if(!rcv||rcv.tm!==qb.tm)return;pw=clamp(pw,0,1);const v=14+12*pw;
 let tx=rcv.x,tz=rcv.z,T=0;for(let i=0;i<4;i++){const D=hyp(tx-qb.x,tz-qb.z);T=D/v+0.05;const pr=predict(S,rcv,T);tx=pr.x;tz=pr.z}
 const D=hyp(tx-qb.x,tz-qb.z);const hum=!!ctlOf(S,qb);const press=pressure(S,qb);const df=hum?1:[0.8,1,1.15][S.cfg.diff];
 let err=((1-qb.r.thr/100)*D*0.09+press*1.1+(qb.mvRun?0.6:0))/df;if(hum)err*=0.8;
 const ea=S.rng()*PI*2,er=Math.abs(gauss(S))*err*0.6;tx+=Math.cos(ea)*er;tz+=Math.sin(ea)*er;tx=clamp(tx,-HW-2,HW+2);
 B.st='air';B.kind='pass';B.c=-1;B.ox=B.x;B.oy=1.9;B.oz=B.z;B.tx=tx;B.tz=tz;B.ty=1.3;B.T=hyp(tx-qb.x,tz-qb.z)/v+0.05;B.t=0;B.h=G_*B.T*B.T/8;B.tgt=tgt;B.pw=pw;pl.thrown=1;pl.att=1;qb.mv={k:'throw',t:0};
 g.stats[pl.o].att++;evt(S,'throw',{p:tgt});pl.dpiChk=0}
function gauss(S){return (S.rng()+S.rng()+S.rng()-1.5)*1.4}
function predict(S,p,T){/* route-aware prediction */if(p.pts&&p.job&&p.job.t==='route'&&p.ri<p.pts.length){let x=p.x,z=p.z,left=maxSp(p)*0.95*T,i=p.ri;while(left>0&&i<p.pts.length){const q=p.pts[i];const d=hyp(q[0]-x,q[1]-z);if(d>=left){x+=(q[0]-x)/d*left;z+=(q[1]-z)/d*left;left=0}else{x=q[0];z=q[1];left-=d;i++}}
  if(left>0&&p.job.e==='go'&&p.pts.length>1){const a=p.pts[p.pts.length-2],b=p.pts[p.pts.length-1];const d=hyp(b[0]-a[0],b[1]-a[1])||1;x+=(b[0]-a[0])/d*left;z+=(b[1]-a[1])/d*left}return{x:clamp(x,-HW+0.5,HW-0.5),z}}
 return{x:clamp(p.x+p.vx*T,-HW+0.5,HW-0.5),z:p.z+p.vz*T}}
function pressure(S,qb){let m=9;for(let k=0;k<11;k++){const q=S.P[opp(qb.tm)*11+k];if(q.st||q.eng>=0&&q.engN)continue;m=Math.min(m,hyp(q.x-qb.x,q.z-qb.z))}return m<3?(3-m)/3:0}
function checkDPI(S){const g=S.g,pl=g.play,B=S.B;if(pl.pen||pl.dpiChk||B.T-B.t>0.9)return;const r=S.P[B.tgt];if(!r)return;
 for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st)continue;const dd=hyp(q.x-r.x,q.z-r.z);if(dd<(S.force.pen==='dpi'?6:0.62)){pl.dpiChk=1;const hum=!!ctlOf(S,q);const p=S.force.pen==='dpi'?1:hum?0.45:0.06;if(S.rng()<p){S.force.pen=null;flag(S,'dpi',q);pl.dpiSpot={x:r.x,z:r.z}}return}}}
function resolveCatch(S){const g=S.g,pl=g.play,B=S.B;const r=S.P[B.tgt];const bx=B.tx,bz=B.tz;
 const dr=r&&!r.st?hyp(r.x-bx,r.z-bz):99;let bd=null,dd=99;for(let k=0;k<11;k++){const q=S.P[pl.d*11+k];if(q.st&&!(q.mv&&q.mv.k==='dive'))continue;const e=hyp(q.x-bx,q.z-bz);if(e<dd){dd=e;bd=q}}
 const F=S.force.pass;S.force.pass=null;
 const humR=r&&ctlOf(S,r),humD_=bd&&ctlOf(S,bd);const df=[0.8,1,1.15][S.cfg.diff];
 let reach=1.35+(r&&r.mv&&r.mv.k==='dive'?1.3:0);const dreach=1.2+(bd&&bd.mv&&(bd.mv.k==='dive'||bd.mv.k==='swat')?1.0:0);
 let out='inc';
 if(F){out=F}
 else{const recIn=dr<reach,defIn=dd<dreach;
  if(!recIn&&dr<2.7&&!humR&&S.rng()<0.5){r.mv={k:'dive',t:0,dx:(bx-r.x),dz:(bz-r.z)};reach=2.7}
  const recIn2=dr<reach;
  let pc=r?(r.r.cat/100)*0.89:0;if(B.pw>0.8&&hyp(B.ox-bx,B.oz-bz)<9)pc-=0.12;if(r&&r.mv&&r.mv.k==='dive')pc-=0.18;if(humR)pc+=0.05;if(!isHum(S,pl.o))pc*=df;
  let ct=0;if(defIn){ct=(1-dd/dreach)*(bd.r.cov/100)*0.7;if(bd.mv&&bd.mv.k==='swat')ct+=0.35;if(!isHum(S,pl.d))ct*=df}
  const intP=defIn?(dd<dr-0.25?0.42:0.14)*(bd.r.cov/100)*(bd.mv&&bd.mv.k==='swat'?(humD_?1.25:1):1)*(isHum(S,pl.d)?1:df):0;
  if(defIn&&S.rng()<intP)out='int';
  else if(recIn2&&S.rng()<pc-ct)out='catch';
  else out=defIn?'pbu':(recIn2?'drop':'inc')}
 if(out==='catch'&&r){B.st='held';B.c=r.i;B.x=r.x;B.z=r.z;pl.caught=r.i;g.stats[pl.o].cmp++;evt(S,'catch',{p:r.i});pl.catchYl=ylOf(S,pl.o,r.z);if(r.mv&&r.mv.k==='dive'){r.st=0}say(S,pickS(S,['Caught by #'+r.num+'!','#'+r.num+' hauls it in!','Complete to #'+r.num+'.']));return}
 if(out==='int'&&bd){B.st='held';B.c=bd.i;bd.st=0;bd.dn=0;bd.mv=null;pl.int=bd.i;g.stats[pl.o].to++;evt(S,'int',{p:bd.i});say(S,'INTERCEPTED! #'+bd.num+' jumps the route!',1);g.big=1;return}
 B.st='dead';B.y=0.15;B.x=bx;B.z=bz;pl.inc=out;endPlay(S,'inc')}
const pickS=(S,a)=>a[Math.floor(S.rng()*a.length)];
/* ---------- player AI ---------- */
function runMode(S,car){const pl=S.g.play;if(!car)return false;if(car.tm!==pl.o)return true;if(pl.caught>=0&&pl.caught!=null)return true;if(pl.k==='run'&&(pl.hand||pl.oP.run.c==='QB'))return true;if(pl.scr)return true;return false}
function ai(S,p,car){const g=S.g,pl=g.play,B=S.B,o=pl.o,A=g.A[o];const j=p.job;if(!j)return;
 const t=pl.t;const dfac=isHum(S,p.tm)?1:[0.9,1,1.06][S.cfg.diff];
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
   const lag=0.15+(1-p.r.cov/100)*0.9;const rv=r.vx*lag,rz=r.vz*lag;const tx=r.x+r.vx*0.2+(t<0.15?0:0),tz=r.z+r.vz*0.2+A*1.1;/* cushion on the goal side */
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
 if(p.job.e==='go'&&p.pts.length>1){const a=p.pts[p.pts.length-2],b=p.pts[p.pts.length-1];const dl=hyp(b[0]-a[0],b[1]-a[1])||1;let tx=p.x+(b[0]-a[0])/dl*5,tz=p.z+(b[1]-a[1])/dl*5;if(Math.abs(tx)>HW-1.5){tx=Math.sign(tx)*(HW-1.5)}steer(p,tx,tz,1);return}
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
  const D=fromW(S,o,pl.los,g.hash,c.x,c.z).D;let sc=open*1.6+Math.min(D,25)*0.12+(D>=g.togo?1.4:0)-(r.job.rt==='screen'?0:0);if(oP.screen&&r.job.rt==='screen')sc+=t>1.4?6:0;
  if(sc>bs){bs=sc;best=ri;bo=open}}
 const urgency=clamp((t-tMin)/1.7,0,1)+pr*1.1;const need=lerp(2.6,0.2,urgency);
 if(best>=0&&(bo>need||t>4.2||pr>0.75&&bo>0.3)){const r=S.P[best];const D=hyp(r.x-qb.x,r.z-qb.z);const pw=D<10?0.85:D>28?0.45:0.7;throwBall(S,qb,best,pw)}
 else if(pr>0.7&&t>tMin+0.5&&S.rng()<0.2){/* throw it away */const B=S.B,A=g.A[o];const sx=qb.x>0?HW+4:-HW-4;B.st='air';B.kind='pass';B.c=-1;B.ox=B.x;B.oy=1.9;B.oz=B.z;B.tx=sx;B.tz=qb.z+A*8;B.ty=1;B.T=1.1;B.t=0;B.h=2;B.tgt=-1;pl.thrown=1;g.stats[o].att++;evt(S,'throw',{p:-1});say(S,'He throws it away.')}}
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
 let tx=tg.x+tg.vx*0.25,tz=tg.z+tg.vz*0.25+A*(deep?2.2:0.6);
 const ox=tx-j.x,oz=tz-j.z,od=hyp(ox,oz),lim=deep?10:7;if(od>lim){tx=j.x+ox/od*lim;tz=j.z+oz/od*lim}
 steer(p,tx,tz,1,0.4)}
function ballHawk(S,p){const g=S.g,pl=g.play,B=S.B;const rem=Math.max(0.05,B.T-B.t);
 if(!p.react)p.react=pl.t+0.2+(1-p.r.awr/100)*0.5;if(pl.t<p.react&&!(p.job&&p.job.t==='man'&&p.job.tg===B.tgt)){/* keep doing the job */if(p.job.t==='man'){const r=S.P[p.job.tg];if(r)steer(p,r.x,r.z+g.A[pl.o]*0.8,1)}return}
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
 /* CPU moves */const [q,qd]=nearestOpp(S,p);if(q&&qd<2.3&&!p.mv&&p.mvc<=0&&!hc){const ahead=(q.z-p.z)*A>0;const r=S.rng();const rate=[0.02,0.03,0.04][S.cfg.diff];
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
 if(k==='juke'){const f=Math.atan2(p.vx,p.vz)||0;const sp=Math.max(maxSp(p)*0.95,6);const lx=Math.cos(f)*dir,lz=-Math.sin(f)*dir;/* right of travel = (cos f, -sin f) */const fx=Math.sin(f),fz=Math.cos(f);p.vx=lx*sp+fx*sp*0.35;p.vz=lz*sp+fz*sp*0.35;mv.vx=p.vx;mv.vz=p.vz;evt(S,'mv',{p:p.i,m:k})}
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
   if(ev.thr&&pl.k==='pass')pl.thrQ=ev.thr;if(pl.thrQ&&pl.k==='pass'&&S.B.st==='held'&&S.B.c===q.i){const tq=pl.thrQ;pl.thrQ=null;const ri=pl.rcv[tq.r];if(ri!=null)throwBall(S,q,ri,tq.pw)}}}
 for(const p of S.P){
  if(p.st){p.dn-=DT;p.vx*=0.85;p.vz*=0.85;if(p.dn<=0&&g.ph==='live'&&carrier(S)!==p){p.st=0}p.x+=p.vx*DT;p.z+=p.vz*DT;continue}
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
  p.x+=p.vx*DT;p.z+=p.vz*DT;
  const sp=hyp(p.vx,p.vz);if(p.fq!=null&&sp<1){p.f=angLerp(p.f,p.fq,0.15)}else if(sp>0.6)p.f=angLerp(p.f,Math.atan2(p.vx,p.vz),0.25);p.fq=null;
  p.an+=sp*DT*1.7;p.tkc=Math.max(0,p.tkc-DT);for(const k in p.cool){p.cool[k]-=DT;if(p.cool[k]<=0)delete p.cool[k]}}
 if(g.ph==='live')engage(S);
 /* soft collisions */const P=S.P;for(let i=0;i<22;i++){const a=P[i];if(a.st)continue;for(let j=i+1;j<22;j++){const b=P[j];if(b.st)continue;if(a.eng===j||b.eng===i)continue;const dx=b.x-a.x,dz=b.z-a.z;const d2=dx*dx+dz*dz;if(d2>0.5||d2<1e-6)continue;const d=Math.sqrt(d2),push=(0.71-d)*0.5;const nx=dx/d,nz=dz/d;
  const ca=S.B.c===i&&S.B.st==='held',cb=S.B.c===j&&S.B.st==='held';if((ca||cb)&&a.tm!==b.tm)continue;a.x-=nx*push;a.z-=nz*push;b.x+=nx*push;b.z+=nz*push}}}
function angLerp(a,b,t){let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return a+d*t}
function switchD(S,c){const g=S.g,B=S.B;let best=null,bd=1e9;for(let k=0;k<11;k++){const p=S.P[c.tm*11+k];if(p.i===c.pid||p.st&&g.ph==='live')continue;const d=hyp(p.x-B.x,p.z-B.z);if(d<bd){bd=d;best=p}}if(best){c.pid=best.i;c.dpick=best.k;evt(S,'sw',{p:best.i})}}
function engage(S){const g=S.g,pl=g.play;for(const b of S.P){if(b.st||b.eng>=0||b.bt<0)continue;const j=b.job;if(!j)continue;
  const q=S.P[b.bt];if(!q||q.st||q.tm===b.tm||b.cool[q.i]>0)continue;if(S.B.c===q.i&&S.B.st==='held')continue;
  if(hyp(q.x-b.x,q.z-b.z)<1.05){b.eng=q.i;q.engN++;if(q.engN===1){q.eng=b.i;q.sh=0;const df=isHum(S,q.tm)?1:[0.8,1,1.18][S.cfg.diff];const runish=pl.k==='run'||runMode(S,carrier(S));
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
  if(m&&m.k==='juke'&&m.t<0.4)p*=0.45;if(m&&m.k==='spin'&&m.t<0.5)p*=front?0.5:0.7;if(m&&m.k==='stiff'&&m.t<0.55&&front)p*=0.45+(q.r.str-c.r.str)/300;if(dv)p=Math.min(0.95,p+0.25);if(!front)p*=0.92;
  if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown)p=Math.min(0.95,p+0.18);if(q.engN)p*=0.5;if(c.role==='K'||c.role==='P')p=0.95;
  if(!isHum(S,q.tm))p*=[0.85,1,1.1][S.cfg.diff];if(!isHum(S,c.tm))p=Math.min(0.97,p*[1.06,1,0.96][S.cfg.diff]);
  q.tkc=0.75;
  if(S.force.noTackle)p=0;
  if(S.rng()<p){c.st=1;c.dn=9;q.tk=1;evt(S,'tackle',{p:q.i,c:c.i});
   if(c.role==='QB'&&pl.k==='pass'&&!pl.thrown&&ylOf(S,pl.o,c.z)<pl.los&&c.tm===pl.o){pl.sack=q.i}
   endPlay(S,'tackle');return}
  else{pl.misses=(pl.misses||0)+1;q.st=1;q.dn=m&&m.k==='stiff'?1.0:0.4;q.mv=null;evt(S,'miss',{p:q.i,m:m?m.k:''});if(m&&(m.k==='juke'||m.k==='spin'||m.k==='stiff'))say(S,pickS(S,{juke:['What a juke!','He shakes him out of his cleats!'],spin:['Spin move!','He spins out of the tackle!'],stiff:['Stiff arm!','He plants him with the stiff arm!']}[m.k]));c.vx*=0.85;c.vz*=0.85}}}
/* ---------- end of play and rules ---------- */
function endPlay(S,why){const g=S.g,pl=g.play,B=S.B;if(g.ph==='dead')return;const c=carrier(S);
 let x=B.x,z=B.z;if(c){x=c.x;z=c.z;if(why==='tackle'){/* forward progress */const A=g.A[c.tm];z+=A*0.35}}
 if(why==='oob'&&c){x=clamp(x,-HW,HW)}
 pl.res={why,x,z,c:c?c.i:-1,ct:c?c.tm:-1,long:0};g.ph='dead';g.phT=0;g.clkOn=false;evt(S,'whistle',{why});
 if(why==='td'&&c){pl.res.long=1;g.big=1}
 if(why==='tackle'&&c&&g.A[c.tm]*z<-50&&!(pl.k==='ko'||pl.oP.k==='punt'||pl.oP.k==='fg')&&c.tm===pl.o)pl.res.why='safety';
 else if(why==='tackle'&&c&&g.A[c.tm]*z<-50)pl.res.why='tb';
 if(why==='oob'&&c&&g.A[c.tm]*z<-50){pl.res.why=c.tm===pl.o&&pl.k!=='ko'&&pl.oP.k!=='punt'?'safety':'tb'}
 if(pl.res.why==='safety')pl.res.long=1}
function afterPlay(S){const g=S.g,pl=g.play,r=pl.res,o=pl.o,d=pl.d;const st=g.stats;g.big=0;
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
  else if(pl.caught!=null){st[o].py+=yd;say(S,'#'+S.P[pl.caught].num+' '+(yd>=0?'picks up '+yd:'loses '+(-yd))+(Math.abs(yd)===1?' yard.':' yards.'))}
  else if(pl.k!=='kneel'){st[o].ry+=yd;if(r.c>=0)say(S,'#'+S.P[r.c].num+(yd>0?' runs for '+yd:yd===0?' is stopped for no gain':' is dropped for a loss of '+(-yd))+(Math.abs(yd)===1?' yard.':yd===0?'.':' yards.'))}}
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
function logoDraw(x,T,cx,cy,R){/* original logos from simple shapes + letters */const sh=T.lg[0],L=T.lg[1];x.save();x.translate(cx,cy);x.lineJoin='round';
 const path=()=>{x.beginPath();if(sh==='circle'||sh==='round'){x.arc(0,0,R,0,PI*2)}else if(sh==='shield'){x.moveTo(-R*.85,-R*.85);x.lineTo(R*.85,-R*.85);x.lineTo(R*.85,R*.1);x.quadraticCurveTo(R*.8,R*.75,0,R);x.quadraticCurveTo(-R*.8,R*.75,-R*.85,R*.1);x.closePath()}else if(sh==='diamond'){x.moveTo(0,-R);x.lineTo(R,0);x.lineTo(0,R);x.lineTo(-R,0);x.closePath()}else if(sh==='oval'){x.ellipse(0,0,R*1.1,R*.78,0,0,PI*2)}else if(sh==='star'){for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?R*.5:R;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()}else if(sh==='wing'){x.moveTo(-R,R*.4);x.quadraticCurveTo(-R*.2,-R*1.1,R,-R*.6);x.quadraticCurveTo(R*.4,R*.1,R*.6,R*.7);x.closePath()}else if(sh==='paw'){x.arc(0,R*.25,R*.6,0,PI*2);x.moveTo(-R*.55+R*.28,-R*.45);x.arc(-R*.55,-R*.45,R*.28,0,PI*2);x.moveTo(R*.55+R*.28,-R*.45);x.arc(R*.55,-R*.45,R*.28,0,PI*2);x.moveTo(R*.28,-R*.8);x.arc(0,-R*.8,R*.28,0,PI*2)}else if(sh==='spear'){x.moveTo(0,-R);x.lineTo(R*.45,-R*.2);x.lineTo(R*.15,-R*.2);x.lineTo(R*.15,R);x.lineTo(-R*.15,R);x.lineTo(-R*.15,-R*.2);x.lineTo(-R*.45,-R*.2);x.closePath()}else if(sh==='check'){x.moveTo(-R,-R*.2);x.lineTo(-R*.35,R*.8);x.lineTo(R,-R*.8);x.lineTo(R*.6,-R);x.lineTo(-R*.35,R*.3);x.lineTo(-R*.65,-R*.45);x.closePath()}else{x.rect(-R*.9,-R*.9,R*1.8,R*1.8)}};
 path();x.fillStyle=T.p;x.fill();x.lineWidth=R*.14;x.strokeStyle=T.s;x.stroke();
 if(sh!=='paw'&&sh!=='check'&&sh!=='spear'){x.fillStyle=T.s;x.strokeStyle=T.p;x.font='900 '+Math.round(R*(L.length>1?0.95:1.25))+'px "Baloo 2",Nunito,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=R*.12;x.strokeText(L,0,R*.08);x.fillText(L,0,R*.08)}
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
  for(let i=0;i<22;i++){const p=P[i],m=PM[i];if(!p)continue;if(m.num!==p.num){m.num=p.num;const mt=numTex(p.tm,p.num);m.nF.material=mt;m.nB.material=mt}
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
   if(mk==='juke'){m.body.rotation.z=(p.md||1)*0.35}else m.body.rotation.z*=0.8}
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
  else{const off=view.side===o;
   if(g.ph==='live'&&car&&(pl.res||runMode2(pl,car))){const Ac=g.A[car.tm];const vx=car.vx||0,vz=car.vz||0;const back=off||car.tm===view.side?11:14;p=new V(car.x*0.85-vx*0.15,off||car.tm===view.side?6.2:9,car.z-Ac*back-vz*0.25);l=new V(car.x,1.2,car.z+Ac*7);k=0.1}
   else if(g.ph==='live'&&B&&B.st==='air'&&B.kind==='pass'){const Av=off?A:-A;p=new V(lerp(hx,B.tx,0.4),off?7:10,lerp(losZ-Av*12,B.tz-Av*16,0.45));l=new V(B.x,1,lerp(B.z,B.tz,0.6));k=0.06}
   else if(g.ph==='dead'&&pl.res){const Av=off?A:-A;p=new V(pl.res.x*0.7,8,pl.res.z-Av*13);l=new V(pl.res.x,0.5,pl.res.z+Av*4);k=0.04}
   else if(off){/* Madden-style: low behind the backfield */const qb=P[o*11]||{x:hx,z:losZ};const qd=Math.max(0,A*(losZ-qb.z));p=new V(qb.x*0.5+hx*0.5,7.4,losZ-A*(13+qd*0.6));l=new V(hx,0,losZ+A*13);k=0.07}
   else{/* defense: wider, higher, from behind the defense */p=new V(hx,12,losZ+A*19);l=new V(hx,0,losZ-A*5);k=0.08}}
  if(view.snapCam){cam.p.copy(p);cam.l.copy(l);view.snapCam=0}else{const kk=1-Math.pow(1-k,dt*60);cam.p.lerp(p,kk);cam.l.lerp(l,kk)}
  CAM.position.copy(cam.p);CAM.lookAt(cam.l)}
 const proj=new V();function toScreen(x,y,z){proj.set(x,y,z).project(CAM);return{x:(proj.x+1)/2*(cv.clientWidth||innerWidth),y:(1-proj.y)/2*(cv.clientHeight||innerHeight),on:proj.z<1}}
 function render(){postVis();R.render(SC,CAM)}
 function dispose(){try{SC.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}catch(e){}try{R.dispose();R.forceContextLoss()}catch(e){}}
 return{update,render,resize,toScreen,dispose,R,SC,CAM,TM}}
function runMode2(pl,car){if(!car)return false;if(car.tm!==pl.o)return true;if(pl.caught!=null&&pl.caught>=0)return true;if(pl.k==='run'&&pl.hand)return true;if(pl.scr)return true;if(pl.k==='run'&&pl.t>0.7)return true;return false}
function fmtClk(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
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
.srTop{position:absolute;right:10px;top:10px;display:flex;gap:6px}
.srTop button{min-height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.92);color:#1d2433;font:900 13px Nunito;padding:0 11px}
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
.srTeam{border:3px solid transparent;border-radius:12px;padding:5px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:900 11px/1.1 Nunito;text-align:center;min-height:64px}.srTeam img{width:28px;height:28px}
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
  if(pp.k==='pass'){Object.keys(pp.r).forEach(k=>{const rt=pp.r[k];const p0=P[k];if(!rt||rt==='blk'){if(k==='RB'||k==='TE')s+=`<line x1="${px(p0[0])}" y1="${py(p0[1])}" x2="${px(p0[0]*0.7)}" y2="${py(p0[1]+1.6)}" stroke="#bbb" stroke-width="2"/>`;return}if(rt==='fake'){s+=arrow([p0,[1.2,-2.5]],'#bbb',1);return}const R=RT[rt];const side=(p0[0]>=0.5||k==='RB'&&p0[0]>=0)?1:-1;const pts=[p0].concat(R.p.map(q=>[clamp(p0[0]+q[0]*side,-24,24),Math.min(p0[1]+q[1],21)]));s+=arrow(pts,RC[k]||'#fff')});
   const qd=pp.f==='SG'?-5-(pp.drop||0)*0.4:-1.4-(pp.drop||0)*1.15;if(pp.boot)s+=arrow([[0,-1.3],[1,-2.6],[6.5,-6]],'#9e9e9e',1);else if(pp.drop)s+=`<line x1="${px(0)}" x2="${px(0)}" y1="${py(FORMS[pp.f].QB[1])}" y2="${py(qd)}" stroke="#9e9e9e" stroke-width="1.5" stroke-dasharray="2 2"/>`}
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
 return{whistle(){const a=ok();if(!a)return;const o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='sine';o.frequency.value=2900;l.frequency.value=38;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);const t=a.currentTime;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.06,t+0.03);g.gain.setValueAtTime(0.06,t+0.32);g.gain.exponentialRampToValueAtTime(0.0001,t+0.42);o.connect(g);g.connect(a.destination);o.start(t);l.start(t);o.stop(t+0.5);l.stop(t+0.5)},
  roar(big){noise(big?3.2:1.4,700,0.6,big?0.22:0.08);if(big)noise(2.6,1500,0.8,0.08,0.2)},hit(){noise(0.18,180,1.2,0.25)},kick(){tone(140,0.12,'triangle',0.3,0,70);noise(0.08,900,1,0.15)},
  drum(t0){tone(90,0.12,'triangle',0.18,t0,60);noise(0.05,3200,1.5,0.06,t0+0.24)},horn(){[0,0.18,0.36].forEach((d,i)=>tone([392,494,587][i],0.5,'sawtooth',0.05,d))},
  setMute(m){mute=m},get mute(){return mute},ctx:()=>ac}}
/* ---------- the game shell ---------- */
let SRV_LIVE=null;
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
 const kill=()=>{run=false;cancelAnimationFrame(raf);offs.forEach(f=>{try{f()}catch(e){}});offs.length=0;try{view&&view.dispose()}catch(e){}view=null;try{if(window.GBX&&GBX.gm==='fb')GBX.gm=''}catch(e){}try{speechSynthesis.cancel()}catch(e){}try{NET&&NET.close&&NET.close()}catch(e){}SRV_LIVE=null;window.__srvTest=null};
 const UI=srvOverlay('Saturday Rivals',kill);SRV_LIVE={kill,UI,api:null};
 const st=document.createElement('style');st.textContent=CSS;UI.o.appendChild(st);
 const H=document.createElement('div');H.id='srv';UI.hud.appendChild(H);
 const AU=mkAudio();AU.setMute(!!SRV_PREF.mute);
 const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
 let NET=null;
 const start=()=>{try{UI.ld.remove()}catch(e){}if(opts.net){NET=srvNetStart(api,opts.net);return}if(opts.auto){newGame(Object.assign({t:[SRV_PREF.t||0,SRV_PREF.o!=null?SRV_PREF.o:1],qlen:(SRV_PREF.q||4)*60,diff:SRV_PREF.d!=null?SRV_PREF.d:1},opts.auto));return}setupMenu()};
 /* ---------- HUD skeleton ---------- */
 H.innerHTML=`<div class="srBug" id="srBug" style="display:none"></div><div class="srPc" id="srPc"></div><div class="srTop" id="srTop"><button id="srSnd"></button><button id="srHelp">Controls</button></div>
 <div class="srBan" id="srBan"></div><div class="srTick" id="srTick"></div><div class="srKm" id="srKm"><div class="lb" id="srKmL"></div><div class="bar"><div class="pw" id="srKmP"></div></div><div class="acc"><div class="nd" id="srKmA"></div></div></div>
 <div class="srHint" id="srHint" style="display:none"></div><div id="srRep" style="display:none;position:absolute;left:50%;top:66px;transform:translateX(-50%);background:#c62828;color:#fff;font:900 14px Nunito;letter-spacing:3px;padding:4px 12px;border-radius:8px">INSTANT REPLAY</div><div class="srSta" id="srSta"><i></i></div><div id="srRcvs"></div>
 <div class="srPad" id="srPad"><i></i></div><div class="srBtns" id="srBtns"></div><div id="srPanel"></div>`;
 const $=id=>H.querySelector('#'+id);
 const sndB=$('srSnd');const paintSnd=()=>{sndB.textContent=AU.mute?'Sound: off':'Sound: on'};paintSnd();sndB.onclick=e=>{e.stopPropagation();AU.setMute(!AU.mute);SRV_PREF.mute=AU.mute;savePref();paintSnd();if(AU.mute)try{speechSynthesis.cancel()}catch(x){}};
 $('srHelp').onclick=e=>{e.stopPropagation();showHelp()};
 const panel=$('srPanel');let panelKey='';
 const closePanel=()=>{panel.innerHTML='';panelKey=''};
 /* ---------- setup menu ---------- */
 function setupMenu(){const P=SRV_PREF;let my=P.t!=null?P.t:0,op=P.o!=null?P.o:1,q=P.q||4,d=P.d!=null?P.d:1;if(op===my)op=(my+1)%TEAMS.length;
  let lobN=0;try{const L=window.gbLob&&gbLob();if(L&&L.on)lobN=L.peers.length}catch(e){}
  const paint=()=>{const tb=(sel,dk)=>TEAMS.map((T,i)=>`<button class="srTeam${i===sel?' sel':''}" data-${dk}="${i}" style="background:linear-gradient(160deg,${T.p},${shade(T.p,-30)})">${logoSVG(T,40)}<span>${esc(T.c)}</span><small>${esc(T.n)}</small></button>`).join('');
   panel.innerHTML=`<div class="srPan" id="srMenu"><div class="srBox" style="max-width:860px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1"><h2>Saturday Rivals</h2><div style="font:700 12.5px Nunito;opacity:.85">College football. Pick your program and your rival.</div></div><button class="srBtn" id="srGo" style="background:#2e9d4f;min-height:44px">Kick off</button></div>
    <div class="srScroll"><div style="font:900 14px Nunito;margin:2px 0 6px">Your team: <span style="color:${TEAMS[my].p}">${esc(tName(TEAMS[my]))}</span></div><div class="srTeams">${tb(my,'my')}</div>
    <div style="font:900 14px Nunito;margin:12px 0 6px">Opponent: <span style="color:${TEAMS[op].p}">${esc(tName(TEAMS[op]))}</span></div><div class="srTeams">${tb(op,'op')}</div>
    <div class="srOpt">Quarter length: ${[2,4,6,8].map(v=>`<button data-q="${v}" class="${v===q?'on':''}">${v} min</button>`).join('')}</div>
    <div class="srOpt">Difficulty: ${['Easy','Normal','Hard'].map((v,i)=>`<button data-d="${i}" class="${i===d?'on':''}">${v}</button>`).join('')}</div>
    <div class="srOpt srNetRow">Play a friend online: <button id="srHost" style="background:#1f3b73;color:#fff">Host a match</button><span style="color:#5a6274">or</span><input id="srJoinC" maxlength="4" placeholder="CODE" autocomplete="off" spellcheck="false"><button id="srJoin" style="background:#2e9d4f;color:#fff">Join</button></div>
    ${lobN?`<div style="font:800 12.5px Nunito;color:#1f3b73">${lobN} friend${lobN>1?'s are':' is'} in your party lobby. Host a match and they get an invite.</div>`:''}
    <div style="font:700 12px Nunito;color:#5a6274;margin-top:4px">All programs, colours and logos are made up for this game. Bowl season (Frosted Pastry Bowl, Cheddar Crunch Bowl) is coming later.</div></div></div></div>`;
   panel.querySelectorAll('[data-my]').forEach(b=>b.onclick=()=>{my=+b.dataset.my;if(op===my)op=(my+1)%TEAMS.length;paint()});
   panel.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{op=+b.dataset.op;if(op===my)my=(op+1)%TEAMS.length;paint()});
   panel.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=+b.dataset.q;paint()});panel.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d=+b.dataset.d;paint()});
   $('srGo').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();newGame({t:[my,op],qlen:q*60,diff:d})}
   $('srHost').onclick=()=>{Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:1,t:[my,op],q})};
   const jc=$('srJoinC');jc.oninput=()=>{jc.value=jc.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
   $('srJoin').onclick=()=>{const c=jc.value.trim();if(c.length<4){jc.focus();jc.style.outline='3px solid #e53935';return}Object.assign(SRV_PREF,{t:my,o:op,q,d});savePref();closePanel();NET=srvNetStart(api,{host:0,code:c,t:[my,op],q})}};
  paint();panelKey='menu'}
 /* ---------- game ---------- */
 const IN={};let me={id:'me',tm:0,pid:-1,dpick:5};let viewSide=0;let cpuOnly=false;let speed=1;
 const VS={me:-1,side:0,replay:null,hype:0,snapCam:1,kicker:0,rA:0};
 function newGame(cfg){closePanel();if(view){view.dispose();view=null;/* a lost WebGL context cannot be reused: give the new renderer a fresh canvas */const nc=UI.cv.cloneNode(false);UI.cv.replaceWith(nc);UI.cv=nc}
  cpuOnly=!!cfg.cpuOnly;me={id:'me',tm:cfg.meTm||0,pid:-1,dpick:5};let hum=cpuOnly?[]:[me];
  /* online: the host also simulates the friend's team; the friend keeps a shadow sim that snapshots are written into */
  if(cfg.peer)hum=[me,{id:'peer',tm:1-me.tm,pid:-1,dpick:5}];if(cfg.shadow)hum=[{id:'host',tm:1-me.tm,pid:-1,dpick:5},me];
  S=newSim({t:cfg.t,qlen:cfg.qlen||240,diff:cfg.diff!=null?cfg.diff:1,hum,seed:cfg.seed,fast:0,net:cfg.peer||cfg.shadow?1:0});IN.me={mx:0,mz:0,spr:0,ax:0,ev:{}};if(cfg.peer)IN.peer={mx:0,mz:0,spr:0,ax:0,ev:{}};else delete IN.peer;
  view=mkView(UI.cv,{t:cfg.t});VS.snapCam=1;$('srBug').style.display='flex';replayBuf.length=0;lastCm=-1;
  try{window.__srvTest&&(window.__srvTest.S=S)}catch(e){}
  if(!cfg.shadow)say(S,'Welcome to '+tName(TEAMS[cfg.t[0]])+' against '+tName(TEAMS[cfg.t[1]])+'. '+team(S,1).c+' kicks off.');
  if(!raf)loop()}
 /* ---------- input ---------- */
 const KEY={};let thrHold=null;
 const kmap=e=>{const k=e.key.toLowerCase();return k};
 const isGameKey=k=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','b','x','q','e','f','1','2','3','4','5','enter','tab'].includes(k);
 on(window,'keydown',e=>{if(!document.getElementById('axO')||!S)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=kmap(e);if(!isGameKey(k))return;e.preventDefault();e.stopImmediatePropagation();if(KEY[k])return;KEY[k]=1;press(k)},true);
 on(window,'keyup',e=>{const k=kmap(e);if(!KEY[k])return;KEY[k]=0;if('12345'.includes(k)&&k.length===1)release(+k-1)},true);
 on(window,'blur',()=>{for(const k in KEY)KEY[k]=0});
 const ev=()=>IN.me?IN.me.ev:{};
 function press(k){const g=S.g;const E=ev();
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
  IN.me.mx=rx*sx+f.x*sy;IN.me.mz=rz*sx+f.z*sy;IN.me.ax=sx;IN.me.spr=KEY.shift||sprHeld||(gp&&gp.spr)?1:0}
 let tmpV=null;
 /* ---------- loop ---------- */
 let last=performance.now(),acc=0,lastCm=-1,banT=0,tickT=0,repFrame=0;const replayBuf=[];let recT=0;
 function loop(){raf=requestAnimationFrame(tick)}
 function tick(now){if(!run)return;raf=requestAnimationFrame(tick);const dt=Math.min(0.25,(now-last)/1000);last=now;if(!S||!view)return;
  pollInput();
  if(api.manual){}else if(NET&&NET.client){NET.frame(dt)}else{acc+=dt*speed;let n=0;const cap=Math.max(16,speed*2);while(acc>=DT&&n<cap){step(S,IN);acc-=DT;n++;handleEv(S.ev);if(NET&&NET.afterStep)NET.afterStep(S.ev);S.ev.length=0;if(!S)break}if(n>=cap)acc=0}
  const st=NET&&NET.client?NET.view():S;draw(st,dt)}
 function draw(st,dt){const g=st.g;me.pid=st.mePid!=null?st.mePid:me.pid;
  VS.me=cpuOnly?-1:me.pid;VS.side=cpuOnly?(g.play?g.play.o:0):me.tm;VS.kicker=g.km&&g.play&&g.play.o===me.tm&&!cpuOnly;
  VS.hype=Math.max(0,VS.hype-dt);
  /* replay recording */if(g.ph==='live'||g.ph==='dead'&&g.phT<1.5){recT+=dt;if(recT>=0.05){recT=0;replayBuf.push(snapFrame(st));if(replayBuf.length>170)replayBuf.shift()}}
  if(g.ph==='pre'&&replayBuf.length&&g.phT<0.2){replayBuf.length=0}
  let vs=st;if(g.ph==='replay'&&replayBuf.length){if(!VS.replay){const r=g.play&&g.play.res;VS.replay={t:0,cx:r?r.x:0,cz:r?r.z:0};VS.rA=Math.random()*6;repFrame=Math.max(0,replayBuf.length-120)}VS.replay.t+=dt;repFrame=Math.min(replayBuf.length-1,repFrame+dt*20*0.8);const fr=replayBuf[Math.floor(repFrame)];vs={g,P:fr.P,B:fr.B};const c=fr.B.c>=0?fr.P[fr.B.c]:fr.B;VS.replay.cx=lerp(VS.replay.cx,c.x,0.08);VS.replay.cz=lerp(VS.replay.cz,c.z,0.08)}else if(VS.replay){VS.replay=null;VS.snapCam=1}
  view.update(vs,dt,VS);hud(st,dt);view.render()}
 function snapFrame(st){return{P:st.P.map(p=>({x:p.x,z:p.z,f:p.f,st:p.st,mk:p.mk,mt:p.mt,md:p.md,an:p.an,vx:p.vx,vz:p.vz,hb:p.hb,num:p.num,tm:p.tm,pre:p.pre,cele:p.cele,big:p.big})),B:Object.assign({},st.B)}}
 /* ---------- events -> sound, banners, ticker ---------- */
 function banner(t,sub,col,ms){const b=$('srBan');b.innerHTML=esc(t)+(sub?'<small>'+esc(sub)+'</small>':'');b.style.color=col||'#fff';b.classList.add('on');banT=ms||1800}
 function handleEv(E){for(const e of E){switch(e.k){
  case 'whistle':AU.whistle();break;case 'snap':AU.hit();break;case 'hit':if(Math.random()<0.25)AU.hit();break;case 'tackle':AU.hit();if(S.g.play&&S.g.play.k!=='kneel')AU.roar(0);break;case 'kick':AU.kick();break;
  case 'catch':AU.roar(0);break;case 'int':banner('INTERCEPTION','','#ff8a80');AU.roar(1);VS.hype=3;break;case 'sack':banner('SACK','','#ffd54f',1400);AU.roar(1);break;
  case 'score':{const T=TEAMS[S.cfg.t[e.t]];if(e.pts===6)banner('TOUCHDOWN',tName(T),T.s==='#ffffff'||T.s==='#111111'?'#ffe14d':T.s,2400);else if(e.pts===3)banner('FIELD GOAL IS GOOD','',  '#ffe14d');else banner('SAFETY','','#ffd54f');AU.roar(1);AU.horn();VS.hype=4;break}
  case 'fgMiss':banner('NO GOOD','','#ff8a80');break;case 'fd':if(S.g.ph!=='replay')banner('FIRST DOWN','','#ffe14d',1100);break;
  case 'flag':banner('FLAG',PEN[e.c][0],'#ffe600',1600);break;case 'qend':banner(S.g.q===2?'HALFTIME':S.g.q>=4?'END OF REGULATION':'END OF Q'+S.g.q,'','#fff',2000);break;
  case 'ot':banner('OVERTIME',S.g.ot>1?'Round '+S.g.ot:'Ball at the 25','#ffe14d',2200);break;case 'end':AU.horn();break;case 'replay':banner('REPLAY','','#9ad0ff',1200);break;
  case 'cm':ticker(e.s,e.big);break}}}
 const tick_=$('srTick');function ticker(s,big){try{const L=api.cmLog;L.push(s);if(L.length>400)L.shift()}catch(e){}tick_.innerHTML='<i>'+(big?'BIG PLAY':'ON AIR')+'</i>'+esc(s);tick_.classList.add('on');tickT=4.2;speak(s,big)}
 let lastSpeak=0;function speak(s,big){if(AU.mute||!SRV_PREF.voice||!window.speechSynthesis)return;const n=performance.now();if(!big&&n-lastSpeak<2500)return;lastSpeak=n;try{if(big)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.replace(/#/g,'number '));u.rate=1.12;u.pitch=0.95;u.volume=0.9;speechSynthesis.speak(u)}catch(e){}}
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
  for(let i=0;i<5;i++){const b=rcvEls[i];const p=showR&&rl[i]!=null?st.P[rl[i]]:null;if(!p){b.style.display='none';continue}const s=view.toScreen(p.x,2.9,p.z);if(!s.on){b.style.display='none';continue}b.style.display='flex';b.style.left=s.x+'px';b.style.top=s.y+'px';b.textContent=String(i+1);
   let sep=99;for(let j=0;j<11;j++){const q=st.P[pl.d*11+j];if(q.st)continue;sep=Math.min(sep,hyp(q.x-p.x,q.z-p.z))}b.className='srRcv '+(sep>3?'open':sep>1.6?'cov':'tight');b.style.transform=thrHold&&thrHold.r===i?'scale(1.25)':''}
  /* kick meter */const km=g.km;const kmE=$('srKm');if(km&&km.hum&&g.ph==='pre'&&pl.o===me.tm&&!cpuOnly&&km.ph!=='go'){kmE.style.display='block';$('srKmP').style.width=(km.pw*100)+'%';$('srKmA').style.left=(50+clamp(km.ac,-1,1)*50)+'%';$('srKmL').textContent=km.ph==='aim'?(touch?'Aim with the stick, then tap KICK':'Aim with A / D, then press Space'):km.ph==='pow'?'Set the POWER':'Set the ACCURACY (stop in the green)'}else kmE.style.display='none';
  /* stamina */const sta=$('srSta');const mp=me.pid>=0&&!cpuOnly?st.P[me.pid]:null;if(mp&&g.ph==='live'&&mp.stam!=null&&mp.stam<0.99){const s=view.toScreen(mp.x,-0.2,mp.z);sta.style.display='block';sta.style.left=s.x+'px';sta.style.top=(s.y+14)+'px';sta.firstChild.style.width=(mp.stam*100)+'%'}else sta.style.display='none';
  $('srRep').style.display=g.ph==='replay'?'block':'none';
  /* context controls */ctx(st);
  panels(st)}
 function ballOn(t,yl,g){yl=Math.round(yl);if(yl===50)return 'Ball on the 50';return 'Ball on '+(yl<50?TEAMS[S.cfg.t[t]].a+' ':TEAMS[S.cfg.t[1-t]].a+' ')+(yl<50?yl:100-yl)}
 function ctx(st){const g=st.g,pl=g.play||{};const mp=me.pid>=0?st.P[me.pid]:null;let L=[],hint='';
  if(cpuOnly||panelKey){L=[]}
  else if(g.ph==='replay'){L=['skip:SKIP'];hint='<b>Space</b> skip replay'}
  else if(g.ph==='pre'){if(g.km&&g.km.hum&&pl.o===me.tm){L=['kick:KICK'];hint='<b>A/D</b> aim &middot; <b>Space</b> power, then accuracy'}else if(pl.o===me.tm&&pl.k!=='ko'){L=['snap:SNAP'];hint='<b>Space</b> snap the ball'}else if(pl.k!=='ko'){L=['sw:SWITCH'];hint='<b>WASD</b> move your defender &middot; <b>B</b> switch &middot; stay behind the line!'}}
  else if(g.ph==='live'&&mp){const car=st.B.st==='held'&&st.B.c===mp.i;
   if(car&&mp.role==='QB'&&pl.k==='pass'&&!pl.thrown&&!pl.scr){L=['spr:SPRINT'];hint='<b>1-5</b> or tap an icon to throw (hold = bullet, tap = lob) &middot; <b>WASD</b> scramble'}
   else if(car){L=['spr:SPRINT','juke:JUKE','spin:SPIN','stiff:STIFF ARM','dive:DIVE'];hint='<b>Shift</b> sprint &middot; <b>Q/E</b> juke &middot; <b>Space</b> spin &middot; <b>F</b> stiff arm &middot; <b>X</b> dive'}
   else if(mp.tm!==(pl.o)||st.B.st==='held'&&st.P[st.B.c]&&st.P[st.B.c].tm!==mp.tm){L=['spr:SPRINT','sw:SWITCH','dive:TACKLE'];if(st.B.st==='air')L.push('spin:SWAT');hint='<b>Shift</b> sprint &middot; <b>B</b> switch &middot; <b>X</b> dive tackle'+(st.B.st==='air'?' &middot; <b>Space</b> swat':'')}
   else{L=['spr:SPRINT','dive:DIVE'];hint='<b>X</b> diving catch'}}
  if(touch)setBtns(L);else{const h=$('srHint');if(hint&&!panelKey){h.style.display='block';h.innerHTML=hint}else h.style.display='none'}
  btns.style.display=touch&&!panelKey?'grid':'none';pad.style.display=touch&&!panelKey?'block':'none'}
 /* ---------- panels: playbook, try choice, halftime, final ---------- */
 let pbTab='all',pbPick=null;
 function panels(st){const g=st.g;let want='';
  if(cpuOnly){want=g.ph==='end'?'end':''}
  else if(g.ph==='call'&&!(st.picked&&st.picked[me.tm])&&!(NET&&NET.lp===g.cn)&&!(S&&!NET&&g.pick[me.tm]))want='pb'+(g.poss===me.tm?'o':'d')+g.down+'-'+g.try;
  else if(g.ph==='call')want='wait';
  else if(g.ph==='try'&&g.poss===me.tm)want='try';else if(g.ph==='half')want='half';else if(g.ph==='end')want='end';
  if(want==='wait'){const w=panel.querySelector('#srWaitC');if(w)w.textContent='('+Math.max(0,Math.ceil(g.pc+5))+')'}
  if(panelKey==='menu'||panelKey==='help')return;if(want===panelKey)return;panelKey=want;if(!want){panel.innerHTML='';return}
  if(want==='wait'){panel.innerHTML=`<div style="position:absolute;left:50%;top:70px;transform:translateX(-50%);background:rgba(10,14,28,.85);border-radius:12px;padding:8px 16px;font:900 15px Nunito;white-space:nowrap">Waiting for ${NET&&NET.peerName?esc(NET.peerName):'the other coach'} to pick a play <span id="srWaitC"></span></div>`;return}
  if(want.startsWith('pb'))return playbook(st,g.poss===me.tm);
  if(want==='try'){panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:420px"><div class="srHd" style="background:#1f3b73"><h2>Touchdown! Now the try.</h2></div><div class="srScroll" style="display:flex;flex-direction:column;gap:8px"><button class="srBtn" id="srT1" style="background:#2e9d4f">Kick the extra point (1)</button><button class="srBtn" id="srT2" style="background:#c62828"${g.ot>=2?'':''}>Go for two (2)</button>${g.ot>=2?'<div style="font:700 12px Nunito;color:#5a6274">Overtime rule: you must go for two.</div>':''}</div></div></div>`;
   const t1=$('srT1');if(g.ot>=2){t1.disabled=true;t1.style.opacity=.4}t1.onclick=()=>{ev().tryc=1};$('srT2').onclick=()=>{ev().tryc=2};return}
  if(want==='half'){panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:560px"><div class="srHd" style="background:#1f3b73"><h2 style="flex:1">Halftime</h2><button class="srBtn" id="srCont" style="background:#2e9d4f;min-height:40px">Start 2nd half</button></div><div class="srScroll">${statTable(st)}<div style="font:700 12.5px Nunito;color:#5a6274;margin-top:6px">The band takes the field. Second half starts in a few seconds.</div></div></div></div>`;$('srCont').onclick=()=>{ev().cont=1};return}
  if(want==='end'){const w=g.res?g.res.w:-1;const T=w>=0?TEAMS[S.cfg.t[w]]:null;const mine=w===me.tm;
   panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:600px"><div class="srHd" style="background:${T?T.p:'#333'}"><div style="flex:1"><h2>${T?esc(tName(T))+' win!':'It ends in a tie'}</h2><div style="font:800 13px Nunito;opacity:.9">${cpuOnly?'Final':mine?'Great game, coach.':w<0?'':'Tough loss. Run it back?'}</div></div></div>
   <div class="srScroll"><div style="display:flex;justify-content:center;align-items:center;gap:18px;font:900 40px 'Baloo 2',Nunito">${logoSVG(TEAMS[S.cfg.t[0]],56)}<span>${g.sc[0]} - ${g.sc[1]}</span>${logoSVG(TEAMS[S.cfg.t[1]],56)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px"><button class="srBtn" id="srRe" style="background:#2e9d4f;flex:1">${NET?(NET.rm[0]?'Waiting for '+esc(NET.peerName||'your friend')+'...':NET.rm[1]?'Accept rematch':'Rematch'):'Play again'}</button>${NET?'':'<button class="srBtn" id="srNew" style="flex:1">New teams</button>'}<button class="srBtn" id="srEx" style="background:#6b7280;flex:1">Exit</button></div>${statTable(st)}</div></div></div>`;
   $('srRe').onclick=()=>{if(NET&&NET.rematch){NET.rematch();return}newGame({t:S.cfg.t.slice(),qlen:S.cfg.qlen,diff:S.cfg.diff})};const nb=$('srNew');if(nb)nb.onclick=()=>{panelKey='';S=null;setupMenu()};$('srEx').onclick=()=>UI.x.click();return}}
 function statTable(st){const s=st.g.stats;const row=(n,a,b)=>`<tr><td style="text-align:right;padding:3px 10px;font-weight:900">${a}</td><td style="text-align:center;color:#5a6274;padding:3px 8px">${n}</td><td style="padding:3px 10px;font-weight:900">${b}</td></tr>`;const T0=TEAMS[S.cfg.t[0]],T1=TEAMS[S.cfg.t[1]];
  const q=i=>s[i].pts.map((v,j)=>j<4||st.g.ot>0?v:null).filter(v=>v!=null).join(' &middot; ');
  return `<table style="margin:8px auto 0;border-collapse:collapse;font:700 14px Nunito"><tr><td style="text-align:right;padding:3px 10px;color:${T0.p};font-weight:900">${T0.a}</td><td></td><td style="padding:3px 10px;color:${T1.p};font-weight:900">${T1.a}</td></tr>${row('By quarter',q(0),q(1))}${row('Passing yards',s[0].py,s[1].py)}${row('Completions',s[0].cmp+'/'+s[0].att,s[1].cmp+'/'+s[1].att)}${row('Rushing yards',s[0].ry,s[1].ry)}${row('First downs',s[0].fd,s[1].fd)}${row('Turnovers',s[0].to,s[1].to)}${row('Sacks',s[0].skD||0,s[1].skD||0)}${row('Penalties',s[0].pen,s[1].pen)}</table>`}
 function playbook(st,off){const g=st.g;const T=TEAMS[S.cfg.t[me.tm]];const list=off?PLAYS_O.filter(p=>legalO(S,p.id)&&!(g.try&&(p.k==='fg'||p.k==='kneel'))):PLAYS_D;
  const tabs=off?[['all','All'],['run','Run'],['pass','Pass'],['st','Special']]:[['all','All']];
  const sel=p=>pbTab==='all'||pbTab==='st'&&(p.k==='fg'||p.k==='punt'||p.k==='kneel')||p.k===pbTab;
  const yl=g.yl;const sit=g.try?(g.try===2?'Two-point try from the 3':'Try'):ord(g.down)+' & '+(g.togo>=100-yl?'Goal':g.togo)+' &middot; '+esc(ballOn(g.poss,yl,g));
  const sug=cpuPick(Object.assign({},S,{rng:()=>0.37}),g.poss===me.tm?me.tm:me.tm);
  const card=p=>{const tag=off?(p.k==='run'?['RUN','#c62828']:p.k==='pass'?(p.r&&(p.r.X==='go'||p.r.X==='post')?['DEEP','#6a1b9a']:['PASS','#1565c0']):['SPECIAL','#455a64']):((p.a&&Object.values(p.a).filter(a=>a[0]==='rush').length>0)?['BLITZ','#c62828']:/Man|Cover 1|Cover 0/.test(p.n)?['MAN','#ef6c00']:['ZONE','#1565c0']);
   return `<button class="srCard" data-p="${p.id}"><div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b>${esc(p.n)}</b><em style="background:${tag[1]}">${tag[0]}</em></div>${rteSVG(p,!off)}<span>${esc(off?(FORMS[p.f]?FORMS[p.f].n+'. ':'')+p.d:p.d)}</span></button>`};
  panel.innerHTML=`<div class="srPan"><div class="srBox"><div class="srHd" style="background:linear-gradient(90deg,${T.p},${shade(T.p,-35)})"><div style="flex:1;min-width:0"><h2>${off?'Call your play':'Call your defense'}</h2><div style="font:800 12.5px Nunito;opacity:.92">${sit}</div></div><div class="srTabs" id="srTabs">${tabs.map(t=>`<button data-tab="${t[0]}" class="${t[0]===pbTab?'on':''}">${t[1]}</button>`).join('')}</div></div>
   <div class="srScroll"><div class="srGrid">${list.filter(sel).map(card).join('')}</div></div></div></div>`;
  panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{pbTab=b.dataset.tab;panelKey='';});
  panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ev().pick=b.dataset.p;panel.innerHTML='';panelKey='picked';if(NET&&NET.pick)NET.pick(b.dataset.p)})}
 function showHelp(){panelKey='help';panel.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:640px"><div class="srHd" style="background:#1f3b73"><h2 style="flex:1">Controls</h2><button class="srBtn" id="srHX" style="min-height:38px">Close</button></div><div class="srScroll" style="font:700 14px/1.6 Nunito">
  <b>Keyboard</b>: WASD move &middot; Shift sprint (stamina) &middot; Space snap / spin / kick &middot; Q / E juke left / right &middot; F stiff arm &middot; X dive or dive tackle &middot; B switch to the defender nearest the ball &middot; 1-5 throw to a receiver (hold for a bullet, tap for a lob).<br>
  <b>Controller</b>: left stick move &middot; RT sprint &middot; A snap / spin / kick &middot; B switch &middot; X dive &middot; Y stiff arm &middot; LB / RB juke &middot; as the QB, A B X Y RB throw to receivers 1-5.<br>
  <b>Phone</b>: left stick to move, buttons on the right change with the situation. Tap a receiver icon to throw, hold it for a bullet.<br>
  <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="srVoice" ${SRV_PREF.voice?'checked':''}> Read the commentary out loud</label></div></div></div>`;
  $('srHX').onclick=()=>{panel.innerHTML='';panelKey=''};$('srVoice').onchange=e=>{SRV_PREF.voice=e.target.checked;savePref()}}
 /* ---------- test hooks ---------- */
 const api={get S(){return S},set S(v){S=v},newGame,get view(){return view},IN,get me(){return me},VS,get NET(){return NET},banner,
  say:s=>{if(!S)return;const n=S.ev.length;say(S,s,1);const ne=S.ev.splice(n);handleEv(ne);if(NET&&NET.host&&NET.evBuf)NET.evBuf.push(...ne)},
  netHostGame:c=>newGame({t:c.t,qlen:c.qlen,seed:c.seed,diff:1,peer:1}),netClientGame:c=>newGame({t:c.t,qlen:c.qlen,seed:c.seed,meTm:c.meTm,shadow:1}),
  netTakeover:()=>{if(!S)return;S.cfg.hum=[me];S.cfg.net=0;delete S.mePid;S.picked=null;NET=null;const g=S.g;if(['pre','live','dead','replay','call'].includes(g.ph)){if(g.play&&g.play.k==='ko')setupKick(S,'ko',g.play.o,g.play.los);else startCall(S)}panelKey=''},
  netLocal:c=>{NET=null;newGame(c)},netClear:()=>{NET=null},NETis:n=>NET===n,netOn:()=>!!NET,netRm:()=>{panelKey=''},cmLog:[],setSpeed:v=>{speed=v},draw,handleEv,closePanel,get panelKey(){return panelKey},set panelKey(v){panelKey=v},UI,setupMenu,
  fast:(sec)=>{const n=Math.round(sec/DT);for(let i=0;i<n&&!S.g.over;i++){step(S,IN);handleEv(S.ev);S.ev.length=0}},
  step:()=>{step(S,IN);handleEv(S.ev);S.ev.length=0},manual:false,
  run:(sec,ph)=>{const n=Math.round(sec/DT);for(let i=0;i<n;i++){step(S,IN);handleEv(S.ev);S.ev.length=0;if(ph&&ph.includes(S.g.ph))break;if(S.g.over&&!(ph&&ph.includes('end')))break}draw(S,0.016);return S.g.ph},
  stage:(o)=>{/* force a situation, then go to play calling */const g=S.g;Object.assign(g,{poss:o.poss!=null?o.poss:g.poss,yl:o.yl!=null?o.yl:g.yl,down:o.down||1,togo:o.togo||10,try:o.try||0,hash:0});if(o.q)g.q=o.q;if(o.clk!=null)g.clk=o.clk;if(o.sc)g.sc=o.sc.slice();startCall(S)},
  force:S_=>Object.assign(S.force,S_),fns:{step,newSim,startCall,pickPlay,beginPlay,snap,throwBall,endPlay,afterPlay,TEAMS,PLAYS_O,PLAYS_D}};
 window.__srvTest=api;SRV_LIVE.api=api;
 if(window.THREE)start();else if(window.__load3)window.__load3(()=>{if(run)start()});else{UI.ld.textContent='3D engine missing'}
 on(window,'resize',()=>{try{view&&view.resize()}catch(e){}});
 return api}
function shade(hex,p){const c=new THREE.Color(hex);const f=1+p/100;c.r=clamp(c.r*f,0,1);c.g=clamp(c.g*f,0,1);c.b=clamp(c.b*f,0,1);return '#'+c.getHexString()}
function lum(hex){const c=parseInt(hex.slice(1),16);const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;return 0.299*r+0.587*g+0.114*b}
window.__saturdayRivals=saturdayRivals;SRV.TEAMS=TEAMS;SRV.BOWLS=BOWLS;window.__srvData=SRV;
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
function unsnapG(o){const g=JSON.parse(JSON.stringify(o));if(g.play){if(typeof g.play.oP==='string')g.play.oP=PLAYS_O.find(p=>p.id===g.play.oP)||null;if(typeof g.play.dP==='string')g.play.dP=PLAYS_D.find(p=>p.id===g.play.dP)||null}return g}
const PF=['x','z','f','vx','vz','st','mk','mt','md','an','hb','num','role','stam','pre','cele','big'];
function snapP(P){return P.map(p=>PF.map(k=>{const v=p[k];return typeof v==='number'?r2(v):v}))}
function srvNetStart(api,o){
 /* o: {code, host:1|0, t:[my, op], q} */
 const code=String(o.code||srvCode()).toUpperCase();const host=!!o.host;
 const N={host,client:!host,code,room:null,peer:null,peerName:'',game:0,closed:false,started:false,
  lastIn:0,lastSn:0,evBuf:[],stepN:0,pend:[],evId:0,ack:0,lastSend:0,buf:[],off:null,pred:{x:0,z:0,id:-1},rm:[0,0],bot:false,lp:-1,status:'Connecting...'};
 let myT=o.t?o.t[0]:0,myOp=o.t?o.t[1]:1;const qlen=(o.q||4)*60;let peerT=null;let hostT=null;
 const offs=[];const panel=()=>api.UI.hud.querySelector('#srPanel');
 const esc_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* ---- waiting room panel ---- */
 function lobbyUI(){if(N.started)return;const p=panel();if(!p)return;api.panelKey='menu';
  const T=TEAMS[myT];const pt=peerT!=null?TEAMS[peerT]:null;
  p.innerHTML=`<div class="srPan"><div class="srBox" style="max-width:560px"><div class="srHd" style="background:linear-gradient(90deg,#14213d,#1f3b73)"><div style="flex:1"><h2>Friends match</h2><div style="font:800 12.5px Nunito;opacity:.9">${host?'You host. Share the code with your friend.':'Joining your friend.'}</div></div></div>
  <div class="srScroll" style="text-align:center"><div style="font:800 13px Nunito;color:#5a6274">Join code</div><div id="srCode" style="font:900 46px 'Baloo 2',Nunito;letter-spacing:8px;color:#1d2433">${code}</div>
  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin:8px 0">${logoSVG(T,48)}<b style="font:900 18px Nunito">${esc_(tName(T))}</b><span style="font:900 16px Nunito;color:#5a6274">vs</span>${pt?logoSVG(pt,48)+'<b style="font:900 18px Nunito">'+esc_(tName(pt))+'</b>':'<b style="font:900 16px Nunito;color:#5a6274">waiting...</b>'}</div>
  <div id="srNetSt" style="font:800 14px Nunito;margin:6px 0">${esc_(N.status)}</div>
  ${host?`<button class="srBtn" id="srNetGo" style="background:#2e9d4f;min-width:220px;${N.peer?'':'opacity:.45'}" ${N.peer?'':'disabled'}>Kick off</button>`:''}
  <div style="font:700 12px Nunito;color:#5a6274;margin-top:8px">${host?'Friends in your party lobby get an invite automatically. ':''}You are ${host?'the home team':'the away team'}. You both play offense and defense: whoever has the ball is on offense. Pick plays in secret!</div></div></div></div>`;
  const b=p.querySelector('#srNetGo');if(b)b.onclick=()=>{if(N.peer)startGame()}}
 function setStatus(s){N.status=s;const e=api.UI.hud.querySelector('#srNetSt');if(e)e.textContent=s;else if(!N.started)lobbyUI()}
 /* ---- connect ---- */
 (async()=>{try{if(!window.claude||!window.claude.use)throw new Error('no room api');const NS=await window.claude.use('room');if(N.closed)return;const room=await NS.join('srv-'+code.toLowerCase());if(N.closed){try{room.leave()}catch(e){}return}N.room=room;
   room.presence({r:host?'h':'c',n:srvName(),t:myT});
   offs.push(room.onPeers(ch=>{const others=ch.peers.filter(q=>!q.isMe&&q.presence&&(q.presence.r===(host?'c':'h')));const cur=others[0]||null;
    if(cur&&(!N.peer||N.peer!==cur.peer)){N.peer=cur.peer;N.peerName=String(cur.presence.n||'Friend').slice(0,24);if(host){peerT=cur.presence.t|0;if(peerT===myT)peerT=myOp}else hostT=cur.presence.t|0;
     setStatus(host?N.peerName+' is here. Press Kick off!':'Connected to '+N.peerName+'. Waiting for the kickoff...');if(N.bot)unbot();if(!N.started)lobbyUI()}
    if(!cur&&N.peer){const was=N.peer;N.peer=null;if(N.started)friendGone();else{peerT=null;setStatus(host?'Your friend left. Waiting...':'The host left.');lobbyUI()}}
    else if(cur&&host&&!N.started){const t=cur.presence.t|0;const pt=t===myT?myOp:t;if(pt!==peerT){peerT=pt;lobbyUI()}}}));
   offs.push(room.on('cfg',m=>{if(host||m.isMe)return;const d=m.data;if(!d||d.c!==code)return;N.game=d.n;N.started=true;N.rm=[0,0];N.buf.length=0;N.off=null;N.lastSn=performance.now();
    api.netClientGame({t:d.t,qlen:d.q,seed:d.s,meTm:1});N.status='';}));
   offs.push(room.on('sn',m=>{if(host||m.isMe)return;const d=m.data;if(!d||d.n!==N.game||!N.started)return;onSnap(d)}));
   offs.push(room.on('in',m=>{if(!host||m.isMe)return;const d=m.data;if(!d||!N.started||d.n!==N.game)return;onInput(d)}));
   offs.push(room.on('rm',m=>{if(m.isMe)return;const d=m.data;if(!d)return;N.rm[1]=1;api.netRm&&api.netRm();if(host&&N.rm[0])startGame()}));
   offs.push(room.on('bye',m=>{if(m.isMe)return;if(N.started)friendGone();else{N.peer=null;peerT=null;setStatus('Your friend left.');}}));
   setStatus(host?'Waiting for your friend to join with the code...':'Looking for the host...');
   if(host)partyInvite(code,true);
  }catch(e){console.warn('srv net',e);setStatus('Online play is not available here: '+(e.message||e))}})();
 lobbyUI();
 /* ---- host: start / restart a game ---- */
 function startGame(){if(!host||!N.room)return;N.game++;N.started=true;N.rm=[0,0];N.bot=false;N.lastIn=performance.now();
  const t=[myT,peerT!=null?peerT:myOp];const seed=((Math.random()*1e9)|0)+1;
  N.room.emit('cfg',{c:code,n:N.game,t,q:qlen,s:seed});api.netHostGame({t,qlen,seed});N.evBuf.length=0;N.stepN=0;N.inEv=0}
 /* ---- host side ---- */
 N.afterStep=evs=>{if(!host||!N.started)return;const S=api.S;S.picked=[!!S.g.pick[0],!!S.g.pick[1]];for(const e of evs)N.evBuf.push(e);N.stepN++;
  if(N.peer&&!N.bot&&performance.now()-N.lastIn>5000)botTake();
  if(N.stepN%3===0&&N.room){const pc=S.cfg.hum.find(c=>c.id==='peer');const msg={n:N.game,t:r2(S.t),g:snapG(S.g),P:snapP(S.P),B:Object.assign({},S.B),ev:N.evBuf.splice(0),pid:pc?pc.pid:-1,ack:N.inEv|0};try{N.room.emit('sn',msg)}catch(e){}}};
 function onInput(d){const IN=api.IN;const S=api.S;if(!S)return;N.lastIn=performance.now();if(N.bot)unbot();const ip=IN.peer||(IN.peer={mx:0,mz:0,ev:{}});ip.mx=+d.mx||0;ip.mz=+d.mz||0;ip.spr=d.spr?1:0;ip.ax=+d.ax||0;
  for(const e of d.e||[]){if(e[0]<=(N.inEv|0))continue;N.inEv=e[0];ip.ev[e[1]]=e[2]}}
 function botTake(){const S=api.S;if(!S)return;const pc=S.cfg.hum.find(c=>c.id==='peer');if(!pc||pc.bot)return;pc.bot=true;N.bot=true;const g=S.g;if(g.ph==='call'&&!g.pick[pc.tm])g.pick[pc.tm]=cpuPick(S,pc.tm);
  api.say(N.peerName+' disconnected. The CPU takes over '+TEAMS[S.cfg.t[pc.tm]].c+'.');api.banner('FRIEND LEFT','CPU takes over','#ffd54f')}
 function unbot(){const S=api.S;if(!S||!host)return;const pc=S.cfg.hum.find(c=>c.id==='peer');if(pc&&pc.bot){pc.bot=false;N.bot=false;api.say(N.peerName+' is back in the game.')}}
 /* ---- client side ---- */
 function onSnap(d){const now=performance.now()/1000;N.lastSn=performance.now();const off=d.t-now;N.off=N.off==null?off:Math.max(N.off-0.002,Math.min(off,N.off+0.5));if(off>N.off)N.off=off;
  N.buf.push(d);while(N.buf.length>40)N.buf.shift();
  const S=api.S;if(!S)return;S.g=unsnapG(d.g);S.picked=d.g.pick;S.mePid=d.pid;Object.assign(S.B,d.B);
  for(let i=0;i<S.P.length;i++){const a=d.P[i],p=S.P[i];for(let k=2;k<PF.length;k++)p[PF[k]]=a[k]}
  N.pend=N.pend.filter(e=>e[0]>d.ack);if(d.ev&&d.ev.length)api.handleEv(d.ev)}
 N.frame=dt=>{const S=api.S;if(!S||!N.started)return;const now=performance.now();
  /* collect button events typed this frame */const ev=api.IN.me.ev;for(const k in ev){N.pend.push([++N.evId,k,ev[k]])}api.IN.me.ev={};
  if(now-N.lastSend>=50&&N.room){N.lastSend=now;const I=api.IN.me;try{N.room.emit('in',{n:N.game,mx:r2(I.mx||0),mz:r2(I.mz||0),spr:I.spr?1:0,ax:r2(I.ax||0),e:N.pend.slice(-24)})}catch(e){}}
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
