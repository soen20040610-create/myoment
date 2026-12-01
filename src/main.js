// myoment — React + Vite app.
// Each screen is the .dc.html source from the design canvas (src/screens.js);
// this runtime turns its template + logic class into React components.
import React from 'react';
import { createRoot } from 'react-dom/client';
import SCREENS from './screens.js';

// Shared bookmarks persist across screens and reloads on this device.
const MyoSaved = (() => {
  const items = [{"id":"v0","src":"media/6b23edad56cd8c0ec11ad1f8befe0688.jpg","title":"하얀 어묵 돼지","kind":"short"},{"id":"v1","src":"media/f07f8b03add49c0c124ee21c7b6eb345.jpg","title":"헐레벌떡 먹방","kind":"short"},{"id":"v2","src":"media/954bbfb7df8559069465d9d81ba51e9d.jpg","title":"황태 먹방 중","kind":"short"},{"id":"v3","src":"media/7cd8036a372d2775c8260e45bf7f81fc.jpg","title":"핑쿠 발바닥","kind":"short"},{"id":"v4","src":"media/26c14142bd3bdc1a3967886a7ae20817.jpg","title":"어후 못생겨","kind":"short"},{"id":"f0","src":"media/deb0ceb9d98eeb39db56bf98e6a79579.jpg","title":"머리띠 해줬다가 혼났습니다","kind":"long"},{"id":"f1","src":"media/23987a23d51fe25a9822036390e96ae0.jpg","title":"면접 보러 왔습니다","kind":"long"},{"id":"f2","src":"media/f7ae7f3e77ea32de47f773a1ad19057e.jpg","title":"간식 전 간식 후","kind":"long"},{"id":"f3","src":"media/9e832afcd62a628b92ded9565f780bb6.jpg","title":"만두의 첫 등산","kind":"long"},{"id":"f4","src":"media/af391ce93f5c0f7bbb25709a8bd24278.jpg","title":"빨래 기다리는 중","kind":"long"},{"id":"f5","src":"media/789e3f7ccb53bd36b4ea39158c100ac9.jpg","title":"안 잔다","kind":"long"}];
  const defaults = { v1: true, v2: true, v4: true, f1: true, f3: true, f5: true };
  let saved = { ...defaults };
  try {
    const stored = JSON.parse(localStorage.getItem('myoment.bookmarks.v1'));
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      saved = Object.fromEntries(items.map(({ id }) => [id, typeof stored[id] === 'boolean' ? stored[id] : !!defaults[id]]));
    }
  } catch {}
  return {
    items,
    read: () => ({ ...saved }),
    toggle(id) {
      if (!items.some(item => item.id === id)) return { ...saved };
      saved = { ...saved, [id]: !saved[id] };
      try { localStorage.setItem('myoment.bookmarks.v1', JSON.stringify(saved)); } catch {}
      return { ...saved };
    },
  };
})();


const h = React.createElement;
const DESIGN_W = 402, DESIGN_H = 874, STATUS_H = 54;

/* ---------- attribute name mapping (HTML parser lowercases) ---------- */
const EVENTS = ['Click','DoubleClick','ContextMenu','Change','Input','Submit','Focus','Blur','KeyDown','KeyUp','KeyPress',
  'PointerDown','PointerMove','PointerUp','PointerLeave','PointerEnter','PointerCancel','MouseDown','MouseMove','MouseUp',
  'MouseEnter','MouseLeave','TouchStart','TouchMove','TouchEnd','Wheel','Scroll','LoadedData','LoadedMetadata','TimeUpdate',
  'Ended','Play','Pause','CanPlay','Load','Error','AnimationEnd','TransitionEnd','CompositionStart','CompositionEnd'];
