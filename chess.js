/* Checkmate Club - original chess for Game Clash. Built from agCH/src by build.sh. */
(function(){'use strict';
/* ===== a_core: chess rules on a 0x88 board. This function is also stringified into the engine Web Worker. ===== */
function CMC_CORE(){
'use strict';
const PAWN=1,KNIGHT=2,BISHOP=3,ROOK=4,QUEEN=5,KING=6,BLACK=8;
const F_CAP=1,F_EP=2,F_CASTLE=4,F_DOUBLE=8,F_PROMO=16;
const N_OFF=[-33,-31,-18,-14,14,18,31,33],K_OFF=[-17,-16,-15,-1,1,15,16,17],B_OFF=[-17,-15,15,17],R_OFF=[-16,-1,1,16];
const CH='.PNBRQK..pnbrqk';
/* square helpers: sq = rank*16+file, rank 0 = rank 1 */
const sqName=s=>'abcdefgh'[s&7]+((s>>4)+1);
const sqParse=n=>{const f=n.charCodeAt(0)-97,r=n.charCodeAt(1)-49;return (f<0||f>7||r<0||r>7)?-1:r*16+f};
/* zobrist keys from a fixed PRNG (32-bit lo/hi pairs) */
let seed=0x9e3779b9;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
const ZL=new Int32Array(16*128),ZH=new Int32Array(16*128);for(let i=0;i<16*128;i++){ZL[i]=rnd()|0;ZH[i]=rnd()|0}
const ZCL=new Int32Array(16),ZCH=new Int32Array(16);for(let i=0;i<16;i++){ZCL[i]=rnd()|0;ZCH[i]=rnd()|0}
const ZEL=new Int32Array(8),ZEH=new Int32Array(8);for(let i=0;i<8;i++){ZEL[i]=rnd()|0;ZEH[i]=rnd()|0}
const ZTL=rnd()|0,ZTH=rnd()|0;
/* castling-right mask per square: moving from/to these squares clears rights */
const CMASK=new Uint8Array(128).fill(15);CMASK[4]=15&~3;CMASK[0]=15&~2;CMASK[7]=15&~1;CMASK[0x74]=15&~12;CMASK[0x70]=15&~8;CMASK[0x77]=15&~4;
const mv=(f,t,pr,fl)=>f|(t<<7)|(pr<<14)|(fl<<18);
const mFrom=m=>m&127,mTo=m=>(m>>7)&127,mPromo=m=>(m>>14)&15,mFlags=m=>(m>>18)&31;

function Pos(){this.b=new Int8Array(128);this.turn=0;this.castle=0;this.ep=-1;this.half=0;this.full=1;this.king=[4,0x74];this.hl=0;this.hh=0;
 this.st=[];/* undo stack */this.hist=[];/* hash history (lo) for repetition */this.hhist=[]}
const P=Pos.prototype;
P.clone=function(){const p=new Pos();p.b.set(this.b);p.turn=this.turn;p.castle=this.castle;p.ep=this.ep;p.half=this.half;p.full=this.full;p.king=this.king.slice();p.hl=this.hl;p.hh=this.hh;p.hist=this.hist.slice();p.hhist=this.hhist.slice();return p};
P.rehash=function(){let l=0,h=0;for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=this.b[s];if(pc){l^=ZL[pc*128+s];h^=ZH[pc*128+s]}}
 l^=ZCL[this.castle];h^=ZCH[this.castle];if(this.ep>=0){l^=ZEL[this.ep&7];h^=ZEH[this.ep&7]}if(this.turn){l^=ZTL;h^=ZTH}this.hl=l;this.hh=h};
P.load=function(fen){const f=String(fen).trim().split(/\s+/);this.b.fill(0);let r=7,c=0;
 for(const ch of f[0]){if(ch==='/'){r--;c=0;continue}if(ch>='1'&&ch<='8'){c+=+ch;continue}const i=CH.indexOf(ch);if(i<1||r<0||c>7)throw new Error('bad fen');const s=r*16+c;this.b[s]=i;if(i===KING)this.king[0]=s;if(i===(KING|BLACK))this.king[1]=s;c++}
 this.turn=(f[1]==='b')?BLACK:0;this.castle=0;const cs=f[2]||'-';if(cs.includes('K'))this.castle|=1;if(cs.includes('Q'))this.castle|=2;if(cs.includes('k'))this.castle|=4;if(cs.includes('q'))this.castle|=8;
 /* drop rights that the board does not support */if(this.b[4]!==KING){this.castle&=~3}if(this.b[7]!==ROOK)this.castle&=~1;if(this.b[0]!==ROOK)this.castle&=~2;if(this.b[0x74]!==(KING|BLACK))this.castle&=~12;if(this.b[0x77]!==(ROOK|BLACK))this.castle&=~4;if(this.b[0x70]!==(ROOK|BLACK))this.castle&=~8;
 this.ep=(f[3]&&f[3]!=='-')?sqParse(f[3]):-1;this.half=+(f[4]||0)||0;this.full=+(f[5]||1)||1;this.st=[];this.rehash();this.hist=[];this.hhist=[];return this};
P.boardFen=function(){let o='';for(let r=7;r>=0;r--){let e=0;for(let c=0;c<8;c++){const pc=this.b[r*16+c];if(!pc){e++;continue}if(e){o+=e;e=0}o+=CH[pc]}if(e)o+=e;if(r)o+='/'}return o};
P.fen=function(){let cs='';if(this.castle&1)cs+='K';if(this.castle&2)cs+='Q';if(this.castle&4)cs+='k';if(this.castle&8)cs+='q';
 return this.boardFen()+' '+(this.turn?'b':'w')+' '+(cs||'-')+' '+(this.ep>=0?sqName(this.ep):'-')+' '+this.half+' '+this.full};
/* is square s attacked by side `by` (0 or 8) */
P.attacked=function(s,by){const b=this.b;
 const pw=by?(PAWN|BLACK):PAWN;if(by){if(!((s+15)&0x88)&&b[s+15]===pw)return true;if(!((s+17)&0x88)&&b[s+17]===pw)return true}
 else{if(!((s-15)&0x88)&&b[s-15]===pw)return true;if(!((s-17)&0x88)&&b[s-17]===pw)return true}
 const kn=KNIGHT|by;for(let i=0;i<8;i++){const t=s+N_OFF[i];if(!(t&0x88)&&b[t]===kn)return true}
 const kg=KING|by;for(let i=0;i<8;i++){const t=s+K_OFF[i];if(!(t&0x88)&&b[t]===kg)return true}
 const bq=BISHOP|by,qq=QUEEN|by,rq=ROOK|by;
 for(let i=0;i<4;i++){const d=B_OFF[i];let t=s+d;while(!(t&0x88)){const pc=b[t];if(pc){if(pc===bq||pc===qq)return true;break}t+=d}}
 for(let i=0;i<4;i++){const d=R_OFF[i];let t=s+d;while(!(t&0x88)){const pc=b[t];if(pc){if(pc===rq||pc===qq)return true;break}t+=d}}
 return false};
P.inCheck=function(side){if(side===undefined)side=this.turn;return this.attacked(this.king[side?1:0],side^BLACK)};
/* pseudo-legal moves into array `out`; capsOnly for quiescence */
P.gen=function(out,capsOnly){const b=this.b,us=this.turn,them=us^BLACK;out.length=0;
 for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=b[s];if(!pc||(pc&BLACK)!==us)continue;const t=pc&7;
  if(t===PAWN){const dir=us?-16:16,start=us?6:1,last=us?0:7;const one=s+dir;
   if(!(one&0x88)&&!b[one]){if((one>>4)===last){for(const pr of [QUEEN,ROOK,BISHOP,KNIGHT])out.push(mv(s,one,pr,F_PROMO))}
    else if(!capsOnly){out.push(mv(s,one,0,0));const two=one+dir;if((s>>4)===start&&!b[two])out.push(mv(s,two,0,F_DOUBLE))}}
   for(const cd of [dir-1,dir+1]){const c=s+cd;if(c&0x88)continue;const q=b[c];
    if(q&&(q&BLACK)===them){if((c>>4)===last){for(const pr of [QUEEN,ROOK,BISHOP,KNIGHT])out.push(mv(s,c,pr,F_PROMO|F_CAP))}else out.push(mv(s,c,0,F_CAP))}
    else if(c===this.ep)out.push(mv(s,c,0,F_EP|F_CAP))}
   continue}
  if(t===KNIGHT||t===KING){const O=t===KNIGHT?N_OFF:K_OFF;for(let i=0;i<8;i++){const d=s+O[i];if(d&0x88)continue;const q=b[d];if(!q){if(!capsOnly)out.push(mv(s,d,0,0))}else if((q&BLACK)===them)out.push(mv(s,d,0,F_CAP))}
   if(t===KING&&!capsOnly){const cr=this.castle;
    if(us===0&&s===4){if((cr&1)&&!b[5]&&!b[6]&&b[7]===ROOK&&!this.attacked(4,them)&&!this.attacked(5,them)&&!this.attacked(6,them))out.push(mv(4,6,0,F_CASTLE));
     if((cr&2)&&!b[3]&&!b[2]&&!b[1]&&b[0]===ROOK&&!this.attacked(4,them)&&!this.attacked(3,them)&&!this.attacked(2,them))out.push(mv(4,2,0,F_CASTLE))}
    if(us===BLACK&&s===0x74){if((cr&4)&&!b[0x75]&&!b[0x76]&&b[0x77]===(ROOK|BLACK)&&!this.attacked(0x74,them)&&!this.attacked(0x75,them)&&!this.attacked(0x76,them))out.push(mv(0x74,0x76,0,F_CASTLE));
     if((cr&8)&&!b[0x73]&&!b[0x72]&&!b[0x71]&&b[0x70]===(ROOK|BLACK)&&!this.attacked(0x74,them)&&!this.attacked(0x73,them)&&!this.attacked(0x72,them))out.push(mv(0x74,0x72,0,F_CASTLE))}}
   continue}
  const O=t===BISHOP?B_OFF:t===ROOK?R_OFF:K_OFF;const n=O.length;
  for(let i=0;i<n;i++){const d=O[i];let x=s+d;while(!(x&0x88)){const q=b[x];if(!q){if(!capsOnly)out.push(mv(s,x,0,0))}else{if((q&BLACK)===them)out.push(mv(s,x,0,F_CAP));break}x+=d}}}
 return out};
const zp=(p,pc,s)=>{p.hl^=ZL[pc*128+s];p.hh^=ZH[pc*128+s]};
/* make a pseudo-legal move; returns false (and undoes) if it leaves own king in check */
P.make=function(m){const b=this.b,f=mFrom(m),t=mTo(m),fl=mFlags(m),pc=b[f],us=this.turn;
 const u={m,cap:0,castle:this.castle,ep:this.ep,half:this.half,hl:this.hl,hh:this.hh};
 this.hist.push(this.hl);this.hhist.push(this.hh);
 if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7]}this.hl^=ZCL[this.castle];this.hh^=ZCH[this.castle];
 if(fl&F_EP){const cs=t+(us?16:-16);u.cap=b[cs];zp(this,b[cs],cs);b[cs]=0}
 else if(b[t]){u.cap=b[t];zp(this,b[t],t)}
 zp(this,pc,f);b[f]=0;let np=pc;if(fl&F_PROMO)np=mPromo(m)|us;b[t]=np;zp(this,np,t);
 if(fl&F_CASTLE){let rf,rt;if(t===6){rf=7;rt=5}else if(t===2){rf=0;rt=3}else if(t===0x76){rf=0x77;rt=0x75}else{rf=0x70;rt=0x73}const rk=b[rf];zp(this,rk,rf);b[rf]=0;b[rt]=rk;zp(this,rk,rt)}
 if((pc&7)===KING)this.king[us?1:0]=t;
 this.castle&=CMASK[f]&CMASK[t];this.ep=(fl&F_DOUBLE)?(f+t)>>1:-1;
 this.half=((pc&7)===PAWN||u.cap)?0:this.half+1;if(us)this.full++;
 this.turn=us^BLACK;this.hl^=ZTL;this.hh^=ZTH;this.hl^=ZCL[this.castle];this.hh^=ZCH[this.castle];if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7]}
 this.st.push(u);
 if(this.attacked(this.king[us?1:0],this.turn)){this.unmake();return false}
 return true};
P.unmake=function(){const u=this.st.pop();if(!u)return;const m=u.m,b=this.b,f=mFrom(m),t=mTo(m),fl=mFlags(m);this.turn^=BLACK;const us=this.turn;
 let pc=b[t];if(fl&F_PROMO)pc=PAWN|us;b[f]=pc;b[t]=0;
 if(fl&F_EP){b[t+(us?16:-16)]=u.cap}else if(u.cap)b[t]=u.cap;
 if(fl&F_CASTLE){let rf,rt;if(t===6){rf=7;rt=5}else if(t===2){rf=0;rt=3}else if(t===0x76){rf=0x77;rt=0x75}else{rf=0x70;rt=0x73}b[rf]=b[rt];b[rt]=0}
 if((pc&7)===KING)this.king[us?1:0]=f;
 this.castle=u.castle;this.ep=u.ep;this.half=u.half;if(us)this.full--;this.hl=u.hl;this.hh=u.hh;this.hist.pop();this.hhist.pop()};
/* null move for the engine */
P.makeNull=function(){const u={m:0,cap:0,castle:this.castle,ep:this.ep,half:this.half,hl:this.hl,hh:this.hh,nul:1};this.hist.push(this.hl);this.hhist.push(this.hh);
 if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7]}this.ep=-1;this.turn^=BLACK;this.hl^=ZTL;this.hh^=ZTH;this.half++;this.st.push(u)};
P.unmakeNull=function(){const u=this.st.pop();this.turn^=BLACK;this.ep=u.ep;this.half=u.half;this.hl=u.hl;this.hh=u.hh;this.hist.pop();this.hhist.pop()};
P.legal=function(){const a=this.gen([]),o=[];for(const m of a){if(this.make(m)){this.unmake();o.push(m)}}return o};
P.perft=function(d){if(d===0)return 1;const a=this.gen([]);let n=0;for(let i=0;i<a.length;i++){if(this.make(a[i])){n+=d===1?1:this.perft(d-1);this.unmake()}}return n};
/* repetition count of the current position in history (same hash). Only positions since the last irreversible move count. */
P.repCount=function(){let n=1;const L=this.hist.length;for(let i=L-2,k=2;i>=0&&k<=this.half;i-=2,k+=2){if(this.hist[i]===this.hl&&this.hhist[i]===this.hh)n++}return n};
P.insufficient=function(){const b=this.b;let minors=0,bish=[0,0],other=false,knights=0;
 for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=b[s];if(!pc)continue;const t=pc&7;if(t===KING)continue;if(t===BISHOP){minors++;bish[((s>>4)+(s&7))&1]++}else if(t===KNIGHT){minors++;knights++}else{other=true;break}}
 if(other)return false;if(minors<=1)return true;if(knights===0&&(bish[0]===0||bish[1]===0))return true;return false};
