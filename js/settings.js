(() => {
const TABS = [['sound', '소리'], ['screen', '화면'], ['control', '조작'], ['game', '게임']];
const LEVELS = [['auto', '자동'], ['low', '낮음'], ['mid', '보통'], ['high', '높음'], ['max', '최고']];
const AUTO = [2, 1.5, 1.25, 1, .85, .7];
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0;font-family:var(--f);-webkit-tap-highlight-color:transparent}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation}
[hidden]{display:none!important}
.wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62);user-select:none;-webkit-user-select:none;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
.box{width:min(480px,100%);height:min(600px,100%);display:grid;grid-template:auto auto 1fr/1fr;background:var(--b);color:var(--t);border:3px solid var(--k);border-radius:18px;overflow:hidden}
.head{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 18px;border-bottom:2px solid var(--l)}
h2{font-size:20px;font-weight:900}
.x{width:48px;height:48px;border-radius:12px;display:grid;place-items:center}
.x svg{width:22px;height:22px}
.tabs{display:flex;border-bottom:2px solid var(--l)}
.tab{flex:1;min-height:48px;font-size:16px;font-weight:800;opacity:.65;border-bottom:4px solid transparent;white-space:nowrap}
.tab[aria-selected=true]{opacity:1;border-color:var(--a)}
.list{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:4px 16px 16px;-webkit-overflow-scrolling:touch}
.r{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px;padding:7px 0;border-bottom:1px solid var(--l)}
.r:last-child{border:0}
.r.col{flex-direction:column;align-items:stretch;gap:7px}
.n{font-size:16px;font-weight:700;line-height:1.3;word-break:keep-all}
.n small{display:block;font-size:13px;font-weight:500;opacity:.72;line-height:1.4;margin-top:2px}
.sw{flex:none;width:62px;height:36px;border-radius:18px;border:2px solid var(--k);background:var(--o);position:relative;transition:background .12s}
.sw::before{content:"";position:absolute;inset:-6px}
.sw::after{content:"";position:absolute;left:3px;top:3px;width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid var(--k);transition:transform .12s}
.sw[aria-checked=true]{background:var(--a)}
.sw[aria-checked=true]::after{transform:translateX(26px)}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.seg.one{flex-wrap:nowrap}
.seg button{flex:1 1 auto;min-width:54px;min-height:44px;padding:6px 10px;border-radius:11px;border:2px solid var(--l);font-size:15px;font-weight:700;word-break:keep-all}
.seg.one button{min-width:0;padding:6px 4px}
.seg button[aria-checked=true]{background:var(--a);color:var(--ai);border-color:var(--k)}
.rg{display:flex;align-items:center;gap:10px;flex:0 1 250px;min-width:150px}
.rg output{width:46px;text-align:right;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums}
input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:44px;background:none;cursor:pointer;touch-action:pan-y}
input::-webkit-slider-runnable-track{height:10px;border-radius:5px;border:2px solid var(--k);background:linear-gradient(90deg,var(--a) var(--p),var(--o) var(--p))}
input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10px;border-radius:50%;background:#fff;border:3px solid var(--k)}
input::-moz-range-track{height:7px;border-radius:5px;border:2px solid var(--k);background:var(--o)}
input::-moz-range-progress{height:7px;border-radius:5px;background:var(--a)}
input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid var(--k)}
.go{flex:none;min-height:44px;min-width:92px;padding:6px 16px;border-radius:11px;border:2px solid var(--k);background:var(--a);color:var(--ai);font-size:15px;font-weight:800}
.go.d{background:#c62f2f;color:#fff}
:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.list :focus-visible{outline-offset:1px}
.box:focus{outline:0}
.fps{position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(4px,env(safe-area-inset-bottom));pointer-events:none;background:rgba(0,0,0,.66);color:#fff;border-radius:7px;padding:2px 7px;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
@media (orientation:landscape) and (max-height:560px){.wrap{padding-top:6px;padding-bottom:6px}.box{width:min(760px,100%);grid-template:auto 1fr/118px 1fr}.head{grid-column:1/3;padding-top:2px;padding-bottom:2px}.tabs{flex-direction:column;border-bottom:0;border-right:2px solid var(--l)}.tab{flex:none;height:52px;border-bottom:0;border-left:5px solid transparent}h2{font-size:18px}.r{min-height:52px;padding:4px 0}.r.col{flex-direction:row;align-items:center}.r.col .seg{justify-content:flex-end}.r.col .seg button{flex:0 1 auto}.r.col .seg.one button{min-width:50px;padding:6px 8px;white-space:nowrap}.r.col .seg.one{flex:none}}
@media (max-width:360px){.rg{min-width:130px}.n{font-size:15px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;
const path = location.pathname.replace(/index\.html$/, '');
const store = {
  get(k, d) { try { const v = localStorage.getItem('dp_set:' + path + k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dp_set:' + path + k, v); } catch (e) {} }
};
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const read = v => typeof v === 'function' ? v() : v;

let mode = store.get('quality', 'auto');
if (!LEVELS.some(l => l[0] === mode)) mode = 'auto';
let step = 0, trial = null, settled = false, manual = false, smooth = 0, raised = 0, slow = 0, busy = false, qualityUsed = false, watching = 0;
const listeners = [];
const native = () => window.devicePixelRatio || 1;
const ratio = () => {
  const n = native(), dense = n >= 2;
  if (mode === 'low') return dense ? 1 : .7;
  if (mode === 'mid') return dense ? 1.5 : n * .85;
  if (mode === 'max') return Math.min(n, 3);
  if (mode === 'high') return Math.min(n, 2);
  return Math.min(n, Math.max(AUTO[step], dense ? 1 : .7));
};
const changed = () => { for (const f of listeners) f(ratio(), mode); };
let last = 0, frames = 0, sum = 0, since = 0, fpsOn = store.get('fps', '0') === '1', fpsEl = null, warm = 0;
const tick = now => {
  watching = requestAnimationFrame(tick);
  const d = now - last;
  last = now;
  if (d <= 0 || d > 250) { frames = 0; sum = 0; since = now; slow = 0; return; }
  frames++;
  sum += d;
  if (now - since < 1000) return;
  const avg = sum / frames;
  if (fpsOn && fpsEl) fpsEl.textContent = Math.round(1000 / avg) + ' FPS';
  frames = 0;
  sum = 0;
  since = now;
  if (!qualityUsed || mode !== 'auto' || busy || manual || settled || document.hidden || ++warm < 4) return;
  if (trial) {
    if (avg > trial.avg * .92) {
      const before = ratio();
      while (step < AUTO.length - 1 && ratio() >= before) step++;
      if (ratio() >= before) {
        step = trial.step;
        trial = null;
        settled = true;
      }
      warm = 0;
      changed();
      return;
    }
    trial = null;
  }
  slow = avg > 21 ? slow + 1 : 0;
  smooth = avg < 18 ? smooth + 1 : 0;
  if (step > 0 && smooth >= 20 * Math.pow(2, raised)) {
    const before = ratio();
    while (step > 0 && ratio() <= before) step--;
    raised++;
    smooth = 0;
    warm = 0;
    if (ratio() > before) changed();
    return;
  }
  if (slow < 3) return;
  slow = 0;
  const before = ratio();
  trial = { step, avg };
  while (step < AUTO.length - 1 && ratio() >= before) step++;
  warm = 0;
  if (ratio() < before) changed();
  else { trial = null; settled = true; }
};
const watch = () => {
  const need = fpsOn || qualityUsed && mode === 'auto';
  if (need && !watching) { last = since = performance.now(); frames = sum = 0; watching = requestAnimationFrame(tick); }
  if (!need && watching) { cancelAnimationFrame(watching); watching = 0; }
};
const DPQuality = {
  levels: LEVELS,
  get mode() { return mode; },
  set mode(v) { if (v === mode) return; mode = v; step = 0; trial = null; settled = false; smooth = 0; raised = 0; slow = 0; warm = 0; store.set('quality', v); watch(); changed(); },
  get ratio() { qualityUsed = true; watch(); return ratio(); },
  get manual() { return manual; },
  set manual(v) { manual = v; },
  seed(v) { if (store.get('quality', null) === null && LEVELS.some(l => l[0] === v)) DPQuality.mode = v; },
  onChange(f) { qualityUsed = true; listeners.push(f); watch(); }
};
window.DPQuality = DPQuality;

let host = null, root = null, wrap = null, list = null, tabsEl = null, o = { rows: [] }, tab = 'sound', back = null, redraw = [];
const full = () => document.fullscreenElement || document.webkitFullscreenElement;
const toggleFull = () => {
  const d = document, e = d.documentElement;
  const f = full() ? d.exitFullscreen || d.webkitExitFullscreen : e.requestFullscreen || e.webkitRequestFullscreen;
  if (!f) return;
  try { const p = f.call(full() ? d : e); if (p && p.catch) p.catch(() => {}); } catch (e) {}
};
const showFps = v => {
  fpsOn = v;
  store.set('fps', v ? '1' : '0');
  if (fpsEl) fpsEl.hidden = !v;
  watch();
};
const common = () => {
  const c = [], q = o.quality;
  if (q !== false) c.push(q || { type: 'choice', label: '그래픽 해상도', hint: '자동은 느려지면 해상도를 스스로 낮춥니다', options: LEVELS, get: () => DPQuality.mode, set: v => { DPQuality.mode = v; } });
  if (window.DPRotate && DPRotate.can) c.push({ type: 'toggle', label: '화면 회전', hint: '휴대폰을 세로로 든 채 가로로 합니다', get: () => DPRotate.on, set: v => DPRotate.set(v) });
  const e = document.documentElement;
  if (e.requestFullscreen || e.webkitRequestFullscreen) c.push({ type: 'toggle', label: '전체 화면', get: () => !!full(), set: toggleFull });
  return c.map(r => Object.assign({ tab: 'screen' }, r));
};
const allRows = () => {
  const rows = read(o.rows) || [];
  const out = rows.filter(r => r.tab !== 'screen').concat(common(), rows.filter(r => r.tab === 'screen'));
  out.push({ tab: 'screen', type: 'toggle', label: '프레임 표시', get: () => fpsOn, set: showFps });
  return out.filter(r => !r.when || r.when());
};
const paint = () => { for (const f of redraw) f(); };
const apply = (r, v) => { r.set(v); if (o.onChange) o.onChange(r); setTimeout(paint, 0); };
const make = r => {
  const row = el('div', 'r'), name = el('div', 'n', read(r.label));
  if (r.hint) name.append(el('small', '', read(r.hint)));
  row.append(name);
  const label = read(r.label);
  if (r.type === 'toggle') {
    const b = el('button', 'sw');
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', label);
    b.onclick = () => apply(r, !r.get());
    redraw.push(() => b.setAttribute('aria-checked', String(!!r.get())));
    row.append(b);
  } else if (r.type === 'choice') {
    const g = el('div', 'seg');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', label);
    const items = read(r.options).map(p => {
      const b = el('button', '', p[1]);
      b.setAttribute('role', 'radio');
      b.onclick = () => apply(r, p[0]);
      g.append(b);
      return [p[0], b];
    });
    redraw.push(() => { const v = r.get(); for (const [k, b] of items) b.setAttribute('aria-checked', String(k === v)); });
    if (items.length < 6 && items.every(i => i[1].textContent.length < 6)) g.classList.add('one');
    if (items.length > 2 || items.some(i => i[1].textContent.length > 6)) row.classList.add('col');
    row.append(g);
  } else if (r.type === 'range') {
    const g = el('div', 'rg'), i = el('input'), out = el('output');
    const min = r.min === undefined ? 0 : r.min, max = r.max === undefined ? 1 : r.max;
    i.type = 'range';
    i.min = min;
    i.max = max;
    i.step = r.step || (max - min) / 20;
    i.setAttribute('aria-label', label);
    const show = v => {
      i.style.setProperty('--p', (v - min) / (max - min) * 100 + '%');
      out.textContent = r.format ? r.format(v) : Math.round(v * 100) + '%';
    };
    i.oninput = () => { r.set(+i.value); show(+i.value); if (o.onChange) o.onChange(r); };
    i.onchange = () => { if (r.done) r.done(+i.value); setTimeout(paint, 0); };
    redraw.push(() => { const v = +r.get(); i.value = v; show(v); });
    g.append(i, out);
    row.append(g);
  } else if (r.type === 'button') {
    const b = el('button', r.danger ? 'go d' : 'go');
    let armed = 0;
    const text = () => read(r.text) || '실행';
    b.onclick = () => {
      if (r.danger && !armed) {
        b.textContent = '정말 할까요?';
        armed = setTimeout(() => { armed = 0; b.textContent = text(); }, 3000);
        return;
      }
      clearTimeout(armed);
      armed = 0;
      if (r.close) close();
      r.run();
      if (wrap) setTimeout(paint, 0);
    };
    redraw.push(() => { if (!armed) b.textContent = text(); });
    row.append(b);
  }
  return row;
};
const fill = keep => {
  const rows = allRows(), top = keep ? list.scrollTop : 0;
  const has = TABS.filter(t => rows.some(r => r.tab === t[0]));
  if (!has.some(t => t[0] === tab)) tab = has[0][0];
  redraw = [];
  tabsEl.textContent = '';
  for (const [k, n] of has) {
    const b = el('button', 'tab', n);
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(k === tab));
    b.onclick = () => { tab = k; fill(false); root.querySelector('.tab[aria-selected=true]').focus({ preventScroll: true }); };
    tabsEl.append(b);
  }
  list.textContent = '';
  for (const r of rows) if (r.tab === tab) list.append(make(r));
  paint();
  list.scrollTop = top;
};
const focusables = () => [...wrap.querySelectorAll('button,input')].filter(e => e.offsetParent);
const move = d => {
  const f = focusables(), i = Math.max(d > 0 ? -1 : 0, f.indexOf(root.activeElement));
  const n = f[(i + d + f.length) % f.length];
  if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); }
};
const onKey = e => {
  if (!wrap) return;
  e.stopImmediatePropagation();
  const k = e.key, a = root.activeElement, slider = a && a.tagName === 'INPUT';
  if (k === 'Escape') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) close(); return; }
  if (e.type !== 'keydown') return;
  if (k === 'ArrowDown' || k === 'ArrowUp' || !slider && (k === 'ArrowLeft' || k === 'ArrowRight')) {
    e.preventDefault();
    move(k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1);
  } else if (k === 'Tab') {
    e.preventDefault();
    move(e.shiftKey ? -1 : 1);
  }
};
for (const t of ['keydown', 'keyup', 'keypress']) addEventListener(t, onKey, true);
const mount = () => {
  if (host) return;
  host = el('div');
  host.id = 'dp-settings';
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147481000';
  root = host.attachShadow({ mode: 'open' });
  root.append(el('style', '', CSS));
  fpsEl = el('div', 'fps', '0 FPS');
  fpsEl.hidden = !fpsOn;
  root.append(fpsEl);
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mousemove', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'dblclick', 'wheel', 'contextmenu']) host.addEventListener(t, e => e.stopPropagation());
  document.body.append(host);
  watch();
};
const open = where => {
  if (wrap) return;
  mount();
  if (where) tab = where;
  busy = true;
  back = document.activeElement;
  wrap = el('div', 'wrap');
  const box = el('div', 'box'), head = el('div', 'head'), x = el('button', 'x');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '설정');
  x.setAttribute('aria-label', '닫기');
  x.innerHTML = '<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M4 4l14 14M18 4L4 18"/></svg>';
  x.onclick = close;
  head.append(el('h2', '', '설정'), x);
  tabsEl = el('div', 'tabs');
  tabsEl.setAttribute('role', 'tablist');
  list = el('div', 'list');
  box.append(head, tabsEl, list);
  wrap.append(box);
  let down = false;
  wrap.addEventListener('pointerdown', e => { down = e.target === wrap; });
  wrap.addEventListener('click', e => { if (down && e.target === wrap) close(); });
  root.append(wrap);
  const shown = wrap;
  shown.style.pointerEvents = 'none';
  setTimeout(() => { shown.style.pointerEvents = ''; }, 260);
  fill(false);
  box.tabIndex = -1;
  box.focus({ preventScroll: true });
  if (o.onOpen) o.onOpen();
};
function close() {
  if (!wrap) return;
  wrap.remove();
  wrap = null;
  redraw = [];
  busy = false;
  slow = 0;
  warm = 0;
  if (back && back.focus && back !== document.body) back.focus({ preventScroll: true });
  if (o.onClose) o.onClose();
}
document.addEventListener('fullscreenchange', () => { if (wrap) setTimeout(paint, 0); });
window.DPSettings = {
  setup(options) {
    o = options;
    const t = Object.assign({ bg: '#1b1b24', text: '#ffffff', accent: '#ffd23c', accentText: '#15151c', line: '#000000', off: '#5a5a68' }, o.theme);
    const start = () => {
      mount();
      const s = host.style;
      s.setProperty('--b', t.bg);
      s.setProperty('--t', t.text);
      s.setProperty('--a', t.accent);
      s.setProperty('--ai', t.accentText);
      s.setProperty('--k', t.line);
      s.setProperty('--o', t.off);
      s.setProperty('--l', 'color-mix(in srgb,' + t.text + ' 18%,transparent)');
      s.setProperty('--f', o.font || 'Pretendard,"Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif');
    };
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
    return DPSettings;
  },
  open,
  close,
  refresh: () => { if (wrap) fill(true); },
  get isOpen() { return !!wrap; }
};
})();
