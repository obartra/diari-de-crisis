import { emptyState, mergeState, sanitize } from './merge.js';
import { derive, importKey, seal, open, newSecret } from './crypto.js';

// Netlify's injected badge reads these keys; the CSP blocks it as well.
try { localStorage.setItem('nl-hud:public:v1', 'hidden'); localStorage.setItem('nl-hud:owner-private:v1', 'hidden'); } catch (e) {}

/* ---------- Text ---------- */
const S = {
  tabDay: 'Avui', tabHist: 'Historial', tabPat: 'Patrons', tabSet: 'Ajustos',
  prevDay: 'Dia anterior', nextDay: 'Dia següent',
  szBtn1: 'He tingut', szBtn2: 'una absència', stampHint: "S'apunta a les", szBtnPast: "Afegeix una absència d'aquest dia",
  nightBtn: 'Aquesta nit, mentre dormia', nightShort: 'nit',
  entriesToday: "Absències d'avui", entriesDay: "Absències d'aquest dia", weekLabel: 'Aquesta setmana', calLabel: 'Calendari',
  aFull: 'tot apuntat', aPart: 'apuntat a mitges', aNone: 'sense apuntar', aNotYet: 'encara no ha arribat',
  lastToday: 'Última absència: avui', lastYesterday: 'Última absència: ahir', lastN: 'Última absència: fa {n} dies',
  noSz: 'Encara no hi ha cap absència apuntada',
  edit: 'Canvia',
  medUnnamed: 'Medicament',
  dayTitle: 'Com ha anat el dia', normalBtn: 'Dia normal',
  bed: 'A quina hora vaig anar a dormir', bed21: 'Abans de les 10', bed22: 'Les 10', bed23: 'Les 11', bed24: 'Les 12', bed25: 'La 1', bed26: 'Més tard',
  wake: "A quina hora m'he llevat", wake5: 'Abans de les 6', wake6: 'Les 6', wake7: 'Les 7', wake8: 'Les 8', wake9: 'Les 9', wake10: 'Més tard',
  day: 'El dia ha estat', d1: 'Tranquil', d2: 'Normal', d3: 'Molt mogut',
  alcohol: 'Alcohol (copes)', none: 'Gens', more3: '3 o més', coffee: 'Cafès',
  events: "Ha passat res d'això?", f_argue: 'Discussió o disgust', f_news: 'Mala notícia', f_routine: 'Canvi de rutina o viatge',
  flags: 'Alguna cosa més?', f_dose: 'Presa saltada', f_meal: 'Àpat saltat', f_ill: 'Malalt o amb febre', f_stomach: 'Vòmits o diarrea', f_heat: 'Molta calor', f_newmed: 'Medicament nou',
  note: 'Nota (opcional)', complete: 'Dia complet', missing1: 'Falta 1 resposta', missingN: 'Falten {n} respostes',
  szTitle: 'Absència', szSaved: 'Apuntada: {when}', szNoTime: '{day}, sense hora', szNight: '{day}, de nit',
  how: 'Com ho sé', how_self: "Me n'he adonat jo", how_told: "M'ho han dit", how_unsure: "No n'estic segur", hows_told: "m'ho han dit", hows_unsure: 'poc segura',
  when: 'Quan ha estat', ago0: 'Ara mateix', ago15: 'Fa 15 min', ago30: 'Fa 30 min', ago60: 'Fa 1 hora', dayLbl: 'Dia', timeLbl: 'Hora',
  type: 'Com ha estat', ty_strong: 'Forta, amb convulsions o caiguda', ty_mild: 'Lleu, uns moments de desconnexió', ty_aura: "Només l'avís", ty_unknown: 'No ho sé',
  tys_strong: 'Forta', tys_mild: 'Lleu', tys_aura: "Només l'avís",
  dur: 'Quant ha durat', du_1: "Menys d'1 min", du_2: '1 a 2 min', du_5: '2 a 5 min', du_more: 'Més de 5 min', du_unknown: 'No ho sé',
  emergency: 'Si hi ha convulsions durant més de 5 minuts, és una urgència. Truqueu al 112.',
  st: 'Com estava', st_awake: 'Despert', st_asleep: 'Dormint', st_waking: 'Acabat de llevar',
  aura: 'Hi ha hagut avís abans?', yes: 'Sí', no: 'No',
  done: 'Fet', del: 'Esborra aquesta absència', delSure: 'Segur? Torna a tocar per esborrar-la', oops: 'No era una absència, esborra-la',
  addPast: 'Afegeix una absència passada', changes: 'Canvis de medicació', addChange: 'Apunta un canvi de medicació',
  chgTitle: 'Canvi de medicació', chgWhat: 'Què ha canviat', chgPh: 'Per exemple: Keppra de 500 a 750 mg',
  save: 'Desa', cancel: 'Torna sense desar', delChange: 'Esborra aquest canvi', noChanges: 'Cap canvi apuntat.',
  allSz: 'Totes les absències', noSzList: "Encara no n'hi ha cap.",
  legSz: 'Dia amb absència', legDoubt: 'Absència poc segura', legFull: 'Tot apuntat', legPart: 'A mitges', legNone: 'Sense apuntar', legToday: 'Avui', prevMonth: 'Mes anterior', nextMonth: 'Mes següent',
  patEmptyT: 'Encara no hi ha prou dades', patSoFar: 'De moment: {s} i {d}.',
  patEmpty: 'Quan hi hagi unes quantes setmanes apuntades, aquí es veurà a quina hora i quins dies passen les absències, i què hi ha hagut abans.',
  hourAria: 'Absències per hora del dia:', dowAria: 'Absències per dia de la setmana:', gapsAria: "Dies entre absències, de la més antiga a l'última:",
  asleepRead: '{n} de {total} han estat mentre dormia.', doubtRead: 'són poc segures',
  peakDow: "On n'hi ha més: {days} ({n} de {total}).", gapsRead: "Entre {min} i {max} dies. L'última vegada, {last}.",
  factorsRead: "El dia de cada absència i el d'abans ({b} dies), comparats amb la resta ({r} dies).",
  byHour: 'A quina hora passen', peak: "On n'hi ha més: de {a} a {b} h ({n} de {total}).",
  byDow: 'Quin dia de la setmana',
  gaps: 'Dies entre una absència i la següent', gapsHint: 'Si pugen i baixen amb regularitat, pot haver-hi un cicle.', gapsNeed: 'Calen almenys 3 absències.',
  factors: "Què passa abans d'una absència",
  needMore: 'Calen almenys 14 dies apuntats per comparar. Ara n\'hi ha {d}.',
  noDiff: 'Encara no hi ha prou respostes per comparar cap factor.',
  colBefore: "Dies d'abans", colOther: 'Altres dies',
  caveat: 'Són pistes per comentar amb el neuròleg, no proves.',
  fc_sleepShort: 'Menys de 6 hores al llit', fc_bedLate: 'A dormir més tard del que acostuma', fc_wakeEarly: "Llevat més d'hora del que acostuma", fc_busy: 'Dia molt mogut',
  fc_alcohol: "2 copes o més d'alcohol", fc_coffee: '3 cafès o més', fc_dose: 'Presa saltada',
  fc_argue: 'Discussió o disgust', fc_news: 'Mala notícia', fc_routine: 'Canvi de rutina o viatge',
  fc_ill: 'Malalt o amb febre', fc_stomach: 'Vòmits o diarrea', fc_meal: 'Àpat saltat', fc_heat: 'Molta calor', fc_newmed: 'Medicament nou',
  chgEffect: 'Abans i després de cada canvi', chgAB: '{a} els 30 dies abans, {b} els 30 dies després.', chgWait: '{a} els 30 dies abans. Encara no han passat 30 dies des del canvi.',
  medsT: 'Medicació actual', medsHelp: "Canvia-la aquí quan el neuròleg la canviï. El canvi queda apuntat a l'historial amb la data.",
  medName: 'Nom i dosi de la presa', medTime: 'Hora de la presa', medHeadName: 'Nom i dosi', medHeadTime: 'Hora', addMed: 'Afegeix una presa', remove: 'Treu la presa de {name}',
  medFrom: 'Des de quin dia', medFromHelp: "Quedarà apuntat a l'historial com a canvi de medicació.", medSave: 'Desa el canvi de medicació', medDiscard: 'Descarta el canvi',
  medSaved: 'Canvi de medicació desat.', medNone: 'Sense medicació',
  keyHelp: 'La mateixa clau a tots els telèfons de la família.',
  dataT: 'Dades', share: 'Envia les dades', shareHint: 'Dos fitxers per al neuròleg o la família.',
  importBtn: 'Importa un fitxer', importOk: 'Dades importades.', importBad: "Aquest fitxer no es pot llegir.",
  syncOk: 'Tot pujat. Última vegada: {when}.', syncOkNoTime: 'Tot pujat.', syncPending: 'Pujant els canvis…',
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
const nAbs = (n) => plural(n, 'absència', 'absències');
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
    if (c && c.v === 2 && c.state) return { state: mergeState(emptyState(), c.state), etag: c.etag || '', dirty: !!c.dirty, syncedAt: c.syncedAt || 0 };
  } catch (e) {}
  return { state: emptyState(), etag: '', dirty: false, syncedAt: 0 };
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
let { state, etag, dirty, syncedAt } = loadCache(secret);
let rev = 0, memo = null;
const saveLocal = () => store.set(cacheName(secret), JSON.stringify({ v: 2, etag, dirty, syncedAt, state }));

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