/* can side `side` ever mate? false only for a lone king or king + one minor (used for flag-fall draws) */
P.canMate=function(side){const b=this.b;let n=0,minor=0;for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=b[s];if(!pc||(pc&BLACK)!==side)continue;const t=pc&7;if(t===KING)continue;if(t===PAWN||t===ROOK||t===QUEEN)return true;n++;minor++}return n>=2};
/* SAN for a legal move (position before the move) */
P.san=function(m,legalList){const L=legalList||this.legal(),f=mFrom(m),t=mTo(m),fl=mFlags(m),pc=this.b[f],ty=pc&7;let s='';
 if(fl&F_CASTLE)s=(t&7)===6?'O-O':'O-O-O';
 else{if(ty===PAWN){if(fl&F_CAP)s='abcdefgh'[f&7]+'x';s+=sqName(t);if(fl&F_PROMO)s+='='+'..NBRQ'[mPromo(m)]}
  else{s='..NBRQK'[ty];const amb=L.filter(o=>o!==m&&mTo(o)===t&&this.b[mFrom(o)]===pc);if(amb.length){const sf=amb.some(o=>(mFrom(o)&7)===(f&7)),sr=amb.some(o=>(mFrom(o)>>4)===(f>>4));if(!sf)s+='abcdefgh'[f&7];else if(!sr)s+=((f>>4)+1);else s+=sqName(f)}
   if(fl&F_CAP)s+='x';s+=sqName(t)}}
 this.make(m);if(this.inCheck()){s+=this.legal().length?'+':'#'}this.unmake();return s};
P.uci=function(m){return sqName(mFrom(m))+sqName(mTo(m))+(mFlags(m)&F_PROMO?'..nbrq'[mPromo(m)]:'')};
P.fromUci=function(u){const L=this.legal();u=String(u).toLowerCase();return L.find(m=>this.uci(m)===u)||0};
P.fromSan=function(sa){const L=this.legal();const clean=x=>x.replace(/[+#!?]/g,'').replace(/0/g,'O');const c=clean(String(sa));return L.find(m=>clean(this.san(m,L))===c)||0};
/* game status for the side to move */
P.status=function(){const L=this.legal();if(!L.length)return this.inCheck()?'checkmate':'stalemate';if(this.insufficient())return 'insufficient';if(this.repCount()>=3)return 'threefold';if(this.half>=100)return 'fifty';return ''};
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
return {Pos,START,PAWN,KNIGHT,BISHOP,ROOK,QUEEN,KING,BLACK,F_CAP,F_EP,F_CASTLE,F_DOUBLE,F_PROMO,N_OFF,K_OFF,B_OFF,R_OFF,mv,mFrom,mTo,mPromo,mFlags,sqName,sqParse,CH};
}
/* ===== b_engine: search + evaluation. Stringified into a Blob Web Worker together with CMC_CORE. ===== */
function CMC_ENGINE(C){
'use strict';
const {PAWN,KNIGHT,BISHOP,ROOK,QUEEN,KING,BLACK,F_CAP,F_PROMO,mFrom,mTo,mPromo,mFlags}=C;
const VAL=[0,100,320,330,500,900,0];
/* piece-square tables from white's view, index = rank*8+file (rank 0 = rank 1) */
const T=s=>s.trim().split(/\s+/).map(Number);
const PST={
 1:T(`0 0 0 0 0 0 0 0  5 10 10 -20 -20 10 10 5  5 -5 -10 0 0 -10 -5 5  0 0 0 20 20 0 0 0  5 5 10 25 25 10 5 5  10 10 20 30 30 20 10 10  50 50 50 50 50 50 50 50  0 0 0 0 0 0 0 0`),
 2:T(`-50 -40 -30 -30 -30 -30 -40 -50  -40 -20 0 5 5 0 -20 -40  -30 5 10 15 15 10 5 -30  -30 0 15 20 20 15 0 -30  -30 5 15 20 20 15 5 -30  -30 0 10 15 15 10 0 -30  -40 -20 0 0 0 0 -20 -40  -50 -40 -30 -30 -30 -30 -40 -50`),
 3:T(`-20 -10 -10 -10 -10 -10 -10 -20  -10 5 0 0 0 0 5 -10  -10 10 10 10 10 10 10 -10  -10 0 10 10 10 10 0 -10  -10 5 5 10 10 5 5 -10  -10 0 5 10 10 5 0 -10  -10 0 0 0 0 0 0 -10  -20 -10 -10 -10 -10 -10 -10 -20`),
 4:T(`0 0 0 5 5 0 0 0  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  5 10 10 10 10 10 10 5  0 0 0 0 0 0 0 0`),
 5:T(`-20 -10 -10 -5 -5 -10 -10 -20  -10 0 5 0 0 0 0 -10  -10 5 5 5 5 5 0 -10  0 0 5 5 5 5 0 -5  -5 0 5 5 5 5 0 -5  -10 0 5 5 5 5 0 -10  -10 0 0 0 0 0 0 -10  -20 -10 -10 -5 -5 -10 -10 -20`),
 6:T(`20 30 10 0 0 10 30 20  20 20 0 0 0 0 20 20  -10 -20 -20 -20 -20 -20 -20 -10  -20 -30 -30 -40 -40 -30 -30 -20  -30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30`),
 7:T(`-50 -30 -30 -30 -30 -30 -30 -50  -30 -30 0 0 0 0 -30 -30  -30 -10 20 30 30 20 -10 -30  -30 -10 30 40 40 30 -10 -30  -30 -10 30 40 40 30 -10 -30  -30 -10 20 30 30 20 -10 -30  -30 -20 -10 0 0 -10 -20 -30  -50 -40 -30 -20 -20 -30 -40 -50`)};
const PASSED=[0,10,15,25,45,75,120,0];
function evaluate(p){const b=p.b;let mg=0,eg=0,phase=0,wb=0,bb=0;const pf=[new Int8Array(8),new Int8Array(8)];const pmin=[new Int8Array(8).fill(9),new Int8Array(8).fill(9)],pmax=[new Int8Array(8).fill(-1),new Int8Array(8).fill(-1)];
 for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=b[s];if((pc&7)===PAWN){const c=pc&BLACK?1:0,f=s&7,r=s>>4;pf[c][f]++;if(r<pmin[c][f])pmin[c][f]=r;if(r>pmax[c][f])pmax[c][f]=r}}
 for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=b[s];if(!pc)continue;const t=pc&7,black=pc&BLACK,r=s>>4,f=s&7;const idx=black?((7-r)*8+f):(r*8+f);let v=VAL[t],e=0;
  if(t===KING){v=PST[6][idx];e=PST[7][idx]}else{v+=PST[t][idx];e=v}
  if(t===KNIGHT||t===BISHOP)phase+=1;else if(t===ROOK)phase+=2;else if(t===QUEEN)phase+=4;
  if(t===BISHOP){if(black)bb++;else wb++}
  if(t===PAWN){const c=black?1:0,o=1-c,rr=black?7-r:r;let passed=true;for(let ff=Math.max(0,f-1);ff<=Math.min(7,f+1);ff++){if(pf[o][ff]){if(black?(pmin[o][ff]<r):(pmax[o][ff]>r)){passed=false;break}}}
   if(passed){v+=PASSED[rr]>>1;e+=PASSED[rr]}if(pf[c][f]>1){v-=8;e-=14}const iso=(f===0||!pf[c][f-1])&&(f===7||!pf[c][f+1]);if(iso){v-=10;e-=12}}
  if(t===ROOK){const c=black?1:0;if(!pf[c][f]){v+=pf[1-c][f]?8:16;e+=8}}
  if(black){mg-=v;eg-=e}else{mg+=v;eg+=e}}
 if(wb>=2){mg+=30;eg+=45}if(bb>=2){mg-=30;eg-=45}
 if(phase>24)phase=24;let sc=((mg*phase+eg*(24-phase))/24)|0;
 /* mop-up: drive the losing king to the edge in won endgames */
 if(phase<=6&&Math.abs(sc)>250){const w=sc>0;const lk=p.king[w?1:0],wk=p.king[w?0:1];const cd=Math.max(3-(lk>>4),(lk>>4)-4)+Math.max(3-(lk&7),(lk&7)-4);const kd=Math.abs((lk>>4)-(wk>>4))+Math.abs((lk&7)-(wk&7));const bonus=cd*10+(14-kd)*4;sc+=w?bonus:-bonus}
 return (p.turn?-sc:sc)+10}
const INF=32000,MATE=30000;
/* transposition table */
const TSZ=1<<20,TM=TSZ-1;const tKey=new Int32Array(TSZ),tMove=new Int32Array(TSZ),tScore=new Int16Array(TSZ),tDepth=new Int8Array(TSZ),tFlag=new Int8Array(TSZ);
const killers=[];for(let i=0;i<128;i++)killers.push([0,0]);let hist=new Int32Array(16*128);
let nodes=0,stopAt=0,stopped=false,nodeLimit=Infinity;
const mvvlva=(p,m)=>{const fl=mFlags(m);let s=0;if(fl&F_CAP){const v=p.b[mTo(m)]&7||PAWN;s=10000+VAL[v]*10-VAL[p.b[mFrom(m)]&7]/10}if(fl&F_PROMO)s+=9000+mPromo(m);return s};
function order(p,ms,ttm,ply){const sc=new Array(ms.length);const k=killers[ply]||[0,0];for(let i=0;i<ms.length;i++){const m=ms[i];let s;if(m===ttm)s=1e8;else{s=mvvlva(p,m);if(!s){if(m===k[0])s=8000;else if(m===k[1])s=7000;else s=hist[p.b[mFrom(m)]*128+mTo(m)]}}sc[i]=s}
 const idx=ms.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]);return idx.map(i=>ms[i])}
function timeUp(){if((nodes&2047)===0&&(Date.now()>stopAt||nodes>nodeLimit))stopped=true;return stopped}
function qs(p,a,b,ply){nodes++;if(timeUp())return 0;const stand=evaluate(p);if(stand>=b)return stand;if(stand>a)a=stand;if(ply>60)return stand;
 const ms=order(p,p.gen([],true),0,Math.min(ply,127));for(const m of ms){/* delta pruning */if(!(mFlags(m)&F_PROMO)&&stand+VAL[p.b[mTo(m)]&7]+200<a)continue;if(!p.make(m))continue;const s=-qs(p,-b,-a,ply+1);p.unmake();if(stopped)return 0;if(s>=b)return s;if(s>a)a=s}return a}
function nonPawn(p){const us=p.turn;for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=p.b[s];if(pc&&(pc&BLACK)===us){const t=pc&7;if(t!==PAWN&&t!==KING)return true}}return false}
function search(p,d,a,b,ply,nullOk){if(ply>0){if(p.half>=100||p.repCount()>=2)return 0;}
 const inC=p.inCheck();if(inC)d++;if(d<=0)return qs(p,a,b,ply);nodes++;if(timeUp())return 0;
 const i=p.hl&TM;let ttm=0;if(tKey[i]===p.hh){ttm=tMove[i];if(ply>0&&tDepth[i]>=d){let s=tScore[i];if(s>MATE-500)s-=ply;else if(s<-MATE+500)s+=ply;const fl=tFlag[i];if(fl===0)return s;if(fl===1&&s>=b)return s;if(fl===2&&s<=a)return s}}
 /* null move */
 if(nullOk&&!inC&&d>=3&&ply>0&&b<MATE-500&&nonPawn(p)&&evaluate(p)>=b){p.makeNull();const s=-search(p,d-3,-b,-b+1,ply+1,false);p.unmakeNull();if(stopped)return 0;if(s>=b)return b}
 const ms=order(p,p.gen([]),ttm,Math.min(ply,127));let best=-INF,bm=0,legal=0,a0=a;
 for(let n=0;n<ms.length;n++){const m=ms[n];if(!p.make(m))continue;legal++;let s;const quiet=!(mFlags(m)&(F_CAP|F_PROMO));
  if(legal===1)s=-search(p,d-1,-b,-a,ply+1,true);
  else{let r=0;if(d>=3&&quiet&&!inC&&legal>3&&!p.inCheck())r=legal>8?2:1;s=-search(p,d-1-r,-a-1,-a,ply+1,true);if(s>a&&r)s=-search(p,d-1,-a-1,-a,ply+1,true);if(s>a&&s<b)s=-search(p,d-1,-b,-a,ply+1,true)}
  p.unmake();if(stopped)return 0;
  if(s>best){best=s;bm=m}if(s>a){a=s;if(s>=b){if(quiet){const k=killers[Math.min(ply,127)];if(k[0]!==m){k[1]=k[0];k[0]=m}hist[p.b[mFrom(m)]*128+mTo(m)]+=d*d}break}}}
 if(!legal)return inC?-MATE+ply:0;
 let st=best;if(st>MATE-500)st+=ply;else if(st<-MATE+500)st-=ply;tKey[i]=p.hh;tMove[i]=bm;tScore[i]=st;tDepth[i]=d;tFlag[i]=best>=b?1:best<=a0?2:0;return best}
/* full search from the root: returns best move + every root move's score at the last finished depth */
function think(fen,opt){const p=new C.Pos().load(fen.fen||fen);if(fen.hist){p.hist=fen.hist.slice();p.hhist=fen.hhist.slice()}
 const maxD=opt.depth||64,ms0=opt.time||1000;nodes=0;stopped=false;stopAt=Date.now()+ms0;nodeLimit=opt.nodes||Infinity;hist=new Int32Array(16*128);for(const k of killers){k[0]=k[1]=0}
 let root=p.legal();if(!root.length)return {move:0,score:0,depth:0,scores:[]};
 let best=root[0],bestScore=0,depth=0,scores=root.map(m=>({m,s:-INF}));
 for(let d=1;d<=maxD;d++){const ord=scores.slice().sort((x,y)=>y.s-x.s).map(x=>x.m);const cur=[];let a=-INF;
  for(const m of ord){p.make(m);/* full window for every root move so all scores are exact (needed for the weaker levels) */let s=opt.multi?-search(p,d-1,-INF,INF,1,true):(cur.length?-search(p,d-1,-a-1,-a,1,true):-search(p,d-1,-INF,INF,1,true));if(!opt.multi&&cur.length&&s>a&&!stopped)s=-search(p,d-1,-INF,-a,1,true);p.unmake();if(stopped)break;cur.push({m,s});if(s>a)a=s}
  if(stopped&&cur.length<ord.length){if(cur.length){const top=cur.reduce((x,y)=>y.s>x.s?y:x);if(top.s>bestScore){best=top.m;bestScore=top.s}}break}
  scores=cur;const top=cur.reduce((x,y)=>y.s>x.s?y:x);best=top.m;bestScore=top.s;depth=d;if(Math.abs(bestScore)>MATE-500&&d>4)break;if(Date.now()>stopAt-ms0*0.45&&d>=(opt.minDepth||1))break}
 return {move:best,score:bestScore,depth,nodes,scores:scores.map(x=>({m:x.m,s:x.s}))}}
