/* Golf Brawl web edition: code-based online play without accounts.
   Provides window.claude.use('room') backed by PeerJS (WebRTC). One member of
   each room is the relay host; if it leaves, the next member takes over. */
(function(){
if(window.claude&&window.claude.use)return;
const PFX='gbrawl7x-',CFG=window.__PJ||{debug:0};
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const later=f=>Promise.resolve().then(f);
const safe=s=>String(s).toLowerCase().replace(/[^a-z0-9_-]/g,'-').slice(0,48);

function mkRoom(name){
 const R={name,me:null,isHost:false,peer:null,hostConn:null,conns:new Map(),members:new Map(),mine:{},myAt:Date.now(),
  subs:new Set(),topics:{},csubs:new Set(),connected:false,closed:false,lastSnap:new Map(),first:new Set(),bq:0,pq:0,tries:0};
 const hostId=PFX+'h-'+safe(name);
 const setConn=c=>{if(R.connected===c)return;R.connected=c;R.csubs.forEach(f=>{try{f(c)}catch(e){}})};
 /* --- peers snapshot + change delivery --- */
 let snap=Object.freeze([]),sched=false;
 const build=()=>{const arr=[];R.members.forEach((m,id)=>{arr.push(Object.freeze({peer:id,by:null,isMe:id===R.me,sameTab:id===R.me,kind:'viewer',guest:false,presence:m.p,updatedAt:m.t}))});if(R.me&&!R.members.has(R.me))arr.push(Object.freeze({peer:R.me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:R.mine,updatedAt:R.myAt}));return Object.freeze(arr)};
 const fire=()=>{if(sched)return;sched=true;(window.requestAnimationFrame||setTimeout)(()=>{sched=false;if(R.closed)return;const prev=R.lastSnap,next=new Map();snap=build();snap.forEach(p=>next.set(p.peer,p));
   const joined=[],left=[],updated=[];next.forEach((p,id)=>{const o=prev.get(id);if(!o)joined.push(p);else if(o.presence!==p.presence)updated.push(p)});prev.forEach((p,id)=>{if(!next.has(id))left.push(p)});R.lastSnap=next;
   R.subs.forEach(h=>{const ch=R.first.has(h)?{peers:snap,joined,left,updated}:{peers:snap,joined:snap.slice(),left:[],updated:[]};R.first.add(h);try{h(ch)}catch(e){console.warn('room',e)}})})};
 const setMember=(id,p,t)=>{const o=R.members.get(id);if(o&&JSON.stringify(o.p)===JSON.stringify(p))return false;R.members.set(id,{p:Object.freeze(p||{}),t:t||Date.now()});return true};
 /* --- host side --- */
 const hostBroadcast=()=>{if(R.bq)return;R.bq=setTimeout(()=>{R.bq=0;const m=[];R.members.forEach((v,id)=>m.push([id,v.p]));const msg={t:'s',m};R.conns.forEach(c=>{try{c.open&&c.send(msg)}catch(e){}})},45)};
 const deliver=(from,topic,data)=>{const L=R.topics[topic];if(!L)return;const msg={topic,data,peer:from,by:null,isMe:from===R.me,sameTab:from===R.me,kind:'viewer',guest:false};L.forEach(h=>{try{h(msg)}catch(e){console.warn('room',e)}})};
 const hostRelay=(from,topic,data)=>{const msg={t:'e',f:from,k:topic,d:data};R.conns.forEach(c=>{try{c.open&&c.send(msg)}catch(e){}});deliver(from,topic,data)};
 const onHostConn=c=>{c.on('open',()=>{R.conns.set(c.peer,c);setMember(c.peer,{});fire();hostBroadcast()});
  c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.t==='p'&&d.p&&typeof d.p==='object'){if(setMember(c.peer,d.p)){fire();hostBroadcast()}}else if(d.t==='e'&&typeof d.k==='string')hostRelay(c.peer,d.k,d.d)});
  const gone=()=>{R.conns.delete(c.peer);if(R.members.delete(c.peer)){fire();hostBroadcast()}};c.on('close',gone);c.on('error',gone)};
 /* --- client side --- */
 const clientConnect=()=>{const c=R.peer.connect(hostId,{reliable:true,serialization:'json'});R.hostConn=c;
  const to=setTimeout(()=>{if(!c.open){try{c.close()}catch(e){}restart()}},9000);
  c.on('open',()=>{clearTimeout(to);R.tries=0;setConn(true);c.send({t:'p',p:R.mine})});
  c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.t==='s'&&Array.isArray(d.m)){const seen=new Set();let ch=false;d.m.forEach(([id,p])=>{if(typeof id!=='string')return;seen.add(id);if(id===R.me)return;if(setMember(id,p&&typeof p==='object'?p:{}))ch=true});[...R.members.keys()].forEach(id=>{if(!seen.has(id)&&id!==R.me){R.members.delete(id);ch=true}});if(ch)fire()}
   else if(d.t==='e'&&typeof d.k==='string')deliver(d.f,d.k,d.d)});
  const lost=()=>{clearTimeout(to);if(R.closed||R.hostConn!==c)return;setConn(false);restart()};c.on('close',lost);c.on('error',lost)};
 /* --- start / restart --- */
 const opts=()=>Object.assign({debug:0},CFG);
 function start(){if(R.closed)return;R.tries++;
  const P=new Peer(hostId,opts());R.peer=P;let decided=false;
  P.on('open',id=>{decided=true;R.isHost=true;R.me=id;R.members.clear();setMember(id,R.mine,R.myAt);setConn(true);fire();hostBroadcast()});
  P.on('connection',onHostConn);
  P.on('error',e=>{if(R.closed)return;const t=e&&e.type;
   if(!decided&&t==='unavailable-id'){decided=true;try{P.destroy()}catch(x){}const Q=new Peer(PFX+rid(),opts());R.peer=Q;R.isHost=false;
     Q.on('open',id=>{R.me=id;fire();clientConnect()});
     Q.on('error',e2=>{if(R.closed)return;const t2=e2&&e2.type;if(t2==='peer-unavailable'){restart()}else if(t2==='network'||t2==='server-error'||t2==='socket-error'||t2==='socket-closed'){restart()}});
     Q.on('disconnected',()=>{if(!R.closed&&!Q.destroyed)try{Q.reconnect()}catch(x){}});return}
   if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'||t==='unavailable-id')restart()});
  P.on('disconnected',()=>{if(!R.closed&&!P.destroyed&&R.isHost)try{P.reconnect()}catch(x){}})}
 let rt=0;function restart(){if(R.closed||rt)return;setConn(false);rt=setTimeout(()=>{rt=0;try{R.peer&&R.peer.destroy()}catch(e){}R.peer=null;R.hostConn=null;R.conns.clear();R.isHost=false;
   const keep=R.me;R.members.forEach((v,id)=>{if(id!==keep)R.members.delete(id)});fire();start()},Math.min(4000,300+Math.random()*900*Math.min(4,R.tries)))}
 if(typeof Peer!=='function'){console.warn('PeerJS missing');}else start();
 /* --- public API (claude room shape) --- */
 const sendPres=()=>{if(R.pq)return;R.pq=setTimeout(()=>{R.pq=0;if(R.isHost){if(R.me){setMember(R.me,R.mine,R.myAt);fire();hostBroadcast()}}else if(R.hostConn&&R.hostConn.open){try{R.hostConn.send({t:'p',p:R.mine})}catch(e){}}},40)};
 const api={name,
  presence(patch){if(!patch||typeof patch!=='object')return Promise.reject({code:'invalid_argument',message:'patch'});const m=Object.assign({},R.mine);for(const k in patch){if(patch[k]===null)delete m[k];else m[k]=patch[k]}
   try{if(JSON.stringify(m).length>4096)return Promise.reject({code:'invalid_argument',message:'presence over 4 KiB'})}catch(e){return Promise.reject({code:'invalid_argument',message:'json'})}
   R.mine=Object.freeze(JSON.parse(JSON.stringify(m)));R.myAt=Date.now();if(R.me){if(R.isHost)setMember(R.me,R.mine,R.myAt);fire()}sendPres();return Promise.resolve()},
  emit(topic,data){if(!R.connected||!R.me)return Promise.resolve();if(R.isHost)hostRelay(R.me,topic,data);else if(R.hostConn&&R.hostConn.open){try{R.hostConn.send({t:'e',k:topic,d:data})}catch(e){}}return Promise.resolve()},
  on(topic,h){(R.topics[topic]||(R.topics[topic]=new Set())).add(h);return()=>{R.topics[topic]&&R.topics[topic].delete(h)}},
  peers(){return snap},
  onPeers(h){R.subs.add(h);later(()=>{if(R.subs.has(h))fire()});return()=>{R.subs.delete(h)}},
  connected(){return R.connected},
  onConnection(h){R.csubs.add(h);later(()=>{try{h(R.connected)}catch(e){}});return()=>R.csubs.delete(h)},
  leave(){R.closed=true;clearTimeout(rt);setConn(false);try{R.hostConn&&R.hostConn.close()}catch(e){}R.conns.forEach(c=>{try{c.close()}catch(e){}});try{R.peer&&R.peer.destroy()}catch(e){}R.subs.clear();R.csubs.clear();R.topics={};if(LOB.rooms[name]===api)delete LOB.rooms[name];return Promise.resolve()},
  canSendToClaudeSession(){return Promise.resolve('off')},
  sendToClaudeSession(){return Promise.reject({code:'claude_unavailable',message:'off'})}};
 return api}

const LOB={lobby:null,rooms:{}};
function roomNS(){if(LOB.lobby)return LOB.lobby;const base=mkRoom('lobby');
 base.join=name=>{if(typeof name==='string')name=name.toLowerCase();if(typeof name!=='string'||!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(name))return Promise.reject({code:'invalid_argument',message:'room name'});
  if(LOB.rooms[name])return Promise.resolve(LOB.rooms[name]);const r=mkRoom(name);LOB.rooms[name]=r;
  return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res(r)}};r.onConnection(c=>{if(c)fin()});setTimeout(fin,2500)})};
 LOB.lobby=base;return base}
window.claude={use(n){if(n==='room')return Promise.resolve(typeof Peer==='function'?roomNS():null);return Promise.resolve(null)}};
window.__GB_WEB=1;
})();