// The daily questions ask for facts he can check (a clock time, a count,
// something that happened), never for how he felt.
const CORE = ['bed', 'wake', 'day', 'alcohol', 'coffee'];
const EVENTS = ['argue', 'news', 'routine'];
const FLAGS = ['dose', 'meal', 'ill', 'stomach', 'heat', 'newmed'];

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
  return CORE.filter((f) => d[f] == null).length;
}
function dayStatus(date) {
  const d = state.days[date];
  if (!d) return 0;
  const answered = CORE.filter((f) => d[f] != null).length;
  return answered === 0 ? 0 : answered === CORE.length ? 2 : 1;
}

/* ---------- Sync ---------- */
// The server holds one encrypted document per diary and can read none of it.
// A sync downloads the document if it changed, merges it here on the phone,
// and uploads the result only when this phone has something new. Uploads are
// compare-and-swap: if another phone wrote in between, the server refuses and
// the loop downloads, merges and tries again.
const sync = { state: secret ? 'pending' : 'nokey', busy: false, timer: 0, retry: 0 };
const SYNC_TEXT = { ok: 'syncOk', pending: 'syncPending', offline: 'syncOff', nokey: 'syncNoKey', badkey: 'syncBadKey', error: 'syncError' };
function setSync(s) {
  if (s === 'ok') { syncedAt = Date.now(); saveLocal(); }
  sync.state = s; paintSync();
}
function syncText() {
  if (sync.state !== 'ok') return t(SYNC_TEXT[sync.state]);
  if (!syncedAt) return t('syncOkNoTime');
  const d = new Date(syncedAt);
  return t('syncOk', { when: relDay(ymd(d)) + ', ' + localTs(d).slice(11) });
}
function paintSync() {
  const text = syncText();
  document.querySelectorAll('[data-sync]').forEach((el) => { el.textContent = text; el.parentNode.dataset.state = sync.state; });
  const b = document.querySelector('[data-sync-banner]');
  if (b) { b.hidden = !['offline', 'nokey', 'badkey', 'error'].includes(sync.state); b.querySelector('[data-sync-text]').textContent = text; }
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
const ui = { mode: 'app', tab: 'day', date: today(), lastToday: today(), sheet: null, sheetNew: false, confirmDel: false, cal: today().slice(0, 7), msg: '', invite: '', created: '', busy: false, flash: '', medDraft: null };
{
  // An invitation link (#nou=CODE) opens the screen that creates a new diary.
  const m = /[#&]nou=([^&]*)/.exec(location.hash);
  if (m) { ui.mode = 'new'; ui.invite = decodeURIComponent(m[1]); }
}
let needRender = false;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

const h = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Icons and components from the La llibreta design system ---------- */
// Markup and class names follow llibreta.css; that file is the design
// system's own and is kept unchanged.
const icon = (paths, cls) => '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
const I = {
  left: '<path d="M15 5l-7 7 7 7"></path>',
  right: '<path d="M9 5l7 7-7 7"></path>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
  clock: '<circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path>',
  skip: '<circle cx="12" cy="12" r="8.5"></circle><path d="M8 12h8"></path>',
  plus: '<path d="M12 5v14M5 12h14"></path>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12M10 11v5.5M14 11v5.5"></path>',
  send: '<path d="M12 15V4.5M7.5 9L12 4.5 16.5 9M5 14.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3.5"></path>',
  offline: '<path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .7-7.5 5.8 5.8 0 0 0-11.2-1.2A4.4 4.4 0 0 0 7.5 18.5z"></path><path d="M4 3.5l16 17"></path>',
  phone: '<path d="M7 3.5h2.6l1.6 4.2-2 1.6a11.5 11.5 0 0 0 5.5 5.5l1.6-2 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5C10.6 19 5 13.4 4.5 6.2A2.5 2.5 0 0 1 7 3.5z"></path>',
  stamp: '<path d="M9.6 3.2h4.8a1.2 1.2 0 0 1 1.2 1.3c-.2 1.9-1.4 3-1.4 5 0 1 .6 1.7 1.6 1.7h2.4a2.3 2.3 0 0 1 2.3 2.3v2.3h-17v-2.3a2.3 2.3 0 0 1 2.3-2.3h2.4c1 0 1.6-.7 1.6-1.7 0-2-1.2-3.1-1.4-5a1.2 1.2 0 0 1 1.2-1.3z"></path><path d="M4 20.8h16"></path>',
  part: '<rect x="4" y="4.5" width="16" height="15" rx="2"></rect><path class="is-thick" d="M5.7 17.3h6.3"></path>',
  tabDay: '<rect x="5" y="3.5" width="14" height="17" rx="2"></rect><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"></path>',
  tabHist: '<rect x="3.5" y="4.5" width="17" height="16" rx="2"></rect><path d="M3.5 9.5h17M9.2 9.5v11M14.8 9.5v11M3.5 15h17"></path>',
  tabPat: '<path d="M3.5 20.5h17"></path><path class="is-thick" d="M7 16.5v-4M12 16.5v-10M17 16.5v-7"></path>',
  tabSet: '<path d="M10.3 4.9l.4-2.4h2.6l.4 2.4 2.1.9 2-1.4 1.8 1.8-1.4 2 .9 2.1 2.4.4v2.6l-2.4.4-.9 2.1 1.4 2-1.8 1.8-2-1.4-2.1.9-.4 2.4h-2.6l-.4-2.4-2.1-.9-2 1.4-1.8-1.8 1.4-2-.9-2.1-2.4-.4v-2.6l2.4-.4.9-2.1-1.4-2 1.8-1.8 2 1.4z"></path><circle cx="12" cy="12" r="3"></circle>',
  // Not in the artboards; drawn to the same grid and weight.
  moon: '<path d="M19.6 14.3A8 8 0 0 1 9.7 4.4a8 8 0 1 0 9.9 9.9z"></path>',
  info: '<circle cx="12" cy="12" r="8.5"></circle><path d="M12 11v5.5"></path><path class="is-thick" d="M12 7.6v.1"></path>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"></rect><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"></path>',
};

function choice(act, data, label, pressed, tone, ic) {
  let a = '';
  for (const k in data) a += ' data-' + k + '="' + h(data[k]) + '"';
  return '<button type="button" class="choice' + (tone ? ' choice--' + tone : '') + '" data-act="' + act + '"' + a + ' aria-pressed="' + (pressed ? 'true' : 'false') + '">' + (ic ? icon(ic) : '') + h(label) + '</button>';
}
// layout: 2, 3, 4, 'stack' or 'wrap'
const field = (label, layout, inner, extra) => '<fieldset class="field"><legend class="field__label">' + h(label) + '</legend><div class="choices choices--' + layout + '">' + inner + '</div>' + (extra || '') + '</fieldset>';
const section = (id, title, inner) => '<section class="section" aria-labelledby="' + id + '"><div class="section__head"><h2 class="section__title" id="' + id + '">' + h(title) + '</h2></div>' + inner + '</section>';
const btn = (act, label, ic, mod, attrs) => '<button type="button" class="btn btn--block' + (mod ? ' btn--' + mod : '') + '" data-act="' + act + '"' + (attrs || '') + '>' + (ic ? icon(ic) : '') + h(label) + '</button>';
const pageHead = (title) => '<header class="pagehead"><h1 class="pagehead__title">' + h(title) + '</h1></header>';
const note = (id, value) => '<div class="field"><label class="field__label" for="' + id + '">' + h(t('note')) + '</label><textarea class="textarea" id="' + id + '" rows="2" data-input="' + id + '">' + h(value || '') + '</textarea></div>';
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// A reading someone else reported, or that he is not sure of. It counts like
// any other, and is drawn dashed wherever a seizure is drawn.
const doubt = (s) => s.how === 'told' || s.how === 'unsure';
const szSummary = (s) => {
  const ty = s.type && S['tys_' + s.type], du = s.dur && s.dur !== 'unknown' && S['du_' + s.dur];
  return cap([ty && du ? ty + ', ' + lowerFirst(du) : ty || du, doubt(s) && S['hows_' + s.how]].filter(Boolean).join(', '));
};
const szTime = (s) => (s.tk === false ? '' : s.ts.slice(11, 16));
const clock = () => localTs(new Date()).slice(11);

// One compartment of the weekly organiser, reused in the month calendar.
function dayCell(x, kind, selected) {
  const now = today(), st = dayStatus(x), sz = szOn(x), n = sz.length, num = parseYmd(x).getDate(), future = x > now, unsure = n > 0 && sz.every(doubt);
  const cls = 'day day--' + kind + (st === 2 ? ' is-full' : st === 1 ? ' is-part' : '') + (n ? ' has-crisi' : '') + (unsure ? ' has-doubt' : '') + (x === now ? ' is-today' : '') + (selected ? ' is-selected' : '');
  const label = (kind === 'week' ? DOW[dowIdx(x)] + ' ' + num : fmtDate(x)) + (x === now ? ', avui' : '') + ', ' +
    (future ? t('aNotYet') : t(st === 2 ? 'aFull' : st === 1 ? 'aPart' : 'aNone') + (n ? ', ' + nAbs(n) + (unsure ? ', ' + t('hows_unsure') : '') : ''));
  return '<button type="button" class="' + cls + '" data-act="' + (kind === 'week' ? 'date' : 'goto') + '" data-d="' + x + '"' + (future ? ' disabled' : '') + (selected ? ' aria-current="date"' : '') + ' aria-label="' + h(label) + '">' +
    (kind === 'week' ? '<span class="day__abbr">' + DOW_S[dowIdx(x)] + '</span>' : '') + '<span class="day__num">' + num + '</span><span class="day__level"></span></button>';
}
const navBtn = (act, n, label, ic, off) => '<button type="button" class="iconbtn" data-act="' + act + '" data-n="' + n + '" aria-label="' + h(label) + '"' + (off ? ' disabled' : '') + '>' + icon(ic) + '</button>';

/* ---------- Day ---------- */
function dayHead() {
  const date = ui.date, now = today(), near = date === now || date === addDays(now, -1), mon = addDays(date, -dowIdx(date));
  let week = '';
  for (let i = 0; i < 7; i++) { const x = addDays(mon, i); week += dayCell(x, 'week', x === date); }
  const hint = !standalone && isIOS && !store.get(LS_HINT)
    ? '<button type="button" class="banner banner--tap" data-act="hint-off">' + icon(I.info) + '<span>' + h(t('installBanner')) + '</span></button>' : '';
  return '<p class="banner" role="status" data-sync-banner hidden>' + icon(I.offline) + '<span data-sync-text></span></p>' + hint +
    '<header class="dayhead"><div class="dayhead__text"><h1 class="dayhead__title">' + h(cap(near ? relDay(date) : DOW[dowIdx(date)])) + '</h1>' +
    '<p class="dayhead__date">' + h(near ? fmtLong(date) : fmtDate(date)) + '</p></div><div class="dayhead__nav">' +
    navBtn('shift', -1, t('prevDay'), I.left) + navBtn('shift', 1, t('nextDay'), I.right, date >= now) + '</div></header>' +
    '<nav class="week" aria-label="' + h(t('weekLabel')) + '">' + week + '</nav>';
}
function lastLine() {
  const list = index().list;
  if (!list.length) return t('noSz');
  const n = diffDays(today(), list[list.length - 1].ts.slice(0, 10));
  return n <= 0 ? t('lastToday') : n === 1 ? t('lastYesterday') : t('lastN', { n });
}
function viewDay() {
  const date = ui.date, isToday = date === today(), d = state.days[date] || {}, sz = szOn(date);
  let o = dayHead();
  o += isToday
    ? '<button type="button" class="stamp" data-act="sz-now">' + icon(I.stamp, 'icon--xl') + '<span class="stamp__text"><span class="stamp__label">' + h(t('szBtn1')) + '<br>' + h(t('szBtn2')) + '</span>' +
      '<span class="stamp__hint">' + h(t('stampHint')) + ' <span data-clock>' + clock() + '</span></span></span></button>' +
      '<div class="under-stamp">' + btn('sz-night', t('nightBtn'), I.moon) + '</div>'
    : '<div class="section">' + btn('sz-past', t('szBtnPast'), I.plus) + '</div>';
  if (sz.length) {
    o += '<ul class="entries" aria-label="' + h(t(isToday ? 'entriesToday' : 'entriesDay')) + '">' + sz.map((s) =>
      '<li class="entry"><span class="imprint' + (doubt(s) ? ' imprint--doubt' : '') + (ui.flash === s.id ? ' is-new' : '') + '">' + h(szTime(s) || (s.st === 'asleep' ? t('nightShort') : '--:--')) + '</span><span>' + h(szSummary(s)) + '</span>' +
      '<button type="button" class="btn btn--quiet" data-act="sz-edit" data-id="' + h(s.id) + '">' + h(t('edit')) + '</button></li>').join('') + '</ul>';
  }
  if (isToday) o += '<p class="quiet">' + h(lastLine()) + '</p>';

  const pick = (f, vals, label) => vals.map((v) => choice('day', { f, v }, label(v), d[f] === v)).join('');
  const marks = (list) => list.map((f) => choice('flag', { f }, t('f_' + f), !!d['f_' + f])).join('');
  o += section('s-day', t('dayTitle'), btn('normal', t('normalBtn'), I.check) +
    field(t('bed'), 3, pick('bed', [21, 22, 23, 24, 25, 26], (v) => t('bed' + v))) +
    field(t('wake'), 3, pick('wake', [5, 6, 7, 8, 9, 10], (v) => t('wake' + v))) +
    field(t('day'), 3, pick('day', [1, 2, 3], (v) => t('d' + v))) +
    field(t('alcohol'), 4, pick('alcohol', [0, 1, 2, 3], (v) => (v === 0 ? t('none') : v === 3 ? t('more3') : String(v)))) +
    field(t('coffee'), 4, pick('coffee', [0, 1, 2, 3], (v) => (v === 3 ? t('more3') : String(v)))) +
    field(t('events'), 'wrap', marks(EVENTS)) +
    field(t('flags'), 'wrap', marks(FLAGS)) +
    note('day-note', d.note));
  return o;
}

/* ---------- Sheets ---------- */
const curSz = () => (ui.sheet && ui.sheet.type === 'sz' ? state.seizures[ui.sheet.id] : null);
function savedLine(s) {
  const day = relDay(s.ts.slice(0, 10));
  return t('szSaved', { when: s.tk === false ? t(s.st === 'asleep' ? 'szNight' : 'szNoTime', { day }) : day + ', ' + s.ts.slice(11, 16) });
}
const sheetShell = (id, title, head, body, foot) =>
  '<div class="scrim" data-act="close"></div><section class="sheet' + (ui.sheetNew ? ' is-entering' : '') + '" role="dialog" aria-modal="true" aria-labelledby="' + id + '">' +
  '<header class="sheet__head"><h2 class="sheet__title" id="' + id + '">' + h(title) + '</h2>' + head + '</header><div class="sheet__body">' + body + '</div><footer class="sheet__foot">' + foot + '</footer></section>';
function sheetSz() {
  const s = curSz();
  if (!s) return '';
  const fresh = ui.sheet.fresh, pick = (f, vals, key) => vals.map((v) => choice('sz', { f, v }, t(key + v), s[f] === v)).join('');
  const shifts = fresh && typeof s.c === 'number' && s.tk !== false
    ? '<div class="choices choices--2">' + [0, 15, 30, 60].map((min) => choice('sz-shift', { min }, t('ago' + min), s.ts === localTs(new Date(s.c - min * 60000)))).join('') + '</div>' : '';
  const body = '<fieldset class="field"><legend class="field__label">' + h(t('when')) + '</legend>' + shifts + '<div class="pair">' +
    '<div class="field"><label class="field__label" for="sz-date">' + h(t('dayLbl')) + '</label><input class="input input--figures" id="sz-date" type="date" data-change="sz-date" max="' + today() + '" value="' + h(s.ts.slice(0, 10)) + '"></div>' +
    '<div class="field"><label class="field__label" for="sz-time">' + h(t('timeLbl')) + '</label><input class="input input--figures" id="sz-time" type="time" data-change="sz-time" value="' + h(szTime(s)) + '"></div></div></fieldset>' +
    field(t('type'), 'stack', pick('type', ['strong', 'mild', 'aura', 'unknown'], 'ty_')) +
    field(t('dur'), 2, pick('dur', ['1', '2', '5', 'more', 'unknown'], 'du_'), s.dur === 'more' ? '<p class="notice" role="alert">' + icon(I.phone) + '<span>' + h(t('emergency')) + '</span></p>' : '') +
    field(t('st'), 3, pick('st', ['awake', 'asleep', 'waking'], 'st_')) +
    field(t('how'), 'stack', pick('how', ['self', 'told', 'unsure'], 'how_')) +
    field(t('aura'), 2, choice('sz', { f: 'aura', v: 'yes' }, t('yes'), s.aura === 'yes') + choice('sz', { f: 'aura', v: 'no' }, t('no'), s.aura === 'no')) +
    note('sz-note', s.note) +
    '<div class="sheet__end">' + btn('sz-del', fresh ? t('oops') : ui.confirmDel ? t('delSure') : t('del'), I.trash, 'destructive') + '</div>';
  return sheetShell('sz-title', t('szTitle'),
    '<p class="imprint imprint--note" id="sz-saved" aria-live="polite">' + icon(I.check, 'icon--sm') + '<span>' + h(savedLine(s)) + '</span></p>',
    body, btn('close', t('done'), '', 'primary'));
}
function sheetChg() {
  const c = ui.sheet.id ? state.changes[ui.sheet.id] : null;
  const body = '<div class="field"><label class="field__label" for="chg-date">' + h(t('dayLbl')) + '</label><input class="input input--figures" type="date" id="chg-date" max="' + today() + '" value="' + h((c && c.date) || today()) + '"></div>' +
    '<div class="field"><label class="field__label" for="chg-text">' + h(t('chgWhat')) + '</label><input class="input" type="text" id="chg-text" autocomplete="off" value="' + h((c && c.text) || '') + '"><p class="field__help">' + h(t('chgPh')) + '</p></div>' +
    (c ? '<div class="sheet__end">' + btn('chg-del', t('delChange'), I.trash, 'destructive') + '</div>' : '');
  return sheetShell('chg-title', t('chgTitle'), '', body, '<div class="stack">' + btn('chg-save', t('save'), '', 'primary') + btn('close', t('cancel'), '', 'quiet') + '</div>');
}
function sheet() {
  if (!ui.sheet) return '';
  const inner = ui.sheet.type === 'sz' ? sheetSz() : sheetChg();
  if (!inner) ui.sheet = null;
  return inner;
}

/* ---------- History ---------- */
function viewHist() {
  const [y, m] = ui.cal.split('-').map(Number), now = today();
  const lead = dowIdx(ymd(new Date(y, m - 1, 1, 12))), nDays = new Date(y, m, 0).getDate();
  let grid = '';
  for (let i = 0; i < lead; i++) grid += '<span></span>';
  for (let i = 1; i <= nDays; i++) grid += dayCell(y + '-' + pad(m) + '-' + pad(i), 'cal', false);
  const key = (mod, label) => '<li class="legend__item"><span class="key' + (mod ? ' key--' + mod : '') + '"></span>' + h(t(label)) + '</li>';
  let o = pageHead(t('tabHist')) + '<section class="cal" aria-label="' + h(t('calLabel')) + '"><div class="cal__nav">' +
    navBtn('cal', -1, t('prevMonth'), I.left) + '<h2 class="cal__month">' + h(cap(MONTHS[m - 1]) + ' de ' + y) + '</h2>' + navBtn('cal', 1, t('nextMonth'), I.right, ui.cal >= now.slice(0, 7)) + '</div>' +
    '<div class="cal__weekdays" aria-hidden="true">' + DOW_S.map((x) => '<span>' + x + '</span>').join('') + '</div><div class="cal__grid">' + grid + '</div>' +
    '<ul class="legend">' + key('crisi', 'legSz') + key('doubt', 'legDoubt') + key('full', 'legFull') + key('part', 'legPart') + key('', 'legNone') + key('today', 'legToday') + '</ul></section>';
  o += '<div class="section stack">' + btn('sz-past', t('addPast'), I.plus, '', ' data-d="' + addDays(now, -1) + '"') + btn('chg-new', t('addChange'), I.plus) + '</div>';

  const { list, changes } = index();
  const row = (act, id, title, meta, metaFirst) => '<li><button type="button" class="row" data-act="' + act + '" data-id="' + h(id) + '"><span>' +
    (metaFirst ? '<span class="row__meta">' + h(meta) + '</span><span class="row__title">' + h(title) + '</span>' : '<span class="row__title">' + h(title) + '</span>' + (meta ? '<span class="row__meta">' + h(meta) + '</span>' : '')) +
    '</span>' + icon(I.right) + '</button></li>';
  o += section('s-chg', t('changes'), changes.length
    ? '<ul class="rows">' + changes.slice().reverse().map((c) => row('chg-edit', c.id, c.text, fmtDate(c.date), true)).join('') + '</ul>' : '<p>' + h(t('noChanges')) + '</p>');
  o += section('s-all', t('allSz'), list.length
    ? '<ul class="rows">' + list.slice().reverse().slice(0, 300).map((s) => row('sz-edit', s.id, fmtDate(s.ts.slice(0, 10)) + (szTime(s) ? ', ' + szTime(s) : ''), szSummary(s))).join('') + '</ul>' : '<p>' + h(t('noSzList')) + '</p>');
  return o;
}

/* ---------- Patterns ---------- */
// In the charts every block is one seizure, so a bar can be counted.
const median = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// Bed and wake times are stored as hours on one line: 23 is eleven at night,
// 24 midnight, 25 one in the morning; waking at 7 is 7. u holds his usual
// (median) times, so "late" and "early" are measured against himself.
const inBed = (d) => (d.bed == null || d.wake == null ? null : d.wake + 24 - d.bed);
const FACTORS = [
  ['sleepShort', (d) => (inBed(d) == null ? null : inBed(d) <= 5)],
  ['bedLate', (d, u) => (d.bed == null || u.bed == null ? null : d.bed - u.bed >= 1)],
  ['wakeEarly', (d, u) => (d.wake == null || u.wake == null ? null : u.wake - d.wake >= 1)],
  ['busy', (d) => (d.day == null ? null : d.day === 3)],
  ['alcohol', (d) => (d.alcohol == null ? null : d.alcohol >= 2)],
  ['coffee', (d) => (d.coffee == null ? null : d.coffee >= 3)],
].concat(EVENTS.concat(FLAGS).map((f) => [f, (d) => (hasCore(d) ? !!d['f_' + f] : null)]));
// Blocks keep the design's size until a column would grow past ~220 px.
const unitSize = (max, base) => (max * (base + 2) > 220 ? Math.max(3, Math.floor(220 / max) - 2) : base);
const blocks = (n, size, base) => new Array(n + 1).join('<div class="unit"' + (size !== base ? ' style="height:' + size + 'px"' : '') + '></div>');
const joinCa = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1] : a[0] || '');