const NAME = {};
EVENTS.forEach((e) => { NAME['on' + e.toLowerCase()] = 'on' + e; });
Object.assign(NAME, {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  autoplay: 'autoPlay', playsinline: 'playsInline', inputmode: 'inputMode', autocomplete: 'autoComplete',
  autofocus: 'autoFocus', crossorigin: 'crossOrigin', srcset: 'srcSet', colspan: 'colSpan', rowspan: 'rowSpan',
  contenteditable: 'contentEditable', spellcheck: 'spellCheck', enterkeyhint: 'enterKeyHint',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace',
});
const BOOL = new Set(['disabled','checked','autoPlay','muted','loop','playsInline','controls','hidden','readOnly','required','selected','autoFocus','multiple']);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function propName(n, inSvg) {
  if (NAME[n]) return NAME[n];
  if (n.startsWith('data-') || n.startsWith('aria-')) return n;
  if (inSvg && n.includes('-')) return camel(n);
  return n;
}

/* ---------- holes ---------- */
const HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
const WHOLE = /^\{\{\s*([^}]*?)\s*\}\}$/;
function lookup(path, scope) {
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (path === 'undefined') return undefined;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
  let v = scope;
  for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
  return v;
}
function interp(str, scope) {
  const m = str.match(WHOLE);
  if (m) return lookup(m[1], scope);
  if (!str.includes('{{')) return str;
  return str.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });
}
function styleObj(css) {
  const o = {};
  let depth = 0, cur = '';
  const parts = [];
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  parts.push(cur);
  for (const p of parts) {
    const i = p.indexOf(':');
    if (i < 0) continue;
    let k = p.slice(0, i).trim(); const v = p.slice(i + 1).trim();
    if (!k) continue;
    if (!k.startsWith('--')) {
      if (k.startsWith('-webkit-')) k = 'Webkit' + camel(k.slice(8)).replace(/^./, (c) => c.toUpperCase());
      else if (k.startsWith('-moz-')) k = 'Moz' + camel(k.slice(5)).replace(/^./, (c) => c.toUpperCase());
      else k = camel(k);
    }
    o[k] = v;
  }
  return o;
}

/* ---------- template → React ---------- */
const REGISTRY = {};   // name -> { Comp, defaults }
function renderNodes(nodes, scope, inSvg, keyBase) {
  const out = [];
  nodes.forEach((n, i) => {
    const r = renderNode(n, scope, inSvg, keyBase + '.' + i);
    if (r == null) return;
    if (Array.isArray(r)) out.push(...r); else out.push(r);
  });
  return out;
}
function renderNode(n, scope, inSvg, key) {
  if (n.nodeType === 3) {
    let t = n.nodeValue;
    if (!t.trim()) return t.includes('\n') ? ' ' : t;
    if (!t.includes('{{')) return t;
    const m = t.trim().match(WHOLE);
    if (m) { const v = lookup(m[1], scope); return v == null || v === false ? null : (typeof v === 'object' ? v : String(v)); }
    return interp(t, scope);
  }
  if (n.nodeType !== 1) return null;
  const tag = n.localName;
  const kids = Array.from(n.childNodes);
  if (tag === 'sc-if') {
    const v = interp(n.getAttribute('value') || '', scope);
    return v ? h(React.Fragment, { key }, ...renderNodes(kids, scope, inSvg, key)) : null;
  }
  if (tag === 'sc-for') {
    const list = interp(n.getAttribute('list') || '', scope) || [];
    const as = n.getAttribute('as') || 'item';
    return list.map((item, idx) => h(React.Fragment, { key: key + ':' + idx },
      ...renderNodes(kids, Object.assign(Object.create(scope), { [as]: item, $index: idx }), inSvg, key + ':' + idx)));
  }
  if (tag === 'dc-import') {
    const name = n.getAttribute('name');
    const reg = REGISTRY[name];
    if (!reg) return null;
    const props = { key };
    for (const a of Array.from(n.attributes)) {
      if (a.name === 'name' || a.name.startsWith('hint-')) continue;
      props[camel(a.name)] = interp(a.value, scope);
    }
    return h(reg.Comp, props);
  }
  const svg = inSvg || tag === 'svg';
  const props = { key };
  for (const a of Array.from(n.attributes)) {
    if (a.name.startsWith('hint-')) continue;
    const pn = propName(a.name, svg && tag !== 'svg' ? true : svg);
    let v = interp(a.value, scope);
    if (pn === 'style') { if (typeof v === 'string') v = styleObj(v); }
    else if (BOOL.has(pn) && (v === '' || v === a.name)) v = true;
    if (v === undefined) continue;
    props[pn] = v;
  }
  if ((tag === 'input' || tag === 'textarea') && 'value' in props && !props.onChange) { props.defaultValue = props.value; delete props.value; }
  if (tag === 'video' && props.muted !== undefined) { const m = !!props.muted; const r0 = props.ref; props.ref = (el) => { if (el) el.muted = m; if (typeof r0 === 'function') r0(el); }; }
  const children = (tag === 'textarea' || tag === 'style') ? [] : renderNodes(kids, scope, svg && tag !== 'foreignobject', key);
  if (tag === 'style') return h('style', { key, dangerouslySetInnerHTML: { __html: n.textContent } });
  return h(tag, props, ...children);
}

