/*
 * Solution Finder logic
 * this.P = challenges and their bundles, this.S = the steps in order, build() = the recommendation.
 * Needs js/ht-runtime.js loaded first.
 */
const HT_SAVE_KEY = 'haddtrack-finder-progress';
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.P = {
      nhvr: { short: 'fatigue and NHVR compliance', bundle: 'Compliance package', impact: 'What would a Chain of Responsibility finding or a lost contract mean for you?' },
      driver: { short: 'driver behaviour and incidents', bundle: 'Safety & video package', impact: 'Roughly what did incidents and claims cost you in the last 12 months?' },
      fleet: { short: 'fuel, Fuel Tax Credits and running costs', bundle: 'Cost control package', impact: 'What would 10% off fuel and maintenance be worth to you each year?' },
      transport: { short: 'dispatch, ETAs and proof of delivery', bundle: 'Dispatch & delivery package', impact: 'What would a few extra jobs a day be worth to you each year?' },
      digital: { short: 'going electronic with EWD, inspections and maintenance', bundle: 'Go-electronic package', impact: 'What do paper diaries, inspection sheets and missed services cost you each year?' },
      fbt: { short: 'completing an FBT survey', bundle: 'FBT logbook package', impact: 'What would accurate FBT logbooks be worth to you in tax each year?' },
      byod: { short: 'running driver apps on your own tablets or phones', bundle: 'Bring-your-own-device package', impact: 'What would reusing the tablets and phones you already own save on hardware?' },
      dashboard: { short: 'a dashboard built for your business', bundle: 'Custom reporting package', impact: 'What is the time spent building reports by hand worth to you each year?' },
      satellite: { short: 'tracking vehicles outside Mobile Network coverage', bundle: 'Remote coverage package', impact: 'What does losing sight of vehicles in remote areas cost you each year?' },
      cameras: { short: 'cameras for your vehicles', bundle: 'Video telematics package', impact: 'What did incidents, claims and disputes cost you in the last 12 months?' },
      locate: { short: 'the challenge you told us about', bundle: 'Fleet essentials package', impact: 'Roughly what is this challenge costing you each year?' },
      asset: { short: 'lost and idle equipment', bundle: 'Asset visibility package', impact: 'What did lost, idle or double-hired equipment cost you last year?' }
    };
    this.S = [
      { key: 'current', short: 'Current system', stage: 'Where you are', multi: false, q: 'What do you use for tracking today?', sub: 'Already with a provider, or with Navman? That is fine — most fleets we talk to only use the map.', opts: [
        { id: 'none', t: 'Nothing yet', d: 'Spreadsheets, phone calls and paper' },
        { id: 'old', t: 'A system that is dated or under-used', d: 'It works, but we only really use the map' },
        { id: 'renewal', t: 'Our contract is up within 6 months', d: 'A good time to compare options' },
        { id: 'happy', t: 'Happy with it — just comparing', d: 'Curious what else is out there' },
        { id: 'navman', t: 'Already with Navman — want more value', d: 'We have TN360 but are not getting everything out of it' } ] },
      { key: 'pains', short: 'Biggest challenges', stage: 'The challenge', multi: true, max: 2, q: 'Which of these sounds most like your week?', sub: 'Pick up to two, most important first. Your demo will focus on number one.', opts: [
        { id: 'nhvr', t: 'Fatigue & NHVR compliance', d: '“Drivers still use paper diaries” · “Audits take us days” · “CoR keeps me up at night”' },
        { id: 'driver', t: 'Driver behaviour & incidents', d: '“We had an accident and couldn’t prove what happened” · speeding, phone use' },
        { id: 'fleet', t: 'Fuel, Fuel Tax Credits & running costs', d: '“Fuel bills keep climbing” · “Trucks idle all day” · Fuel Tax Credits unclaimed' },
        { id: 'transport', t: 'Dispatch & customer ETAs', d: '“Customers keep calling for ETAs” · jobs on paper or by phone' },
        { id: 'asset', t: 'Lost or idle equipment', d: '“We lost a generator” · “We never know where our trailers are”' },
        { id: 'digital', t: 'Go electronic', d: 'EWD, pre-start inspections, maintenance, high mass management and more' },
        { id: 'fbt', t: 'FBT survey', d: 'Logbook records for private vs business use' },
        { id: 'byod', t: 'Use own tablets or phone', d: 'Run driver apps on devices we already have' },
        { id: 'dashboard', t: 'Dashboard for our business', d: 'Dashboards and reports built around our specific needs' },
        { id: 'satellite', t: 'Tracking outside Mobile Network coverage', d: 'Remote routes and mobile black spots' },
        { id: 'cameras', t: 'Cameras', d: 'AI dashcams and 360° camera systems' },
        { id: 'locate', t: 'Something else', d: 'Not listed here? We will dig into it with you in the demo' } ] },
      { key: 'industry', short: 'Industry', stage: 'Your fleet', multi: false, q: 'What kind of work does your fleet do?', sub: 'We configure TN360 differently for each.', opts: [
        { id: 'Linehaul', t: 'Linehaul', d: 'Interstate and regional freight' },
        { id: 'Metro & distribution', t: 'Metro & distribution', d: 'Multi-drop delivery, couriers' },
        { id: 'Construction & civil', t: 'Construction & civil', d: 'Tippers, plant, site equipment' },
        { id: 'Livestock', t: 'Livestock', d: 'Stock crates and livestock transport' },
        { id: 'Bulk freight', t: 'Bulk freight', d: 'Feeds, liquids, grains, sands' },
        { id: 'Refrigerated freight', t: 'Refrigerated freight', d: 'Chilled and frozen loads' },
        { id: 'Containers', t: 'Containers', d: 'Container cartage and port work' },
        { id: 'Specialised & dangerous goods', t: 'Specialised / dangerous goods', d: 'DG, oversize and specialised loads' },
        { id: 'Field & trade services', t: 'Field & trade services', d: 'Technicians, trades, utilities' },
        { id: 'Other', t: 'Something else', d: 'Government, agriculture, passenger and more' } ] },
      { key: 'size', short: 'Fleet size', stage: 'Your fleet', multi: false, q: 'How many vehicles and assets in total?', sub: 'A rough number is fine.', opts: [
        { id: 's1', t: '1–19', d: 'Small fleet or owner-operator' },
        { id: 's2', t: '20–50', d: 'Growing operation' },
        { id: 's3', t: '51–200', d: 'Multi-depot operation' },
        { id: 's4', t: '200+', d: 'Enterprise or government' } ] },
      { key: 'assets', short: 'What you run', stage: 'Your fleet', multi: true, q: 'What do you run?', sub: 'Pick everything — light vehicles, heavy vehicles, trailers and plant can all sit in one TN360 account.', opts: [
        { id: 'light', t: 'Cars, utes & vans', d: 'Light commercial, pool and salary-packaged vehicles' },
        { id: 'heavy', t: 'Heavy vehicles', d: 'Rigids, prime movers, tippers, buses' },
        { id: 'plant', t: 'Plant & equipment', d: 'Excavators, generators, powered tools' },
        { id: 'trailer', t: 'Trailers & unpowered assets', d: 'Trailers, bins, containers, site sheds' } ] },
      { key: 'rules', short: 'Compliance', stage: 'Compliance', multi: true, q: 'Where are you with compliance?', sub: 'Pick all that apply. Not sure? Choose the last option — we will check during the demo.', opts: [
        { id: 'paper', t: 'Drivers use paper work diaries', d: 'Fatigue-regulated heavy vehicle drivers' },
        { id: 'ewd', t: 'Already on an electronic work diary', d: 'But it may not be working as well as it should' },
        { id: 'bfm', t: 'BFM or AFM accredited', d: 'Basic or Advanced Fatigue Management hours' },
        { id: 'schemes', t: 'IAP, RIM or TMA schemes', d: 'Road access or mass schemes needing TCA type-approved devices' },
        { id: 'fbt', t: 'FBT logbooks', d: 'Private vs business use for packaged vehicles' },
        { id: 'none', t: 'None of these / not sure', d: 'We will confirm what applies' } ] },
      { key: 'impact', short: 'What it costs your business', stage: 'The impact', multi: false, q: '', sub: 'A ballpark helps us show whether telematics pays for itself in your business. It stays between you and us.', opts: [
        { id: 'Under $10k a year', t: 'Under $10k', d: 'A nuisance more than a crisis' },
        { id: '$10k–$50k a year', t: '$10k–$50k', d: 'Noticeable on the P&L' },
        { id: '$50k–$200k a year', t: '$50k–$200k', d: 'A real line item' },
        { id: 'over $200k a year', t: '$200k+', d: 'Or a contract on the line' },
        { id: 'unsure', t: 'Not sure', d: 'Help me put a number on it in the demo' } ] },
      { key: 'help', short: 'Level of help', stage: 'The fit', multi: false, q: 'How much help would you like from us?', sub: 'Every option includes a fleet assessment and solution design.', opts: [
        { id: 'install', t: 'Install & go', d: 'We fit and activate; you run TN360 yourself' },
        { id: 'guided', t: 'Guided rollout', d: 'Install, configuration and training for drivers and admins' },
        { id: 'managed', t: 'Managed fleet', d: 'We run reporting, alerts and reviews for you' },
        { id: 'unsure', t: 'Not sure', d: 'We will recommend the right level after your demo' } ] }
    ];
    this.state = { step: 0, a: this.blank(), sent: false, contact: null, editing: false, contactError: '' };
  }
  // Progress is saved in this browser so a visitor who leaves (e.g. to "Choose my problem")
  // and comes back carries on from the same step. Kept for 24 hours; cleared on Start again.
  saveProgress() {
    try {
      const { step, a, contact, sent, leadId } = this.state;
      localStorage.setItem(HT_SAVE_KEY, JSON.stringify({ t: Date.now(), step, a, contact, sent, leadId }));
    } catch (e) {}
  }
  loadProgress() {
    try {
      const d = JSON.parse(localStorage.getItem(HT_SAVE_KEY) || 'null');
      if (!d || Date.now() - d.t > 24 * 3600 * 1000 || d.sent || !d.a) return null;
      return d;
    } catch (e) { return null; }
  }
  setState(patch) { super.setState(patch); this.saveProgress(); }
  componentDidMount() {
    // Start state from the page address, e.g. ?pain=nhvr or ?current=navman (see README)
    const q = new URLSearchParams(window.location.search);
    const pain = q.get('pain'), current = q.get('current');
    const saved = this.loadProgress();
    const ps = this.S.find((s) => s.key === 'pains');
    if (saved) {
      // Carry on where they left off; a challenge passed in the address is ticked as well.
      const a = { ...this.blank(), ...saved.a };
      if (pain && ps.opts.some((o) => o.id === pain) && !a.pains.includes(pain)) a.pains = [...a.pains, pain];
      this.setState({ a, step: Math.min(saved.step || 0, this.S.length), contact: saved.contact || null, leadId: saved.leadId || null });
    } else if (pain) {
      if (ps.opts.some((o) => o.id === pain)) this.setState({ a: { ...this.blank(), pains: [pain] }, step: 0 });
    } else if (current) {
      const first = this.S.find((s) => s.key === 'current');
      if (first.opts.some((o) => o.id === current)) this.setState({ a: { ...this.blank(), current }, step: this.S.findIndex((s) => s.key === 'pains') });
    }
  }
  async sendBooking() {
    const f = document.getElementById('booking');
    if (!f || !this.state.contact) return;
    const fd = new FormData(f);
    this.setState({ formError: '' });
    const ok = await this.post('booking', this.payload({ booking: { joiners: fd.getAll('joiners'), timing: fd.get('timing') } }));
    if (!ok) { this.setState({ formError: 'Sorry, that did not send. Please try again or call us on 1300 423 387.' }); return; }
    this.setState({ sent: true, formError: '' });
  }

  readContact() {
    const v = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    return { name: v('ht-c-name'), company: v('ht-c-company'), email: v('ht-c-email'), phone: v('ht-c-phone') };
  }
  checkContact(c) {
    if (!c.name) return 'Please add your name.';
    if (!c.email && !c.phone) return 'Please add your email or phone number.';
    if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) return 'Please check your email address.';
    if (c.phone && c.phone.replace(/\D/g, '').length < 8) return 'Please check your phone number.';
    return '';
  }
  submitContact() {
    const c = this.readContact(), err = this.checkContact(c);
    if (err) { this.setState({ contactDraft: c, contactError: err }); return; }
    this.setState({ contact: c, contactDraft: null, editing: false, contactError: '' });
    this.post('lead', this.payload());
  }
  // Everything we know so far, sent with a lead (contact step) and with a booking.
  payload(extra) {
    const r = this.build();
    return { contact: this.state.contact, ...(extra || {}), answers: this.state.a,
      labels: this.visible().map((i) => ({ question: this.S[i].short, answer: this.label(i) })),
      recommendation: { bundle: (this.P[this.state.a.pains[0]] || {}).bundle || 'Fleet essentials package', hardware: r.hw, software: r.sw, services: r.sv },
      page: document.referrer || window.location.href, submittedAt: new Date().toISOString() };
  }
  // One reference per visitor journey, so a booking can be matched to its lead (e.g. in the Lead Log).
  leadId() {
    if (!this.state.leadId) this.state.leadId = 'HT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    return this.state.leadId;
  }
  // Flat fields (one value each) so Zapier, Power Automate or a spreadsheet can map them straight to columns.
  flatten(type, d) {
    const c = d.contact || {}, r = d.recommendation || {}, b = d.booking || {}, list = (x) => (x || []).map((i) => (typeof i === 'string' ? i : i.name)).join('; ');
    const f = { type, lead_id: this.leadId(), submitted_at: d.submittedAt, name: c.name || '', company: c.company || '', email: c.email || '', phone: c.phone || '',
      package: r.bundle || '', hardware: list(r.hardware), software: list(r.software), services: list(r.services),
      booking_joiners: (b.joiners || []).join('; '), booking_timing: b.timing || '', page: d.page || '' };
    const given = {}; (d.labels || []).forEach((l) => { given[l.question] = l.answer || ''; });
    this.S.forEach((q) => { f['answer_' + q.short.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')] = given[q.short] || ''; });
    f.answers_summary = (d.labels || []).map((l) => l.question + ': ' + l.answer).join(' | ');
    return f;
  }
  // Sends a lead or booking to HT_CONFIG.bookingEndpoint and tells the host page. Resolves true if it was delivered (or no endpoint is set).
  // It is sent as an ordinary form post (no JSON header) so services like Zapier accept it straight from the browser.
  async post(type, data) {
    const body = { type, leadId: this.leadId(), ...data };
    HT.notify(type === 'lead' ? 'lead' : 'booked', body);
    if (!HT_CONFIG.bookingEndpoint) { console.info('[Haddtrack finder] No bookingEndpoint set, so this ' + type + ' was not sent anywhere:', body); return true; }
    try {
      const res = await fetch(HT_CONFIG.bookingEndpoint, { method: 'POST', body: new URLSearchParams(this.flatten(type, data)) });
      return res.ok || res.type === 'opaque';
    } catch (e) { return false; }
  }
  blank() { return { assets: [], industry: null, size: null, pains: [], rules: [], current: null, impact: null, help: null }; }
  pick(s, id) {
    const a = { ...this.state.a };
    if (s.multi) {
      let arr = a[s.key].slice();
      if (s.key === 'rules' && id === 'none') arr = arr.includes('none') ? [] : ['none'];
      else if (arr.includes(id)) arr = arr.filter((x) => x !== id);
      else {
        arr = arr.filter((x) => x !== 'none').concat(id);
        if (s.max && arr.length > s.max) arr = [arr[0], id];
      }
      a[s.key] = arr;
    } else a[s.key] = id;
    this.setState({ a });
  }
  lightOnly() { const as = this.state.a.assets; return !(as.includes('heavy') || as.includes('plant')); }
  hidden(i) { return this.S[i].key === 'rules' && this.lightOnly(); }
  visible() { return this.S.map((s, i) => i).filter((i) => !this.hidden(i)); }
  answered(i) { const s = this.S[i]; const v = this.state.a[s.key]; return s.multi ? v.length > 0 : !!v; }
  label(i) {
    const s = this.S[i]; const v = this.state.a[s.key];
    const ids = s.multi ? v : (v ? [v] : []);
    return ids.length ? ids.map((id) => s.opts.find((o) => o.id === id).t).join(', ') : 'Not answered yet';
  }
  build() {
    const a = { ...this.state.a, rules: this.lightOnly() ? [] : this.state.a.rules }, has = (k, id) => a[k].includes(id), pain = (id) => a.pains.includes(id);
    const heavy = has('assets', 'heavy'), light = has('assets', 'light');
    const big = a.size === 's3' || a.size === 's4';
    const fatigue = has('rules', 'paper') || has('rules', 'ewd') || has('rules', 'bfm') || pain('nhvr');
    const hw = [], sw = ['TN360 live tracking, alerts and AI insights'], sv = ['Fleet assessment & solution design'];
    if (light) hw.push({ name: 'Navman vehicle tracking unit', why: 'Live GPS, trips, speeding and after-hours alerts for cars, utes and vans.' });
    if (heavy) hw.push(has('rules', 'schemes')
      ? { name: 'VT202 telematics unit', why: 'TCA Level 2 type-approved, for IAP, RIM and TMA schemes.' }
      : { name: 'Navman heavy-vehicle telematics unit', why: 'Engine data, location and driver behaviour for trucks.' });
    const mt801 = heavy && !pain('byod') && (fatigue || pain('digital') || pain('transport') || pain('locate'));
    if (mt801) hw.push({ name: 'MT801 rugged driver tablet', why: '8-inch in-cab tablet for EWD, jobs, ETAs, alerts and messaging. Fatigue is calculated on the device, even out of coverage.' });
    if (pain('driver') || pain('cameras')) {
      if (heavy) hw.push({ name: 'Multi IQ Camera', why: '360° AI video around heavy vehicles, with instant footage after an incident.' });
      if (light || !heavy) hw.push({ name: 'IQ Camera', why: 'Dual-facing AI dashcam with driver alerts for distraction, phone use and tailgating.' });
    }
    if (heavy && (pain('driver') || pain('nhvr')) && (big || has('rules', 'bfm'))) hw.push({ name: 'Driver Monitoring Sensor', why: 'Detects early signs of fatigue on long shifts.' });
    if (pain('asset') || has('assets', 'plant') || has('assets', 'trailer')) hw.push({ name: 'Navman battery asset trackers', why: 'One-time install, up to 10-year battery, indoor and outdoor location.' });
    if (has('assets', 'trailer')) hw.push({ name: 'ST101 Solar Asset Tracker', why: 'Solar-powered tracking for trailers parked outdoors.' });
    if (pain('satellite')) hw.push({ name: 'Satellite communications add-on', why: 'Keeps location and key alerts coming through when vehicles are outside mobile coverage.' });
    if (!hw.length) hw.push({ name: 'Navman vehicle tracking unit', why: 'The starting point for live location and reporting.' });
    if (fatigue) sw.push(has('rules', 'bfm') ? 'NHVR-approved EWD with AFM rulesets' : 'NHVR-approved Electronic Work Diary', 'Fatigue breach alerts before they happen');
    if (pain('nhvr')) sw.push('Audit-ready compliance reports in minutes, not days');
    if (has('rules', 'schemes')) sw.push('TCA reporting for IAP, RIM and TMA');
    if (pain('driver') || pain('cameras')) sw.push('Driver scorecards & in-cab coaching');
    if (pain('cameras')) sw.push('Instant footage retrieval after an incident');
    if (pain('fleet')) sw.push('Idle and fuel reporting', 'Fuel Tax Credit reporting', 'Trip and after-hours alerts', 'Service reminders');
    if (pain('transport')) sw.push('Job dispatch to drivers', 'Live ETAs for customers', 'Proof of delivery');
    if (pain('asset')) sw.push('Trailer and equipment location, with utilisation reports');
    if (has('rules', 'fbt') || pain('fbt')) sw.push('FBT logbook reporting');
    if (pain('digital')) { sw.push('NHVR-approved Electronic Work Diary', 'Digital pre-start inspections & defect reporting', 'Maintenance scheduling & service reminders'); if (heavy) sw.push('High mass management & TCA reporting (IAP, RIM, TMA)'); }
    if (pain('byod')) sw.push('TN360 driver apps on your own tablets or phones (compatibility confirmed in the demo)');
    if (pain('satellite')) sw.push('Satellite position reporting in TN360');
    if (pain('dashboard')) sw.push('Custom TN360 dashboards and scheduled reports', 'Data export and API access for your own systems');
    if (mt801) sw.push('MT801 driver apps: jobs, navigation, alerts and two-way messaging');
    if (a.assets.length > 1 || a.current === 'old') sw.push('One platform for vehicles, EWD, cameras and assets');
    if (a.current === 'renewal' || a.current === 'old' || a.current === 'happy') sv.push('Side-by-side comparison & switch-over plan');
    if (a.current === 'navman') sv.push('TN360 health check: what you use vs. what you pay for', 'Add-on hardware fitted to your existing account', 'Refresher training for drivers and admins');
    if (a.help === 'install') sv.push('Certified installation & activation', 'Remote TN360 onboarding session');
    if (a.help === 'guided' || a.help === 'managed') sv.push('Certified installation & activation', 'TN360 configuration to your workflows', 'Driver & administrator training');
    if (a.help === 'unsure') sv.push('Certified installation & activation', 'Service level recommended after your demo — install only, guided or managed');
    if (a.help === 'managed') sv.push('Managed reporting & monthly fleet review', 'Alert monitoring & exception follow-up');
    if ((fatigue && (has('rules', 'paper') || has('rules', 'bfm'))) || pain('digital')) sv.push('EWD onboarding & fatigue compliance setup');
    if (pain('digital')) sv.push('Paper-to-digital setup for inspections and maintenance');
    if (pain('fbt')) sv.push('FBT survey period setup & logbook reports');
    if (pain('byod')) sv.push('Mobile device management (MDM), compatibility check & driver app setup');
    if (pain('satellite')) sv.push('Coverage review of your routes and black spots');
    if (pain('dashboard')) sv.push('Dashboard design workshop & build', 'Integration with your existing business systems');
    if (pain('cameras')) sv.push('Camera installation & calibration');
    if (pain('driver') || pain('cameras')) sv.push('Driver communication pack to build buy-in for cameras');
    if (big) sv.push('Project-managed, staged rollout across depots');
    return { hw, sw: sw.filter((x, i) => sw.indexOf(x) === i), sv: sv.filter((x, i) => sv.indexOf(x) === i) };
  }
  renderVals() {
    const accent = this.props.accent ?? '#DAA627';
    const S = this.S, P = this.P, a = this.state.a;
    const step = this.state.step, done = step >= S.length;
    const V = this.visible(), pos = V.indexOf(step);
    const rail = V.map((i, k) => ({
      n: k + 1, t: S[i].short, ans: this.label(i),
      bg: i === step ? '#FFFFFF' : 'transparent',
      dot: i < step || done ? '#000000' : i === step ? accent : '#FFFFFF',
      dotText: i < step || done ? '#FFFFFF' : '#000000',
      go: () => this.setState({ step: i })
    }));
    const p1 = a.pains[0] ? P[a.pains[0]] : null, p2 = a.pains[1] ? P[a.pains[1]] : null;
    const contact = this.state.contact, needContact = done && (!contact || this.state.editing);
    const draft = this.state.contactDraft || contact || {};
    const base = { accent, rail, total: V.length, showQ: !done, showContact: needContact, showResult: done && !needContact,
      notSent: !this.state.sent, sent: this.state.sent,
      cName: draft.name || '', cCompany: draft.company || '', cEmail: draft.email || '', cPhone: draft.phone || '',
      contactError: this.state.contactError || '',
      bookingFor: contact ? [contact.name, contact.company, contact.email || contact.phone].filter(Boolean).join(' · ') : '',
      submitContact: () => this.submitContact(),
      contactBack: () => this.setState(contact ? { editing: false, contactError: '', contactDraft: null } : { step: V[V.length - 1], contactError: '', contactDraft: null }),
      editContact: () => this.setState({ editing: true }),
      restart: () => this.setState({ step: 0, a: this.blank(), sent: false, formError: '', leadId: null }),
      send: () => this.sendBooking(), formError: this.state.formError || '', responseTime: HT_CONFIG.responseTime, problemUrl: HT_CONFIG.problemUrl, showWifi: a.pains.includes('satellite'), wifiUrl: HT_CONFIG.starlinkWifiUrl };
    const empty = { hw: [], sw: [], sv: [], bundle: '', summary: '', painLine: '', pain1: '', industryLine: '', timingHead: '', timingBody: '' };
    if (done) {
      const r = this.build();
      const issues = p1 ? (p2 ? p1.short + ' and ' + p2.short : p1.short) : 'running your fleet';
      const painLine = a.impact && a.impact !== 'unsure'
        ? 'Your main issues are ' + issues + ', costing roughly ' + a.impact + '.'
        : 'Your main issues are ' + issues + '. We will help you put a dollar figure on it in the demo.';
      const T = {
        none: ['Starting fresh.', 'We will design it right first time, so you only pay for what you use.'],
        old: ['Getting more from what you have.', 'Most fleets only use the map. We will show what you are missing and what switching would involve.'],
        renewal: ['Your renewal is within 6 months.', 'Time the demo before it rolls over: we will include a free side-by-side comparison with your current provider.'],
        happy: ['No pressure.', 'We will show a like-for-like comparison so you can decide whether a change is worth it.'],
        navman: ['Already on Navman.', 'No switching needed: we will review your TN360 account, switch on the features you already pay for, and add only the hardware that fixes your biggest challenge.']
      }[a.current] || ['', ''];
      const summary = 'Built from your answers: ' + V.map((i) => this.label(i)).filter((x) => x !== 'Not answered yet' && x !== 'Not sure').join(' · ') + '. A specialist confirms quantities and pricing before any quote.';
      return { ...base, ...empty, ...r, bundle: p1 ? p1.bundle : 'Fleet essentials package', painLine, summary,
        pain1: p1 ? p1.short : 'your fleet', industryLine: a.industry ? 'Configured for ' + a.industry : 'Configured for your fleet',
        timingHead: T[0], timingBody: T[1],
        opts: [], q: '', sub: '', stage: '', stepNo: V.length, pct: '100%', hintMulti: '', needAnswer: false, atStart: false, backOpacity: 1, nextOpacity: 1, nextLabel: '' };
    }
    const s = S[step], v = a[s.key];
    const opts = s.opts.map((o) => {
      const sel = s.multi ? v.includes(o.id) : v === o.id;
      const rank = s.max && sel ? String(v.indexOf(o.id) + 1) : '';
      return { ...o, sel, rank, showTick: sel && !rank, bg: sel ? '#FFF8E1' : '#FFFFFF', border: sel ? '#000000' : '#DADDD6', box: sel ? '#000000' : '#FFFFFF', pick: () => this.pick(s, o.id) };
    });
    const need = !this.answered(step);
    const q = s.key === 'impact' ? (p1 ? p1.impact : 'Roughly what is this challenge costing you each year?') : s.q;
    return { ...base, ...empty, q, sub: s.sub, opts, stage: s.stage,
      stepNo: pos + 1, pct: Math.round(((pos + 1) / V.length) * 100) + '%',
      hintMulti: s.max ? 'Up to ' + s.max + ', in order' : s.multi ? 'Select all that apply' : 'Select one',
      needAnswer: need, nextOpacity: need ? 0.4 : 1, atStart: step === 0, backOpacity: step === 0 ? 0.4 : 1,
      nextLabel: pos === V.length - 1 ? 'See my recommendation →' : 'Next →',
      back: () => this.setState({ step: pos > 0 ? V[pos - 1] : V[0] }),
      next: () => { if (need) return; const nv = this.visible(), np = nv.indexOf(step); this.setState({ step: np < nv.length - 1 ? nv[np + 1] : S.length }); } };
  }
}

/* ---------- start ---------- */
HT.mount(Component, 'ht-finder-template', 'ht-finder');