function viewPat() {
  const { list, changes } = index(), now = today();
  const logged = Object.keys(state.days).filter((k) => hasCore(state.days[k]));
  if (list.length < 3) {
    return pageHead(t('tabPat')) + '<div class="empty"><svg class="icon empty__picture" viewBox="0 0 120 72" aria-hidden="true"><path d="M4 68h112"></path><rect class="is-dashed" x="14" y="38" width="18" height="30" rx="3"></rect><rect class="is-dashed" x="42" y="14" width="18" height="54" rx="3"></rect><rect class="is-dashed" x="70" y="46" width="18" height="22" rx="3"></rect><rect class="is-dashed" x="98" y="30" width="18" height="38" rx="3"></rect></svg>' +
      '<h2 class="empty__title">' + h(t('patEmptyT')) + '</h2><p>' + h(t('patEmpty')) + '</p><p>' + h(t('patSoFar', { s: nAbs(list.length), d: logged.length === 1 ? '1 dia apuntat' : logged.length + ' dies apuntats' })) + '</p></div>';
  }
  const dates = list.map((s) => s.ts.slice(0, 10)), total = list.length;
  const gaps = []; for (let i = 1; i < dates.length; i++) gaps.push(diffDays(dates[i], dates[i - 1]));
  const last30 = dates.filter((d) => diffDays(now, d) < 30).length, med = Math.round(median(gaps));
  const unsure = list.filter(doubt).length, asleep = list.filter((s) => s.st === 'asleep').length;
  let o = pageHead(t('tabPat')) + '<p class="summary"><strong>' + total + '</strong> absències apuntades en total, <strong>' + last30 + '</strong> en els últims 30 dies. ' +
    'Entre una absència i la següent sol haver-hi uns <strong>' + med + '</strong> ' + (med === 1 ? 'dia' : 'dies') + '.' +
    (unsure ? ' <strong>' + unsure + '</strong> ' + h(t('doubtRead')) + '.' : '') + '</p>';

  // Hour of day
  const hours = new Array(24).fill(0); let timed = 0;
  for (const s of list) if (s.tk !== false) { hours[+s.ts.slice(11, 13)]++; timed++; }
  let best = 0, at = -1;
  if (timed >= 5) for (let i = 0; i < 24; i++) { const n = hours[i] + hours[(i + 1) % 24] + hours[(i + 2) % 24]; if (n > best) { best = n; at = i; } }
  if (best < 2) at = -1;
  const peak = (i) => at >= 0 && ((i - at + 24) % 24) < 3;
  let hmax = Math.max(1, ...hours), hs = unitSize(hmax, 22), hh = Math.max(76, hmax * (hs + 2));
  const hourRead = [at >= 0 ? t('peak', { a: at, b: (at + 3) % 24 || 24, n: best, total: timed }) : '', asleep ? t('asleepRead', { n: asleep, total }) : ''].filter(Boolean).join(' ');
  o += section('s-hour', t('byHour'), (hourRead ? '<p class="reading">' + h(hourRead) + '</p>' : '') +
    '<div class="chart" role="img" aria-label="' + h(t('hourAria') + ' ' + (joinCa(hours.map((n, i) => (n ? n + ' a les ' + i + ' h' : '')).filter(Boolean)) || '0') + '.') + '">' +
    '<div class="chart__plot chart__plot--24"' + (hh !== 76 ? ' style="height:' + hh + 'px"' : '') + '>' + hours.map((n, i) => '<div class="chart__col' + (peak(i) ? ' is-peak' : '') + '">' + blocks(n, hs, 22) + '</div>').join('') + '</div>' +
    '<div class="chart__axis chart__axis--ends" aria-hidden="true"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div></div>');

  // Day of the week
  const dow = new Array(7).fill(0); for (const d of dates) dow[dowIdx(d)]++;
  const dmax = Math.max(...dow), top = dow.map((n, i) => (n === dmax ? i : -1)).filter((i) => i >= 0);
  const ds = unitSize(dmax, 26), dh = Math.max(116, dmax * (ds + 2) + 26);
  o += section('s-dow', t('byDow'), (total >= 5 && top.length <= 2 ? '<p class="reading">' + h(t('peakDow', { days: joinCa(top.map((i) => DOW[i])), n: dmax * top.length, total })) + '</p>' : '') +
    '<div class="chart" role="img" aria-label="' + h(t('dowAria') + ' ' + joinCa(dow.map((n, i) => DOW[i] + ' ' + n)) + '.') + '">' +
    '<div class="chart__plot chart__plot--7"' + (dh !== 116 ? ' style="height:' + dh + 'px"' : '') + '>' + dow.map((n) => '<div class="chart__col">' + blocks(n, ds, 26) + (n ? '<span class="chart__value">' + n + '</span>' : '') + '</div>').join('') + '</div>' +
    '<div class="chart__axis chart__axis--7" aria-hidden="true">' + DOW_S.map((x) => '<span>' + x + '</span>').join('') + '</div></div>');

  // Days between seizures
  const g = gaps.slice(-12), gmax = Math.max(1, ...g), firstShown = dates[dates.length - g.length - 1];
  o += section('s-gap', t('gaps'), '<p class="reading">' + h(t('gapsRead', { min: Math.min(...gaps), max: Math.max(...gaps), last: gaps[gaps.length - 1] })) + '</p>' +
    '<div class="chart" role="img" aria-label="' + h(t('gapsAria') + ' ' + joinCa(g.map(String)) + '.') + '"><div class="chart__plot chart__plot--seq">' +
    g.map((n) => '<div class="chart__col"><div class="bar" style="height:' + Math.max(4, Math.round((n / gmax) * 126)) + 'px"></div><span class="chart__value">' + n + '</span></div>').join('') + '</div>' +
    '<div class="chart__axis chart__axis--ends" aria-hidden="true"><span>' + MONTHS[parseYmd(firstShown).getMonth()] + '</span><span>' + MONTHS[parseYmd(dates[dates.length - 1]).getMonth()] + '</span></div></div>');

  // Before a seizure: the day of each seizure and the day before, against all other days
  const win = new Set(); for (const d of dates) { win.add(d); win.add(addDays(d, -1)); }
  let cmp;
  if (logged.length < 14) {
    cmp = '<p class="reading">' + h(t('needMore', { d: logged.length })) + '</p>';
  } else {
    const rows = [], answers = (f) => logged.map((k) => state.days[k][f]).filter((v) => v != null);
    const usual = { bed: median(answers('bed')), wake: median(answers('wake')) };
    for (const [name, fn] of FACTORS) {
      const b = { y: 0, n: 0 }, r = { y: 0, n: 0 };
      for (const k of Object.keys(state.days)) { const v = fn(state.days[k], usual); if (v == null) continue; const x = win.has(k) ? b : r; x.n++; if (v) x.y++; }
      if (b.n >= 1 && r.n >= 5 && b.y + r.y >= 1) rows.push({ name, pb: Math.round((b.y / b.n) * 100), pr: Math.round((r.y / r.n) * 100) });
    }
    rows.sort((x, y) => (y.pb - y.pr) - (x.pb - x.pr));
    const line = (label, p, other) => '<div class="compare__row"><span>' + h(label) + '</span><div class="compare__track"><div class="compare__bar' + (other ? ' compare__bar--other' : '') + '" style="width:' + p + '%"></div></div><span class="compare__value">' + p + '%</span></div>';
    const nb = logged.filter((k) => win.has(k)).length;
    cmp = '<p class="reading">' + h(t('factorsRead', { b: nb, r: logged.length - nb })) + '</p>' + (rows.length
      ? rows.map((x) => '<div class="compare"><p class="compare__title">' + h(t('fc_' + x.name)) + '</p>' + line(t('colBefore'), x.pb) + line(t('colOther'), x.pr, true) + '</div>').join('')
      : '<p>' + h(t('noDiff')) + '</p>');
  }
  o += section('s-cmp', t('factors'), cmp);

  if (changes.length) {
    o += section('s-eff', t('chgEffect'), '<ul class="rows">' + changes.map((c) => {
      const a = dates.filter((d) => { const n = diffDays(c.date, d); return n >= 1 && n <= 30; }).length;
      const b = dates.filter((d) => { const n = diffDays(d, c.date); return n >= 0 && n < 30; }).length;
      return '<li class="row"><span><span class="row__meta">' + h(fmtDate(c.date) + ': ' + c.text) + '</span><span class="row__title">' +
        h(diffDays(now, c.date) >= 30 ? t('chgAB', { a: nAbs(a), b: nAbs(b) }) : t('chgWait', { a: nAbs(a) })) + '</span></span></li>';
    }).join('') + '</ul>');
  }
  return o + '<p class="footnote">' + h(t('caveat')) + '</p>';
}