return {think,evaluate,MATE};
}
/* ===== c_art: original Checkmate Club piece set, crest logo, sounds ===== */
const CM=CMC_CORE();
const PIECE_PATHS={
 /* each piece is drawn in a 100x100 box; shared plinth at the bottom */
 base:'M22 86 Q22 78 30 77 H70 Q78 78 78 86 V89 Q78 92 74 92 H26 Q22 92 22 89 Z',
 p:'<circle cx="50" cy="31" r="13"/><path d="M38 46 Q50 41 62 46 L60 51 H40 Z"/><path d="M41 51 H59 Q60 64 68 77 H32 Q40 64 41 51 Z"/>',
 r:'<path d="M30 20 H38 V27 H46 V20 H54 V27 H62 V20 H70 V36 Q68 39 64 40 H36 Q32 39 30 36 Z"/><path d="M37 40 H63 L65 77 H35 Z"/><path class="ln" d="M36 47 H64"/>',
 n:'<path d="M33 77 Q31 62 40 52 Q43 48 41 45 Q33 49 27 47 Q21 44 23 38 Q26 32 34 28 Q38 24 39 17 Q45 19 47 23 Q52 18 58 19 Q74 24 75 47 Q76 62 70 77 Z"/><circle class="eye" cx="43" cy="31" r="2.6"/><path class="ln" d="M57 25 Q68 34 67 52"/>',
 b:'<circle cx="50" cy="14" r="5.5"/><path d="M50 19 Q66 32 63 48 Q61 56 50 57 Q39 56 37 48 Q34 32 50 19 Z"/><path class="ln" d="M54 30 L46 41"/><path d="M40 57 H60 L62 62 H38 Z"/><path d="M41 62 H59 Q60 70 66 77 H34 Q40 70 41 62 Z"/>',
 q:'<circle cx="24" cy="25" r="5"/><circle cx="37" cy="17" r="5"/><circle cx="50" cy="14" r="5.5"/><circle cx="63" cy="17" r="5"/><circle cx="76" cy="25" r="5"/><path d="M25 30 L35 55 L37 22 L45 52 L50 19 L55 52 L63 22 L65 55 L75 30 L68 62 H32 Z"/><path d="M32 62 H68 L66 77 H34 Z"/><path class="ln" d="M34 68 H66"/>',
 k:'<path d="M47 6 H53 V12 H59 V18 H53 V25 H47 V18 H41 V12 H47 Z"/><path d="M50 27 Q60 27 63 34 Q76 30 79 40 Q81 52 67 62 H33 Q19 52 21 40 Q24 30 37 34 Q40 27 50 27 Z"/><path d="M33 62 H67 L65 77 H35 Z"/><path class="ln" d="M50 30 V60 M35 69 H65"/>'};
function pieceSVG(code,extra){/* code like 'wP','bN' */const w=code[0]==='w',t=code[1].toLowerCase();
 const fill=w?'#fbf6ea':'#33353d',stroke=w?'#2a2620':'#0e0f12',ln=w?'#2a2620':'#c9c2b0',hi=w?'#ffffff':'#4a4d57';
 return `<svg viewBox="0 0 100 100" class="cmPc" ${extra||''}><g fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${PIECE_PATHS[t].replace(/class="ln"/g,`fill="none" stroke="${ln}" stroke-width="2.4"`).replace(/class="eye"/g,`fill="${stroke}" stroke="none"`)}<path d="${PIECE_PATHS.base}"/></g><path d="M28 83 H72" stroke="${hi}" stroke-width="2" opacity=".55" stroke-linecap="round"/></svg>`}
const STAR_SVG='<svg viewBox="0 0 100 100" class="cmPc"><path d="M50 14 L60 38 L86 40 L66 57 L72 83 L50 69 L28 83 L34 57 L14 40 L40 38 Z" fill="#ffcc3a" stroke="#b07a00" stroke-width="3.5" stroke-linejoin="round"/></svg>';
const CREST=s=>`<svg viewBox="0 0 64 64" width="${s}" height="${s}"><path d="M32 3 L56 12 V30 Q56 50 32 61 Q8 50 8 30 V12 Z" fill="#1f3b33" stroke="#e8b04a" stroke-width="3"/><path d="M22 18 H27 V22 H30 V18 H34 V22 H37 V18 H42 V27 Q41 29 39 29 H25 Q23 29 22 27 Z M26 29 H38 L39 44 H25 Z M21 44 H43 V49 H21 Z" fill="#f4ead2"/></svg>`;
/* ----- sounds: tiny WebAudio synth, all original ----- */
const SND=(()=>{let ac=null,on=true;try{on=localStorage.getItem('cmc_snd')!=='0'}catch(e){}
 const ctx=()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac};
 const knock=(t0,f,g,len)=>{const a=ctx();if(!a)return;const o=a.createOscillator(),v=a.createGain();o.type='triangle';o.frequency.setValueAtTime(f,a.currentTime+t0);o.frequency.exponentialRampToValueAtTime(f*0.55,a.currentTime+t0+len);v.gain.setValueAtTime(0.0001,a.currentTime+t0);v.gain.exponentialRampToValueAtTime(g,a.currentTime+t0+0.004);v.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t0+len);o.connect(v).connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+len+0.02);
  /* wood click: short noise burst */const n=a.createBufferSource(),buf=a.createBuffer(1,a.sampleRate*0.03|0,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);n.buffer=buf;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*6;bp.Q.value=1.2;const nv=a.createGain();nv.gain.value=g*0.9;n.connect(bp).connect(nv).connect(a.destination);n.start(a.currentTime+t0)};
 const tone=(t0,f,g,len,type)=>{const a=ctx();if(!a)return;const o=a.createOscillator(),v=a.createGain();o.type=type||'sine';o.frequency.value=f;v.gain.setValueAtTime(0.0001,a.currentTime+t0);v.gain.exponentialRampToValueAtTime(g,a.currentTime+t0+0.02);v.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t0+len);o.connect(v).connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+len+0.05)};
 const S={move:()=>knock(0,220,0.35,0.09),capture:()=>{knock(0,180,0.5,0.12);knock(0.035,300,0.25,0.07)},castle:()=>{knock(0,230,0.32,0.08);knock(0.11,200,0.32,0.08)},
  check:()=>{tone(0,660,0.12,0.18,'triangle');tone(0.09,880,0.1,0.22,'triangle')},promote:()=>{tone(0,523,0.1,0.15);tone(0.08,659,0.1,0.15);tone(0.16,784,0.1,0.25)},
  end:()=>{[392,494,587].forEach((f,i)=>tone(i*0.02,f,0.08,0.9,'sine'))},wrong:()=>{tone(0,180,0.12,0.22,'square')},good:()=>{tone(0,660,0.08,0.14);tone(0.1,990,0.08,0.2)},start:()=>{tone(0,440,0.07,0.15);tone(0.12,660,0.07,0.25)},low:()=>tone(0,880,0.05,0.06,'square')};
 const play=k=>{if(!on||!S[k])return;try{S[k]()}catch(e){}};play.toggle=()=>{on=!on;try{localStorage.setItem('cmc_snd',on?'1':'0')}catch(e){}return on};play.isOn=()=>on;play.unlock=()=>ctx();return play})();