/* ---------- DCLogic & component loading ---------- */
class DCLogic extends React.Component {
  render() {
    const vals = this.renderVals ? (this.renderVals() || {}) : {};
    return h(React.Fragment, null, ...renderNodes(this.__nodes, vals, false, 'r'));
  }
}
const parser = new DOMParser();
function load(name) {
  if (REGISTRY[name]) return REGISTRY[name];
  const src = SCREENS[name];
  if (!src) throw new Error('missing screen ' + name);
  const doc = parser.parseFromString(src, 'text/html');
  const xdc = doc.querySelector('x-dc');
  const helmet = xdc.querySelector('helmet');
  const head = helmet ? helmet.innerHTML : '';
  if (helmet) helmet.remove();
  const nodes = Array.from(xdc.childNodes);
  const script = doc.querySelector('script[data-dc-script]');
  let defaults = {};
  try { const dp = JSON.parse(script.getAttribute('data-props') || '{}'); for (const k in dp) if (k[0] !== '$' && dp[k] && 'default' in dp[k]) defaults[k] = dp[k].default; } catch (e) {}
  const code = script.textContent;
  const Base = class extends DCLogic {};
  Base.prototype.__nodes = nodes;
  let Comp;
  try { Comp = new Function('DCLogic', 'React', 'MyoSaved', code + '\n;return Component;')(Base, React, MyoSaved); }
  catch (e) { console.error('screen ' + name, e); Comp = class extends Base { renderVals() { return {}; } }; }
  // strip the canvas-only body scaler; the app shell scales instead
  if (Comp.prototype.__fit) Comp.prototype.__fit = function () {};
  const Wrapped = (props) => h(Comp, Object.assign({}, defaults, props));
  Wrapped.displayName = name;
  REGISTRY[name] = { Comp: Wrapped, head, defaults };
  // nested imports
  xdc.querySelectorAll('dc-import').forEach((d) => { const nm = d.getAttribute('name'); if (nm && !REGISTRY[nm]) load(nm); });
  return REGISTRY[name];
}

/* ---------- head (helmet) management ---------- */
const injected = new Set();
function injectHead(name, perScreen) {
  const reg = REGISTRY[name];
  const id = 'helmet-' + name;
  if (injected.has(id)) return;
  const tpl = document.createElement('template');
  tpl.innerHTML = reg.head;
  const frag = Array.from(tpl.content.childNodes).filter((n) => n.nodeType === 1);
  frag.forEach((n) => {
    let el;
    if (n.localName === 'link') { el = document.createElement('link'); for (const a of n.attributes) el.setAttribute(a.name, a.value); }
    else if (n.localName === 'style') { el = document.createElement('style'); el.textContent = n.textContent; }
    else return;
    el.dataset.helmet = id;
    if (perScreen) el.dataset.screen = '1';
    document.head.appendChild(el);
  });
  injected.add(id);
}
function clearScreenHeads() {
  document.querySelectorAll('[data-screen="1"]').forEach((el) => { injected.delete(el.dataset.helmet); el.remove(); });
}

