/*
 * Haddtrack guided selling app: shared settings and renderer
 * -----------------------------------------------------------
 * Settings you are likely to change are in HT_CONFIG just below.
 * Page logic lives in js/finder.js (Solution Finder) and js/problem.js (Specific Problem page).
 */
const HT_CONFIG = {
  // Where the "Book my 30-minute demo" form is sent, as JSON (POST).
  // Leave empty while testing: the booking is only written to the browser console.
  // Examples: a Zapier/Make webhook, a Power Automate HTTP trigger, or your CRM's web-to-lead endpoint.
  bookingEndpoint: 'https://hooks.zapier.com/hooks/catch/23018923/4ih0tyw/',
  // Shown after a booking: "A Haddtrack specialist will call within ___ ..."
  responseTime: '[RESPONSE TIME]',
  // Brand accent colour (buttons, progress bar).
  accent: '#DAA627',
  // Websites allowed to embed this app and receive its messages ('*' = any).
  parentOrigin: '*',
  // Where the two app pages link to each other. Relative addresses keep the visitor inside the embed.
  // If you embed each page on its own Webflow page, put those full Webflow addresses here instead,
  // e.g. 'https://www.haddtrack.com.au/solution-finder'. Full addresses open in the whole browser window.
  finderUrl: 'index.html',
  problemUrl: 'problem.html',
  // Webflow pages the app links to. These follow the existing /solutions/ pattern on haddtrack.com.au:
  // change them here if your Webflow page addresses are different.
  goElectronicUrl: 'https://www.haddtrack.com.au/solutions/go-electronic',
  assetTrackingUrl: 'https://www.haddtrack.com.au/solutions/asset-tracking',
  temperatureMonitoringUrl: 'https://www.haddtrack.com.au/solutions/temperature-monitoring',
  starlinkWifiUrl: 'https://www.haddtrack.com.au/solutions/starlink-wifi',
  fatigueUrl: 'https://www.haddtrack.com.au/solutions/fatigue-compliance',
  dispatchUrl: 'https://www.haddtrack.com.au/solutions/dispatch-customer-etas'
};

/* ---------- tiny template renderer (no dependencies) ---------- */
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) {
    this.state = { ...this.state, ...(typeof patch === 'function' ? patch(this.state) : patch) };
    if (this.__render) this.__render();
  }
}

const HT = (() => {
  const HOLE = /\{\{([^}]+)\}\}/g, WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  const embedded = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const get = (scope, path) => {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  };
  const text = (str, scope) => str.replace(HOLE, (m, p) => { const v = get(scope, p); return v == null ? '' : String(v); });

  function proc(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(text(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-for') {
      const list = get(scope, node.getAttribute('list').match(WHOLE)[1]) || [];
      const as = node.getAttribute('as');
      list.forEach((item) => { const s = Object.create(scope); s[as] = item; node.childNodes.forEach((ch) => proc(ch, s, out)); });
      return;
    }
    if (tag === 'sc-if') {
      if (get(scope, node.getAttribute('value').match(WHOLE)[1])) node.childNodes.forEach((ch) => proc(ch, scope, out));
      return;
    }
    if (embedded && node.hasAttribute('data-standalone')) return; // the host page has its own header
    const el = document.createElementNS(node.namespaceURI, node.namespaceURI === 'http://www.w3.org/1999/xhtml' ? node.localName : node.tagName);
    for (const at of node.attributes) {
      const m = at.value.match(WHOLE);
      if (at.name.startsWith('on') && m) { const fn = get(scope, m[1]); if (typeof fn === 'function') el.addEventListener(at.name.slice(2), fn); continue; }
      if ((at.name === 'disabled' || at.name === 'checked') && m) { if (get(scope, m[1])) el.setAttribute(at.name, ''); continue; }
      el.setAttribute(at.name, text(at.value, scope));
    }
    if (embedded && el.localName === 'a' && !el.hasAttribute('target') && /^https?:/i.test(el.getAttribute('href') || '')) el.setAttribute('target', '_top');
    node.childNodes.forEach((ch) => proc(ch, scope, el));
    out.appendChild(el);
  }

  function notify(type, data) {
    if (!embedded) return;
    try { window.parent.postMessage({ source: 'haddtrack-finder', type, ...(data ? { data } : {}) }, HT_CONFIG.parentOrigin); } catch (e) {}
  }

  function mount(Component, tplId, rootId) {
    const tpl = document.getElementById(tplId), root = document.getElementById(rootId);
    const c = new Component({ accent: HT_CONFIG.accent });
    let lastStep = null;
    c.__render = () => {
      // keep keyboard focus on the same control across re-renders
      const focusables = () => [...root.querySelectorAll('button, a[href], input, select')];
      const fi = focusables().indexOf(document.activeElement);
      const frag = document.createDocumentFragment();
      const vals = c.renderVals();
      tpl.content.childNodes.forEach((ch) => proc(ch, vals, frag));
      root.replaceChildren(frag);
      const stepKey = vals.showResult ? 'result' : c.state.step;
      if (lastStep !== null && stepKey !== lastStep) {
        notify('step', { step: stepKey });
        const h = root.querySelector('h1');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        if (!embedded) root.scrollIntoView({ block: 'start' });
      } else if (fi >= 0) { const f = focusables()[fi]; if (f) f.focus({ preventScroll: true }); }
      lastStep = stepKey;
    };
    c.__render();
    if (c.componentDidMount) c.componentDidMount();
    // tell the host page how tall we are, so the iframe can grow and shrink with the content
    const sendHeight = () => notify('height', { height: Math.ceil(document.documentElement.getBoundingClientRect().height) });
    if (window.ResizeObserver) new ResizeObserver(sendHeight).observe(document.documentElement);
    window.addEventListener('load', sendHeight);
    sendHeight();
    return c;
  }

  if (embedded) document.documentElement.classList.add('ht-embedded');
  return { mount, notify, embedded };
})();