/* ---------- Settings ---------- */
const cleanMeds = (list) => list.map((m) => ({ id: m.id, name: (m.name || '').trim(), time: m.time || '' })).filter((m) => m.name);
const medsChanged = () => !!ui.medDraft && JSON.stringify(cleanMeds(ui.medDraft)) !== JSON.stringify(cleanMeds(meds()));
function editMeds(change) {
  const list = (ui.medDraft || meds()).map((m) => Object.assign({}, m));
  change(list); ui.medDraft = list;
  const save = document.getElementById('med-save'), help = document.getElementById('med-help');
  if (save) save.hidden = !medsChanged();
  if (help) help.hidden = medsChanged();
}
function viewSet() {
  const ms = ui.medDraft || meds(), changed = medsChanged();
  let p = ms.length ? '<div class="presa presa--head" aria-hidden="true"><span>' + h(t('medHeadName')) + '</span><span>' + h(t('medHeadTime')) + '</span><span></span></div>' : '';
  for (const m of ms) {
    p += '<div class="presa"><input class="input" type="text" aria-label="' + h(t('medName')) + '" autocomplete="off" data-input="med-name" data-id="' + h(m.id) + '" value="' + h(m.name) + '">' +
      '<input class="input input--figures" type="time" aria-label="' + h(t('medTime')) + '" data-change="med-time" data-id="' + h(m.id) + '" value="' + h(m.time) + '">' +
      '<button type="button" class="iconbtn iconbtn--destructive" data-act="med-del" data-id="' + h(m.id) + '" aria-label="' + h(t('remove', { name: m.name || t('medUnnamed') })) + '">' + icon(I.trash) + '</button></div>';
  }
  p += '<div class="field">' + btn('med-add', t('addMed'), I.plus) + '</div>' +
    '<p class="field__help" id="med-help"' + (changed ? ' hidden' : '') + '>' + h(t('medsHelp')) + '</p>' +
    '<div id="med-save"' + (changed ? '' : ' hidden') + '><div class="field"><label class="field__label" for="med-date">' + h(t('medFrom')) + '</label>' +
    '<input class="input input--figures" type="date" id="med-date" max="' + today() + '" value="' + today() + '"><p class="field__help">' + h(t('medFromHelp')) + '</p></div>' +
    '<div class="field stack">' + btn('med-save', t('medSave'), '', 'primary') + btn('med-discard', t('medDiscard'), '', 'quiet') + '</div></div>';
  let o = pageHead(t('tabSet')) + section('s-meds', t('medsT'), p);

  o += section('s-data', t('dataT'), btn('share', t('share'), I.send) +
    '<p class="status" role="status">' + icon(I.check, 'icon--sm') + '<span data-sync></span></p>' +
    (ui.msg ? '<p class="status" role="status"><span>' + h(ui.msg) + '</span></p>' : '') +
    '<div class="field"><label class="field__label" for="key">' + h(t('keyT')) + '</label><input class="input" id="key" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + h(secret) + '">' +
    '<p class="field__help">' + h(t('keyHelp')) + ' ' + h(t('privacy')) + '</p></div>' +
    '<div class="field stack">' + btn('key-save', t('keySave')) + (secret ? btn('copy-link', t('copyDiaryLink'), I.copy) : '') + btn('sync-now', t('syncNow')) +
    '<label class="btn btn--block filebtn">' + h(t('importBtn')) + '<input type="file" accept=".json,application/json" data-change="import"></label></div>');

  if (!standalone) o += section('s-inst', t('installT'), '<p>' + h(t(isIOS ? 'installHint' : 'installHintOther')) + '</p>');
  return o + '<p class="footnote">' + h(t('about')) + '</p>';
}

