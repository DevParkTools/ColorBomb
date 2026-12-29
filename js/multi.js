(() => {
const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
const CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PROTO = 1;
const SLOTS = 4;
const DROP_MS = 12000;
const LEVELS = ['쉬움', '보통', '어려움'];
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;font-family:var(--f);-webkit-tap-highlight-color:transparent}
button{font:inherit;cursor:pointer;border:0;touch-action:manipulation}
[hidden]{display:none!important}
.launch{position:fixed;z-index:3;padding:11px 18px;border-radius:999px;background:var(--a);color:var(--ai);font-weight:800;font-size:15px;border:3px solid var(--k);box-shadow:0 4px 0 var(--k);white-space:nowrap}
.launch:active{transform:translateY(3px);box-shadow:0 1px 0 var(--k)}
.wrap{position:fixed;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.62);overflow:auto;overscroll-behavior:contain}
.box{margin:auto;width:min(400px,100%);max-height:100%;overflow:auto;background:var(--b);color:var(--t);border:3px solid var(--k);border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:11px;text-align:center}
h2{font-size:22px;font-weight:900;line-height:1.25;word-break:keep-all}
p{font-size:14px;line-height:1.5;word-break:keep-all;opacity:.85}
.b{min-height:48px;padding:10px 14px;border-radius:13px;background:var(--a);color:var(--ai);font-weight:800;font-size:16px;border:2px solid var(--k);width:100%}
.b.s{background:transparent;color:var(--t);border-color:currentColor}
.b:active{filter:brightness(.9)}
.b:disabled{opacity:.45}
.b:focus-visible,.launch:focus-visible,input:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.row{display:flex;gap:9px}.row>*{flex:1;min-width:0}
input{width:100%;min-height:48px;border-radius:13px;border:2px solid var(--k);background:#fff;color:#111;font-weight:800;font-size:20px;text-align:center;text-transform:uppercase;letter-spacing:.2em;user-select:text;-webkit-user-select:text}
.code{font-size:42px;font-weight:900;letter-spacing:.16em;padding-left:.16em;user-select:text;-webkit-user-select:text}
.spin{width:36px;height:36px;margin:4px auto;border-radius:50%;border:5px solid var(--a);border-right-color:transparent;animation:r 1s linear infinite}
@keyframes r{to{transform:rotate(1turn)}}
.hud{position:fixed;left:50%;transform:translateX(-50%);z-index:2;display:flex;align-items:center;gap:8px;pointer-events:none;padding:5px 10px;border-radius:14px;background:rgba(0,0,0,.66);color:#fff;font-size:13px;font-weight:800;white-space:nowrap;max-width:96vw}
.hud b{font-size:16px;font-variant-numeric:tabular-nums}
.hud .me{color:#7ff0b0}.hud .ri{color:#ff9d9d}
.hud .tm{min-width:44px;text-align:center;background:rgba(255,255,255,.16);border-radius:9px;padding:3px 7px;font-variant-numeric:tabular-nums}
.hud .hot{background:#d62828}
.toast{position:fixed;left:50%;top:24%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#111;color:#fff;border:2px solid #fff;padding:9px 16px;border-radius:12px;font-weight:800;font-size:16px;max-width:90vw;text-align:center;word-break:keep-all}
.count{position:fixed;inset:0;z-index:4;pointer-events:none;display:flex;align-items:center;justify-content:center;font-size:120px;font-weight:900;color:#fff;-webkit-text-stroke:5px #111;paint-order:stroke fill}
.vs{display:flex;justify-content:center;align-items:center;gap:16px;font-size:14px;font-weight:700}
.vs b{display:block;font-size:30px;font-weight:900;font-variant-numeric:tabular-nums}
@media (max-height:430px){.box{padding:12px 16px;gap:7px;width:min(520px,100%)}h2{font-size:19px}.b,input{min-height:40px;font-size:15px}.code{font-size:32px}p{font-size:13px}}
@media (prefers-reduced-motion:reduce){.spin{animation-duration:4s}}
`;
let peerLib = null;

const makeCode = n => {
  const v = crypto.getRandomValues(new Uint32Array(n));
  let s = '';
  for (let i = 0; i < n; i++) s += CODE[v[i] % CODE.length];
  return s;
};
const makeRand = seed => {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
const withSeed = (seed, fn) => {
  const old = Math.random;
  Math.random = makeRand(seed);
  try { return fn(); } finally { Math.random = old; }
};
const loadPeer = () => {
  if (window.Peer) return Promise.resolve();
  if (peerLib) return peerLib;
  peerLib = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = BASE + 'vendor/peerjs.min.js';
    s.onload = ok;
    s.onerror = () => { peerLib = null; s.remove(); no(new Error('load')); };
    document.head.appendChild(s);
  });
  return peerLib;
};
const newSeed = () => 1 + Math.floor(Math.random() * 2147483000);
const fmt = n => Math.round(n).toLocaleString('ko-KR');

function setup(options) {
  const o = Object.assign({
    game: 'game', version: 1, title: '대전', desc: '', rule: 'score', time: 90, goal: 0,
    unit: '점', aiScore: [300, 600, 1000], aiWait: 12000, attackEvery: 0, attackText: '방해 공격!',
    theme: {}, hudTop: 6, launcher: null
  }, options);
  const theme = Object.assign({ accent: '#ffd23f', accentInk: '#1a1a1a', bg: '#fff8e7', ink: '#1a1a1a', line: '#1a1a1a', font: 'inherit' }, o.theme);
  const prefix = 'dp1-' + o.game.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + o.version + '-';
  const host = document.createElement('div');
  host.id = 'dp-multi';
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = CSS;
  const vars = document.createElement('div');
  const font = theme.font === 'inherit' ? getComputedStyle(document.body).fontFamily : theme.font;
  vars.style.cssText = `--a:${theme.accent};--ai:${theme.accentInk};--b:${theme.bg};--t:${theme.ink};--k:${theme.line}`;
  vars.style.setProperty('--f', font || 'sans-serif');
  root.append(style, vars);
  document.body.appendChild(host);
  for (const type of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu'])
    host.addEventListener(type, e => e.stopPropagation());

  let peer = null, conn = null, session = 0, match = null, panel = null, hud = null, launch = null;
  let waitTimer = 0, tickTimer = 0, toastTimer = 0, lastSeen = 0, mode = '', isHost = false, level = 1, pageOpen = false;
  let rematchMine = false, rematchTheirs = false, countTimers = [];

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const btn = (text, fn, sub) => {
    const b = el('button', sub ? 'b s' : 'b', text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const row = (...kids) => { const r = el('div', 'row'); r.append(...kids); return r; };
  const clearPanel = () => { if (panel) panel.remove(); panel = null; };
  const show = (...kids) => {
    clearPanel();
    panel = el('div', 'wrap');
    const box = el('div', 'box');
    box.setAttribute('role', 'dialog');
    box.append(...kids);
    panel.append(box);
    vars.append(panel);
    return box;
  };
  const toast = text => {
    const old = vars.querySelector('.toast');
    if (old) old.remove();
    const t = el('div', 'toast', text);
    vars.append(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 1700);
  };
  const raw = d => { if (conn && conn.open) { try { conn.send(d); } catch (_) {} } };

  const dropNet = () => {
    session++;
    clearTimeout(waitTimer);
    const c = conn, p = peer;
    conn = peer = null;
    if (c) { try { c.send({ t: 'bye' }); } catch (_) {} }
    setTimeout(() => {
      try { if (c) c.close(); } catch (_) {}
      try { if (p) p.destroy(); } catch (_) {}
    }, c ? 200 : 0);
  };
  const openPeer = (id, on) => {
    const s = session;
    const p = peer = new window.Peer(id, window.PEER_OPT || {});
    p.on('open', () => { if (s === session && p === peer && on.open) on.open(p); });
    p.on('error', e => { if (s === session && p === peer && on.error) on.error(e.type || '', p); });
    p.on('connection', c => {
      if (s !== session || p !== peer || conn) {
        c.on('open', () => { c.send({ t: 'busy' }); setTimeout(() => c.close(), 300); });
        return;
      }
      wire(c, true, on.lost);
    });
    return p;
  };
  const wire = (c, asHost, lost) => {
    const s = session;
    conn = c;
    isHost = asHost;
    let ready = false;
    const fail = why => {
      if (s !== session || conn !== c) return;
      if (ready) return rivalLeft();
      conn = null;
      try { c.close(); } catch (_) {}
      if (lost) lost(why);
    };
    const guard = setTimeout(() => { if (!ready) fail('timeout'); }, 9000);
    c.on('open', () => { if (!asHost) c.send({ t: 'hi', v: PROTO }); });
    c.on('data', d => {
      if (s !== session || conn !== c || !d || typeof d !== 'object') return;
      lastSeen = Date.now();
      if (!ready) {
        if (d.t === 'busy') { clearTimeout(guard); return fail('busy'); }
        if (asHost && d.t === 'hi') {
          if (d.v !== PROTO) { c.send({ t: 'busy' }); return; }
          ready = true;
          clearTimeout(guard);
          const seed = newSeed();
          c.send({ t: 'go', seed });
          matched(seed);
        } else if (!asHost && d.t === 'go') {
          ready = true;
          clearTimeout(guard);
          matched(d.seed);
        }
        return;
      }
      receive(d);
    });
    c.on('close', () => { clearTimeout(guard); fail('close'); });
    c.on('error', () => { clearTimeout(guard); fail('error'); });
  };
  const matched = seed => {
    clearTimeout(waitTimer);
    const p = peer;
    setTimeout(() => { try { if (p && !p.destroyed) p.disconnect(); } catch (_) {} }, 1500);
    begin(seed);
  };

  const menu = note => {
    dropNet();
    mode = '';
    pageOpen = true;
    const kids = [el('h2', '', o.title)];
    if (note) kids.push(el('p', '', note));
    else if (o.desc) kids.push(el('p', '', o.desc));
    kids.push(
      btn('무작위 상대 찾기', findRandom),
      row(btn('친구 방 만들기', hostFriend), btn('코드 입력', () => joinPage(''))),
      btn('AI와 대전', aiPage, true),
      btn('닫기', close, true)
    );
    show(...kids);
  };
  const aiPage = () => show(el('h2', '', 'AI 난이도'), row(...LEVELS.map((n, i) => btn(n, () => startAi(i)))), btn('뒤로', () => menu(), true));
  const startAi = n => {
    dropNet();
    mode = 'ai';
    level = n;
    isHost = true;
    begin(newSeed());
  };
  const waiting = (title, text, ...extra) => show(el('h2', '', title), ...extra, el('div', 'spin'), el('p', '', text), btn('AI와 바로 대전', () => startAi(1), true), btn('취소', () => menu(), true));
  const withPeer = async fn => {
    dropNet();
    const s = session;
    try { await loadPeer(); } catch (_) { if (s === session) menu('통신 모듈을 불러오지 못했습니다. AI 대전은 할 수 있습니다.'); return; }
    if (s === session) fn();
  };
  const hostFriend = () => {
    mode = 'friend';
    waiting('방 만드는 중', '잠시만 기다려 주세요.');
    withPeer(() => {
      const code = makeCode(5);
      const lost = () => {};
      openPeer(prefix + 'r' + code, {
        lost,
        open: () => {
          const url = location.href.split(/[?#]/)[0] + '?room=' + code;
          const share = btn('초대 링크 보내기', async () => {
            try {
              if (navigator.share) await navigator.share({ title: document.title, text: '대전 코드 ' + code, url });
              else { await navigator.clipboard.writeText(url); toast('링크를 복사했습니다'); }
            } catch (e) { if (e.name !== 'AbortError') toast('코드를 직접 알려 주세요'); }
          });
          waiting('친구 코드', '친구가 코드를 입력하면 바로 시작합니다.', el('div', 'code', code), share);
        },
        error: type => {
          if (type === 'unavailable-id') hostFriend();
          else if (!conn && type !== 'peer-unavailable') menu('대전 서버에 연결하지 못했습니다. AI 대전은 할 수 있습니다.');
        }
      });
    });
  };
  const joinPage = (value, note) => {
    dropNet();
    pageOpen = true;
    const input = el('input');
    input.maxLength = 5;
    input.value = value;
    input.autocapitalize = 'characters';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', '친구 코드');
    input.placeholder = '코드 5자리';
    const go = () => {
      const code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length === 5) joinFriend(code);
      else toast('코드 5자리를 입력해 주세요');
    };
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); };
    show(el('h2', '', '친구 코드 입력'), el('p', '', note || '친구 화면에 보이는 코드 5자리를 넣어 주세요.'), input, btn('입장', go), btn('뒤로', () => menu(), true));
    input.focus();
  };
  const joinFriend = code => {
    mode = 'friend';
    waiting('친구 방에 들어가는 중', '코드 ' + code);
    withPeer(() => {
      const fail = () => joinPage(code, '방을 찾지 못했습니다. 코드를 다시 확인해 주세요.');
      openPeer(prefix + 'g' + makeCode(12), {
        open: p => wire(p.connect(prefix + 'r' + code, { reliable: true, serialization: 'json' }), false, fail),
        error: type => {
          if (type === 'peer-unavailable') { conn = null; fail(); }
          else if (!conn) menu('대전 서버에 연결하지 못했습니다. AI 대전은 할 수 있습니다.');
        }
      });
    });
  };
  const findRandom = () => {
    mode = 'random';
    waiting('상대를 찾는 중', '상대가 없으면 AI가 대신 상대합니다.');
    withPeer(() => {
      const s = session, end = Date.now() + o.aiWait;
      const fallback = () => {
        if (s !== session || match) return;
        if (conn && Date.now() < end + 6000) { waitTimer = setTimeout(fallback, 500); return; }
        startAi(1);
        toast('지금은 상대가 없어 AI가 대신합니다');
      };
      waitTimer = setTimeout(fallback, o.aiWait);
      const swap = fn => {
        const old = peer;
        peer = conn = null;
        try { if (old) old.destroy(); } catch (_) {}
        if (s === session && !match) setTimeout(() => { if (s === session && !match) fn(); }, 150 + Math.random() * 350);
      };
      const seek = i => {
        const id = prefix + 'q' + i;
        openPeer(id, {
          lost: () => {},
          open: () => { if (i) setTimeout(() => { if (s === session && !match && !conn) swap(() => seek(0)); }, 3500); },
          error: type => {
            if (type === 'unavailable-id') swap(() => knock(i));
            else if (!conn && type !== 'peer-unavailable') startAi(1), toast('대전 서버에 연결하지 못해 AI가 대신합니다');
          }
        });
      };
      const knock = i => {
        const next = () => swap(() => seek((i + 1) % SLOTS));
        openPeer(prefix + 'g' + makeCode(12), {
          open: p => wire(p.connect(prefix + 'q' + i, { reliable: true, serialization: 'json' }), false, next),
          error: () => next()
        });
      };
      seek(0);
    });
  };

  const begin = seed => {
    clearPanel();
    clearTimeout(waitTimer);
    countTimers.forEach(clearTimeout);
    clearInterval(tickTimer);
    pageOpen = false;
    rematchMine = rematchTheirs = false;
    lastSeen = Date.now();
    const rand = makeRand(seed);
    const m = match = {
      mode, host: isHost, me: isHost ? 0 : 1, seed, rand, level, live: false, over: false, startedAt: 0,
      rival: { score: 0, done: false, extra: null }, score: 0, done: false, sent: 0, ai: null,
      send: d => { if (match === m && mode !== 'ai') raw({ t: 'd', d }); },
      attack: (n = 1, kind = '') => { if (match !== m || !m.live || m.over) return; if (mode !== 'ai') raw({ t: 'a', n, k: kind }); },
      finish: () => finishMine(m),
      result: win => { if (match === m && !m.over) { raw({ t: 'res', w: win === null ? null : !win }); conclude(win, 'result'); } },
      timeLeft: () => o.time ? Math.max(0, o.time - (m.startedAt ? (Date.now() - m.startedAt) / 1000 : 0)) : Infinity,
      quit: () => { if (match === m) leave(); }
    };
    if (mode === 'ai') m.ai = { rand: makeRand(newSeed()), target: o.aiScore[level] || 0, next: 0, hit: 0 };
    if (o.onPrepare) o.onPrepare(m);
    makeHud();
    const steps = ['3', '2', '1', '시작!'];
    const box = el('div', 'count');
    vars.append(box);
    countTimers = steps.map((x, i) => setTimeout(() => {
      box.textContent = x;
      if (i === 3) {
        if (match === m && !m.over) {
          m.live = true;
          m.startedAt = Date.now();
          if (o.onStart) o.onStart(m);
        }
        setTimeout(() => box.remove(), 500);
      }
    }, i * 800));
    tickTimer = setInterval(() => tick(m), 200);
  };
  const makeHud = () => {
    if (hud) hud.remove();
    hud = null;
    if (o.rule === 'custom' && !o.hudCustom) return;
    hud = el('div', 'hud');
    hud.style.top = `calc(env(safe-area-inset-top,0px) + ${o.hudTop}px)`;
    hud.innerHTML = '<span class="me">나 <b></b></span><span class="tm"></span><span class="ri"><i style="font-style:normal"></i> <b></b></span>';
    hud.querySelector('i').textContent = mode === 'ai' ? 'AI' : '상대';
    if (!o.time) hud.querySelector('.tm').textContent = 'VS';
    vars.append(hud);
  };
  const drawHud = m => {
    if (!hud) return;
    const [a, b] = hud.querySelectorAll('b');
    a.textContent = fmt(m.score);
    b.textContent = fmt(m.rival.score) + (m.rival.done ? ' 끝' : '');
    if (o.time) {
      const t = hud.querySelector('.tm'), left = Math.ceil(m.timeLeft());
      t.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      t.classList.toggle('hot', left <= 10);
    }
  };
  const readScore = m => {
    if (m.done || !o.getScore) return;
    const v = Number(o.getScore(m));
    if (Number.isFinite(v)) m.score = v;
  };
  const incoming = (m, n, kind) => {
    if (m.over || m.done || !o.onAttack) return;
    toast(o.attackText);
    o.onAttack(n, kind, m);
  };
  const runAi = m => {
    const ai = m.ai, t = (Date.now() - m.startedAt) / 1000;
    if (m.rival.done || t < ai.next) return;
    ai.next = t + .6 + ai.rand() * 1.8;
    const span = o.time || o.aiTime || 90;
    const p = Math.min(1, t / span);
    const want = ai.target * p * (.85 + ai.rand() * .3);
    if (want > m.rival.score) m.rival.score = Math.round(want / (o.aiStep || 1)) * (o.aiStep || 1);
    if (o.goal && m.rival.score >= o.goal) m.rival.score = o.goal;
    if (o.attackEvery) {
      const n = Math.floor(m.rival.score / o.attackEvery);
      if (n > ai.hit) { ai.hit = n; incoming(m, 1, ''); }
    }
    if (o.rule === 'survive' && t > (o.aiSurvive || [35, 60, 100])[m.level] * (.8 + (m.seed % 100) / 250)) m.rival.done = true;
  };
  const tick = m => {
    if (match !== m) return;
    if (mode !== 'ai') {
      raw({ t: 'p' });
      if (Date.now() - lastSeen > DROP_MS) return rivalLeft();
    }
    if (!m.live || m.over) return;
    if (o.rule === 'custom') { drawHud(m); return; }
    readScore(m);
    if (mode === 'ai') runAi(m);
    else raw({ t: 's', s: m.score, x: o.getExtra ? o.getExtra(m) : null });
    if (o.attackEvery) {
      const n = Math.floor(m.score / o.attackEvery);
      if (n > m.sent) { m.attack(n - m.sent); m.sent = n; }
    }
    drawHud(m);
    if (o.onRival) o.onRival(m.rival, m);
    judge(m);
  };
  const judge = m => {
    if (m.over) return;
    if (o.time && m.timeLeft() <= 0) finishMine(m, true);
    if (o.rule === 'goal' && o.goal && m.score >= o.goal) finishMine(m, true);
    if (m.over) return;
    if (o.rule === 'goal' && o.goal && mode === 'ai' && m.rival.score >= o.goal) return conclude(false, 'goal');
    if (o.rule === 'survive') {
      if (m.done && !m.timeUp) return conclude(false, 'survive');
      if (m.rival.done && !m.rival.timeUp) return conclude(true, 'survive');
    }
    if (mode === 'ai' && m.timeUp) m.rival.done = true;
    if (m.done && m.rival.done) conclude(m.score === m.rival.score ? null : m.score > m.rival.score, 'score');
    else if (m.timeUp && Date.now() - m.finishedAt > 4000) conclude(m.score === m.rival.score ? null : m.score > m.rival.score, 'score');
  };
  const finishMine = (m, byRule) => {
    if (match !== m || m.over || !m.live) return;
    if (!m.done) {
      readScore(m);
      m.done = true;
      m.finishedAt = Date.now();
      m.timeUp = !!byRule && o.time > 0 && m.timeLeft() <= 0;
      raw({ t: 'f', s: m.score, u: m.timeUp });
      if (o.rule === 'goal' && o.goal && m.score >= o.goal) return conclude(true, 'goal');
      if (!byRule) { toast('상대가 끝날 때까지 기다립니다'); judge(m); }
    } else if (byRule && !m.timeUp) {
      m.timeUp = true;
      m.finishedAt = Date.now();
    }
  };
  const receive = d => {
    const m = match;
    if (d.t === 'bye') return rivalLeft();
    if (d.t === 're') { rematchTheirs = true; tryRematch(); return; }
    if (d.t === 'go' && !isHost) return begin(d.seed);
    if (!m || m.over) return;
    if (d.t === 's') { if (Number.isFinite(d.s)) m.rival.score = d.s; m.rival.extra = d.x; }
    else if (d.t === 'f') {
      if (Number.isFinite(d.s)) m.rival.score = d.s;
      m.rival.done = true;
      m.rival.timeUp = !!d.u;
      if (o.rule === 'goal' && o.goal && d.s >= o.goal) return conclude(false, 'goal');
      judge(m);
    }
    else if (d.t === 'a') incoming(m, Math.min(20, Math.max(1, d.n | 0)), typeof d.k === 'string' ? d.k : '');
    else if (d.t === 'res') conclude(typeof d.w === 'boolean' ? d.w : null, 'result');
    else if (d.t === 'd' && o.onData) o.onData(d.d, m);
  };
  const conclude = (win, why) => {
    const m = match;
    if (!m || m.over) return;
    m.over = true;
    m.live = false;
    m.win = win;
    drawHud(m);
    if (o.onEnd) o.onEnd({ win, why, me: m.score, rival: m.rival.score }, m);
    setTimeout(() => { if (match === m) resultPage(m, why); }, o.resultDelay === undefined ? 700 : o.resultDelay);
  };
  const resultPage = (m, why) => {
    if (hud) hud.remove();
    hud = null;
    const gone = why === 'left';
    const kids = [el('h2', '', m.win === null ? '무승부' : m.win ? '이겼습니다' : '졌습니다')];
    if (gone) kids.push(el('p', '', '상대가 나갔습니다.'));
    if (o.rule !== 'custom') {
      const vs = el('div', 'vs'), a = el('div', '', '나'), b = el('div', '', m.mode === 'ai' ? 'AI ' + LEVELS[m.level] : '상대');
      a.append(el('b', '', fmt(m.score) + o.unit));
      b.append(el('b', '', fmt(m.rival.score) + o.unit));
      vs.append(a, el('span', '', 'VS'), b);
      kids.push(vs);
    }
    const again = btn(gone ? '새 상대 찾기' : '다시 대결', () => {
      if (gone || (m.mode !== 'ai' && !conn)) { match = null; if (o.onExit) o.onExit(m); findRandom(); return; }
      if (m.mode === 'ai') return begin(newSeed());
      rematchMine = true;
      again.disabled = true;
      again.textContent = '상대를 기다리는 중';
      raw({ t: 're' });
      tryRematch();
    });
    if (rematchTheirs) kids.push(el('p', '', '상대가 다시 대결을 원합니다.'));
    kids.push(again, btn('나가기', leave, true));
    show(...kids);
  };
  const tryRematch = () => {
    if (rematchMine && rematchTheirs && isHost && match && match.over) {
      const seed = newSeed();
      raw({ t: 'go', seed });
      begin(seed);
    } else if (rematchTheirs && !rematchMine && panel && match && match.over) toast('상대가 다시 대결을 원합니다');
  };
  const rivalLeft = () => {
    const m = match;
    dropNet();
    if (!m) return;
    if (!m.over) { m.live = true; conclude(true, 'left'); }
    else if (panel) resultPage(m, 'left');
    clearInterval(tickTimer);
  };
  const leave = () => {
    const m = match;
    match = null;
    countTimers.forEach(clearTimeout);
    clearInterval(tickTimer);
    const c = vars.querySelector('.count');
    if (c) c.remove();
    if (hud) hud.remove();
    hud = null;
    dropNet();
    clearPanel();
    pageOpen = false;
    if (m && o.onExit) o.onExit(m);
  };
  const close = () => { dropNet(); clearPanel(); pageOpen = false; if (o.onClose) o.onClose(); };

  if (o.launcher) {
    launch = el('button', 'launch', o.launcher.text || '친구와 대전');
    launch.type = 'button';
    launch.style.cssText = o.launcher.css || 'right:12px;top:calc(env(safe-area-inset-top,0px) + 12px)';
    launch.onclick = () => menu();
    launch.hidden = true;
    vars.append(launch);
    setInterval(() => { launch.hidden = !!match || pageOpen || !(o.launcher.when ? o.launcher.when() : true); }, 250);
  }
  addEventListener('pagehide', () => raw({ t: 'bye' }));
  const api = {
    open: () => { if (!match) menu(); },
    close,
    leave,
    toast,
    get match() { return match; },
    get active() { return !!match; },
    get busy() { return !!match || pageOpen; }
  };
  const room = new URLSearchParams(location.search).get('room');
  if (room && /^[A-Za-z0-9]{5}$/.test(room)) {
    history.replaceState(null, '', location.pathname);
    pageOpen = true;
    setTimeout(() => joinFriend(room.toUpperCase()), o.linkDelay || 600);
  }
  return api;
}
window.DPMulti = { setup, withSeed, makeRand };
})();