/* ===== d_board: interactive board widget (drag + click, dots, rings, last move, check, animation, promotion picker) ===== */
function cmBoard(host,o){
 /* o: {canMove(sq)->bool, onMove(uci), legalFrom(sq)->[toSq...], promoNeeded(from,to)->bool} */
 const el=document.createElement('div');el.className='cmBoard';host.appendChild(el);
 const sqLayer=document.createElement('div');sqLayer.className='cmSqs';el.appendChild(sqLayer);
 const pcLayer=document.createElement('div');pcLayer.className='cmPcs';el.appendChild(pcLayer);
 const S={flip:false,pieces:{},sel:-1,last:null,check:-1,dots:[],hint:[],stars:new Set(),drag:null,locked:false,mark:{}};
 const sqEls={};
 for(let i=0;i<64;i++){const d=document.createElement('div');d.className='cmSq';sqLayer.appendChild(d);sqEls[i]=d}
 const idx=s=>((s>>4)*8+(s&7));
 const pos=s=>{let f=s&7,r=s>>4;if(S.flip){f=7-f;r=7-r}return {x:f*12.5,y:(7-r)*12.5}};
 function paintSquares(){for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const p=pos(s),d=sqEls[idx(s)];const light=((s>>4)+(s&7))&1;
  d.style.left=p.x+'%';d.style.top=p.y+'%';let c='cmSq '+(light?'lt':'dk');if(S.last&&(S.last[0]===s||S.last[1]===s))c+=' last';if(S.sel===s)c+=' sel';if(S.check===s)c+=' chk';if(S.hint.includes(s))c+=' hint';if(S.mark[s])c+=' mk-'+S.mark[s];d.className=c;
  let h='';const f=s&7,r=s>>4;const leftCol=S.flip?f===7:f===0,botRow=S.flip?r===7:r===0;if(leftCol)h+=`<span class="cr">${r+1}</span>`;if(botRow)h+=`<span class="cf">${'abcdefgh'[f]}</span>`;
  if(S.mark[s]==='star')h+='<b class="star">'+STAR_SVG+'</b>';if(S.dots.includes(s))h+=S.pieces[s]&&!S.stars.has(s)?'<i class="ring"></i>':'<i class="dot"></i>';d.innerHTML=h;d.dataset.sq=s}}
 function setPieceEl(e,s){const p=pos(s);e.style.transform=`translate(${p.x*8}%,${p.y*8}%)`}
 /* position: map square->code ('wP' ...). Animates pieces that moved. */
 function setPosition(map,anim){const old=S.pieces;const els={};pcLayer.querySelectorAll('.cmP').forEach(e=>{els[e.dataset.sq]=e});
  const used=new Set();const next={};
  /* keep pieces that did not move */for(const s in map){if(old[s]===map[s]&&els[s]){next[s]=els[s];used.add(els[s])}}
  /* moved pieces: match by code from vacated squares */const vac=Object.keys(old).filter(s=>els[s]&&!used.has(els[s])&&map[s]!==old[s]);
  for(const s in map){if(next[s])continue;let best=null,bd=99;for(const v of vac){if(old[v]===map[s]&&!used.has(els[v])){const dd=Math.abs((v&7)-(s&7))+Math.abs((v>>4)-(s>>4));if(dd<bd){bd=dd;best=v}}}
   let e;if(best!==null&&anim){e=els[best];used.add(e)}else{e=document.createElement('div');e.className='cmP';e.innerHTML=S.stars.has(+s)?STAR_SVG:pieceSVG(map[s]);pcLayer.appendChild(e);e.style.transition='none';setPieceEl(e,+s);void e.offsetWidth;e.style.transition=''}
   e.dataset.sq=s;e.dataset.c=map[s];next[s]=e;if(anim)e.style.zIndex=3;setPieceEl(e,+s);setTimeout(()=>{e.style.zIndex=''},260)}
  for(const s in els){const e=els[s];if(!used.has(e)&&!Object.values(next).includes(e)){if(anim){e.classList.add('gone');setTimeout(()=>e.remove(),180)}else e.remove()}}
  S.pieces=Object.assign({},map);S.els=next}
 function select(s){S.sel=s;S.dots=s>=0?o.legalFrom(s):[];paintSquares()}
 function tryMove(f,t){if(!S.dots.includes(t))return false;const go=pr=>{select(-1);o.onMove(CM.sqName(f)+CM.sqName(t)+(pr||''))};
  if(o.promoNeeded&&o.promoNeeded(f,t)){promo(f,t,go);return true}go();return true}
 function promo(f,t,go){const col=S.pieces[f][0];const box=document.createElement('div');box.className='cmPromo';const p=pos(t);box.style.left=p.x+'%';const down=p.y>50;box.style.top=(down?p.y-37.5:p.y)+'%';
  const order=down?['n','b','r','q']:['q','r','b','n'];box.innerHTML=order.map(k=>`<button data-k="${k}" aria-label="${k}">${pieceSVG(col+k.toUpperCase())}</button>`).join('')+'';
  const cancel=document.createElement('div');cancel.className='cmPromoBg';cancel.onclick=()=>{cancel.remove();box.remove();select(-1)};el.appendChild(cancel);el.appendChild(box);
  box.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();cancel.remove();box.remove();go(b.dataset.k)})}
 const sqAt=(cx,cy)=>{const r=el.getBoundingClientRect();let f=Math.floor((cx-r.left)/r.width*8),rr=7-Math.floor((cy-r.top)/r.height*8);if(f<0||f>7||rr<0||rr>7)return -1;if(S.flip){f=7-f;rr=7-rr}return rr*16+f};
 el.addEventListener('pointerdown',e=>{if(e.button!==0||S.locked)return;try{SND.unlock()}catch(x){}const s=sqAt(e.clientX,e.clientY);if(s<0)return;e.preventDefault();
  if(S.sel>=0&&S.sel!==s&&S.dots.includes(s)){tryMove(S.sel,s);return}
  if(S.pieces[s]&&o.canMove(s)){const wasSel=S.sel===s;select(s);const pe=S.els&&S.els[s];if(!pe)return;const r=el.getBoundingClientRect();
   S.drag={s,e:pe,x0:e.clientX,y0:e.clientY,moved:false,wasSel,w:r.width/8};pe.classList.add('drag');try{el.setPointerCapture(e.pointerId)}catch(x){}moveDrag(e)}
  else select(-1)});
 function moveDrag(e){const D=S.drag;if(!D)return;const r=el.getBoundingClientRect();if(Math.abs(e.clientX-D.x0)+Math.abs(e.clientY-D.y0)>4)D.moved=true;if(!D.moved)return;
  const x=(e.clientX-r.left)/r.width*800-50,y=(e.clientY-r.top)/r.height*800-50;D.e.style.transform=`translate(${x}%,${y}%)`;const s=sqAt(e.clientX,e.clientY);sqLayer.querySelectorAll('.hov').forEach(q=>q.classList.remove('hov'));if(s>=0)sqEls[idx(s)].classList.add('hov')}
 el.addEventListener('pointermove',e=>{if(S.drag)moveDrag(e)});
 const endDrag=e=>{const D=S.drag;if(!D)return;S.drag=null;D.e.classList.remove('drag');sqLayer.querySelectorAll('.hov').forEach(q=>q.classList.remove('hov'));
  const s=e?sqAt(e.clientX,e.clientY):-1;if(D.moved&&s>=0&&s!==D.s&&S.dots.includes(s)){D.e.style.transition='none';const p=pos(s);D.e.style.transform=`translate(${p.x*8}%,${p.y*8}%)`;void D.e.offsetWidth;D.e.style.transition='';tryMove(D.s,s);return}
  setPieceEl(D.e,D.s);if(!D.moved&&D.wasSel)select(-1)};
 el.addEventListener('pointerup',endDrag);el.addEventListener('pointercancel',()=>endDrag(null));el.addEventListener('contextmenu',e=>e.preventDefault());
 paintSquares();
 return {el,S,
  set(map,o2){o2=o2||{};S.last=o2.last||null;S.check=o2.check!==undefined?o2.check:-1;S.hint=o2.hint||[];if(o2.stars)S.stars=new Set(o2.stars);S.mark=o2.mark||{};S.sel=-1;S.dots=[];setPosition(map,!!o2.anim);paintSquares()},
  flip(v){S.flip=v===undefined?!S.flip:!!v;const m=S.pieces;S.pieces={};pcLayer.innerHTML='';setPosition(m,false);paintSquares();return S.flip},
  hint(list){S.hint=list||[];paintSquares()},deselect(){select(-1)},lock(v){S.locked=!!v;if(v)select(-1)},
  /* test hook: perform a move like a user click would (validates through o.onMove) */
  clickMove(u){const f=CM.sqParse(u.slice(0,2)),t=CM.sqParse(u.slice(2,4));select(f);if(!S.dots.includes(t)){select(-1);return false}select(-1);o.onMove(u);return true}};
}
/* ===== e_style: Checkmate Club look (club green + brass) ===== */
const CM_CSS=`
body.cmcOn #gbRot{display:none!important}
#axO.cmc{position:fixed;inset:0;z-index:300;background:radial-gradient(120% 90% at 50% 0%,#24302b 0%,#161b19 60%,#111413 100%);color:#ece6d6;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.cmc *{box-sizing:border-box}
.cmc button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cmTop{position:absolute;left:0;right:0;top:0;height:48px;display:flex;align-items:center;gap:10px;padding:0 10px;background:#0f1412cc;border-bottom:1px solid #ffffff14;z-index:20}
.cmTop .ttl{display:flex;align-items:center;gap:8px;font:900 19px Nunito;letter-spacing:.3px;color:#f4ead2;flex:1;min-width:0;white-space:nowrap;overflow:hidden}
.cmTop .ttl small{font:800 13px Nunito;color:#a9b8a8;margin-left:6px;overflow:hidden;text-overflow:ellipsis}
.cmBtn{border:0;border-radius:10px;padding:0 14px;min-height:36px;font:800 14px Nunito;background:#2b3833;color:#ece6d6;box-shadow:inset 0 -2px 0 #0004;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.cmBtn:hover{background:#34453e}.cmBtn:disabled{opacity:.45;cursor:default}
.cmBtn.pri{background:#e8b04a;color:#1d1a12}.cmBtn.pri:hover{background:#f2c062}
.cmBtn.big{min-height:52px;font-size:18px;border-radius:14px;padding:0 22px}
.cmBtn.ghost{background:#ffffff10}
.cmBtn svg{width:18px;height:18px;flex:none}
@media (max-width:560px){.cmTop .ttl small{display:none}.cmTop .ttl{font-size:17px}#cmBack span{display:none}.cmTop{gap:6px;padding:0 6px}.cmTop .cmBtn{padding:0 10px}}
.cmBar.nocap .cap{display:none}
.cmExit{background:#ece6d6;color:#1b1f1d}.cmExit:hover{background:#fff}
.cmScr{position:absolute;left:0;right:0;top:48px;bottom:0;overflow:auto}
.cmWrap{max-width:980px;margin:0 auto;padding:22px 16px 40px}
.cmH1{font:900 34px Nunito;margin:6px 0 4px;color:#f4ead2}.cmSub{color:#b9c4b6;font:700 15px Nunito;margin:0 0 20px}
.cmCards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.cmCard{background:#212b27;border:1px solid #ffffff12;border-radius:18px;padding:18px;text-align:left;color:#ece6d6;display:flex;flex-direction:column;gap:8px;min-height:150px;transition:transform .12s,background .12s}
.cmCard:hover{background:#28352f;transform:translateY(-2px)}
.cmCard b{font:900 21px Nunito;color:#f4ead2}.cmCard span{font:700 14px Nunito;color:#aab6a7;line-height:1.35}
.cmCard .ic{width:54px;height:54px;border-radius:14px;background:#2f3f38;display:flex;align-items:center;justify-content:center}
.cmCard .ic svg{width:44px;height:44px}
.cmList{display:flex;flex-direction:column;gap:10px}
.cmRow{display:flex;align-items:center;gap:14px;background:#212b27;border:2px solid transparent;border-radius:14px;padding:12px 14px;color:#ece6d6;text-align:left;width:100%}
.cmRow:hover{background:#28352f}.cmRow.on{border-color:#e8b04a;background:#2a3731}
.cmRow .av{width:48px;height:48px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:900 20px Nunito;color:#fff}
.cmRow .tx{flex:1;min-width:0}.cmRow .tx b{display:block;font:900 17px Nunito;color:#f4ead2}.cmRow .tx span{display:block;font:700 13px Nunito;color:#aab6a7;line-height:1.3}
.cmRow .rt{font:900 15px Nunito;color:#e8b04a;white-space:nowrap}
.cmSeg{display:inline-flex;background:#0f1412;border-radius:12px;padding:4px;gap:4px;flex-wrap:wrap}
.cmSeg button{border:0;background:transparent;color:#cdd5c9;font:800 14px Nunito;padding:8px 14px;border-radius:9px;min-height:36px}
.cmSeg button.on{background:#e8b04a;color:#1d1a12}
.cmLbl{font:900 13px Nunito;color:#8fa08d;text-transform:uppercase;letter-spacing:.8px;margin:18px 0 8px}
/* ---- game screen ---- */
.cmGame{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:16px;padding:8px}
.cmGame.port{flex-direction:column;gap:4px;justify-content:flex-start;padding-top:6px}
.cmCol{display:flex;flex-direction:column;gap:6px}
.cmSide{display:flex;flex-direction:column;gap:8px;width:300px;min-width:0}
.cmGame.port .cmSide{width:100%}
.cmBar{display:flex;align-items:center;gap:10px;height:44px;padding:0 4px;min-width:0}
.cmBar .av{width:36px;height:36px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;font:900 17px Nunito;color:#fff}
.cmBar .nm{min-width:0;flex:1;display:flex;flex-direction:column;justify-content:center}
.cmBar .nm b{font:900 15px Nunito;color:#f4ead2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cmBar .cap{display:flex;align-items:center;height:18px;white-space:nowrap;overflow:hidden}
.cmBar .cap svg{width:17px;height:17px;margin-right:-6px}
.cmBar .cap em{font:800 12px Nunito;color:#aab6a7;font-style:normal;margin-left:10px}
.cmClock{font:900 22px ui-monospace,Menlo,Consolas,monospace;background:#2b3330;color:#9aa69a;border-radius:8px;padding:4px 10px;min-width:96px;text-align:right;letter-spacing:.5px}
.cmClock.run{background:#ece6d6;color:#141716}.cmClock.low{background:#c8402e;color:#fff}
.cmClock.hide{display:none}
.cmBar .tm{width:10px;height:10px;border-radius:50%;flex:none;background:transparent}.cmBar .tm.on{background:#7fd36b;box-shadow:0 0 8px #7fd36b}
.cmPanel{background:#1c2421;border:1px solid #ffffff10;border-radius:14px;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.cmStatus{padding:10px 12px;font:800 14px Nunito;color:#dfe6d9;border-bottom:1px solid #ffffff10;min-height:42px;line-height:1.35}
.cmStatus.warn{color:#ffd07a}
.cmMoves{flex:1;overflow:auto;padding:6px 4px;font:700 14px ui-monospace,Menlo,Consolas,monospace;min-height:60px}
.cmMoves .mr{display:grid;grid-template-columns:38px 1fr 1fr;padding:2px 6px;border-radius:6px}
.cmMoves .mr:nth-child(odd){background:#ffffff06}
.cmMoves .n{color:#7d8b7b}.cmMoves .m{color:#e7e1d1;padding:1px 6px;border-radius:5px}.cmMoves .m.cur{background:#e8b04a33;color:#ffd98f}
.cmGame.port.tight .cmMoves{flex:none;height:auto;max-height:none;display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;white-space:nowrap;padding:6px 8px;min-height:0}
.cmGame.port.tight .cmMoves .mr{display:inline-flex;gap:2px;background:transparent;padding:0 4px}
.cmCtl{display:flex;gap:6px;padding:8px;border-top:1px solid #ffffff10;flex-wrap:wrap}
.cmCtl .cmBtn{flex:1;min-width:0;padding:0 8px}
.cmSide.narrow .cmCtl .cmBtn{font-size:0;gap:0;min-height:40px}.cmSide.narrow .cmCtl .cmBtn svg{width:20px;height:20px}
.cmOpen{padding:4px 12px 0;font:800 12px Nunito;color:#9fb29c;min-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* ---- board ---- */
.cmBoard{position:relative;width:var(--bs);height:var(--bs);border-radius:6px;overflow:hidden;box-shadow:0 10px 30px #0008;touch-action:none;flex:none}
.cmSqs,.cmPcs{position:absolute;inset:0}
.cmPcs{pointer-events:none}
.cmSq{position:absolute;width:12.5%;height:12.5%}
.cmSq.lt{background:#ebe7d3}.cmSq.dk{background:#6e9473}
.cmSq.last.lt{background:#f2dc8a}.cmSq.last.dk{background:#b9b25a}
.cmSq.sel.lt{background:#f7e27a}.cmSq.sel.dk{background:#c8c25b}
.cmSq.hint{box-shadow:inset 0 0 0 4px #4fc3ff}
.cmSq.mk-good{box-shadow:inset 0 0 0 5px #7fd36b}.cmSq.mk-bad{box-shadow:inset 0 0 0 5px #ef5a4a}
.cmSq .star{position:absolute;inset:14%;pointer-events:none;animation:cmPulse 1.6s ease-in-out infinite}.cmSq .star svg{width:100%;height:100%}@keyframes cmPulse{50%{transform:scale(1.1)}}
.cmSq.hov{box-shadow:inset 0 0 0 4px #ffffffaa}
.cmSq.chk{background:radial-gradient(circle,#ff3b2f 0%,#e2382c 35%,#e2382c00 75%)}
.cmSq .cr,.cmSq .cf{position:absolute;font:900 calc(var(--bs)/42) Nunito;pointer-events:none}
.cmSq .cr{left:4%;top:3%}.cmSq .cf{right:5%;bottom:2%}
.cmSq.lt .cr,.cmSq.lt .cf{color:#6e9473}.cmSq.dk .cr,.cmSq.dk .cf{color:#ebe7d3}
.cmSq .dot{position:absolute;left:36%;top:36%;width:28%;height:28%;border-radius:50%;background:#1a2a1c40;pointer-events:none}
.cmSq .ring{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 calc(var(--bs)/110) #1a2a1c48;pointer-events:none}
.cmP{position:absolute;left:0;top:0;width:12.5%;height:12.5%;transition:transform .2s cubic-bezier(.25,.8,.35,1),opacity .18s;will-change:transform}
.cmP.drag{transition:none;z-index:10;filter:drop-shadow(0 8px 6px #0006)}
.cmP.drag .cmPc{transform:scale(1.12)}
.cmP.gone{opacity:0}
.cmPc{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 1.5px #0005)}
.cmPromoBg{position:absolute;inset:0;background:#0006;z-index:20}
.cmPromo{position:absolute;width:12.5%;z-index:21;display:flex;flex-direction:column;background:#fff;border-radius:6px;box-shadow:0 6px 20px #000a;overflow:hidden}
.cmPromo button{border:0;background:#fff;padding:0;aspect-ratio:1;display:block;width:100%}.cmPromo button:hover{background:#e8b04a}
/* ---- modal ---- */
.cmModal{position:absolute;inset:0;z-index:40;background:#0009;display:flex;align-items:center;justify-content:center;padding:14px}
.cmModal .bx{background:#1f2925;border:1px solid #ffffff18;border-radius:20px;padding:22px;width:min(380px,100%);text-align:center;box-shadow:0 20px 60px #000c;max-height:100%;overflow:auto}
.cmModal h2{margin:4px 0 6px;font:900 28px Nunito;color:#f4ead2}.cmModal p{margin:0 0 16px;color:#b9c4b6;font:700 15px Nunito;line-height:1.4}
.cmModal .bs{display:flex;flex-direction:column;gap:8px}
.cmToast{position:absolute;left:50%;top:58px;transform:translateX(-50%);z-index:50;background:#e8b04a;color:#1d1a12;font:900 15px Nunito;padding:10px 16px;border-radius:12px;box-shadow:0 8px 24px #0008;pointer-events:none;max-width:92vw;text-align:center}
.cmInput{background:#0f1412;border:2px solid #ffffff1a;border-radius:10px;color:#f4ead2;font:800 16px Nunito;padding:0 12px;min-height:44px;outline:none;min-width:0}
.cmInput:focus{border-color:#e8b04a}
.cmCode{font:900 44px ui-monospace,Menlo,monospace;letter-spacing:8px;color:#e8b04a}
.cmBox{background:#212b27;border:1px solid #ffffff12;border-radius:16px;padding:16px}
.cmTag{display:inline-block;font:900 11px Nunito;letter-spacing:.6px;text-transform:uppercase;padding:3px 8px;border-radius:6px;background:#ffffff14;color:#cdd5c9}
.cmLearnTxt{padding:10px 12px;font:700 14px Nunito;line-height:1.45;color:#dfe6d9;overflow:auto}
.cmLearnTxt b{color:#ffd98f}
.cmFb{padding:8px 12px;font:900 15px Nunito;min-height:38px}
.cmFb.ok{color:#8fe07a}.cmFb.bad{color:#ff9a8a}
`;
/* ===== f_game: engine worker, bots, game screen ===== */
let CM_W=null,CM_WN=0;const CM_WCB={};
function cmWorker(){if(CM_W)return CM_W;const src=`const C=(${CMC_CORE.toString()})();const E=(${CMC_ENGINE.toString()})(C);onmessage=e=>{let r;try{r=E.think(e.data.pos,e.data.opt)}catch(x){r={move:0,err:String(x)}}postMessage({id:e.data.id,r})};`;
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));CM_W=new Worker(url);CM_W.onmessage=e=>{const f=CM_WCB[e.data.id];delete CM_WCB[e.data.id];f&&f(e.data.r)};CM_W.onerror=e=>{console.warn('cmc worker',e.message)};return CM_W}
function cmThink(p,opt){return new Promise(res=>{const id=++CM_WN;CM_WCB[id]=res;cmWorker().postMessage({id,pos:{fen:p.fen(),hist:p.hist,hhist:p.hhist},opt})})}
/* five computer opponents (names and rating guesses are original to Checkmate Club) */
const CM_BOTS=[
 {id:0,name:'Pip',lvl:'Beginner',elo:400,col:'#5aa469',bio:'Just learned how the horse moves. Leaves pieces hanging.',opt:{depth:1,multi:1},rand:.45,noise:220,blunder:.25},
 {id:1,name:'Marlow',lvl:'Novice',elo:800,col:'#3f8fc0',bio:'Knows the rules, sees one move ahead, forgets the rest.',opt:{depth:2,multi:1},rand:.12,noise:110,blunder:.14},
 {id:2,name:'Juniper',lvl:'Club player',elo:1200,col:'#a46ac2',bio:'Plays solid openings and spots most simple tactics.',opt:{depth:3,multi:1,time:900},rand:0,noise:45,blunder:.06,book:1},
 {id:3,name:'Baron Vex',lvl:'Expert',elo:1700,col:'#c9773a',bio:'Sharp and patient. Punishes loose pieces.',opt:{time:700,minDepth:4},rand:0,noise:12,blunder:0,book:1},
 {id:4,name:'The Archivist',lvl:'Master',elo:2200,col:'#c0443a',bio:'Has read every book in the club library. Thinks hard.',opt:{time:1800,minDepth:5},rand:0,noise:0,blunder:0,book:1}];
/* choose a move for a bot from the engine's root scores, with human-like errors at low levels */
function cmBotPick(bot,r,p){const L=r.scores&&r.scores.length?r.scores.slice():[{m:r.move,s:r.score}];L.sort((a,b)=>b.s-a.s);
 if(Math.random()<bot.rand){const legal=p.legal();return legal[Math.random()*legal.length|0]}
 if(Math.random()<bot.blunder&&L.length>2){const k=Math.min(L.length,6);return L[1+(Math.random()*(k-1)|0)].m}
 if(bot.noise){/* never miss a mate in one at any level above Beginner */if(L[0].s>29000&&bot.id>0)return L[0].m;let best=null,bs=-1e9;for(const x of L){const v=x.s+(Math.random()*2-1)*bot.noise;if(v>bs){bs=v;best=x.m}}return best}
 return r.move}