/* ---------- Creating a diary from an invitation ---------- */
function viewNew() {
  const msg = ui.msg ? '<p class="status" role="status"><span>' + h(ui.msg) + '</span></p>' : '';
  if (ui.created) {
    return pageHead(t('newDoneT')) + '<div class="section"><p>' + h(t('newDone')) + '</p><div class="field"><input class="input" type="text" readonly aria-label="' + h(t('copyLink')) + '" value="' + h(ui.created) + '"></div>' + msg +
      '<div class="field stack">' + btn('copy-link', t('copyLink'), I.copy) + btn('open-new', t('openDiary'), '', 'primary') + '</div></div>';
  }
  return pageHead(t('newT')) + '<div class="section"><p>' + h(t('newIntro')) + '</p>' + msg +
    '<div class="field">' + btn('create', t(ui.busy ? 'newBusy' : 'newBtn'), '', 'primary', ui.busy ? ' disabled' : '') + '</div></div>';
}

/* ---------- Render ---------- */
// The screen, the completion bar, the tabs and the sheet layer are fixed
// regions of the design's .app frame; only their contents are redrawn, so the
// screen keeps its scroll position between taps.
const VIEW = { day: viewDay, hist: viewHist, pat: viewPat, set: viewSet };
const app = document.getElementById('app');
app.className = 'app';
app.innerHTML = '<main class="screen"></main><p class="completion" role="status" hidden></p><nav class="tabbar" aria-label="Seccions"></nav><div></div>';
const [elScreen, elDone, elTabs, elOver] = app.children;

