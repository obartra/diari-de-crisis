import { emptyState, mergeState, sanitize } from './merge.js';
import { derive, importKey, seal, open, newSecret } from './crypto.js';

// Netlify's injected badge reads these keys; the CSP blocks it as well.
try { localStorage.setItem('nl-hud:public:v1', 'hidden'); localStorage.setItem('nl-hud:owner-private:v1', 'hidden'); } catch (e) {}

/* ---------- Text ---------- */
const S = {
  tabDay: 'Avui', tabHist: 'Historial', tabPat: 'Patrons', tabSet: 'Ajustos',
  prevDay: 'Dia anterior', nextDay: 'Dia següent',
  szBtn: 'He tingut una crisi', szBtnPast: "Afegeix una crisi d'aquest dia",
  lastToday: 'Última crisi: avui.', lastYesterday: 'Última crisi: ahir.', lastN: 'Última crisi: fa {n} dies.',
  noSz: 'Encara no hi ha cap crisi apuntada.', streak: '{n} dies seguits apuntats.',
  edit: 'Canvia',
  meds: 'Medicació', medOn: "A l'hora", medLate: 'Tard', medMiss: 'Saltada',
  noMeds: 'Encara no hi ha cap presa a la llista.', addMeds: 'Afegeix la medicació', medUnnamed: 'Medicament',
  dayTitle: 'Com ha anat el dia', normalBtn: 'Dia normal',
  normalHint: '«Dia normal» omple el que falti amb les respostes d\'un dia corrent.',
  sleepH: 'Hores dormides aquesta nit', sleepHPast: 'Hores dormides la nit abans', h4: '4 o menys', h9: '9 o més',
  sleepQ: 'Com he dormit', q1: 'Malament', q2: 'Normal', q3: 'Bé',
  stress: 'Estrès o nervis', tired: 'Cansament', l1: 'Poc', l2: 'Normal', l3: 'Molt',
  alcohol: 'Alcohol (copes)', none: 'Gens', more3: '3 o més', coffee: 'Cafès',
  flags: 'Alguna cosa més?', f_ill: 'Malalt o amb febre', f_stomach: 'Vòmits o diarrea', f_meal: 'Àpat saltat', f_heat: 'Molta calor', f_newmed: 'Medicament nou',
  note: 'Nota (opcional)', complete: 'Dia complet.', missing1: 'Falta 1 resposta.', missingN: 'Falten {n} respostes.',
  szTitle: 'Crisi', szSaved: 'Apuntada: {when}', szNoTime: '{day}, sense hora',
  when: 'Quan ha estat', ago0: 'Ara mateix', ago15: 'Fa 15 min', ago30: 'Fa 30 min', ago60: 'Fa 1 hora', dayLbl: 'Dia', timeLbl: 'Hora',
  type: 'Com ha estat', ty_strong: 'Forta, amb convulsions o caiguda', ty_mild: 'Lleu, absència o desconnexió', ty_aura: "Només l'avís", ty_unknown: 'No ho sé',
  tys_strong: 'Forta', tys_mild: 'Lleu', tys_aura: 'Avís',
  dur: 'Quant ha durat', du_1: "Menys d'1 min", du_2: '1 a 2 min', du_5: '2 a 5 min', du_more: 'Més de 5 min', du_unknown: 'No ho sé',
  emergency: 'Una crisi amb convulsions que dura més de 5 minuts és una urgència. Truqueu al 112.',
  st: 'Com estava', st_awake: 'Despert', st_asleep: 'Dormint', st_waking: 'Acabat de llevar',
  aura: 'Hi ha hagut avís abans?', yes: 'Sí', no: 'No',
  done: 'Fet', del: 'Esborra aquesta crisi', delSure: 'Segur? Torna a tocar per esborrar-la', oops: 'No era una crisi, esborra-la',
  addPast: 'Afegeix una crisi passada', changes: 'Canvis de medicació', addChange: 'Apunta un canvi de medicació',
  chgTitle: 'Canvi de medicació', chgWhat: 'Què ha canviat', chgPh: 'Per exemple: Keppra de 500 a 750 mg',
  save: 'Desa', delChange: 'Esborra aquest canvi', noChanges: 'Cap canvi apuntat.',
  allSz: 'Totes les crisis', noSzList: "Encara no n'hi ha cap.",
  legSz: 'Crisi', legOk: 'Dia complet', legHalf: 'A mitges', prevMonth: 'Mes anterior', nextMonth: 'Mes següent',
  patEmpty: 'Quan hi hagi crisis apuntades, aquí es veurà a quina hora i quins dies passen.',
  byHour: 'A quina hora passen', peak: "On n'hi ha més: de {a} a {b} h ({n} de {total}).",
  byDow: 'Quin dia de la setmana',
  gaps: 'Dies entre una crisi i la següent', gapsHint: 'Si pugen i baixen amb regularitat, pot haver-hi un cicle.', gapsNeed: 'Calen almenys 3 crisis.',
  factors: "Què passa abans d'una crisi", factorsHint: "Compara el dia de la crisi i el d'abans amb la resta de dies apuntats.",
  needMore: 'Calen almenys 3 crisis i 14 dies apuntats per comparar. Ara hi ha {s} i {d}.',
  noDiff: 'Encara no hi ha prou respostes per comparar cap factor.',
  colBefore: 'Abans de crisi', colOther: 'Altres dies',
  caveat: 'Són pistes per comentar amb el neuròleg, no proves.',
  fc_sleepShort: 'Menys de 6 hores de son', fc_sleepBad: 'Ha dormit malament', fc_stress: 'Molt estrès', fc_tired: 'Molt cansament',
  fc_alcohol: 'Alcohol', fc_coffee: '3 cafès o més', fc_medMiss: 'Alguna presa saltada', fc_medLate: 'Alguna presa tard',
  fc_ill: 'Malalt o amb febre', fc_stomach: 'Vòmits o diarrea', fc_meal: 'Àpat saltat', fc_heat: 'Molta calor', fc_newmed: 'Medicament nou',
  chgEffect: 'Abans i després de cada canvi', chgAB: '{a} els 30 dies abans, {b} els 30 dies després.', chgWait: '{a} els 30 dies abans. Encara no han passat 30 dies des del canvi.',
  medsT: 'Preses de medicació', medsHint: 'Una línia per cada presa del dia. Per exemple: «Keppra 500 mg» a les 08:00.',
  medName: 'Medicament i dosi', medTime: 'Hora de la presa', addMed: 'Afegeix una presa', remove: 'Treu aquesta presa',
  dataT: 'Dades', share: 'Envia les dades', shareHint: 'Dos fitxers per al neuròleg o la família.',
  importBtn: 'Importa un fitxer', importOk: 'Dades importades.', importBad: "Aquest fitxer no es pot llegir.",
  syncOk: 'Còpia de seguretat al dia.', syncPending: 'Desant la còpia…',
  syncOff: 'Sense connexió. Queda desat al telèfon i es pujarà després.',
  syncNoKey: 'Només es desa en aquest telèfon. Cal la clau familiar per tenir còpia.',
  syncBadKey: 'No hi ha cap diari amb aquesta clau. Revisa-la a Ajustos.',
  syncError: "No s'ha pogut actualitzar la còpia. Es tornarà a provar.",
  keyT: 'Clau familiar', keySave: 'Desa la clau', keyBad: 'La clau té 16 lletres i números.', syncNow: 'Sincronitza ara',
  installT: 'Instal·la-la a l\'iPhone', installHint: 'Obre aquesta pàgina amb el Safari, toca Compartir i tria «Afegeix a la pantalla d\'inici».',
  installHintOther: 'Al menú del navegador, tria «Afegeix a la pantalla d\'inici» o «Instal·la l\'aplicació».',
  installBanner: 'Per tenir-la com una app: toca Compartir i «Afegeix a la pantalla d\'inici». Toca aquí per amagar aquest avís.',
  about: 'Aquest diari ajuda a trobar patrons. No substitueix el consell mèdic.',
  privacy: "Les dades es desen xifrades. Només qui té l'enllaç del diari les pot llegir.",
  copyDiaryLink: "Copia l'enllaç del diari", copied: 'Enllaç copiat.', copyFail: "No s'ha pogut copiar. Copia'l a mà.",
  newT: 'Diari nou', newIntro: "Es crearà un diari buit i privat. Les dades es desen xifrades i només qui tingui l'enllaç les podrà llegir.",
  newBtn: 'Crea el diari', newBusy: 'Creant el diari…', newDoneT: 'Diari creat',
  newDone: "Aquest és l'enllaç personal del diari. Desa'l bé: qui el té pot llegir-lo i escriure-hi, i si es perd no hi ha manera de recuperar les dades.",
  copyLink: "Copia l'enllaç", openDiary: 'Obre el diari', newBadInvite: 'Aquesta invitació no és vàlida.', newFail: "No s'ha pogut crear. Comprova la connexió i torna-ho a provar.",
};
function t(k, vars) {
  let s = S[k];
  if (s == null) return k;
  if (vars) for (const n in vars) s = s.split('{' + n + '}').join(vars[n]);
  return s;
}
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const nCrisis = (n) => plural(n, 'crisi', 'crisis');
const nDies = (n) => plural(n, 'dia', 'dies');