function cmMap(p){const m={};for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=p.b[s];if(pc)m[s]=(pc&8?'b':'w')+CM.CH[pc&7]}return m}
const cmIcon={flip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/></svg>',
 undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>',
 flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
 mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
 exit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
const fmtClock=ms=>{ms=Math.max(0,ms);if(ms<10000){const s=ms/1000;return '0:0'+s.toFixed(1)}const t=Math.ceil(ms/1000),m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s};
/* Generic game screen. cfg: {mode:'bot'|'net'|'learn', you:0|8 (side the user plays, or 'both'), names:{w,b}, cols:{w,b}, clock:ms|0, fen, bot, side panel extras} */
function cmGameScreen(root,cfg){
 const G={p:new CM.Pos().load(cfg.fen||CM.START),san:[],uci:[],over:null,clock:cfg.clock?[cfg.clock,cfg.clock]:null,tickAt:0,thinking:false,dead:false,startFen:cfg.fen||CM.START,lastBot:0};
 const you=cfg.you;const flipped=you===8;
 root.innerHTML='';const wrap=document.createElement('div');wrap.className='cmGame';root.appendChild(wrap);
 const mkBar=side=>{const d=document.createElement('div');d.className='cmBar';const nm=side?cfg.names.b:cfg.names.w;const col=side?cfg.cols.b:cfg.cols.w;
  d.innerHTML=`<div class="av" style="background:${col}">${(nm[0]||'?').toUpperCase()}</div><div class="nm"><b>${nm}</b><div class="cap"></div></div><span class="tm"></span><div class="cmClock ${G.clock?'':'hide'}"></div>`;return d};
 const barW=mkBar(0),barB=mkBar(8);if(cfg.mode==='learn'&&cfg.fen){barW.classList.add('nocap');barB.classList.add('nocap')}
 const col=document.createElement('div');col.className='cmCol';const bh=document.createElement('div');bh.style.position='relative';
 const side=document.createElement('div');side.className='cmSide';
 const panel=document.createElement('div');panel.className='cmPanel';
 panel.innerHTML=`<div class="cmStatus"></div><div class="cmOpen"></div><div class="cmExtra"></div><div class="cmMoves"></div><div class="cmCtl"></div>`;
 const stEl=panel.querySelector('.cmStatus'),mvEl=panel.querySelector('.cmMoves'),ctl=panel.querySelector('.cmCtl'),opEl=panel.querySelector('.cmOpen'),extra=panel.querySelector('.cmExtra');
 const board=cmBoard(bh,{canMove:s=>{if(G.over||G.thinking||G.dead||G.view)return false;const pc=G.p.b[s];if(!pc)return false;const c=pc&8;if(c!==G.p.turn)return false;return you==='both'||c===you},
  legalFrom:s=>G.p.legal().filter(m=>CM.mFrom(m)===s).map(m=>CM.mTo(m)),
  promoNeeded:(f,t)=>(G.p.b[f]&7)===CM.PAWN&&((t>>4)===7||(t>>4)===0),
  onMove:u=>{if(cfg.onUser&&cfg.onUser(u,G)===false){redraw(false);return}play(u,'user')}});
 if(flipped)board.flip(true);
 const btn=(html,cls,fn)=>{const b=document.createElement('button');b.className='cmBtn '+(cls||'');b.innerHTML=html;b.onclick=fn;const lab=b.textContent.trim();if(lab){b.title=lab;b.setAttribute('aria-label',lab)}return b};
 G.btn=btn;G.ctl=ctl;G.extra=extra;G.board=board;G.panel=panel;G.stEl=stEl;
 const layout=()=>{if(G.dead)return;const W=root.clientWidth,H=root.clientHeight;const port=W<H*1.05||W<620;wrap.classList.toggle('port',port);
  col.innerHTML='';side.innerHTML='';const top=board.S.flip?barW:barB,bot=board.S.flip?barB:barW;
  if(port){const bs=Math.floor(Math.min(W-8,H-2*44-14-(cfg.mode==='learn'?150:104)));wrap.style.setProperty('--bs',bs+'px');col.style.width=bs+'px';col.append(top,bh,bot);wrap.append(col,side);side.append(panel);side.style.width=Math.max(bs,Math.min(W-8,520))+'px';panel.style.maxHeight='';const ph=Math.max(80,H-bs-2*44-26);panel.style.height=ph+'px';wrap.classList.toggle('tight',ph<200)}
  else{const sw=Math.min(320,Math.max(230,W*0.3));side.classList.toggle('narrow',sw<290);const bs=Math.floor(Math.min(H-16,W-sw-40));wrap.style.setProperty('--bs',bs+'px');col.style.width=bs+'px';col.append(bh);side.style.width=sw+'px';side.append(top,panel,bot);panel.style.height=Math.max(120,bs-2*44-16)+'px';wrap.append(col,side)}};
 G.layout=layout;
 const ro=new ResizeObserver(()=>layout());ro.observe(root);
 /* ---------- rendering ---------- */
 function material(){const cnt={w:{},b:{}};for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const pc=G.p.b[s];if(!pc)continue;const k=CM.CH[pc&7];const c=pc&8?'b':'w';cnt[c][k]=(cnt[c][k]||0)+1}
  const init={P:8,N:2,B:2,R:2,Q:1};const V={P:1,N:3,B:3,R:5,Q:9};let mw=0,mb=0;const capBy={w:[],b:[]};
  for(const k of 'QRBNP'){mw+=(cnt.w[k]||0)*V[k];mb+=(cnt.b[k]||0)*V[k];const lostB=Math.max(0,init[k]-(cnt.b[k]||0)),lostW=Math.max(0,init[k]-(cnt.w[k]||0));for(let i=0;i<lostB;i++)capBy.w.push('b'+k);for(let i=0;i<lostW;i++)capBy.b.push('w'+k)}
  const ord='PNBRQ';for(const c of ['w','b'])capBy[c].sort((x,y)=>ord.indexOf(x[1])-ord.indexOf(y[1]));
  const put=(bar,list,diff)=>{bar.querySelector('.cap').innerHTML=list.map(c=>pieceSVG(c)).join('')+(diff>0?`<em>+${diff}</em>`:'')};put(barW,capBy.w,mw-mb);put(barB,capBy.b,mb-mw)}
 function renderMoves(){let h='';for(let i=0;i<G.san.length;i+=2){h+=`<div class="mr"><span class="n">${(i/2)+1}.</span><span class="m${i===G.san.length-1?' cur':''}">${G.san[i]}</span><span class="m${i+1===G.san.length-1?' cur':''}">${G.san[i+1]||''}</span></div>`}
  mvEl.innerHTML=h||'<div style="padding:8px;color:#7d8b7b;font:700 13px Nunito">No moves yet.</div>';if(wrap.classList.contains('port'))mvEl.scrollLeft=1e6;else mvEl.scrollTop=1e6}
 function status(){if(G.over){stEl.textContent=G.over.text;stEl.classList.remove('warn');return}const side=G.p.turn?'Black':'White';let t=side+' to move';
  if(cfg.mode==='bot')t=G.p.turn===you?'Your move':(cfg.names[G.p.turn?'b':'w']+' is thinking...');if(cfg.mode==='net')t=G.p.turn===you?'Your move':'Waiting for '+cfg.names[G.p.turn?'b':'w'];
  if(cfg.statusText)t=cfg.statusText(G,t)||t;if(G.p.inCheck())t+=' - check!';stEl.textContent=t;stEl.classList.toggle('warn',G.p.inCheck())}
 function redraw(anim,lastU){const lm=G.uci.length?G.uci[G.uci.length-1]:null;board.set(cmMap(G.p),{anim,last:lm?[CM.sqParse(lm.slice(0,2)),CM.sqParse(lm.slice(2,4))]:null,check:G.p.inCheck()?G.p.king[G.p.turn?1:0]:-1,mark:cfg.marks?cfg.marks(G):undefined});
  material();renderMoves();status();clockPaint();barW.querySelector('.tm').classList.toggle('on',!G.over&&G.p.turn===0);barB.querySelector('.tm').classList.toggle('on',!G.over&&G.p.turn===8);
  if(cfg.openingName)opEl.textContent=cfg.openingName(G.san)||'';G.onRedraw&&G.onRedraw()}
 G.redraw=redraw;G.status=status;
 /* ---------- clocks ---------- */
 function clockNow(i){if(!G.clock)return 0;let v=G.clock[i];if(!G.over&&G.tickAt&&((G.p.turn?1:0)===i))v-=performance.now()-G.tickAt;return v}
 function clockPaint(){if(!G.clock)return;[barW,barB].forEach((bar,i)=>{const c=bar.querySelector('.cmClock');const v=clockNow(i);c.textContent=fmtClock(v);c.classList.toggle('run',!G.over&&G.tickAt>0&&(G.p.turn?1:0)===i);c.classList.toggle('low',v<20000&&v>0&&(G.p.turn?1:0)===i&&!G.over)})}
 G.clockNow=clockNow;
 const iv=setInterval(()=>{if(G.dead){clearInterval(iv);return}if(!G.clock||G.over||!G.tickAt)return;clockPaint();const i=G.p.turn?1:0;const v=clockNow(i);
  if(v<=0&&(cfg.mode!=='net'||(i===(you?1:0)))){/* flag fall: a draw if the opponent cannot possibly mate */G.clock[i]=0;const opp=i?0:8;if(!G.p.canMate(opp))finish('draw','Draw - '+(i?'Black':'White')+' ran out of time, but the other side cannot checkmate');else finish(i?'w':'b',(i?'Black':'White')+' ran out of time');cfg.onFlag&&cfg.onFlag(i)}},100);
 /* ---------- moves ---------- */
 function play(u,who,o2){o2=o2||{};const m=G.p.fromUci(u);if(!m)return false;const fl=CM.mFlags(m);const L=G.p.legal();const s=G.p.san(m,L);
  if(G.clock){const i=G.p.turn?1:0;if(G.tickAt&&!G.over){G.clock[i]-=performance.now()-G.tickAt}if(o2.clk!=null)G.clock[i]=o2.clk;G.clock[i]=Math.max(0,G.clock[i])}
  G.p.make(m);G.p.st.length=0;G.san.push(s);G.uci.push(u);if(G.clock&&G.uci.length>=(cfg.clockAfter||1))G.tickAt=performance.now();
  if(!o2.silent){if(s.includes('#'))SND('check');else if(s.includes('+'))SND('check');else if(fl&CM.F_CASTLE)SND('castle');else if(fl&CM.F_PROMO)SND('promote');else if(fl&CM.F_CAP)SND('capture');else SND('move')}
  const st=cfg.noStatus?'':G.p.status();
  if(st){const loser=G.p.turn;const msg={checkmate:'Checkmate - '+(loser?'White':'Black')+' wins',stalemate:'Draw by stalemate',insufficient:'Draw - not enough pieces left to checkmate',threefold:'Draw by threefold repetition',fifty:'Draw by the 50-move rule'}[st];finish(st==='checkmate'?(loser?'w':'b'):'draw',msg,st)}
  redraw(!o2.noAnim,u);cfg.onMoved&&cfg.onMoved(u,who,G,o2);if(!G.over&&cfg.mode==='bot'&&G.p.turn!==you)botMove();return true}
 G.play=play;
 function finish(res,text,why){if(G.over)return;if(G.clock&&G.tickAt){const i=G.p.turn?1:0;G.clock[i]=Math.max(0,G.clock[i]-(performance.now()-G.tickAt))}G.tickAt=0;G.over={res,text,why};setTimeout(()=>SND('end'),150);board.lock(true);redraw(false);cfg.onOver&&cfg.onOver(G.over,G)}
 G.finish=finish;
 async function botMove(){const bot=cfg.bot;G.thinking=true;status();const myPly=G.uci.length;const t0=performance.now();
  let u=null;if(bot.book&&cfg.book){u=cfg.book(G.uci)}
  if(!u){const opt=Object.assign({},bot.opt);if(!opt.time)opt.time=4000;const r=await cmThink(G.p,opt);if(G.dead||G.uci.length!==myPly)return;const m=cmBotPick(bot,r,G.p);u=m?G.p.uci(m):null}
  const wait=Math.max(0,(bot.id<2?500:350)-(performance.now()-t0));await new Promise(r=>setTimeout(r,wait));if(G.dead||G.uci.length!==myPly)return;G.thinking=false;if(u)play(u,'bot');else status()}
 G.botMove=botMove;
 G.undo=()=>{/* take back the bot's reply and your move */if(G.thinking||G.uci.length===0)return;const n=G.over?(G.p.turn===you?2:1):(G.p.turn===you?2:1);const keep=G.uci.slice(0,Math.max(0,G.uci.length-n));G.over=null;board.lock(false);G.p=new CM.Pos().load(G.startFen);G.san=[];G.uci=[];for(const x of keep){const m=G.p.fromUci(x);G.san.push(G.p.san(m));G.p.make(m);G.p.st.length=0;G.uci.push(x)}redraw(true);if(cfg.mode==='bot'&&G.p.turn!==you)botMove()};
 G.destroy=()=>{G.dead=true;ro.disconnect();clearInterval(iv)};
 layout();redraw(false);
 if(cfg.mode==='bot'&&G.p.turn!==you)setTimeout(()=>{if(!G.dead)botMove()},500);
 return G}