const darkQuery = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
const applyTheme = () => { document.documentElement.dataset.theme = darkQuery && darkQuery.matches ? 'dark' : 'light'; };
applyTheme();
if (darkQuery) { if (darkQuery.addEventListener) darkQuery.addEventListener('change', applyTheme); else if (darkQuery.addListener) darkQuery.addListener(applyTheme); }

function render(top) {
  if (ui.mode === 'new') { elScreen.innerHTML = viewNew(); elDone.hidden = true; elTabs.hidden = true; elOver.innerHTML = ''; return; }
  const was = elOver.querySelector('.sheet__body'), keep = was ? was.scrollTop : 0;
  elScreen.innerHTML = VIEW[ui.tab]();
  const isDay = ui.tab === 'day', miss = isDay ? missing(ui.date) : 0;
  elDone.hidden = !isDay;
  if (isDay) {
    elDone.className = 'completion' + (miss ? '' : ' is-complete');
    elDone.innerHTML = icon(miss ? I.part : I.check) + '<span>' + h(miss === 0 ? t('complete') : miss === 1 ? t('missing1') : t('missingN', { n: miss })) + '</span>';
  }
  elTabs.innerHTML = [['day', 'tabDay', I.tabDay], ['hist', 'tabHist', I.tabHist], ['pat', 'tabPat', I.tabPat], ['set', 'tabSet', I.tabSet]].map(([id, k, ic]) =>
    '<button type="button" class="tab" data-act="tab" data-tab="' + id + '"' + (ui.tab === id ? ' aria-current="page"' : '') + '>' + icon(ic) + '<span>' + h(t(k)) + '</span></button>').join('');
  elOver.innerHTML = sheet();
  const now = elOver.querySelector('.sheet__body');
  if (now) now.scrollTop = ui.sheetNew ? 0 : keep;
  elScreen.inert = !!ui.sheet;
  ui.sheetNew = false; ui.flash = '';
  if (top) elScreen.scrollTop = 0;
  paintSync();
  needRender = false;
}
// Used for background updates: never yank a field the person is typing in.
function softRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && app.contains(a)) needRender = true; else render();
}
setInterval(() => { const c = document.querySelector('[data-clock]'); if (c) c.textContent = clock(); }, 15000);

