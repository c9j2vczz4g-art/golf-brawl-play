/* Game Clash website multiplayer: a stand-in for Claude's room feature, built on PeerJS.
   Only loaded by the website (not the Claude edition). One player per room acts as the hub
   and relays everyone's presence and events; if the hub leaves, someone else takes over. */
(function(){
  if (window.claude) return;
  let libP = null;
  const loadLib = () => libP || (libP = new Promise((res, rej) => {
    if (window.Peer) return res();
    const s = document.createElement('script'); s.src = 'peerjs.min.js';
    s.onload = () => res(); s.onerror = () => { libP = null; rej(new Error('peerjs failed to load')); };
    document.head.appendChild(s);
  }));
  const safe = n => String(n).toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 40);
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  function makeRoom(name) {
    const hubId = 'gameclash-v1-' + safe(name);
    const R = { cc: [], up: {}, me: null, hub: false, peer: null, hubConn: null, conns: {}, pres: {}, list: {}, onP: [], H: {}, closed: false };
    const fireP = () => {
      const peers = api.peers();
      R.onP.forEach(f => { try { f({ peers }) } catch (e) { console.warn(e) } });
    };
    const fireE = (t, from, d) => (R.H[t] || []).forEach(f => { try { f({ sameTab: false, peer: from, data: d }) } catch (e) { console.warn(e) } });
    const hubBroadcast = (msg, except) => Object.values(R.conns).forEach(c => { if (c.open && c.peer !== except) try { c.send(msg) } catch (e) {} });
    const hubSync = () => { hubBroadcast({ k: 'peers', list: R.list }); fireP(); };
    let api; let readyRes; const ready = new Promise(r => readyRes = r);

    function becomeClient() {
      const p = new Peer(rid(),window.__PJ||{}); R.peer = p; R.hub = false;
      p.on('open', id => {
        R.me = id; R.list = { [id]: R.pres };
        const c = p.connect(hubId, { reliable: true }); R.hubConn = c;
        c.on('open', () => { c.send({ k: 'pres', p: R.pres }); readyRes(); R.cc.forEach(f => { try { f(true) } catch (e) {} }); });
        c.on('data', m => {
          if (!m || typeof m !== 'object') return;
          if (m.k === 'peers') { const now = Date.now(); Object.keys(m.list).forEach(k => { if (JSON.stringify(m.list[k]) !== JSON.stringify(R.list[k])) R.up[k] = now }); R.list = Object.assign({}, m.list); R.list[R.me] = R.pres; fireP(); }
          else if (m.k === 'ev') fireE(m.t, m.from, m.d);
        });
        c.on('close', () => { R.cc.forEach(f => { try { f(false) } catch (e) {} }); if (!R.closed) setTimeout(restart, 300 + Math.random() * 1500); });
        c.on('error', () => {});
      });
      p.on('error', e => { if (!R.closed && /peer-unavailable|network|server|socket/.test(e && e.type || '')) setTimeout(restart, 800 + Math.random() * 1500); });
    }
    function becomeHub(p) {
      R.peer = p; R.hub = true; R.me = p.id; R.list = { [p.id]: R.pres }; readyRes(); hubSync(); R.cc.forEach(f => { try { f(true) } catch (e) {} });
      p.on('connection', c => {
        c.on('open', () => { R.conns[c.peer] = c; R.list[c.peer] = R.list[c.peer] || {}; hubSync(); });
        c.on('data', m => {
          if (!m || typeof m !== 'object') return;
          if (m.k === 'pres') { R.list[c.peer] = m.p || {}; R.up[c.peer] = Date.now(); hubSync(); }
          else if (m.k === 'ev') { hubBroadcast({ k: 'ev', t: m.t, d: m.d, from: c.peer }, c.peer); fireE(m.t, c.peer, m.d); }
        });
        const drop = () => { delete R.conns[c.peer]; delete R.list[c.peer]; hubSync(); };
        c.on('close', drop); c.on('error', drop);
      });
      p.on('disconnected', () => { if (!R.closed) try { p.reconnect() } catch (e) {} });
    }
    function start() {
      const p = new Peer(hubId,window.__PJ||{});
      let decided = false;
      p.on('open', () => { decided = true; becomeHub(p); });
      p.on('error', e => {
        if (decided) return; decided = true;
        try { p.destroy() } catch (x) {}
        if (e && e.type === 'unavailable-id') becomeClient(); else setTimeout(start, 1500);
      });
    }
    function restart() {
      if (R.closed) return;
      try { R.peer && R.peer.destroy() } catch (e) {}
      R.conns = {}; R.hubConn = null; start();
    }
    start();
    api = {
      presence(patch) {
        R.pres = Object.assign({}, R.pres, patch || {});
        if (R.me) R.list[R.me] = R.pres;
        if (R.hub) hubSync(); else if (R.hubConn && R.hubConn.open) try { R.hubConn.send({ k: 'pres', p: R.pres }) } catch (e) {}
        return Promise.resolve();
      },
      onPeers(f) { R.onP.push(f); if (R.me) setTimeout(fireP, 0); },
      peers() { return Object.keys(R.list).map(id => ({ peer: id, sameTab: id === R.me, kind: 'viewer', presence: R.list[id] || {}, updatedAt: R.up[id] || Date.now() })); },
      onConnection(f) { R.cc.push(f); if (R.me) setTimeout(() => f(true), 0); },
      on(t, f) { (R.H[t] = R.H[t] || []).push(f); },
      emit(t, d) {
        if (R.hub) hubBroadcast({ k: 'ev', t, d, from: R.me });
        else if (R.hubConn && R.hubConn.open) try { R.hubConn.send({ k: 'ev', t, d }) } catch (e) {}
        return Promise.resolve();
      },
      join: n => openRoom(String(name) + '~' + String(n)),
      leave() { R.closed = true; try { R.peer && R.peer.destroy() } catch (e) {} return Promise.resolve(); },
      ready
    };
    return api;
  }
  const open = {};
  async function openRoom(name) {
    await loadLib();
    if (open[name]) return open[name];
    const r = makeRoom(name); open[name] = r;
    const lv = r.leave; r.leave = () => { delete open[name]; return lv(); };
    await Promise.race([r.ready, new Promise(res => setTimeout(res, 8000))]);
    return r;
  }
  window.__gcWebRoom = 1;
  window.claude = { use: async n => { if (n !== 'room') return null; try { return await openRoom('lobby') } catch (e) { console.warn('room', e); return null } } };
})();