/* ===== g_learn: openings trainer + basic lessons ===== */
const CM_OPEN=[
 {id:'italian',name:'Italian Game',side:0,line:'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O',
  about:'White develops fast and aims the bishop at f7, the weakest square near the black king. The quiet c3 and d3 build a strong center slowly, so White can push d4 later when it hurts most.',
  ideas:['Knight and bishop come out before anything else.','The c4 bishop stares at f7.','c3 prepares a later d4 pawn break.','Castle early to keep the king safe.'],
  notes:{2:'Develop the knight and attack the e5 pawn.',4:'The bishop points straight at f7.',6:'c3 gets ready to play d4 later.',10:'Castle and tuck the king away.'}},
 {id:'ruy',name:'Ruy Lopez',side:0,line:'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O',
  about:'One of the oldest and richest openings. The bishop on b5 pressures the knight that defends e5. White castles, puts a rook on e1 and builds a big center with c3 and d4.',
  ideas:['Bb5 puts pressure on the defender of e5.','If Black kicks the bishop with a6 and b5, it retreats to b3 and keeps aiming at f7.','Re1 protects e4 and supports the center.'],
  notes:{4:'Pin pressure: the bishop hits the knight that guards e5.',6:'Keep the bishop: step back to a4.',8:'Castle. e4 is not really hanging yet.',10:'The rook guards e4.',12:'Retreat to b3, still aiming at f7.',14:'c3 prepares d4.'}},
 {id:'sicilian',name:'Sicilian Defense',side:8,line:'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
  about:'Black answers 1.e4 with a flank pawn. After the c-pawn trades for White\'s d-pawn, Black has an extra center pawn and an open c-file to attack on. The a6 move keeps White pieces off b5 and prepares queenside play.',
  ideas:['c5 fights for d4 without copying White.','Trading c-pawn for d-pawn gives Black two center pawns.','a6 is a small but useful move: it controls b5.'],
  notes:{1:'Fight for d4 from the side.',3:'d6 keeps White\'s knight out of e5 and frees the bishop.',5:'Take back: trade a wing pawn for a center pawn.',7:'Develop and hit the e4 pawn.',9:'Control b5 and prepare b5 yourself.'}},
 {id:'french',name:'French Defense',side:8,line:'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7',
  about:'Black builds a solid wall with e6 and d5. The position is closed and strategic: Black often attacks White\'s pawn chain at its base with c5 later. The light-squared bishop can be shut in, which is the price for the solid setup.',
  ideas:['e6 then d5 challenges e4 at once.','Black is very solid but a little cramped.','Later, c5 and f6 hit White\'s pawn chain.'],
  notes:{1:'Prepare d5.',3:'Challenge the e4 pawn right away.',5:'Develop and add more pressure on e4.',7:'Break the pin calmly.',9:'The knight steps back and will help play c5.'}},
 {id:'caro',name:'Caro-Kann Defense',side:8,line:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6',
  about:'Like the French, Black hits e4 with d5, but prepares it with c6 so the light-squared bishop can come out first. A very sturdy defense with few weaknesses.',
  ideas:['c6 supports d5.','After the trade on e4, the bishop develops to f5 before e6.','Black\'s pawn structure is healthy and hard to attack.'],
  notes:{1:'Prepare d5 with the c-pawn.',3:'Strike the center.',5:'Trade off White\'s e-pawn.',7:'Bishop out before playing e6.',9:'Keep the bishop on the good diagonal.'}},
 {id:'qg',name:'Queen\'s Gambit',side:0,line:'d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3',
  about:'White offers the c-pawn to pull Black\'s d-pawn away from the center. It is not a real sacrifice, since White can usually win the pawn back. Here Black declines with e6 and White develops smoothly with pressure on d5.',
  ideas:['c4 attacks the d5 pawn from the side.','Nc3 and Bg5 add pressure on d5 and its defender.','e3 opens the bishop on f1.'],
  notes:{2:'Offer the c-pawn to pull d5 away from the center.',4:'Develop and add pressure on d5.',6:'Pin the knight that guards d5.',8:'Free the f1 bishop.',10:'Develop the last minor piece and get ready to castle.'}},
 {id:'london',name:'London System',side:0,line:'d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3',
  about:'A simple system: White plays the same setup almost every game. The dark-squared bishop comes out to f4 before e3, then White builds a solid pyramid with c3, e3 and d4.',
  ideas:['Bishop to f4 before e3, so it is not locked in.','c3, d4 and e3 make a solid pawn triangle.','Keep the bishop: step back to g3 if challenged.'],
  notes:{2:'Get the bishop out before playing e3.',4:'Now e3 is fine, the bishop is already out.',6:'Develop the knight.',8:'Support d4 with c3.',10:'The other knight comes to d2, not c3.',12:'Keep the bishop instead of trading it.'}},
 {id:'kid',name:'King\'s Indian Defense',side:8,line:'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5',
  about:'Black lets White take the center, then strikes back at it. The bishop on g7 is a long-range cannon. After castling, Black hits the center with e5 and often attacks on the kingside later.',
  ideas:['Let White build a big center first.','The g7 bishop pressures the long diagonal.','Castle quickly, then fight back with e5.'],
  notes:{1:'Develop and control e4.',3:'Prepare the bishop on g7.',5:'The fianchetto bishop.',7:'d6 prepares e5.',9:'King to safety first.',11:'Now strike the center.'}},
 {id:'scotch',name:'Scotch Game',side:0,line:'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5',
  about:'White opens the center right away with d4. After the trades, White has a free and active game. Taking on c6 damages Black\'s pawns and e5 kicks the knight.',
  ideas:['d4 on move three opens lines at once.','Recapture with the knight in the center.','Trade on c6 and push e5 to gain space.'],
  notes:{4:'Hit the center straight away.',6:'Take back with the knight.',8:'Trade knights to double Black\'s pawns.',10:'Kick the knight and gain space.'}},
 {id:'english',name:'English Opening',side:0,line:'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6',
  about:'White starts on the flank and controls d5 from the side. With g3 and Bg2 the bishop sweeps the long diagonal. It is like a Sicilian with an extra move for White.',
  ideas:['c4 controls d5 without committing the center pawns.','The g2 bishop looks down the long diagonal.','Pieces first, pawn breaks later.'],
  notes:{0:'Control d5 from the side.',2:'Develop and guard d5 again.',4:'Prepare the bishop on g2.',6:'Trade a wing pawn for a center pawn.',8:'The bishop joins and hits the d5 knight.'}}];