/* ---------- app shell ---------- */
const BG = { Splash: '#E3ECFC', Main: '#F3F9FD', Live: '#2B241E', Notifications: '#F3F9FD', NotifSettings: '#F3F9FD',
  Community: '#F3F9FD', MyCommunity: '#F3FBFF', Chat: '#F3F9FD', Saved: '#F3F9FD', Profile: '#01151F' };
const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
const CROP = standalone ? STATUS_H : 0;   // hide the drawn 9:41 bar when the phone's own status bar is showing
const VIS_H = DESIGN_H - CROP;

function screenFromHash() {
  const m = location.hash.match(/^#\/?([A-Za-z0-9_]+)/);
  const n = m ? m[1] : 'Splash';
  return SCREENS[n] ? n : 'Splash';
}

function App() {
  const [screen, setScreen] = React.useState(screenFromHash());
  const [nav, setNav] = React.useState(0);
  const [fit, setFit] = React.useState({ k: 1, x: 0, y: 0 });
  React.useEffect(() => {
    const go = () => {
      const w = window.innerWidth, hgt = window.innerHeight;
      const k = Math.min(w / DESIGN_W, hgt / VIS_H);
      setFit({ k, x: (w - DESIGN_W * k) / 2, y: (hgt - VIS_H * k) / 2 - CROP * k });
    };
    go();
    window.addEventListener('resize', go);
    window.addEventListener('orientationchange', go);
    const vv = window.visualViewport; if (vv) vv.addEventListener('resize', go);
    return () => { window.removeEventListener('resize', go); window.removeEventListener('orientationchange', go); if (vv) vv.removeEventListener('resize', go); };
  }, []);
  React.useEffect(() => {
    const onHash = () => { setScreen(screenFromHash()); setNav((v) => v + 1); };
    window.addEventListener('hashchange', onHash);
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      const m = href.match(/^(?:\.\/|\/)?([A-Za-z0-9_]+)\.dc\.html$/);
      if (!m) return;
      e.preventDefault();
      if (SCREENS[m[1]]) {
        if (m[1] === screenFromHash()) { setNav((v) => v + 1); return; }
        location.hash = '#/' + m[1];
      }
    };
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener('hashchange', onHash); document.removeEventListener('click', onClick, true); };
  }, []);
  const reg = load(screen);
  clearScreenHeads();
  injectHead(screen, true);
  Object.keys(REGISTRY).forEach((n) => { if (n !== screen && !BG[n]) injectHead(n, false); });
  const bg = BG[screen] || '#F3F9FD';
  React.useEffect(() => {
    document.documentElement.style.background = bg;
    document.body.style.background = bg;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg);
  }, [bg]);
  return h('div', { className: 'myo-stage', style: { position: 'fixed', inset: 0, overflow: 'hidden', background: bg } },
    h('div', { className: 'myo-screen', key: screen + ':' + nav,
      style: { position: 'absolute', left: 0, top: 0, width: DESIGN_W + 'px', height: DESIGN_H + 'px', overflow: 'hidden',
        transformOrigin: '0 0', transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})` } },
      h(reg.Comp, {})));
}

// load every screen up front so components and fonts are ready
Object.keys(SCREENS).forEach((n) => { try { load(n); } catch (e) { console.error(e); } });
Object.keys(REGISTRY).forEach((n) => { if (!BG[n]) injectHead(n, false); });
createRoot(document.getElementById('app')).render(h(App));

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