/* ---------- Dates (Catalan, no Intl dependency) ---------- */
const DOW = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
const DOW_S = ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'];
const MONTHS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const pad = (n) => (n < 10 ? '0' : '') + n;
const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const localTs = (d) => ymd(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
const parseYmd = (s) => { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const diffDays = (a, b) => Math.round((parseYmd(a) - parseYmd(b)) / 864e5);
const dowIdx = (s) => (parseYmd(s).getDay() + 6) % 7;
const deMonth = (m) => (/^[aeiou]/.test(MONTHS[m]) ? "d'" : 'de ') + MONTHS[m];
const fmtDate = (s) => { const d = parseYmd(s); return d.getDate() + ' ' + deMonth(d.getMonth()) + (d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''); };
const fmtLong = (s) => DOW[dowIdx(s)] + ', ' + fmtDate(s);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const relDay = (s) => { const n = today(); return s === n ? 'avui' : s === addDays(n, -1) ? 'ahir' : fmtLong(s); };

/* ---------- Storage and state ---------- */
// Everything kept on the phone is filed per diary: the cache name includes the
// key, so opening another diary's link never mixes its entries with this one's.
const LS_KEY = 'diari.key', LS_HINT = 'diari.installHint', LS_VAULT = 'diari.vault', LS_V1 = 'diari.state.v1';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const normKey = (k) => { k = (k || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return k.length === 16 ? k.match(/.{4}/g).join('-') : ''; };
const cacheName = (k) => 'diari.cache.v2.' + (k || 'local');
function loadCache(k) {
  try {
    const c = JSON.parse(store.get(cacheName(k)));
    if (c && c.v === 2 && c.state) return { state: mergeState(emptyState(), c.state), etag: c.etag || '', dirty: !!c.dirty };
  } catch (e) {}
  return { state: emptyState(), etag: '', dirty: false };
}

const storedKey = normKey(store.get(LS_KEY));
let secret = storedKey;
{
  // The link carries the key after #k=. It stays in the address so that
  // "Add to Home Screen" on iPhone keeps it for the installed app. Browsers
  // never send this part of the address to any server.
  const m = /[#&]k=([^&]+)/.exec(location.hash);
  const k = m ? normKey(decodeURIComponent(m[1])) : '';
  if (k) { secret = k; store.set(LS_KEY, k); }
}
// state: the diary. etag: the server version already merged into it.
// dirty: this phone has entries the server has not received yet.
let { state, etag, dirty } = loadCache(secret);
let rev = 0, memo = null;
const saveLocal = () => store.set(cacheName(secret), JSON.stringify({ v: 2, etag, dirty, state }));

// Entries made on this phone before it had a key, or by the first version of
// the app (which had a single diary), are carried into the diary once.
function adopt(name, pick) {
  const raw = store.get(name);
  if (!raw) return;
  try {
    const s = pick(JSON.parse(raw));
    if (s) { const st = { changed: false }; state = mergeState(state, s, st); if (st.changed) dirty = true; }
  } catch (e) {}
  store.del(name);
}
const adoptKeyless = () => { if (secret) adopt(cacheName(''), (c) => (c && c.state) || null); };
if (!storedKey || storedKey === secret) adopt(LS_V1, (s) => (s && s.v === 1 ? s : null));
adoptKeyless();
saveLocal();

const setF = (rec, f, v) => { rec[f] = v; (rec._t || (rec._t = {}))[f] = Date.now(); };
const commit = () => { rev++; dirty = true; memo = null; saveLocal(); scheduleSync(); };
const newId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const meds = () => (Array.isArray(state.settings.meds) ? state.settings.meds : []);
const dayRec = (date) => state.days[date] || (state.days[date] = { _t: {} });

const CORE = ['sleepH', 'sleepQ', 'stress', 'tired', 'alcohol', 'coffee'];
const FLAGS = ['ill', 'stomach', 'meal', 'heat', 'newmed'];

function index() {
  if (memo) return memo;
  const list = Object.entries(state.seizures)
    .filter(([, s]) => s && !s.deleted && typeof s.ts === 'string' && s.ts.length >= 16)
    .map(([id, s]) => Object.assign({ id }, s))
    .sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
  const byDate = {};
  for (const s of list) (byDate[s.ts.slice(0, 10)] || (byDate[s.ts.slice(0, 10)] = [])).push(s);
  const changes = Object.entries(state.changes)
    .filter(([, c]) => c && !c.deleted && c.date)
    .map(([id, c]) => Object.assign({ id }, c))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  return (memo = { list, byDate, changes });
}
const szOn = (date) => index().byDate[date] || [];
const hasCore = (d) => !!d && CORE.some((f) => d[f] != null);
function missing(date) {
  const d = state.days[date] || {};
  return CORE.filter((f) => d[f] == null).length + meds().filter((m) => !d['m_' + m.id]).length;
}
function dayStatus(date) {
  const d = state.days[date];
  if (!d) return 0;
  const answered = CORE.filter((f) => d[f] != null).length + meds().filter((m) => d['m_' + m.id]).length;
  return answered === 0 ? 0 : missing(date) === 0 ? 2 : 1;
}

/* ---------- Sync ---------- */
// The server holds one encrypted document per diary and can read none of it.
// A sync downloads the document if it changed, merges it here on the phone,
// and uploads the result only when this phone has something new. Uploads are
// compare-and-swap: if another phone wrote in between, the server refuses and
// the loop downloads, merges and tries again.
const sync = { state: secret ? 'pending' : 'nokey', busy: false, timer: 0, retry: 0 };
const SYNC_TEXT = { ok: 'syncOk', pending: 'syncPending', offline: 'syncOff', nokey: 'syncNoKey', badkey: 'syncBadKey', error: 'syncError' };
function setSync(s) { sync.state = s; paintSync(); }
function paintSync() {
  const text = t(SYNC_TEXT[sync.state]);
  document.querySelectorAll('[data-sync]').forEach((el) => { el.textContent = text; });
  const b = document.querySelector('[data-sync-banner]');
  if (b) { b.hidden = !['offline', 'nokey', 'badkey', 'error'].includes(sync.state); b.textContent = text; }
}
function scheduleSync(ms) {
  if (!secret) return setSync('nokey');
  setSync('pending');
  clearTimeout(sync.timer);
  sync.timer = setTimeout(runSync, ms == null ? 700 : ms);
}

// Stretching the key takes a moment, so the result is remembered on the phone
// (next to the key itself, which is already stored there).
let vault = null;
async function getVault() {
  if (vault && vault.secret === secret) return vault;
  let d = null;
  try { d = JSON.parse(store.get(LS_VAULT)); } catch (e) {}
  if (!d || d.secret !== secret || !d.id || !d.raw) {
    d = Object.assign({ secret }, await derive(secret));
    store.set(LS_VAULT, JSON.stringify(d));
  }
  return (vault = { secret: d.secret, id: d.id, key: await importKey(d.raw) });
}

async function runSync() {
  if (ui.mode === 'new') return;
  if (!secret) return setSync('nokey');
  if (sync.busy) return;
  sync.busy = true;
  clearTimeout(sync.timer); clearTimeout(sync.retry);
  const mine = secret;
  try {
    const v = await getVault(), url = '/api/d/' + v.id;
    for (let round = 0; round < 4; round++) {
      // 1. Download, unless the server still has the version already merged here.
      const res = await fetch(url, { headers: etag ? { 'x-diari-have': etag } : {}, cache: 'no-store' });
      if (mine !== secret) return;
      if (res.status === 404) { setSync('badkey'); return; }
      if (res.status === 200) {
        const remote = sanitize(await open(v.key, v.id, await res.arrayBuffer()), Date.now());
        if (mine !== secret) return;
        const got = { changed: false }, give = { changed: false };
        mergeState(remote, state, give);
        state = mergeState(state, remote, got);
        etag = res.headers.get('x-diari-etag') || ''; dirty = give.changed;
        memo = null; saveLocal();
        if (got.changed) softRender();
      } else if (res.status !== 204) {
        throw new Error('http ' + res.status);
      }
      if (!dirty) { setSync('ok'); return; }
      // 2. Upload what this phone added.
      const sentRev = rev;
      const put = await fetch(url, {
        method: 'PUT',
        headers: { 'content-type': 'application/octet-stream', 'x-diari-if-match': etag },
        body: await seal(v.key, v.id, state),
      });
      if (mine !== secret) return;
      if (put.status === 412) continue; // another phone got there first
      if (!put.ok) throw new Error('http ' + put.status);
      etag = put.headers.get('x-diari-etag') || ''; dirty = rev !== sentRev; saveLocal();
      if (!dirty) { setSync('ok'); return; }
      break; // more was typed while uploading
    }
    scheduleSync(700);
  } catch (e) {
    setSync(e && e.name === 'TypeError' ? 'offline' : 'error'); // a failed fetch throws TypeError
    sync.retry = setTimeout(() => { if (document.visibilityState === 'visible') runSync(); }, 20000);
  } finally {
    sync.busy = false;
  }
}

/* ---------- UI state ---------- */
const ui = { mode: 'app', tab: 'day', date: today(), lastToday: today(), sheet: null, sheetNew: false, confirmDel: false, cal: today().slice(0, 7), msg: '', invite: '', created: '', busy: false };
{
  // An invitation link (#nou=CODE) opens the screen that creates a new diary.
  const m = /[#&]nou=([^&]*)/.exec(location.hash);
  if (m) { ui.mode = 'new'; ui.invite = decodeURIComponent(m[1]); }
}
let needRender = false;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

const h = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d) => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICON = {
  left: svg('<path d="M15 5l-7 7 7 7"/>'),
  right: svg('<path d="M9 5l7 7-7 7"/>'),
  day: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4"/>'),
  hist: svg('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  pat: svg('<path d="M5 20v-8M12 20V5M19 20v-11M2 20h20"/>'),
  set: svg('<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
};

function chip(act, data, label, pressed, tone) {
  let a = '';
  for (const k in data) a += ' data-' + k + '="' + h(data[k]) + '"';
  return '<button type="button" class="chip' + (tone ? ' tone-' + tone : '') + '" data-act="' + act + '"' + a + ' aria-pressed="' + (pressed ? 'true' : 'false') + '">' + h(label) + '</button>';
}
function field(label, layout, inner, extra) {
  const cls = layout === 'stack' ? ' stack' : layout ? ' cols' : '';
  const style = layout && layout !== 'stack' ? ' style="--n:' + layout + '"' : '';
  return '<div class="field"><div class="field-label">' + label + '</div><div class="chips' + cls + '"' + style + ' role="group">' + inner + '</div>' + (extra || '') + '</div>';
}
const szSummary = (s) => [s.type && S['tys_' + s.type], s.dur && s.dur !== 'unknown' && S['du_' + s.dur]].filter(Boolean).join(', ');
const szTime = (s) => (s.tk === false ? '' : s.ts.slice(11, 16));

/* ---------- Header and tabs ---------- */
function header() {
  if (ui.tab !== 'day') {
    return '<header class="top"><h1>' + h(t({ hist: 'tabHist', pat: 'tabPat', set: 'tabSet' }[ui.tab])) + '</h1></header>';
  }
  const date = ui.date, now = today();
  const mon = addDays(date, -dowIdx(date));
  let strip = '';
  for (let i = 0; i < 7; i++) {
    const x = addDays(mon, i);
    const cls = 'well' + (x === date ? ' sel' : '') + (szOn(x).length ? ' sz' : '');
    strip += '<button type="button" class="' + cls + '" data-act="date" data-d="' + x + '"' + (x > now ? ' disabled' : '') +
      ' aria-label="' + h(fmtLong(x)) + '"' + (x === date ? ' aria-current="date"' : '') + '>' +
      '<span class="well-dow">' + DOW_S[i] + '</span><span class="well-num">' + parseYmd(x).getDate() + '</span>' +
      '<span class="well-mark s' + dayStatus(x) + '"></span></button>';
  }
  const hint = !standalone && isIOS && !store.get(LS_HINT)
    ? '<button type="button" class="banner" data-act="hint-off">' + h(t('installBanner')) + '</button>' : '';
  return '<header class="top"><div class="top-row">' +
    '<button type="button" class="nav" data-act="shift" data-n="-1" aria-label="' + h(t('prevDay')) + '">' + ICON.left + '</button>' +
    '<div class="top-date"><div class="top-rel">' + h(cap(date === now || date === addDays(now, -1) ? relDay(date) : DOW[dowIdx(date)])) + '</div>' +
    '<div class="top-full">' + h(date === now || date === addDays(now, -1) ? fmtLong(date) : fmtDate(date)) + '</div></div>' +
    '<button type="button" class="nav" data-act="shift" data-n="1" aria-label="' + h(t('nextDay')) + '"' + (date >= now ? ' disabled' : '') + '>' + ICON.right + '</button>' +
    '</div><div class="strip">' + strip + '</div>' +
    '<button type="button" class="banner" data-act="tab" data-tab="set" data-sync-banner hidden></button>' + hint + '</header>';
}
function tabbar() {
  const tabs = [['day', 'tabDay', ICON.day], ['hist', 'tabHist', ICON.hist], ['pat', 'tabPat', ICON.pat], ['set', 'tabSet', ICON.set]];
  return '<nav class="tabs">' + tabs.map(([id, k, ic]) =>
    '<button type="button" class="tab" data-act="tab" data-tab="' + id + '"' + (ui.tab === id ? ' aria-current="page"' : '') + '>' + ic + '<span>' + h(t(k)) + '</span></button>'
  ).join('') + '</nav>';
}

/* ---------- Day ---------- */
function szRow(s, withDate) {
  const main = withDate ? fmtDate(s.ts.slice(0, 10)) + (szTime(s) ? ', ' + szTime(s) : '') : (szTime(s) || '--:--');
  return '<li><button type="button" class="row sz" data-act="sz-edit" data-id="' + h(s.id) + '"><span class="row-text"><span class="row-main">' + h(main) + '</span>' +
    (szSummary(s) ? '<span class="row-sub">' + h(szSummary(s)) + '</span>' : '') + '</span><span class="row-go">' + h(t('edit')) + '</span></button></li>';
}
function lastLine() {
  const list = index().list;
  if (!list.length) return t('noSz');
  const n = diffDays(today(), list[list.length - 1].ts.slice(0, 10));
  return n <= 0 ? t('lastToday') : n === 1 ? t('lastYesterday') : t('lastN', { n });
}
function streak() {
  let d = today(), n = 0;
  if (dayStatus(d) !== 2) d = addDays(d, -1);
  while (dayStatus(d) === 2 && n < 3650) { n++; d = addDays(d, -1); }
  return n;
}
function viewDay() {
  const date = ui.date, isToday = date === today(), d = state.days[date] || {}, sz = szOn(date);
  let o = '<section class="block">';
  o += isToday
    ? '<button type="button" class="big" data-act="sz-now">' + h(t('szBtn')) + '</button>'
    : '<button type="button" class="big quiet" data-act="sz-past">' + h(t('szBtnPast')) + '</button>';
  if (sz.length) o += '<ul class="rows">' + sz.map((s) => szRow(s)).join('') + '</ul>';
  if (isToday) { const k = streak(); o += '<p class="status">' + h(lastLine()) + (k >= 3 ? ' ' + h(t('streak', { n: k })) : '') + '</p>'; }
  o += '</section>';

  o += '<section class="block"><h2>' + h(t('meds')) + '</h2>';
  const ms = meds();
  if (!ms.length) {
    o += '<p class="hint">' + h(t('noMeds')) + '</p><button type="button" class="btn" data-act="tab" data-tab="set">' + h(t('addMeds')) + '</button>';
  } else {
    for (const m of ms) {
      const v = d['m_' + m.id];
      o += field(h(m.name || t('medUnnamed')) + (m.time ? '<span class="when">' + h(m.time) + '</span>' : ''), 3,
        chip('med', { m: m.id, v: 'on' }, t('medOn'), v === 'on', 'ok') +
        chip('med', { m: m.id, v: 'late' }, t('medLate'), v === 'late', 'warn') +
        chip('med', { m: m.id, v: 'miss' }, t('medMiss'), v === 'miss', 'bad'));
    }
  }
  o += '</section>';

  o += '<section class="block"><div class="block-head"><h2>' + h(t('dayTitle')) + '</h2><button type="button" class="btn small" data-act="normal">' + h(t('normalBtn')) + '</button></div><p class="hint">' + h(t('normalHint')) + '</p>';
  o += field(h(t(isToday ? 'sleepH' : 'sleepHPast')), 3, [4, 5, 6, 7, 8, 9].map((v) => chip('day', { f: 'sleepH', v }, v === 4 ? t('h4') : v === 9 ? t('h9') : String(v), d.sleepH === v)).join(''));
  o += field(h(t('sleepQ')), 3, [1, 2, 3].map((v) => chip('day', { f: 'sleepQ', v }, t('q' + v), d.sleepQ === v)).join(''));
  o += field(h(t('stress')), 3, [1, 2, 3].map((v) => chip('day', { f: 'stress', v }, t('l' + v), d.stress === v)).join(''));
  o += field(h(t('tired')), 3, [1, 2, 3].map((v) => chip('day', { f: 'tired', v }, t('l' + v), d.tired === v)).join(''));
  o += field(h(t('alcohol')), 4, [0, 1, 2, 3].map((v) => chip('day', { f: 'alcohol', v }, v === 0 ? t('none') : v === 3 ? t('more3') : String(v), d.alcohol === v)).join(''));
  o += field(h(t('coffee')), 4, [0, 1, 2, 3].map((v) => chip('day', { f: 'coffee', v }, v === 3 ? t('more3') : String(v), d.coffee === v)).join(''));
  o += field(h(t('flags')), 0, FLAGS.map((f) => chip('flag', { f }, t('f_' + f), !!d['f_' + f])).join(''));
  o += '<div class="field"><label class="field-label" for="day-note">' + h(t('note')) + '</label><textarea id="day-note" rows="2" data-input="day-note">' + h(d.note || '') + '</textarea></div>';
  const miss = missing(date);
  o += '<p class="done-line' + (miss ? '' : ' ok') + '">' + h(miss === 0 ? t('complete') : miss === 1 ? t('missing1') : t('missingN', { n: miss })) + '</p>';
  return o + '</section>';
}

/* ---------- Sheets ---------- */
const curSz = () => (ui.sheet && ui.sheet.type === 'sz' ? state.seizures[ui.sheet.id] : null);
function savedLine(s) {
  const day = relDay(s.ts.slice(0, 10));
  return t('szSaved', { when: s.tk === false ? t('szNoTime', { day }) : day + ', ' + s.ts.slice(11, 16) });
}
function sheetSz() {
  const s = curSz();
  if (!s) return '';
  const date = s.ts.slice(0, 10), fresh = ui.sheet.fresh;
  let o = '<div class="sheet-head"><h2>' + h(t('szTitle')) + '</h2><button type="button" class="btn primary" data-act="close">' + h(t('done')) + '</button></div>';
  o += '<p class="saved" id="sz-saved" aria-live="polite">' + h(savedLine(s)) + '</p>';
  let shifts = '';
  if (fresh && typeof s.c === 'number') {
    shifts = '<div class="chips cols" style="--n:2" role="group">' + [0, 15, 30, 60].map((min) =>
      chip('sz-shift', { min }, t('ago' + min), s.ts === localTs(new Date(s.c - min * 60000)))).join('') + '</div>';
  }
  o += '<div class="field"><div class="field-label">' + h(t('when')) + '</div>' + shifts +
    '<div class="pair"><label for="sz-date">' + h(t('dayLbl')) + '<input type="date" id="sz-date" data-change="sz-date" max="' + today() + '" value="' + h(date) + '"></label>' +
    '<label for="sz-time">' + h(t('timeLbl')) + '<input type="time" id="sz-time" data-change="sz-time" value="' + h(szTime(s)) + '"></label></div></div>';
  o += field(h(t('type')), 'stack', ['strong', 'mild', 'aura', 'unknown'].map((v) => chip('sz', { f: 'type', v }, t('ty_' + v), s.type === v)).join(''));
  o += field(h(t('dur')), 2, ['1', '2', '5', 'more', 'unknown'].map((v) => chip('sz', { f: 'dur', v }, t('du_' + v), s.dur === v)).join(''),
    s.dur === 'more' ? '<p class="alert" role="alert">' + h(t('emergency')) + '</p>' : '');
  o += field(h(t('st')), 3, ['awake', 'asleep', 'waking'].map((v) => chip('sz', { f: 'st', v }, t('st_' + v), s.st === v)).join(''));
  o += field(h(t('aura')), 2, chip('sz', { f: 'aura', v: 'yes' }, t('yes'), s.aura === 'yes') + chip('sz', { f: 'aura', v: 'no' }, t('no'), s.aura === 'no'));
  o += '<div class="field"><label class="field-label" for="sz-note">' + h(t('note')) + '</label><textarea id="sz-note" rows="2" data-input="sz-note">' + h(s.note || '') + '</textarea></div>';
  o += '<button type="button" class="btn danger wide" data-act="sz-del">' + h(fresh ? t('oops') : ui.confirmDel ? t('delSure') : t('del')) + '</button>';
  return o;
}
function sheetChg() {
  const c = ui.sheet.id ? state.changes[ui.sheet.id] : null;
  let o = '<div class="sheet-head"><h2>' + h(t('chgTitle')) + '</h2><button type="button" class="btn primary" data-act="chg-save">' + h(t('save')) + '</button></div>';
  o += '<div class="field"><label class="field-label" for="chg-date">' + h(t('dayLbl')) + '</label><input type="date" id="chg-date" max="' + today() + '" value="' + h((c && c.date) || today()) + '"></div>';
  o += '<div class="field"><label class="field-label" for="chg-text">' + h(t('chgWhat')) + '</label><input type="text" id="chg-text" autocomplete="off" placeholder="' + h(t('chgPh')) + '" value="' + h((c && c.text) || '') + '"></div>';
  if (c) o += '<button type="button" class="btn danger wide" data-act="chg-del">' + h(t('delChange')) + '</button>';
  return o;
}
function sheet() {
  if (!ui.sheet) return '';
  const inner = ui.sheet.type === 'sz' ? sheetSz() : sheetChg();
  if (!inner) { ui.sheet = null; return ''; }
  return '<button type="button" class="scrim" data-act="close" aria-label="' + h(t('done')) + '"></button>' +
    '<div class="sheet' + (ui.sheetNew ? ' in' : '') + '" role="dialog" aria-modal="true">' + inner + '</div>';
}

/* ---------- History ---------- */
function viewHist() {
  const [y, m] = ui.cal.split('-').map(Number), now = today();
  const first = ymd(new Date(y, m - 1, 1, 12)), lead = dowIdx(first), nDays = new Date(y, m, 0).getDate();
  let o = '<section class="block"><div class="cal-head">' +
    '<button type="button" class="nav" data-act="cal" data-n="-1" aria-label="' + h(t('prevMonth')) + '">' + ICON.left + '</button>' +
    '<div class="cal-title">' + h(cap(MONTHS[m - 1]) + ' de ' + y) + '</div>' +
    '<button type="button" class="nav" data-act="cal" data-n="1" aria-label="' + h(t('nextMonth')) + '"' + (ui.cal >= now.slice(0, 7) ? ' disabled' : '') + '>' + ICON.right + '</button></div>';
  o += '<div class="cal">' + DOW_S.map((x) => '<div class="cal-dow">' + x + '</div>').join('');
  for (let i = 0; i < lead; i++) o += '<div></div>';
  for (let i = 1; i <= nDays; i++) {
    const x = y + '-' + pad(m) + '-' + pad(i);
    o += '<button type="button" class="cal-day s' + dayStatus(x) + (szOn(x).length ? ' sz' : '') + (x === now ? ' now' : '') + '" data-act="goto" data-d="' + x + '"' +
      (x > now ? ' disabled' : '') + ' aria-label="' + h(fmtLong(x)) + '"><span class="n">' + i + '</span><span class="m"></span></button>';
  }
  o += '</div><div class="legend"><span><i class="k-sz"></i>' + h(t('legSz')) + '</span><span><i class="k-ok"></i>' + h(t('legOk')) + '</span><span><i class="k-half"></i>' + h(t('legHalf')) + '</span></div>';
  o += '<div class="stack-btns"><button type="button" class="btn wide" data-act="sz-past" data-d="' + addDays(now, -1) + '">' + h(t('addPast')) + '</button>' +
    '<button type="button" class="btn wide" data-act="chg-new">' + h(t('addChange')) + '</button></div></section>';

  const { list, changes } = index();
  o += '<section class="block"><h2>' + h(t('changes')) + '</h2>';
  o += changes.length
    ? '<ul class="rows">' + changes.slice().reverse().map((c) => '<li><button type="button" class="row" data-act="chg-edit" data-id="' + h(c.id) + '"><span class="row-text"><span class="row-main">' + h(fmtDate(c.date)) + '</span><span class="row-sub">' + h(c.text) + '</span></span><span class="row-go">' + h(t('edit')) + '</span></button></li>').join('') + '</ul>'
    : '<p class="hint">' + h(t('noChanges')) + '</p>';
  o += '</section><section class="block"><h2>' + h(t('allSz')) + '</h2>';
  o += list.length ? '<ul class="rows">' + list.slice().reverse().slice(0, 300).map((s) => szRow(s, true)).join('') + '</ul>' : '<p class="hint">' + h(t('noSzList')) + '</p>';
  return o + '</section>';
}

/* ---------- Patterns ---------- */
function bars(vals, labels, showVals) {
  const max = Math.max(1, ...vals);
  return '<div class="chart"><div class="bars" style="--n:' + vals.length + '">' + vals.map((v) =>
    '<div class="bar">' + (showVals && v ? '<b>' + v + '</b>' : '') + '<i style="height:' + Math.round((v / max) * 100) + 'px"></i></div>').join('') +
    '</div><div class="axis" style="--n:' + vals.length + '">' + labels.map((l) => '<span>' + h(l) + '</span>').join('') + '</div></div>';
}
const median = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const medAny = (d, v) => { const ks = Object.keys(d).filter((k) => k.indexOf('m_') === 0 && d[k]); return ks.length ? ks.some((k) => d[k] === v) : null; };
const FACTORS = [
  ['sleepShort', (d) => (d.sleepH == null ? null : d.sleepH <= 5)],
  ['sleepBad', (d) => (d.sleepQ == null ? null : d.sleepQ === 1)],
  ['stress', (d) => (d.stress == null ? null : d.stress === 3)],
  ['tired', (d) => (d.tired == null ? null : d.tired === 3)],
  ['alcohol', (d) => (d.alcohol == null ? null : d.alcohol >= 1)],
  ['coffee', (d) => (d.coffee == null ? null : d.coffee >= 3)],
  ['medMiss', (d) => medAny(d, 'miss')],
  ['medLate', (d) => medAny(d, 'late')],
].concat(FLAGS.map((f) => [f, (d) => (hasCore(d) ? !!d['f_' + f] : null)]));

function viewPat() {
  const { list, changes } = index(), now = today();
  if (!list.length) return '<section class="block"><p class="lead">' + h(t('patEmpty')) + '</p></section>';
  const dates = list.map((s) => s.ts.slice(0, 10));
  const gaps = []; for (let i = 1; i < dates.length; i++) gaps.push(diffDays(dates[i], dates[i - 1]));
  const last30 = dates.filter((d) => diffDays(now, d) < 30).length, med = median(gaps);
  let o = '<section class="block"><p class="lead"><b>' + h(nCrisis(list.length)) + '</b> ' + (list.length === 1 ? 'apuntada' : 'apuntades') + ', <b>' + last30 + '</b> en els últims 30 dies.' +
    (med != null ? ' Normalment passen <b>' + h(nDies(Math.round(med))) + '</b> entre una i la següent.' : '') + '</p></section>';

  const hours = new Array(24).fill(0); let timed = 0;
  for (const s of list) if (s.tk !== false) { hours[+s.ts.slice(11, 13)]++; timed++; }
  o += '<section class="block"><h2>' + h(t('byHour')) + '</h2>' + bars(hours, hours.map((_, i) => (i % 6 === 0 ? i + ' h' : '')), false);
  if (timed >= 5) {
    let best = 0, at = 0;
    for (let i = 0; i < 24; i++) { const n = hours[i] + hours[(i + 1) % 24] + hours[(i + 2) % 24]; if (n > best) { best = n; at = i; } }
    if (best >= 2) o += '<p>' + h(t('peak', { a: at, b: (at + 3) % 24, n: best, total: timed })) + '</p>';
  }
  o += '</section>';

  const dow = new Array(7).fill(0); for (const d of dates) dow[dowIdx(d)]++;
  o += '<section class="block"><h2>' + h(t('byDow')) + '</h2>' + bars(dow, DOW_S, true) + '</section>';

  o += '<section class="block"><h2>' + h(t('gaps')) + '</h2>';
  if (gaps.length >= 2) { const g = gaps.slice(-20); o += bars(g, g.map(() => ''), g.length <= 14) + '<p class="hint">' + h(t('gapsHint')) + '</p>'; }
  else o += '<p class="hint">' + h(t('gapsNeed')) + '</p>';
  o += '</section>';

  const win = new Set(); for (const d of dates) { win.add(d); win.add(addDays(d, -1)); }
  const logged = Object.keys(state.days).filter((k) => hasCore(state.days[k]));
  o += '<section class="block"><h2>' + h(t('factors')) + '</h2>';
  if (list.length < 3 || logged.length < 14) {
    o += '<p class="hint">' + h(t('needMore', { s: nCrisis(list.length), d: nDies(logged.length) })) + '</p>';
  } else {
    const rows = [];
    for (const [name, fn] of FACTORS) {
      const b = { y: 0, n: 0 }, r = { y: 0, n: 0 };
      for (const k of Object.keys(state.days)) {
        const v = fn(state.days[k]); if (v == null) continue;
        const g = win.has(k) ? b : r; g.n++; if (v) g.y++;
      }
      if (b.n >= 1 && r.n >= 5 && b.y + r.y >= 1) rows.push({ name, pb: b.y / b.n, pr: r.y / r.n, b, r });
    }
    rows.sort((x, y) => (y.pb - y.pr) - (x.pb - x.pr));
    const line = (cls, label, p, g) => '<div class="cmp-line' + cls + '"><div class="cmp-cap"><span>' + h(label) + ', ' + g.y + ' de ' + h(nDies(g.n)) + '</span><span class="cmp-pct">' + Math.round(p * 100) + '%</span></div><div class="cmp-track"><i style="width:' + Math.round(p * 100) + '%"></i></div></div>';
    o += '<p class="hint">' + h(t('factorsHint')) + '</p>';
    o += rows.length
      ? '<div class="cmp">' + rows.map((x) => '<div class="cmp-row"><div class="cmp-name">' + h(t('fc_' + x.name)) + '</div>' + line('', t('colBefore'), x.pb, x.b) + line(' other', t('colOther'), x.pr, x.r) + '</div>').join('') + '</div>'
      : '<p class="hint">' + h(t('noDiff')) + '</p>';
  }
  o += '</section>';

  if (changes.length) {
    o += '<section class="block"><h2>' + h(t('chgEffect')) + '</h2><ul class="rows">' + changes.map((c) => {
      const a = dates.filter((d) => { const n = diffDays(c.date, d); return n >= 1 && n <= 30; }).length;
      const b = dates.filter((d) => { const n = diffDays(d, c.date); return n >= 0 && n < 30; }).length;
      const txt = diffDays(now, c.date) >= 30 ? t('chgAB', { a: nCrisis(a), b: nCrisis(b) }) : t('chgWait', { a: nCrisis(a) });
      return '<li><div class="row"><span class="row-text"><span class="row-main">' + h(fmtDate(c.date)) + ': ' + h(c.text) + '</span><span class="row-sub">' + h(txt) + '</span></span></div></li>';
    }).join('') + '</ul></section>';
  }
  return o + '<section class="block"><p class="hint">' + h(t('caveat')) + '</p></section>';
}

/* ---------- Settings ---------- */
function viewSet() {
  let o = '<section class="block"><h2>' + h(t('medsT')) + '</h2><p class="hint">' + h(t('medsHint')) + '</p>';
  for (const m of meds()) {
    o += '<div class="med-edit"><input type="text" aria-label="' + h(t('medName')) + '" placeholder="' + h(t('medName')) + '" autocomplete="off" data-input="med-name" data-id="' + h(m.id) + '" value="' + h(m.name) + '">' +
      '<input type="time" aria-label="' + h(t('medTime')) + '" data-change="med-time" data-id="' + h(m.id) + '" value="' + h(m.time) + '">' +
      '<button type="button" class="icon-btn" data-act="med-del" data-id="' + h(m.id) + '" aria-label="' + h(t('remove')) + '">' + ICON.x + '</button></div>';
  }
  o += '<button type="button" class="btn wide" data-act="med-add">' + h(t('addMed')) + '</button></section>';

  o += '<section class="block"><h2>' + h(t('dataT')) + '</h2><p class="status" data-sync></p>' +
    (ui.msg ? '<p class="saved">' + h(ui.msg) + '</p>' : '') +
    '<div class="stack-btns"><button type="button" class="btn wide" data-act="share">' + h(t('share')) + '</button>' +
    '<button type="button" class="btn wide" data-act="sync-now">' + h(t('syncNow')) + '</button>' +
    '<label class="btn wide file-btn">' + h(t('importBtn')) + '<input type="file" accept=".json,application/json" data-change="import"></label></div>' +
    '<p class="hint">' + h(t('shareHint')) + '</p></section>';

  o += '<section class="block"><h2>' + h(t('keyT')) + '</h2><input type="text" id="key" aria-label="' + h(t('keyT')) + '" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" value="' + h(secret) + '">' +
    '<div class="stack-btns"><button type="button" class="btn wide" data-act="key-save">' + h(t('keySave')) + '</button>' +
    (secret ? '<button type="button" class="btn wide" data-act="copy-link">' + h(t('copyDiaryLink')) + '</button>' : '') + '</div>' +
    '<p class="hint">' + h(t('privacy')) + '</p></section>';

  if (!standalone) o += '<section class="block"><h2>' + h(t('installT')) + '</h2><p>' + h(t(isIOS ? 'installHint' : 'installHintOther')) + '</p></section>';
  return o + '<section class="block"><p class="hint">' + h(t('about')) + '</p></section>';
}

/* ---------- Render ---------- */
const VIEW = { day: viewDay, hist: viewHist, pat: viewPat, set: viewSet };
const app = document.getElementById('app');
function viewNew() {
  if (ui.created) {
    return '<header class="top"><h1>' + h(t('newDoneT')) + '</h1></header><main><section class="block"><p>' + h(t('newDone')) + '</p>' +
      '<input type="text" readonly aria-label="' + h(t('copyLink')) + '" value="' + h(ui.created) + '">' +
      (ui.msg ? '<p class="saved">' + h(ui.msg) + '</p>' : '') +
      '<div class="stack-btns"><button type="button" class="btn wide" data-act="copy-link">' + h(t('copyLink')) + '</button>' +
      '<button type="button" class="btn primary wide" data-act="open-new">' + h(t('openDiary')) + '</button></div></section></main>';
  }
  return '<header class="top"><h1>' + h(t('newT')) + '</h1></header><main><section class="block"><p>' + h(t('newIntro')) + '</p>' +
    (ui.msg ? '<p class="alert" role="alert">' + h(ui.msg) + '</p>' : '') +
    '<button type="button" class="big" data-act="create"' + (ui.busy ? ' disabled' : '') + '>' + h(t(ui.busy ? 'newBusy' : 'newBtn')) + '</button></section></main>';
}
function render(top) {
  if (ui.mode === 'new') { app.innerHTML = viewNew(); return; }
  const old = app.querySelector('.sheet'), keep = old ? old.scrollTop : 0, y = window.scrollY;
  app.innerHTML = header() + '<main>' + VIEW[ui.tab]() + '</main>' + tabbar() + sheet();
  const sh = app.querySelector('.sheet');
  if (sh) sh.scrollTop = ui.sheetNew ? 0 : keep;
  ui.sheetNew = false;
  document.documentElement.classList.toggle('locked', !!ui.sheet);
  window.scrollTo(0, top ? 0 : y);
  paintSync();
  needRender = false;
}
// Used for background updates: never yank a field the person is typing in.
function softRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && app.contains(a)) needRender = true; else render();
}

/* ---------- Export ---------- */
const csvCell = (v) => { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = (rows) => '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
function buildDaysCsv() {
  const { list, byDate, changes } = index(), ds = new Set(Object.keys(state.days));
  list.forEach((s) => ds.add(s.ts.slice(0, 10))); changes.forEach((c) => ds.add(c.date));
  const rows = [['date', 'seizures', 'seizure_times', 'sleep_hours', 'sleep_quality_1to3', 'stress_1to3', 'tiredness_1to3', 'alcohol_drinks', 'coffees', 'ill_or_fever', 'vomiting_or_diarrhea', 'skipped_meal', 'heat', 'new_medicine', 'doses_on_time', 'doses_late', 'doses_missed', 'medication_change', 'note']];
  Array.from(ds).sort().forEach((date) => {
    const d = state.days[date] || {}, sz = byDate[date] || [], mk = Object.keys(d).filter((k) => k.indexOf('m_') === 0);
    const cnt = (v) => (mk.length ? mk.filter((k) => d[k] === v).length : '');
    const flag = (f) => (hasCore(d) ? (d['f_' + f] ? 1 : 0) : '');
    rows.push([date, sz.length, sz.map(szTime).filter(Boolean).join(' '), d.sleepH, d.sleepQ, d.stress, d.tired, d.alcohol, d.coffee,
      flag('ill'), flag('stomach'), flag('meal'), flag('heat'), flag('newmed'), cnt('on'), cnt('late'), cnt('miss'),
      changes.filter((c) => c.date === date).map((c) => c.text).join('; '), d.note]);
  });
  return csv(rows);
}
function buildSzCsv() {
  const rows = [['date', 'time', 'type', 'duration', 'state', 'warning_before', 'note']];
  index().list.forEach((s) => rows.push([s.ts.slice(0, 10), szTime(s), s.type, s.dur, s.st, s.aura, s.note]));
  return csv(rows);
}
async function exportData() {
  const files = [new File([buildDaysCsv()], 'diari-dies.csv', { type: 'text/csv' }), new File([buildSzCsv()], 'diari-crisis.csv', { type: 'text/csv' })];
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: 'Diari de crisis' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  for (const f of files) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove();
  }
}

/* ---------- Actions ---------- */
function openSz(id, fresh) { ui.sheet = { type: 'sz', id, fresh: !!fresh }; ui.sheetNew = true; ui.confirmDel = false; render(); }
const ACT = {
  tab(d) { ui.tab = d.tab; ui.sheet = null; ui.msg = ''; if (d.tab === 'day') ui.date = today(); if (d.tab === 'hist') ui.cal = today().slice(0, 7); render(true); },
  date(d) { ui.date = d.d; render(); },
  goto(d) { ui.date = d.d; ui.tab = 'day'; render(true); },
  shift(d) { const x = addDays(ui.date, +d.n); if (x <= today()) { ui.date = x; render(); } },
  'hint-off'() { store.set(LS_HINT, '1'); render(); },
  day(d) { const r = dayRec(ui.date), v = +d.v; setF(r, d.f, r[d.f] === v ? null : v); commit(); render(); },
  flag(d) { const r = dayRec(ui.date), k = 'f_' + d.f; setF(r, k, r[k] ? null : true); commit(); render(); },
  med(d) { const r = dayRec(ui.date), k = 'm_' + d.m; setF(r, k, r[k] === d.v ? null : d.v); commit(); render(); },
  normal() {
    const r = dayRec(ui.date);
    [['sleepQ', 2], ['stress', 2], ['tired', 2], ['alcohol', 0]].forEach(([f, v]) => { if (r[f] == null) setF(r, f, v); });
    commit(); render();
  },
  'sz-now'() {
    const now = new Date(), id = newId('s'), s = (state.seizures[id] = { _t: {} });
    setF(s, 'ts', localTs(now)); setF(s, 'c', now.getTime());
    commit(); openSz(id, true);
  },
  'sz-past'(d) {
    const id = newId('s'), s = (state.seizures[id] = { _t: {} });
    setF(s, 'ts', (d.d || ui.date) + 'T12:00'); setF(s, 'tk', false); setF(s, 'c', Date.now());
    commit(); openSz(id, false);
  },
  'sz-edit'(d) { if (state.seizures[d.id]) openSz(d.id, false); },
  sz(d) { const s = curSz(); if (!s) return; setF(s, d.f, s[d.f] === d.v ? null : d.v); commit(); render(); },
  'sz-shift'(d) { const s = curSz(); if (!s) return; setF(s, 'ts', localTs(new Date((s.c || Date.now()) - +d.min * 60000))); setF(s, 'tk', true); commit(); render(); },
  'sz-del'() {
    const s = curSz(); if (!s) return;
    if (!ui.sheet.fresh && !ui.confirmDel) { ui.confirmDel = true; render(); return; }
    setF(s, 'deleted', true); commit(); ui.sheet = null; ui.confirmDel = false; render();
  },
  close() { ui.sheet = null; ui.confirmDel = false; render(); },
  cal(d) { const [y, m] = ui.cal.split('-').map(Number), x = new Date(y, m - 1 + +d.n, 1, 12); const v = x.getFullYear() + '-' + pad(x.getMonth() + 1); if (v <= today().slice(0, 7)) { ui.cal = v; render(); } },
  'chg-new'() { ui.sheet = { type: 'chg', id: null }; ui.sheetNew = true; render(); },
  'chg-edit'(d) { ui.sheet = { type: 'chg', id: d.id }; ui.sheetNew = true; render(); },
  'chg-save'() {
    const dEl = document.getElementById('chg-date'), tEl = document.getElementById('chg-text'), text = tEl.value.trim();
    if (!text) { tEl.focus(); return; }
    let id = ui.sheet.id, c = id ? state.changes[id] : null;
    if (!c) { id = newId('c'); c = state.changes[id] = { _t: {} }; }
    setF(c, 'date', dEl.value && dEl.value <= today() ? dEl.value : today()); setF(c, 'text', text.slice(0, 300));
    commit(); ui.sheet = null; render();
  },
  'chg-del'() { const c = ui.sheet && state.changes[ui.sheet.id]; if (c) { setF(c, 'deleted', true); commit(); } ui.sheet = null; render(); },
  'med-add'() {
    setF(state.settings, 'meds', meds().concat([{ id: newId('m'), name: '', time: '' }])); commit(); render();
    const els = app.querySelectorAll('[data-input="med-name"]'); if (els.length) els[els.length - 1].focus();
  },
  'med-del'(d) { setF(state.settings, 'meds', meds().filter((m) => m.id !== d.id)); commit(); render(); },
  share() { exportData(); },
  'sync-now'() { runSync(); },
  'key-save'() {
    const k = normKey(document.getElementById('key').value);
    if (!k) { ui.msg = t('keyBad'); render(); return; }
    if (k !== secret) {
      // Another key is another diary: switch to its own cache on this phone.
      secret = k; store.set(LS_KEY, k); vault = null;
      ({ state, etag, dirty } = loadCache(secret));
      adoptKeyless();
      rev++; memo = null; saveLocal();
      try { history.replaceState(null, '', '#k=' + k); } catch (e) {}
    }
    ui.msg = ''; render(); scheduleSync(0);
  },
  'copy-link'() {
    const link = ui.created || location.origin + '/#k=' + secret;
    const say = (k) => { ui.msg = t(k); render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(() => say('copied'), () => say('copyFail'));
    else say('copyFail');
  },
  async create() {
    if (ui.busy) return;
    ui.busy = true; ui.msg = ''; render();
    try {
      const s = newSecret(), d = await derive(s), k = await importKey(d.raw);
      const res = await fetch('/api/d/' + d.id, {
        method: 'PUT',
        headers: { 'content-type': 'application/octet-stream', 'x-diari-invite': ui.invite },
        body: await seal(k, d.id, emptyState()),
      });
      if (res.status === 201) ui.created = location.origin + '/#k=' + s;
      else ui.msg = t(res.status === 403 ? 'newBadInvite' : 'newFail');
    } catch (e) { ui.msg = t('newFail'); }
    ui.busy = false; render();
  },
  'open-new'() { if (ui.created) { location.href = ui.created; location.reload(); } },
};
const INPUT = {
  'day-note'(el) { setF(dayRec(ui.date), 'note', el.value || null); commit(); },
  'sz-note'(el) { const s = curSz(); if (s) { setF(s, 'note', el.value || null); commit(); } },
  'med-name'(el) { setF(state.settings, 'meds', meds().map((m) => (m.id === el.dataset.id ? Object.assign({}, m, { name: el.value }) : m))); commit(); },
};
const CHANGE = {
  'sz-date'(el) { const s = curSz(); if (!s || !el.value) return; setF(s, 'ts', (el.value > today() ? today() : el.value) + s.ts.slice(10, 16)); commit(); afterWhen(s); },
  'sz-time'(el) { const s = curSz(); if (!s || !el.value) return; setF(s, 'ts', s.ts.slice(0, 11) + el.value.slice(0, 5)); setF(s, 'tk', true); commit(); afterWhen(s); },
  'med-time'(el) { setF(state.settings, 'meds', meds().map((m) => (m.id === el.dataset.id ? Object.assign({}, m, { time: el.value }) : m))); commit(); },
  import(el) {
    const f = el.files && el.files[0]; if (!f) return;
    f.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || typeof data !== 'object' || !(data.seizures || data.days || data.settings || data.changes)) throw new Error('shape');
      state = mergeState(state, data); ui.msg = t('importOk'); commit(); render();
    }).catch(() => { ui.msg = t('importBad'); render(); });
  },
};
// Native date and time pickers stay open while the value changes, so only the
// confirmation line is refreshed until the field loses focus.
function afterWhen(s) { const el = document.getElementById('sz-saved'); if (el) el.textContent = savedLine(s); needRender = true; }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el.dataset, el);
});
document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && INPUT[el.dataset.input]) INPUT[el.dataset.input](el); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); });
document.addEventListener('focusout', () => { if (needRender) setTimeout(() => { if (needRender) softRender(); }, 0); });
document.addEventListener('touchstart', () => {}, { passive: true }); // lets :active styles show on iOS
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { if (sync.state === 'pending') runSync(); return; }
  const now = today();
  if (now !== ui.lastToday) { if (ui.date === ui.lastToday) ui.date = now; ui.lastToday = now; softRender(); }
  runSync();
});
window.addEventListener('online', () => runSync());
window.addEventListener('pageshow', (e) => { if (e.persisted) runSync(); });

if (!isIOS) { const m = document.getElementById('manifest'); if (m) m.href = 'manifest-full.webmanifest'; }
render(true);
runSync();
if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