/* resolve SAN lines into UCI once */
(()=>{for(const o of CM_OPEN){const p=new CM.Pos().load(CM.START);o.uci=[];o.san=o.line.split(' ');for(const s of o.san){const m=p.fromSan(s);if(!m)throw new Error('bad opening move '+o.id+' '+s);o.uci.push(p.uci(m));p.make(m)}}})();
function cmOpeningName(san){let best='',n=0;for(const o of CM_OPEN){let k=0;while(k<san.length&&k<o.san.length&&san[k]===o.san[k])k++;const need=Math.min(o.san.length,o.side===8?2:3);if(k>=need&&k>n){n=k;best=o.name}}return best}
function cmBook(uci){const c=CM_OPEN.filter(o=>o.uci.length>uci.length&&uci.every((u,i)=>o.uci[i]===u));if(!c.length||uci.length>10)return null;return c[Math.random()*c.length|0].uci[uci.length]}
/* lessons */
const CM_LESSONS=[
 {grp:'How the pieces move',items:[
  {id:'rook',name:'The Rook',fen:'7k/8/8/8/8/8/1R6/7K w - - 0 1',stars:['b7','f7','f3'],txt:'The rook moves in straight lines: up, down, left or right, as far as it likes. Collect all the stars.'},
  {id:'bishop',name:'The Bishop',fen:'7k/8/8/8/8/8/8/2B4K w - - 0 1',stars:['e3','b6','d8'],txt:'The bishop moves diagonally, any distance. It stays on squares of one color for the whole game. Collect the stars.'},
  {id:'queen',name:'The Queen',fen:'7k/8/8/8/8/8/8/3Q3K w - - 0 1',stars:['d6','g3','b3','b8'],txt:'The queen combines the rook and the bishop: straight lines and diagonals. She is your strongest piece.'},
  {id:'knight',name:'The Knight',fen:'7k/8/8/8/8/8/8/1N5K w - - 0 1',stars:['c3','e4','f6','d7'],txt:'The knight jumps in an L shape: two squares one way, then one square to the side. It is the only piece that can jump over others.'},
  {id:'king',name:'The King',fen:'7k/8/8/8/8/8/8/4K3 w - - 0 1',stars:['d2','d3','e4','f4'],txt:'The king moves one square in any direction. Keep him safe: if he is attacked and cannot escape, the game is over.'},
  {id:'pawn',name:'The Pawn',fen:'7k/8/8/8/8/8/4P3/K7 w - - 0 1',stars:['e4','e8'],txt:'Pawns move straight forward one square, or two on their first move. They capture diagonally. A pawn that reaches the last rank becomes a queen (or another piece).'}]},
 {grp:'Checkmate patterns',items:[
  {id:'back',name:'Back-rank mate',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',mate:1,txt:'The black king is trapped behind its own pawns. A rook on the back rank is checkmate. Find it!'},
  {id:'kiss',name:'Queen and king',fen:'7k/8/6K1/8/8/8/8/5Q2 w - - 0 1',mate:1,txt:'The king supports the queen. Check the king on the edge where he has no squares left. Careful: a quiet queen move here is stalemate!'},
  {id:'smother',name:'Smothered mate',fen:'6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',mate:1,txt:'The black king is boxed in by its own pieces. Only one piece can attack him without being blocked.'},
  {id:'ladder',name:'Rook ladder',fen:'6k1/8/8/8/8/8/R7/1R4K1 w - - 0 1',mate:2,txt:'Two rooks take turns checking, like climbing a ladder. One rook cuts off a rank, the other gives check. Mate in 2.'},
  {id:'scholar',name:'Attack on f7',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',mate:1,txt:'Queen and bishop both hit f7, which only the king defends. This is the famous early-game trap. Finish it.'}]},
 {grp:'Basic endgames',items:[
  {id:'kq',name:'King + Queen vs King',fen:'8/8/8/4k3/8/8/8/4K2Q w - - 0 1',goal:'mate',txt:'Use the queen to shrink the king\'s box, a knight\'s jump away from him. Then bring your king up and deliver mate. Watch out for stalemate.'},
  {id:'kr',name:'King + Rook vs King',fen:'8/8/8/4k3/8/8/8/R3K3 w - - 0 1',goal:'mate',txt:'The rook cuts the king off along a rank or file. Your king walks up to face the enemy king, then the rook checks along the edge.'},
  {id:'krr',name:'Two-rook ladder',fen:'8/8/3k4/8/8/8/8/R3K2R w - - 0 1',goal:'mate',txt:'You do not even need your king. The rooks take turns pushing the king to the edge, one rank at a time. If the king gets close to a rook, move it far away along the same rank.'},
  {id:'kp',name:'King + Pawn vs King',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promote',txt:'Your king is in front of the pawn on the sixth rank: this is a win. Step to the side to take the key squares, push the pawn, and make a queen without letting Black take it.'}]}];
/* ===== h_shell: overlay, menus, vs computer, Learn flows ===== */
const CMX={o:null,scr:null,G:null,cleanup:[]};window.__cmc=CMX;
function cmEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function cmToast(t,ms){if(!CMX.o)return;const d=document.createElement('div');d.className='cmToast';d.textContent=t;CMX.o.appendChild(d);setTimeout(()=>d.remove(),ms||2600)}
function cmModal(title,text,buttons){const m=document.createElement('div');m.className='cmModal';m.innerHTML=`<div class="bx"><h2>${cmEsc(title)}</h2><p>${cmEsc(text)}</p><div class="bs"></div></div>`;const bs=m.querySelector('.bs');
 for(const [lab,cls,fn] of buttons){const b=document.createElement('button');b.className='cmBtn big '+(cls||'');b.textContent=lab;b.onclick=()=>{m.remove();fn&&fn()};bs.appendChild(b)}CMX.o.appendChild(m);return m}
function cmClearGame(){if(CMX.G){try{CMX.G.destroy()}catch(e){}CMX.G=null}CMX.cleanup.forEach(f=>{try{f()}catch(e){}});CMX.cleanup=[];CMX.o&&CMX.o.querySelectorAll('.cmModal,.cmToast').forEach(e=>e.remove())}
function cmSetTitle(sub,back){const t=CMX.o.querySelector('.cmTop .ttl');t.innerHTML=CREST(28)+'<span>Checkmate Club</span>'+(sub?`<small>${cmEsc(sub)}</small>`:'');const bb=CMX.o.querySelector('#cmBack');bb.style.display=back?'':'none';bb.onclick=back||null}
function cmOpen(opts){opts=opts||{};let o=document.getElementById('axO');if(o)o.remove();
 if(!document.getElementById('cmCss')){const st=document.createElement('style');st.id='cmCss';st.textContent=CM_CSS;document.head.appendChild(st)}
 o=document.createElement('div');o.id='axO';o.className='cmc';CMX.o=o;
 o.innerHTML=`<div class="cmTop"><button class="cmBtn cmExit" id="cmExit">${cmIcon.exit}Exit</button><button class="cmBtn ghost" id="cmBack" style="display:none">${cmIcon.back}<span>Back</span></button><div class="ttl"></div><button class="cmBtn ghost" id="cmSnd" aria-label="Sound">${SND.isOn()?cmIcon.snd:cmIcon.mute}</button></div><div class="cmScr"></div>`;
 document.body.appendChild(o);document.body.classList.add('cmcOn');CMX.scr=o.querySelector('.cmScr');
 o.querySelector('#cmSnd').onclick=e=>{const on=SND.toggle();e.currentTarget.innerHTML=on?cmIcon.snd:cmIcon.mute};
 o.querySelector('#cmExit').onclick=()=>cmExit();
 const kd=e=>{if(e.key==='Escape'){const m=o.querySelector('.cmModal');if(m)return;}e.stopPropagation()};o.addEventListener('keydown',kd);
 try{if(window.GBX){GBX.gm='ch';window.PQMPF&&PQMPF.send()}}catch(e){}
 if(opts.join)cmNetJoin(opts.join);else if(opts.resume)cmNetResume(opts.resume);else if(opts.party)cmFriendScreen();else cmHome()}
function cmExit(){cmClearGame();try{cmNetLeave(true)}catch(e){}if(CMX.o){CMX.o.remove();CMX.o=null}document.body.classList.remove('cmcOn');try{if(window.GBX){GBX.gm='';if(GBX.go&&GBX.go.g==='ch')GBX.go=null;window.PQMPF&&PQMPF.send()}}catch(e){}try{if(typeof window.gbHome==='function')window.gbHome()}catch(e){}}
function cmHome(){cmClearGame();cmSetTitle('',null);const W=CMX.scr;
 const ic=(c)=>`<div class="ic">${pieceSVG(c)}</div>`;
 W.innerHTML=`<div class="cmWrap"><div class="cmH1">Welcome to the club</div><p class="cmSub">Classic chess with a computer that fits your level, friendly lessons and games with your friends.</p>
 <div class="cmCards"><button class="cmCard" id="cmGoBot">${ic('wN')}<b>Play the Computer</b><span>Five opponents, from total beginner to master. Take back a move whenever you like.</span></button>
 <button class="cmCard" id="cmGoFr">${ic('bQ')}<b>Play a Friend</b><span>Send a join code through your party lobby and play live. Optional 5 or 10 minute clock.</span></button>
 <button class="cmCard" id="cmGoLearn">${ic('wB')}<b>Learn</b><span>Train ten famous openings move by move, learn how the pieces move, checkmate patterns and basic endgames.</span></button></div></div>`;
 W.querySelector('#cmGoBot').onclick=cmBotScreen;W.querySelector('#cmGoFr').onclick=cmFriendScreen;W.querySelector('#cmGoLearn').onclick=cmLearnScreen}
/* ---------- vs computer ---------- */
function cmBotScreen(){cmClearGame();cmSetTitle('Play the Computer',cmHome);let sel=1,colr='r';try{sel=Math.max(0,Math.min(4,+localStorage.getItem('cmc_bot')||1));colr=localStorage.getItem('cmc_col')||'r'}catch(e){}
 const W=CMX.scr;W.innerHTML=`<div class="cmWrap" style="max-width:640px"><div class="cmH1">Choose your opponent</div><div class="cmList" id="cmBots"></div>
 <div class="cmLbl">Play as</div><div class="cmSeg" id="cmCol"><button data-c="w">White</button><button data-c="r">Random</button><button data-c="b">Black</button></div>
 <div style="margin-top:22px"><button class="cmBtn pri big" id="cmPlay" style="width:100%">Play</button></div></div>`;
 const paint=()=>{W.querySelector('#cmBots').innerHTML=CM_BOTS.map(b=>`<button class="cmRow${b.id===sel?' on':''}" data-b="${b.id}"><div class="av" style="background:${b.col}">${b.name.replace('The ','')[0]}</div><div class="tx"><b>${b.name}</b><span>${b.lvl} - ${b.bio}</span></div><div class="rt">${b.elo}</div></button>`).join('');
  W.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{sel=+e.dataset.b;paint()});W.querySelectorAll('#cmCol button').forEach(e=>{e.classList.toggle('on',e.dataset.c===colr);e.onclick=()=>{colr=e.dataset.c;paint()}})};paint();
 W.querySelector('#cmPlay').onclick=()=>{try{localStorage.setItem('cmc_bot',sel);localStorage.setItem('cmc_col',colr)}catch(e){}const you=colr==='w'?0:colr==='b'?8:(Math.random()<.5?0:8);cmBotGame(CM_BOTS[sel],you)}}
function cmBotGame(bot,you,fen){cmClearGame();cmSetTitle('vs '+bot.name,cmBotScreen);SND('start');
 const me=(()=>{try{return (window.PQMP&&PQMP.name)||'You'}catch(e){return 'You'}})()||'You';
 const names=you===0?{w:me,b:bot.name+' ('+bot.elo+')'}:{w:bot.name+' ('+bot.elo+')',b:me};const cols=you===0?{w:'#3c6e5a',b:bot.col}:{w:bot.col,b:'#3c6e5a'};
 const G=cmGameScreen(CMX.scr,{mode:'bot',you,names,cols,bot,fen,book:cmBook,openingName:fen?null:cmOpeningName,
  onOver:(ov)=>{setTimeout(()=>{if(CMX.G!==G)return;const win=ov.res===(you?'b':'w'),draw=ov.res==='draw';cmModal(draw?'Draw':win?'You won!':bot.name+' wins',ov.text,[['Play again','pri',()=>cmBotGame(bot,you===0?8:0)],['Take back a move','',()=>{CMX.G&&CMX.G.undo()}],['Choose opponent','',cmBotScreen]])},700)}});
 CMX.G=G;G.ctl.append(G.btn(cmIcon.undo+'Undo','',()=>G.undo()),G.btn(cmIcon.flip+'Flip','',()=>{G.board.flip();G.layout();G.redraw(false)}),G.btn(cmIcon.flag+'Resign','',()=>{if(G.over)return;cmModal('Resign?','The game will count as a loss.',[['Resign','pri',()=>G.finish(you?'w':'b','You resigned')],['Keep playing','',null]])}),G.btn(cmIcon.plus+'New','',cmBotScreen));
 G.layout();return G}
/* ---------- Learn ---------- */
function cmLearnScreen(){cmClearGame();cmSetTitle('Learn',cmHome);let done={};try{done=JSON.parse(localStorage.getItem('cmc_learn')||'{}')}catch(e){}
 const tick=id=>done[id]?'<span class="cmTag" style="background:#3f7a45;color:#e8ffe0">Done</span>':'';
 const W=CMX.scr;W.innerHTML=`<div class="cmWrap"><div class="cmH1">Learn</div><p class="cmSub">Pick an opening to train, or start with the basics.</p>
 <div class="cmLbl">Openings</div><div class="cmCards" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${CM_OPEN.map(o=>`<button class="cmCard" data-o="${o.id}" style="min-height:0"><div style="display:flex;gap:8px;align-items:center"><span class="cmTag">${o.side?'Play Black':'Play White'}</span>${tick('o_'+o.id)}</div><b>${o.name}</b><span>${cmEsc(o.about.split('. ')[0])}.</span></button>`).join('')}</div>
 ${CM_LESSONS.map(g=>`<div class="cmLbl">${g.grp}</div><div class="cmList">${g.items.map(l=>`<button class="cmRow" data-l="${l.id}"><div class="av" style="background:#2f3f38">${pieceSVG(l.id==='bishop'?'wB':l.id==='queen'?'wQ':l.id==='knight'?'wN':l.id==='king'||l.goal?'wK':l.id==='pawn'?'wP':'wR').replace('class="cmPc"','class="cmPc" style="width:38px;height:38px"')}</div><div class="tx"><b>${l.name}</b><span>${cmEsc(l.txt.split('. ')[0])}.</span></div>${tick('l_'+l.id)}</button>`).join('')}</div>`).join('')}</div>`;
 W.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>cmOpeningTrainer(CM_OPEN.find(o=>o.id===e.dataset.o)));
 W.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{for(const g of CM_LESSONS)for(const l of g.items)if(l.id===e.dataset.l)cmLesson(l)})}
function cmMarkDone(id){try{const d=JSON.parse(localStorage.getItem('cmc_learn')||'{}');d[id]=1;localStorage.setItem('cmc_learn',JSON.stringify(d))}catch(e){}}
function cmLearnPanel(G,html){G.extra.innerHTML=`<div class="cmLearnTxt">${html}</div><div class="cmFb"></div>`;G.panel.querySelector('.cmMoves').style.display='none';return G.extra.querySelector('.cmFb')}
function cmOpeningTrainer(op){cmClearGame();cmSetTitle(op.name,cmLearnScreen);SND('start');const you=op.side;let wrong=0,hintStep=0;
 const names=you===0?{w:'You',b:'Coach'}:{w:'Coach',b:'You'};const cols=you===0?{w:'#3c6e5a',b:'#7b6a3a'}:{w:'#7b6a3a',b:'#3c6e5a'};
 let fbEl=null;const expect=G=>op.uci[G.uci.length];
 const say=(t,cls)=>{if(fbEl){fbEl.textContent=t;fbEl.className='cmFb '+(cls||'')}};
 const G=cmGameScreen(CMX.scr,{mode:'learn',you,names,cols,
  statusText:(G)=>G.uci.length>=op.uci.length?'Line complete':(G.p.turn===you?'Your move - move '+(Math.floor(G.uci.length/2)+1):'Coach is replying...'),
  onUser:(u,G)=>{const e=expect(G);if(!e)return true;if(u===e){wrong=0;hintStep=0;return true}
   wrong++;SND('wrong');const em=G.p.fromUci(e);const es=G.p.san(em);G.board.hint([]);
   if(wrong>=2){say('Not quite. The move here is '+es+' - play it on the board.','bad');G.board.hint([CM.sqParse(e.slice(0,2)),CM.sqParse(e.slice(2,4))])}else say('Not quite - try again. Hint: move the piece on '+e.slice(0,2)+'.','bad');
   if(wrong===1)G.board.hint([CM.sqParse(e.slice(0,2))]);return false},
  onMoved:(u,who,G)=>{G.board.hint([]);const n=G.uci.length-1;const note=op.notes[n];if(who==='user')say(note?'Good! '+note:'Good move!','ok');
   if(G.uci.length>=op.uci.length){cmMarkDone('o_'+op.id);setTimeout(()=>{if(CMX.G!==G)return;SND('good');cmModal('Line complete!',op.name+': '+op.ideas.join(' '),[['Practice again','pri',()=>cmOpeningTrainer(op)],['Play on vs the computer','',()=>cmBotGame(CM_BOTS[2],you,G.p.fen())],['Back to Learn','',cmLearnScreen]])},700);return}
   if(G.p.turn!==you)setTimeout(()=>{if(CMX.G===G&&!G.dead)G.play(op.uci[G.uci.length],'coach')},650)}});
 CMX.G=G;fbEl=cmLearnPanel(G,`<b>${cmEsc(op.name)}</b><br>${cmEsc(op.about)}<ul style="margin:8px 0 0;padding-left:18px">${op.ideas.map(i=>`<li>${cmEsc(i)}</li>`).join('')}</ul>`);
 G.ctl.append(G.btn(cmIcon.bulb+'Hint','',()=>{const e=expect(G);if(!e||G.p.turn!==you)return;hintStep++;if(hintStep===1){G.board.hint([CM.sqParse(e.slice(0,2))]);say('Move the piece on '+e.slice(0,2)+'.')}else{G.board.hint([CM.sqParse(e.slice(0,2)),CM.sqParse(e.slice(2,4))]);say('Play '+G.p.san(G.p.fromUci(e))+'.')}}),
  G.btn(cmIcon.undo+'Restart','',()=>cmOpeningTrainer(op)),G.btn(cmIcon.flip+'Flip','',()=>{G.board.flip();G.layout();G.redraw(false)}));
 say(you===0?'You are White. Make the first move of the '+op.name+'.':'You are Black. The coach plays first.');G.layout();
 if(you===8)setTimeout(()=>{if(CMX.G===G)G.play(op.uci[0],'coach')},800);return G}
function cmLesson(l){cmClearGame();const grp=CM_LESSONS.find(g=>g.items.includes(l));cmSetTitle(l.name,cmLearnScreen);SND('start');
 const stars=new Set((l.stars||[]).map(CM.sqParse));let fbEl=null,userMoves=0;const say=(t,c)=>{if(fbEl){fbEl.textContent=t;fbEl.className='cmFb '+(c||'')}};
 const next=()=>{const all=[].concat(...CM_LESSONS.map(g=>g.items));const i=all.indexOf(l);return all[i+1]};
 const win=(t)=>{cmMarkDone('l_'+l.id);SND('good');const nx=next();setTimeout(()=>{if(!CMX.o)return;cmModal('Well done!',t,[nx?['Next: '+nx.name,'pri',()=>cmLesson(nx)]:['Back to Learn','pri',cmLearnScreen],['Try again','',()=>cmLesson(l)],['Back to Learn','',cmLearnScreen]].filter((x,i,a)=>!(i===2&&!nx)))},500)};
 const fail=(t)=>{SND('wrong');setTimeout(()=>{if(!CMX.o)return;cmModal('Try again',t,[['Try again','pri',()=>cmLesson(l)],['Back to Learn','',cmLearnScreen]])},600)};
 const cfg={mode:'learn',you:0,names:{w:'You',b:'Coach'},cols:{w:'#3c6e5a',b:'#7b6a3a'},fen:l.fen,
  statusText:()=>l.stars?('Stars left: '+stars.size):(l.mate?'White to move - mate in '+l.mate:'White to move'),
  onMoved:(u,who,G)=>{if(who==='bot')return;userMoves++;
   if(l.stars){const t=CM.sqParse(u.slice(2,4));if(stars.has(t)){stars.delete(t);SND('good')}G.p.turn=0;G.p.ep=-1;G.p.rehash();G.redraw(false);if(!stars.size){win('You collected every star in '+userMoves+' moves.')}else say(stars.size+' to go.','ok');return}
   if(G.over){if(G.over.why==='checkmate'&&G.over.res==='w')win(l.mate?'Checkmate! That is the '+l.name.toLowerCase()+'.':'Checkmate! You know the '+l.name+' ending.');else if(G.over.res==='draw')fail(G.over.text+'. Make sure the black king always has a legal move until the final blow.');return}
   if(l.goal==='promote'&&u.length===5){const k=G.p.king[1],qs=CM.sqParse(u.slice(2,4));const caps=G.p.legal().some(m=>CM.mTo(m)===qs);if(!caps){win('Your pawn became a queen. From here you know how to mate.');return}}
   if(l.mate&&userMoves>=l.mate){fail('That was not checkmate. Look for a check that leaves the king no escape squares.');return}
   setTimeout(async()=>{if(CMX.G!==G||G.over)return;G.thinking=true;G.redraw(false);const r=await cmThink(G.p,{time:500,minDepth:3});if(CMX.G!==G)return;G.thinking=false;if(r.move)G.play(G.p.uci(r.move),'bot')},350)},
  onOver:(ov,G)=>{if(ov.res==='b')fail('Black got away. Try again.');if(l.goal==='promote'&&ov.res==='draw')fail(ov.text+'. Keep your king in front of the pawn.')}};
 if(l.stars)cfg.noStatus=1;
 if(l.stars)cfg.marks=G=>Object.fromEntries([...stars].map(s=>[s,'star']));
 const G=cmGameScreen(CMX.scr,cfg);CMX.G=G;
 fbEl=cmLearnPanel(G,`<span class="cmTag">${cmEsc(grp.grp)}</span><br><b>${cmEsc(l.name)}</b><br>${cmEsc(l.txt)}`);G.redraw(false);
 G.ctl.append(G.btn(cmIcon.undo+'Restart','',()=>cmLesson(l)),G.btn(cmIcon.back+'All lessons','',cmLearnScreen));G.layout();return G}
/* chess works in portrait too: release the app's landscape lock while the club is open */
document.addEventListener('fullscreenchange',()=>{if(CMX.o){try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}}});
CMX.api={cmGameScreen,cmThink,CM,CM_OPEN,CM_LESSONS,CM_BOTS,cmBotGame,cmOpeningTrainer,cmLesson,cmMap};
window.__checkmateClub=o=>{try{cmOpen(o||{})}catch(e){console.error('Checkmate Club',e)}};
/* ===== i_net: play a friend online through the Game Clash party lobby ===== */
const CMN={N:null,seen:{},toast:null};
const cmLob=()=>{try{return window.gbLob?gbLob():{on:false,peers:[]}}catch(e){return {on:false,peers:[]}}};
const cmUid=()=>{try{return String(window.GBX&&GBX.uid||'')||'x'}catch(e){return 'x'}};
const cmMyName=()=>{try{return (window.PQMP&&PQMP.name)||'You'}catch(e){return 'You'}};
const CM_TC=[[0,'No clock'],[300000,'5 min'],[600000,'10 min']];
function cmFriendScreen(){cmClearGame();cmNetLeave(true);cmSetTitle('Play a Friend',cmHome);let tc=0,cc='r';try{tc=+localStorage.getItem('cmc_tc')||0;cc=localStorage.getItem('cmc_fcol')||'r'}catch(e){}
 const W=CMX.scr;W.innerHTML=`<div class="cmWrap" style="max-width:620px"><div class="cmH1">Play a Friend</div><p class="cmSub">Both of you join the same party lobby, then one of you starts the game.</p><div class="cmBox" id="cmLobBox"></div>
 <div class="cmLbl">Clock</div><div class="cmSeg" id="cmTc">${CM_TC.map(([v,l])=>`<button data-t="${v}">${l}</button>`).join('')}</div>
 <div class="cmLbl">You play</div><div class="cmSeg" id="cmFc"><button data-c="w">White</button><button data-c="r">Random</button><button data-c="b">Black</button></div>
 <div style="margin-top:22px"><button class="cmBtn pri big" id="cmStart" style="width:100%">Start game</button><div id="cmFMsg" style="margin-top:10px;font:800 14px Nunito;color:#ffd07a;min-height:20px"></div></div></div>`;
 const seg=()=>{W.querySelectorAll('#cmTc button').forEach(b=>{b.classList.toggle('on',+b.dataset.t===tc);b.onclick=()=>{tc=+b.dataset.t;try{localStorage.setItem('cmc_tc',tc)}catch(e){}seg()}});W.querySelectorAll('#cmFc button').forEach(b=>{b.classList.toggle('on',b.dataset.c===cc);b.onclick=()=>{cc=b.dataset.c;try{localStorage.setItem('cmc_fcol',cc)}catch(e){}seg()}})};seg();
 const msg=t=>{const m=W.querySelector('#cmFMsg');if(m)m.textContent=t};
 let lastSig='';const paint=(force)=>{const L=cmLob();const box=W.querySelector('#cmLobBox');if(!box)return;const sig=JSON.stringify([L.on,L.code,L.peers.map(p=>p.n+p.u)]);if(sig===lastSig&&!force)return;lastSig=sig;
  if(!window.PQMPF){box.innerHTML='<b>The party lobby is still loading.</b> Give it a second.';return}
  if(!L.on){box.innerHTML=`<div style="font:900 17px Nunito;margin-bottom:10px">Join a party lobby</div><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="cmInput" id="cmNm" maxlength="14" placeholder="Your name" style="flex:1 1 140px" value="${cmEsc((window.PQMP&&PQMP.name)||'')}"><button class="cmBtn pri" id="cmHost" style="min-height:44px">Host new lobby</button></div>
   <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input class="cmInput" id="cmCd" maxlength="8" placeholder="Code from your friend" style="flex:1 1 140px;text-transform:uppercase"><button class="cmBtn" id="cmJoin" style="min-height:44px">Join with code</button></div>`;
   const nm=box.querySelector('#cmNm'),cd=box.querySelector('#cmCd');[nm,cd].forEach(i=>i.onkeydown=e=>e.stopPropagation());
   box.querySelector('#cmHost').onclick=()=>{const nc=PQMPF.newCode();try{GBX.lead=nc;GBX.pk=null;localStorage.setItem('gb_lead',nc)}catch(e){}PQMPF.join(nc,nm.value);setTimeout(()=>paint(true),300)};
   box.querySelector('#cmJoin').onclick=()=>{const c=(cd.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<3){msg('Type the code your friend gave you first.');cd.focus();return}try{GBX.lead='';localStorage.removeItem('gb_lead')}catch(e){}PQMPF.join(c,nm.value);setTimeout(()=>paint(true),300)};return}
  box.innerHTML=`<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div><div class="cmLbl" style="margin:0 0 2px">Lobby code</div><div class="cmCode" id="cmLobCode">${cmEsc(L.code)}</div></div><div style="flex:1;min-width:160px;font:800 14px Nunito;color:#b9c4b6">${L.peers.length?'In the lobby: <b style="color:#f4ead2">'+L.peers.map(p=>cmEsc(p.n)).join(', ')+'</b>':'Waiting for your friend. Tell them this code.'}</div><button class="cmBtn ghost" id="cmLeaveL">Leave lobby</button></div>`;
  box.querySelector('#cmLeaveL').onclick=()=>{try{PQMPF.leave()}catch(e){}setTimeout(()=>paint(true),300)}};
 paint(true);const iv=setInterval(()=>{if(!document.body.contains(W)||!W.querySelector('#cmLobBox')){clearInterval(iv);return}paint(false)},700);CMX.cleanup.push(()=>clearInterval(iv));
 W.querySelector('#cmStart').onclick=()=>{const L=cmLob();if(!L.on){msg('Host or join a lobby first.');return}if(!L.peers.length){msg('Your friend is not in the lobby yet.');return}
  const gid=(Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3));const hc=cc==='r'?(Math.random()<.5?'w':'b'):cc;
  const go={g:'ch',n:gid,tc,hc,hu:cmUid(),hn:cmMyName(),t:Date.now()};try{GBX.go=go;PQMPF.send()}catch(e){}CMN.seen[gid]=1;cmNetStart({gid,col:hc,tc,opp:L.peers[0].n});};
 CMN.onFriendScreen=true;CMX.cleanup.push(()=>{CMN.onFriendScreen=false})}
/* invitations: watch the lobby for a friend's challenge (works from any screen) */
setInterval(()=>{try{const L=cmLob();if(!L.on||!L.peers.length)return;for(const p of L.peers){const g=p.gx&&p.gx.go;if(!g||g.g!=='ch'||!g.n||CMN.seen[g.n])continue;if(g.hu===cmUid())continue;if(Date.now()-(+g.t||0)>10*60000&&g.t){CMN.seen[g.n]=1;continue}CMN.seen[g.n]=1;
  if(CMX.o&&CMN.onFriendScreen){cmNetJoin(g);return}cmInviteToast(p.n,g)}}catch(e){}},900);
function cmInviteToast(who,g){if(CMN.toast)CMN.toast.remove();const d=document.createElement('div');CMN.toast=d;d.id='cmInvite';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:400;background:#1f2925;color:#f4ead2;border:2px solid #e8b04a;border-radius:16px;padding:12px 14px;font:800 15px Nunito,system-ui;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:94vw;box-shadow:0 10px 30px rgba(0,0,0,.5)';
 const tx=document.createElement('span');tx.textContent=who+' challenged you to a game of Checkmate Club'+(g.tc?' ('+(g.tc/60000)+' min)':'')+'.';
 const j=document.createElement('button');j.textContent='Join';j.style.cssText='min-height:42px;border:0;border-radius:10px;background:#e8b04a;color:#1d1a12;font:900 15px Nunito;padding:0 18px;cursor:pointer';
 const n=document.createElement('button');n.textContent='Not now';n.style.cssText='min-height:42px;border:0;border-radius:10px;background:#ffffff1a;color:#f4ead2;font:800 14px Nunito;padding:0 12px;cursor:pointer';
 d.append(tx,j,n);document.body.appendChild(d);const kill=()=>{d.remove();if(CMN.toast===d)CMN.toast=null};n.onclick=kill;setTimeout(kill,30000);
 j.onclick=()=>{kill();try{const gi=document.getElementById('gbIntro');gi&&gi.remove()}catch(e){}if(CMX.o)cmNetJoin(g);else cmOpen({join:g})}}
function cmNetJoin(g){cmNetStart({gid:g.n,col:g.hc==='w'?'b':'w',tc:+g.tc||0,opp:g.hn||'Friend'})}
/* ---------- the live game ---------- */
function cmNetLeave(full){const N=CMN.N;if(!N)return;N.dead=true;clearInterval(N.iv);try{N.offs.forEach(f=>f())}catch(e){}if(full){try{N.room&&N.room.leave()}catch(e){}CMN.N=null}}
function cmSaveLive(N){try{if(!N||N.dead)return;const G=N.G;localStorage.setItem('cmc_live',JSON.stringify({gid:N.gid,col:N.col0,g:N.g,tc:N.tc,opp:N.opp,at:Date.now(),mv:N.moves.join(' '),clk:G&&G.clock?[G.clockNow(0),G.clockNow(1)]:null,res:G&&G.over?1:0}))}catch(e){}}
function cmNetResume(sv){cmNetStart({gid:sv.gid,col:sv.col0||sv.col,tc:sv.tc,opp:sv.opp,g:sv.g,mv:sv.mv?sv.mv.split(' ').filter(Boolean):[],clk:sv.clk,resumed:1})}
function cmNetStart(o){cmClearGame();cmNetLeave(true);
 const N={gid:o.gid,col0:o.col,g:o.g||0,tc:o.tc||0,opp:o.opp||'Friend',moves:[],room:null,offs:[],dead:false,oppU:'',oppSeen:Date.now(),oppPresent:false,goneAt:0,rmWant:-1,oppRm:-1,res:null,rtt:0,pend:o.mv||[],pendClk:o.clk||null};CMN.N=N;
 const colFor=g=>((g%2===0)?o.col:(o.col==='w'?'b':'w'));
 cmSetTitle('vs '+N.opp,()=>{if(N.G&&!N.G.over){cmModal('Leave the game?','Leaving counts as resigning.',[['Resign and leave','pri',()=>{N.resign();cmFriendScreen()}],['Stay','',null]])}else cmFriendScreen()});
 const pres=()=>{if(!N.room||N.dead)return;const G=N.G;N.room.presence({cmc:{gid:N.gid,u:cmUid(),nm:cmMyName(),g:N.g,col:N.col,mv:N.moves.join(' '),clk:G&&G.clock?[Math.round(G.clockNow(0)),Math.round(G.clockNow(1))]:null,res:N.res,rm:N.rmWant}}).catch(()=>{});cmSaveLive(N)};
 const emit=(k,d)=>{if(!N.room||N.dead)return;N.room.emit('cmc',Object.assign({gid:N.gid,g:N.g,k,u:cmUid()},d||{})).catch(()=>{})};
 N.emit=emit;N.pres=pres;
 function newGame(){N.col=colFor(N.g);N.moves=[];N.res=null;N.rmWant=-1;const you=N.col==='w'?0:8;const me=cmMyName();
  const names=you===0?{w:me,b:N.opp}:{w:N.opp,b:me};const cols=you===0?{w:'#3c6e5a',b:'#8a5a9e'}:{w:'#8a5a9e',b:'#3c6e5a'};SND('start');
  const G=cmGameScreen(CMX.scr,{mode:'net',you,names,cols,clock:N.tc||(window.__cmcTestTc||0),openingName:cmOpeningName,
   statusText:(G,t)=>N.goneAt&&!G.over?(N.opp+' disconnected - '+Math.max(0,Math.ceil(60-(Date.now()-N.goneAt)/1000))+'s left to come back'):(!N.oppPresent&&!G.over&&!G.uci.length?'Connecting to '+N.opp+'...':t),
   onMoved:(u,who,G,o2)=>{N.moves=G.uci.slice();if(who==='user'){const i=you?1:0;emit('mv',{n:G.uci.length-1,mu:u,cl:G.clock?Math.round(G.clock[i]):null})}pres()},
   onFlag:()=>{if(!N.res){N.res={r:G.over.res,t:G.over.text};emit('fl',{r:G.over.res,t:G.over.text});pres()}},
   onOver:(ov)=>{if(!N.res){N.res={r:ov.res,t:ov.text}}pres();setTimeout(()=>{if(CMX.G!==G)return;showEnd(ov)},700)}});
  CMX.G=G;N.G=G;
  G.ctl.append(G.btn(cmIcon.flip+'Flip','',()=>{G.board.flip();G.layout();G.redraw(false)}),G.btn(cmIcon.flag+'Resign','',()=>{if(G.over)return;cmModal('Resign?','Your friend wins this game.',[['Resign','pri',()=>N.resign()],['Keep playing','',null]])}),N.rmBtn=G.btn(cmIcon.plus+'Rematch','',()=>askRematch()));N.rmBtn.disabled=true;
  G.onRedraw=()=>{if(N.rmBtn)N.rmBtn.disabled=!G.over};G.layout();G.redraw(false);pres()}
 function showEnd(ov){const you=N.col==='w'?'w':'b';const win=ov.res===you,draw=ov.res==='draw';
  N.endM=cmModal(draw?'Draw':win?'You won!':N.opp+' wins',ov.text,[['Rematch (swap colors)','pri',()=>askRematch()],['Look at the board','',null],['Back to lobby','',()=>cmFriendScreen()]])}
 function askRematch(){if(!N.G||!N.G.over)return;N.rmWant=N.g;emit('rm',{});pres();if(N.oppRm===N.g){startRematch();return}cmToast('Rematch sent. Waiting for '+N.opp+'...',4000);if(N.rmBtn){N.rmBtn.textContent='Waiting...';N.rmBtn.disabled=true}}
 function startRematch(){if(N.endM)N.endM.remove();N.g++;N.oppRm=-1;cmToast('Rematch! Colors swapped.',2200);newGame()}
 N.resign=()=>{const G=N.G;if(!G||G.over)return;const you=N.col;const r=you==='w'?'b':'w';const t=(you==='w'?'White':'Black')+' resigned';emit('rs',{r,t});N.res={r,t};G.finish(r,t)};
 /* incoming moves: validated against our own rules before they touch the board */
 function applyRemote(list,clk){const G=N.G;if(!G||G.over)return;if(list.length<=G.uci.length)return;for(let i=0;i<G.uci.length;i++)if(list[i]!==G.uci[i]){console.warn('cmc: move lists differ');return}
  for(let i=G.uci.length;i<list.length;i++){const last=i===list.length-1;if(!G.p.fromUci(list[i])){console.warn('cmc: illegal remote move',list[i]);return}G.play(list[i],'remote',{clk:last&&clk!=null?clk:null,silent:!last,noAnim:!last})}}
 function onEv(m){const d=m&&m.data;if(!d||d.gid!==N.gid||d.u===cmUid()||N.dead)return;
  if(d.k==='png'){emit('pog',{t:d.t,to:d.u});return}if(d.k==='pog'){if(d.to===cmUid())N.rtt=performance.now()-d.t;return}
  if(d.g!==N.g){return}const G=N.G;
  if(d.k==='mv'&&G){if(d.n===G.uci.length){const pc=G.p.fromUci(d.mu);if(!pc){console.warn('cmc: illegal move from friend',d.mu);return}G.play(d.mu,'remote',{clk:d.cl})}}
  else if((d.k==='rs'||d.k==='fl')&&G&&!G.over){N.res={r:d.r,t:d.t};G.finish(d.r,d.t)}
  else if(d.k==='rm'){N.oppRm=N.g;if(N.rmWant===N.g)startRematch();else cmToast(N.opp+' wants a rematch. Press Rematch to accept.',4000)}}
 function onPeers(ch){const ps=(ch&&ch.peers)||[];const op=ps.find(p=>!p.isMe&&p.presence&&p.presence.cmc&&p.presence.cmc.gid===N.gid&&p.presence.cmc.u!==cmUid());
  if(!op){if(N.oppPresent&&!N.goneAt){N.goneAt=Date.now();N.G&&N.G.status()}N.oppPresent=false;return}
  const c=op.presence.cmc;const was=N.oppPresent;N.oppPresent=true;if(!was&&N.G&&!N.G.over)setTimeout(()=>{N.G&&N.G.status()},0);N.goneAt=0;N.oppSeen=Date.now();if(c.nm&&c.nm!==N.opp){N.opp=c.nm}
  if(c.g>N.g&&N.rmWant===N.g){startRematch()}
  if(c.g===N.g){if(c.rm===N.g)N.oppRm=N.g;if(N.oppRm===N.g&&N.rmWant===N.g&&N.G&&N.G.over){startRematch();return}
   const list=(c.mv||'').split(' ').filter(Boolean);applyRemote(list,c.clk&&N.G&&N.G.clock?c.clk[list.length%2?0:1]:null);
   if(c.res&&N.G&&!N.G.over){N.res=c.res;N.G.finish(c.res.r,c.res.t)}}}
 newGame();
 /* restore after a refresh: replay our saved moves first */
 if(N.pend.length){const G=N.G;for(const u of N.pend){if(!G.p.fromUci(u))break;G.play(u,'restore',{silent:true,noAnim:true})}N.moves=G.uci.slice();if(N.pendClk&&G.clock){G.clock=[N.pendClk[0],N.pendClk[1]];G.tickAt=performance.now()}G.redraw(false)}
 N.iv=setInterval(()=>{if(N.dead)return;const G=N.G;if(G&&!G.over&&N.goneAt&&Date.now()-N.goneAt>60000){const r=N.col;N.res={r,t:N.opp+' left the game - you win'};G.finish(r,N.res.t)}if(G&&!G.over){if(N.goneAt){N.wasGone=1;G.status()}else if(N.wasGone){N.wasGone=0;G.status()}}
  if(N.room){const ps=N.room.peers();onPeers({peers:ps})}if(Math.random()<.25)emit('png',{t:performance.now()});cmSaveLive(N)},1000);
 const go=async()=>{try{const ns=await window.claude.use('room');if(!ns)throw new Error('no room');const r=await ns.join('cmc-'+N.gid);if(N.dead){r.leave();return}N.room=r;
  N.offs.push(r.on('cmc',onEv));N.offs.push(r.onPeers(onPeers));pres()}catch(e){console.warn('cmc room',e);cmToast('Could not connect to the game room. Check your internet.',5000)}};
 if(window.claude&&window.claude.use)go();else cmToast('Online play is not available here.',4000)}
/* refresh: rejoin a live game automatically */
(()=>{const tryResume=()=>{try{const sv=JSON.parse(localStorage.getItem('cmc_live')||'null');if(!sv||sv.res||!sv.gid||Date.now()-sv.at>15*60000)return;if(CMX.o)return;cmOpen({resume:sv})}catch(e){}};
 const wait=(n)=>{if(document.getElementById('gbHome')||n>40){setTimeout(tryResume,600);return}setTimeout(()=>wait(n+1),250)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>wait(0));else wait(0)})();
})();
