/* Game Clash web edition: code-based online play without accounts.
   Provides window.claude.use('room') through a public MQTT relay over secure websockets,
   so players only need to reach the internet (no direct computer-to-computer link). */
(function(){
if(window.claude&&window.claude.use)return;
const BROKERS=window.__MQ_URLS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081','peer:'];
/* ---- 'peer:' relay: a PeerJS (port 443) stand-in broker, so play still works on networks that block the MQTT ports.
   One player per room becomes the hub and relays; if the hub leaves, the others re-elect one. ---- */
function peerClient(){
 const H={},subs=new Set(),rooms={};let dead=false;
 const on=(e,f)=>{(H[e]||(H[e]=[])).push(f);return cl};const fire=(e,...a)=>(H[e]||[]).forEach(f=>{try{f(...a)}catch(x){}});
 const roomOf=t=>{const p=String(t).split('/');return p.length>2?p[1]:null};
 const local=(t,m)=>{if(subs.has(t))fire('message',t,{toString:()=>m})};
 function open(rn){if(rooms[rn]||dead)return rooms[rn];const hubId='gcmq9-'+rn.replace(/[^a-zA-Z0-9_-]/g,'-');
  const Rm=rooms[rn]={hub:false,peer:null,conns:{},hc:null,q:[],t:0};
  const bc=(m,ex)=>{for(const k in Rm.conns){const c=Rm.conns[k];if(c.open&&k!==ex)try{c.send(m)}catch(x){}}};Rm.bc=bc;
  const restart=()=>{if(dead)return;clearTimeout(Rm.t);try{Rm.peer&&Rm.peer.destroy()}catch(x){}Rm.peer=null;Rm.hc=null;Rm.hub=false;Rm.conns={};Rm.t=setTimeout(start,300+Math.random()*1200)};
  const client=()=>{const p=new Peer(window.__PJ||{});Rm.peer=p;
   p.on('open',()=>{const c=p.connect(hubId,{reliable:true});const to=setTimeout(()=>{if(!c.open)restart()},9000);
    c.on('open',()=>{clearTimeout(to);Rm.hc=c;const q=Rm.q;Rm.q=[];q.forEach(m=>{try{c.send(m)}catch(x){}})});
    c.on('data',m=>{if(m&&m.t)local(m.t,m.m)});c.on('close',restart);c.on('error',restart)});
   p.on('error',e=>{if(!e||e.type!=='browser-incompatible')restart()});p.on('disconnected',()=>{try{p.reconnect()}catch(x){}})};
  function start(){if(dead||typeof Peer==='undefined')return;let decided=false;const p=new Peer(hubId,window.__PJ||{});Rm.peer=p;
   p.on('open',()=>{decided=true;Rm.hub=true;const q=Rm.q;Rm.q=[];q.forEach(m=>bc(m));
    p.on('connection',c=>{c.on('open',()=>{Rm.conns[c.peer]=c});c.on('data',m=>{if(m&&m.t){local(m.t,m.m);bc(m,c.peer)}});const drop=()=>{delete Rm.conns[c.peer]};c.on('close',drop);c.on('error',drop)})});
   p.on('error',e=>{if(decided){if(e&&(e.type==='network'||e.type==='server-error'))restart();return}decided=true;try{p.destroy()}catch(x){}if(e&&e.type==='unavailable-id')client();else{Rm.t=setTimeout(start,3000)}});
   p.on('disconnected',()=>{try{p.reconnect()}catch(x){}})}
  start();return Rm}
 const cl={on,
  subscribe(t){subs.add(t);const r=roomOf(t);if(r)open(r);return cl},
  unsubscribe(t){subs.delete(t);return cl},
  publish(t,m){const r=roomOf(t);if(!r)return cl;const Rm=open(r);if(!Rm)return cl;const msg={t,m:String(m)};
   if(Rm.hub)Rm.bc(msg);else if(Rm.hc&&Rm.hc.open){try{Rm.hc.send(msg)}catch(x){}}else{Rm.q.push(msg);if(Rm.q.length>60)Rm.q.shift()}return cl},
  end(){dead=true;for(const k in rooms){try{rooms[k].peer&&rooms[k].peer.destroy()}catch(x){}}return cl}};
 setTimeout(()=>{if(typeof Peer!=='undefined')fire('connect');else{fire('error',new Error('no peerjs'));fire('close')}},0);
 return cl}
const NS='gameclash9/';
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const later=f=>Promise.resolve().then(f);
const safe=s=>String(s).toLowerCase().replace(/[^a-z0-9_-]/g,'-').slice(0,48);
const ME_ID=rid();
/* ---- relay connections: join EVERY broker at once so two players can never end up on different ones ---- */
const C={cls:[],subs:new Map(),ls:new Set(),seen:new Map()};
const anyOk=()=>C.cls.some(x=>x&&x.ok);
function seenId(u){if(!u)return false;if(C.seen.has(u))return true;C.seen.set(u,Date.now());if(C.seen.size>4000){const cut=Date.now()-20000;C.seen.forEach((t,k)=>{if(t<cut)C.seen.delete(k)})}return false}
function connectOne(slot){if(typeof mqtt==='undefined'||!mqtt.connect){console.warn('mqtt missing');return}
 const url=BROKERS[slot];const S=C.cls[slot]||(C.cls[slot]={ok:false,cl:null,fails:0});
 let cl;try{cl=url==='peer:'?peerClient():mqtt.connect(url,{clientId:'gc_'+ME_ID+'_'+slot+'_'+((Math.random()*1e4)|0),clean:true,reconnectPeriod:0,connectTimeout:8000,keepalive:20})}catch(e){setTimeout(()=>connectOne(slot),3000);return}
 S.cl=cl;let opened=false;
 cl.on('connect',()=>{opened=true;S.ok=true;S.fails=0;C.subs.forEach((n,t)=>{try{cl.subscribe(t)}catch(e){}});C.ls.forEach(f=>{try{f(true)}catch(e){}})});
 cl.on('message',(t,buf)=>{let d=null;try{d=JSON.parse(buf.toString())}catch(e){return}if(d&&d.u&&seenId(d.u))return;try{const X=window.__mqRx||(window.__mqRx={n:0,by:{}});X.n++;if(d&&d.i)X.by[d.i]=(X.by[d.i]||0)+1}catch(e){}C.ls.forEach(f=>{try{f(null,t,d)}catch(e){console.warn('room',e)}})});
 const drop=()=>{if(S.cl!==cl)return;S.ok=false;S.cl=null;try{cl.end(true)}catch(e){}if(!opened)S.fails++;if(!anyOk())C.ls.forEach(f=>{try{f(false)}catch(e){}});setTimeout(()=>connectOne(slot),opened?800:Math.min(15000,1000*S.fails))};
 cl.on('close',drop);cl.on('error',()=>{});cl.on('offline',drop)}
let started=false;function connect(){if(started)return;started=true;BROKERS.forEach((_,i)=>connectOne(i))}
const sub=t=>{C.subs.set(t,(C.subs.get(t)||0)+1);C.cls.forEach(S=>{if(S&&S.ok&&S.cl)try{S.cl.subscribe(t)}catch(e){}})};
const unsub=t=>{const n=(C.subs.get(t)||1)-1;if(n<=0){C.subs.delete(t);C.cls.forEach(S=>{if(S&&S.ok&&S.cl)try{S.cl.unsubscribe(t)}catch(e){}})}else C.subs.set(t,n)};
const pub=(t,o)=>{o.u=rid();seenId(o.u);const m=JSON.stringify(o);C.cls.forEach(S=>{if(S&&S.ok&&S.cl)try{S.cl.publish(t,m)}catch(e){}})};

function mkRoom(name){
 const P=NS+safe(name)+'/';const me=ME_ID+'-'+rid().slice(0,4);
 const R={me,mine:{},myAt:Date.now(),members:new Map(),subs:new Set(),first:new Set(),topics:{},csubs:new Set(),closed:false,lastSnap:new Map(),pq:0,connected:false};
 let snap=Object.freeze([]),sched=false;
 const build=()=>{const arr=[];R.members.forEach((m,id)=>arr.push(Object.freeze({peer:id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:m.p,updatedAt:m.t})));arr.push(Object.freeze({peer:me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:R.mine,updatedAt:R.myAt}));return Object.freeze(arr)};
 const fire=()=>{if(sched)return;sched=true;setTimeout(()=>{sched=false;if(R.closed)return;const prev=R.lastSnap,next=new Map();snap=build();snap.forEach(p=>next.set(p.peer,p));
   const joined=[],left=[],updated=[];next.forEach((p,id)=>{const o=prev.get(id);if(!o)joined.push(p);else if(o.presence!==p.presence)updated.push(p)});prev.forEach((p,id)=>{if(!next.has(id))left.push(p)});R.lastSnap=next;
   R.subs.forEach(h=>{const ch=R.first.has(h)?{peers:snap,joined,left,updated}:{peers:snap,joined:snap.slice(),left:[],updated:[]};R.first.add(h);try{h(ch)}catch(e){console.warn('room',e)}})},16)};
 const deliver=(from,topic,data)=>{const L=R.topics[topic];if(!L)return;const msg={topic,data,peer:from,by:null,isMe:from===me,sameTab:from===me,kind:'viewer',guest:false};L.forEach(h=>{try{h(msg)}catch(e){console.warn('room',e)}})};
 const setConn=c=>{if(R.connected===c)return;R.connected=c;R.csubs.forEach(f=>{try{f(c)}catch(e){}})};
 const L=(c,t,d)=>{if(R.closed)return;if(c===true){setConn(true);sendPres(true);return}if(c===false){setConn(false);return}
  if(!t||!d||typeof d!=='object'||t.indexOf(P)!==0)return;const rest=t.slice(P.length);
  if(rest==='p'){const id=d.i;if(typeof id!=='string'||id===me)return;if(d.x){if(R.members.delete(id))fire();return}const p=d.p&&typeof d.p==='object'?d.p:{};const o=R.members.get(id);const js=JSON.stringify(p);
   if(o&&o.js===js){o.t=Date.now();return}R.members.set(id,{p:Object.freeze(p),js,t:Date.now()});fire();if(!o)sendPres(true)}
  else if(rest==='e'){if(typeof d.k==='string')deliver(typeof d.f==='string'?d.f:'?',d.k,d.d)}};
 C.ls.add(L);sub(P+'p');sub(P+'e');connect();if(anyOk())setTimeout(()=>{setConn(true);sendPres(true)},0);
 let lastSent=0;
 function sendPres(now){if(R.closed)return;if(R.pq&&!now)return;const go=()=>{R.pq=0;lastSent=Date.now();pub(P+'p',{i:me,p:R.mine})};if(now){clearTimeout(R.pq);go();return}const wait=Math.max(0,120-(Date.now()-lastSent));R.pq=setTimeout(go,wait)}
 const hb=setInterval(()=>{if(R.closed)return;if(anyOk())pub(P+'p',{i:me,p:R.mine});const now=Date.now();let ch=false;R.members.forEach((m,id)=>{if(now-m.t>20000){R.members.delete(id);ch=true}});if(ch)fire()},2500);
 const api={name,
  presence(patch){if(!patch||typeof patch!=='object')return Promise.reject({code:'invalid_argument',message:'patch'});const m=Object.assign({},R.mine);for(const k in patch){if(patch[k]===null)delete m[k];else m[k]=patch[k]}
   try{if(JSON.stringify(m).length>8192)return Promise.reject({code:'invalid_argument',message:'presence too big'})}catch(e){return Promise.reject({code:'invalid_argument',message:'json'})}
   R.mine=Object.freeze(JSON.parse(JSON.stringify(m)));R.myAt=Date.now();fire();sendPres();return Promise.resolve()},
  emit(topic,data){if(R.closed)return Promise.resolve();pub(P+'e',{f:me,k:String(topic),d:data});return Promise.resolve()},
  on(topic,h){(R.topics[topic]||(R.topics[topic]=new Set())).add(h);return()=>{R.topics[topic]&&R.topics[topic].delete(h)}},
  peers(){return snap},
  onPeers(h){R.subs.add(h);later(()=>{if(R.subs.has(h))fire()});return()=>{R.subs.delete(h)}},
  connected(){return R.connected},
  onConnection(h){R.csubs.add(h);later(()=>{try{h(R.connected)}catch(e){}});return()=>R.csubs.delete(h)},
  leave(){if(R.closed)return Promise.resolve();pub(P+'p',{i:me,x:1});R.closed=true;clearInterval(hb);clearTimeout(R.pq);C.ls.delete(L);unsub(P+'p');unsub(P+'e');R.subs.clear();R.csubs.clear();R.topics={};if(LOB.rooms[name]===api)delete LOB.rooms[name];return Promise.resolve()},
  canSendToClaudeSession(){return Promise.resolve('off')},
  sendToClaudeSession(){return Promise.reject({code:'claude_unavailable',message:'off'})}};
 fire();addEventListener('pagehide',()=>{try{pub(P+'p',{i:me,x:1})}catch(e){}});
 return api}

const LOB={lobby:null,rooms:{}};
function roomNS(){if(LOB.lobby)return LOB.lobby;const base=mkRoom('lobby');
 base.join=name=>{if(typeof name==='string')name=name.toLowerCase();if(typeof name!=='string'||!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(name))return Promise.reject({code:'invalid_argument',message:'room name'});
  if(LOB.rooms[name])return Promise.resolve(LOB.rooms[name]);const r=mkRoom(name);LOB.rooms[name]=r;
  return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res(r)}};r.onConnection(c=>{if(c)fin()});setTimeout(fin,2500)})};
 LOB.lobby=base;return base}
window.claude={use(n){if(n==='room')return Promise.resolve(typeof mqtt!=='undefined'?roomNS():null);return Promise.resolve(null)}};
window.__GB_WEB=1;window.__GB_RELAY=1;
})();
