(() => {
  const KEY = 'dp_rotate';
  const FRAME = 'dp-rotate-frame';
  const findShell = () => {
    try {
      for (let w = window; w !== w.parent; w = w.parent) {
        if (w.frameElement && w.frameElement.id === FRAME) return w.parent;
      }
    } catch (e) {}
    return null;
  };
  const shell = findShell();
  const subs = [];
  const buttons = [];
  const api = { can: false, on: false, toggle() {}, set() {}, onChange(f) { subs.push(f); }, button() { return null; } };
  window.DPRotate = api;
  if (shell === null) {
    if (!(navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches)) return;
    let want = false;
    try { want = localStorage.getItem(KEY) === '1'; } catch (e) {}
    document.write('<plaintext style="display:none">');
    const style = document.createElement('style');
    style.textContent = 'html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#000;touch-action:none;overscroll-behavior:none}#dp-rotate-safe{position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}#' + FRAME + '{position:fixed;border:0;margin:0;padding:0;transform-origin:0 0;background:#000}';
    document.head.appendChild(style);
    const safe = document.createElement('div');
    safe.id = 'dp-rotate-safe';
    const frame = document.createElement('iframe');
    frame.id = FRAME;
    frame.title = document.title;
    frame.allow = 'autoplay; fullscreen; clipboard-write; web-share; gamepad; screen-wake-lock';
    let lastW = 0;
    const layout = () => {
      const w = innerWidth;
      const h = innerHeight;
      let typing = false;
      try {
        let d = frame.contentDocument;
        while (d && d.activeElement && (d.activeElement.shadowRoot || d.activeElement.contentDocument)) d = d.activeElement.shadowRoot || d.activeElement.contentDocument;
        typing = !!d && !!d.activeElement && d.activeElement.tagName === 'INPUT' && d.activeElement.type !== 'range' && d.activeElement.type !== 'checkbox';
      } catch (e) {}
      if (typing && w === lastW) return;
      lastW = w;
      const c = getComputedStyle(safe);
      const t = parseFloat(c.paddingTop) || 0;
      const r = parseFloat(c.paddingRight) || 0;
      const b = parseFloat(c.paddingBottom) || 0;
      const l = parseFloat(c.paddingLeft) || 0;
      const fw = w - l - r;
      const fh = h - t - b;
      const turn = want && h > w;
      const s = frame.style;
      s.width = (turn ? fh : fw) + 'px';
      s.height = (turn ? fw : fh) + 'px';
      s.top = t + 'px';
      s.left = (turn ? l + fw : l) + 'px';
      s.transform = turn ? 'rotate(90deg)' : 'none';
    };
    const host = { get on() { return want; }, listeners: new Set() };
    host.set = (v) => {
      want = !!v;
      try { localStorage.setItem(KEY, want ? '1' : '0'); } catch (e) {}
      lastW = 0;
      layout();
      host.listeners.forEach((f) => { try { f(want); } catch (e) { host.listeners.delete(f); } });
    };
    window.DPRotateHost = host;
    frame.addEventListener('load', () => {
      if (location.search) history.replaceState(null, '', location.pathname);
      frame.contentWindow.focus();
    });
    frame.src = location.pathname + (location.search ? location.search + '&' : '?') + 'dpframe=1';
    document.body.append(safe, frame);
    layout();
    addEventListener('resize', layout);
    addEventListener('orientationchange', () => setTimeout(layout, 250));
    return;
  }
  const host = shell.DPRotateHost;
  const q = new URLSearchParams(location.search);
  if (q.has('dpframe')) {
    q.delete('dpframe');
    const s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  const top = shell.document;
  const root = top.documentElement;
  if (root.requestFullscreen) {
    Element.prototype.requestFullscreen = function (o) { return root.requestFullscreen(o); };
    Document.prototype.exitFullscreen = function () { return top.fullscreenElement ? top.exitFullscreen() : Promise.resolve(); };
    Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get() { return top.fullscreenElement ? document.documentElement : null; } });
    Object.defineProperty(Document.prototype, 'fullscreenEnabled', { configurable: true, get() { return top.fullscreenEnabled; } });
    const pass = () => document.dispatchEvent(new Event('fullscreenchange', { bubbles: true }));
    top.addEventListener('fullscreenchange', pass);
    addEventListener('pagehide', () => top.removeEventListener('fullscreenchange', pass));
  }
  api.can = true;
  api.on = host.on;
  const paint = () => { for (const b of buttons) b.setAttribute('aria-pressed', String(api.on)); };
  const change = (v) => {
    api.on = v;
    paint();
    for (const f of subs) f(v);
  };
  host.listeners.add(change);
  addEventListener('pagehide', () => host.listeners.delete(change));
  api.set = (v) => host.set(v);
  api.toggle = () => host.set(!host.on);
  api.button = (o) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dp-rotate';
    b.textContent = o.text || '화면 회전';
    b.style.cssText = 'position:fixed;z-index:' + (o.z || 2147482500) + ';padding:9px 14px;border-radius:999px;border:2px solid #fff;background:rgba(20,22,34,.82);color:#fff;font:700 14px/1.2 Pretendard,"Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;white-space:nowrap;cursor:pointer;touch-action:manipulation;' + (o.css || 'right:12px;bottom:12px');
    for (const n of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click']) b.addEventListener(n, (e) => e.stopPropagation());
    b.addEventListener('click', () => { api.toggle(); b.blur(); });
    buttons.push(b);
    paint();
    const add = () => document.body.appendChild(b);
    if (document.body) add(); else addEventListener('DOMContentLoaded', add);
    if (o.when) {
      const show = () => { b.style.display = o.when() ? '' : 'none'; };
      b.style.display = 'none';
      setInterval(show, 200);
    }
    return b;
  };
})();