/* ---------- Export ---------- */
const csvCell = (v) => { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = (rows) => '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
function buildDaysCsv() {
  const { list, byDate, changes } = index(), ds = new Set(Object.keys(state.days));
  list.forEach((s) => ds.add(s.ts.slice(0, 10))); changes.forEach((c) => ds.add(c.date));
  // bed_hour runs past midnight: 23 is 11 pm, 24 midnight, 25 is 1 am. The first and last options are open-ended (21 = before 10 pm, 26 = after 1 am; 5 = before 6 am, 10 = after 9 am).
  const rows = [['date', 'seizures', 'seizure_times', 'bed_hour', 'wake_hour', 'hours_in_bed', 'day_1quiet_2normal_3busy', 'alcohol_drinks', 'coffees', 'argument_or_upset', 'bad_news', 'routine_change_or_travel', 'missed_dose', 'skipped_meal', 'ill_or_fever', 'vomiting_or_diarrhea', 'heat', 'new_medicine', 'medication_change', 'note']];
  Array.from(ds).sort().forEach((date) => {
    const d = state.days[date] || {}, sz = byDate[date] || [];
    const flag = (f) => (hasCore(d) ? (d['f_' + f] ? 1 : 0) : '');
    rows.push([date, sz.length, sz.map(szTime).filter(Boolean).join(' '), d.bed, d.wake, inBed(d), d.day, d.alcohol, d.coffee]
      .concat(EVENTS.concat(FLAGS).map(flag), [changes.filter((c) => c.date === date).map((c) => c.text).join('; '), d.note]));
  });
  return csv(rows);
}
function buildSzCsv() {
  // how_known: self (he noticed), told (someone else reported it) or unsure. The last two are lower-confidence readings.
  const rows = [['date', 'time', 'type', 'duration', 'state', 'warning_before', 'how_known', 'note']];
  index().list.forEach((s) => rows.push([s.ts.slice(0, 10), szTime(s), s.type, s.dur, s.st, s.aura, s.how, s.note]));
  return csv(rows);
}
async function exportData() {
  const files = [new File([buildDaysCsv()], 'diari-dies.csv', { type: 'text/csv' }), new File([buildSzCsv()], 'diari-absencies.csv', { type: 'text/csv' })];
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: "Diari d'absències" }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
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
  normal() {
    // Fills only what is still unanswered: an ordinary day, no alcohol, and
    // the number of coffees he has most often logged in the last two weeks.
    const r = dayRec(ui.date), recent = Object.keys(state.days).sort().slice(-14).map((k) => state.days[k].coffee).filter((v) => v != null);
    const count = (x) => recent.filter((v) => v === x).length;
    const usual = recent.length ? recent.slice().sort((a, b) => count(b) - count(a))[0] : null;
    [['day', 2], ['alcohol', 0], ['coffee', usual]].forEach(([f, v]) => { if (r[f] == null && v != null) setF(r, f, v); });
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
  // Reported in the morning by whoever saw it: last night, asleep, hour unknown,
  // and marked as told so it reads as a less certain entry.
  'sz-night'() {
    const id = newId('s'), s = (state.seizures[id] = { _t: {} });
    setF(s, 'ts', today() + 'T03:00'); setF(s, 'tk', false); setF(s, 'st', 'asleep'); setF(s, 'how', 'told'); setF(s, 'c', Date.now());
    commit(); openSz(id, true);
  },
  'sz-edit'(d) { if (state.seizures[d.id]) openSz(d.id, false); },
  sz(d) { const s = curSz(); if (!s) return; setF(s, d.f, s[d.f] === d.v ? null : d.v); commit(); render(); },
  'sz-shift'(d) { const s = curSz(); if (!s) return; setF(s, 'ts', localTs(new Date((s.c || Date.now()) - +d.min * 60000))); setF(s, 'tk', true); commit(); render(); },
  'sz-del'() {
    const s = curSz(); if (!s) return;
    if (!ui.sheet.fresh && !ui.confirmDel) { ui.confirmDel = true; render(); return; }
    setF(s, 'deleted', true); commit(); ui.sheet = null; ui.confirmDel = false; render();
  },
  close() { if (ui.sheet && ui.sheet.fresh) ui.flash = ui.sheet.id; ui.sheet = null; ui.confirmDel = false; render(); },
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
  // Medication is edited as a draft and saved as one dated change, so the
  // history shows what he was taking and from when.
  'med-add'() {
    editMeds((list) => list.push({ id: newId('m'), name: '', time: '' })); render();
    const els = app.querySelectorAll('[data-input="med-name"]'); if (els.length) els[els.length - 1].focus();
  },
  'med-del'(d) { editMeds((list) => { const i = list.findIndex((m) => m.id === d.id); if (i >= 0) list.splice(i, 1); }); render(); },
  'med-save'() {
    const list = cleanMeds(ui.medDraft || meds()), el = document.getElementById('med-date');
    setF(state.settings, 'meds', list);
    const c = (state.changes[newId('c')] = { _t: {} });
    setF(c, 'date', el && el.value && el.value <= today() ? el.value : today());
    setF(c, 'text', list.length ? list.map((m) => m.name + (m.time ? ' (' + m.time + ')' : '')).join(', ') : t('medNone'));
    commit(); ui.medDraft = null; ui.msg = t('medSaved'); render();
  },
  'med-discard'() { ui.medDraft = null; render(); },
  share() { exportData(); },
  'sync-now'() { runSync(); },
  'key-save'() {
    const k = normKey(document.getElementById('key').value);
    if (!k) { ui.msg = t('keyBad'); render(); return; }
    if (k !== secret) {
      // Another key is another diary: switch to its own cache on this phone.
      secret = k; store.set(LS_KEY, k); vault = null;
      ({ state, etag, dirty, syncedAt } = loadCache(secret));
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
  'med-name'(el) { editMeds((list) => { const m = list.find((x) => x.id === el.dataset.id); if (m) m.name = el.value; }); },
};
const CHANGE = {
  'sz-date'(el) { const s = curSz(); if (!s || !el.value) return; setF(s, 'ts', (el.value > today() ? today() : el.value) + s.ts.slice(10, 16)); commit(); afterWhen(s); },
  'sz-time'(el) { const s = curSz(); if (!s || !el.value) return; setF(s, 'ts', s.ts.slice(0, 11) + el.value.slice(0, 5)); setF(s, 'tk', true); commit(); afterWhen(s); },
  'med-time'(el) { editMeds((list) => { const m = list.find((x) => x.id === el.dataset.id); if (m) m.time = el.value; }); },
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
function afterWhen(s) { const el = document.querySelector('#sz-saved span'); if (el) el.textContent = savedLine(s); needRender = true; }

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
