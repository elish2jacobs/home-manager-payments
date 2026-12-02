/* Home Manager Payments — אפליקציה (שלב 2: אשף, הגדרות חוזה, לוח תשלומים) */
(function () {
  'use strict';

  var C = window.HMCalc;
  var CFG = window.HM_CONFIG || {};
  var SCOPES = 'https://www.googleapis.com/auth/drive.file openid email profile';
  var DRIVE = 'https://www.googleapis.com/drive/v3';
  var SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
  var FOLDER_MIME = 'application/vnd.google-apps.folder';
  var SHEET_MIME = 'application/vnd.google-apps.spreadsheet';
  var SCHEMA_VERSION = 1;
  var APP_VERSION = '0.9.19';
  var DEMO = !!window.HM_DEMO; // מצב הדגמה (index.html?demo=1) — נתונים לדוגמה בזיכרון
  // חידושים לכל גרסה (החדשה למעלה). מוצג פעם אחת למשתמש אחרי עדכון; מי שדילג רואה הכול מרוכז
  var WHATS_NEW = [
    { v: '0.9.19', date: '2026-12', items: [
      'סימולציות: "מדד מצטבר" — כמה המדד עלה מעל מדד הבסיס עד המסירה — בטבלאות התרחישים, לכל אבן דרך, ובשורה בהשוואת המסלולים.',
      'הקצב השנתי מוצג עכשיו מימין לשמאל: שנה 1 בצד ימין.',
      'בהשוואת מסלולים: תיבות "להתחשב בתשלומים ששולמו / בדרישות תשלום" (משותפות לסימולציה) וכפתור "עריכת תרחישים".'
    ] },
    { v: '0.9.18', date: '2026-12', items: [
      'בתפריט: "סימולציית מדד" הפך ל"סימולציות", עם שתי לשוניות. סימולציית המדד נשארה כמו שהייתה.',
      'לשונית חדשה — השוואת מסלולים: כמה תשלמו בכל אחד משלושת המסלולים, כמה עד המסירה וכמה במסירה, לפי תרחישי מדד.',
      'נקודת איזון: עד איזו עליית מדד (בשנה ומצטברת) מסלול ההצמדה זול יותר. אפשר לשנות את אחוזי התוספת לבדיקה, בלי לשמור.'
    ] },
    { v: '0.9.17', date: '2026-12', items: [
      'עזרה: כפתור "?" ליד כותרת כל מסך פותח שאלות נפוצות על המסך הזה, עם חיפוש וקישור ישיר למקום הנכון. גם בתפריט ← "עזרה".',
      'פתיחה מהירה יותר: כל נתוני הפרויקט נטענים עכשיו בבקשה אחת ל-Google, במקום 13.'
    ] },
    { v: '0.9.15', date: '2026-12', items: [
      'כמה פרויקטים: לחיצה על שם הפרויקט (מתחת לכותרת) פותחת את רשימת הפרויקטים שלך, ומשם אפשר לעבור ביניהם או לפתוח פרויקט חדש.',
      'בהגדרות ← פרויקטים: העברה לארכיון, שחזור, מחיקה ואיפוס הפרויקט הנוכחי.',
      'ב-Drive: כל הפרויקטים מרוכזים עכשיו בתיקייה אחת, "פרויקט הבית שלי". הסידור נעשה אוטומטית, והקישורים הקיימים ממשיכים לעבוד.'
    ] },
    { v: '0.9.14', date: '2026-12', items: [
      'חלון התראות בפתיחה: כשיש התראה חדשה (תשלום או משימה באיחור, דרישה פתוחה, משימה קרובה, חריגה מתקציב) — היא תקפוץ פעם אחת. מה שכבר ראית לא יקפוץ שוב, גם לא במכשיר אחר.',
      'אפשר לכבות את החלון בהגדרות ← התראות.'
    ] },
    { v: '0.9.12', date: '2026-12', items: [
      'תנאי השימוש ומדיניות הפרטיות עודכנו: הוספנו ניהול גישה למפעיל האפליקציה. נתוני הפרויקט שלך נשארים רק ב-Drive שלך, ואף אחד לא רואה אותם.',
      'הודעות מערכת: לפעמים יופיע למעלה באנר עם מידע חשוב (למשל על תחזוקה).'
    ] },
    { v: '0.9.11', date: '2026-12', items: [
      'מצב הדגמה: "נסו בלי הרשמה" פותח את האפליקציה עם פרויקט לדוגמה, בלי התחברות ובלי שמירה. אפשר לשלוח את הקישור לחברים שקונים דירה.',
      'מדיניות הפרטיות עודכנה: ספירת ביקורים אנונימית (בלי מייל ובלי מזהה) ומצב ההדגמה.'
    ] },
    { v: '0.9.10', date: '2026-12', items: [
      'שיוך מסמכים מסודר בקבוצות: כללי, קבלן והוצאות נוספות. נוספו "קבלן — כללי", "הוצאות — כללי" ושיוך לקטגוריה שלמה.',
      'מסמכים של הקבלן ושל ההוצאות נשמרים בתיקייה המתאימה להם ב-Drive.',
      'מסמכים מיומן התיעוד מופיעים גם בסינון של הקבלן או ההוצאות שהרשומה משויכת אליהם.',
      'מחשבון המדד: כשבוחרים חודש ידנית מופיע "נבחר ידנית", וכפתור לחזרה למדד האחרון.',
      'החלון הזה: אחרי כל עדכון תראו בקצרה מה התחדש.'
    ] }
  ];
  var TERMS_VERSION = '2026-12-01'; // לשנות כשמשנים את התנאים — כולם יתבקשו לאשר שוב

  var ROOT_NAME = 'פרויקט הבית שלי';
  var DATA_NAME = 'נתוני הבית';
  var SUBFOLDERS = ['01_קבלן', '02_הוצאות נוספות', '03_מסמכים כלליים', '04_תיעוד', '05_גיבויים'];

  var SHEETS_SCHEMA = {
    Settings: ['key', 'value', 'updatedAt'],
    ContractorStages: ['id', 'order', 'name', 'pct', 'month', 'plannedDate', 'indexExempt', 'linkedPct', 'notes', 'updatedAt'],
    PaymentRequests: ['id', 'stageId', 'number', 'receivedDate', 'dueDate', 'baseAmount', 'indexValue', 'indexMonth', 'indexSource', 'indexAdj', 'finalAmount', 'notes', 'updatedAt', 'contractorAmount'],
    Payments: ['id', 'type', 'stageId', 'requestId', 'expenseId', 'date', 'amount', 'method', 'fundingSource', 'reference', 'notes', 'updatedAt'],
    ExpenseCategories: ['id', 'order', 'name', 'budget', 'updatedAt'],
    Expenses: ['id', 'categoryId', 'name', 'supplier', 'estimate', 'commitment', 'status', 'startDate', 'endDate', 'notes', 'updatedAt', 'amount'],
    Contacts: ['id', 'domain', 'company', 'role', 'name', 'phone', 'phone2', 'email', 'notes', 'updatedAt'],
    Documents: ['id', 'driveFileId', 'name', 'type', 'links', 'description', 'uploadedAt', 'webViewLink', 'mimeType', 'size'],
    Journal: ['id', 'date', 'title', 'description', 'area', 'links', 'notes', 'updatedAt'],
    Tasks: ['id', 'title', 'description', 'area', 'dueDate', 'owner', 'priority', 'status', 'notes', 'updatedAt'],
    IndexHistory: ['year', 'month', 'value', 'publishedAt', 'source', 'updatedAt'],
    Scenarios: ['id', 'name', 'y1', 'y2', 'y3', 'updatedAt', 'y4', 'y5'],
    ActivityLog: ['at', 'user', 'action', 'entity', 'entityId', 'details']
  };

  // ---------- מצב ----------
  var state = {
    token: null, tokenExp: 0, user: null,
    rootId: null, rootLink: null, sheetId: null, sheetLink: null,
    settingsRows: {}, // key -> {value, row}
    s: {},            // key -> value
    stages: [],       // ContractorStages
    requests: [], payments: [], sheetGids: {},
    cbs: null,        // data/index.json
    scenarios: [], categories: [], expenses: [], docs: [], folders: {}, journal: [], contacts: [], tasks: []
  };
  var tokenClient = null;
  var pendingToken = null;   // {resolve,reject,promise}
  var draft = null;          // טיוטת אשף / הגדרות
  var wizardStep = 1;

  // ---------- עזרים ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nowIso() { return new Date().toISOString(); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fmtDateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d)) return '—';
    var p = function (n) { return ('0' + n).slice(-2); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function show(screenId) {
    ['screen-loading', 'screen-login', 'screen-create', 'screen-config', 'screen-offline', 'screen-access', 'screen-app'].forEach(function (id) {
      $(id).hidden = id !== screenId;
    });
  }
  function loading(text) { $('loading-text').textContent = text || 'טוען…'; show('screen-loading'); }
  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, kind === 'err' ? 6000 : 3000);
  }
  function setSync(kind, text) {
    var el = $('sync-state');
    if (!el) return;
    el.className = 'sync' + (kind ? ' ' + kind : '');
    el.textContent = text;
  }
  function storeGet(k) { try { return localStorage.getItem('hmp.' + k); } catch (e) { return null; } }
  function storeSet(k, v) { try { if (v == null) localStorage.removeItem('hmp.' + k); else localStorage.setItem('hmp.' + k, v); } catch (e) { /* ignore */ } }
  function sessGet(k) { try { return sessionStorage.getItem('hmp.' + k); } catch (e) { return null; } }
  function sessSet(k, v) { try { if (v == null) sessionStorage.removeItem('hmp.' + k); else sessionStorage.setItem('hmp.' + k, v); } catch (e) { /* ignore */ } }

  // ---------- התחברות ----------
  function AuthError(msg) { this.name = 'AuthError'; this.message = msg; }
  AuthError.prototype = Object.create(Error.prototype);

  function tokenValid(marginMs) { return !!state.token && Date.now() < state.tokenExp - (marginMs == null ? 60000 : marginMs); }

  function restoreToken() {
    var raw = sessGet('token');
    if (!raw) return false;
    try {
      var t = JSON.parse(raw);
      if (t.exp > Date.now() + 60000) { state.token = t.v; state.tokenExp = t.exp; return true; }
    } catch (e) { /* ignore */ }
    sessSet('token', null);
    return false;
  }

  function initGis() {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CFG.CLIENT_ID,
      scope: SCOPES,
      callback: function (resp) {
        var p = pendingToken; pendingToken = null;
        if (!p) return;
        if (resp.error) { p.reject(new AuthError(resp.error_description || resp.error)); return; }
        if (!google.accounts.oauth2.hasGrantedAllScopes(resp, 'https://www.googleapis.com/auth/drive.file')) {
          var se = new AuthError('לא אושרה גישה ל-Google Drive.'); se.code = 'scope'; p.reject(se);
          return;
        }
        state.token = resp.access_token;
        state.tokenExp = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
        sessSet('token', JSON.stringify({ v: state.token, exp: state.tokenExp }));
        hideReconnect();
        p.resolve();
      },
      error_callback: function (err) {
        var p = pendingToken; pendingToken = null;
        if (!p) return;
        var msg = err && err.type === 'popup_closed' ? 'חלון ההתחברות נסגר.' :
          err && err.type === 'popup_failed_to_open' ? 'הדפדפן חסם את חלון ההתחברות. יש לאפשר חלונות קופצים לאתר.' :
            'ההתחברות נכשלה.';
        p.reject(new AuthError(msg));
      }
    });
  }

  // חייב להיקרא מתוך לחיצה של המשתמש
  function requestToken(forceSelect) {
    if (pendingToken) return pendingToken.promise;
    var holder = {};
    holder.promise = new Promise(function (resolve, reject) { holder.resolve = resolve; holder.reject = reject; });
    pendingToken = holder;
    var hint = storeGet('email');
    var opts = forceSelect ? { prompt: 'select_account' } : (hint ? { prompt: '', hint: hint } : { prompt: '' });
    tokenClient.requestAccessToken(opts);
    return holder.promise;
  }

  // התנתקות: יציאה מהאפליקציה בלבד. ההרשאה נשארת, ולכן בכניסה הבאה אין צורך לאשר שוב.
  function logout() {
    try { form = null; closeModal(); } catch (e) {}
    state.token = null; state.tokenExp = 0; state.user = null;
    sessSet('token', null);
    storeSet('forceSelect', '1');
    showLogin();
  }
  // ביטול הרשאות: מנתק את האפליקציה מחשבון Google לגמרי. הנתונים ב-Drive לא נמחקים.
  function revokeAccess() {
    if (!confirm('לבטל את הגישה של האפליקציה לחשבון Google שלך?\nהנתונים ב-Drive לא יימחקו. בכניסה הבאה תתבקש לאשר שוב.')) return;
    var tok = state.token;
    var done = function () {
      state.token = null; state.tokenExp = 0; state.user = null;
      sessSet('token', null); storeSet('email', null); storeSet('forceSelect', null);
      showLogin();
      toast('הגישה בוטלה', 'ok');
    };
    if (tok) { try { google.accounts.oauth2.revoke(tok, done); } catch (e) { done(); } } else done();
  }

  function showReconnect() { $('reconnect').hidden = false; setSync('err', 'החיבור פג'); }
  function hideReconnect() { var r = $('reconnect'); if (r) r.hidden = true; if (!$('screen-app').hidden) setSync('', 'מחובר'); }

  // ---------- קריאות API ----------
  function api(url, opts) {
    opts = opts || {};
    var go = function () {
      if (!tokenValid(0)) return Promise.reject(new AuthError('פג תוקף החיבור.'));
      var headers = { Authorization: 'Bearer ' + state.token };
      var body = opts.body;
      if (body && typeof body !== 'string') { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
      return fetch(url, { method: opts.method || 'GET', headers: headers, body: body }).then(function (r) {
        if (r.status === 401) { state.token = null; sessSet('token', null); throw new AuthError('פג תוקף החיבור.'); }
        if (!r.ok) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            throw new Error((j.error && j.error.message) || ('שגיאה ' + r.status));
          });
        }
        return r.status === 204 ? null : r.json();
      });
    };
    // אם חידוש חיבור באמצע — מחכים לו
    if (pendingToken) return pendingToken.promise.then(go);
    return go();
  }

  function driveList(q, fields) {
    var u = DRIVE + '/files?spaces=drive&pageSize=20&q=' + encodeURIComponent(q) +
      '&fields=' + encodeURIComponent('files(' + (fields || 'id,name,webViewLink') + ')');
    return api(u).then(function (r) { return r.files || []; });
  }
  function driveCreate(meta) { return api(DRIVE + '/files?fields=id,name,webViewLink', { method: 'POST', body: meta }); }
  function rng(sheet, range) { return encodeURIComponent("'" + sheet + "'!" + range); }

  // ---------- Sheets: קריאה וכתיבה ----------
  // טעינה בקריאה אחת (0.9.17): בפתיחת פרויקט כל הלשוניות נקראות ב-batchGet אחד, וכל loader "צורך" את החלק שלו.
  // אם הבקשה המאוחדת נכשלת — כל לשונית נקראת בנפרד, כמו קודם.
  var PRELOAD = ['Settings', 'ContractorStages', 'PaymentRequests', 'Payments', 'Expenses', 'ExpenseCategories', 'Documents', 'Journal', 'Contacts', 'Tasks', 'Scenarios', 'IndexHistory'];
  var preload = null;
  function prefetchAll() {
    preload = null;
    var q = PRELOAD.map(function (n) { return 'ranges=' + rng(n, 'A1:Z'); }).join('&');
    // אם התשובה מתעכבת מעל 6 שניות — לא מחכים, וממשיכים לקריאות נפרדות
    var timeout = new Promise(function (res) { setTimeout(function () { res(null); }, 6000); });
    return Promise.race([api(SHEETS + '/' + state.sheetId + '/values:batchGet?' + q), timeout]).then(function (r) {
      var vr = (r && r.valueRanges) || [];
      if (vr.length !== PRELOAD.length) return;
      preload = {}; PRELOAD.forEach(function (n, i) { preload[n] = vr[i].values || []; });
    }).catch(function (e) { preload = null; if (e instanceof AuthError) throw e; });
  }
  function readRows(name) {
    var pre = preload && preload[name];
    if (pre) delete preload[name]; // חד-פעמי: קריאות אחרי שמירה הולכות לרשת
    return (pre ? Promise.resolve({ values: pre }) : api(SHEETS + '/' + state.sheetId + '/values/' + rng(name, 'A1:Z'))).then(function (r) {
      var vals = r.values || [];
      var head = vals[0] || SHEETS_SCHEMA[name];
      return vals.slice(1).map(function (row, i) {
        var o = { _row: i + 2 };
        head.forEach(function (h, j) { o[h] = row[j] == null ? '' : row[j]; });
        return o;
      });
    });
  }
  function replaceRows(name, objs) {
    var head = SHEETS_SCHEMA[name];
    var base = SHEETS + '/' + state.sheetId + '/values/';
    return api(base + rng(name, 'A2:Z') + ':clear', { method: 'POST', body: {} }).then(function () {
      if (!objs.length) return null;
      var values = objs.map(function (o) { return head.map(function (h) { return o[h] == null ? '' : String(o[h]); }); });
      return api(base + rng(name, 'A2') + '?valueInputOption=RAW', { method: 'PUT', body: { values: values } });
    });
  }
  function appendRows(name, rows) {
    return api(SHEETS + '/' + state.sheetId + '/values/' + rng(name, 'A:Z') + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',
      { method: 'POST', body: { values: rows } });
  }
  function loadSettings() {
    return readRows('Settings').then(function (rows) {
      var map = {}, s = {};
      rows.forEach(function (r) { if (r.key) { map[r.key] = { value: r.value, updatedAt: r.updatedAt, row: r._row }; s[r.key] = r.value; } });
      state.settingsRows = map; state.s = s;
      return s;
    });
  }
  // שומר כמה מפתחות בבת אחת: קיימים מתעדכנים, חדשים מתווספים
  function saveSettings(obj) {
    var t = nowIso();
    return loadSettings().then(function () {
      var updates = [], appends = [];
      Object.keys(obj).forEach(function (k) {
        var v = obj[k] == null ? '' : String(obj[k]);
        var ex = state.settingsRows[k];
        if (ex) updates.push({ range: "'Settings'!A" + ex.row + ':C' + ex.row, values: [[k, v, t]] });
        else appends.push([k, v, t]);
      });
      var p = Promise.resolve();
      if (updates.length) p = p.then(function () { return api(SHEETS + '/' + state.sheetId + '/values:batchUpdate', { method: 'POST', body: { valueInputOption: 'RAW', data: updates } }); });
      if (appends.length) p = p.then(function () { return appendRows('Settings', appends); });
      return p;
    }).then(loadSettings);
  }
  function loadStages() {
    return readRows('ContractorStages').then(function (rows) {
      rows.sort(function (a, b) { return C.num(a.order) - C.num(b.order); });
      state.stages = rows.map(function (r) {
        return { id: r.id, name: r.name, pct: r.pct, month: r.month, indexExempt: r.indexExempt || 'auto', notes: r.notes || '' };
      });
      return state.stages;
    });
  }
  function saveStages(list) {
    var t = nowIso();
    var objs = list.map(function (st, i) {
      return { id: st.id || uid(), order: i + 1, name: String(st.name).trim(), pct: C.num(st.pct), month: C.num(st.month), plannedDate: '', indexExempt: st.indexExempt || 'auto', linkedPct: '', notes: st.notes || '', updatedAt: t };
    });
    return replaceRows('ContractorStages', objs).then(loadStages);
  }
  function loadRequests() { return readRows('PaymentRequests').then(function (r) { state.requests = r.filter(function (x) { return x.id; }); return state.requests; }); }
  function loadPayments() { return readRows('Payments').then(function (r) { state.payments = r.filter(function (x) { return x.id; }); return state.payments; }); }
  function upsertRow(name, obj) {
    var head = SHEETS_SCHEMA[name];
    var row = head.map(function (h) { return obj[h] == null ? '' : String(obj[h]); });
    if (obj._row) return api(SHEETS + '/' + state.sheetId + '/values/' + rng(name, 'A' + obj._row) + '?valueInputOption=RAW', { method: 'PUT', body: { values: [row] } });
    return appendRows(name, [row]);
  }
  function loadCategories() {
    return readRows('ExpenseCategories').then(function (r) {
      var rows = r.filter(function (x) { return x.id; });
      if (!rows.length && !state.s.categoriesSeeded) {
        var t = nowIso();
        return appendRows('ExpenseCategories', defOf('categories').map(function (n, i) { return ['c' + (i + 1), String(i + 1), n, '0', t]; }))
          .then(function () { return saveSettings({ categoriesSeeded: 'true' }); }).then(loadCategories);
      }
      rows.sort(function (a, b) { return C.num(a.order) - C.num(b.order); });
      state.categories = rows;
      return rows;
    });
  }
  function loadExpenses() { return readRows('Expenses').then(function (r) { state.expenses = r.filter(function (x) { return x.id; }); return state.expenses; }); }
  function loadScenarios() {
    return readRows('Scenarios').then(function (r) {
      state.scenarios = r.filter(function (x) { return x.id; }).map(function (x) { return { id: x.id, name: x.name, y1: x.y1 || '', y2: x.y2 || '', y3: x.y3 || '', y4: x.y4 || '', y5: x.y5 || '', _row: x._row }; });
      return state.scenarios;
    });
  }
  function loadGids() {
    return api(SHEETS + '/' + state.sheetId + '?fields=sheets.properties').then(function (ss) {
      var m = {}; (ss.sheets || []).forEach(function (x) { m[x.properties.title] = x.properties.sheetId; }); state.sheetGids = m; return m;
    });
  }
  function deleteRow(name, rowNum) {
    if (!rowNum) return Promise.reject(new Error('שורה לא נמצאה'));
    var p = state.sheetGids[name] != null ? Promise.resolve() : loadGids();
    return p.then(function () {
      return api(SHEETS + '/' + state.sheetId + ':batchUpdate', { method: 'POST', body: { requests: [{ deleteDimension: { range: { sheetId: state.sheetGids[name], dimension: 'ROWS', startIndex: rowNum - 1, endIndex: rowNum } } }] } });
    });
  }
  // ---------- מדד הלמ״ס ----------
  function loadCbs() {
    return fetch('data/index.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { state.cbs = j && j.series && j.series.length ? j : null; return state.cbs; })
      .catch(function () { state.cbs = null; return null; });
  }
  function cbsValue(y, m) {
    if (!state.cbs) return null;
    var f = state.cbs.series.filter(function (x) { return x.y === y && x.m === m; })[0];
    return f ? f.v : null;
  }
  function cbsLatest() { return state.cbs ? state.cbs.series[state.cbs.series.length - 1] : null; }
  // מקדם המרה מבסיס הלמ״ס הנוכחי לבסיס שבחוזה: מדד הבסיס בחוזה ÷ ערך הלמ״ס לחודש הבסיס
  function contractFactor(s) {
    s = s || state.s;
    var ym = C.ymKey(s.baseIndexMonth), bi = C.num(s.baseIndex);
    if (!ym || !(bi > 0)) return null;
    var raw = cbsValue(ym.y, ym.m);
    return raw ? bi / raw : null;
  }
  function toContract(raw, s) { var f = contractFactor(s); return f && raw != null ? Math.round(raw * f * 10000) / 10000 : null; }
  // המדד הידוע בתאריך: {y,m,raw,v} — v בבסיס החוזה (או null אם אין מקדם)
  function knownIndexAt(dateIso) {
    var km = C.knownMonthFor(dateIso); if (!km) return null;
    var raw = cbsValue(km.y, km.m);
    if (raw != null) return { y: km.y, m: km.m, raw: raw, v: toContract(raw) };
    var v = null;
    return { y: km.y, m: km.m, raw: null, v: v, pending: true };
  }
  // העתקת מדדים חדשים לגיליון IndexHistory של המשתמש (ברקע)
  function syncIndexHistory() {
    if (!state.cbs) return Promise.resolve();
    return readRows('IndexHistory').then(function (rows) {
      var have = {}; rows.forEach(function (r) { have[r.year + '-' + r.month] = 1; });
      var t = nowIso();
      var add = state.cbs.series.filter(function (x) { return !have[x.y + '-' + x.m]; }).map(function (x) { return [String(x.y), String(x.m), String(x.v), '', 'cbs', t]; });
      return add.length ? appendRows('IndexHistory', add) : null;
    }).catch(function (e) { console.warn('IndexHistory sync', e); });
  }
  // מוודא שכותרות הגיליונות מעודכנות (עמודות חדשות מתווספות בסוף)
  // כותרות: פעם אחת לכל גרסה, לכל גיליון, בכל מכשיר — כדי לא לעכב כל פתיחה
  function ensureHeadersOnce() {
    var k = 'hdr.' + state.sheetId;
    if (storeGet(k) === APP_VERSION) return Promise.resolve();
    return ensureHeaders().then(function () { storeSet(k, APP_VERSION); });
  }
  function ensureHeaders() {
    var data = Object.keys(SHEETS_SCHEMA).map(function (n) { return { range: "'" + n + "'!A1", values: [SHEETS_SCHEMA[n]] }; });
    return api(SHEETS + '/' + state.sheetId + '/values:batchUpdate', { method: 'POST', body: { valueInputOption: 'RAW', data: data } });
  }
  function logActivity(action, entity, details) {
    if (!state.sheetId) return;
    appendRows('ActivityLog', [[nowIso(), (state.user && state.user.email) || '', action, entity, '', details || '']]).catch(function () { /* לא קריטי */ });
  }
  // שמירה עם חיווי מצב
  function withSync(p, okMsg) {
    setSync('busy', 'שומר…');
    return p.then(function (r) {
      setSync('', 'נשמר');
      if (okMsg) toast(okMsg, 'ok');
      return r;
    }, function (e) {
      setSync('err', 'שמירה נכשלה');
      throw e;
    });
  }

  // ---------- פרויקט ----------
  // ---------- פרויקטים (0.9.15) ----------
  // מבנה ב-Drive: תיקייה ראשית (hmRole=main) ובה קובץ "הגדרות משתמש" (hmRole=user) ותיקייה לכל פרויקט (hmRole=root).
  // הגילוי לפי תגיות נסתרות (appProperties) בקריאה אחת — לא לפי שמות, כך שהזזה או שינוי שם ב-Drive לא שוברים כלום.
  var MAIN_NAME = 'פרויקט הבית שלי', USER_FILE = 'הגדרות משתמש – הבית שלי';
  var USER_KEYS = ['termsAccepted', 'termsVersion', 'termsAcceptedAt', 'seenVersion', 'alertsPopup'];
  var ARCH_PREFIX = 'ארכיון – ';
  function projKey() { return 'proj.' + ((state.user && state.user.email) || ''); }
  function propsOf(f) { return (f && f.appProperties) || {}; }
  function isArchived(f) { return propsOf(f).hmArchived === '1'; }
  function activeProjects() { return state.projects.filter(function (f) { return !isArchived(f); }); }
  function maxProjects() { return Math.max(1, Number(access.maxProjects) || 2); }
  function projName(f) { return propsOf(f).hmName || String(f.name || '').replace(ARCH_PREFIX, '') || 'פרויקט'; }
  function findProject() {
    var q = "(appProperties has { key='hmRole' and value='root' } or appProperties has { key='hmRole' and value='main' } or appProperties has { key='hmRole' and value='user' }) and trashed=false";
    return api(DRIVE + '/files?spaces=drive&pageSize=100&q=' + encodeURIComponent(q) + '&fields=' + encodeURIComponent('files(id,name,webViewLink,appProperties,parents,createdTime,mimeType)'))
      .then(function (r) {
        var all = r.files || [];
        var role = function (x) { return propsOf(x).hmRole; };
        state.mainId = (all.filter(function (x) { return role(x) === 'main'; })[0] || {}).id || '';
        state.userFileId = (all.filter(function (x) { return role(x) === 'user'; })[0] || {}).id || '';
        state.projects = all.filter(function (x) { return role(x) === 'root' && (!x.mimeType || x.mimeType === FOLDER_MIME); });
        var act = activeProjects();
        if (!act.length) return null;
        var want = storeGet(projKey());
        var root = act.filter(function (x) { return x.id === want; })[0] ||
          act.slice().sort(function (a, b) { return String(propsOf(b).hmOpened || b.createdTime || '').localeCompare(String(propsOf(a).hmOpened || a.createdTime || '')); })[0];
        var sid = propsOf(root).hmSheet;
        if (sid) return { root: root, sheet: { id: sid, webViewLink: 'https://docs.google.com/spreadsheets/d/' + sid + '/edit' }, fromTag: true };
        return driveList("'" + root.id + "' in parents and appProperties has { key='hmRole' and value='data' } and trashed=false")
          .then(function (files) { return { root: root, sheet: files[0] || null }; });
      });
  }
  function ensureMain() {
    if (state.mainId) return Promise.resolve(state.mainId);
    return driveCreate({ name: MAIN_NAME, mimeType: FOLDER_MIME, appProperties: { hmApp: 'hmp', hmRole: 'main' } }).then(function (f) { state.mainId = f.id; return f.id; });
  }
  function driveUpdate(id, meta, params) {
    return api(DRIVE + '/files/' + id + '?fields=id,name,appProperties,parents' + (params || ''), { method: 'PATCH', body: meta });
  }
  // ---- הגדרות משתמש (קובץ JSON קטן, נטען במקביל לנתוני הפרויקט ונשמר גם במכשיר) ----
  function uKey() { return 'u.' + ((state.user && state.user.email) || ''); }
  function loadUser() {
    try { state.u = JSON.parse(storeGet(uKey()) || '{}') || {}; } catch (e) { state.u = {}; }
    if (!state.userFileId || DEMO) return Promise.resolve();
    return api(DRIVE + '/files/' + state.userFileId + '?alt=media').then(function (j) {
      if (j && typeof j === 'object') { state.u = j; storeSet(uKey(), JSON.stringify(j)); }
    }).catch(function () { /* נשארים עם העותק שבמכשיר */ });
  }
  function uval(k) { return state.u && state.u[k] != null && state.u[k] !== '' ? state.u[k] : state.s[k]; }
  var userChain = Promise.resolve();
  function saveUser(obj) {
    Object.keys(obj).forEach(function (k) { state.u[k] = obj[k] == null ? '' : String(obj[k]); });
    storeSet(uKey(), JSON.stringify(state.u));
    if (DEMO) return Promise.resolve();
    userChain = userChain.catch(function () {}).then(function () {
      var body = JSON.stringify(state.u);
      var ensure = state.userFileId ? Promise.resolve(state.userFileId) : ensureMain().then(function (mid) {
        return driveCreate({ name: USER_FILE, mimeType: 'application/json', parents: [mid], appProperties: { hmApp: 'hmp', hmRole: 'user' } }).then(function (f) { state.userFileId = f.id; return f.id; });
      });
      return ensure.then(function (id) { return api('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', body: body }); });
    });
    return userChain;
  }
  // ---- אחרי פתיחה (ברקע): מעבר למבנה החדש, תגיות לרשימה מהירה, והעברת הגדרות משתמש ----
  function syncProjectMeta() {
    if (DEMO || !state.rootId) return Promise.resolve();
    var root = state.projects.filter(function (f) { return f.id === state.rootId; })[0] || { id: state.rootId, appProperties: {}, parents: [] };
    var p = propsOf(root), s = state.s;
    var name = String(s.projectName || p.hmName || 'פרויקט חדש').slice(0, 40);
    var meta = { appProperties: { hmName: name, hmContractor: String(s.contractor || '').slice(0, 40), hmTrack: String(s.track || ''), hmOpened: nowIso(), hmSheet: state.sheetId } };
    if (!isArchived(root) && root.name !== name) meta.name = name;
    return ensureMain().then(function (mid) {
      var move = root.parents && root.parents.length && root.parents.indexOf(mid) < 0 ? '&addParents=' + mid + '&removeParents=' + root.parents.join(',') : '';
      return driveUpdate(root.id, meta, move);
    }).then(function (f) {
      if (f) { root.appProperties = f.appProperties || meta.appProperties; root.name = f.name || root.name; root.parents = f.parents || root.parents; }
      if (state.projects.indexOf(root) < 0) state.projects.push(root);
      // הגדרות שהיו שמורות בפרויקט (גרסאות קודמות) עוברות לקובץ המשתמש — תמיד, גם אם הקובץ כבר נוצר
      // (מתקן גם משתמשים שהקובץ שלהם נוצר ב-0.9.15 לפני ההעברה, עם "מה חדש" בלבד)
      var mig = {}; USER_KEYS.forEach(function (k) { if (state.s[k] != null && state.s[k] !== '' && (state.u[k] == null || state.u[k] === '')) mig[k] = state.s[k]; });
      if (Object.keys(mig).length) return saveUser(mig);
    }).catch(function () { /* לא חוסם את העבודה */ });
  }
  function switchProject(id) {
    storeSet(projKey(), id);
    location.hash = '#/dashboard';
    location.reload();
  }
  function newProject() {
    if (activeProjects().length >= maxProjects()) { toast('הגעת למגבלה של ' + maxProjects() + ' פרויקטים פעילים. אפשר להעביר פרויקט לארכיון.', 'err'); return Promise.resolve(); }
    loading('יוצר פרויקט חדש ב-Drive…');
    return createProject().then(function (proj) { storeSet(projKey(), proj.root.id); location.hash = '#/setup'; location.reload(); }).catch(handleError);
  }
  function setArchived(f, on) {
    var nm = projName(f);
    return driveUpdate(f.id, { name: on ? ARCH_PREFIX + nm : nm, appProperties: { hmArchived: on ? '1' : null, hmName: nm } }).then(function (r) {
      f.appProperties = r.appProperties || {}; f.name = r.name;
    });
  }
  function trashProject(f) { return driveUpdate(f.id, { trashed: true }).then(function () { state.projects = state.projects.filter(function (x) { return x.id !== f.id; }); }); }
  function projectById(id) { return state.projects.filter(function (f) { return f.id === id; })[0]; }
  function projMenu() {
    if (DEMO) { toast('בהדגמה יש פרויקט אחד בלבד.', ''); return; }
    var act = activeProjects(), arch = state.projects.length - act.length, full = act.length >= maxProjects();
    form = { kind: 'proj-menu', data: {} };
    openModal('הפרויקטים שלי', '<ul class="proj-list">' + act.map(function (f) {
      var cur = f.id === state.rootId;
      return '<li><button type="button" class="proj-item' + (cur ? ' cur' : '') + '" data-action="proj-open" data-id="' + esc(f.id) + '"' + (cur ? ' disabled' : '') + '>' + icon('home', 18) +
        '<span><b>' + esc(cur ? (state.s.projectName || projName(f)) : projName(f)) + '</b>' + (propsOf(f).hmContractor ? '<small>' + esc(propsOf(f).hmContractor) + '</small>' : '') + '</span>' + (cur ? '<span class="badge ok">פתוח</span>' : '') + '</button></li>';
    }).join('') + '</ul>' +
      '<div class="modal-actions proj-menu-actions"><button type="button" class="btn btn-ghost" data-action="proj-manage">ניהול פרויקטים' + (arch ? ' (' + arch + ' בארכיון)' : '') + '</button>' +
      '<button type="button" class="btn btn-primary" data-action="proj-new"' + (full ? ' disabled title="הגעת למגבלה"' : '') + '>' + icon('plus', 16) + 'פרויקט חדש</button></div>' +
      (full ? '<p class="hint">אפשר עד ' + maxProjects() + ' פרויקטים פעילים. כדי לפתוח חדש, העבר פרויקט לארכיון.</p>' : ''));
  }
  function projectsSection() {
    if (DEMO) return '';
    var act = activeProjects(), arch = state.projects.filter(isArchived), full = act.length >= maxProjects();
    var row = function (f, archived) {
      var cur = f.id === state.rootId, p = propsOf(f);
      return '<li class="adm-row proj-row"><div><b>' + esc(cur ? (state.s.projectName || projName(f)) : projName(f)) + '</b> ' + (cur ? '<span class="badge ok">פתוח עכשיו</span>' : '') +
        '<div class="small muted">' + [p.hmContractor, p.hmTrack ? 'מסלול ' + p.hmTrack : '', f.createdTime ? 'נוצר ' + C.fmtDate(String(f.createdTime).slice(0, 10)) : '', p.hmOpened && !cur ? 'נפתח ' + C.fmtDate(String(p.hmOpened).slice(0, 10)) : ''].filter(Boolean).map(esc).join(' · ') + '</div></div><div class="row">' +
        (archived ? '<button type="button" class="btn btn-secondary btn-sm" data-action="proj-restore" data-id="' + esc(f.id) + '"' + (full ? ' disabled title="הגעת למגבלה"' : '') + '>שחזור</button>' +
          (f.webViewLink ? '<a class="btn btn-ghost btn-sm" href="' + esc(f.webViewLink) + '" target="_blank" rel="noopener">ב-Drive</a>' : '')
          : (cur ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-action="proj-open" data-id="' + esc(f.id) + '">פתיחה</button>') +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="proj-archive" data-id="' + esc(f.id) + '">לארכיון</button>') +
        '<button type="button" class="icon-btn" title="מחיקה" data-action="proj-delete" data-id="' + esc(f.id) + '">' + icon('trash', 16) + '</button></div></li>';
    };
    return '<section class="card" id="sec-projects"><div class="adm-head"><h2>פרויקטים</h2><button type="button" class="btn btn-primary btn-sm" data-action="proj-new"' + (full ? ' disabled' : '') + '>' + icon('plus', 16) + 'פרויקט חדש</button></div>' +
      '<p class="hint">' + act.length + ' מתוך ' + maxProjects() + ' פרויקטים פעילים. פרויקט בארכיון לא נספר. מחיקה מעבירה לסל של Drive (אפשר לשחזר משם 30 יום).</p>' +
      '<ul class="adm-list">' + act.map(function (f) { return row(f, false); }).join('') + '</ul>' +
      (arch.length ? '<h3>ארכיון</h3><ul class="adm-list">' + arch.map(function (f) { return row(f, true); }).join('') + '</ul>' : '') +
      '<div class="danger-zone"><b>איפוס הפרויקט הנוכחי</b><p class="small muted">מתחילים מחדש עם פרויקט ריק והאשף. הנתונים הנוכחיים נשמרים בארכיון או עוברים לסל.</p><button type="button" class="btn btn-danger btn-sm" data-action="proj-reset">איפוס…</button></div></section>';
  }
  function confirmTyped(title, html, word, action, extra) {
    form = { kind: 'proj-confirm', data: extra || {} };
    openModal(title, html + '<div class="field wide"><label for="pc-word">לאישור, הקלד/י <b>' + word + '</b></label><input id="pc-word" autocomplete="off"></div><div class="error-box" id="m-err" hidden></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-danger" data-action="' + action + '" data-word="' + word + '">אישור</button></div>');
  }
  function onProjAction(name, btn) {
    var id = btn.getAttribute('data-id'), f = id ? projectById(id) : null;
    switch (name) {
      case 'proj-menu': projMenu(); return;
      case 'proj-manage': closeModal(); location.hash = '#/settings'; setTimeout(function () { var el = $('sec-projects'); if (el) el.scrollIntoView({ block: 'start' }); }, 150); return;
      case 'proj-open': closeModal(); loading('פותח את הפרויקט…'); switchProject(id); return;
      case 'proj-new': closeModal(); newProject(); return;
      case 'proj-archive':
        if (!f || !confirm('להעביר את "' + projName(f) + '" לארכיון?\nהנתונים נשארים ב-Drive, ואפשר לשחזר בכל עת.')) return;
        withSync(setArchived(f, true), 'הועבר לארכיון').then(function () { if (f.id === state.rootId) { storeSet(projKey(), null); location.reload(); } else rerender(); }).catch(handleError); return;
      case 'proj-restore':
        if (!f) return;
        if (activeProjects().length >= maxProjects()) { toast('הגעת למגבלה של ' + maxProjects() + ' פרויקטים פעילים.', 'err'); return; }
        withSync(setArchived(f, false), 'הפרויקט שוחזר').then(rerender).catch(handleError); return;
      case 'proj-delete':
        if (!f) return;
        confirmTyped('מחיקת פרויקט', '<p>הפרויקט <b>' + esc(f.id === state.rootId ? (state.s.projectName || projName(f)) : projName(f)) + '</b> יעבור לסל של Google Drive, כולל כל המסמכים שבו. אפשר לשחזר אותו משם עד 30 יום.</p>', 'מחק', 'proj-delete-ok', { id: id }); return;
      case 'proj-delete-ok':
        if ($('pc-word').value.trim() !== btn.getAttribute('data-word')) { showErrors('m-err', ['המילה לא תואמת']); return; }
        f = projectById(form.data.id); closeModal(); if (!f) return;
        withSync(trashProject(f), 'הפרויקט הועבר לסל').then(function () { if (f.id === state.rootId) { storeSet(projKey(), null); location.reload(); } else rerender(); }).catch(handleError); return;
      case 'proj-reset':
        confirmTyped('איפוס הפרויקט הנוכחי', '<p>ייפתח פרויקט ריק חדש עם האשף. מה לעשות בנתונים הנוכחיים?</p>' +
          '<label class="sim-check"><input type="radio" name="pr-mode" value="archive" checked> לשמור עותק בארכיון (מומלץ)</label>' +
          '<label class="sim-check"><input type="radio" name="pr-mode" value="trash"> להעביר לסל של Drive</label>', 'אפס', 'proj-reset-ok'); return;
      case 'proj-reset-ok':
        if ($('pc-word').value.trim() !== btn.getAttribute('data-word')) { showErrors('m-err', ['המילה לא תואמת']); return; }
        var mode = (document.querySelector('input[name=pr-mode]:checked') || {}).value, cur = projectById(state.rootId) || { id: state.rootId, appProperties: {} };
        closeModal(); loading('מאפס…');
        (mode === 'trash' ? trashProject(cur) : setArchived(cur, true))
          .then(function () { state.projects = state.projects.filter(function (x) { return x.id !== cur.id || mode !== 'trash'; }); return createProject(); })
          .then(function (proj) { storeSet(projKey(), proj.root.id); location.hash = '#/setup'; location.reload(); })
          .catch(function (e) { handleError(e); location.reload(); });
        return;
    }
  }
  function createProject() {
    var root;
    return ensureMain().then(function (mid) { return driveCreate({ name: 'פרויקט חדש', mimeType: FOLDER_MIME, parents: [mid], appProperties: { hmApp: 'hmp', hmRole: 'root' } }); })
      .then(function (r) {
        root = r; r.parents = [state.mainId]; r.appProperties = { hmApp: 'hmp', hmRole: 'root' }; state.projects.push(r);
        return SUBFOLDERS.reduce(function (p, name, i) {
          return p.then(function () { return driveCreate({ name: name, mimeType: FOLDER_MIME, parents: [root.id], appProperties: { hmApp: 'hmp', hmRole: 'sub' + (i + 1) } }); });
        }, Promise.resolve());
      })
      .then(function () { return createDataSheet(root.id); })
      .then(function (sheet) { return { root: root, sheet: sheet }; });
  }
  function createDataSheet(rootId) {
    var file;
    return driveCreate({ name: DATA_NAME, mimeType: SHEET_MIME, parents: [rootId], appProperties: { hmApp: 'hmp', hmRole: 'data' } })
      .then(function (f) { file = f; return api(SHEETS + '/' + f.id + '?fields=sheets.properties'); })
      .then(function (ss) {
        var firstId = ss.sheets[0].properties.sheetId;
        var names = Object.keys(SHEETS_SCHEMA);
        var requests = [{ updateSheetProperties: { properties: { sheetId: firstId, title: names[0], rightToLeft: true, gridProperties: { frozenRowCount: 1 } }, fields: 'title,rightToLeft,gridProperties.frozenRowCount' } }];
        names.slice(1).forEach(function (n) { requests.push({ addSheet: { properties: { title: n, rightToLeft: true, gridProperties: { frozenRowCount: 1 } } } }); });
        return api(SHEETS + '/' + file.id + ':batchUpdate', { method: 'POST', body: { requests: requests } });
      })
      .then(function () {
        var t = nowIso();
        var data = Object.keys(SHEETS_SCHEMA).map(function (n) { return { range: "'" + n + "'!A1", values: [SHEETS_SCHEMA[n]] }; });
        data.push({ range: "'Settings'!A2", values: [['schemaVersion', String(SCHEMA_VERSION), t], ['createdAt', t, t], ['setupComplete', 'false', t]] });
        return api(SHEETS + '/' + file.id + '/values:batchUpdate', { method: 'POST', body: { valueInputOption: 'RAW', data: data } });
      })
      .then(function () { return file; });
  }

  // ---------- זרימת כניסה ----------
  function termsOkHere() { return storeGet('terms') === TERMS_VERSION; }
  function showLogin() {
    $('terms-box').hidden = termsOkHere();
    var email = storeGet('email');
    var force = storeGet('forceSelect');
    $('btn-login').textContent = email && !force ? 'המשך' : 'התחבר עם Google';
    $('login-hint').textContent = email && !force ? 'כניסה בתור ' + email : '';
    show('screen-login');
  }
  function fetchUser() {
    return api('https://www.googleapis.com/oauth2/v3/userinfo').then(function (u) {
      state.user = u;
      if (u.email && !DEMO) storeSet('email', u.email);
      return u;
    });
  }
  function afterAuth() {
    loading('מחפש את הפרויקט שלך ב-Drive…');
    return fetchUser()
      .then(function () { return Promise.all([checkAccess(), findProject()]); })
      .then(function (res) {
        applyAccess(res[0]);
        if (!access.allowed) { showAccessScreen(); return; }
        var proj = res[1];
        if (!proj && access.role === 'admin') return enterNoProject();
        if (!proj) {
          $('create-name').textContent = state.user && state.user.given_name ? ', ' + state.user.given_name : '';
          show('screen-create');
          return;
        }
        if (!proj.sheet) {
          loading('משחזר את קובץ הנתונים…');
          return createDataSheet(proj.root.id).then(function (sheet) { return openProject({ root: proj.root, sheet: sheet }); });
        }
        return openProject(proj);
      })
      .catch(handleError);
  }
  function openProject(proj, goSetup) {
    state.rootId = proj.root.id; state.rootLink = proj.root.webViewLink;
    state.sheetId = proj.sheet.id; state.sheetLink = proj.sheet.webViewLink;
    loading('טוען נתונים…');
    var t0 = Date.now();
    return ensureHeadersOnce().then(prefetchAll).then(function () { return Promise.all([loadUser(), loadSettings(), loadStages(), loadRequests(), loadPayments(), loadCbs(), loadScenarios(), loadExpenses(), loadDocs(), loadJournal(), loadContacts(), loadTasks()]); }).then(loadCategories).then(function () {
      state.loadMs = Date.now() - t0;
      syncIndexHistory(); preload = null;
      show('screen-app');
      renderUser();
      setSync('', 'מחובר');
      logEvent(goSetup ? 'signup' : 'login');
      var termsAsked = ensureTermsRecorded();
      if (goSetup || !isSetup()) { startWizard(); location.hash = '#/setup'; }
      route();
      if (!termsAsked) { maybeShowWhatsNew(); maybeShowAlerts(); }
      setTimeout(syncProjectMeta, 1500);
    });
  }
  function isSetup() { return state.s.setupComplete === 'true'; }
  // אישור תנאים: נשמר פעם אחת בגיליון של המשתמש (ובגיליון המשתמשים של המנהל)
  function ensureTermsRecorded() {
    if (DEMO) return false;
    if (uval('termsVersion') === TERMS_VERSION) { storeSet('terms', TERMS_VERSION); return false; }
    if (termsOkHere()) { recordTerms(storeGet('termsAt') || nowIso()); return false; }
    openModal('אישור תנאים', '<p>לפני שממשיכים, צריך לאשר את המסמכים האלה פעם אחת:</p>' +
      '<label class="terms-check"><input type="checkbox" id="terms-ok2"><span>קראתי והבנתי את <a href="privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a> ואת <a href="terms.html" target="_blank" rel="noopener">תנאי השימוש והגבלת האחריות</a>, ואני מסכים/ה להם.</span></label>' +
      '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="logout">יציאה</button><button type="button" class="btn btn-primary" data-action="accept-terms">אישור והמשך</button></div>');
    form = { kind: 'terms', data: {} };
    var x = document.querySelector('#modal .modal-head .icon-btn'); if (x) x.hidden = true;
    return true;
  }
  // ---------- מה חדש ----------
  function verCmp(a, b) {
    var x = String(a || '0').split('.'), y = String(b || '0').split('.');
    for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0); if (d) return d; }
    return 0;
  }
  // משתמש ותיק בלי סימון — ראה עד 0.9.9 (הגרסה שלפני שהחלון נוסף)
  function seenKey() { return 'seenVersion.' + ((state.user && state.user.email) || ''); }
  function seenVersion() { return uval('seenVersion') || storeGet(seenKey()) || '0.9.9'; }
  function markSeen() {
    storeSet(seenKey(), APP_VERSION);
    if (uval('seenVersion') !== APP_VERSION) saveUser({ seenVersion: APP_VERSION }).catch(function () {});
  }
  function maybeShowWhatsNew() {
    if (DEMO || !isSetup()) return; // משתמש חדש מסומן בסיום האשף
    var seen = seenVersion();
    var list = WHATS_NEW.filter(function (w) { return verCmp(w.v, seen) > 0 && verCmp(w.v, APP_VERSION) <= 0; });
    if (!list.length) { if (verCmp(seen, APP_VERSION) < 0) markSeen(); return; }
    if ($('modal').open) return;
    openModal(list.length > 1 ? 'מה חדש מאז הביקור הקודם' : 'מה חדש בגרסה ' + list[0].v,
      '<div class="whatsnew">' + list.map(function (w) {
        return '<section><div class="wn-head"><span class="badge info num">גרסה ' + esc(w.v) + '</span></div><ul>' +
          w.items.map(function (t) { return '<li>' + icon('check', 18) + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul></section>';
      }).join('') + '</div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-action="modal-close">מעולה, הבנתי</button></div>');
    markSeen();
  }
  function recordTerms(at) {
    storeSet('terms', TERMS_VERSION);
    saveUser({ termsAccepted: 'true', termsVersion: TERMS_VERSION, termsAcceptedAt: at }).catch(function () {});
    logEvent('terms');
  }
  // ---------- יומן כניסות למנהל המערכת (אופציונלי: LOG_URL ב-config.js) ----------
  // נשלח רק: סוג אירוע, מייל, שם, סוג מכשיר, גרסה ומסלול. נתוני הפרויקט עצמם לא נשלחים.
  function logEvent(kind) {
    try {
      var url = CFG.LOG_URL;
      if (!logUrlOk() || !state.user || !state.user.email) return;
      if (kind === 'login' && sessionStorage.getItem('hmp.logged') === state.user.email) return;
      sessionStorage.setItem('hmp.logged', state.user.email);
      var body = JSON.stringify({
        event: kind, email: state.user.email, name: state.user.name || '',
        device: deviceLabel(),
        version: APP_VERSION, track: kind === 'signup' ? '' : String(state.s.track || ''), projects: state.projects ? activeProjects().length : '', ref: kind === 'signup' ? (storeGet('ref') || '') : '',
        terms: kind === 'terms' ? TERMS_VERSION : (state.s.termsVersion || ''), termsAt: kind === 'terms' ? nowIso() : (state.s.termsAcceptedAt || '')
      });
      postLog(body);
    } catch (e) { /* לעולם לא חוסם את האפליקציה */ }
  }
  function logUrlOk() { return !!CFG.LOG_URL && /^https:\/\/script\.google(usercontent)?\.com\//.test(CFG.LOG_URL); }
  function postLog(body) { return fetch(CFG.LOG_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: true }); }
  function deviceLabel() {
    var mobile = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return (mobile ? 'נייד' : 'מחשב') + (isStandalone() ? ' · אפליקציה' : '');
  }

  // ---------- הרשאות גישה (0.9.12) ----------
  // בכל כניסה שואלים את Apps Script (עם אסימון Google מאומת) אם המשתמש מורשה, ואילו לשוניות/באנר פעילים.
  // נתוני הפרויקט לעולם לא נשלחים. אם הסקריפט לא עונה — אישור שמור במכשיר עד cacheDays ימים.
  var access = { allowed: true, mode: 1, features: {}, banner: null, isOwner: false, role: 'user', maxProjects: 2 };
  var ACCESS_MSG = {
    'not-approved': 'הגישה לאפליקציה פתוחה כרגע רק למשתמשים מאושרים.',
    'admins-only': 'הגישה לאפליקציה פתוחה כרגע רק למנהלים.',
    'group-closed': 'הגישה לאפליקציה סגורה כרגע לקבוצה שלך.',
    disabled: 'החשבון שלך הושבת על ידי מנהל המערכת.',
    maintenance: 'האפליקציה בתחזוקה. נחזור בקרוב — הנתונים שלך שמורים ב-Drive שלך.',
    unavailable: 'לא ניתן לבדוק הרשאת גישה כרגע. בדוק את החיבור ונסה שוב בעוד כמה דקות.'
  };
  function captureRef() {
    try { var m = /[?&]ref=([A-Za-z0-9]{4,12})/.exec(location.search); if (m) storeSet('ref', m[1].toUpperCase()); } catch (e) { /* ignore */ }
  }
  function secureCall(payload, ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : null;
    payload.token = state.token; payload.version = APP_VERSION;
    return fetch(CFG.LOG_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(timer); try { return JSON.parse(t); } catch (e) { return { legacy: true }; } },
        function (e) { clearTimeout(timer); throw e; });
  }
  function accessKey() { return 'access.' + ((state.user && state.user.email) || ''); }
  function openAccess(extra) { var a = { allowed: true, mode: 1, features: {}, banner: null, isOwner: false, role: 'user' }; for (var k in extra) a[k] = extra[k]; return a; }
  function checkAccess() {
    if (DEMO || !logUrlOk()) return Promise.resolve(openAccess({ local: true }));
    return secureCall({ event: 'access', ref: storeGet('ref') || '' }).then(function (j) {
      if (j.legacy) return openAccess({ legacy: true }); // סקריפט ישן (לפני 0.9.12) — הכול פתוח
      if (!j.ok) throw new Error(j.error || 'access');
      storeSet('accessMode', String(j.mode));
      if (j.allowed) storeSet(accessKey(), JSON.stringify({ a: j, at: Date.now() })); else storeSet(accessKey(), null);
      return j;
    }).catch(function () {
      var c = null; try { c = JSON.parse(storeGet(accessKey()) || 'null'); } catch (e) { c = null; }
      if (c && c.a && c.a.allowed && Date.now() - c.at < (Number(c.a.cacheDays) || 7) * 86400000) { c.a.cached = true; return c.a; }
      var lm = storeGet('accessMode');
      if (!lm || lm === '1') return openAccess({ cached: true });
      return { allowed: false, reason: 'unavailable', mode: Number(lm) };
    });
  }
  function featureOn(id) { return !(access.features && access.features[id] === false); }
  function routeVisible(r) {
    if (r.mgr) return access.role === 'admin';
    if (r.admin) return !!access.isOwner;
    if (state.noProject) return r.id === 'more' || r.id === 'info';
    return featureOn(r.id) || access.isOwner;
  }
  function applyAccess(a) {
    access = a || openAccess({});
    buildNav();
    renderBanner();
  }
  function renderBanner() {
    var el = $('sys-banner'), b = access.banner;
    if (!el) return;
    if (!b || !b.text || (b.dismissible && storeGet('bannerOff') === b.id)) { el.hidden = true; el.innerHTML = ''; return; }
    el.className = 'sys-banner ' + (b.type === 'warn' ? 'warn' : 'info');
    el.innerHTML = '<span>' + esc(b.text) + '</span>' + (b.dismissible ? '<button type="button" class="icon-btn" data-action="banner-close" aria-label="סגירה">' + icon('x', 16) + '</button>' : '');
    el.hidden = false;
  }
  function showAccessScreen() {
    var a = access, u = state.user || {}, canRequest = /^(not-approved|admins-only|group-closed)$/.test(a.reason);
    var body = '<h1>' + (a.reason === 'maintenance' ? 'האפליקציה בתחזוקה' : 'אין גישה כרגע') + '</h1>' +
      '<p class="muted">' + esc(ACCESS_MSG[a.reason] || ACCESS_MSG.unavailable) + '</p>';
    if (canRequest && a.request === 'pending') body += '<div class="notice ok">הבקשה שלך התקבלה וממתינה לאישור. תקבל/י מייל כשהיא תאושר.</div>';
    else if (canRequest) {
      body += '<div class="fields access-form">' +
        '<div class="field wide"><label for="ar-name">שם</label><input id="ar-name" value="' + esc(u.name || '') + '" maxlength="80"></div>' +
        '<div class="field wide"><label for="ar-ref">מי הפנה אותך? (לא חובה)</label><input id="ar-ref" maxlength="120" placeholder="שם או מייל"></div>' +
        '<div class="field wide"><label for="ar-note">הערה (לא חובה)</label><textarea id="ar-note" rows="2" maxlength="500"></textarea></div></div>' +
        '<button type="button" class="btn btn-primary btn-lg" data-action="access-request">שליחת בקשת גישה</button>';
    }
    if (a.reason === 'disabled' && CFG.CONTACT_EMAIL) body += '<p class="small">לפרטים: <a href="mailto:' + esc(CFG.CONTACT_EMAIL) + '">' + esc(CFG.CONTACT_EMAIL) + '</a></p>';
    body += '<div class="row access-actions"><button type="button" class="btn btn-secondary" data-action="access-retry">נסה שוב</button>' +
      '<button type="button" class="btn btn-ghost" data-action="logout">כניסה בחשבון אחר</button></div>' +
      '<p class="small muted">מחובר/ת בתור ' + esc(u.email || '') + ' · <a href="index.html?demo=1">נסו את ההדגמה</a></p>';
    $('access-body').innerHTML = body;
    show('screen-access');
  }
  function sendAccessRequest(btn) {
    btn.disabled = true;
    secureCall({ event: 'request', name: $('ar-name').value.trim(), referrer: $('ar-ref').value.trim(), note: $('ar-note').value.trim(), ref: storeGet('ref') || '' })
      .then(function (j) { if (!j.ok) throw new Error(); access.request = 'pending'; showAccessScreen(); toast('הבקשה נשלחה', 'ok'); })
      .catch(function () { btn.disabled = false; toast('השליחה נכשלה. נסה שוב.', 'err'); });
  }

  // ---------- ברירות מחדל לפרויקטים חדשים (0.9.13) ----------
  // הבעלים יכול לשנות אותן במסך הניהול; מגיעות עם בדיקת הגישה. בלי סקריפט — ברירות המחדל שבקוד.
  var TRACK_FIELDS = [['exemptPct', 'פטור מהצמדה (מסלול 1)', '%'], ['linkedPct', 'חלק צמוד (מסלול 1)', '%'], ['fixSurcharge', 'תוספת קיבוע (מסלול 2)', '%'], ['t3Surcharge', 'תוספת מוקדם / במסירה (מסלול 3)', '%']];
  function factoryDefault(k) {
    if (k === 'categories') return C.DEFAULT_CATEGORIES;
    if (k === 'journalAreas') return JOURNAL_AREAS;
    if (k === 'scenarios') return C.DEFAULT_SCENARIOS.map(function (x) { return { id: x.id, name: x.name, y1: x.y1, y2: x.y2, y3: x.y3, y4: '', y5: '' }; });
    if (k === 'stages') return C.DEFAULT_STAGES;
    if (k === 't3') return C.DEFAULT_T3;
    if (k === 'track') { var o = {}; TRACK_FIELDS.forEach(function (f) { o[f[0]] = C.num(C.DEFAULT_SETTINGS[f[0]]); }); return o; }
    return null;
  }
  function customDefaults() { return (access && access.defaults) || {}; }
  function defOf(k) { var v = customDefaults()[k]; return clone(v != null ? v : factoryDefault(k)); }

  // ---------- מסך ניהול (בעלים בלבד) ----------
  var adm = { data: null, loading: false, err: '', q: '', filter: 'all', busy: false };
  var MODE_INFO = [
    [1, 'פתוח', 'כל מי שנכנס עם Google יכול להשתמש (ברירת מחדל).'],
    [2, 'מיילים מאושרים', 'רק משתמשים שסומנו "מאושר". אחרים רואים טופס בקשת גישה.'],
    [3, 'מנהלים בלבד', 'רק משתמשים בתפקיד מנהל שהמתג "פעיל" שלהם דולק.'],
    [4, 'מנהלים ומשתמשיהם', 'מנהלים, ומשתמשים של קבוצות פתוחות (לפי מנהל, כולל "כללי").'],
    [5, 'תחזוקה', 'רק את/ה. כל השאר רואים הודעת תחזוקה.']
  ];
  var FEATURE_LIST = [['tasks', 'משימות'], ['journal', 'יומן תיעוד'], ['contacts', 'אנשי קשר'], ['documents', 'מסמכים'], ['reports', 'דוחות וייצוא'], ['calculator', 'מחשבון מדד'], ['simulation', 'סימולציות']];
  var ROLE_LABEL = { user: 'משתמש', admin: 'מנהל', contractor: 'קבלן' };
  function adminLoad() {
    adm.loading = true; adm.err = '';
    return secureCall({ event: 'admin', op: 'get' }, 25000).then(function (j) {
      if (j.legacy) throw new Error('הסקריפט בגיליון הניהול עדיין בגרסה ישנה. יש לעדכן את Code.gs ולפרסם גרסה חדשה.');
      if (!j.ok) throw new Error(j.error === 'auth' ? 'האימות מול Google נכשל. בדוק שה-CLIENT_ID ב-Code.gs זהה לזה שב-config.js.' : 'אין הרשאה');
      adm.data = j; adm.at = nowIso();
      // הבעלים רואה מיד את השפעת השינוי (לשוניות כבויות, באנר)
      access.features = j.features || {}; access.banner = j.cfg && j.cfg.banner; access.mode = j.cfg && j.cfg.mode;
      buildNav(); renderBanner();
    }).catch(function (e) { adm.err = e.name === 'AbortError' ? 'הסקריפט לא הגיב. נסה שוב.' : (e.message || 'שגיאה'); })
      .then(function () { adm.loading = false; if (currentRoute().id === 'admin') rerender(); });
  }
  function adminOp(payload, okMsg) {
    if (adm.busy) return Promise.resolve();
    adm.busy = true; setSync('busy', 'שומר…');
    payload.event = 'admin';
    return secureCall(payload, 25000).then(function (j) {
      if (!j.ok) throw new Error({ exists: 'המייל כבר ברשימה', email: 'מייל לא תקין', mail: 'שליחת המייל נכשלה', missing: 'לא נמצא' }[j.error] || 'הפעולה נכשלה');
      if (okMsg) toast(okMsg, 'ok');
      return adminLoad();
    }).catch(function (e) { toast(e.message || 'הפעולה נכשלה', 'err'); if (currentRoute().id === 'admin') rerender(); })
      .then(function () { adm.busy = false; setSync('', 'מחובר'); });
  }
  function admSwitch(attrs, on, label) {
    return '<label class="adm-switch"><input type="checkbox" ' + attrs + (on ? ' checked' : '') + '><span class="adm-track"></span>' + (label ? '<span>' + label + '</span>' : '') + '</label>';
  }
  function adminView() {
    if (!access.isOwner) return '<section class="card"><p>אין הרשאה.</p></section>';
    if (!adm.data && !adm.loading && !adm.err) adminLoad();
    if (adm.err) return '<section class="card"><div class="error-box">' + esc(adm.err) + '</div><div class="row"><button type="button" class="btn btn-secondary" data-action="adm-reload">נסה שוב</button></div></section>';
    if (!adm.data) return '<section class="card"><p class="muted">טוען נתוני ניהול…</p></section>';
    var d = adm.data, cfg = d.cfg, admins = d.users.filter(function (u) { return u.role === 'admin'; });
    var pend = d.requests.filter(function (q) { return q.status === 'pending'; });
    // מצב גישה
    var h = '<div class="row between adm-top"><span class="muted small">נתונים נכון ל-' + fmtDateTime(adm.at) + '</span><button type="button" class="btn btn-ghost btn-sm" data-action="adm-reload">רענון</button></div>' +
      '<section class="card adm-sec"><h2>מצב גישה</h2><div class="adm-modes">' + MODE_INFO.map(function (m) {
      return '<label class="adm-mode' + (cfg.mode === m[0] ? ' on' : '') + '"><input type="radio" name="adm-mode" data-adm="mode" value="' + m[0] + '"' + (cfg.mode === m[0] ? ' checked' : '') + '>' +
        '<span><b>' + m[0] + ' · ' + m[1] + '</b><small>' + m[2] + '</small></span></label>';
    }).join('') + '</div>';
    if (cfg.mode === 4) {
      h += '<h3>קבוצות פתוחות</h3><div class="adm-toggles">' + admSwitch('data-adm="group" data-key="general"', !!d.groups.general, 'כללי — משתמשים בלי מנהל') +
        admins.map(function (a) { return admSwitch('data-adm="group" data-key="' + esc(a.email) + '"', !!d.groups[a.email], 'הקבוצה של ' + esc(a.name || a.email)); }).join('') + '</div>';
    }
    if (cfg.mode === 3) h += '<p class="hint">מנהל נכנס רק כשהמתג "פעיל" שלו דולק (בטבלת המשתמשים למטה).</p>';
    h += '<div class="adm-inline"><label for="adm-cache">זמן אישור שמור במכשיר כשהסקריפט לא זמין</label><input id="adm-cache" type="number" min="1" max="30" value="' + cfg.cacheDays + '"> ימים ' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="adm-cache">שמירה</button></div>' +
      '<div class="adm-inline"><label for="adm-maxp">מספר פרויקטים פעילים לכל משתמש</label><input id="adm-maxp" type="number" min="1" max="20" value="' + (cfg.maxProjects || 2) + '"> ' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="adm-maxp">שמירה</button></div>' +
      '<div class="adm-inline"><label for="adm-mginv">הזמנות במייל ביום לכל מנהל</label><input id="adm-mginv" type="number" min="0" max="50" value="' + (d.mgrInvites != null ? d.mgrInvites : 10) + '"> ' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="adm-mginv">שמירה</button></div></section>';
    // בקשות
    h += '<section class="card adm-sec"><h2>בקשות גישה' + (pend.length ? ' <span class="badge warn num">' + pend.length + '</span>' : '') + '</h2>' +
      (pend.length ? '<ul class="adm-list">' + pend.map(function (q) {
        var mgr = q.ref ? (admins.filter(function (a) { return String(a.ref).toUpperCase() === String(q.ref).toUpperCase(); })[0] || {}) : {};
        return '<li class="adm-row"><div><b>' + esc(q.name || q.email) + '</b> <span class="muted small">' + esc(q.email) + '</span>' +
          '<div class="small muted">' + fmtDateTime(q.at) + (q.referrer ? ' · הפנה: ' + esc(q.referrer) : '') + (mgr.email ? ' · דרך הקישור של ' + esc(mgr.name || mgr.email) : '') + '</div>' +
          (q.note ? '<div class="small">' + esc(q.note) + '</div>' : '') + '</div>' +
          '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-action="adm-decide" data-email="' + esc(q.email) + '" data-ok="1">אישור</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="adm-decide" data-email="' + esc(q.email) + '" data-ok="">דחייה</button></div></li>';
      }).join('') + '</ul>' : '<p class="muted small">אין בקשות ממתינות.</p>') +
      (d.requests.length > pend.length ? '<details class="small"><summary>טופלו (' + (d.requests.length - pend.length) + ')</summary><ul class="adm-hist">' + d.requests.filter(function (q) { return q.status !== 'pending'; }).slice(0, 30).map(function (q) {
        return '<li>' + esc(q.email) + ' · ' + (q.status === 'approved' ? 'אושר' : 'נדחה') + ' · ' + fmtDateTime(q.doneAt) + '</li>';
      }).join('') + '</ul></details>' : '') + '</section>';
    // משתמשים
    var q = adm.q.toLowerCase(), list = d.users.filter(function (u) {
      if (q && (String(u.name) + ' ' + u.email).toLowerCase().indexOf(q) < 0) return false;
      if (adm.mgr && userGroup(u) !== adm.mgr) return false;
      if (adm.filter === 'admins') return u.role === 'admin';
      if (adm.filter === 'blocked') return !u.active;
      if (adm.filter === 'unapproved') return !u.approved;
      return true;
    });
    var mgrOpts = function (cur, self) {
      return '<option value="">כללי</option>' + admins.filter(function (a) { return a.email !== self; }).map(function (a) { return '<option value="' + esc(a.email) + '"' + (a.email === cur ? ' selected' : '') + '>' + esc(a.name || a.email) + '</option>'; }).join('');
    };
    var base = (d.appUrl || '').replace(/\/$/, '') + '/';
    h += '<section class="card adm-sec"><div class="adm-head"><h2>משתמשים <span class="muted small">(' + d.users.length + ')</span></h2>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="adm-add">' + icon('plus', 16) + 'הוספת משתמש</button></div>' +
      '<div class="adm-filters"><input type="search" id="adm-q" placeholder="חיפוש שם או מייל" value="' + esc(adm.q) + '">' +
      '<select id="adm-mgr" aria-label="לפי מנהל"><option value="">כל המנהלים</option><option value="general"' + (adm.mgr === 'general' ? ' selected' : '') + '>כללי (בלי מנהל)</option>' +
      admins.map(function (a) { return '<option value="' + esc(a.email) + '"' + (adm.mgr === a.email ? ' selected' : '') + '>הקבוצה של ' + esc(a.name || a.email) + '</option>'; }).join('') + '</select>' +
      '<select id="adm-filter">' + [['all', 'כולם'], ['admins', 'מנהלים'], ['blocked', 'מושבתים'], ['unapproved', 'לא מאושרים']].map(function (o) { return '<option value="' + o[0] + '"' + (adm.filter === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '<ul class="adm-users">' + (list.length ? list.map(function (u) {
        var e = esc(u.email);
        return '<li class="adm-user' + (u.active ? '' : ' off') + '"><div class="adm-u-main"><b>' + esc(u.name || '—') + '</b> <span class="muted small">' + e + '</span>' +
          '<div class="small muted">' + (u.registered ? 'נרשם ' + fmtDateTime(u.registered).split(' ')[0] : 'טרם נרשם') + (u.last ? ' · פעילות ' + fmtDateTime(u.last) : '') + (u.count ? ' · ' + u.count + ' כניסות' : '') + (u.device ? ' · ' + esc(u.device) : '') + (u.projects !== '' && u.projects != null ? ' · ' + u.projects + ' פרויקטים' : '') + '</div>' +
          (u.role === 'admin' ? '<div class="small"><button type="button" class="link-btn" data-action="adm-mgr-pick" data-key="' + e + '">' + d.users.filter(function (x) { return x.role !== 'admin' && x.manager === u.email; }).length + ' משתמשים בקבוצה ←</button></div>' : '') +
          (u.note ? '<div class="small">' + esc(u.note) + '</div>' : '') +
          (u.role === 'admin' && u.ref ? '<div class="small adm-ref">קישור הזמנה: <code dir="ltr">' + esc(base + '?ref=' + u.ref) + '</code> <button type="button" class="link-btn" data-action="adm-copy" data-text="' + esc(base + '?ref=' + u.ref) + '">העתקה</button></div>' : '') + '</div>' +
          (u.email === d.owner ? '<div class="adm-u-ctl"><span class="badge ok">בעלים · תמיד מורשה</span></div></li>' : '<div class="adm-u-ctl">' +
          '<label class="adm-sel">תפקיד<select data-adm="role" data-email="' + e + '">' + ['user', 'admin', 'contractor'].map(function (r) { return '<option value="' + r + '"' + (u.role === r ? ' selected' : '') + '>' + ROLE_LABEL[r] + '</option>'; }).join('') + '</select></label>' +
          (u.role !== 'admin' ? '<label class="adm-sel">מנהל<select data-adm="manager" data-email="' + e + '">' + mgrOpts(u.manager, u.email) + '</select></label>' : '') +
          admSwitch('data-adm="active" data-email="' + e + '"', u.active, 'פעיל') + admSwitch('data-adm="approved" data-email="' + e + '"', u.approved, 'מאושר') +
          '<span class="adm-u-btns"><button type="button" class="icon-btn" title="הערה" data-action="adm-note" data-email="' + e + '">' + icon('edit', 16) + '</button>' +
          '<button type="button" class="icon-btn" title="שליחת הזמנה במייל" data-action="adm-invite" data-email="' + e + '">' + icon('mail', 16) + '</button>' +
          '<button type="button" class="icon-btn" title="הסרה מהרשימה" data-action="adm-del" data-email="' + e + '">' + icon('trash', 16) + '</button></span></div></li>');
      }).join('') : '<li class="muted small">אין משתמשים תואמים.</li>') + '</ul></section>';
    // לשוניות
    h += '<section class="card adm-sec"><h2>לשוניות באפליקציה</h2><p class="hint">לשונית כבויה מוסתרת מכל המשתמשים (את/ה ממשיך/ה לראות אותה, מסומנת "כבויה").</p><div class="adm-toggles">' +
      FEATURE_LIST.map(function (f) { return admSwitch('data-adm="feature" data-key="' + f[0] + '"', d.features[f[0]] !== false, f[1]); }).join('') + '</div></section>';
    // באנר
    var b = d.bannerRaw || {};
    h += '<section class="card adm-sec"><h2>באנר הודעה</h2>' + (d.bannerRaw ? '<div class="sys-banner ' + (b.type === 'warn' ? 'warn' : 'info') + ' static"><span>' + esc(b.text) + '</span></div>' : '<p class="muted small">אין באנר פעיל.</p>') +
      '<div class="fields"><div class="field wide"><label for="bn-text">טקסט</label><input id="bn-text" maxlength="300" value="' + esc(b.text || '') + '"></div>' +
      '<div class="field"><label for="bn-type">סוג</label><select id="bn-type"><option value="info"' + (b.type !== 'warn' ? ' selected' : '') + '>מידע</option><option value="warn"' + (b.type === 'warn' ? ' selected' : '') + '>אזהרה</option></select></div>' +
      '<div class="field"><label for="bn-from">מתאריך</label><input id="bn-from" type="date" value="' + esc(b.from || '') + '"></div>' +
      '<div class="field"><label for="bn-to">עד תאריך</label><input id="bn-to" type="date" value="' + esc(b.to || '') + '"></div>' +
      '<label class="sim-check wide"><input type="checkbox" id="bn-dis"' + (b.dismissible === false ? '' : ' checked') + '> המשתמש יכול לסגור את הבאנר</label></div>' +
      '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-action="adm-banner">שמירה</button>' + (d.bannerRaw ? '<button type="button" class="btn btn-ghost btn-sm" data-action="adm-banner-off">הסרה</button>' : '') + '</div></section>';
    h += adminReportsHtml() + adminDefaultsHtml();
    h += '<p class="hint">כל פעולה במסך הזה נרשמת בלשונית "יומן ניהול" בגיליון הניהול שלך.</p>';
    return h;
  }
  // ---------- דוחות (מסך ניהול) ----------
  function repMonthLabel(k) { var p = k.split('-'); return HE_SHORT_M[+p[1] - 1] + ' ' + p[0].slice(2); }
  var HE_SHORT_M = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
  function adminRepLoad() {
    adm.repLoading = true; adm.repErr = '';
    return secureCall({ event: 'admin', op: 'reports' }, 30000).then(function (j) {
      if (!j.ok) throw new Error('טעינת הדוחות נכשלה'); adm.rep = j;
    }).catch(function (e) { adm.repErr = e.name === 'AbortError' ? 'הסקריפט לא הגיב.' : (e.message || 'שגיאה'); })
      .then(function () { adm.repLoading = false; if (currentRoute().id === 'admin') rerender(); });
  }
  // מנהל → קבוצה: מנהל שייך לקבוצה של עצמו; משתמש בלי מנהל — "כללי"
  function userGroup(u) { return u.role === 'admin' ? u.email : (u.manager || 'general'); }
  function adminRepData() {
    var d = adm.data, r = adm.rep, f = adm.repMgr || 'all';
    var users = d.users.filter(function (u) { return f === 'all' || userGroup(u) === f; });
    var emails = {}; users.forEach(function (u) { emails[u.email] = 1; });
    var n = r.months.length, sg = [], lg = [];
    for (var i = 0; i < n; i++) { sg.push(0); lg.push(0); }
    Object.keys(r.events).forEach(function (e) {
      if (f !== 'all' && !emails[e]) return;
      r.events[e].s.forEach(function (v, i) { sg[i] += v; }); r.events[e].l.forEach(function (v, i) { lg[i] += v; });
    });
    var cut = Date.now() - 30 * 864e5;
    var active = users.filter(function (u) { return u.last && new Date(u.last).getTime() >= cut; }).length;
    var groups = [['general', 'כללי (בלי מנהל)']].concat(d.users.filter(function (u) { return u.role === 'admin'; }).map(function (a) { return [a.email, a.name || a.email]; }));
    var byGroup = groups.map(function (g) {
      var us = d.users.filter(function (u) { return userGroup(u) === g[0]; });
      return [g[1], us.length, us.filter(function (u) { return u.last && new Date(u.last).getTime() >= cut; }).length, us.filter(function (u) { return !u.active; }).length];
    });
    return { users: users, active: active, sg: sg, lg: lg, groups: groups, byGroup: byGroup };
  }
  function repBars(months, a, b) {
    var max = Math.max.apply(null, a.concat(b).concat([1])), W = 640, H = 180, pad = 26, bw = (W - pad) / months.length;
    var y = function (v) { return H - 22 - (v / max) * (H - 40); };
    var bars = months.map(function (m, i) {
      var x0 = pad + i * bw + bw * 0.18, w = bw * 0.3;
      return '<rect x="' + x0.toFixed(1) + '" y="' + y(a[i]).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (H - 22 - y(a[i])).toFixed(1) + '" rx="2" class="rb-a"><title>' + repMonthLabel(m) + ': ' + a[i] + ' הרשמות</title></rect>' +
        '<rect x="' + (x0 + w + 2).toFixed(1) + '" y="' + y(b[i]).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (H - 22 - y(b[i])).toFixed(1) + '" rx="2" class="rb-b"><title>' + repMonthLabel(m) + ': ' + b[i] + ' כניסות</title></rect>' +
        '<text x="' + (pad + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 6) + '" class="rb-x">' + repMonthLabel(m) + '</text>';
    }).join('');
    return '<svg class="rep-bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="הרשמות וכניסות לפי חודש" direction="ltr">' +
      '<line x1="' + pad + '" x2="' + W + '" y1="' + (H - 22) + '" y2="' + (H - 22) + '" class="rb-axis"/>' +
      '<text x="2" y="' + (y(max) + 4).toFixed(1) + '" class="rb-y">' + max + '</text>' + bars + '</svg>' +
      '<div class="rep-legend"><span><i class="rb-a"></i>הרשמות</span><span><i class="rb-b"></i>כניסות</span></div>';
  }
  function adminReportsHtml() {
    var h = '<section class="card adm-sec" id="adm-reports"><div class="adm-head"><h2>דוחות</h2>';
    if (!adm.rep && !adm.repLoading && !adm.repErr) adminRepLoad();
    if (adm.repErr) return h + '</div><div class="error-box">' + esc(adm.repErr) + '</div><button type="button" class="btn btn-secondary btn-sm" data-action="adm-rep-reload">נסה שוב</button></section>';
    if (!adm.rep) return h + '</div><p class="muted small">טוען דוחות…</p></section>';
    var r = adm.rep, x = adminRepData(), last = r.months.length - 1, all = (adm.repMgr || 'all') === 'all';
    var visM = 0, mkt = 0; Object.keys(r.visits).forEach(function (p) { visM += r.visits[p][last]; if (p === 'promo' || p === 'about') mkt += r.visits[p][last]; });
    h += '<div class="row"><select id="adm-rep-mgr"><option value="all">כל המשתמשים</option>' + x.groups.map(function (g) { return '<option value="' + esc(g[0]) + '"' + (adm.repMgr === g[0] ? ' selected' : '') + '>' + esc(g[0] === 'general' ? g[1] : 'הקבוצה של ' + g[1]) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="adm-rep-xlsx">' + icon('download', 16) + 'אקסל</button></div></div>';
    var kpi = function (l, v, sub) { return '<div class="rep-kpi"><span class="muted small">' + l + '</span><b class="num">' + v + '</b>' + (sub ? '<span class="small muted">' + sub + '</span>' : '') + '</div>'; };
    h += '<div class="rep-kpis">' + kpi('משתמשים', x.users.length) + kpi('פעילים ב-30 יום', x.active, x.users.length ? Math.round(x.active / x.users.length * 100) + '%' : '') +
      kpi('הרשמות החודש', x.sg[last]) + kpi('כניסות החודש', x.lg[last]) +
      (all ? kpi('ביקורים החודש', visM) + kpi('נרשמים ל-100 ביקורי שיווק', mkt ? (Math.round(x.sg[last] / mkt * 1000) / 10) : '—', 'דף שיווק + אודות') : '') + '</div>';
    h += '<h3>הרשמות וכניסות — 12 חודשים</h3>' + repBars(r.months, x.sg, x.lg);
    if (all) {
      h += '<h3>ביקורים לפי דף</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>דף</th><th>החודש</th><th>30 ימים</th><th>12 חודשים</th></tr></thead><tbody>' +
        [['promo', 'דף שיווק'], ['about', 'אודות'], ['app', 'אפליקציה'], ['demo', 'הדגמה']].map(function (p) {
          var a = r.visits[p[0]] || []; return '<tr><td>' + p[1] + '</td><td class="num">' + (a[last] || 0) + '</td><td class="num">' + (r.visits30[p[0]] || 0) + '</td><td class="num">' + a.reduce(function (s, v) { return s + v; }, 0) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      h += '<h3>משתמשים לפי מנהל</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>קבוצה</th><th>משתמשים</th><th>פעילים ב-30 יום</th><th>מושבתים</th></tr></thead><tbody>' +
        x.byGroup.map(function (g) { return '<tr><td>' + esc(g[0]) + '</td><td class="num">' + g[1] + '</td><td class="num">' + g[2] + '</td><td class="num">' + g[3] + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    return h + '<p class="hint">נכון ל-' + fmtDateTime(r.at) + ' · <button type="button" class="link-btn" data-action="adm-rep-reload">רענון</button></p></section>';
  }
  function adminRepXlsx() {
    var r = adm.rep, x = adminRepData(), f = adm.repMgr || 'all';
    var gName = f === 'all' ? 'כל המשתמשים' : ((x.groups.filter(function (g) { return g[0] === f; })[0] || [])[1] || f);
    var sheets = [{ name: 'לפי חודש', title: 'הרשמות וכניסות — ' + gName, meta: [['הופק', fmtDateTime(nowIso())]],
      cols: [{ label: 'חודש', w: 14 }, { label: 'הרשמות', type: 'num', w: 12 }, { label: 'כניסות', type: 'num', w: 12 }].concat(f === 'all' ? [{ label: 'ביקורי שיווק', type: 'num', w: 14 }, { label: 'ביקורי אודות', type: 'num', w: 14 }, { label: 'ביקורי אפליקציה', type: 'num', w: 16 }, { label: 'ביקורי הדגמה', type: 'num', w: 14 }] : []),
      rows: r.months.map(function (m, i) { return [repMonthLabel(m), x.sg[i], x.lg[i]].concat(f === 'all' ? ['promo', 'about', 'app', 'demo'].map(function (p) { return (r.visits[p] || [])[i] || 0; }) : []); }) },
      { name: 'משתמשים', title: 'משתמשים — ' + gName, cols: [{ label: 'שם', w: 18 }, { label: 'מייל', w: 28 }, { label: 'תפקיד', w: 10 }, { label: 'מנהל', w: 24 }, { label: 'נרשם', type: 'date', w: 12 }, { label: 'פעילות אחרונה', type: 'date', w: 14 }, { label: 'כניסות', type: 'num', w: 10 }, { label: 'פעיל', w: 8 }, { label: 'מאושר', w: 8 }],
        rows: x.users.map(function (u) { return [u.name || '', u.email, ROLE_LABEL[u.role] || '', u.manager || 'כללי', u.registered ? u.registered.slice(0, 10) : '', u.last ? u.last.slice(0, 10) : '', u.count || 0, u.active ? 'כן' : 'לא', u.approved ? 'כן' : 'לא']; }) }];
    if (f === 'all') sheets.push({ name: 'לפי מנהל', title: 'משתמשים לפי מנהל', cols: [{ label: 'קבוצה', w: 24 }, { label: 'משתמשים', type: 'num', w: 12 }, { label: 'פעילים ב-30 יום', type: 'num', w: 16 }, { label: 'מושבתים', type: 'num', w: 12 }], rows: x.byGroup });
    downloadBlob(XLSX.build(sheets), 'HMP-ניהול-דוחות-' + fileStamp() + '.xlsx');
    toast('הקובץ ירד למכשיר', 'ok');
  }

  // ---------- עורך ברירות מחדל (מסך ניהול) ----------
  var DEF_LABEL = { categories: 'קטגוריות הוצאות', journalAreas: 'תחומי יומן', track: 'אחוזים ותוספות במסלולים', stages: 'לוח תשלומים — מסלולים 1–2', t3: 'לוח תשלומים — מסלול 3', scenarios: 'תרחישי סימולציה' };
  function defPreview(k, v) {
    if (k === 'categories' || k === 'journalAreas') return v.map(esc).join(' · ');
    if (k === 'track') return TRACK_FIELDS.map(function (f) { return f[1] + ': <b class="num">' + v[f[0]] + '%</b>'; }).join(' · ');
    if (k === 'stages' || k === 't3') return v.map(function (r) { return esc(r.name) + ' <span class="num">' + r.pct + '%</span>'; }).join(' · ');
    if (k === 'scenarios') return v.map(function (r) { return esc(r.name); }).join(' · ');
    return '';
  }
  function adminDefaultsHtml() {
    var cd = (adm.data && adm.data.cfg && adm.data.cfg.defaults) || {};
    return '<section class="card adm-sec"><h2>ברירות מחדל לפרויקטים חדשים</h2><p class="hint">חלות רק על פרויקט שנפתח מעכשיו (באשף). פרויקטים קיימים לא משתנים. תחומי היומן הם רשימת הצעות, ולכן מתעדכנים אצל כולם.</p><ul class="adm-defs">' +
      Object.keys(DEF_LABEL).map(function (k) {
        var custom = cd[k] != null, v = custom ? cd[k] : factoryDefault(k);
        return '<li class="adm-def"><div><b>' + DEF_LABEL[k] + '</b> ' + (custom ? '<span class="badge info">מותאם</span>' : '<span class="badge">מקור</span>') +
          '<div class="small muted adm-def-prev">' + defPreview(k, v) + '</div></div><div class="row">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="adm-def-edit" data-key="' + k + '">עריכה</button>' +
          (custom ? '<button type="button" class="btn btn-ghost btn-sm" data-action="adm-def-reset" data-key="' + k + '">החזרה למקור</button>' : '') + '</div></li>';
      }).join('') + '</ul></section>';
  }
  var defEdit = null; // {key, rows}
  function defRowsHtml() {
    var k = defEdit.key, L = defEdit.rows;
    if (k === 'categories' || k === 'journalAreas') return '<div class="field wide"><label for="de-list">שורה לכל פריט</label><textarea id="de-list" rows="12">' + esc(L.join('\n')) + '</textarea></div>';
    if (k === 'track') return TRACK_FIELDS.map(function (f) { return '<div class="field"><label for="de-' + f[0] + '">' + f[1] + '</label><div class="suffix-input"><input id="de-' + f[0] + '" type="number" step="0.1" min="0" max="100" value="' + esc(L[f[0]]) + '"><span>%</span></div></div>'; }).join('') +
      '<p class="hint wide">חוק המכר מגביל את החלק הצמוד ל-40% מהמחיר, ואוסר הצמדה אחרי המסירה. האפליקציה לא אוכפת את זה כרגע — בדוק מול החוזה.</p>';
    if (k === 'stages' || k === 't3') {
      var sum = L.reduce(function (a, r) { return a + (C.num(r.pct) || 0); }, 0);
      return '<div class="wide de-table"><div class="de-head"><span>שם אבן הדרך</span><span>אחוז</span><span>חודש מהחתימה</span><span></span></div>' + L.map(function (r, i) {
        return '<div class="de-row"><input data-de="name" data-i="' + i + '" value="' + esc(r.name) + '" maxlength="60" aria-label="שם"><input data-de="pct" data-i="' + i + '" type="number" step="0.1" value="' + esc(r.pct) + '" aria-label="אחוז"><input data-de="month" data-i="' + i + '" type="number" min="0" max="120" value="' + esc(r.month) + '" aria-label="חודש">' +
          '<button type="button" class="icon-btn" data-action="adm-de-del" data-i="' + i + '" aria-label="מחיקה">' + icon('trash', 16) + '</button></div>';
      }).join('') + '<div class="de-foot"><button type="button" class="btn btn-ghost btn-sm" data-action="adm-de-add">' + icon('plus', 16) + 'הוספת שורה</button><span class="num ' + (Math.abs(sum - 100) > 0.01 ? 'danger-text' : 'ok-text') + '" id="de-sum">סה״כ ' + C.round2(sum) + '%</span></div></div>';
    }
    if (k === 'scenarios') {
      return '<div class="wide de-table de-sc"><div class="de-head"><span>שם התרחיש</span><span>שנה 1</span><span>2</span><span>3</span><span>4</span><span>5</span><span></span></div>' + L.map(function (r, i) {
        return '<div class="de-row"><input data-de="name" data-i="' + i + '" value="' + esc(r.name) + '" maxlength="60" aria-label="שם">' + [1, 2, 3, 4, 5].map(function (y) { return '<input data-de="y' + y + '" data-i="' + i + '" type="number" step="0.1" value="' + esc(r['y' + y]) + '" aria-label="שנה ' + y + '">'; }).join('') +
          '<button type="button" class="icon-btn" data-action="adm-de-del" data-i="' + i + '" aria-label="מחיקה">' + icon('trash', 16) + '</button></div>';
      }).join('') + '<div class="de-foot"><button type="button" class="btn btn-ghost btn-sm" data-action="adm-de-add">' + icon('plus', 16) + 'הוספת תרחיש</button><span class="small muted">שיעור עליית מדד שנתי ב-%. שנה ריקה — כמו השנה שלפניה.</span></div></div>';
    }
    return '';
  }
  function openDefEditor(k) {
    var cd = (adm.data.cfg && adm.data.cfg.defaults) || {};
    defEdit = { key: k, rows: clone(cd[k] != null ? cd[k] : factoryDefault(k)) };
    form = { kind: 'adm-def', data: {} };
    openModal(DEF_LABEL[k], '<div class="fields" id="de-body">' + defRowsHtml() + '</div><div class="error-box" id="m-err" hidden></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="adm-de-factory">טעינת המקור</button><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="adm-de-save">שמירה</button></div>');
  }
  function defCollect() {
    var k = defEdit.key;
    if (k === 'categories' || k === 'journalAreas') { defEdit.rows = $('de-list').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); return; }
    if (k === 'track') { TRACK_FIELDS.forEach(function (f) { defEdit.rows[f[0]] = $('de-' + f[0]).value; }); return; }
    document.querySelectorAll('#de-body [data-de]').forEach(function (el) { defEdit.rows[+el.getAttribute('data-i')][el.getAttribute('data-de')] = el.value; });
  }
  function defRedraw() { $('de-body').innerHTML = defRowsHtml(); }
  function defValidate() {
    var k = defEdit.key, L = defEdit.rows, e = [];
    if (k === 'categories' || k === 'journalAreas') { if (!L.length) e.push('צריך לפחות פריט אחד'); }
    else if (k === 'track') TRACK_FIELDS.forEach(function (f) { var v = C.num(L[f[0]], NaN); if (!(v >= 0 && v <= 100)) e.push(f[1] + ': מספר בין 0 ל-100'); });
    else if (k === 'stages' || k === 't3') {
      if (!L.length) e.push('צריך לפחות אבן דרך אחת');
      L.forEach(function (r, i) { if (!String(r.name).trim() || !(C.num(r.pct) > 0) || !(C.num(r.month, -1) >= 0)) e.push('שורה ' + (i + 1) + ': שם, אחוז חיובי וחודש'); });
      var s = L.reduce(function (a, r) { return a + (C.num(r.pct) || 0); }, 0); if (Math.abs(s - 100) > 0.01) e.push('סך האחוזים צריך להיות 100% (כרגע ' + C.round2(s) + '%)');
    } else if (k === 'scenarios') {
      if (!L.length) e.push('צריך לפחות תרחיש אחד');
      L.forEach(function (r, i) { if (!String(r.name).trim() || r.y1 === '' || !isFinite(C.num(r.y1, NaN))) e.push('תרחיש ' + (i + 1) + ': שם ושיעור לשנה 1'); });
    }
    return e;
  }
  function onDefAction(name, btn) {
    if (!defEdit) return;
    defCollect();
    if (name === 'adm-de-add') {
      if (defEdit.key === 'scenarios') defEdit.rows.push({ id: 's' + Date.now().toString(36), name: '', y1: '', y2: '', y3: '', y4: '', y5: '' });
      else defEdit.rows.push({ name: '', pct: '', month: '' });
      defRedraw(); return;
    }
    if (name === 'adm-de-del') { defEdit.rows.splice(+btn.getAttribute('data-i'), 1); defRedraw(); return; }
    if (name === 'adm-de-factory') { defEdit.rows = clone(factoryDefault(defEdit.key)); defRedraw(); return; }
    if (name === 'adm-de-save') {
      var errs = defValidate(); if (errs.length) { showErrors('m-err', errs); return; }
      var k = defEdit.key, v = defEdit.rows;
      if (k === 'track') { var o = {}; TRACK_FIELDS.forEach(function (f) { o[f[0]] = C.num(v[f[0]]); }); v = o; }
      if (k === 'stages' || k === 't3') v = v.map(function (r) { return { name: String(r.name).trim(), pct: C.num(r.pct), month: Math.round(C.num(r.month)) }; });
      if (k === 'scenarios') v = v.map(function (r) { var o = { id: r.id, name: String(r.name).trim() }; for (var y = 1; y <= 5; y++) o['y' + y] = r['y' + y] === '' ? '' : C.num(r['y' + y]); return o; });
      // זהה למקור → שומרים כ"מקור" (בלי התאמה)
      var same = JSON.stringify(v) === JSON.stringify(k === 'scenarios' ? factoryDefault(k).map(function (r) { return { id: r.id, name: r.name, y1: r.y1, y2: r.y2, y3: r.y3, y4: r.y4, y5: r.y5 }; }) : factoryDefault(k));
      closeModal(); defEdit = null;
      adminOp({ op: 'defaults', key: k, value: same ? null : v }, 'ברירת המחדל נשמרה').then(refreshOwnDefaults);
    }
  }
  // הבעלים: ברירות המחדל החדשות חלות מיד גם אצלו (למשל באשף)
  function refreshOwnDefaults() { if (adm.data && adm.data.cfg) access.defaults = adm.data.cfg.defaults || {}; }
  // ---------- "הקבוצה שלי" — מסך מנהל (0.9.16) ----------
  // רק נתוני פעילות של המשתמשים בקבוצה. כל פעולה נבדקת שוב בסקריפט (שייכות לקבוצה) ונרשמת ביומן הניהול.
  var mg = { data: null, loading: false, err: '', q: '', rep: null, repLoading: false, repErr: '', busy: false };
  // מנהל בלי פרויקט: נכנס ישר למסך הקבוצה
  function enterNoProject() {
    state.noProject = true; state.s = state.s || {};
    return loadUser().then(function () {
      renderUser(); buildNav();
      $('view-sub').textContent = 'אין פרויקט · פתיחת פרויקט';
      show('screen-app'); setSync('', 'מחובר');
      logEvent('login');
      ensureTermsRecorded();
      if (!/^#\/(group|info|more)/.test(location.hash)) location.hash = '#/group';
      route();
    });
  }
  function mgrLoad() {
    mg.loading = true; mg.err = '';
    return secureCall({ event: 'mgr', op: 'get' }, 25000).then(function (j) {
      if (j.legacy) throw new Error('הסקריפט עדיין בגרסה ישנה. פנה למנהל המערכת.');
      if (!j.ok) throw new Error(j.error === 'forbidden' ? 'אין לך כרגע הרשאת מנהל.' : 'הטעינה נכשלה');
      mg.data = j; mg.at = nowIso();
    }).catch(function (e) { mg.err = e.name === 'AbortError' ? 'הסקריפט לא הגיב. נסה שוב.' : (e.message || 'שגיאה'); })
      .then(function () { mg.loading = false; if (currentRoute().id === 'group') rerender(); });
  }
  function mgrOp(payload, okMsg) {
    if (mg.busy) return Promise.resolve();
    mg.busy = true; setSync('busy', 'שומר…'); payload.event = 'mgr';
    return secureCall(payload, 25000).then(function (j) {
      if (!j.ok) throw new Error({ exists: 'המייל כבר רשום במערכת. לשיוך משתמש קיים — פנה לבעלים.', email: 'מייל לא תקין', mail: 'שליחת המייל נכשלה', limit: 'הגעת למגבלת ההזמנות היומית', forbidden: 'אין הרשאה לפעולה הזו' }[j.error] || 'הפעולה נכשלה');
      toast(j.warn === 'invite' ? 'המשתמש נוסף, אבל ההזמנה לא נשלחה (מגבלה יומית)' : okMsg, j.warn ? '' : 'ok');
      return mgrLoad();
    }).catch(function (e) { toast(e.message || 'הפעולה נכשלה', 'err'); if (currentRoute().id === 'group') rerender(); })
      .then(function () { mg.busy = false; setSync('', 'מחובר'); });
  }
  function mgrRepLoad() {
    mg.repLoading = true; mg.repErr = '';
    return secureCall({ event: 'mgr', op: 'reports' }, 30000).then(function (j) { if (!j.ok) throw new Error('טעינת הדוח נכשלה'); mg.rep = j; })
      .catch(function (e) { mg.repErr = e.message || 'שגיאה'; })
      .then(function () { mg.repLoading = false; if (currentRoute().id === 'group') rerender(); });
  }
  function mgrView() {
    if (access.role !== 'admin') return '<section class="card"><p>אין הרשאה.</p></section>';
    if (!mg.data && !mg.loading && !mg.err) mgrLoad();
    if (mg.err) return '<section class="card"><div class="error-box">' + esc(mg.err) + '</div><button type="button" class="btn btn-secondary" data-action="mg-reload">נסה שוב</button></section>';
    if (!mg.data) return '<section class="card"><p class="muted">טוען את הקבוצה…</p></section>';
    var d = mg.data, cut = Date.now() - 30 * 864e5, base = (d.appUrl || '').replace(/\/$/, '') + '/';
    var active30 = d.users.filter(function (u) { return u.last && new Date(u.last).getTime() >= cut; }).length;
    var h = '<div class="row between adm-top"><span class="muted small">נתונים נכון ל-' + fmtDateTime(mg.at) + '</span><button type="button" class="btn btn-ghost btn-sm" data-action="mg-reload">רענון</button></div>';
    if (state.noProject) h += '<section class="card notice-card"><b>אין לך פרויקט באפליקציה</b><p class="small muted">כמנהל אפשר לעבוד רק עם הקבוצה. רוצה לנהל גם דירה משלך?</p><button type="button" class="btn btn-secondary btn-sm" data-action="proj-new">' + icon('plus', 16) + 'פתיחת פרויקט משלי</button></section>';
    var kpi = function (l, v) { return '<div class="rep-kpi"><span class="muted small">' + l + '</span><b class="num">' + v + '</b></div>'; };
    h += '<section class="card adm-sec"><h2>הקבוצה שלי</h2><div class="rep-kpis">' + kpi('משתמשים', d.users.length) + kpi('פעילים ב-30 יום', active30) + kpi('בקשות ממתינות', d.requests.length) + kpi('הזמנות שנותרו היום', d.invitesLeft + ' / ' + d.invitesLimit) + '</div>' +
      (d.me.ref ? '<div class="small adm-ref">קישור ההזמנה שלך: <code dir="ltr">' + esc(base + '?ref=' + d.me.ref) + '</code> <button type="button" class="link-btn" data-action="adm-copy" data-text="' + esc(base + '?ref=' + d.me.ref) + '">העתקה</button>' +
        '<div class="hint">מי שנרשם דרך הקישור משויך אליך. נתוני הפרויקט של המשתמשים לעולם לא גלויים לך — רק נתוני פעילות.</div></div>' : '') + '</section>';
    h += '<section class="card adm-sec"><h2>בקשות גישה' + (d.requests.length ? ' <span class="badge warn num">' + d.requests.length + '</span>' : '') + '</h2>' +
      (d.requests.length ? '<ul class="adm-list">' + d.requests.map(function (q) {
        return '<li class="adm-row"><div><b>' + esc(q.name || q.email) + '</b> <span class="muted small">' + esc(q.email) + '</span><div class="small muted">' + fmtDateTime(q.at) + (q.referrer ? ' · ' + esc(q.referrer) : '') + '</div>' + (q.note ? '<div class="small">' + esc(q.note) + '</div>' : '') + '</div>' +
          '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-action="mg-decide" data-email="' + esc(q.email) + '" data-ok="1">אישור</button><button type="button" class="btn btn-ghost btn-sm" data-action="mg-decide" data-email="' + esc(q.email) + '" data-ok="">דחייה</button></div></li>';
      }).join('') + '</ul>' : '<p class="muted small">אין בקשות שהגיעו דרך הקישור שלך.</p>') + '</section>';
    var q = mg.q.toLowerCase(), list = d.users.filter(function (u) { return !q || (String(u.name) + ' ' + u.email).toLowerCase().indexOf(q) >= 0; });
    h += '<section class="card adm-sec"><div class="adm-head"><h2>המשתמשים שלי <span class="muted small">(' + d.users.length + ')</span></h2><button type="button" class="btn btn-primary btn-sm" data-action="mg-add">' + icon('plus', 16) + 'הוספת משתמש</button></div>' +
      '<div class="adm-filters"><input type="search" id="mg-q" placeholder="חיפוש שם או מייל" value="' + esc(mg.q) + '"></div><ul class="adm-users">' + (list.length ? list.map(function (u) {
        var e = esc(u.email);
        return '<li class="adm-user' + (u.active ? '' : ' off') + '"><div class="adm-u-main"><b>' + esc(u.name || '—') + '</b> <span class="muted small">' + e + '</span>' +
          '<div class="small muted">' + (u.registered ? 'נרשם ' + fmtDateTime(u.registered).split(' ')[0] : 'טרם נרשם') + (u.last ? ' · פעילות ' + fmtDateTime(u.last) : '') + (u.count ? ' · ' + u.count + ' כניסות' : '') + (u.device ? ' · ' + esc(u.device) : '') + (u.projects !== '' && u.projects != null ? ' · ' + u.projects + ' פרויקטים' : '') + '</div>' +
          (u.note ? '<div class="small">' + esc(u.note) + '</div>' : '') + '</div><div class="adm-u-ctl">' +
          admSwitch('data-mg="active" data-email="' + e + '"', u.active, 'פעיל') + admSwitch('data-mg="approved" data-email="' + e + '"', u.approved, 'מאושר') +
          '<span class="adm-u-btns"><button type="button" class="icon-btn" title="הערה" data-action="mg-note" data-email="' + e + '">' + icon('edit', 16) + '</button>' +
          '<button type="button" class="icon-btn" title="שליחת הזמנה במייל" data-action="mg-invite" data-email="' + e + '">' + icon('mail', 16) + '</button>' +
          '<button type="button" class="icon-btn" title="הוצאה מהקבוצה" data-action="mg-remove" data-email="' + e + '">' + icon('trash', 16) + '</button></span></div></li>';
      }).join('') : '<li class="muted small">' + (d.users.length ? 'אין משתמשים תואמים.' : 'עדיין אין משתמשים בקבוצה. שלח את קישור ההזמנה שלך, או הוסף משתמש.') + '</li>') + '</ul></section>';
    // דוח לקבוצה
    h += '<section class="card adm-sec" id="mg-reports"><div class="adm-head"><h2>דוח הקבוצה</h2>' + (mg.rep ? '<button type="button" class="btn btn-secondary btn-sm" data-action="mg-xlsx">' + icon('download', 16) + 'אקסל</button>' : '') + '</div>';
    if (!mg.rep && !mg.repLoading && !mg.repErr) mgrRepLoad();
    if (mg.repErr) h += '<div class="error-box">' + esc(mg.repErr) + '</div>';
    else if (!mg.rep) h += '<p class="muted small">טוען…</p>';
    else {
      var x = mgrRepSeries(), last = mg.rep.months.length - 1;
      h += '<div class="rep-kpis">' + kpi('הרשמות החודש', x.sg[last]) + kpi('כניסות החודש', x.lg[last]) + '</div>' + repBars(mg.rep.months, x.sg, x.lg);
    }
    return h + '</section>';
  }
  function mgrRepSeries() {
    var r = mg.rep, n = r.months.length, sg = [], lg = [], i;
    for (i = 0; i < n; i++) { sg.push(0); lg.push(0); }
    Object.keys(r.events).forEach(function (e) { r.events[e].s.forEach(function (v, k) { sg[k] += v; }); r.events[e].l.forEach(function (v, k) { lg[k] += v; }); });
    return { sg: sg, lg: lg };
  }
  function mgrXlsx() {
    var r = mg.rep, x = mgrRepSeries(), d = mg.data;
    downloadBlob(XLSX.build([
      { name: 'לפי חודש', title: 'הקבוצה של ' + (d.me.name || d.me.email), meta: [['הופק', fmtDateTime(nowIso())]], cols: [{ label: 'חודש', w: 14 }, { label: 'הרשמות', type: 'num', w: 12 }, { label: 'כניסות', type: 'num', w: 12 }],
        rows: r.months.map(function (m, i) { return [repMonthLabel(m), x.sg[i], x.lg[i]]; }) },
      { name: 'משתמשים', title: 'המשתמשים בקבוצה', cols: [{ label: 'שם', w: 18 }, { label: 'מייל', w: 28 }, { label: 'נרשם', type: 'date', w: 12 }, { label: 'פעילות אחרונה', type: 'date', w: 14 }, { label: 'כניסות', type: 'num', w: 10 }, { label: 'פרויקטים', type: 'num', w: 10 }, { label: 'פעיל', w: 8 }, { label: 'מאושר', w: 8 }],
        rows: d.users.map(function (u) { return [u.name || '', u.email, u.registered ? u.registered.slice(0, 10) : '', u.last ? u.last.slice(0, 10) : '', u.count || 0, u.projects === '' ? '' : u.projects, u.active ? 'כן' : 'לא', u.approved ? 'כן' : 'לא']; }) }
    ]), 'HMP-הקבוצה-שלי-' + fileStamp() + '.xlsx');
    toast('הקובץ ירד למכשיר', 'ok');
  }
  function onMgrChange(t) {
    var k = t.getAttribute('data-mg'), f = {}; f[k] = t.checked;
    mgrOp({ op: 'user', email: t.getAttribute('data-email'), fields: f }, 'עודכן');
  }
  function onMgrAction(name, btn) {
    var email = btn.getAttribute('data-email');
    switch (name) {
      case 'mg-reload': mg.data = null; mg.err = ''; mg.rep = null; mg.repErr = ''; mgrLoad(); rerender(); return;
      case 'mg-xlsx': try { mgrXlsx(); } catch (e) { handleError(e); } return;
      case 'mg-decide': mgrOp({ op: 'decide', email: email, approve: !!btn.getAttribute('data-ok') }, btn.getAttribute('data-ok') ? 'הבקשה אושרה ונשלח מייל' : 'הבקשה נדחתה'); return;
      case 'mg-invite': if (!confirm('לשלוח הזמנה במייל ל-' + email + '?')) return; mgrOp({ op: 'invite', email: email }, 'ההזמנה נשלחה'); return;
      case 'mg-remove':
        if (!confirm('להוציא את ' + email + ' מהקבוצה שלך?\nהמשתמש ימשיך להשתמש באפליקציה כרגיל, בלי שיוך למנהל.')) return;
        mgrOp({ op: 'remove', email: email }, 'הוצא מהקבוצה'); return;
      case 'mg-note':
        var u = (mg.data.users.filter(function (x) { return x.email === email; })[0]) || {};
        form = { kind: 'mg-note', data: { email: email } };
        openModal('הערה — ' + email, '<div class="fields"><div class="field wide"><label for="mn-note">הערה (גלויה גם לבעלים)</label><textarea id="mn-note" rows="3" maxlength="300">' + esc(u.note || '') + '</textarea></div></div>' +
          '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="mg-note-save">שמירה</button></div>');
        return;
      case 'mg-note-save': var em = form && form.data.email, nt = $('mn-note').value; closeModal(); mgrOp({ op: 'user', email: em, fields: { note: nt } }, 'נשמר'); return;
      case 'mg-add':
        form = { kind: 'mg-add', data: {} };
        openModal('הוספת משתמש לקבוצה', '<div class="fields"><div class="field wide"><label for="ma-email">מייל <span class="req">*</span></label><input id="ma-email" type="email" dir="ltr" maxlength="120"></div>' +
          '<div class="field wide"><label for="ma-name">שם</label><input id="ma-name" maxlength="80"></div>' +
          '<label class="sim-check wide"><input type="checkbox" id="ma-inv" checked> שליחת הזמנה במייל (נותרו היום: ' + mg.data.invitesLeft + ')</label></div>' +
          '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="mg-add-save">הוספה</button></div>');
        return;
      case 'mg-add-save':
        var ae = $('ma-email').value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ae)) { showErrors('m-err', ['מייל לא תקין']); return; }
        var p = { op: 'add', email: ae, name: $('ma-name').value.trim(), invite: $('ma-inv').checked }; closeModal();
        mgrOp(p, p.invite ? 'המשתמש נוסף וההזמנה נשלחה' : 'המשתמש נוסף'); return;
    }
  }
  // ---------- הורדת מנהל / מחיקת מנהל (מסך הבעלים) ----------
  function openDemote(email, after) {
    var admins = adm.data.users.filter(function (x) { return x.role === 'admin' && x.email !== email; });
    var n = adm.data.users.filter(function (x) { return x.role !== 'admin' && x.manager === email; }).length;
    form = { kind: 'adm-demote', data: { email: email, after: after } };
    openModal(after.op === 'delUser' ? 'מחיקת מנהל' : 'הורדת מנהל לתפקיד ' + ROLE_LABEL[after.role],
      '<p>ל-<b>' + esc(email) + '</b> יש <b>' + n + '</b> משתמשים בקבוצה. קישור ההזמנה שלו יפסיק לעבוד (ויחזור אם ימונה שוב). מה לעשות עם המשתמשים?</p>' +
      '<label class="sim-check"><input type="radio" name="dm-mode" value="general" checked> להעביר ל"כללי" (בלי מנהל)</label>' +
      (admins.length ? '<label class="sim-check"><input type="radio" name="dm-mode" value="move"> להעביר למנהל אחר: <select id="dm-to">' + admins.map(function (a) { return '<option value="' + esc(a.email) + '">' + esc(a.name || a.email) + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="sim-check"><input type="radio" name="dm-mode" value="keep"> להשאיר משויכים אליו (רדומים — יחזרו אם ימונה שוב)</label>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="adm-demote-cancel">ביטול</button><button type="button" class="btn btn-primary" data-action="adm-demote-ok">אישור</button></div>');
  }
  function adminUser(email) { return (adm.data && adm.data.users.filter(function (u) { return u.email === email; })[0]) || null; }
  function onAdminChange(t) {
    var k = t.getAttribute('data-adm'), email = t.getAttribute('data-email');
    if (k === 'mode') {
      var m = Number(t.value);
      if (m === 5 && !confirm('מצב תחזוקה חוסם את כל המשתמשים מלבדך. להמשיך?')) { rerender(); return; }
      if (m !== 1 && !confirm('לעבור למצב "' + MODE_INFO[m - 1][1] + '"? משתמשים שלא עומדים בתנאי ייחסמו בכניסה הבאה שלהם.')) { rerender(); return; }
      adminOp({ op: 'mode', mode: m }, 'מצב הגישה עודכן'); return;
    }
    if (k === 'group') { adminOp({ op: 'group', key: t.getAttribute('data-key'), on: t.checked }, 'עודכן'); return; }
    if (k === 'feature') { adminOp({ op: 'feature', key: t.getAttribute('data-key'), on: t.checked }, t.checked ? 'הלשונית הופעלה' : 'הלשונית כובתה'); return; }
    var f = {}, cu = adminUser(email);
    if (k === 'role' && cu && cu.role === 'admin' && t.value !== 'admin') { openDemote(email, { op: 'user', role: t.value }); return; }
    if (k === 'role') f.role = t.value;
    if (k === 'manager') f.manager = t.value;
    if (k === 'active') f.active = t.checked;
    if (k === 'approved') f.approved = t.checked;
    adminOp({ op: 'user', email: email, fields: f }, 'עודכן');
  }
  function onAdminAction(name, btn) {
    var email = btn.getAttribute('data-email'), u;
    if (/^adm-de-/.test(name)) return onDefAction(name, btn);
    switch (name) {
      case 'adm-rep-reload': adm.rep = null; adm.repErr = ''; adminRepLoad(); rerender(); return;
      case 'adm-rep-xlsx': try { adminRepXlsx(); } catch (e) { handleError(e); } return;
      case 'adm-def-edit': openDefEditor(btn.getAttribute('data-key')); return;
      case 'adm-def-reset':
        if (!confirm('להחזיר את "' + DEF_LABEL[btn.getAttribute('data-key')] + '" לברירת המחדל המקורית?')) return;
        adminOp({ op: 'defaults', key: btn.getAttribute('data-key'), value: null }, 'הוחזר למקור').then(refreshOwnDefaults); return;
      case 'adm-reload': adm.data = null; adm.err = ''; adminLoad(); rerender(); return;
      case 'adm-cache': adminOp({ op: 'cacheDays', days: Number($('adm-cache').value) }, 'נשמר'); return;
      case 'adm-mginv': adminOp({ op: 'mgrInvites', n: Number($('adm-mginv').value) }, 'נשמר'); return;
      case 'adm-maxp': adminOp({ op: 'maxProjects', n: Number($('adm-maxp').value) }, 'נשמר. יחול על המשתמשים בכניסה הבאה.'); return;
      case 'adm-mgr-pick': adm.mgr = btn.getAttribute('data-key'); adm.filter = 'all'; rerender(); var us = document.querySelector('.adm-users'); if (us) us.scrollIntoView({ block: 'start' }); return;
      case 'adm-decide': adminOp({ op: 'decide', email: email, approve: !!btn.getAttribute('data-ok') }, btn.getAttribute('data-ok') ? 'הבקשה אושרה ונשלח מייל' : 'הבקשה נדחתה'); return;
      case 'adm-demote-cancel': closeModal(); rerender(); return;
      case 'adm-demote-ok':
        var dd = form.data, dmode = (document.querySelector('input[name=dm-mode]:checked') || {}).value || 'general', dto = $('dm-to') ? $('dm-to').value : '';
        closeModal();
        if (dd.after.op === 'delUser') adminOp({ op: 'delUser', email: dd.email, demote: { mode: dmode, to: dto } }, 'הוסר');
        else adminOp({ op: 'user', email: dd.email, fields: { role: dd.after.role }, demote: { mode: dmode, to: dto } }, 'התפקיד עודכן');
        return;
      case 'adm-del':
        if ((adminUser(email) || {}).role === 'admin') { openDemote(email, { op: 'delUser' }); return; }
        if (!confirm('להסיר את ' + email + ' מרשימת המשתמשים?\nהנתונים שלו ב-Drive שלו לא נפגעים.')) return;
        adminOp({ op: 'delUser', email: email }, 'הוסר'); return;
      case 'adm-invite':
        if (!confirm('לשלוח הזמנה במייל ל-' + email + '?')) return;
        adminOp({ op: 'invite', email: email }, 'ההזמנה נשלחה'); return;
      case 'adm-copy':
        var txt = btn.getAttribute('data-text');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('הקישור הועתק', 'ok'); }, function () { toast(txt, ''); });
        return;
      case 'adm-note':
        u = adminUser(email);
        form = { kind: 'adm-note', data: { email: email } };
        openModal('הערה — ' + email, '<div class="fields"><div class="field wide"><label for="an-note">הערה</label><textarea id="an-note" rows="3" maxlength="300">' + esc(u && u.note || '') + '</textarea></div></div>' +
          '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="adm-note-save">שמירה</button></div>');
        return;
      case 'adm-note-save':
        var em = form && form.data.email, nt = $('an-note').value; closeModal();
        adminOp({ op: 'user', email: em, fields: { note: nt } }, 'נשמר'); return;
      case 'adm-add':
        var admins = (adm.data ? adm.data.users : []).filter(function (x) { return x.role === 'admin'; });
        form = { kind: 'adm-add', data: {} };
        openModal('הוספת משתמש', '<div class="fields">' +
          '<div class="field wide"><label for="aa-email">מייל <span class="req">*</span></label><input id="aa-email" type="email" dir="ltr" maxlength="120"></div>' +
          '<div class="field wide"><label for="aa-name">שם</label><input id="aa-name" maxlength="80"></div>' +
          '<div class="field"><label for="aa-role">תפקיד</label><select id="aa-role"><option value="user">משתמש</option><option value="admin">מנהל</option><option value="contractor">קבלן</option></select></div>' +
          '<div class="field"><label for="aa-mgr">מנהל</label><select id="aa-mgr"><option value="">כללי</option>' + admins.map(function (a) { return '<option value="' + esc(a.email) + '">' + esc(a.name || a.email) + '</option>'; }).join('') + '</select></div>' +
          '<label class="sim-check wide"><input type="checkbox" id="aa-ok" checked> מאושר</label>' +
          '<label class="sim-check wide"><input type="checkbox" id="aa-inv"> שליחת הזמנה במייל</label></div>' +
          '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="adm-add-save">הוספה</button></div>');
        return;
      case 'adm-add-save':
        var ae = $('aa-email').value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ae)) { showErrors('m-err', ['מייל לא תקין']); return; }
        var p = { op: 'addUser', email: ae, name: $('aa-name').value.trim(), role: $('aa-role').value, manager: $('aa-mgr').value, approved: $('aa-ok').checked, invite: $('aa-inv').checked };
        closeModal(); adminOp(p, p.invite ? 'המשתמש נוסף וההזמנה נשלחה' : 'המשתמש נוסף'); return;
      case 'adm-banner':
        var text = $('bn-text').value.trim();
        if (!text) { toast('יש לכתוב טקסט לבאנר', 'err'); return; }
        adminOp({ op: 'banner', banner: { text: text, type: $('bn-type').value, from: $('bn-from').value, to: $('bn-to').value, dismissible: $('bn-dis').checked } }, 'הבאנר נשמר. יוצג למשתמשים בכניסה הבאה.'); return;
      case 'adm-banner-off':
        adminOp({ op: 'banner', banner: null }, 'הבאנר הוסר'); return;
    }
  }

  // ---------- משוב ----------
  var FB_KINDS = [['bug', 'תקלה'], ['idea', 'הצעה לשיפור'], ['other', 'אחר']];
  // ---------- עזרה: עוזר שאלות נפוצות (0.9.17) ----------
  // הכול מקומי: בלי שרת ובלי שליחת נתונים. חיפוש עברי סלחני (סופיות, תחיליות ו-ה'/ו'/ב'/ל'/מ'/ש', ריבוי).
  var FAQ_CATS = [['start', 'התחלה'], ['contractor', 'קבלן ותשלומים'], ['index', 'מדד והצמדה'], ['expenses', 'הוצאות'], ['tasks', 'משימות ויומן'], ['docs', 'מסמכים'], ['projects', 'פרויקטים'], ['account', 'חשבון ופרטיות']];
  var FAQ_BY_ROUTE = { dashboard: 'start', contractor: 'contractor', stage: 'contractor', payments: 'contractor', expenses: 'expenses', category: 'expenses', tasks: 'tasks', journal: 'tasks', contacts: 'start', documents: 'docs', reports: 'account', calculator: 'index', simulation: 'index', settings: 'projects', group: 'account', admin: 'account', info: 'start', more: 'start' };
  var FAQ = [
    // התחלה
    { c: 'start', q: 'מה האפליקציה עושה?', a: 'מרכזת את כל מה שקשור לדירה חדשה מקבלן: לוח התשלומים לקבלן וההצמדה למדד, הוצאות נוספות (מטבח, מזגנים, ריהוט…), משימות, יומן תיעוד, אנשי קשר ומסמכים — עם דוחות וסימולציות.', go: '#/dashboard', k: 'מה זה מטרה כללי הסבר' },
    { c: 'start', q: 'איך מתחילים?', a: 'בכניסה הראשונה נפתח אשף קצר: פרטי הפרויקט, תאריכים, מחיר ומסלול, הצמדה ולוח תשלומים. אפשר לשנות הכול אחר כך בהגדרות.', go: '#/settings', k: 'אשף התחלה הגדרה ראשונה' },
    { c: 'start', q: 'אפשר לנסות בלי להירשם?', a: 'כן. "נסו בלי הרשמה" במסך הכניסה פותח פרויקט לדוגמה. אפשר לנסות הכול, ושום דבר לא נשמר.', k: 'הדגמה דמו ניסיון' },
    { c: 'start', q: 'איך מתקינים את האפליקציה בטלפון?', a: 'באנדרואיד (Chrome): כשמופיעה ההצעה "התקנת האפליקציה" — מאשרים. באייפון (Safari): כפתור השיתוף ← "הוסף למסך הבית". האפליקציה תיפתח כמו אפליקציה רגילה.', k: 'התקנה אייפון אנדרואיד מסך הבית נייד' },
    { c: 'start', q: 'מה רואים בדשבורד?', a: 'תמונת מצב: כמה שולם וכמה נשאר לקבלן, הצמדה עד היום, הוצאות נוספות, והתראות (תשלומים ומשימות באיחור, דרישות פתוחות, חריגות מתקציב).', go: '#/dashboard', k: 'דשבורד סיכום תמונת מצב' },
    // קבלן ותשלומים
    { c: 'contractor', q: 'הקבלן שלח דרישת תשלום — מה עושים?', a: 'במסך "קבלן ואבני דרך" נכנסים לאבן הדרך ולוחצים "דרישת תשלום". מזינים תאריך וסכום בסיס; האפליקציה מחשבת את ההצמדה לפי המדד הידוע ומציגה כמה לשלם.', go: '#/contractor', k: 'דרישה חדשה קבלן חשבון הוספה' },
    { c: 'contractor', q: 'איך רושמים תשלום ששילמתי?', a: 'באבן הדרך או במסך "מרכז תשלומים" ← "רישום תשלום". אפשר לצרף אסמכתא (סמל האטב).', go: '#/payments', k: 'שילמתי העברה תשלום רישום' },
    { c: 'contractor', q: 'מה ההבדל בין דרישת תשלום לתשלום?', a: 'דרישה = מה שהקבלן מבקש (כולל חישוב ההצמדה). תשלום = מה ששילמת בפועל. אבן דרך נסגרת כשהתשלומים מכסים את הדרישה.', k: 'הבדל דרישה תשלום' },
    { c: 'contractor', q: 'שילמתי סכום שונה מהדרישה', a: 'רושמים את הסכום ששולם בפועל. אם שילמת פחות — אבן הדרך תסומן "שולם חלקית" ויוצג כמה נשאר. אם הסכום כולל הצמדה ואין דרישה — האפליקציה תציע להזין קודם דרישה.', go: '#/payments', k: 'סכום שונה חלקי פער הפרש' },
    { c: 'contractor', q: 'איך משנים את לוח התשלומים?', a: 'בהגדרות ← לוח התשלומים: משנים אבני דרך, אחוזים וחודשים. סך האחוזים חייב להיות 100%.', go: '#/settings', k: 'אבני דרך לוח שינוי עריכה אחוזים' },
    { c: 'contractor', q: 'מה ההבדל בין המסלולים?', a: 'מסלול 1 — אבני דרך עם הצמדה למדד. מסלול 2 — קיבוע מחיר בלי הצמדה, בתוספת (ברירת מחדל 4%). מסלול 3 — תשלום מוקדם/במסירה בלי הצמדה, בתוספת (ברירת מחדל 7%) ולוח 7/13/80.', go: '#/settings', k: 'מסלול קיבוע מוקדם מסירה תוספת' },
    { c: 'contractor', q: 'איפה רואים כמה נשאר לשלם?', a: 'בדשבורד ובמסך "מרכז תשלומים": שולם, נשאר, והתשלום הבא הצפוי. לפירוט מלא — "דוחות וייצוא".', go: '#/payments', k: 'יתרה נשאר חוב סכום' },
    // מדד והצמדה
    { c: 'index', q: 'מה זה מדד תשומות הבנייה?', a: 'מדד שמפרסמת הלמ״ס ומשקף את עלויות הבנייה. בחוזים צמודים, חלק מהתשלומים מתעדכן לפי השינוי במדד ממדד הבסיס.', go: '#/calculator', k: 'מדד תשומות למס' },
    { c: 'index', q: 'מה זה "המדד הידוע"?', a: 'המדד האחרון שפורסם עד תאריך מסוים. הלמ״ס מפרסמת את המדד של כל חודש באמצע החודש הבא, ולכן בתחילת החודש "המדד הידוע" הוא של לפני חודשיים.', go: '#/calculator', k: 'ידוע מדד קובע פרסום חודש' },
    { c: 'index', q: 'איך מחושבת ההצמדה?', a: 'לפי ברירת המחדל: 20% הראשונים של המחיר פטורים, ומכל תשלום אחר 50% צמודים — כלומר עד 40% מהמחיר. זה תואם את חוק המכר (תיקון 9) לחוזים מ-7.7.2022. האחוזים ניתנים לשינוי בהגדרות לפי החוזה שלך.', go: '#/settings', k: 'הצמדה חישוב פטור צמוד חוק המכר 40' },
    { c: 'index', q: 'מה זה מדד הבסיס, ולמה צריך את החודש שלו?', a: 'מדד הבסיס הוא המדד שבחוזה, שממנו מחשבים את העלייה. החודש שלו מאפשר להמיר את מדדי הלמ״ס (שהבסיס שלהם מתחלף מדי כמה שנים) לבסיס של החוזה.', go: '#/settings', k: 'בסיס מדד חודש בסיס המרה' },
    { c: 'index', q: 'איך בודקים שהקבלן חישב נכון?', a: 'ב"מחשבון מדד": בוחרים אבן דרך או סכום, ותאריך, ומקבלים את ההצמדה לפי המדד הידוע באותו יום. משווים לסכום שבדרישה.', go: '#/calculator', k: 'בדיקה מחשבון אימות טעות' },
    { c: 'index', q: 'מה זו סימולציית המדד?', a: 'במסך "סימולציות" ← לשונית "סימולציית מדד": הערכה של כמה תשלמו בסוף לפי תרחישי עליית מדד שונים (שמרני, ממוצע, גבוה וכו׳), לכל אבן דרך ובסך הכול.', go: '#/simulation', k: 'סימולציה תחזית תרחיש עתיד' },
    { c: 'contractor', q: 'מה זו השוואת מסלולים?', a: 'במסך "סימולציות" ← לשונית "השוואת מסלולים": כמה תשלמו בסך הכול בכל אחד משלושת המסלולים, כמה עד המסירה וכמה במסירה, ונקודת האיזון — עד איזו עליית מדד (שנתית ומצטברת) מסלול ההצמדה זול יותר. אפשר לשנות שם את אחוזי התוספת לבדיקה בלבד, בלי לשמור.', go: '#/simulation', k: 'השוואה מסלולים איזה מסלול כדאי קיבוע הצמדה מוקדם נקודת איזון' },
    { c: 'index', q: 'המדד ירד — המחיר יורד?', a: 'בדרך כלל לא: לרוב החוזים יש "רצפה" — המדד לא יורד מתחת למדד הבסיס. אפשר לכבות את הרצפה בהגדרות אם החוזה שלך שונה.', go: '#/settings', k: 'ירידה רצפה מדד שלילי' },
    { c: 'index', q: 'מתי המדד מתעדכן באפליקציה?', a: 'אוטומטית, פעם ביום, מהלמ״ס. אין צורך להזין מדדים ידנית (אפשר, אם רוצים).', k: 'עדכון מדד אוטומטי' },
    // הוצאות
    { c: 'expenses', q: 'איך מוסיפים הוצאה?', a: 'במסך "הוצאות נוספות" ← "הוצאה חדשה": קטגוריה, שם, סכום וסטטוס.', go: '#/expenses', k: 'הוצאה חדשה הוספה' },
    { c: 'expenses', q: 'מה ההבדל בין תכנון, הצעת מחיר והתחייבות?', a: 'תכנון והצעת מחיר נכנסים רק לצפי. התחייבות נכנסת גם ל"לתשלום". אם רושמים תשלום על פריט בתכנון — הוא הופך אוטומטית להתחייבות.', go: '#/expenses', k: 'סטטוס תכנון הצעה התחייבות' },
    { c: 'expenses', q: 'איך מגדירים תקציב לקטגוריה?', a: 'נכנסים לקטגוריה ומזינים תקציב. כשהסכום עובר את התקציב תופיע התראת חריגה.', go: '#/expenses', k: 'תקציב חריגה קטגוריה' },
    { c: 'expenses', q: 'איך מוסיפים קטגוריה?', a: 'במסך "הוצאות נוספות" ← "קטגוריה חדשה".', go: '#/expenses', k: 'קטגוריה חדשה' },
    { c: 'expenses', q: 'איך רושמים תשלום על הוצאה?', a: 'בשורת ההוצאה ← סמל התשלום, או "רישום תשלום" במסך ההוצאות.', go: '#/expenses', k: 'תשלום הוצאה' },
    // משימות ויומן
    { c: 'tasks', q: 'איך מוסיפים משימה?', a: 'במסך "משימות" ← "משימה חדשה". עם תאריך יעד — תקבלו התראה כשהיא מתקרבת או באיחור.', go: '#/tasks', k: 'משימה חדשה תזכורת' },
    { c: 'tasks', q: 'מה זה יומן התיעוד?', a: 'מקום לתעד ביקורים באתר, ליקויים ושיחות — עם תמונות ומסמכים, ושיוך לאבן דרך או להוצאה.', go: '#/journal', k: 'יומן תיעוד ביקור תמונה ליקוי' },
    { c: 'tasks', q: 'מתי קופץ חלון ההתראות?', a: 'בפתיחת האפליקציה, רק כשיש התראה שעוד לא ראית. מה שכבר ראית לא יקפוץ שוב, גם לא במכשיר אחר. אפשר לכבות בהגדרות ← התראות.', go: '#/settings', k: 'התראות חלון קופץ כיבוי' },
    { c: 'tasks', q: 'איפה רואים את כל ההתראות?', a: 'בכרטיס "התראות" בדשבורד — תמיד מעודכן.', go: '#/dashboard', k: 'התראות רשימה' },
    // מסמכים
    { c: 'docs', q: 'איך מצרפים מסמך?', a: 'בכל שורה (תשלום, הוצאה, דרישה) — סמל האטב. או במסך "מסמכים" ← "צירוף מסמך", ובוחרים למה הוא שייך.', go: '#/documents', k: 'צירוף מסמך העלאה קובץ חשבונית קבלה' },
    { c: 'docs', q: 'איפה המסמכים נשמרים?', a: 'ב-Google Drive שלך, בתיקיית הפרויקט, בתתי-תיקיות לפי תחום (קבלן, הוצאות נוספות, מסמכים כלליים).', k: 'דרייב תיקייה שמירה' },
    { c: 'docs', q: 'איך מוצאים מסמך?', a: 'במסך "מסמכים" — סינון לפי תחום (קבלן, הוצאות, יומן) וחיפוש.', go: '#/documents', k: 'חיפוש סינון מסמך' },
    // פרויקטים
    { c: 'projects', q: 'איך פותחים פרויקט נוסף?', a: 'לוחצים על שם הפרויקט מתחת לכותרת ← "פרויקט חדש". או בהגדרות ← פרויקטים.', go: '#/settings', k: 'פרויקט חדש נוסף דירה שנייה' },
    { c: 'projects', q: 'איך עוברים בין פרויקטים?', a: 'לוחצים על שם הפרויקט מתחת לכותרת ובוחרים פרויקט מהרשימה.', k: 'מעבר החלפה בורר' },
    { c: 'projects', q: 'מה ההבדל בין ארכיון למחיקה?', a: 'ארכיון — הפרויקט יורד מהרשימה אבל נשאר ב-Drive, ואפשר לשחזר בכל עת. מחיקה — הפרויקט עובר לסל של Drive (אפשר לשחזר משם 30 יום).', go: '#/settings', k: 'ארכיון מחיקה שחזור סל' },
    { c: 'projects', q: 'איך מתחילים פרויקט מחדש?', a: 'בהגדרות ← פרויקטים ← "איפוס…". בוחרים אם לשמור עותק בארכיון או להעביר לסל, ומקלידים "אפס".', go: '#/settings', k: 'איפוס מחדש ריק' },
    { c: 'projects', q: 'כמה פרויקטים אפשר?', a: 'המספר נקבע על ידי מפעיל האפליקציה (בדרך כלל 2 פעילים). פרויקטים בארכיון לא נספרים.', k: 'מגבלה כמה פרויקטים' },
    // חשבון ופרטיות
    { c: 'account', q: 'איפה הנתונים שלי נשמרים, ומי רואה אותם?', a: 'רק ב-Google Drive שלך, בתיקייה "פרויקט הבית שלי". לאפליקציה אין שרת, ואף אחד — גם לא המפעיל — לא רואה את נתוני הפרויקט.', k: 'פרטיות נתונים מי רואה שרת' },
    { c: 'account', q: 'איך מורידים את כל הנתונים?', a: 'ב"דוחות וייצוא" ← "ייצוא כל הנתונים" — קובץ אקסל עם הכול.', go: '#/reports', k: 'גיבוי ייצוא אקסל הורדה' },
    { c: 'account', q: 'כתוב לי "אין גישה כרגע"', a: 'המפעיל הגביל את הגישה. אם מופיע טופס — שלחו בקשת גישה ותקבלו מייל כשהיא תאושר. אם החשבון הושבת — פנו למפעיל.', k: 'אין גישה חסום בקשה אישור' },
    { c: 'account', q: 'מה זה "הקבוצה שלי"?', a: 'מסך למנהלים בלבד: המשתמשים שנרשמו דרך קישור ההזמנה שלהם, בקשות גישה ודוח פעילות. מנהל רואה רק פעילות — לעולם לא נתוני פרויקט.', go: '#/group', k: 'מנהל קבוצה הזמנה' },
    { c: 'account', q: 'איך מתנתקים או מחליפים חשבון?', a: 'בתפריט הצד, מתחת לשם שלך ← "התנתקות". בנייד: "עוד" ← התנתקות.', k: 'התנתקות יציאה חשבון אחר' },
    { c: 'account', q: 'איך מדווחים על תקלה או מציעים רעיון?', a: '"משוב" בתפריט (בנייד: "עוד" ← שליחת משוב). ההודעה נשלחת עם המייל שלך וסוג המכשיר — בלי נתוני הפרויקט.', k: 'משוב תקלה באג רעיון' }
  ];
  var FAQ_PREFIX = /^(וכש|שכש|כשה|וה|וב|ול|ומ|וש|שה|שב|של|שמ|בה|לה|מה|ה|ו|ב|ל|מ|ש|כ)/;
  function faqNorm(t) {
    return String(t || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[״"'׳`.,?!:;()\-–—/]/g, ' ')
      .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
  }
  function faqStem(w) {
    if (w.length > 3) w = w.replace(FAQ_PREFIX, function (p) { return w.length - p.length >= 3 ? '' : p; });
    if (w.length > 4) w = w.replace(/(ים|ות|יות)$/, '');
    return w;
  }
  function faqTokens(t) { return faqNorm(t).split(/\s+/).filter(function (w) { return w.length > 1; }).map(faqStem); }
  var faqIndex = null;
  function faqScore(item, qt) {
    if (!faqIndex) faqIndex = FAQ.map(function (f) { return { q: faqTokens(f.q), k: faqTokens(f.k), a: faqTokens(f.a) }; });
    var ix = faqIndex[FAQ.indexOf(item)], s = 0;
    var hit = function (list, w) { return list.some(function (x) { return x === w || (w.length >= 3 && x.length >= 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0)); }); };
    qt.forEach(function (w) { if (hit(ix.q, w)) s += 3; else if (hit(ix.k, w)) s += 2; else if (hit(ix.a, w)) s += 1; });
    return s;
  }
  var faqState = { q: '', cat: '' };
  function faqResults() {
    var qt = faqTokens(faqState.q);
    if (qt.length) return FAQ.map(function (f) { return { f: f, s: faqScore(f, qt) }; }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 12).map(function (x) { return x.f; });
    return FAQ.filter(function (f) { return !faqState.cat || f.c === faqState.cat; });
  }
  function faqListHtml() {
    var list = faqResults();
    return list.length ? list.map(function (f) {
      return '<details class="faq-item"><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p>' +
        (f.go && !(state.noProject && f.go !== '#/group') ? '<button type="button" class="btn btn-secondary btn-sm" data-action="faq-go" data-href="' + f.go + '">קח אותי לשם ←</button>' : '') + '</details>';
    }).join('') : '<p class="muted">לא מצאתי תשובה לזה.</p>';
  }
  function openFaq(cat) {
    faqState = { q: '', cat: cat || '' };
    form = { kind: 'faq', data: {} };
    openModal('עזרה', '<input type="search" id="faq-q" class="faq-search" placeholder="על מה תרצה לשאול?" autocomplete="off">' +
      '<div class="faq-cats" id="faq-cats">' + [['', 'הכול']].concat(FAQ_CATS).map(function (c) { return '<button type="button" class="chip' + (faqState.cat === c[0] ? ' on' : '') + '" data-action="faq-cat" data-cat="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="faq-list" id="faq-list">' + faqListHtml() + '</div>' +
      '<div class="faq-foot"><span class="muted small">לא מצאת?</span> <button type="button" class="link-btn" data-action="faq-ask">שליחת שאלה במשוב</button></div>');
    setTimeout(function () { var i = $('faq-q'); if (i && window.matchMedia && matchMedia('(pointer:fine)').matches) i.focus(); }, 50);
  }
  function faqRedraw() {
    $('faq-list').innerHTML = faqListHtml();
    document.querySelectorAll('#faq-cats .chip').forEach(function (b) { b.classList.toggle('on', !faqState.q && b.getAttribute('data-cat') === faqState.cat); });
  }
  function onFaqAction(name, btn) {
    if (name === 'faq-open') { var r = currentRoute(); openFaq(btn.hasAttribute('data-here') ? (FAQ_BY_ROUTE[r && r.id] || '') : ''); return; }
    if (name === 'faq-cat') { faqState.cat = btn.getAttribute('data-cat'); faqState.q = ''; $('faq-q').value = ''; faqRedraw(); return; }
    if (name === 'faq-go') { closeModal(); location.hash = btn.getAttribute('data-href'); return; }
    if (name === 'faq-ask') { if (DEMO) { toast('בהדגמה אין שליחת משוב.', ''); return; } var q = faqState.q; closeModal(); openFeedback(); form.data.fbKind = 'other'; var sel = document.querySelector('[data-mf=fbKind]'); if (sel) sel.value = 'other'; if (q) { form.data.text = 'שאלה: ' + q; $('m-text').value = form.data.text; } return; }
  }
  function openFeedback() {
    form = { kind: 'fb', data: { fbKind: 'idea', text: '', contactOk: 'true' } };
    openModal('שליחת משוב', '<p class="hint">מצאת תקלה? יש רעיון לשיפור? כל משוב עוזר. ההודעה נשלחת עם המייל שלך, גרסת האפליקציה וסוג המכשיר — בלי נתוני הפרויקט.</p>' +
      '<div class="fields">' + ff('fbKind', 'סוג', { type: 'select', options: FB_KINDS }) +
      '<div class="field wide"><label for="m-text">מה תרצה לספר? <span class="req">*</span></label><textarea id="m-text" data-mf="text" rows="5" placeholder="לדוגמה: במסך ההוצאות, כשלוחצים על… קורה…"></textarea></div>' +
      '<label class="sim-check wide"><input type="checkbox" id="fb-contact" checked> אפשר לחזור אליי במייל</label></div>' +
      '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="send-feedback">שליחה</button></div>');
  }
  function sendFeedback(btn) {
    var d = form.data, text = String(d.text || '').trim(), contact = !!($('fb-contact') && $('fb-contact').checked);
    if (text.length < 3) { showErrors('m-err', ['יש לכתוב כמה מילים']); return; }
    var kind = (FB_KINDS.filter(function (k) { return k[0] === d.fbKind; })[0] || FB_KINDS[2])[1];
    var where = (currentRoute() || {}).title || '';
    if (logUrlOk() && state.user) {
      btn.disabled = true;
      postLog(JSON.stringify({ event: 'feedback', email: state.user.email, name: state.user.name || '', kind: kind, text: text.slice(0, 2000), contact: contact ? 'כן' : 'לא', device: deviceLabel(), version: APP_VERSION, page: where }))
        .then(function () { closeModal(); toast('תודה! המשוב נשלח', 'ok'); }, function () { toast('השליחה נכשלה. בדוק את החיבור ונסה שוב.', 'err'); })
        .then(function () { btn.disabled = false; });
      return;
    }
    if (CFG.CONTACT_EMAIL) {
      location.href = 'mailto:' + CFG.CONTACT_EMAIL + '?subject=' + encodeURIComponent('משוב: ' + kind + ' — Home Manager Payments') +
        '&body=' + encodeURIComponent(text + '\n\n— גרסה ' + APP_VERSION + ' · ' + deviceLabel() + ' · מסך: ' + where);
      closeModal(); return;
    }
    toast('שליחת משוב לא הוגדרה', 'err');
  }


  function handleError(e) {
    console.error('[HMP]', e);
    if (e instanceof AuthError) {
      if (e.code === 'scope') {
        var box = $('login-err');
        box.innerHTML = '<b>לא אושרה גישה ל-Google Drive.</b><br>במסך של Google צריך <b>לסמן את התיבה</b> ליד "הצגה, עריכה, יצירה ומחיקה רק של הקבצים הספציפיים ב-Google Drive…" ואז ללחוץ "המשך". בלי זה האפליקציה לא יכולה לשמור את הנתונים שלך.<br>לחץ שוב על הכפתור כדי לנסות.';
        box.hidden = false;
        if (!$('screen-app').hidden) { showReconnect(); toast('לא אושרה גישה ל-Google Drive — יש לסמן את התיבה במסך של Google', 'err'); return; }
        showLogin(); return;
      }
      if (!$('screen-app').hidden) { showReconnect(); return; }
      showLogin(); toast(e.message, 'err'); return;
    }
    if (!navigator.onLine) { toast('אין חיבור לאינטרנט. הנתונים לא נשמרו.', 'err'); return; }
    toast(e.message || 'אירעה שגיאה', 'err');
    if (!$('screen-loading').hidden) showLogin();
  }

  // ---------- ניווט ----------
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    stages: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>',
    pay: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    expenses: '<path d="M4 7h16v13H4z"/><path d="M9 7V4h6v3"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    docs: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    contacts: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', right: '<path d="m9 18 6-6-6-6"/>',
    clip: '<path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3L15 7.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    chat: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    tasks: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sim: '<path d="M3 20h18"/><path d="m4 16 5-5 4 3 7-8"/><path d="M16 6h4v4"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    report: '<path d="M5 3h14v18H5z"/><path d="M9 16v-3M12 16V9M15 16v-5"/>',
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    menu: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
  };
  var ROUTES = [
    { id: 'dashboard', title: 'דשבורד', icon: 'home', mobile: true },
    { id: 'contractor', title: 'קבלן ואבני דרך', short: 'אבני דרך', icon: 'stages', mobile: true },
    { id: 'expenses', title: 'הוצאות נוספות', short: 'הוצאות', icon: 'expenses', mobile: true },
    { id: 'payments', title: 'מרכז תשלומים', short: 'תשלומים', icon: 'pay', mobile: true },
    { id: 'tasks', title: 'משימות', icon: 'tasks' },
    { id: 'journal', title: 'יומן תיעוד', icon: 'camera' },
    { id: 'contacts', title: 'אנשי קשר', icon: 'contacts' },
    { id: 'documents', title: 'מסמכים', icon: 'docs' },
    { id: 'reports', title: 'דוחות וייצוא', icon: 'report' },
    { id: 'calculator', title: 'מחשבון מדד', icon: 'calc' },
    { id: 'simulation', title: 'סימולציות', navTitle: 'סימולציות', short: 'סימולציות', icon: 'sim' },
    { id: 'settings', title: 'הגדרות', icon: 'settings' },
    { id: 'group', title: 'הקבוצה שלי', icon: 'contacts', mgr: true },
    { id: 'admin', title: 'ניהול', icon: 'shield', admin: true },
    { id: 'info', title: 'אודות', icon: 'info', foot: true },
    { id: 'more', title: 'עוד', icon: 'menu', mobile: true, mobileOnly: true }
  ];
  var HIDDEN_ROUTES = [{ id: 'setup', title: 'הגדרת פרויקט', icon: 'settings' }, { id: 'stage', title: 'אבן דרך', icon: 'stages', nav: 'contractor' }, { id: 'category', title: 'קטגוריה', icon: 'expenses', nav: 'expenses' }];
  function icon(name, size) {
    size = size || 20;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function buildNav() {
    $('nav').innerHTML = ROUTES.filter(function (r) { return !r.mobileOnly && !r.foot && routeVisible(r); }).map(function (r) {
      var off = !r.admin && !featureOn(r.id); // לבעלים: לשונית שכובתה למשתמשים
      return '<a href="#/' + r.id + '" data-route="' + r.id + '" title="' + r.title + (off ? ' (כבויה למשתמשים)' : '') + '"' + (off ? ' class="nav-off"' : '') + '>' + icon(r.icon) + '<span>' + (r.navTitle || r.title) + '</span></a>';
    }).join('');
    applyNavCollapsed();
    var bn = ROUTES.filter(function (r) { return r.mobile && routeVisible(r); });
    if (state.noProject) bn = ROUTES.filter(function (r) { return r.mgr; }).concat(bn);
    $('bottomnav').innerHTML = bn.map(function (r) {
      return '<a href="#/' + r.id + '" data-route="' + r.id + '">' + icon(r.icon) + '<span>' + (r.short || r.title) + '</span></a>';
    }).join('');
  }
  function navCollapsed() { try { return localStorage.getItem('hmp.navCollapsed') === '1'; } catch (e) { return false; } }
  function applyNavCollapsed() {
    var c = navCollapsed(), b = document.querySelector('.nav-toggle');
    document.documentElement.classList.toggle('nav-collapsed', c);
    if (b) { var l = c ? 'הרחבת התפריט' : 'צמצום התפריט'; b.setAttribute('aria-label', l); b.title = l; b.setAttribute('aria-expanded', String(!c)); }
  }
  function currentRoute() {
    var parts = (location.hash || '').replace(/^#\//, '').split('/');
    var id = parts[0];
    var r = ROUTES.concat(HIDDEN_ROUTES).filter(function (x) { return x.id === id; })[0] || ROUTES[0];
    routeParam = parts.length > 1 ? decodeURIComponent(parts.slice(1).join('/')) : '';
    return r;
  }
  var lastRoute = null, routeParam = '';
  function route() {
    if ($('screen-app').hidden) return;
    var r = currentRoute();
    if (!routeVisible(r)) { location.replace(state.noProject ? '#/group' : '#/dashboard'); return; }
    if (r.id !== lastRoute) {
      if (r.id === 'settings') draft = makeDraft();
      if (r.id === 'setup') startWizard();
      if (r.id === 'calculator') initCalcPage();
    }
    lastRoute = r.id;
    document.querySelectorAll('[data-route]').forEach(function (a) {
      if (a.getAttribute('data-route') === (r.nav || r.id)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('view-title').textContent = r.title;
    $('view-sub').textContent = state.noProject ? 'אין פרויקט · פתיחת פרויקט' : (state.s.projectName || '');
    var view = $('view');
    if ($('modal').open) closeModal();
    view.innerHTML = (VIEWS[r.id] || placeholder)(r, routeParam);
    afterRender(r.id);
    view.focus({ preventScroll: true });
  }
  function rerender() { route(); }
  function renderUser() {
    var u = state.user || {};
    $('user-box').innerHTML = '<div><b>' + esc(u.name || '') + '</b></div><div>' + esc(u.email || '') + '</div>';
  }

  // ---------- טיוטה (אשף / הגדרות) ----------
  var KEYS = ['projectName', 'address', 'aptNo', 'contractor', 'signDate', 'deliveryDate', 'basePrice', 'track', 'fixSurcharge', 't3Surcharge',
    'baseIndex', 'baseIndexMonth', 'baseIndexLabel', 'exemptPct', 'linkedPct', 'indexRule', 'indexFloor', 'vatMode', 'vatRate'];
  function makeDraft() {
    var d = {};
    var tr = defOf('track');
    KEYS.forEach(function (k) { d[k] = state.s[k] != null && state.s[k] !== '' ? state.s[k] : (tr[k] != null ? String(tr[k]) : (C.DEFAULT_SETTINGS[k] || '')); });
    d.stages = state.stages.length ? clone(state.stages) : defOf('stages').map(function (x) { x.indexExempt = 'auto'; return x; });
    var t3 = null;
    try { t3 = state.s.t3Schedule ? JSON.parse(state.s.t3Schedule) : null; } catch (e) { t3 = null; }
    d.t3 = t3 && t3.length ? t3 : defOf('t3');
    return d;
  }
  function draftList() { return String(draft.track) === '3' ? draft.t3 : draft.stages; }
  function startWizard() { draft = makeDraft(); wizardStep = 1; }

  // ---------- רכיבי טפסים ----------
  function field(key, label, opts) {
    opts = opts || {};
    var v = draft[key] == null ? '' : draft[key];
    var id = 'f-' + key;
    var req = opts.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    var input;
    if (opts.type === 'select') {
      input = '<select id="' + id + '" data-k="' + key + '">' + opts.options.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select>';
    } else {
      input = '<input id="' + id + '" data-k="' + key + '" type="' + (opts.type || 'text') + '" value="' + esc(v) + '"' +
        (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + (opts.step ? ' step="' + opts.step + '"' : '') +
        (opts.min != null ? ' min="' + opts.min + '"' : '') + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') +
        (opts.required ? ' required aria-required="true"' : '') + (opts.money ? ' data-money="1"' : '') + '>';
    }
    var hint = opts.money ? '<div class="hint num" id="h-' + key + '">' + (v ? C.fmtMoney(C.num(v)) : '') + '</div>' :
      (opts.hint ? '<div class="hint">' + opts.hint + '</div>' : '');
    return '<div class="field' + (opts.wide ? ' wide' : '') + '"><label for="' + id + '">' + label + req + '</label>' + input + hint + '</div>';
  }
  function trackPicker() {
    return '<div class="tracks" role="radiogroup" aria-label="מסלול חוזה">' + [1, 2, 3].map(function (t) {
      var on = String(draft.track) === String(t);
      var desc = t === 1 ? 'הצמדה חלקית למדד תשומות הבנייה. ' + esc(draft.exemptPct) + '% ראשונים פטורים, ' + esc(draft.linkedPct) + '% מכל תשלום צמוד.' :
        t === 2 ? 'תוספת קבועה של ' + esc(draft.fixSurcharge) + '% למחיר, בלי מדד. אותו לוח אבני דרך.' :
          'תוספת של ' + esc(draft.t3Surcharge) + '% למחיר, בלי מדד. חלק בהתחלה והיתרה במסירה.';
      return '<button type="button" role="radio" aria-checked="' + on + '" class="track' + (on ? ' on' : '') + '" data-action="pick-track" data-track="' + t + '">' +
        '<span class="track-title">' + (on ? icon('check', 18) : '') + C.TRACKS[t].name + '</span><span class="track-desc">' + desc + '</span></button>';
    }).join('') + '</div>';
  }
  function trackParams() {
    var t = String(draft.track);
    if (t === '2') return '<div class="fields">' + field('fixSurcharge', 'תוספת קיבוע (%)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0 }) + '</div>';
    if (t === '3') return '<div class="fields">' + field('t3Surcharge', 'תוספת למחיר (%)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0 }) + '</div>';
    return '';
  }
  function indexFields() {
    return '<div class="fields">' +
      field('baseIndex', 'מדד בסיס', { type: 'number', step: 'any', inputmode: 'decimal', placeholder: 'לדוגמה 143.5545', hint: 'כפי שכתוב בחוזה. אפשר להשלים גם אחר כך.' }) +
      field('baseIndexMonth', 'חודש מדד הבסיס', { type: 'month', hint: '<span id="base-hint">' + baseIndexHint() + '</span>' + (state.cbs ? ' <button type="button" class="link-btn" data-action="fill-base">מלא מדד לפי הלמ״ס</button>' : '') }) +
      field('baseIndexLabel', 'בסיס המדד בחוזה (לתיעוד)', { placeholder: 'לדוגמה: יולי 2011 = 100', hint: 'לא משפיע על החישוב.' }) +
      field('exemptPct', 'חלק פטור ממדד בתחילת החוזה (%)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0 }) +
      field('linkedPct', 'אחוז צמוד מכל תשלום (%)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0 }) +
      field('indexRule', 'מדד קובע', { type: 'select', options: [['request', 'המדד הידוע במועד דרישת התשלום'], ['payment', 'המדד הידוע במועד התשלום בפועל']] }) +
      field('indexFloor', 'ירידת מדד', { type: 'select', options: [['true', 'לא יורד מתחת למדד הבסיס'], ['false', 'מחושב גם בירידה']] }) +
      '</div>';
  }
  function baseIndexHint() {
    if (!draft) return '';
    if (!state.cbs) return 'שירות המדד האוטומטי עדיין לא פעיל.';
    var ym = C.ymKey(draft.baseIndexMonth); if (!ym) return '';
    var v = cbsValue(ym.y, ym.m);
    if (v == null) return 'אין נתון בלמ״ס לחודש הזה.';
    var out = 'בלמ״ס: ' + v + (state.cbs.base ? ' (בסיס ' + esc(state.cbs.base) + ')' : '') + '.';
    var bi = C.num(draft.baseIndex);
    if (bi > 0) {
      var f = bi / v;
      out += Math.abs(f - 1) < 0.0005 ? ' החוזה באותו בסיס.' : ' מקדם המרה לבסיס החוזה: ' + f.toFixed(5) + '. מדדים מהלמ״ס יומרו אוטומטית.';
    }
    var lat = cbsLatest();
    if (lat) out += ' <span class="muted">· מדד אחרון במערכת: ' + C.monthName(lat.y, lat.m) + (state.cbs.updatedAt ? ', עודכן ' + fmtDateTime(state.cbs.updatedAt) : '') + '. בדיקה אוטומטית כל ערב.</span>';
    return out;
  }
  function stageEditor() {
    var t = String(draft.track);
    var list = draftList();
    var rows = list.map(function (st, i) {
      var exemptSel = t === '1' ? '<select data-se="indexExempt" data-i="' + i + '" aria-label="הצמדה בשורה ' + (i + 1) + '">' +
        [['auto', 'אוטומטי'], ['yes', 'פטור'], ['no', 'צמוד']].map(function (o) {
          return '<option value="' + o[0] + '"' + ((st.indexExempt || 'auto') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select>' : '';
      return '<div class="se-row">' +
        '<span class="se-n">' + (i + 1) + '</span>' +
        '<input class="se-name" data-se="name" data-i="' + i + '" value="' + esc(st.name) + '" aria-label="שם שורה ' + (i + 1) + '" placeholder="שם התשלום">' +
        '<label class="se-pct"><input data-se="pct" data-i="' + i + '" type="number" step="any" inputmode="decimal" value="' + esc(st.pct) + '" aria-label="אחוז שורה ' + (i + 1) + '"><span>%</span></label>' +
        '<label class="se-month"><span>חודש</span><input data-se="month" data-i="' + i + '" type="number" step="1" min="0" inputmode="numeric" value="' + esc(st.month) + '" aria-label="חודש שורה ' + (i + 1) + '"></label>' +
        exemptSel +
        '<span class="se-amt num" id="se-amt-' + i + '"></span>' +
        '<span class="se-tools">' +
        '<button type="button" class="icon-btn" data-action="se-up" data-i="' + i + '" aria-label="הזז למעלה"' + (i === 0 ? ' disabled' : '') + '>' + icon('up', 18) + '</button>' +
        '<button type="button" class="icon-btn" data-action="se-down" data-i="' + i + '" aria-label="הזז למטה"' + (i === list.length - 1 ? ' disabled' : '') + '>' + icon('down', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="se-del" data-i="' + i + '" aria-label="מחק שורה">' + icon('trash', 18) + '</button>' +
        '</span></div>';
    }).join('');
    return '<div class="se" id="stage-editor">' + rows + '</div>' +
      '<div class="se-foot"><button type="button" class="btn btn-secondary btn-sm" data-action="se-add">' + icon('plus', 18) + 'הוסף שורה</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="se-reset">טען ברירת מחדל</button>' +
      '<span class="se-sum" id="se-sum"></span></div>' +
      (t === '1' ? '<p class="hint">"אוטומטי" = פטור ממדד עד ' + esc(draft.exemptPct) + '% הראשונים של החוזה, וצמוד בשאר.</p>' : '');
  }
  function updateEditorSummary() {
    var list = draftList();
    var sched = C.schedule(draft, list);
    sched.forEach(function (r, i) {
      var el = $('se-amt-' + i);
      if (el) el.textContent = C.num(draft.basePrice) ? C.fmtMoney(r.base) : '';
    });
    var sum = C.sumPct(list);
    var el = $('se-sum');
    if (el) {
      var ok = Math.abs(sum - 100) < 0.001;
      el.className = 'se-sum ' + (ok ? 'ok' : 'bad');
      el.textContent = 'סה״כ ' + sum + '%' + (ok ? ' ✓' : ' — צריך 100%');
    }
    var eff = $('eff-price');
    if (eff) eff.textContent = C.num(draft.basePrice) ? C.fmtMoney(C.effectivePrice(draft)) : '—';
  }

  // ---------- אשף ----------
  var WIZ = [
    { t: 'פרטי הפרויקט', d: 'כל השדות כאן אופציונליים.' },
    { t: 'תאריכים', d: 'תאריך החתימה משמש לחישוב מועדי התשלומים.' },
    { t: 'מחיר ומסלול', d: 'בחר את המסלול שבחוזה שלך. אפשר לשנות אחר כך בהגדרות.' },
    { t: 'הצמדה למדד', d: 'רלוונטי רק למסלול אבני דרך עם הצמדה.' },
    { t: 'לוח תשלומים', d: 'נטען לוח ברירת מחדל. ערוך לפי החוזה שלך, או אשר כמו שהוא.' },
    { t: 'סיכום', d: 'בדוק שהכול נכון. אפשר לחזור לכל שלב ולתקן.' }
  ];
  function wizSummary() {
    var d = draft, t = String(d.track), list = draftList(), sp = C.sumPct(list);
    var row = function (k, v) { return v === '' || v == null ? '' : kv(k, v); };
    var g = function (title, inner) { return inner ? '<div class="sum-grp"><h3>' + title + '</h3>' + inner + '</div>' : ''; };
    var bm = C.ymKey(d.baseIndexMonth);
    return '<div class="wiz-sum">' +
      g('פרויקט', row('שם', esc(d.projectName)) + row('קבלן', esc(d.contractor)) + row('כתובת', esc(d.address ? d.address + (d.aptNo ? ', דירה ' + d.aptNo : '') : ''))) +
      g('תאריכים', row('חתימה', d.signDate ? '<span class="num">' + C.fmtDate(d.signDate) + '</span>' : '') + row('מסירה משוערת', d.deliveryDate ? '<span class="num">' + C.fmtDate(d.deliveryDate) + '</span>' : '')) +
      g('מחיר ומסלול', row('מחיר בסיס', '<span class="num">' + C.fmtMoney(C.num(d.basePrice)) + '</span>') + row('מסלול', esc(C.TRACKS[t].name)) +
        (t !== '1' ? row('מחיר אפקטיבי', '<span class="num">' + C.fmtMoney(C.effectivePrice(d)) + '</span>') : '')) +
      (t === '1' ? g('הצמדה', row('מדד בסיס', d.baseIndex ? '<span class="num">' + esc(d.baseIndex) + '</span>' : '<span class="badge warn">לא הוזן</span>') +
        row('חודש בסיס', bm ? C.monthName(bm.y, bm.m) : '<span class="badge warn">לא הוזן</span>') +
        row('חלק פטור', C.fmtPct(C.num(d.exemptPct))) + row('אחוז צמוד בכל תשלום', C.fmtPct(C.num(d.linkedPct))) +
        row('ירידה מתחת למדד הבסיס', String(d.indexFloor) === 'false' ? 'מותרת' : 'לא')) : '') +
      g('לוח תשלומים', row('אבני דרך', list.length) + row('סה״כ אחוזים', '<span class="' + (Math.abs(sp - 100) > 0.01 ? 'badge warn' : 'num') + '">' + C.fmtPct(sp) + '</span>') +
        row('תשלום ראשון', list[0] ? esc(list[0].name) + ' · ' + C.fmtPct(C.num(list[0].pct)) : '') + row('תשלום אחרון', list.length ? esc(list[list.length - 1].name) : '')) +
      g('תצוגה', row('סכומים', 'כולל מע״מ (' + esc(d.vatRate || '18') + '%) · אפשר לשנות בהגדרות')) +
      '</div><label class="sim-check wiz-alerts"><input type="checkbox" id="wiz-alerts"' + ((d.alertsPopup || uval('alertsPopup')) === 'false' ? '' : ' checked') + '> להציג חלון התראות בפתיחת האפליקציה — רק כשיש התראה חדשה (אפשר לשנות בהגדרות)</label>';
  }
  function wizardView() {
    var n = wizardStep;
    var skipIndex = String(draft.track) !== '1';
    var steps = WIZ.map(function (w, i) {
      var cls = i + 1 === n ? 'on' : (i + 1 < n ? 'done' : '');
      if (i === 3 && skipIndex) cls += ' skip';
      return '<li class="' + cls + '"><span>' + (i + 1) + '</span><b>' + w.t + '</b></li>';
    }).join('');
    var body = '';
    if (n === 1) body = '<div class="fields">' + field('projectName', 'שם הפרויקט', { placeholder: 'לדוגמה: הדירה ברחובות' }) +
      field('contractor', 'קבלן / חברה יזמית') + field('address', 'כתובת') + field('aptNo', 'מספר דירה') + '</div>';
    if (n === 2) body = '<div class="fields">' + field('signDate', 'תאריך חתימת החוזה', { type: 'date', required: true }) +
      field('deliveryDate', 'מסירה משוערת', { type: 'date' }) + '</div>';
    if (n === 3) body = '<div class="fields">' + field('basePrice', 'מחיר הבסיס בחוזה (₪)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0, required: true, money: true }) + '</div>' +
      '<div class="label">מסלול החוזה <span class="req">*</span></div>' + trackPicker() + trackParams() +
      '<div class="kv"><span class="k">מחיר אפקטיבי</span><b class="num" id="eff-price"></b></div>';
    if (n === 4) body = indexFields();
    if (n === 5) body = stageEditor() + '<div class="kv"><span class="k">מחיר אפקטיבי</span><b class="num" id="eff-price"></b></div>';
    if (n === 6) body = wizSummary();
    var last = n === 6;
    return '<section class="card wizard">' +
      '<ol class="steps">' + steps + '</ol>' +
      '<div><h2>' + WIZ[n - 1].t + '</h2><p class="muted small" style="margin:4px 0 0">' + WIZ[n - 1].d + '</p></div>' +
      body +
      '<div class="error-box" id="wiz-err" hidden></div>' +
      '<div class="wiz-nav">' +
      (n > 1 ? '<button type="button" class="btn btn-ghost" data-action="wiz-back">הקודם</button>' : '<span></span>') +
      (last ? '<div class="row">' + (canInstall() ? '<button type="button" class="btn btn-secondary" data-action="wiz-finish" data-install="1">' + icon('download', 16) + 'שמירה והתקנת האפליקציה</button>' : '') +
        '<button type="button" class="btn btn-primary" data-action="wiz-finish">סיום ושמירה</button></div>'
        : '<button type="button" class="btn btn-primary" data-action="wiz-next">הבא</button>') +
      '</div></section>';
  }
  function wizValidate(n) {
    var errs = [];
    if (n === 2 && !draft.signDate) errs.push('יש להזין תאריך חתימה');
    if (n === 2 && draft.signDate && draft.deliveryDate && draft.deliveryDate < draft.signDate) errs.push('תאריך המסירה לפני תאריך החתימה');
    if (n === 3 && !(C.num(draft.basePrice) > 0)) errs.push('יש להזין מחיר בסיס');
    if (n === 4) {
      var ex = C.num(draft.exemptPct, -1), lk = C.num(draft.linkedPct, -1);
      if (ex < 0 || ex > 100) errs.push('החלק הפטור צריך להיות בין 0 ל-100');
      if (lk < 0 || lk > 100) errs.push('האחוז הצמוד צריך להיות בין 0 ל-100');
      if (draft.baseIndex && !(C.num(draft.baseIndex) > 0)) errs.push('מדד הבסיס לא תקין');
    }
    if (n === 5) errs = errs.concat(C.validateStages(draftList()).errors);
    return errs;
  }
  function showErrors(boxId, errs) {
    var b = $(boxId);
    if (!b) return;
    b.hidden = !errs.length;
    b.innerHTML = errs.map(esc).join('<br>');
    if (errs.length) b.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function draftSettingsPayload() {
    var o = {};
    KEYS.forEach(function (k) { o[k] = draft[k]; });
    o.t3Schedule = JSON.stringify(draft.t3.map(function (x) { return { name: x.name, pct: C.num(x.pct), month: C.num(x.month) }; }));
    return o;
  }
  function finishWizard(btn) {
    var errs = wizValidate(5).concat(wizValidate(2)).concat(wizValidate(3));
    if (errs.length) { showErrors('wiz-err', errs); return; }
    if (btn.hasAttribute('data-install')) installApp(); // חייב לקרות מיד בלחיצה (דרישת הדפדפן)
    btn.disabled = true;
    var payload = draftSettingsPayload();
    payload.setupComplete = 'true';
    var uPay = {};
    if (draft.alertsPopup != null && draft.alertsPopup !== (uval('alertsPopup') === 'false' ? 'false' : 'true')) uPay.alertsPopup = draft.alertsPopup === 'false' ? 'false' : 'true';
    if (!uval('seenVersion')) uPay.seenVersion = APP_VERSION;
    if (Object.keys(uPay).length) saveUser(uPay).catch(function () {});
    var seedSc = customDefaults().scenarios && !state.scenarios.length ? defOf('scenarios') : null, tNow = nowIso();
    withSync(saveStages(draft.stages).then(function () { return saveSettings(payload); })
      .then(function () { return seedSc ? replaceRows('Scenarios', seedSc.map(function (x) { return { id: x.id, name: x.name, y1: x.y1, y2: x.y2, y3: x.y3, y4: x.y4, y5: x.y5, updatedAt: tNow }; })).then(loadScenarios) : null; }), 'ההגדרות נשמרו')
      .then(function () {
        logActivity('setup', 'Settings', 'track=' + draft.track); syncProjectMeta();
        draft = null;
        location.hash = '#/dashboard';
        rerender();
      })
      .catch(handleError)
      .then(function () { btn.disabled = false; });
  }

  // ---------- הגדרות ----------
  function settingsView() {
    var t = String(draft.track);
    var appSec = '<section class="card" id="sec-app"><h2>אפליקציה</h2>' + kv('גרסה', '<span class="num">' + esc(APP_VERSION) + '</span>') +
      '<div id="install-status">' + installStatusHtml() + '</div>' +
      '<p class="hint">התקנה מוסיפה אייקון למסך הבית או לשולחן העבודה, והאפליקציה נפתחת במסך מלא. עדכונים מגיעים אוטומטית.</p></section>';
    var cloud = '<section class="card" id="sec-cloud"><h2>ענן וחשבון</h2>' +
      kv('חשבון', esc(state.user && state.user.email)) +
      kv('תיקיית הפרויקט ב-Drive', '<a href="' + esc(state.rootLink) + '" target="_blank" rel="noopener">' + esc(state.s.projectName || 'פתיחה') + '</a>') +
      kv('קובץ נתונים', '<a href="' + esc(state.sheetLink) + '" target="_blank" rel="noopener">' + esc(DATA_NAME) + '</a>') +
      kv('בדיקת שמירה אחרונה', '<span class="num" id="last-test">' + fmtDateTime(state.s.lastTest) + '</span>') +
      '<div class="row"><button type="button" class="btn btn-secondary btn-sm" data-action="test-save">בדיקת שמירה</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="logout">התנתקות</button>' +
      '<button type="button" class="btn btn-ghost btn-sm danger-text" data-action="revoke">ביטול הרשאות</button></div>' +
      '<p class="hint">התנתקות יוצאת מהאפליקציה בלבד. ביטול הרשאות מנתק את האפליקציה מחשבון Google שלך. הנתונים ב-Drive נשארים בשני המקרים.</p></section>';
    return (isSetup() ? '' : '<div class="banner"><span>ההגדרה הראשונית לא הושלמה.</span><a class="btn btn-sm btn-primary" href="#/setup">לאשף ההגדרה</a></div>') +
      '<section class="card" id="sec-project"><h2>פרטי פרויקט</h2><div class="fields">' +
      field('projectName', 'שם הפרויקט') + field('contractor', 'קבלן / חברה יזמית') + field('address', 'כתובת') + field('aptNo', 'מספר דירה') +
      field('signDate', 'תאריך חתימת החוזה', { type: 'date', required: true }) + field('deliveryDate', 'מסירה משוערת', { type: 'date' }) +
      '</div><div class="error-box" id="err-project" hidden></div>' +
      '<div class="row end"><button type="button" class="btn btn-primary" data-action="save-project">שמירה</button></div></section>' +

      '<section class="card" id="sec-contract"><h2>מחיר ומסלול</h2><div class="fields">' +
      field('basePrice', 'מחיר הבסיס בחוזה (₪)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0, required: true, money: true }) + '</div>' +
      trackPicker() + trackParams() +
      '<div class="kv"><span class="k">מחיר אפקטיבי</span><b class="num" id="eff-price"></b></div>' +
      (t === '1' ? '<h3 class="sub">הצמדה למדד</h3>' + indexFields() : '') +
      '<div class="error-box" id="err-contract" hidden></div>' +
      '<div class="row end"><button type="button" class="btn btn-primary" data-action="save-contract">שמירה</button></div></section>' +

      projectsSection() +
      '<section class="card" id="sec-alerts"><h2>התראות</h2><p class="hint">חלון שקופץ בפתיחת האפליקציה ומציג התראות חדשות: תשלומים ומשימות באיחור, דרישות פתוחות, משימות קרובות וחריגות מתקציב. קופץ רק כשיש משהו שעוד לא ראית.</p>' +
      admSwitch('id="set-alerts"', uval('alertsPopup') !== 'false', 'חלון התראות בפתיחה') + '</section>' +
      '<section class="card" id="sec-display"><h2>תצוגת סכומים</h2><p class="hint">כל הסכומים מוזנים ונשמרים כולל מע״מ. כאן בוחרים רק איך להציג אותם.</p><div class="fields">' +
      field('vatMode', 'הצגת סכומים', { type: 'select', options: [['incl', 'כולל מע״מ'], ['excl', 'ללא מע״מ']] }) +
      field('vatRate', 'שיעור מע״מ (%)', { type: 'number', step: 'any', inputmode: 'decimal', min: 0 }) +
      '</div><div class="row end"><button type="button" class="btn btn-primary" data-action="save-display">שמירה</button></div></section>' +
      '<section class="card" id="sec-stages"><h2>לוח תשלומים' + (t === '3' ? ' — מסלול מוקדם / במסירה' : '') + '</h2>' +
      stageEditor() +
      '<div class="error-box" id="err-stages" hidden></div>' +
      '<div class="row end"><button type="button" class="btn btn-primary" data-action="save-stages">שמירת הלוח</button></div></section>' +
      appSec + cloud;
  }
  function saveProject(btn) {
    var errs = [];
    if (!draft.signDate) errs.push('יש להזין תאריך חתימה');
    if (draft.signDate && draft.deliveryDate && draft.deliveryDate < draft.signDate) errs.push('תאריך המסירה לפני תאריך החתימה');
    showErrors('err-project', errs);
    if (errs.length) return;
    btn.disabled = true;
    var o = {};
    ['projectName', 'contractor', 'address', 'aptNo', 'signDate', 'deliveryDate'].forEach(function (k) { o[k] = draft[k]; });
    withSync(saveSettings(o), 'פרטי הפרויקט נשמרו').then(function () { logActivity('update', 'Settings', 'project'); $('view-sub').textContent = state.s.projectName || ''; syncProjectMeta(); })
      .catch(handleError).then(function () { btn.disabled = false; });
  }
  function saveContract(btn) {
    var errs = [];
    if (!(C.num(draft.basePrice) > 0)) errs.push('יש להזין מחיר בסיס');
    if (String(draft.track) === '1') errs = errs.concat(wizValidate(4));
    showErrors('err-contract', errs);
    if (errs.length) return;
    var changed = state.s.track && String(state.s.track) !== String(draft.track);
    if (changed && !confirm('לשנות את מסלול החוזה ל"' + C.TRACKS[draft.track].name + '"?\nהסכומים בלוח התשלומים יחושבו מחדש.')) return;
    btn.disabled = true;
    var o = {};
    ['basePrice', 'track', 'fixSurcharge', 't3Surcharge', 'baseIndex', 'baseIndexMonth', 'baseIndexLabel', 'exemptPct', 'linkedPct', 'indexRule', 'indexFloor'].forEach(function (k) { o[k] = draft[k]; });
    withSync(saveSettings(o), 'החוזה נשמר').then(function () { logActivity('update', 'Settings', 'contract track=' + draft.track); return recalcRequests(); })
      .catch(handleError).then(function () { btn.disabled = false; });
  }
  // אחרי שינוי בחוזה/בלוח: חישוב מחדש של דרישות קיימות (תשלומים בפועל לא משתנים)
  function recalcRequests() {
    if (!state.requests.length) return Promise.resolve();
    var changes = [];
    state.requests.forEach(function (q) {
      var row = findStage(q.stageId); if (!row) return;
      var idx = q.indexValue, src = q.indexSource;
      if (src === 'cbs') { var k = knownIndexAt(q.receivedDate); if (k && k.v != null) idx = String(k.v); }
      var c = C.requestCalc(state.s, row, q.baseAmount, idx);
      if (String(idx) !== String(q.indexValue) || Math.abs(c.adj - C.num(q.indexAdj)) >= 0.01 || Math.abs(c.final - C.num(q.finalAmount)) >= 0.01) {
        var n = clone(q); n._row = q._row; n.indexValue = idx; n.indexAdj = c.adj; n.finalAmount = c.final; n.updatedAt = nowIso();
        changes.push({ q: q, n: n });
      }
    });
    if (!changes.length) return Promise.resolve();
    var diff = changes.reduce(function (a, x) { return a + (x.n.finalAmount - C.num(x.q.finalAmount)); }, 0);
    if (!confirm('השינוי משפיע על ' + changes.length + ' דרישות תשלום קיימות (הפרש כולל ' + C.fmtMoney(diff) + ').\nלעדכן אותן לפי ההגדרות החדשות?\nתשלומים שכבר בוצעו לא ישתנו.')) return Promise.resolve();
    var data = changes.map(function (x) {
      return { range: "'PaymentRequests'!A" + x.n._row, values: [SHEETS_SCHEMA.PaymentRequests.map(function (h) { return x.n[h] == null ? '' : String(x.n[h]); })] };
    });
    return withSync(api(SHEETS + '/' + state.sheetId + '/values:batchUpdate', { method: 'POST', body: { valueInputOption: 'RAW', data: data } }).then(loadRequests), changes.length + ' דרישות עודכנו')
      .then(function () { logActivity('recalc', 'PaymentRequests', changes.length + ' rows'); });
  }
  function saveStagesAction(btn) {
    var errs = C.validateStages(draftList()).errors;
    showErrors('err-stages', errs);
    if (errs.length) return;
    btn.disabled = true;
    var p = String(draft.track) === '3' ? saveSettings({ t3Schedule: draftSettingsPayload().t3Schedule }) : saveStages(draft.stages);
    withSync(p, 'לוח התשלומים נשמר').then(function () { logActivity('update', 'ContractorStages', ''); return recalcRequests(); })
      .catch(handleError).then(function () { btn.disabled = false; });
  }

  // ---------- נתונים מחושבים ----------
  function currentSchedule() {
    var s = state.s;
    var list, t3 = String(s.track) === '3';
    if (t3) {
      try { list = JSON.parse(s.t3Schedule || '[]'); } catch (e) { list = []; }
      if (!list.length) list = C.DEFAULT_T3;
    } else list = state.stages;
    var rows = C.schedule(s, list);
    rows.forEach(function (r, i) { r.stageId = t3 ? 't3-' + i : (list[i].id || 'st-' + i); });
    return rows;
  }
  function todayIso() { return C.isoDate(new Date()); }
  function reqsOf(stageId) { return state.requests.filter(function (r) { return r.stageId === stageId; }); }
  function paysOf(stageId) { return state.payments.filter(function (p) { return p.type === 'contractor' && p.stageId === stageId; }); }
  // לוח + מצב לכל אבן דרך
  function scenarioList() { return state.scenarios.length ? state.scenarios : C.DEFAULT_SCENARIOS; }
  // תשלומים עתידיים מוערכים לפי המדד האחרון שפורסם (ללא תחזית אינפלציה)
  var CURRENT_INDEX = { id: 'current', name: 'המדד האחרון שפורסם', y1: 0, y2: 0, y3: 0 };
  function activeScenario() { return CURRENT_INDEX; }
  function estBasisLabel() {
    var lat = cbsLatest();
    return lat && contractFactor() ? 'לפי המדד האחרון שפורסם (' + C.monthName(lat.y, lat.m) + ')' : 'לפי מדד הבסיס (ללא שינוי)';
  }
  // מדד משוער (בבסיס החוזה) לתאריך: אמיתי אם פורסם, אחרת תחזית לפי תרחיש
  function estIndexAt(dateIso, sc, s) {
    s = s || state.s;
    var km = C.knownMonthFor(dateIso); if (!km) return null;
    var f = contractFactor(s);
    if (state.cbs && f) {
      var raw = cbsValue(km.y, km.m);
      if (raw != null) return { v: raw * f, actual: true };
      var lat = cbsLatest();
      if ((lat.y * 100 + lat.m) > (km.y * 100 + km.m)) return null;
      return { v: C.forecastIndex(lat.v * f, lat.y, lat.m, km.y, km.m, sc, s.signDate), actual: false };
    }
    var bi = C.num(s.baseIndex), ym = C.ymKey(s.baseIndexMonth) || C.knownMonthFor(s.signDate);
    if (!(bi > 0) || !ym) return null;
    if ((ym.y * 100 + ym.m) >= (km.y * 100 + km.m)) return { v: bi, actual: false };
    return { v: C.forecastIndex(bi, ym.y, ym.m, km.y, km.m, sc, s.signDate), actual: false };
  }
  // הצמדה משוערת לחלק של אבן הדרך שעוד אין לו מדד בפועל
  function estAdjFor(row, sc, s, reqs) {
    s = s || state.s;
    if (String(s.track) !== '1' || !(row.linkedBase > 0) || !row.date) return 0;
    var covered = (reqs || []).filter(function (q) { return q.indexValue !== ''; }).reduce(function (a, q) { return a + C.num(q.baseAmount); }, 0);
    var remain = Math.max(0, row.base - covered);
    if (remain <= 0.5) return 0;
    var bi = C.num(s.baseIndex); if (!(bi > 0)) return 0;
    var e = estIndexAt(row.date, sc, s); if (!e || !e.v) return 0;
    var rate = e.v / bi - 1;
    if (String(s.indexFloor) !== 'false' && rate < 0) rate = 0;
    return C.round2(row.linkedBase * (remain / row.base) * rate);
  }
  function ledger() {
    var today = todayIso(), sc = activeScenario();
    return currentSchedule().map(function (r) {
      var reqs = reqsOf(r.stageId);
      r.st = C.stageStatus(r, reqs, paysOf(r.stageId), today);
      r.est = r.st.status === 'paid' ? 0 : estAdjFor(r, sc, state.s, reqs);
      r.st.forecast = C.round2(r.st.expected + r.est);
      return r;
    });
  }
  // סך ההצמדה הצפויה במסלול 1 לפי תרחיש (להשוואת מסלולים) — מתעלם מהמסלול הנוכחי
  function track1AdjTotal(sc) {
    var s1 = clone(state.s); s1.track = '1';
    var list = state.stages.length ? state.stages : C.DEFAULT_STAGES;
    var actual = String(state.s.track) === '1';
    return C.schedule(s1, list).reduce(function (a, r, i) {
      var sid = list[i].id;
      var reqs = actual && sid ? reqsOf(sid) : [];
      var act = reqs.reduce(function (x, q) { return x + C.num(q.indexAdj); }, 0);
      return a + act + estAdjFor(r, sc, s1, reqs);
    }, 0);
  }
  function findStage(id) { return ledger().filter(function (r) { return r.stageId === id; })[0]; }

  // ---------- מע״מ ----------
  function vatExcl() { return state.s.vatMode === 'excl'; }
  function vatRate() { return C.num(state.s.vatRate, 18) / 100; }
  function M(n) { return C.fmtMoney(vatExcl() ? n / (1 + vatRate()) : n); }

  // ---------- מסכים ----------
  function placeholder(r) {
    return '<section class="card"><div class="empty">' + icon(r.icon, 28) +
      '<b>' + esc(r.title) + '</b><span>המסך הזה ייבנה בשלבים הבאים.</span></div></section>';
  }
  function kv(k, v) { return '<div class="kv"><span class="k">' + k + '</span><span>' + v + '</span></div>'; }
  function indexBadge(r) {
    if (r.indexMode === 'none') return '<span class="badge muted-b">ללא מדד</span>';
    if (r.indexMode === 'exempt') return '<span class="badge muted-b">פטור ממדד</span>';
    if (r.indexMode === 'partial') return '<span class="badge muted-b">צמוד חלקית · ' + M(r.linkedBase) + '</span>';
    return '<span class="badge muted-b">צמוד · ' + M(r.linkedBase) + '</span>';
  }
  function statusBadge(st) {
    if (st.overdue && st.status !== 'partial') return '<span class="badge warn">באיחור</span>';
    var cls = { planned: 'muted-b', requested: 'info', partial: 'warn', paid: 'ok' }[st.status];
    return '<span class="badge ' + cls + '">' + C.STATUS_LABEL[st.status] + (st.overdue && st.status === 'partial' ? ' · באיחור' : '') + '</span>';
  }
  function statusClass(st) { return st.status === 'paid' ? 's-paid' : (st.status === 'partial' || st.overdue ? 's-warn' : (st.status === 'requested' ? 's-req' : '')); }
  function needSetupCard() {
    return '<section class="card"><div class="empty">' + icon('settings', 28) + '<b>עוד לא הוגדר חוזה</b>' +
      '<span>כמה צעדים קצרים: מחיר, מסלול ולוח תשלומים.</span>' +
      '<a class="btn btn-primary" href="#/setup">להגדרת הפרויקט</a></div></section>';
  }
  function vatNote() { return vatExcl() ? '<span class="badge muted-b">הסכומים מוצגים ללא מע״מ</span>' : ''; }
  function stat(label, value) { return '<div class="stat"><span class="muted small">' + label + '</span><b>' + value + '</b></div>'; }
  var METHODS = [['transfer', 'העברה בנקאית'], ['check', 'צ׳ק'], ['card', 'כרטיס אשראי'], ['cash', 'מזומן'], ['other', 'אחר']];
  function methodLabel(m) { var f = METHODS.filter(function (x) { return x[0] === m; })[0]; return f ? f[1] : (m || ''); }
  function stageName(id) { var r = currentSchedule().filter(function (x) { return x.stageId === id; })[0]; return r ? r.name : '(אבן דרך שנמחקה)'; }

  var VIEWS = {
    setup: function () { return wizardView(); },
    settings: function () { return settingsView(); },

    contractor: function () {
      if (!isSetup()) return needSetupCard();
      var s = state.s;
      var rows = ledger();
      var eff = C.effectivePrice(s);
      var head = '<section class="card"><div class="stats">' +
        stat('מחיר אפקטיבי', M(eff)) +
        stat('מסלול', esc(C.TRACKS[s.track] ? C.TRACKS[s.track].name : '—')) +
        (String(s.track) === '1' ? stat('מדד בסיס', s.baseIndex ? '<span class="num">' + esc(s.baseIndex) + '</span>' + (s.baseIndexMonth ? ' <span class="muted small">(' + esc(s.baseIndexMonth.split('-').reverse().join('/')) + ')</span>' : '') : '<a href="#/settings">להזנה</a>') : stat('תוספת', M(eff - C.num(s.basePrice)))) +
        stat('שולם', M(rows.reduce(function (a, r) { return a + r.st.paid; }, 0))) +
        '</div>' + vatNote() + '</section>';
      var list = rows.map(function (r, i) {
        return '<li><a class="stage ' + statusClass(r.st) + '" href="#/stage/' + encodeURIComponent(r.stageId) + '">' +
          '<div class="stage-main"><span class="stage-n">' + (i + 1) + '</span><div><b>' + esc(r.name) + '</b>' +
          '<div class="muted small">' + C.fmtPct(r.pct) + ' · ' + (r.date ? C.fmtDate(r.date) : 'חודש ' + r.month) + '</div>' +
          '<div class="badges">' + statusBadge(r.st) + indexBadge(r) + '</div></div></div>' +
          '<div class="stage-side"><b class="num">' + M(r.base) + '</b>' +
          (r.st.adj ? '<span class="muted small">הצמדה בפועל ' + M(r.st.adj) + '</span>' : '') +
          (r.est ? '<span class="muted small">הצמדה נכון להיום ' + M(r.est) + '</span>' : '') +
          (r.st.paid > 0 && r.st.forecast - r.st.paid > 0.5 ? '<span class="muted small">יתרה ' + M(r.st.forecast - r.st.paid) + '</span>' : '') +
          '</div></a></li>';
      }).join('');
      return head + '<section class="card"><div class="row between"><h2>לוח התשלומים</h2><a class="btn btn-ghost btn-sm" href="#/settings">עריכת הלוח</a></div>' +
        '<ul class="stages">' + list + '</ul>' +
        '<p class="hint">לחיצה על אבן דרך פותחת את הדרישות והתשלומים שלה.</p></section>';
    },

    stage: function (r, param) {
      if (!isSetup()) return needSetupCard();
      var row = findStage(param);
      if (!row) return '<section class="card"><div class="empty"><b>אבן הדרך לא נמצאה</b><a class="btn btn-secondary" href="#/contractor">חזרה ללוח</a></div></section>';
      var st = row.st;
      var reqs = reqsOf(row.stageId), pays = paysOf(row.stageId);
      var t1 = String(state.s.track) === '1';
      var reqList = reqs.length ? reqs.map(function (q) {
        var diff = q.contractorAmount !== '' && Math.abs(C.num(q.contractorAmount) - C.num(q.finalAmount)) >= 1;
        return '<li class="item"><div><b>דרישה' + (q.number ? ' ' + esc(q.number) : '') + '</b> · <span class="muted small">' + C.fmtDate(q.receivedDate) + '</span>' +
          (t1 && q.indexValue ? '<div class="muted small">מדד ' + esc(q.indexValue) + (q.indexMonth ? ' (' + esc(q.indexMonth.split('-').reverse().join('/')) + ')' : '') + (q.indexSource === 'manual' ? ' · ידני' : (q.indexSource === 'cbs' ? ' · למ״ס' : '')) + ' · הצמדה ' + M(C.num(q.indexAdj)) + '</div>' : '') +
          (t1 && !q.indexValue && C.num(q.baseAmount) && row.linkedBase ? '<div class="muted small">טרם הוזן מדד</div>' : '') +
          (diff ? '<div class="warn-text small">בדרישת הקבלן: ' + M(C.num(q.contractorAmount)) + ' · הפרש ' + M(C.num(q.contractorAmount) - C.num(q.finalAmount)) + '</div>' : '') +
          '</div><div class="item-side"><b class="num">' + M(C.num(q.finalAmount)) + '</b><span class="tools">' +
          clipBtn('req:' + q.id) +
          '<button type="button" class="icon-btn" data-action="edit-req" data-id="' + esc(q.id) + '" aria-label="עריכת דרישה">' + icon('edit', 18) + '</button>' +
          '<button type="button" class="icon-btn danger" data-action="del-req" data-id="' + esc(q.id) + '" aria-label="מחיקת דרישה">' + icon('trash', 18) + '</button></span></div></li>';
      }).join('') : '<li class="muted small">עדיין לא הוזנה דרישה.</li>';
      var payList = pays.length ? pays.map(function (p) {
        return '<li class="item"><div><b>' + C.fmtDate(p.date) + '</b> · <span class="muted small">' + esc(methodLabel(p.method)) + (p.fundingSource ? ' · ' + esc(p.fundingSource) : '') + '</span>' +
          (p.reference ? '<div class="muted small">אסמכתא ' + esc(p.reference) + '</div>' : '') + '</div>' +
          '<div class="item-side"><b class="num">' + M(C.num(p.amount)) + '</b><span class="tools">' +
          clipBtn('pay:' + p.id) +
          '<button type="button" class="icon-btn" data-action="edit-pay" data-id="' + esc(p.id) + '" aria-label="עריכת תשלום">' + icon('edit', 18) + '</button>' +
          '<button type="button" class="icon-btn danger" data-action="del-pay" data-id="' + esc(p.id) + '" aria-label="מחיקת תשלום">' + icon('trash', 18) + '</button></span></div></li>';
      }).join('') : '<li class="muted small">עדיין לא נרשם תשלום.</li>';
      $('view-title').textContent = row.name;
      return '<a class="back" href="#/contractor">' + icon('right', 18) + 'לוח התשלומים</a>' +
        '<section class="card"><div class="row between"><div class="muted small">' + C.fmtPct(row.pct) + ' מהחוזה · ' + (row.date ? 'צפוי ב-' + C.fmtDate(row.date) : '') + '</div>' + statusBadge(st) + '</div>' +
        '<div class="stats">' + stat('סכום בסיס', M(row.base)) +
        (t1 ? stat('חלק צמוד', row.linkedBase ? M(row.linkedBase) : 'פטור') : '') +
        (t1 && row.linkedBase ? stat('הצמדה', M(st.adj) + (row.est ? '<span class="muted small"> + ' + M(row.est) + ' נכון להיום</span>' : '')) : '') +
        stat('סכום צפוי', M(st.forecast)) + stat('שולם', M(st.paid)) + stat('יתרה', M(Math.max(0, st.forecast - st.paid))) + '</div>' +
        (row.est ? '<p class="hint">הצמדה נכון להיום — ' + estBasisLabel() + '. תוחלף בהצמדה בפועל כשתוזן דרישה עם מדד.</p>' : '') + vatNote() +
        '<div class="row"><button type="button" class="btn btn-secondary" data-action="new-req" data-stage="' + esc(row.stageId) + '">דרישת תשלום</button>' +
        '<button type="button" class="btn btn-primary" data-action="new-pay" data-stage="' + esc(row.stageId) + '">רישום תשלום</button></div></section>' +
        '<section class="card"><h2>דרישות תשלום</h2><ul class="items">' + reqList + '</ul></section>' +
        '<section class="card"><h2>תשלומים</h2><ul class="items">' + payList + '</ul></section>' +
        '<section class="card"><div class="row between"><h2>מסמכים</h2><button type="button" class="btn btn-secondary btn-sm" data-action="attach" data-link="stage:' + esc(row.stageId) + '">' + icon('clip', 16) + 'צירוף מסמך</button></div><ul class="items">' + docItems(stageDocs(row.stageId), true) + '</ul></section>';
    },

    calculator: function () {
      if (!isSetup()) return needSetupCard();
      var cf = calcForm;
      var calc = '<section class="card"><h2>מחשבון הצמדה</h2><p class="hint">חישוב עצמאי — לא משנה נתונים במערכת. מדד היעד ממולא מהלמ״ס ומומר לבסיס החוזה; אפשר גם להזין ידנית.</p><div class="fields">' +
        '<div class="field wide"><label for="cf-stage">אבן דרך (אופציונלי)</label><select id="cf-stage" data-cf="stage"><option value="">ללא — סכום חופשי</option>' +
        ledger().map(function (r, i) { return '<option value="' + esc(r.stageId) + '"' + (cf.stage === r.stageId ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(r.name) + ' · ' + C.fmtMoney(r.base) + '</option>'; }).join('') + '</select></div>' +
        cfield('amount', 'סכום (₪)', 'number') + cfield('baseIdx', 'מדד בסיס', 'number') +
        cfield('targetDate', 'תאריך קובע', 'date') + cfield('targetMonth', 'חודש מדד יעד', 'month') + cfield('targetIdx', 'מדד יעד', 'number') +
        cfield('linked', 'חלק צמוד (%)', 'number') +
        '<div class="field"><label for="cf-floor">ירידת מדד</label><select id="cf-floor" data-cf="floor"><option value="true"' + (cf.floor ? ' selected' : '') + '>לא מתחת לבסיס</option><option value="false"' + (!cf.floor ? ' selected' : '') + '>מחושב גם בירידה</option></select></div>' +
        '</div><div class="calc-box" id="calc-out"></div></section>';
      return calc;
    },
    expenses: function () { if (!isSetup()) return needSetupCard(); return expensesView(); },
    documents: function () { return documentsView(); },
    reports: function () { return reportsView(); },
    info: function () { return infoView(); },
    simulation: function () { if (!isSetup()) return needSetupCard(); return simTabsView(); },
    journal: function () { return journalView(); },
    contacts: function () { return contactsView(); },
    tasks: function () { return tasksView(); },
    category: function (r, param) { if (!isSetup()) return needSetupCard(); return categoryView(param); },
    admin: function () { return adminView(); },
    group: function () { return mgrView(); },
    more: function () {
      var inst = '<li class="install-entry"' + (canInstall() ? '' : ' hidden') + '><a href="#" data-action="install">' + icon('download') + '<span>התקנת האפליקציה</span>' + icon('right', 16) + '</a></li>';
      return '<section class="card"><ul class="more-list">' + ROUTES.filter(function (r) { return !r.mobile && routeVisible(r); }).map(function (r) {
        return (r.id === 'settings' ? inst : '') + '<li><a href="#/' + r.id + '">' + icon(r.icon) + '<span>' + (r.navTitle || r.title) + '</span>' + icon('right', 16) + '</a></li>';
      }).join('') + '<li><a href="#" data-action="faq-open">' + icon('info') + '<span>עזרה ושאלות נפוצות</span>' + icon('right', 16) + '</a></li>' +
        '<li><a href="#" data-action="feedback">' + icon('chat') + '<span>שליחת משוב</span>' + icon('right', 16) + '</a></li></ul></section>' +
        '<section class="card"><div class="muted small">' + esc(state.user && state.user.email) + '</div><div class="row"><button type="button" class="btn btn-secondary btn-sm" data-action="logout">התנתקות</button></div></section>';
    },
    payments: function () {
      if (!isSetup()) return needSetupCard();
      var rows = ledger();
      var pays = state.payments.filter(function (p) { return p.type === 'contractor'; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var total = pays.reduce(function (a, p) { return a + C.num(p.amount); }, 0);
      var epays = state.payments.filter(function (p) { return p.type === 'expense'; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var etotal = epays.reduce(function (a, p) { return a + C.num(p.amount); }, 0);
      var elist = epays.length ? epays.map(function (p) {
        var e = expById(p.expenseId), c = e ? catById(e.categoryId) : null;
        return '<li><a class="item link" href="' + (c ? '#/category/' + encodeURIComponent(c.id) : '#/expenses') + '"><div><b>' + esc(e ? e.name : '(נמחק)') + '</b>' +
          '<div class="muted small">' + (c ? esc(c.name) + ' · ' : '') + C.fmtDate(p.date) + ' · ' + esc(methodLabel(p.method)) + '</div></div>' +
          '<div class="item-side"><b class="num">' + M(C.num(p.amount)) + '</b></div></a></li>';
      }).join('') : '<li class="muted small">עדיין לא נרשמו תשלומים להוצאות.</li>';
      var open = rows.filter(function (r) { return (r.st.status === 'requested' || r.st.status === 'partial'); });
      var openList = open.length ? open.map(function (r) {
        return '<li><a class="item link" href="#/stage/' + encodeURIComponent(r.stageId) + '"><div><b>' + esc(r.name) + '</b><div class="badges">' + statusBadge(r.st) + '</div></div>' +
          '<div class="item-side"><span class="muted small">לתשלום</span><b class="num">' + M(r.st.remaining) + '</b></div></a></li>';
      }).join('') : '<li class="muted small">אין דרישות פתוחות.</li>';
      var list = pays.length ? pays.map(function (p) {
        return '<li><a class="item link" href="#/stage/' + encodeURIComponent(p.stageId) + '"><div><b>' + esc(stageName(p.stageId)) + '</b>' +
          '<div class="muted small">' + C.fmtDate(p.date) + ' · ' + esc(methodLabel(p.method)) + (p.fundingSource ? ' · ' + esc(p.fundingSource) : '') + '</div></div>' +
          '<div class="item-side"><b class="num">' + M(C.num(p.amount)) + '</b></div></a></li>';
      }).join('') : '<li class="muted small">עדיין לא נרשמו תשלומים.</li>';
      return '<section class="card"><div class="stats">' + stat('שולם לקבלן', M(total)) + stat('שולם להוצאות', M(etotal)) + stat('סה״כ שולם', M(total + etotal)) + stat('דרישות פתוחות', open.length) + '</div>' + vatNote() +
        '<div class="row"><button type="button" class="btn btn-secondary" data-action="new-req">דרישת תשלום</button>' +
        '<button type="button" class="btn btn-primary" data-action="new-pay">רישום תשלום</button></div></section>' +
        '<section class="card"><h2>דרישות פתוחות</h2><ul class="items">' + openList + '</ul></section>' +
        '<section class="card"><h2>תשלומים לקבלן</h2><ul class="items">' + list + '</ul></section>' +
        '<section class="card"><h2>תשלומים להוצאות נוספות</h2><ul class="items">' + elist + '</ul></section>';
    },

    dashboard: function () {
      if (!isSetup()) return needSetupCard();
      var s = state.s;
      var rows = ledger();
      var commitment = rows.reduce(function (a, r) { return a + r.st.forecast; }, 0);
      var estTotal = rows.reduce(function (a, r) { return a + r.est; }, 0);
      var paid = rows.reduce(function (a, r) { return a + r.st.paid; }, 0);
      var adj = rows.reduce(function (a, r) { return a + r.st.adj; }, 0);
      var eff = C.effectivePrice(s);
      var next = rows.filter(function (r) { return r.st.status !== 'paid'; })[0];
      var overdue = rows.filter(function (r) { return r.st.overdue; });
      var openReqs = rows.filter(function (r) { return r.st.status === 'requested' || r.st.status === 'partial'; });
      var sign = C.parseDate(s.signDate);
      var deliv = C.parseDate(s.deliveryDate) || (rows.length && rows[rows.length - 1].date ? C.parseDate(rows[rows.length - 1].date) : null);
      var timeline = '';
      if (sign && deliv && deliv > sign) {
        var now = new Date();
        var pct = Math.max(0, Math.min(100, (now - sign) / (deliv - sign) * 100));
        var monthsTotal = Math.round((deliv - sign) / (30.44 * 864e5));
        var monthsDone = Math.max(0, Math.round((now - sign) / (30.44 * 864e5)));
        timeline = '<section class="card"><h2>ציר זמן</h2>' +
          '<div class="row between small muted"><span>חתימה ' + C.fmtDate(sign) + '</span><span>מסירה ' + C.fmtDate(deliv) + '</span></div>' +
          '<div class="bar"><div style="width:' + pct.toFixed(1) + '%;background:var(--accent)"></div></div>' +
          '<div class="muted small">חלפו ' + Math.min(monthsDone, monthsTotal) + ' חודשים מתוך ' + monthsTotal + ' · ' + Math.round(pct) + '% מהזמן</div></section>';
      }
      var paidPct = commitment > 0 ? Math.min(100, paid / commitment * 100) : 0;
      var t1 = String(s.track) === '1';
      var hero = '<section class="card hero"><div class="row between"><span class="muted">התחייבות לקבלן</span><span class="badge info">' + esc(C.TRACKS[s.track].short) + '</span></div>' +
        '<div class="hero-num num">' + M(commitment) + '</div>' +
        '<div class="bar" role="img" aria-label="שולם ' + Math.round(paidPct) + ' אחוז"><div class="paid" style="width:' + paidPct.toFixed(1) + '%"></div></div>' +
        '<div class="muted small">' + Math.round(paidPct) + '% שולם</div>' +
        '<div class="stats">' + stat('שולם בפועל', M(paid)) + stat('יתרה לתשלום', M(commitment - paid)) +
        (t1 ? stat('הצמדה בפועל', M(adj)) + stat('הצמדה נכון להיום', M(estTotal)) : stat('תוספת חוזית', M(eff - C.num(s.basePrice)))) + '</div>' +
        (t1 ? '<p class="hint">"הצמדה נכון להיום" — לתשלומים שעוד לא התקבלה עליהם דרישה, ' + estBasisLabel() + '.</p>' : '') + vatNote() + '</section>';
      var nextCard = next ? '<section class="card"><div class="row between"><h2>התשלום הבא</h2>' + statusBadge(next.st) + '</div>' +
        '<div><b style="font-size:18px">' + esc(next.name) + '</b><div class="muted small">' + (next.date ? 'צפוי ב-' + C.fmtDate(next.date) + ' · ' : '') + 'חודש ' + next.month + ' לפרויקט</div></div>' +
        kv('סכום בסיס', '<b class="num">' + M(next.base) + '</b>') +
        (next.st.adj ? kv('הצמדה לפי דרישה', '<b class="num">' + M(next.st.adj) + '</b>') : (next.est ? kv('הצמדה נכון להיום', '<b class="num">' + M(next.est) + '</b>') : kv('הצמדה', indexBadge(next)))) +
        kv('נותר לתשלום', '<b class="num">' + M(next.st.forecast - next.st.paid) + '</b>') +
        '<div class="row"><a class="btn btn-secondary btn-sm" href="#/stage/' + encodeURIComponent(next.stageId) + '">לפרטים</a></div></section>' :
        '<section class="card"><div class="empty">' + icon('check', 28) + '<b>כל התשלומים לקבלן שולמו</b></div></section>';
      var alerts = computeAlerts().map(function (a) { return alertLi(a); });
      var indexCard = '';
      if (t1) {
        var lat = cbsLatest();
        if (lat) {
          var nx = C.nextPublication(lat);
          var bi = C.num(s.baseIndex);
          var latC = toContract(lat.v);
          var ch = bi > 0 && latC ? (latC / bi - 1) * 100 : null;
          var fresh = (function () { var k = C.knownMonthFor(todayIso()); return k && (lat.y * 100 + lat.m) >= (k.y * 100 + k.m); })();
          indexCard = '<section class="card"><div class="row between"><h2>מדד תשומות הבנייה</h2>' + (fresh ? '<span class="badge ok">עדכני</span>' : '<span class="badge warn">ממתין לפרסום</span>') + '</div>' +
            '<div class="stats">' + stat('מדד ' + C.monthName(lat.y, lat.m), latC ? '<span class="num">' + latC.toFixed(2) + '</span> <span class="muted small">(' + lat.v + ' בלמ״ס)</span>' : '<span class="num">' + lat.v + '</span>') +
            stat('מדד בסיס', bi ? '<span class="num">' + esc(s.baseIndex) + '</span>' : '<a href="#/settings">להזנה</a>') +
            stat('שינוי מהבסיס', ch == null ? (bi ? '<a href="#/settings">חסר חודש הבסיס</a>' : '—') : '<span class="num">' + (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%</span>') + '</div>' +
            '<p class="hint">' + (nx ? 'המדד הבא (' + C.monthName(nx.m === 1 ? nx.y - 1 : nx.y, nx.m === 1 ? 12 : nx.m - 1) + ') צפוי בסביבות 15/' + ('0' + nx.m).slice(-2) + '/' + nx.y + '. ' : '') + 'מקור: הלמ״ס' + (state.cbs.base ? ' · בסיס ' + esc(state.cbs.base) : '') + '.</p></section>';
        } else {
          indexCard = '<section class="card"><h2>מדד תשומות הבנייה</h2><p class="hint">שירות המדד האוטומטי עדיין לא הופעל. בינתיים אפשר להזין את המדד ידנית בכל דרישת תשלום.</p></section>';
        }
      }
      var alertCard = alerts.length ? '<section class="card"><h2>התראות</h2><ul class="alerts">' + alerts.join('') + '</ul></section>' : '';
      var et = expTotals();
      var ePct = et.commit > 0 ? Math.min(100, et.paid / et.commit * 100) : 0;
      var expHero = '<section class="card hero"><div class="row between"><span class="muted">הוצאות נוספות — צפי</span><a class="btn btn-ghost btn-sm" href="#/expenses">להוצאות</a></div>' +
        '<div class="hero-num num">' + M(et.value) + '</div>' +
        (et.commit > 0.5 ? '<div class="stickers"><span class="sticker commit">התחייבויות ' + M(et.commit) + '</span></div>' : '') +
        '<div class="bar" role="img" aria-label="שולם ' + Math.round(ePct) + ' אחוז מההתחייבויות"><div class="paid" style="width:' + ePct.toFixed(1) + '%"></div></div>' +
        '<div class="muted small">' + (et.commit > 0.5 ? Math.round(ePct) + '% מההתחייבויות שולמו' : 'עדיין אין התחייבויות') + '</div>' +
        '<div class="stats">' + stat('שולם', M(et.paid)) + stat('לתשלום', M(et.toPay)) +
        stat(et.over ? 'חריגה מהתקציב' : 'יתרת תקציב', et.budget ? '<span class="' + (et.over ? 'warn-text' : '') + '">' + M(Math.abs(et.left)) + '</span>' : '<a href="#/expenses">להגדרה</a>') + '</div>' +
        '<p class="hint">תקציב ' + (et.budget ? M(et.budget) : 'לא הוגדר') + ' · צפי = סכום כל הפריטים; לתשלום = התחייבויות שעוד לא שולמו. סה״כ צפוי לבית: ' + M(commitment + et.value) + ', שולם הכול: ' + M(paid + et.paid) + '.</p>' + vatNote() + '</section>';
      return '<div class="grid">' + hero + expHero + '</div>' + '<div class="grid">' + nextCard + (alertCard || '') + '</div>' + '<div class="grid">' + donutCard(commitment) + indexCard + '</div>' + timeline;
    }
  };

  function afterRender(id) {
    if (id === 'setup' || id === 'settings') updateEditorSummary();
    if (id === 'calculator') updateCalcOut();
  }

  // ---------- תחזית ומחשבון ----------
  var scDraft = [], scEditOpen = false;
  var calcForm = { amount: '', baseIdx: '', targetMonth: '', targetIdx: '', linked: '', floor: true, manual: false };
  function initCalcPage() {
    scDraft = clone(scenarioList()).map(function (x) { delete x._row; return x; });
    calcForm = { stage: '', amount: '', baseIdx: state.s.baseIndex || '', targetDate: todayIso(), targetMonth: '', targetIdx: '', linked: state.s.linkedPct || '100', floor: state.s.indexFloor !== 'false', manual: false, monthManual: false };
    calcUseLatest();
  }
  // המדד הידוע היום (ואם עוד לא פורסם — האחרון שפורסם)
  function calcUseLatest() {
    calcForm.targetDate = todayIso(); calcForm.monthManual = false;
    var km0 = C.knownMonthFor(calcForm.targetDate), lat = cbsLatest();
    if (km0 && (!lat || cbsValue(km0.y, km0.m) != null)) calcForm.targetMonth = km0.y + '-' + ('0' + km0.m).slice(-2);
    else if (lat) calcForm.targetMonth = lat.y + '-' + ('0' + lat.m).slice(-2);
    fillCalcTarget();
  }
  function fillCalcTarget() {
    var ym = C.ymKey(calcForm.targetMonth); if (!ym) return;
    var raw = cbsValue(ym.y, ym.m);
    var v = raw != null ? toContract(raw) : null;
    calcForm.targetIdx = v != null ? String(v) : (raw != null ? String(raw) : '');
    calcForm.manual = false;
  }
  function cfield(k, label, type) {
    return '<div class="field"><label for="cf-' + k + '">' + label + '</label><input id="cf-' + k + '" data-cf="' + k + '" type="' + type + '"' +
      (type === 'number' ? ' step="any" inputmode="decimal"' : '') + ' value="' + esc(calcForm[k]) + '">' +
      (k === 'targetIdx' ? '<div class="hint" id="cf-hint"></div>' : '') + '</div>';
  }
  function updateCalcOut() {
    var out = $('calc-out'); if (!out) return;
    var cf = calcForm, A = C.num(cf.amount), bi = C.num(cf.baseIdx), ti = C.num(cf.targetIdx), lk = C.num(cf.linked) / 100;
    var h = $('cf-hint');
    if (h) {
      var ym = C.ymKey(cf.targetMonth), raw = ym ? cbsValue(ym.y, ym.m) : null;
      var src = raw != null ? (contractFactor() ? 'לפי הלמ״ס, מומר לבסיס החוזה (' + raw + ' בלמ״ס)' : 'לפי הלמ״ס, בבסיס הנוכחי') : (ym ? 'אין נתון בלמ״ס לחודש הזה' : '');
      var latestBtn = ' <button type="button" class="link-btn" data-action="calc-latest">השתמש במדד האחרון</button>';
      if (cf.manual) h.innerHTML = 'מדד שהוזן ידנית.' + latestBtn;
      else if (cf.monthManual) h.innerHTML = esc('נבחר ידנית: מדד ' + (ym ? C.monthName(ym.y, ym.m) : '') + '. ' + src) + latestBtn;
      else h.textContent = (cf.targetDate && ym ? 'המדד הידוע ב-' + C.fmtDate(cf.targetDate) + ' הוא מדד ' + C.monthName(ym.y, ym.m) + '. ' : '') + src;
    }
    if (!(A > 0) || !(bi > 0) || !(ti > 0)) { out.innerHTML = '<p class="muted small">יש להזין סכום, מדד בסיס ומדד יעד.</p>'; return; }
    var rate = ti / bi - 1;
    if (cf.floor && rate < 0) rate = 0;
    var linked = A * lk, adj = linked * rate;
    out.innerHTML = kv('חלק לא צמוד', C.fmtMoney(A - linked)) + kv('חלק צמוד', C.fmtMoney(linked)) +
      kv('שינוי במדד', (rate * 100).toFixed(3) + '%') + kv('הצמדה', C.fmtMoney(adj)) +
      '<div class="kv total"><span class="k">סה״כ</span><b class="num">' + C.fmtMoney(A + adj) + '</b></div>';
  }

  // ---------- הוצאות נוספות ----------
  function catById(id) { return state.categories.filter(function (c) { return c.id === id; })[0]; }
  function expById(id) { return state.expenses.filter(function (e) { return e.id === id; })[0]; }
  function expPays(id) { return state.payments.filter(function (p) { return p.type === 'expense' && p.expenseId === id; }); }
  function expRows(catId) {
    return state.expenses.filter(function (e) { return !catId || e.categoryId === catId; }).map(function (e) {
      return { e: e, x: C.expenseCalc(e, expPays(e.id)) };
    });
  }
  function catAgg(c) {
    var rows = expRows(c.id);
    var a = { budget: C.num(c.budget), commit: 0, est: 0, value: 0, paid: 0, count: rows.length };
    a.toPay = 0;
    rows.forEach(function (r) { a.commit += r.x.commit; a.value += r.x.value; a.paid += r.x.paid; a.toPay += r.x.remaining; });
    a.over = a.budget > 0 && a.value > a.budget + 0.5;
    a.left = a.budget - a.value;
    return a;
  }
  // מדבקות: לתשלום (התחייבות פחות שולם) + יתרת תקציב / חריגה
  function expStickers(a, noPay, withCommit) {
    var out = withCommit && a.commit > 0.5 ? '<span class="sticker commit">התחייבויות ' + M(a.commit) + '</span>' : '';
    if (!noPay && a.toPay > 0.5) out += '<span class="sticker pay">לתשלום ' + M(a.toPay) + '</span>';
    if (a.budget > 0) out += a.over ? '<span class="sticker over">חריגה ' + M(-a.left) + '</span>' : '<span class="sticker ok">יתרת תקציב ' + M(a.left) + '</span>';
    else out += '<span class="sticker none">ללא תקציב</span>';
    return '<span class="stickers">' + out + '</span>';
  }
  function expStatusBadge(st) {
    var cls = { planning: 'muted-b', quote: 'muted-b', committed: 'info', partial: 'warn', paid: 'ok', cancelled: 'muted-b' }[st];
    return '<span class="badge ' + cls + '">' + C.EXP_STATUS[st] + '</span>';
  }
  function expTotals() {
    var t = { budget: 0, commit: 0, value: 0, paid: 0, toPay: 0 };
    state.categories.forEach(function (c) { var a = catAgg(c); t.budget += a.budget; t.commit += a.commit; t.value += a.value; t.paid += a.paid; t.toPay += a.toPay; });
    t.left = t.budget - t.value; t.over = t.budget > 0 && t.value > t.budget + 0.5;
    return t;
  }

  function expensesView() {
    var t = expTotals();
    var list = state.categories.map(function (c) {
      var a = catAgg(c);
      var pct = a.budget > 0 ? Math.min(100, a.value / a.budget * 100) : (a.value > 0 ? 100 : 0);
      return '<li><a class="cat" href="#/category/' + encodeURIComponent(c.id) + '">' +
        '<div class="row between"><b>' + esc(c.name) + '</b><span><span class="num">' + M(a.value) + '</span>' + (a.budget ? ' <span class="muted small">מתוך ' + M(a.budget) + '</span>' : '') + '</span></div>' +
        '<div class="bar-row"><span class="bar-lbl">צפי מול תקציב</span><div class="bar thin"><div style="width:' + pct.toFixed(1) + '%' + (a.over ? ';background:var(--accent)' : '') + '"></div></div></div>' +
        '<div class="bar-row"><span class="bar-lbl">שולם מול התחייבויות</span><div class="bar thin"><div class="paid" style="width:' + (a.commit > 0 ? Math.min(100, a.paid / a.commit * 100) : 0).toFixed(1) + '%"></div></div>' +
        '<span class="small muted num">' + (a.commit > 0 ? Math.round(a.paid / a.commit * 100) + '%' : '—') + '</span></div>' +
        '<div class="row between small muted"><span>' + a.count + ' פריטים' + (a.paid ? ' · שולם ' + M(a.paid) : '') + '</span>' +
        expStickers(a) + '</div></a></li>';
    }).join('');
    return '<section class="card"><div class="stats">' + stat('תקציב', M(t.budget)) + stat('צפי', M(t.value)) + stat('שולם', M(t.paid)) + stat('לתשלום', M(t.toPay)) + '</div>' + '<div class="row">' + expStickers(t, true, true) + vatNote() + '</div>' +
      '<p class="hint">צפי = סכום כל הפריטים (חוץ מבוטלים). לתשלום = פריטים בהתחייבות שעוד לא שולמו. יתרת תקציב = תקציב פחות צפי.</p>' +
      '<div class="row"><button type="button" class="btn btn-secondary" data-action="new-exp">הוצאה חדשה</button>' +
      '<button type="button" class="btn btn-primary" data-action="new-pay" data-type="expense">רישום תשלום</button>' +
      '<button type="button" class="btn btn-ghost" data-action="new-cat">קטגוריה חדשה</button></div></section>' +
      '<section class="card"><h2>קטגוריות</h2><ul class="cats">' + list + '</ul></section>';
  }

  function categoryView(param) {
    var c = catById(param);
    if (!c) return '<section class="card"><div class="empty"><b>הקטגוריה לא נמצאה</b><a class="btn btn-secondary" href="#/expenses">חזרה</a></div></section>';
    $('view-title').textContent = c.name;
    var a = catAgg(c);
    var items = expRows(c.id).map(function (r) {
      var e = r.e, x = r.x;
      return '<li class="item"><div><b>' + esc(e.name) + '</b>' + (e.supplier ? ' · <span class="muted small">' + esc(e.supplier) + '</span>' : '') +
        '<div class="badges">' + expStatusBadge(x.status) + '</div>' +
        '<div class="muted small">' + (x.status === 'cancelled' ? (x.paid ? 'שולם ' + M(x.paid) : 'בוטל') : (x.commit ? (x.paid ? 'שולם ' + M(x.paid) : 'עוד לא שולם') + (x.remaining > 0.5 ? ' · <span class="warn-text">לתשלום ' + M(x.remaining) + '</span>' : '') : 'עוד לא התחייבת')) + (x.over ? ' · <span class="warn-text">שולם יותר מהסכום (' + M(x.amount) + ')</span>' : '') + '</div>' +
        (e.notes ? '<div class="muted small">' + esc(e.notes) + '</div>' : '') + '</div>' +
        '<div class="item-side"><b class="num">' + M(x.value) + '</b><span class="tools">' +
        (x.status !== 'cancelled' ? '<button type="button" class="icon-btn" data-action="new-pay" data-type="expense" data-exp="' + esc(e.id) + '" aria-label="רישום תשלום">' + icon('pay', 18) + '</button>' : '') +
        clipBtn('exp:' + e.id) +
        '<button type="button" class="icon-btn" data-action="edit-exp" data-id="' + esc(e.id) + '" aria-label="עריכה">' + icon('edit', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="del-exp" data-id="' + esc(e.id) + '" aria-label="מחיקה">' + icon('trash', 18) + '</button></span></div></li>';
    }).join('') || '<li class="muted small">אין עדיין פריטים בקטגוריה.</li>';
    var pays = state.payments.filter(function (p) { return p.type === 'expense' && expById(p.expenseId) && expById(p.expenseId).categoryId === c.id; })
      .sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    var payList = pays.map(function (p) {
      return '<li class="item"><div><b>' + esc(expById(p.expenseId).name) + '</b><div class="muted small">' + C.fmtDate(p.date) + ' · ' + esc(methodLabel(p.method)) + '</div></div>' +
        '<div class="item-side"><b class="num">' + M(C.num(p.amount)) + '</b><span class="tools">' + clipBtn('pay:' + p.id) +
        '<button type="button" class="icon-btn" data-action="edit-pay" data-id="' + esc(p.id) + '" aria-label="עריכת תשלום">' + icon('edit', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="del-pay" data-id="' + esc(p.id) + '" aria-label="מחיקת תשלום">' + icon('trash', 18) + '</button></span></div></li>';
    }).join('') || '<li class="muted small">עדיין לא נרשמו תשלומים.</li>';
    return '<a class="back" href="#/expenses">' + icon('right', 18) + 'הוצאות נוספות</a>' +
      '<section class="card"><div class="stats">' + stat('תקציב', a.budget ? M(a.budget) : '<a href="#" data-action="edit-cat" data-id="' + esc(c.id) + '">להגדרה</a>') +
      stat('צפי', M(a.value)) + stat('שולם', M(a.paid)) + stat('לתשלום', M(a.toPay)) + '</div>' + '<div class="row">' + expStickers(a, true, true) + vatNote() + '</div>' +
      '<div class="row"><button type="button" class="btn btn-secondary" data-action="new-exp" data-cat="' + esc(c.id) + '">הוצאה חדשה</button>' +
      '<button type="button" class="btn btn-primary" data-action="new-pay" data-type="expense" data-exp="' + esc((expRows(c.id).filter(function (r) { return r.x.status !== 'cancelled'; })[0] || { e: {} }).e.id || '') + '">רישום תשלום</button>' +
      '<button type="button" class="btn btn-secondary" data-action="edit-cat" data-id="' + esc(c.id) + '">עריכת קטגוריה</button>' +
      '<button type="button" class="btn btn-ghost danger-text" data-action="del-cat" data-id="' + esc(c.id) + '">מחיקה</button></div></section>' +
      '<section class="card"><h2>פריטים</h2><ul class="items">' + items + '</ul></section>' +
      '<section class="card"><h2>תשלומים</h2><ul class="items">' + payList + '</ul></section>' +
      '<section class="card"><h2>מסמכים</h2><p class="hint">לצירוף מסמך להוצאה או לתשלום — סמל האטב שבשורה.</p><ul class="items">' + docItems(catDocs(c.id), true) + '</ul></section>';
  }

  // חלונות: קטגוריה והוצאה
  function openCategory(id) {
    var c = id ? catById(id) : null;
    form = { kind: 'cat', data: c ? clone(c) : { name: '', budget: '' } };
    openModal(c ? 'עריכת קטגוריה' : 'קטגוריה חדשה', '<div class="fields">' +
      ff('name', 'שם הקטגוריה', { required: true }) + ff('budget', 'תקציב מתוכנן (₪, כולל מע״מ)', { type: 'number', step: 'any', inputmode: 'decimal' }) +
      '</div><div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-cat">שמירה</button></div>');
  }
  function saveCategory(btn) {
    var d = form.data;
    if (!String(d.name).trim()) { showErrors('m-err', ['יש להזין שם']); return; }
    var obj = { id: d.id || uid(), order: d.order || (state.categories.length + 1), name: String(d.name).trim(), budget: C.num(d.budget), updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('ExpenseCategories', obj).then(loadCategories), 'הקטגוריה נשמרה').then(function () { closeModal(); rerender(); })
      .catch(handleError).then(function () { btn.disabled = false; });
  }
  function deleteCategory(id) {
    var c = catById(id); if (!c) return;
    if (state.expenses.some(function (e) { return e.categoryId === id; })) { toast('יש פריטים בקטגוריה. יש למחוק או להעביר אותם קודם.', 'err'); return; }
    if (!confirm('למחוק את הקטגוריה "' + c.name + '"?')) return;
    withSync(deleteRow('ExpenseCategories', c._row).then(loadCategories), 'הקטגוריה נמחקה').then(function () { location.hash = '#/expenses'; rerender(); }).catch(handleError);
  }
  var EXP_MANUAL = [['planning', 'בתכנון'], ['quote', 'הצעת מחיר'], ['committed', 'התחייבות'], ['cancelled', 'בוטל']];
  function openExpense(catId, id) {
    docUpload = { files: [] };
    var e = id ? expById(id) : null;
    form = { kind: 'exp', data: e ? clone(e) : { categoryId: catId || (state.categories[0] || {}).id, name: '', supplier: '', amount: '', status: 'planning', startDate: '', endDate: '', notes: '' } };
    if (e) { form.data.amount = String(C.expenseAmount(e) || ''); var cx = C.expenseCalc(e, expPays(e.id)); if (['partial', 'paid'].indexOf(form.data.status) >= 0 || (cx.commit > 0 && cx.status !== 'cancelled')) form.data.status = 'committed'; }
    openModal(e ? 'עריכת הוצאה' : 'הוצאה חדשה', '<div class="fields">' +
      ff('categoryId', 'קטגוריה', { type: 'select', options: state.categories.map(function (c) { return [c.id, c.name]; }), required: true }) +
      ff('name', 'תיאור', { required: true, placeholder: 'לדוגמה: ארון מטבח' }) +
      ff('supplier', 'ספק', { list: 'ct-names' }) + contactDatalist() +
      ff('amount', 'סכום (₪)', { type: 'number', step: 'any', inputmode: 'decimal', required: true, hint: 'הערכה, הצעת מחיר או הסכום שסוכם — לפי הסטטוס.' }) +
      ff('status', 'סטטוס', { type: 'select', options: EXP_MANUAL, hint: 'בתכנון / הצעת מחיר — נכנס לצפי. התחייבות — גם ל"לתשלום". "שולם" מתעדכן לבד לפי התשלומים.' }) +
      ff('startDate', 'תאריך הזמנה', { type: 'date' }) + ff('endDate', 'תאריך אספקה', { type: 'date' }) +
      ff('notes', 'הערות', { wide: true }) +
      '</div>' + attachSection(false, form.data.id ? 'exp:' + form.data.id : '') + '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-secondary" data-action="save-exp" data-then="pay">שמירה + רישום תשלום</button><button type="button" class="btn btn-primary" data-action="save-exp">שמירה</button></div>');
  }
  function saveExpense(btn) {
    var d = form.data, errs = [];
    if (!catById(d.categoryId)) errs.push('יש לבחור קטגוריה');
    if (!String(d.name).trim()) errs.push('יש להזין תיאור');
    if (d.status !== 'cancelled' && !(C.num(d.amount) > 0)) errs.push('יש להזין סכום');
    showErrors('m-err', errs); if (errs.length) return;
    var amt = d.amount === '' ? '' : C.round2(C.num(d.amount)), isC = d.status === 'committed';
    // שומרים גם בעמודות הישנות (הערכה/התחייבות) — לתאימות לאחור
    var obj = { id: d.id || uid(), categoryId: d.categoryId, name: String(d.name).trim(), supplier: d.supplier, amount: amt,
      estimate: isC ? (d.estimate || '') : amt, commitment: isC ? amt : '', status: d.status, startDate: d.startDate, endDate: d.endDate, notes: d.notes, updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('Expenses', obj).then(loadExpenses), 'ההוצאה נשמרה').then(function () {
      logActivity(d.id ? 'update' : 'create', 'Expenses', obj.name);
      var thenPay = btn.getAttribute('data-then') === 'pay';
      return attachAfterSave('exp:' + obj.id, isC ? 'invoice' : 'quote').then(function () { closeModal(); rerender(); if (thenPay) openPayment(null, null, 'expense', obj.id); });
    }).catch(handleError).then(function () { btn.disabled = false; });
  }
  function deleteExpense(id) {
    var e = expById(id); if (!e) return;
    if (expPays(id).length) { toast('יש תשלומים לפריט הזה. יש למחוק אותם קודם.', 'err'); return; }
    if (!confirm('למחוק את "' + e.name + '"?')) return;
    withSync(deleteRow('Expenses', e._row).then(loadExpenses), 'נמחק').then(rerender).catch(handleError);
  }
  function expOptions() {
    var opts = [];
    state.categories.forEach(function (c) {
      expRows(c.id).forEach(function (r) { if (r.x.status !== 'cancelled') opts.push([r.e.id, c.name + ' — ' + r.e.name]); });
    });
    return opts;
  }

  // תרשים טבעת: התחייבויות לפי קטגוריה (כולל קבלן)
  var hiddenSlices = { __c: true }; // הקבלן מוסתר כברירת מחדל
  var SERIES = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
  function donutCard(contractorTotal) {
    var items = [{ id: '__c', name: 'קבלן', v: contractorTotal }];
    state.categories.forEach(function (c) { var a = catAgg(c); if (a.value > 0) items.push({ id: c.id, name: c.name, v: a.value }); });
    var main = items.slice(0, 1).concat(items.slice(1).sort(function (a, b) { return b.v - a.v; }));
    // עד 7 פלחים + "אחר"
    if (main.length > 8) {
      var rest = main.slice(7);
      main = main.slice(0, 7).concat([{ id: '__o', name: 'אחר (' + rest.length + ')', v: rest.reduce(function (a, x) { return a + x.v; }, 0), gray: true }]);
    }
    main.forEach(function (x, i) { x.color = x.gray ? '#8a8984' : SERIES[i]; });
    var shown = main.filter(function (x) { return !hiddenSlices[x.id]; });
    var total = shown.reduce(function (a, x) { return a + x.v; }, 0);
    var R = 70, r = 46, cx = 90, cy = 90, ang = -Math.PI / 2, gap = shown.length > 1 ? 0.02 : 0;
    var paths = shown.map(function (x) {
      var frac = total ? x.v / total : 0, a0 = ang + gap / 2, a1 = ang + frac * 2 * Math.PI - gap / 2;
      ang += frac * 2 * Math.PI;
      if (frac >= 0.999) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R + r) / 2) + '" fill="none" stroke="' + x.color + '" stroke-width="' + (R - r) + '"><title>' + esc(x.name) + ': ' + M(x.v) + '</title></circle>';
      if (a1 <= a0) return '';
      var large = a1 - a0 > Math.PI ? 1 : 0;
      var p = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2); };
      return '<path d="M' + p(R, a0) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p(R, a1) + ' L' + p(r, a1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + p(r, a0) + 'Z" fill="' + x.color + '"><title>' + esc(x.name) + ': ' + M(x.v) + ' (' + Math.round(x.v / total * 100) + '%)</title></path>';
    }).join('');
    var legend = main.map(function (x) {
      var off = !!hiddenSlices[x.id];
      return '<li><button type="button" class="leg' + (off ? ' off' : '') + '" data-action="toggle-slice" data-id="' + esc(x.id) + '" aria-pressed="' + !off + '">' +
        '<span class="sw" style="background:' + x.color + '"></span><span class="leg-name">' + esc(x.name) + '</span>' +
        '<span class="num">' + M(x.v) + '</span><span class="muted small num">' + (off || !total ? '' : Math.round(x.v / total * 100) + '%') + '</span></button></li>';
    }).join('');
    return '<section class="card"><h2>התחייבויות לפי תחום</h2><div class="donut-wrap">' +
      '<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="תרשים התחייבויות לפי תחום">' + paths +
      '<text x="90" y="86" text-anchor="middle" class="donut-k">סה״כ</text><text x="90" y="106" text-anchor="middle" class="donut-v">' + esc(M(total)) + '</text></svg>' +
      '<ul class="legend">' + legend + '</ul></div><p class="hint">לחיצה על שורה מסתירה או מחזירה אותה לתרשים.</p></section>';
  }

  // ---------- מסמכים ----------
  var DOC_TYPES = [['contract', 'חוזה'], ['request', 'דרישת תשלום'], ['receipt', 'קבלה / אישור תשלום'], ['quote', 'הצעת מחיר'], ['invoice', 'חשבונית'], ['photo', 'תמונה'], ['other', 'אחר']];
  function docTypeLabel(t) { var f = DOC_TYPES.filter(function (x) { return x[0] === t; })[0]; return f ? f[1] : 'אחר'; }
  function loadDocs() { return readRows('Documents').then(function (r) { state.docs = r.filter(function (x) { return x.id; }); return state.docs; }); }
  function docLinks(d) { return String(d.links || '').split(',').filter(Boolean); }
  function docsFor(key) { return state.docs.filter(function (d) { return docLinks(d).indexOf(key) >= 0; }); }
  // כל המסמכים של אבן דרך: שלה + של הדרישות והתשלומים שלה
  function stageDocs(stageId) {
    var keys = ['stage:' + stageId].concat(reqsOf(stageId).map(function (q) { return 'req:' + q.id; })).concat(paysOf(stageId).map(function (p) { return 'pay:' + p.id; }));
    return state.docs.filter(function (d) { return docLinks(d).some(function (k) { return keys.indexOf(k) >= 0; }); });
  }
  function catDocs(catId) {
    var keys = [];
    state.expenses.filter(function (e) { return e.categoryId === catId; }).forEach(function (e) {
      keys.push('exp:' + e.id); expPays(e.id).forEach(function (p) { keys.push('pay:' + p.id); });
    });
    return state.docs.filter(function (d) { return docLinks(d).some(function (k) { return keys.indexOf(k) >= 0; }); });
  }
  // תיאור קריא של שיוך
  function linkLabel(key) {
    var p = String(key).split(':'), t = p[0], id = p.slice(1).join(':');
    if (t === 'stage') return 'אבן דרך: ' + stageName(id);
    if (t === 'contractor') return 'קבלן — כללי';
    if (t === 'expenses') return 'הוצאות — כללי';
    if (t === 'cat') { var cc = catById(id); return cc ? 'הוצאות — ' + cc.name : 'קטגוריה (נמחקה)'; }
    if (t === 'jr') {
      var jj = state.journal.filter(function (x) { return x.id === id; })[0];
      if (!jj) return 'יומן (נמחק)';
      var jl = String(jj.links || '').split(',').filter(Boolean)[0];
      return 'יומן: ' + jj.title + (jl ? ' · ' + (/^stage:/.test(jl) ? 'קבלן — ' : '') + linkLabel(jl) : '');
    }
    if (t === 'req') { var q = state.requests.filter(function (x) { return x.id === id; })[0]; return q ? 'דרישה · ' + stageName(q.stageId) : 'דרישה (נמחקה)'; }
    if (t === 'pay') {
      var pay = state.payments.filter(function (x) { return x.id === id; })[0];
      if (!pay) return 'תשלום (נמחק)';
      if (pay.type === 'expense') { var e = expById(pay.expenseId); return 'תשלום · ' + (e ? e.name : ''); }
      return 'תשלום · ' + stageName(pay.stageId);
    }
    if (t === 'exp') { var ex = expById(id); return ex ? 'הוצאה: ' + ex.name : 'הוצאה (נמחקה)'; }
    return 'כללי';
  }
  function keyScope(k) {
    k = k || '';
    if (/^(stage:|req:|contractor$)/.test(k)) return 'contractor';
    if (/^(exp:|cat:|expenses$)/.test(k)) return 'expenses';
    if (/^jr:/.test(k)) return 'journal';
    if (/^pay:/.test(k)) { var p = state.payments.filter(function (x) { return 'pay:' + x.id === k; })[0]; return p && p.type === 'expense' ? 'expenses' : 'contractor'; }
    return 'general';
  }
  // כל התחומים של מסמך: מסמך יומן מופיע גם בתחום שרשומת היומן משויכת אליו
  function docScopes(d) {
    var k = docLinks(d)[0] || '', sc = [keyScope(k)];
    if (/^jr:/.test(k)) {
      var j = state.journal.filter(function (x) { return 'jr:' + x.id === k; })[0];
      var jl = j ? String(j.links || '').split(',').filter(Boolean)[0] : '';
      var s2 = jl ? keyScope(jl) : '';
      if (s2 && s2 !== 'general' && s2 !== 'journal') sc.push(s2);
    }
    return sc;
  }
  function docFolderRole(link) {
    var k = link || '';
    if (/^(stage:|req:|contractor$)/.test(k)) return 'sub1';
    if (/^(exp:|cat:|expenses$)/.test(k)) return 'sub2';
    if (/^jr:/.test(k)) return 'sub4';
    if (/^pay:/.test(k)) { var p = state.payments.filter(function (x) { return 'pay:' + x.id === k; })[0]; return p && p.type === 'expense' ? 'sub2' : 'sub1'; }
    return 'sub3';
  }
  var SUB_NAMES = { sub1: '01_קבלן', sub2: '02_הוצאות נוספות', sub3: '03_מסמכים כלליים', sub4: '04_תיעוד', sub5: '05_גיבויים' };
  function folderId(role) {
    state.folders = state.folders || {};
    if (state.folders[role]) return Promise.resolve(state.folders[role]);
    return driveList("'" + state.rootId + "' in parents and appProperties has { key='hmRole' and value='" + role + "' } and trashed=false", 'id')
      .then(function (f) {
        if (f.length) return f[0].id;
        return driveCreate({ name: SUB_NAMES[role], mimeType: FOLDER_MIME, parents: [state.rootId], appProperties: { hmApp: 'hmp', hmRole: role } }).then(function (x) { return x.id; });
      }).then(function (id) { state.folders[role] = id; return id; });
  }
  // הקטנת תמונות לפני העלאה (עד 2000 פיקסלים, JPEG)
  function shrinkImage(file) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || file.size < 600 * 1024) return Promise.resolve(file);
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = 2000, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob(function (b) {
          URL.revokeObjectURL(url);
          if (!b || b.size >= file.size) { resolve(file); return; }
          var name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          try { resolve(new File([b], name, { type: 'image/jpeg' })); } catch (e) { b.name = name; resolve(b); }
        }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  function authFetch(url, opts) {
    if (!tokenValid(0)) return Promise.reject(new AuthError('פג תוקף החיבור.'));
    opts = opts || {}; opts.headers = opts.headers || {};
    opts.headers.Authorization = 'Bearer ' + state.token;
    return fetch(url, opts).then(function (r) {
      if (r.status === 401) { state.token = null; sessSet('token', null); throw new AuthError('פג תוקף החיבור.'); }
      return r;
    });
  }
  var UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
  function uploadToDrive(file, parentId, name) {
    var meta = { name: name || file.name, parents: [parentId], appProperties: { hmApp: 'hmp', hmRole: 'doc' } };
    var fields = 'fields=id,name,webViewLink,mimeType,size';
    var type = file.type || 'application/octet-stream';
    if (file.size <= 5 * 1024 * 1024) {
      var boundary = 'hmp' + uid();
      var body = new Blob(['--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + boundary + '\r\nContent-Type: ' + type + '\r\n\r\n', file, '\r\n--' + boundary + '--'], { type: 'multipart/related; boundary=' + boundary });
      return authFetch(UPLOAD + '?uploadType=multipart&' + fields, { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + boundary }, body: body })
        .then(function (r) { if (!r.ok) throw new Error('העלאה נכשלה (' + r.status + ')'); return r.json(); });
    }
    // קובץ גדול: העלאה בשני שלבים
    return authFetch(UPLOAD + '?uploadType=resumable&' + fields, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type }, body: JSON.stringify(meta) })
      .then(function (r) {
        var loc = r.headers.get('Location');
        if (!r.ok || !loc) throw new Error('הקובץ גדול מדי להעלאה מהדפדפן. נסה קובץ קטן מ-5MB.');
        return fetch(loc, { method: 'PUT', headers: { 'Content-Type': type }, body: file });
      }).then(function (r) { if (!r.ok) throw new Error('העלאה נכשלה (' + r.status + ')'); return r.json(); });
  }

  // חלון העלאה
  var docUpload = null; // {link, files:[], type, desc}
  function linkOptions() {
    var stages = [], reqs = [], cPays = [], cats = [], exps = [];
    ledger().forEach(function (r, i) { stages.push(['stage:' + r.stageId, 'אבן דרך ' + (i + 1) + ': ' + r.name]); });
    state.requests.forEach(function (q) { reqs.push(['req:' + q.id, 'דרישה · ' + stageName(q.stageId) + ' · ' + C.fmtDate(q.receivedDate)]); });
    state.payments.forEach(function (p) {
      var it = ['pay:' + p.id, linkLabel('pay:' + p.id) + ' · ' + C.fmtDate(p.date)];
      if (p.type === 'expense') exps.push(it); else cPays.push(it);
    });
    state.categories.forEach(function (c) { cats.push(['cat:' + c.id, 'קטגוריה: ' + c.name]); });
    // הוצאות לפני תשלומי ההוצאות
    exps = state.expenses.map(function (e) { var c = catById(e.categoryId); return ['exp:' + e.id, 'הוצאה: ' + (c ? c.name + ' — ' : '') + e.name]; }).concat(exps);
    return [
      { group: 'כללי', options: [['', 'כללי — ללא שיוך']] },
      { group: 'קבלן', options: [['contractor', 'קבלן — כללי']].concat(stages, reqs, cPays) },
      { group: 'הוצאות נוספות', options: [['expenses', 'הוצאות — כללי']].concat(cats, exps) }
    ];
  }
  function openDocUpload(link, type) {
    docUpload = { files: [] };
    form = { kind: 'doc', data: { name: '', link: link || '', type: type || (/^req:/.test(link || '') ? 'request' : (/^pay:/.test(link || '') ? 'receipt' : (/^exp:/.test(link || '') ? 'quote' : 'other'))), desc: '' } };
    var fixed = !!link;
    openModal('צירוף מסמך', (fixed ? '<div class="badge info" style="align-self:flex-start">' + esc(linkLabel(link)) + '</div>' : '') +
      '<div class="pick-row"><label class="btn btn-secondary file-btn">בחירת קבצים<input type="file" id="doc-files" multiple accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx"></label>' +
      '<label class="btn btn-secondary file-btn">צילום<input type="file" id="doc-camera" accept="image/*" capture="environment"></label></div>' +
      '<ul class="file-list" id="doc-picked"><li class="muted small">לא נבחרו קבצים.</li></ul>' +
      '<div class="fields">' + ff('name', 'שם המסמך (אופציונלי)', { placeholder: 'ברירת מחדל: שם הקובץ' }) + ff('type', 'סוג המסמך', { type: 'select', options: DOC_TYPES }) +
      (fixed ? '' : ff('link', 'שיוך', { type: 'select', options: linkOptions(), wide: true })) +
      ff('desc', 'תיאור (אופציונלי)', { wide: true }) + '</div>' +
      '<p class="hint">הקבצים נשמרים ב-Google Drive שלך, בתיקיית הפרויקט. תמונות גדולות מוקטנות אוטומטית.</p>' +
      '<div class="error-box" id="m-err" hidden></div><div class="upload-status small" id="doc-status"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-doc">העלאה</button></div>');
  }
  function fmtSize(n) { n = C.num(n); return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function renderPicked() {
    var ul = $('doc-picked'); if (!ul || !docUpload) return;
    ul.innerHTML = docUpload.files.length ? docUpload.files.map(function (f, i) {
      return '<li><span>' + esc(f.name) + ' <span class="muted small">' + fmtSize(f.size) + '</span></span><button type="button" class="icon-btn danger" data-action="doc-unpick" data-i="' + i + '" aria-label="הסר">' + icon('trash', 16) + '</button></li>';
    }).join('') : '<li class="muted small">לא נבחרו קבצים.</li>';
  }
  // העלאת קבצים ושמירתם בגיליון. מחזיר מספר קבצים שהועלו; בשגיאה — שומר את מה שהספיק
  function uploadFiles(files, link, type, desc, st, baseName) {
    var rows = [], done = 0;
    var nameFor = function (f, i) {
      if (!baseName) return f.name;
      var ext = (/\.[A-Za-z0-9]{1,5}$/.exec(f.name) || [''])[0];
      return baseName + (files.length > 1 ? ' (' + (i + 1) + ')' : '') + ext;
    };
    return folderId(docFolderRole(link)).then(function (fid) {
      return files.reduce(function (p, f, i) {
        return p.then(function () {
          if (st) st.textContent = 'מעלה ' + (done + 1) + ' מתוך ' + files.length + ': ' + f.name;
          return shrinkImage(f).then(function (ff2) { return uploadToDrive(ff2, fid, nameFor(ff2, i)); }).then(function (res) {
            done++;
            rows.push([uid(), res.id, res.name, type, link, desc || '', nowIso(), res.webViewLink || '', res.mimeType || '', String(res.size || '')]);
          });
        });
      }, Promise.resolve());
    }).then(function () { return rows.length ? appendRows('Documents', rows) : null; }).then(loadDocs).then(function () { return done; },
      function (e) {
        var saved = rows.length ? appendRows('Documents', rows).then(loadDocs) : Promise.resolve();
        return saved.then(function () { e.uploaded = rows.length; throw e; });
      });
  }
  // אחרי שמירת דרישה/תשלום/הוצאה: העלאת הקבצים שנבחרו בחלון
  function attachAfterSave(link, type) {
    if (!docUpload || !docUpload.files.length) return Promise.resolve(0);
    setSync('busy', 'מעלה מסמכים…');
    var nm = $('doc-name') ? $('doc-name').value.trim() : '';
    return uploadFiles(docUpload.files.slice(), link, type, '', $('doc-status'), nm).then(function (n) { setSync('', 'נשמר'); return n; }, function (e) {
      setSync('err', 'העלאה נכשלה');
      toast('הרשומה נשמרה, אבל העלאת המסמכים נכשלה: ' + (e.message || '') + '. אפשר לצרף שוב דרך סמל האטב.', 'err');
      if (e instanceof AuthError) showReconnect();
      return 0;
    });
  }
  // קבצים שכבר מצורפים לרשומה (בחלון עריכה) — עם פתיחה ומחיקה
  function attachedList(key) {
    if (!key) return '';
    var docs = docsFor(key);
    return '<div class="attached" id="attached" data-key="' + esc(key) + '">' + (docs.length ? '<div class="small muted">קבצים מצורפים</div><ul class="chips">' + docs.map(function (d) {
      var href = d.webViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(d.driveFileId) + '/view');
      return '<li class="chip-x"><a href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(docIcon(d), 16) + '<span>' + esc(d.name) + '</span></a>' +
        '<button type="button" class="x" data-action="del-doc" data-id="' + esc(d.id) + '" aria-label="מחיקת ' + esc(d.name) + '">' + icon('x', 14) + '</button></li>';
    }).join('') + '</ul>' : '') + '</div>';
  }
  function attachSection(media, key) {
    return attachedList(key) + '<details class="attach-box"' + (docUpload && docUpload.files.length || media ? ' open' : '') + '><summary>' + icon('clip', 16) + (media ? ' תמונות, וידאו ומסמכים' : ' צירוף מסמכים (אופציונלי)') + '</summary>' +
      '<div class="pick-row"><label class="btn btn-secondary btn-sm file-btn">בחירת קבצים<input type="file" id="doc-files" multiple accept="image/*,' + (media ? 'video/*,' : '') + 'application/pdf,.doc,.docx,.xls,.xlsx"></label>' +
      '<label class="btn btn-secondary btn-sm file-btn">צילום<input type="file" id="doc-camera" accept="image/*" capture="environment"></label>' +
      (media ? '<label class="btn btn-secondary btn-sm file-btn">וידאו<input type="file" id="doc-video" accept="video/*" capture="environment"></label>' : '') + '</div>' +
      '<ul class="file-list" id="doc-picked"></ul>' +
      '<div class="field"><label for="doc-name">שם למסמכים (אופציונלי)</label><input id="doc-name" placeholder="ברירת מחדל: שם הקובץ"></div>' +
      '<div class="upload-status small" id="doc-status"></div></details>';
  }
  function bindPickers() {
    ['doc-files', 'doc-camera', 'doc-video'].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.addEventListener('change', function (e) {
        Array.prototype.forEach.call(e.target.files, function (f) { docUpload.files.push(f); });
        e.target.value = '';
        renderPicked();
      });
    });
    if ($('doc-picked')) renderPicked();
  }
  function saveDocs(btn) {
    if (!docUpload.files.length) { showErrors('m-err', ['יש לבחור לפחות קובץ אחד']); return; }
    var d = form.data, link = d.link, st = $('doc-status');
    btn.disabled = true; setSync('busy', 'מעלה…');
    var files = docUpload.files.slice(), done = 0;
    uploadFiles(files, link, d.type, d.desc, st, String(d.name || '').trim()).then(function (n) { done = n; }).then(function () {
      setSync('', 'נשמר'); toast(done === 1 ? 'המסמך הועלה' : done + ' מסמכים הועלו', 'ok');
      logActivity('upload', 'Documents', done + ' files'); closeModal(); rerender();
    }).catch(function (e) {
      setSync('err', 'העלאה נכשלה');
      if (st) st.textContent = '';
      showErrors('m-err', [(e && e.message) || 'העלאה נכשלה', e && e.uploaded ? e.uploaded + ' קבצים הועלו לפני השגיאה.' : '']);
      if (e instanceof AuthError) handleError(e);
    }).then(function () { btn.disabled = false; });
  }
  function deleteDoc(id) {
    var d = state.docs.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    if (!confirm('למחוק את "' + d.name + '"?\nהקובץ יועבר לסל המחזור של Google Drive. הרשומה עצמה לא תימחק.')) return;
    var inModal = $('modal').open;
    withSync(api(DRIVE + '/files/' + encodeURIComponent(d.driveFileId) + '?fields=id', { method: 'PATCH', body: { trashed: true } })
      .catch(function (e) { if (e instanceof AuthError) throw e; /* הקובץ אולי כבר נמחק ב-Drive */ })
      .then(function () { return deleteRow('Documents', d._row); }).then(loadDocs), 'הקובץ נמחק').then(function () {
        if (inModal) { var a = $('attached'); if (a) { var tmp = document.createElement('div'); tmp.innerHTML = attachedList(a.getAttribute('data-key')); a.replaceWith(tmp.firstChild); } }
        else softRerender();
      }).catch(handleError);
  }
  function docIcon(d) { return /^image\//.test(d.mimeType || '') ? 'image' : (/^video\//.test(d.mimeType || '') ? 'video' : 'docs'); }
  function docItems(list, showLink, canDelete) {
    if (!list.length) return '<li class="muted small">אין מסמכים.</li>';
    return list.slice().sort(function (a, b) { return a.uploadedAt < b.uploadedAt ? 1 : -1; }).map(function (d) {
      var href = d.webViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(d.driveFileId) + '/view');
      return '<li class="item doc"><a class="doc-main" href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(docIcon(d), 22) +
        '<div><b>' + esc(d.name) + '</b><div class="muted small">' + esc(docTypeLabel(d.type)) + ' · ' + C.fmtDate(String(d.uploadedAt).slice(0, 10)) +
        (showLink ? ' · ' + esc(docLinks(d).length ? linkLabel(docLinks(d)[0]) : 'כללי') : '') + '</div>' +
        (d.description ? '<div class="muted small">' + esc(d.description) + '</div>' : '') + '</div></a>' +
        (canDelete ? '<button type="button" class="icon-btn danger" data-action="del-doc" data-id="' + esc(d.id) + '" aria-label="מחיקת מסמך">' + icon('trash', 18) + '</button>' : '') + '</li>';
    }).join('');
  }
  function clipBtn(key) {
    var n = docsFor(key).length;
    return '<button type="button" class="icon-btn clip" data-action="attach" data-link="' + esc(key) + '" aria-label="צירוף מסמך' + (n ? ' (' + n + ' מצורפים)' : '') + '">' + icon('clip', 18) + (n ? '<span class="clip-n">' + n + '</span>' : '') + '</button>';
  }
  var docFilter = { type: '', scope: '' };
  function documentsView() {
    var list = state.docs.filter(function (d) { return (!docFilter.type || d.type === docFilter.type) && (!docFilter.scope || docScopes(d).indexOf(docFilter.scope) >= 0); });
    var opt = function (arr, v) { return arr.map(function (o) { return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); };
    return '<section class="card"><div class="row between"><div class="muted small">' + state.docs.length + ' מסמכים · ' +
      '<a href="' + esc(state.rootLink) + '" target="_blank" rel="noopener">לתיקייה ב-Drive</a></div>' +
      '<button type="button" class="btn btn-primary" data-action="attach" data-link="">העלאת מסמך</button></div>' +
      '<div class="fields"><div class="field"><label for="df-type">סוג</label><select id="df-type" data-df="type">' + opt([['', 'הכול']].concat(DOC_TYPES), docFilter.type) + '</select></div>' +
      '<div class="field"><label for="df-scope">תחום</label><select id="df-scope" data-df="scope">' + opt([['', 'הכול'], ['contractor', 'קבלן'], ['expenses', 'הוצאות נוספות'], ['journal', 'יומן תיעוד'], ['general', 'כללי']], docFilter.scope) + '</select></div></div></section>' +
      '<section class="card"><ul class="items">' + docItems(list, true, true) + '</ul></section>';
  }

  // ---------- תצוגות: כרטיסיות / רשימה, ומיון טבלאות ----------
  function viewMode(key) { return storeGet('view.' + key) === 'list' ? 'list' : 'cards'; }
  function viewToggle(key) {
    var m = viewMode(key);
    return '<div class="seg small-seg" role="radiogroup" aria-label="תצוגה">' +
      '<button type="button" role="radio" aria-checked="' + (m === 'cards') + '" data-action="set-view" data-key="' + key + '" data-mode="cards" aria-label="כרטיסיות">' + icon('grid', 16) + '<span>כרטיסיות</span></button>' +
      '<button type="button" role="radio" aria-checked="' + (m === 'list') + '" data-action="set-view" data-key="' + key + '" data-mode="list" aria-label="רשימה">' + icon('list', 16) + '<span>רשימה</span></button></div>';
  }
  var sortState = {};
  var heCmp = function (a, b) { return String(a == null ? '' : a).localeCompare(String(b == null ? '' : b), 'he', { numeric: true, sensitivity: 'base' }); };
  // cols: [{k, label, get(row), html(row), noSort}]  def: {col, dir}
  function sortableTable(key, rows, cols, def) {
    var st = sortState[key] || def || {};
    var col = cols.filter(function (c) { return c.k === st.col; })[0];
    var sorted = rows.slice();
    if (col) sorted.sort(function (a, b) { var r = heCmp(col.get(a), col.get(b)); return st.dir === 'desc' ? -r : r; });
    return '<div class="table-wrap"><table class="tbl data-tbl"><thead><tr>' + cols.map(function (c) {
      if (c.noSort) return '<th>' + c.label + '</th>';
      var on = st.col === c.k;
      return '<th aria-sort="' + (on ? (st.dir === 'desc' ? 'descending' : 'ascending') : 'none') + '"><button type="button" class="th-btn" data-action="sort" data-key="' + key + '" data-col="' + c.k + '">' + c.label +
        '<span class="sort-ind" aria-hidden="true">' + (on ? (st.dir === 'desc' ? '▼' : '▲') : '') + '</span></button></th>';
    }).join('') + '</tr></thead><tbody>' + sorted.map(function (r) {
      return '<tr>' + cols.map(function (c) { return '<td>' + (c.html ? c.html(r) : esc(c.get(r))) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
  }


  // ---------- אודות ----------
  var SITE = 'https://elish2jacobs.github.io/home-manager-payments/';
  var DEV_NAME = 'אלישמע ג׳ייקובס';
  function infoView() {
    var mail = CFG.CONTACT_EMAIL || '', cb = state.cbs, lat = cbsLatest(), nx = lat ? C.nextPublication(lat) : null;
    var link = function (href, text) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(text) + '</a>'; };
    return '<section class="card info-hero"><img src="icons/icon-192.png" width="64" height="64" alt="">' +
      '<div><h2>Home Manager Payments</h2><div class="muted small">גרסה <span class="num">' + esc(APP_VERSION) + '</span></div></div>' +
      '<p>ניהול התשלומים של הבית החדש במקום אחד: אבני דרך מול הקבלן, הצמדה למדד, הוצאות נוספות, מסמכים ותיעוד. חינם וללא פרסומות.</p>' +
      kv('פותח ע״י', esc(DEV_NAME)) + (mail ? kv('יצירת קשר', '<a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a>') : '') +
      '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-action="share-app">' + icon('share', 16) + 'שיתוף האפליקציה</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="feedback">' + icon('chat', 16) + 'שליחת משוב</button>' +
      (canInstall() ? '<button type="button" class="btn btn-secondary btn-sm" data-action="install">' + icon('download', 16) + 'התקנת האפליקציה</button>' : '') + '</div></section>' +
      '<section class="card"><h2>הנתונים שלך</h2><p class="hint">כל הנתונים נשמרים ב-Google Drive שלך בלבד. לאפליקציה אין שרת, ואף אחד אחר לא רואה אותם.</p>' +
      kv('תיקייה', state.rootLink ? link(state.rootLink, ROOT_NAME) : '—') + kv('קובץ נתונים', state.sheetLink ? link(state.sheetLink, DATA_NAME) : '—') +
      kv('חשבון', esc(state.user && state.user.email)) + '</section>' +
      '<section class="card"><h2>מדד תשומות הבנייה</h2>' +
      kv('מקור', 'הלשכה המרכזית לסטטיסטיקה' + (cb && cb.name ? ' · ' + esc(cb.name) : '')) +
      kv('המדד האחרון', lat ? C.monthName(lat.y, lat.m) + ' · <span class="num">' + lat.v + '</span>' + (cb && cb.base ? ' <span class="muted small">(בסיס ' + esc(cb.base) + ')</span>' : '') : '—') +
      kv('עודכן', cb && cb.updatedAt ? '<span class="num">' + fmtDateTime(cb.updatedAt) + '</span>' : '—') +
      kv('המדד הבא', nx ? 'צפוי ב-' + nx.day + ' ב' + C.HE_MONTHS[nx.m - 1] + ' ' + nx.y + ', בערב' : '—') +
      '<p class="hint">העדכון רץ אוטומטית כל ערב, ובערב הפרסום המדד החדש נקלט לבד.</p></section>' +
      '<section class="card"><h2>קישורים</h2><ul class="more-list">' +
      '<li><a href="' + SITE + 'promo.html" target="_blank" rel="noopener">' + icon('home') + '<span>דף האפליקציה</span>' + icon('right', 16) + '</a></li>' +
      '<li><a href="' + SITE + 'about.html" target="_blank" rel="noopener">' + icon('info') + '<span>מדריך ושאלות נפוצות</span>' + icon('right', 16) + '</a></li>' +
      '<li><a href="' + SITE + 'privacy.html" target="_blank" rel="noopener">' + icon('docs') + '<span>מדיניות פרטיות</span>' + icon('right', 16) + '</a></li>' +
      '<li><a href="' + SITE + 'terms.html" target="_blank" rel="noopener">' + icon('docs') + '<span>תנאי שימוש</span>' + icon('right', 16) + '</a></li></ul>' +
      '<p class="hint">החישובים באפליקציה הם כלי עזר לתכנון בלבד ואינם ייעוץ. לפני כל תשלום כדאי לבדוק את הסכום מול החוזה ודרישת התשלום.</p></section>';
  }
  function shareApp() {
    var url = SITE + 'promo.html', data = { title: 'Home Manager Payments', text: 'אפליקציה חינמית לניהול התשלומים של הבית החדש — קבלן, הצמדה למדד והוצאות נוספות.', url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('הקישור הועתק', 'ok'); }, function () { prompt('הקישור לשיתוף:', url); });
  }
  // ---------- סימולציה — אבני דרך ועליית מדד ----------
  // עצמאית לגמרי: לא משנה שום נתון אמיתי. ההגדרות שלה נשמרות במפתחות sim* ובגיליון Scenarios.
  var SIM_YEARS = 5;
  function defaultScenarios() {
    return C.DEFAULT_SCENARIOS.map(function (x) { return { id: x.id, name: x.name, y1: String(x.y1), y2: String(x.y2), y3: String(x.y3), y4: '', y5: '' }; });
  }
  function simScenarios() { return state.scenarios.length ? state.scenarios : defaultScenarios(); }
  function jsonSetting(k, d) { try { var v = JSON.parse(state.s[k] || ''); return v == null ? d : v; } catch (e) { return d; } }
  function simOpts() {
    var s = state.s;
    return {
      paid: s.simPaid !== 'false', reqs: s.simReqs !== 'false',
      start: s.simStart || 'latest', manIdx: s.simManIdx || '', manMonth: s.simManMonth || '',
      dates: jsonSetting('simDates', {}), hidden: jsonSetting('simHidden', []), sel: s.simSel || ''
    };
  }
  var simPending = {}, simTimer = null, simChain = Promise.resolve();
  function simSave(obj) {
    Object.keys(obj).forEach(function (k) { state.s[k] = obj[k]; simPending[k] = obj[k]; });
    clearTimeout(simTimer);
    simTimer = setTimeout(function () {
      var o = simPending; simPending = {};
      simChain = simChain.then(function () { return withSync(saveSettings(o)); }).catch(handleError);
    }, 700);
  }
  // מדד בבסיס החוזה לחודש (y,m) לפי נקודת המוצא והתרחיש
  function simIndexAt(y, m, sc, o, s) {
    var key = y * 100 + m, f = contractFactor(s);
    if (o.start === 'manual') {
      var mm = C.ymKey(o.manMonth), mv = C.num(o.manIdx);
      if (mm && mv > 0) return key <= mm.y * 100 + mm.m ? mv : C.forecastIndex(mv, mm.y, mm.m, y, m, sc, s.signDate);
    }
    if (o.start === 'latest' && state.cbs && f) {
      var raw = cbsValue(y, m);
      if (raw != null) return raw * f;
      var lat = cbsLatest();
      if (lat && key > lat.y * 100 + lat.m) return C.forecastIndex(lat.v * f, lat.y, lat.m, y, m, sc, s.signDate);
    }
    var bm = C.ymKey(s.baseIndexMonth), bi = C.num(s.baseIndex);
    if (!(bi > 0)) return null;
    if (!bm || key <= bm.y * 100 + bm.m) return bi;
    return C.forecastIndex(bi, bm.y, bm.m, y, m, sc, s.signDate);
  }
  function simulate() {
    var s = state.s, o = simOpts(), actual1 = String(s.track) === '1';
    var s1 = clone(s); s1.track = '1';
    var list = state.stages.length ? state.stages : C.DEFAULT_STAGES;
    var rows = C.schedule(s1, list), real = actual1 ? ledger() : [];
    var cum = 0;
    var base = rows.map(function (r, i) {
      var id = list[i].id || ('st-' + i), rr = real.filter(function (x) { return x.stageId === id; })[0];
      cum += C.num(r.pct);
      var mode = 'sim';
      if (rr && o.paid && rr.st.status === 'paid') mode = 'paid';
      else if (rr && o.reqs && reqsOf(id).length) mode = 'req';
      return { id: id, i: i, name: r.name, pct: C.num(r.pct), cumPct: C.round2(cum), planDate: r.date || '', date: o.dates[id] || r.date || '', row: r, real: rr, mode: mode };
    });
    var bi = C.num(s.baseIndex);
    var scen = simScenarios().map(function (sc) {
      var tAdj = 0, tTot = 0, cTot = 0;
      var st = base.map(function (b) {
        var adj, total, idx = null;
        if (b.mode !== 'sim') { adj = b.real.st.adj; total = b.real.st.expected; }
        else {
          var km = C.knownMonthFor(b.date); adj = 0;
          if (km && bi > 0 && b.row.linkedBase > 0) {
            idx = simIndexAt(km.y, km.m, sc, o, s);
            if (idx) { var rate = idx / bi - 1; if (String(s.indexFloor) !== 'false' && rate < 0) rate = 0; adj = C.round2(b.row.linkedBase * rate); }
          } else if (km && bi > 0) idx = simIndexAt(km.y, km.m, sc, o, s);
          total = C.round2(b.row.base + adj);
        }
        tAdj += adj; tTot += total; cTot += total;
        // מדד מצטבר: עלייה מעל מדד הבסיס עד תאריך אבן הדרך (לפי התרחיש)
        var kmc = C.knownMonthFor(b.date), ix = idx || (kmc && bi > 0 ? simIndexAt(kmc.y, kmc.m, sc, o, s) : null);
        return { adj: C.round2(adj), total: C.round2(total), cum: C.round2(cTot), idx: idx, ci: ix && bi > 0 ? (ix / bi - 1) * 100 : null };
      });
      return { sc: sc, st: st, adj: C.round2(tAdj), total: C.round2(tTot), ci: st.length ? st[st.length - 1].ci : null };
    });
    var paidNow = actual1 ? real.reduce(function (a, r) { return a + r.st.paid; }, 0) : 0;
    var todayAdj = actual1 ? real.reduce(function (a, r) { return a + r.st.adj + r.est; }, 0) : null;
    return { o: o, base: base, scen: scen, paidNow: paidNow, todayAdj: todayAdj, actual1: actual1, bi: bi };
  }
  function simVisible(sim) { return sim.scen.filter(function (x) { return sim.o.hidden.indexOf(x.sc.id) < 0; }); }
  function simSelected(sim) {
    var vis = simVisible(sim);
    return sim.scen.filter(function (x) { return x.sc.id === sim.o.sel; })[0] || vis[0] || sim.scen[0];
  }
  // תצוגה: שנה 1 מימין (קריאה מימין לשמאל)
  function ratesHtml(sc) { return '<span class="rates" dir="rtl">' + esc(ratesLabel(sc)) + '</span>'; }
  function cumTxt(v) { return v == null || !isFinite(v) ? '—' : '<span class="num">' + (v >= 0 ? '' : '−') + pctTxt(Math.abs(v)) + '</span>'; }
  function ratesLabel(sc) {
    var out = [];
    for (var k = 1; k <= SIM_YEARS; k++) if (sc['y' + k] !== '' && sc['y' + k] != null) out.push(C.num(sc['y' + k]) + '%');
    return out.join(' · ');
  }
  var simMatrixMode = (function () { try { return localStorage.getItem('hmp.simMatrix') || 'adj'; } catch (e) { return 'adj'; } })();
  var SIM_MODE_LABEL = { paid: 'שולם', req: 'דרישה', sim: 'סימולציה' };
  function simView() {
    var s = state.s;
    if (!(C.num(s.baseIndex) > 0) || !s.signDate) return '<section class="card"><div class="empty">' + icon('sim', 28) + '<b>חסרים נתונים לסימולציה</b><span>יש להזין בהגדרות תאריך חתימה, מדד בסיס וחודש בסיס.</span><a class="btn btn-primary btn-sm" href="#/settings">להגדרות</a></div></section>';
    var sim = simulate(), o = sim.o, vis = simVisible(sim), sel = simSelected(sim);
    var lat = cbsLatest();
    // אפשרויות
    var opts = '<section class="card no-print"><h2>הגדרות הסימולציה</h2>' +
      '<p class="hint">כלי תכנון בלבד — לא משנה שום נתון אמיתי באפליקציה.' + (sim.actual1 ? '' : ' המסלול בחוזה שלך אינו צמוד מדד, לכן החישוב כאן הוא "מה היה אילו": לפי הכללים של מסלול צמוד (חלק פטור ואחוז צמוד מההגדרות).') + '</p>' +
      '<div class="sim-opts">' +
      (sim.actual1 ? '<label class="sim-check"><input type="checkbox" data-sim="simPaid"' + (o.paid ? ' checked' : '') + '> להתחשב בתשלומים ששולמו</label>' +
        '<label class="sim-check"><input type="checkbox" data-sim="simReqs"' + (o.reqs ? ' checked' : '') + '> להתחשב בדרישות תשלום</label>' : '') +
      '<div class="field"><label for="sim-start">נקודת מוצא של המדד</label><select id="sim-start" data-sim="simStart">' +
      [['latest', 'המדד האחרון שפורסם' + (lat ? ' (' + C.monthName(lat.y, lat.m) + ')' : '')], ['base', 'מדד הבסיס בחוזה'], ['manual', 'ערך ידני']].map(function (x) { return '<option value="' + x[0] + '"' + (o.start === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div>' +
      (o.start === 'manual' ? '<div class="field"><label for="sim-mi">מדד (בבסיס החוזה)</label><input id="sim-mi" type="number" step="any" inputmode="decimal" data-sim="simManIdx" value="' + esc(o.manIdx) + '"></div>' +
        '<div class="field"><label for="sim-mm">חודש המדד</label><input id="sim-mm" type="month" data-sim="simManMonth" value="' + esc(o.manMonth) + '"></div>' : '') +
      '</div></section>';
    // תרחישים — סינון
    var chips = '<div class="sim-chips">' + sim.scen.map(function (x) {
      var on = o.hidden.indexOf(x.sc.id) < 0;
      return '<button type="button" class="chip-btn' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-action="sim-toggle" data-id="' + esc(x.sc.id) + '">' + esc(x.sc.name) + '</button>';
    }).join('') + '</div>';
    // השוואה
    var mn = null, mx = null;
    vis.forEach(function (x) { if (!mn || x.adj < mn.adj) mn = x; if (!mx || x.adj > mx.adj) mx = x; });
    var maxAdj = Math.max.apply(null, vis.map(function (x) { return Math.abs(x.adj); }).concat([1]));
    var cmp = '<div class="table-wrap"><table class="tbl rep-tbl sim-cmp"><thead><tr><th>תרחיש</th><th>קצב שנתי (שנה 1 מימין)</th><th class="n">מדד מצטבר</th><th class="n">סך הצמדה</th><th class="n">סה״כ לקבלן</th>' + (sim.actual1 ? '<th class="n">נשאר לשלם</th>' : '') + (sim.todayAdj != null ? '<th class="n">מול "נכון להיום"</th>' : '') + '<th></th></tr></thead><tbody>' +
      vis.map(function (x) {
        var tag = x === mn && vis.length > 1 ? '<span class="badge ok">הזול</span>' : (x === mx && vis.length > 1 ? '<span class="badge warn">היקר</span>' : '');
        return '<tr' + (x === sel ? ' class="on"' : '') + '><td><b>' + esc(x.sc.name) + '</b></td><td>' + ratesHtml(x.sc) + '</td><td class="n">' + cumTxt(x.ci) + '</td>' +
          '<td class="n">' + M(x.adj) + '</td><td class="n">' + M(x.total) + '</td>' +
          (sim.actual1 ? '<td class="n">' + M(x.total - sim.paidNow) + '</td>' : '') +
          (sim.todayAdj != null ? '<td class="n">' + (x.adj - sim.todayAdj >= 0 ? '+' : '') + M(x.adj - sim.todayAdj) + '</td>' : '') + '<td>' + tag + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var bars = '<div class="sim-bars" role="img" aria-label="סך הצמדה לפי תרחיש">' + vis.map(function (x) {
      return '<div class="bar-row"><span class="bar-lbl">' + esc(x.sc.name) + '</span><div class="bar thin"><div style="width:' + Math.max(0, x.adj / maxAdj * 100).toFixed(1) + '%"></div></div><span class="small num">' + M(x.adj) + '</span></div>';
    }).join('') + '</div>';
    var cmpCard = '<section class="card"><div class="row between"><h2>השוואת תרחישים</h2><div class="row no-print">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="sim-edit">' + icon('edit', 16) + 'עריכת תרחישים</button></div></div>' +
      '<p class="hint no-print">לחיצה על תרחיש מציגה או מסתירה אותו בכל הטבלאות.</p>' + chips + vatNote() + cmp + bars +
      (sim.todayAdj != null ? '<p class="hint">"נכון להיום" = ההצמדה בדשבורד: בפועל לפי דרישות, ולשאר ' + estBasisLabel() + ' (' + M(sim.todayAdj) + ').</p>' : '') + '</section>';
    // מטריצה — אבני דרך × תרחישים
    var mode = simMatrixMode;
    var val = function (st) { return mode === 'total' ? st.total : (mode === 'cum' ? st.cum : st.adj); };
    var cell = function (st) { return mode === 'ci' ? cumTxt(st.ci) : M(val(st)); };
    var matrix = '<section class="card"><div class="row between"><h2>לפי אבני דרך</h2>' +
      '<div class="seg small-seg no-print" role="radiogroup" aria-label="מה להציג">' + [['adj', 'תוספת הצמדה'], ['total', 'סה״כ לתשלום'], ['cum', 'סה״כ מצטבר'], ['ci', 'מדד מצטבר']].map(function (x) {
        return '<button type="button" role="radio" aria-checked="' + (mode === x[0]) + '" data-action="sim-mode" data-mode="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="table-wrap"><table class="tbl rep-tbl"><thead><tr><th>#</th><th>אבן דרך</th><th>תאריך</th><th class="n">%</th><th class="n">% מצטבר</th><th class="n">בסיס</th>' +
      vis.map(function (x) { return '<th class="n">' + esc(x.sc.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      sim.base.map(function (b, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(b.name) + (b.mode !== 'sim' ? ' <span class="badge muted-b">' + SIM_MODE_LABEL[b.mode] + '</span>' : '') + '</td><td class="num nowrap">' + C.fmtDate(b.date) + '</td>' +
          '<td class="n">' + C.fmtPct(b.pct) + '</td><td class="n">' + C.fmtPct(b.cumPct) + '</td><td class="n">' + M(b.row.base) + '</td>' +
          vis.map(function (x) { return '<td class="n">' + cell(x.st[i]) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody><tfoot><tr><td></td><td>סה״כ</td><td></td><td class="n">' + C.fmtPct(sim.base.length ? sim.base[sim.base.length - 1].cumPct : 0) + '</td><td></td><td class="n">' + M(sim.base.reduce(function (a, b) { return a + b.row.base; }, 0)) + '</td>' +
      vis.map(function (x) { return '<td class="n">' + (mode === 'ci' ? cumTxt(x.ci) : (mode === 'cum' ? M(x.total) : M(mode === 'total' ? x.total : x.adj))) + '</td>'; }).join('') + '</tr></tfoot></table></div></section>';
    // פירוט לתרחיש נבחר — עם תאריכים לעריכה
    var anyDate = Object.keys(o.dates).length > 0;
    var detail = '<section class="card"><div class="row between"><h2>פירוט לתרחיש</h2>' +
      '<div class="field no-print sim-sel"><label for="sim-sel" class="sr-only">תרחיש</label><select id="sim-sel" data-sim="simSel">' + sim.scen.map(function (x) { return '<option value="' + esc(x.sc.id) + '"' + (x === sel ? ' selected' : '') + '>' + esc(x.sc.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<p class="hint no-print">אפשר לשנות כאן תאריכים — רק לצורך הסימולציה.' + (anyDate ? ' <button type="button" class="btn btn-ghost btn-sm" data-action="sim-reset-dates">איפוס לתאריכי ההגדרות</button>' : '') + '</p>' +
      '<div class="table-wrap"><table class="tbl rep-tbl"><thead><tr><th>#</th><th>אבן דרך</th><th>סטטוס</th><th>תאריך</th><th class="n">%</th><th class="n">% מצטבר</th><th class="n">בסיס</th><th class="n">מדד משוער</th><th class="n">מדד מצטבר</th><th class="n">הצמדה</th><th class="n">סה״כ</th><th class="n">סה״כ מצטבר</th></tr></thead><tbody>' +
      sim.base.map(function (b, i) {
        var st = sel.st[i], changed = b.date !== b.planDate;
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(b.name) + '</td><td><span class="badge ' + (b.mode === 'sim' ? 'info' : 'muted-b') + '">' + SIM_MODE_LABEL[b.mode] + '</span></td>' +
          '<td>' + (b.mode === 'sim' ? '<input type="date" class="sim-date' + (changed ? ' changed' : '') + '" data-sim-date="' + esc(b.id) + '" value="' + esc(b.date) + '" aria-label="תאריך ' + esc(b.name) + '"><span class="print-only num">' + C.fmtDate(b.date) + '</span>' : '<span class="num nowrap">' + C.fmtDate(b.date) + '</span>') + '</td>' +
          '<td class="n">' + C.fmtPct(b.pct) + '</td><td class="n">' + C.fmtPct(b.cumPct) + '</td><td class="n">' + M(b.row.base) + '</td>' +
          '<td class="n num">' + (st.idx ? st.idx.toFixed(2) : '—') + '</td><td class="n">' + cumTxt(st.ci) + '</td><td class="n">' + M(st.adj) + '</td><td class="n">' + M(st.total) + '</td><td class="n">' + M(st.cum) + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td></td><td>סה״כ</td><td></td><td></td><td></td><td></td><td class="n">' + M(sim.base.reduce(function (a, b) { return a + b.row.base; }, 0)) + '</td><td></td><td class="n">' + cumTxt(sel.ci) + '</td><td class="n">' + M(sel.adj) + '</td><td class="n">' + M(sel.total) + '</td><td></td></tr></tfoot></table></div>' +
      '<p class="hint">מדד הבסיס בחוזה: ' + sim.bi + '. המדד הקובע לכל אבן דרך — המדד הידוע בתאריך שלה. שנת פרויקט = 12 חודשים מתאריך החתימה; כל חודש גדל לפי הקצב של השנה שהוא נמצא בה.</p></section>';
    return opts + cmpCard + matrix + detail;
  }
  // ---------- השוואת מסלולים (לשונית בסימולציות) ----------
  // כלי תכנון בלבד: לא שומר כלום. אחוזי התוספת ניתנים לשינוי זמני כאן.
  var simTab = (function () { try { return localStorage.getItem('hmp.simTab') === 'cmp' ? 'cmp' : 'sim'; } catch (e) { return 'sim'; } })();
  var cmpState = { sel: '', fix: null, t3: null };
  function cmpT3List() {
    var l; try { l = JSON.parse(state.s.t3Schedule || '[]'); } catch (e) { l = []; }
    return l && l.length ? l : C.DEFAULT_T3;
  }
  function cmpStages() { return state.stages.length ? state.stages : C.DEFAULT_STAGES; }
  function cmpSurcharge(k) { var v = cmpState[k === 'fixSurcharge' ? 'fix' : 't3']; return v != null && v !== '' ? v : String(state.s[k] != null && state.s[k] !== '' ? state.s[k] : C.DEFAULT_SETTINGS[k]); }
  function cmpHasIndex() { return C.num(state.s.baseIndex) > 0; }
  // שורות מסלול 1 עם הצמדה (בפועל לפי דרישות אם זה המסלול בחוזה, ולשאר — לפי התרחיש)
  function cmpT1Rows(sc) {
    var s1 = clone(state.s); s1.track = '1';
    var list = cmpStages(), actual = String(state.s.track) === '1', o = simOpts();
    var real = actual ? ledger() : [];
    return C.schedule(s1, list).map(function (r, i) {
      var sid = list[i].id, rr = real.filter(function (x) { return x.stageId === sid; })[0];
      var use = actual && sid && ((o.paid && rr && rr.st.status === 'paid') || (o.reqs && reqsOf(sid).length));
      var reqs = use ? reqsOf(sid) : [];
      var act = reqs.reduce(function (x, q) { return x + C.num(q.indexAdj); }, 0);
      var adj = cmpHasIndex() ? C.round2(act + estAdjFor(r, sc, s1, reqs)) : 0;
      return { name: r.name, date: r.date, base: r.base, adj: adj, total: C.round2(r.base + adj) };
    });
  }
  function cmpFixedRows(t) {
    var s2 = clone(state.s); s2.track = t;
    if (t === '2') s2.fixSurcharge = cmpSurcharge('fixSurcharge'); else s2.t3Surcharge = cmpSurcharge('t3Surcharge');
    return C.schedule(s2, t === '3' ? cmpT3List() : cmpStages()).map(function (r) { return { name: r.name, date: r.date, base: r.base, adj: 0, total: r.base }; });
  }
  function cmpSum(rows, k) { return C.round2(rows.reduce(function (a, r) { return a + r[k]; }, 0)); }
  function cmpSummary(rows) {
    var total = cmpSum(rows, 'total'), last = rows.length ? rows[rows.length - 1].date : '';
    var atDel = C.round2(rows.filter(function (r) { return r.date && r.date >= last; }).reduce(function (a, r) { return a + r.total; }, 0));
    return { total: total, adj: cmpSum(rows, 'adj'), base: cmpSum(rows, 'base'), atDel: atDel, before: C.round2(total - atDel), last: last };
  }
  function cmpCum(sc) {
    var last = C.schedule(state.s, cmpStages()).slice(-1)[0], bi = C.num(state.s.baseIndex);
    if (!last || !last.date || !(bi > 0)) return null;
    var e = estIndexAt(last.date, sc, state.s); return e && e.v ? (e.v / bi - 1) * 100 : null;
  }
  function flatScenario(r) { return { id: 'flat', name: 'קצב קבוע', y1: r, y2: '', y3: '', y4: '', y5: '' }; }
  // נקודת איזון: קצב עליית מדד שנתי קבוע (מהיום) שבו מסלול 1 עולה כמו המסלול שמולו
  function cmpBreakEven(target) {
    var f = function (r) { return cmpSum(cmpT1Rows(flatScenario(r)), 'total'); };
    var lo = -5, hi = 30, flo = f(lo), fhi = f(hi);
    if (flo >= target) return { below: true };
    if (fhi <= target) return { above: true };
    for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (f(mid) < target) lo = mid; else hi = mid; }
    var r = (lo + hi) / 2, last = cmpStages().length ? C.schedule(state.s, cmpStages()).slice(-1)[0] : null, cum = null;
    if (last && last.date) {
      var e = estIndexAt(last.date, flatScenario(r), state.s), bi = C.num(state.s.baseIndex);
      if (e && e.v && bi > 0) cum = (e.v / bi - 1) * 100;
    }
    return { rate: r, cum: cum };
  }
  function pctTxt(n) { return (Math.round(n * 10) / 10).toLocaleString('he-IL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }
  function cmpScenarioList() {
    var hid = simOpts().hidden;
    var list = simScenarios().filter(function (x) { return hid.indexOf(x.id) < 0; });
    return [CURRENT_INDEX].concat(list.length ? list : simScenarios());
  }
  var CMP_NONE_NAME = 'ללא עלייה נוספת במדד';
  function cmpScName(sc) { return sc.id === 'current' ? CMP_NONE_NAME : sc.name; }
  function cmpView() {
    var s = state.s;
    if (!(C.num(s.basePrice) > 0) || !s.signDate) return '<section class="card"><div class="empty">' + icon('sim', 28) + '<b>חסרים נתונים להשוואה</b><span>יש להזין בהגדרות מחיר דירה ותאריך חתימה.</span><a class="btn btn-primary btn-sm" href="#/settings">להגדרות</a></div></section>';
    var scs = cmpScenarioList(), hasIdx = cmpHasIndex();
    var sel = scs.filter(function (x) { return x.id === cmpState.sel; })[0] || scs.filter(function (x) { return x.id === s.simSel; })[0] || scs[0];
    var cur = String(s.track || '1');
    var T = { 1: cmpSummary(cmpT1Rows(sel)), 2: cmpSummary(cmpFixedRows('2')), 3: cmpSummary(cmpFixedRows('3')) };
    var ids = hasIdx ? ['1', '2', '3'] : ['2', '3'];
    var min = Math.min.apply(null, ids.map(function (t) { return T[t].total; }));
    var head = '<tr><th></th>' + ['1', '2', '3'].map(function (t) {
      return '<th class="n" title="' + esc(C.TRACKS[t].name) + '">' + esc(C.TRACKS[t].short) + (t === cur ? '<br><span class="badge info">המסלול שלך</span>' : '') + '</th>';
    }).join('') + '</tr>';
    function row(label, fn, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td>' + ['1', '2', '3'].map(function (t) { return '<td class="n">' + fn(t) + '</td>'; }).join('') + '</tr>'; }
    var P = C.num(s.basePrice);
    var main = '<div class="table-wrap"><table class="tbl rep-tbl cmp-tbl"><thead>' + head + '</thead><tbody>' +
      row('מחיר בסיס', function () { return M(P); }) +
      row('תוספת', function (t) { return t === '1' ? '—' : M(T[t].base - P) + ' <span class="muted small">(' + esc(cmpSurcharge(t === '2' ? 'fixSurcharge' : 't3Surcharge')) + '%)</span>'; }) +
      row('מדד מצטבר עד המסירה', function (t) { return t === '1' && hasIdx ? cumTxt(cmpCum(sel)) : '—'; }) +
      row('הצמדה צפויה', function (t) { return t === '1' ? (hasIdx ? M(T[1].adj) : '<span class="muted small">חסר מדד בסיס</span>') : '—'; }) +
      row('<b>סה״כ לקבלן</b>', function (t) { return t === '1' && !hasIdx ? '—' : '<b>' + M(T[t].total) + '</b>' + (T[t].total === min && ids.length > 1 ? ' <span class="badge ok">הזול</span>' : ''); }, 'cmp-total') +
      row('הפרש מול הזול', function (t) { return t === '1' && !hasIdx ? '—' : (T[t].total - min > 0.5 ? '+' + M(T[t].total - min) : '—'); }) +
      row('עד המסירה', function (t) { return t === '1' && !hasIdx ? M(T[1].before) + ' <span class="muted small">+ הצמדה</span>' : M(T[t].before); }) +
      row('במסירה', function (t) { return M(T[t].atDel); }) +
      '</tbody></table></div>';
    var scSel = hasIdx ? '<div class="field cmp-sc"><label for="cmp-sel">תרחיש מדד למסלול 1</label><select id="cmp-sel" data-cmp="sel">' + scs.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x === sel ? ' selected' : '') + '>' + esc(cmpScName(x)) + '</option>'; }).join('') + '</select></div>' : '';
    var sur = '<div class="field"><label for="cmp-fix">תוספת קיבוע (מסלול 2)</label><div class="suffix-input"><input id="cmp-fix" type="number" step="0.1" min="0" max="100" inputmode="decimal" data-cmp="fix" value="' + esc(cmpSurcharge('fixSurcharge')) + '"><span>%</span></div></div>' +
      '<div class="field"><label for="cmp-t3">תוספת מוקדם / במסירה (מסלול 3)</label><div class="suffix-input"><input id="cmp-t3" type="number" step="0.1" min="0" max="100" inputmode="decimal" data-cmp="t3" value="' + esc(cmpSurcharge('t3Surcharge')) + '"><span>%</span></div></div>';
    var changed = cmpState.fix != null || cmpState.t3 != null;
    var opts = '<section class="card no-print"><h2>הגדרות ההשוואה</h2>' +
      '<p class="hint">כלי תכנון בלבד — לא משנה שום נתון. השינויים כאן לא נשמרים.</p>' +
      (cur === '1' ? '<div class="sim-opts"><label class="sim-check"><input type="checkbox" data-sim="simPaid"' + (simOpts().paid ? ' checked' : '') + '> להתחשב בתשלומים ששולמו</label>' +
        '<label class="sim-check"><input type="checkbox" data-sim="simReqs"' + (simOpts().reqs ? ' checked' : '') + '> להתחשב בדרישות תשלום</label></div>' : '') +
      '<div class="fields cmp-opts">' + scSel + sur + '</div>' +
      (changed ? '<button type="button" class="btn btn-ghost btn-sm" data-action="cmp-reset">חזרה לאחוזים מההגדרות</button>' : '') + '</section>';
    // נקודת איזון
    var be = '';
    if (hasIdx) {
      be = '<section class="card"><h2>נקודת איזון</h2><ul class="cmp-be">' + ['2', '3'].map(function (t) {
        var b = cmpBreakEven(T[t].total), nm = '<b>' + esc(C.TRACKS[t].name) + '</b>';
        if (b.below) return '<li>גם בלי שום עלייה נוספת במדד, מסלול 1 כבר יקר יותר מ' + nm + '.</li>';
        if (b.above) return '<li>מסלול 1 זול יותר מ' + nm + ' גם בעליית מדד של 30% בשנה.</li>';
        return '<li>מסלול 1 זול יותר מ' + nm + ' כל עוד המדד עולה פחות מ-<b class="num">' + pctTxt(b.rate) + '</b> בשנה מהיום' +
          (b.cum != null ? ' — כלומר מדד מצטבר של פחות מ-<b class="num">' + pctTxt(b.cum) + '</b> מעל מדד הבסיס עד המסירה' : '') + '.</li>';
      }).join('') + '</ul><p class="hint">החישוב מניח קצב שנתי קבוע מהמדד האחרון שפורסם ועד כל אבן דרך' + (cur === '1' && (simOpts().paid || simOpts().reqs) ? ', ומתחשב ב' + [simOpts().paid ? 'תשלומים ששולמו' : '', simOpts().reqs ? 'דרישות התשלום שהוזנו' : ''].filter(Boolean).join(' וב') : '') + '. המדד המצטבר נמדד מול מדד הבסיס בחוזה, עד תאריך המסירה.</p></section>';
    }
    // לפי תרחישים
    var byScen = '';
    if (hasIdx) {
      var f2 = T[2].total, f3 = T[3].total;
      byScen = '<section class="card"><div class="row between"><h2>לפי תרחישי מדד</h2><div class="row no-print"><button type="button" class="btn btn-secondary btn-sm" data-action="sim-edit">' + icon('edit', 16) + 'עריכת תרחישים</button></div></div><div class="table-wrap"><table class="tbl rep-tbl cmp-tbl"><thead><tr><th>תרחיש</th><th class="cmp-rate">קצב שנתי (שנה 1 מימין)</th><th class="n">מדד מצטבר</th>' +
        ['1', '2', '3'].map(function (t) { return '<th class="n">' + esc(C.TRACKS[t].short) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        scs.map(function (sc) {
          var t1 = cmpSum(cmpT1Rows(sc), 'total'), v = { 1: t1, 2: f2, 3: f3 }, mn = Math.min(t1, f2, f3);
          return '<tr' + (sc === sel ? ' class="on"' : '') + '><td><b>' + esc(cmpScName(sc)) + '</b></td><td class="cmp-rate">' + (sc.id === 'current' ? '<span class="num">0%</span>' : ratesHtml(sc)) + '</td><td class="n">' + cumTxt(cmpCum(sc)) + '</td>' +
            ['1', '2', '3'].map(function (t) { return '<td class="n">' + M(v[t]) + (v[t] === mn ? ' <span class="badge ok">הזול</span>' : '') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div><p class="hint">מסלולים 2 ו-3 לא תלויים במדד, ולכן זהים בכל התרחישים. "מדד מצטבר" = כמה המדד עלה מעל מדד הבסיס בחוזה עד המסירה. שינוי בתרחישים מתעדכן גם בלשונית "סימולציית מדד".</p></section>';
    }
    var note = hasIdx ? '' : '<p class="hint">כדי לחשב את מסלול 1 צריך מדד בסיס וחודש בסיס בהגדרות.</p>';
    return opts + '<section class="card"><div class="row between"><h2>השוואה</h2>' + vatNote() + '</div>' + main + note +
      '<p class="hint">מסלול 1 = ' + esc(C.TRACKS[1].name) + ' · מסלול 2 = ' + esc(C.TRACKS[2].name) + ' · מסלול 3 = ' + esc(C.TRACKS[3].name) + '. לוחות התשלומים וחלק ההצמדה (פטור ' + esc(s.exemptPct || C.DEFAULT_SETTINGS.exemptPct) + '%, צמוד ' + esc(s.linkedPct || C.DEFAULT_SETTINGS.linkedPct) + '%) לפי ההגדרות. "במסירה" = התשלום האחרון בלוח.</p></section>' + be + byScen;
  }
  function simTabsView() {
    var tabs = '<div class="seg sim-tabs no-print" role="tablist" aria-label="סימולציות">' + [['sim', 'סימולציית מדד'], ['cmp', 'השוואת מסלולים']].map(function (x) {
      return '<button type="button" role="tab" aria-selected="' + (simTab === x[0]) + '" data-action="sim-tab" data-tab="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    return tabs + (simTab === 'cmp' ? cmpView() : simView());
  }
  // עריכת תרחישים (חלון)
  function scenRowHtml(sc) {
    var ys = ''; for (var k = 1; k <= SIM_YEARS; k++) ys += '<td><input type="number" step="any" inputmode="decimal" data-y="' + k + '" value="' + esc(sc['y' + k] == null ? '' : sc['y' + k]) + '" aria-label="שנה ' + k + '"></td>';
    return '<tr data-id="' + esc(sc.id) + '"><td><input type="text" data-n value="' + esc(sc.name) + '" aria-label="שם התרחיש"></td>' + ys +
      '<td><button type="button" class="icon-btn danger" data-action="scen-del" aria-label="מחיקת תרחיש">' + icon('trash', 18) + '</button></td></tr>';
  }
  function scenEditorHtml(list) {
    var h = ''; for (var k = 1; k <= SIM_YEARS; k++) h += '<th>שנה ' + k + ' (%)</th>';
    return '<p class="hint">קצב עליית מדד שנתי לכל שנת פרויקט (12 חודשים מהחתימה). שנה ריקה = ממשיכים עם השנה האחרונה שמולאה.</p>' +
      '<div class="table-wrap"><table class="tbl scen-tbl"><thead><tr><th>שם</th>' + h + '<th></th></tr></thead><tbody id="scen-body">' + list.map(scenRowHtml).join('') + '</tbody></table></div>' +
      '<div class="row"><button type="button" class="btn btn-secondary btn-sm" data-action="scen-add">' + icon('plus', 16) + 'תרחיש חדש</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="scen-defaults">חזרה לברירת המחדל</button></div>' +
      '<div class="error-box" id="scen-err" hidden></div>' +
      '<div class="row end"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="scen-save">שמירה</button></div>';
  }
  function openScenEditor() { openModal('עריכת תרחישים', scenEditorHtml(simScenarios())); form = { kind: 'scen', data: {} }; }
  function readScenEditor() {
    return Array.prototype.map.call(document.querySelectorAll('#scen-body tr'), function (tr) {
      var o = { id: tr.getAttribute('data-id'), name: tr.querySelector('[data-n]').value.trim() };
      Array.prototype.forEach.call(tr.querySelectorAll('[data-y]'), function (inp) { o['y' + inp.getAttribute('data-y')] = inp.value.trim(); });
      return o;
    });
  }
  function saveScenEditor(btn) {
    var list = readScenEditor(), errs = [];
    if (!list.length) errs.push('צריך לפחות תרחיש אחד');
    list.forEach(function (x, i) {
      if (!x.name) errs.push('לתרחיש ' + (i + 1) + ' חסר שם');
      if (x.y1 === '' || !isFinite(C.num(x.y1, NaN))) errs.push('ב"' + (x.name || 'תרחיש ' + (i + 1)) + '" חסר אחוז לשנה 1');
      for (var k = 1; k <= SIM_YEARS; k++) { var v = x['y' + k]; if (v !== '' && (!isFinite(C.num(v, NaN)) || Math.abs(C.num(v)) > 50)) errs.push('אחוז לא תקין ב"' + x.name + '", שנה ' + k); }
    });
    if (errs.length) { showErrors('scen-err', errs); return; }
    btn.disabled = true;
    var t = nowIso();
    withSync(replaceRows('Scenarios', list.map(function (x) { return { id: x.id, name: x.name, y1: x.y1, y2: x.y2, y3: x.y3, y4: x.y4, y5: x.y5, updatedAt: t }; })).then(loadScenarios), 'התרחישים נשמרו')
      .then(function () { closeModal(); softRerender(); }).catch(handleError).then(function () { btn.disabled = false; });
  }
  // לדוחות
  function simReport() {
    var sim = simulate(), vis = simVisible(sim), sel = simSelected(sim);
    function mc(l) { return { label: l, type: 'money' }; }
    var head = [{ label: '#', type: 'num', w: 5 }, { label: 'אבן דרך', type: 'text', w: 24 }, { label: 'תאריך', type: 'date' }, { label: '%', type: 'pct', w: 7 }, { label: '% מצטבר', type: 'pct', w: 9 }, mc('בסיס')];
    var baseCols = function (b, i) { return [i + 1, b.name + (b.mode !== 'sim' ? ' (' + SIM_MODE_LABEL[b.mode] + ')' : ''), b.date, b.pct, b.cumPct, V(b.row.base)]; };
    var baseTot = V(sim.base.reduce(function (a, b) { return a + b.row.base; }, 0));
    function matrixTable(name, pick, totPick) {
      return { name: name, title: name, cols: head.concat(vis.map(function (x) { return mc(x.sc.name); })),
        rows: sim.base.map(function (b, i) { return baseCols(b, i).concat(vis.map(function (x) { return V(pick(x.st[i])); })); }),
        total: ['', 'סה״כ', '', '', '', baseTot].concat(vis.map(function (x) { return V(totPick(x)); })) };
    }
    var cmpCols = [{ label: 'תרחיש', type: 'text', w: 22 }, { label: 'קצב שנתי', type: 'text', w: 24 }, mc('סך הצמדה'), mc('סה״כ לקבלן')];
    if (sim.actual1) cmpCols.push(mc('נשאר לשלם'));
    if (sim.todayAdj != null) cmpCols.push(mc('הפרש מ"נכון להיום"'));
    var cmpRows = vis.map(function (x) {
      var r = [x.sc.name, ratesLabel(x.sc), V(x.adj), V(x.total)];
      if (sim.actual1) r.push(V(x.total - sim.paidNow));
      if (sim.todayAdj != null) r.push(V(x.adj - sim.todayAdj));
      return r;
    });
    var o = sim.o;
    var opt = (sim.actual1 ? (o.paid ? 'כולל תשלומים ששולמו' : 'ללא תשלומים ששולמו') + ' · ' + (o.reqs ? 'כולל דרישות' : 'ללא דרישות') + ' · ' : '') +
      'נקודת מוצא: ' + ({ latest: 'המדד האחרון שפורסם', base: 'מדד הבסיס', manual: 'ידני ' + o.manIdx + ' (' + o.manMonth + ')' })[o.start];
    return { title: 'סימולציה — אבני דרך ועליית מדד', tables: [
      { name: 'השוואת תרחישים', cols: cmpCols, rows: cmpRows },
      matrixTable('תוספת הצמדה', function (st) { return st.adj; }, function (x) { return x.adj; }),
      matrixTable('סה״כ לתשלום', function (st) { return st.total; }, function (x) { return x.total; }),
      matrixTable('סה״כ מצטבר', function (st) { return st.cum; }, function (x) { return x.total; }),
      { name: 'פירוט ' + sel.sc.name, title: 'פירוט — ' + sel.sc.name, cols: head.concat([{ label: 'מדד משוער', type: 'dec', w: 11 }, mc('הצמדה'), mc('סה״כ'), mc('סה״כ מצטבר')]),
        rows: sim.base.map(function (b, i) { var st = sel.st[i]; return baseCols(b, i).concat([st.idx ? C.round2(st.idx) : '', V(st.adj), V(st.total), V(st.cum)]); }),
        total: ['', 'סה״כ', '', '', '', baseTot, '', V(sel.adj), V(sel.total), ''] }
    ], hint: 'כלי תכנון בלבד. ' + opt + '.' };
  }

  // ---------- קובץ Excel (xlsx) — כתיבה ללא ספריות ----------
  var XLSX = (function () {
    var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    function zip(files) { // [{name, data:Uint8Array}] — שיטת STORE
      var enc = new TextEncoder(), parts = [], central = [], off = 0;
      function u16(n) { return [n & 255, (n >>> 8) & 255]; }
      function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
      files.forEach(function (f) {
        var name = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
        var common = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz), u16(name.length), u16(0));
        var local = new Uint8Array([].concat(u32(0x04034b50), common));
        parts.push(local, name, f.data);
        central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), common, u16(0), u16(0), u16(0), u32(0), u32(off))), name);
        off += local.length + name.length + sz;
      });
      var cdSize = central.reduce(function (a, p) { return a + p.length; }, 0);
      var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(off), u16(0)));
      return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    function x(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
    function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
    function serial(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? (Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 864e5 : null; }
    // סגנונות: 0 רגיל · 1 כותרת עמודה · 2 כסף · 3 תאריך · 4 אחוז · 5 כסף מודגש · 6 טקסט מודגש · 7 כותרת גיליון · 8 מספר עשרוני
    var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/><numFmt numFmtId="166" formatCode="0.##&quot;%&quot;"/></numFmts>' +
      '<fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FF15365C"/><name val="Arial"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF6"/></patternFill></fill></fills>' +
      '<borders count="2"><border/><border><top style="thin"><color rgb="FF15365C"/></top></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="164" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>' +
      '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    function cell(ref, v, type, bold) {
      if (v == null || v === '') return '';
      if (type === 'money' || type === 'num' || type === 'pct' || type === 'dec') {
        var n = typeof v === 'number' ? v : C.num(v);
        if (!isFinite(n)) return '';
        var st = type === 'money' ? (bold ? 5 : 2) : (type === 'pct' ? 4 : (type === 'dec' ? 8 : 0));
        return '<c r="' + ref + '"' + (st ? ' s="' + st + '"' : '') + '><v>' + n + '</v></c>';
      }
      if (type === 'date') { var d = serial(v); if (d != null) return '<c r="' + ref + '" s="3"><v>' + d + '</v></c>'; }
      return '<c r="' + ref + '" t="inlineStr"' + (bold ? ' s="' + bold + '"' : '') + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
    }
    // sheet: {name, title?, meta?:[[k,v]], cols:[{label,type,w}], rows:[[...]], total?:[...]}
    function sheetXml(sh) {
      var r = 0, out = [];
      function row(cells) { r++; out.push('<row r="' + r + '">' + cells.join('') + '</row>'); }
      if (sh.title) { row([cell('A' + (r + 1), sh.title, 'text', 7)]); }
      (sh.meta || []).forEach(function (m) { row([cell('A' + (r + 1), m[0], 'text', 6), cell('B' + (r + 1), m[1], m[2] || 'text')]); });
      if (sh.title || (sh.meta && sh.meta.length)) r++;
      var head = r + 1;
      row(sh.cols.map(function (c, i) { return cell(colName(i) + (r + 1), c.label, 'text', 1); }));
      sh.rows.forEach(function (vals) { row(vals.map(function (v, i) { return cell(colName(i) + (r + 1), v, sh.cols[i].type); })); });
      if (sh.total) row(sh.total.map(function (v, i) { return cell(colName(i) + (r + 1), v, sh.cols[i].type === 'money' ? 'money' : 'text', sh.cols[i].type === 'money' ? true : 6); }));
      var cols = '<cols>' + sh.cols.map(function (c, i) {
        var w = c.w || (c.type === 'money' ? 14 : c.type === 'date' ? 12 : Math.min(40, Math.max(10, String(c.label).length + 4)));
        if (i === 0 && sh.meta && sh.meta.length) w = Math.max(w, 26);
        return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
      }).join('') + '</cols>';
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="' + head + '" topLeftCell="A' + (head + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
        cols + '<sheetData>' + out.join('') + '</sheetData></worksheet>';
    }
    function safeName(n, used) {
      var s = String(n || 'גיליון').replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31).trim() || 'גיליון', b = s, k = 2;
      while (used[s]) { s = b.slice(0, 28) + ' ' + k++; }
      used[s] = 1; return s;
    }
    function build(sheets) {
      var enc = new TextEncoder(), used = {}, names = sheets.map(function (s) { return safeName(s.name, used); });
      var files = [
        { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
          sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
        { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
        { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' +
          names.map(function (n, i) { return '<sheet name="' + x(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
        { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
          '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
        { name: 'xl/styles.xml', data: STYLES }
      ].concat(sheets.map(function (s, i) { return { name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) }; }));
      return zip(files.map(function (f) { return { name: f.name, data: enc.encode(f.data) }; }));
    }
    return { build: build };
  })();
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }
  function fileStamp() { return todayIso(); }

  // ---------- דוחות ----------
  var REPORTS = [
    { id: 'summary', title: 'סיכום פרויקט' },
    { id: 'contractor', title: 'לוח תשלומי קבלן' },
    { id: 'expenses', title: 'הוצאות לפי קטגוריה' },
    { id: 'payments', title: 'כל התשלומים' },
    { id: 'cashflow', title: 'תזרים צפוי' },
    { id: 'simulation', title: 'סימולציית מדד' }
  ];
  var repState = { id: 'summary', from: '', to: '', type: '', funding: '' };
  function V(n) { return C.round2(vatExcl() ? C.num(n) / (1 + vatRate()) : C.num(n)); }
  function vatLabel() { return vatExcl() ? 'הסכומים ללא מע״מ' : 'הסכומים כולל מע״מ'; }
  function repMeta() {
    var s = state.s, m = [];
    if (s.projectName) m.push(['פרויקט', s.projectName]);
    if (s.contractor) m.push(['קבלן', s.contractor]);
    if (s.address) m.push(['כתובת', s.address + (s.aptNo ? ', דירה ' + s.aptNo : '')]);
    m.push(['תאריך הפקה', todayIso(), 'date']);
    m.push(['הערה', vatLabel()]);
    return m;
  }
  function sum(rows, i) { return C.round2(rows.reduce(function (a, r) { return a + (C.num(r[i]) || 0); }, 0)); }
  function payTarget(p) {
    if (p.type === 'expense') { var e = expById(p.expenseId), c = e ? catById(e.categoryId) : null; return (c ? c.name + ' — ' : '') + (e ? e.name : '(הוצאה שנמחקה)'); }
    return p.stageId ? stageName(p.stageId) : 'קבלן';
  }
  function fundingList() {
    var set = {}; state.payments.forEach(function (p) { if (p.fundingSource) set[p.fundingSource] = 1; });
    return Object.keys(set).sort(heCmp);
  }
  function buildReport(id) {
    if (id === 'simulation') {
      if (!(C.num(state.s.baseIndex) > 0) || !state.s.signDate) return { title: 'סימולציית מדד', tables: [{ name: 'סימולציה', cols: [{ label: 'הודעה', type: 'text', w: 50 }], rows: [['חסרים בהגדרות תאריך חתימה, מדד בסיס וחודש בסיס']] }] };
      return simReport();
    }
    function mc(label) { return { label: label, type: 'money' }; }
    var rows, cols, t;
    if (id === 'summary') {
      var lr = ledger(), s = state.s, t1 = String(s.track) === '1';
      var commit = lr.reduce(function (a, r) { return a + r.st.forecast; }, 0);
      var paid = lr.reduce(function (a, r) { return a + r.st.paid; }, 0);
      var adj = lr.reduce(function (a, r) { return a + r.st.adj; }, 0);
      var est = lr.reduce(function (a, r) { return a + r.est; }, 0);
      var et = expTotals();
      var expLeft = Math.max(0, et.value - et.paid);
      rows = [
        ['קבלן', 'מחיר החוזה' + (String(s.track) !== '1' ? ' (כולל תוספת חוזית)' : ''), V(C.effectivePrice(s))]
      ];
      if (t1) { rows.push(['קבלן', 'הצמדה לפי דרישות תשלום', V(adj)]); rows.push(['קבלן', 'הצמדה נכון להיום (לתשלומים עתידיים)', V(est)]); }
      rows.push(['קבלן', 'התחייבות לקבלן כולל הצמדה', V(commit)], ['קבלן', 'שולם לקבלן', V(paid)], ['קבלן', 'יתרה לקבלן', V(commit - paid)]);
      rows.push(['הוצאות נוספות', 'תקציב', V(et.budget)], ['הוצאות נוספות', 'צפי', V(et.value)], ['הוצאות נוספות', 'שולם', V(et.paid)], ['הוצאות נוספות', 'לתשלום (התחייבויות שלא שולמו)', V(et.toPay)], ['הוצאות נוספות', et.over ? 'חריגה מהתקציב' : 'יתרת תקציב', V(Math.abs(et.left))]);
      rows.push(['סה״כ', 'עלות כוללת צפויה', V(commit + et.value)], ['סה״כ', 'שולם בסה״כ', V(paid + et.paid)], ['סה״כ', 'נשאר עד סוף הפרויקט (צפי פחות שולם)', V(commit - paid + expLeft)]);
      return { title: 'סיכום פרויקט', tables: [{ name: 'סיכום', cols: [{ label: 'תחום', type: 'text', w: 16 }, { label: 'נושא', type: 'text', w: 40 }, mc('סכום')], rows: rows, groupCol: 0 }],
        hint: t1 ? '"הצמדה נכון להיום" — לתשלומים שעוד לא התקבלה עליהם דרישה, ' + estBasisLabel() + '.' : '' };
    }
    if (id === 'contractor') {
      var l2 = ledger();
      cols = [{ label: '#', type: 'num', w: 5 }, { label: 'אבן דרך', type: 'text', w: 26 }, { label: '%', type: 'pct', w: 7 }, { label: 'תאריך צפוי', type: 'date' }, mc('בסיס'), mc('הצמדה'), mc('סכום צפוי'), mc('שולם'), mc('יתרה'), { label: 'סטטוס', type: 'text', w: 14 }];
      rows = l2.map(function (r, i) {
        return [i + 1, r.name, C.num(r.pct), r.date || '', V(r.base), V(r.st.adj + r.est), V(r.st.forecast), V(r.st.paid), V(Math.max(0, r.st.forecast - r.st.paid)), C.STATUS_LABEL[r.st.status] + (r.st.overdue ? ' · באיחור' : '')];
      });
      t = ['', 'סה״כ', '', '', sum(rows, 4), sum(rows, 5), sum(rows, 6), sum(rows, 7), sum(rows, 8), ''];
      return { title: 'לוח תשלומי קבלן', tables: [{ name: 'אבני דרך', cols: cols, rows: rows, total: t }],
        hint: String(state.s.track) === '1' ? 'הצמדה: בפועל לפי דרישות התשלום, ולשאר — ' + estBasisLabel() + '.' : '' };
    }
    if (id === 'expenses') {
      cols = [{ label: 'קטגוריה', type: 'text', w: 22 }, mc('תקציב'), mc('צפי'), mc('שולם'), mc('לתשלום'), mc('יתרת תקציב')];
      rows = state.categories.filter(function (c) { var a = catAgg(c); return a.budget || a.count; }).map(function (c) {
        var a = catAgg(c);
        return [c.name, V(a.budget), V(a.value), V(a.paid), V(a.toPay), a.budget ? V(a.left) : ''];
      });
      t = ['סה״כ', sum(rows, 1), sum(rows, 2), sum(rows, 3), sum(rows, 4), sum(rows, 5)];
      var dcols = [{ label: 'קטגוריה', type: 'text', w: 18 }, { label: 'פריט', type: 'text', w: 24 }, { label: 'ספק', type: 'text', w: 18 }, { label: 'סטטוס', type: 'text', w: 12 }, mc('סכום'), mc('שולם'), mc('לתשלום')];
      var order = {}; state.categories.forEach(function (c, i) { order[c.id] = i; });
      var drows = expRows().slice().sort(function (a, b) { return (order[a.e.categoryId] || 0) - (order[b.e.categoryId] || 0); }).map(function (r) {
        var c = catById(r.e.categoryId);
        return [c ? c.name : '', r.e.name, r.e.supplier || '', C.EXP_STATUS[r.x.status], V(r.x.amount), V(r.x.paid), V(r.x.remaining)];
      });
      return { title: 'הוצאות לפי קטגוריה', tables: [
        { name: 'לפי קטגוריה', cols: cols, rows: rows, total: t },
        { name: 'פירוט הוצאות', title: 'פירוט הוצאות', cols: dcols, rows: drows, total: ['סה״כ', '', '', '', sum(drows, 4), sum(drows, 5), sum(drows, 6)] }
      ], hint: 'צפי = סכום כל הפריטים (חוץ מבוטלים). לתשלום = פריטים בהתחייבות שעוד לא שולמו. יתרת תקציב = תקציב פחות צפי.' };
    }
    if (id === 'payments') {
      var list = state.payments.filter(function (p) {
        if (repState.from && p.date < repState.from) return false;
        if (repState.to && p.date > repState.to) return false;
        if (repState.type && p.type !== repState.type) return false;
        if (repState.funding && (p.fundingSource || '') !== (repState.funding === '__none' ? '' : repState.funding)) return false;
        return true;
      }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      cols = [{ label: 'תאריך', type: 'date' }, { label: 'סוג', type: 'text', w: 10 }, { label: 'עבור', type: 'text', w: 30 }, mc('סכום'), { label: 'אמצעי תשלום', type: 'text', w: 14 }, { label: 'מקור מימון', type: 'text', w: 14 }, { label: 'אסמכתא', type: 'text', w: 12 }, { label: 'הערות', type: 'text', w: 30 }];
      rows = list.map(function (p) { return [p.date, p.type === 'expense' ? 'הוצאה' : 'קבלן', payTarget(p), V(p.amount), methodLabel(p.method), p.fundingSource || '', p.reference || '', p.notes || '']; });
      var by = {}; list.forEach(function (p) { var k = p.fundingSource || 'לא צוין'; by[k] = (by[k] || 0) + C.num(p.amount); });
      var frows = Object.keys(by).sort(heCmp).map(function (k) { return [k, V(by[k])]; });
      return { title: 'כל התשלומים', filters: true, tables: [
        { name: 'תשלומים', cols: cols, rows: rows, total: ['סה״כ', '', '', sum(rows, 3), '', '', '', ''] },
        { name: 'לפי מקור מימון', title: 'לפי מקור מימון', cols: [{ label: 'מקור מימון', type: 'text', w: 20 }, mc('סכום')], rows: frows, total: ['סה״כ', sum(frows, 1)] }
      ] };
    }
    if (id === 'cashflow') {
      var cur = todayIso().slice(0, 7), months = {};
      function add(ym, k, v) { if (!(v > 0.5)) return; ym = !ym || ym < cur ? cur : ym; months[ym] = months[ym] || { c: 0, e: 0 }; months[ym][k] += v; }
      ledger().forEach(function (r) { add((r.date || '').slice(0, 7), 'c', r.st.forecast - r.st.paid); });
      var undated = 0;
      expRows().forEach(function (r) {
        if (r.x.status === 'cancelled') return;
        var left = r.x.value - r.x.paid, d = (r.e.endDate || r.e.startDate || '').slice(0, 7);
        if (!d) { undated += Math.max(0, left); return; }
        add(d, 'e', left);
      });
      var acc = 0;
      rows = Object.keys(months).sort().map(function (ym) {
        var m = months[ym], tot = m.c + m.e; acc += tot;
        return [C.monthName(+ym.slice(0, 4), +ym.slice(5, 7)), V(m.c), V(m.e), V(tot), V(acc)];
      });
      if (undated > 0.5) { acc += undated; rows.push(['ללא תאריך', '', V(undated), V(undated), V(acc)]); }
      cols = [{ label: 'חודש', type: 'text', w: 16 }, mc('קבלן'), mc('הוצאות נוספות'), mc('סה״כ לחודש'), mc('מצטבר')];
      return { title: 'תזרים צפוי', tables: [{ name: 'תזרים', cols: cols, rows: rows, total: ['סה״כ', sum(rows, 1), sum(rows, 2), sum(rows, 3), ''] }],
        hint: 'מה שנשאר לשלם, לפי חודשים. קבלן — לפי התאריך הצפוי של אבן הדרך (כולל הצמדה נכון להיום). הוצאות — לפי תאריך הסיום/ההתחלה של ההוצאה. תשלומים שמועדם עבר ועוד לא שולמו מופיעים בחודש הנוכחי.' };
    }
    return null;
  }
  function repCell(v, type) {
    if (v === '' || v == null) return '';
    if (type === 'money') return '<span class="num nowrap">' + C.fmtMoney(v) + '</span>';
    if (type === 'date') return '<span class="num nowrap">' + C.fmtDate(v) + '</span>';
    if (type === 'pct') return '<span class="num">' + C.fmtPct(v) + '</span>';
    return esc(v);
  }
  function repTableHtml(tb) {
    var right = function (c) { return c.type === 'money' || c.type === 'pct' || c.type === 'num' ? ' class="n"' : ''; };
    var prev = null;
    return (tb.title ? '<h3 class="rep-sub">' + esc(tb.title) + '</h3>' : '') +
      '<div class="table-wrap"><table class="tbl rep-tbl"><thead><tr>' + tb.cols.map(function (c) { return '<th' + right(c) + '>' + esc(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (tb.rows.length ? tb.rows.map(function (r) {
        var g = tb.groupCol != null ? r[tb.groupCol] : null, newGrp = g != null && g !== prev;
        var cls = newGrp && prev !== null ? ' class="grp"' : '';
        prev = g;
        return '<tr' + cls + '>' + r.map(function (v, i) { return '<td' + right(tb.cols[i]) + '>' + (i === tb.groupCol && !newGrp ? '' : (i === tb.groupCol ? '<b>' + esc(v) + '</b>' : repCell(v, tb.cols[i].type))) + '</td>'; }).join('') + '</tr>';
      }).join('') : '<tr><td colspan="' + tb.cols.length + '" class="muted">אין נתונים.</td></tr>') +
      '</tbody>' + (tb.total && tb.rows.length ? '<tfoot><tr>' + tb.total.map(function (v, i) { return '<td' + right(tb.cols[i]) + '>' + repCell(v, tb.cols[i].type === 'money' ? 'money' : 'text') + '</td>'; }).join('') + '</tr></tfoot>' : '') +
      '</table></div>';
  }
  function reportsView() {
    if (!isSetup()) return needSetupCard();
    var rep = buildReport(repState.id);
    var tabs = '<div class="rep-tabs no-print" role="tablist">' + REPORTS.map(function (r) {
      return '<button type="button" role="tab" class="chip-btn' + (r.id === repState.id ? ' on' : '') + '" aria-selected="' + (r.id === repState.id) + '" data-action="rep-tab" data-id="' + r.id + '">' + esc(r.title) + '</button>';
    }).join('') + '</div>';
    var filters = '';
    if (rep.filters) {
      var fl = fundingList();
      filters = '<div class="fields rep-filters no-print">' +
        '<div class="field"><label for="rf-from">מתאריך</label><input type="date" id="rf-from" data-rf="from" value="' + esc(repState.from) + '"></div>' +
        '<div class="field"><label for="rf-to">עד תאריך</label><input type="date" id="rf-to" data-rf="to" value="' + esc(repState.to) + '"></div>' +
        '<div class="field"><label for="rf-type">סוג</label><select id="rf-type" data-rf="type">' + [['', 'הכול'], ['contractor', 'קבלן'], ['expense', 'הוצאות נוספות']].map(function (o) { return '<option value="' + o[0] + '"' + (repState.type === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="rf-funding">מקור מימון</label><select id="rf-funding" data-rf="funding"><option value="">הכול</option>' + fl.map(function (f) { return '<option' + (repState.funding === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '<option value="__none"' + (repState.funding === '__none' ? ' selected' : '') + '>לא צוין</option></select></div>' +
        '</div>';
    }
    var meta = repMeta().filter(function (m) { return m[0] !== 'הערה'; }).map(function (m) { return '<span>' + esc(m[0]) + ': <b>' + (m[2] === 'date' ? C.fmtDate(m[1]) : esc(m[1])) + '</b></span>'; }).join('');
    return '<section class="card no-print"><div class="row between"><div><h2>דוחות</h2><p class="hint">בחר דוח. אפשר לייצא אותו לאקסל או להדפיס / לשמור כ-PDF.</p></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="export-all">' + icon('download', 16) + 'ייצוא כל הנתונים</button></div>' + tabs + '</section>' +
      '<section class="card rep-card" id="rep-card"><div class="row between"><h2>' + esc(rep.title) + '</h2>' +
      '<div class="row no-print"><button type="button" class="btn btn-primary btn-sm" data-action="rep-xlsx">' + icon('download', 16) + 'ייצוא לאקסל</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="rep-print">הדפסה / PDF</button></div></div>' +
      '<div class="rep-meta small muted">' + meta + '<span>' + vatLabel() + '</span></div>' + filters +
      rep.tables.map(repTableHtml).join('') + (rep.hint ? '<p class="hint">' + esc(rep.hint) + '</p>' : '') + '</section>';
  }
  function exportReport() {
    var rep = buildReport(repState.id);
    var sheets = rep.tables.map(function (tb, i) {
      return { name: tb.name, title: i === 0 ? rep.title : tb.title, meta: i === 0 ? repMeta() : null, cols: tb.cols, rows: tb.rows, total: tb.rows.length ? tb.total : null };
    });
    downloadBlob(XLSX.build(sheets), 'HMP-' + rep.title.replace(/\s+/g, '-') + '-' + fileStamp() + '.xlsx');
    toast('הקובץ ירד למכשיר', 'ok');
  }
  // ייצוא כל הנתונים הגולמיים — גיליון לכל סוג נתון
  var EXPORT_TABLES = [
    { key: 'stages', name: 'אבני דרך', cols: [['order', 'סדר', 'num'], ['name', 'שם'], ['pct', 'אחוז', 'dec'], ['month', 'חודש מהחתימה', 'num'], ['plannedDate', 'תאריך מתוכנן', 'date'], ['indexExempt', 'פטור ממדד'], ['linkedPct', 'אחוז צמוד', 'dec'], ['notes', 'הערות']] },
    { key: 'requests', name: 'דרישות תשלום', cols: [['stageId', 'אבן דרך', 'stage'], ['number', 'מספר'], ['receivedDate', 'תאריך קבלה', 'date'], ['dueDate', 'לתשלום עד', 'date'], ['baseAmount', 'בסיס', 'money'], ['indexValue', 'מדד', 'dec'], ['indexMonth', 'חודש מדד'], ['indexAdj', 'הצמדה', 'money'], ['finalAmount', 'סכום סופי', 'money'], ['contractorAmount', 'סכום לפי הקבלן', 'money'], ['notes', 'הערות']] },
    { key: 'payments', name: 'תשלומים', cols: [['date', 'תאריך', 'date'], ['type', 'סוג', 'ptype'], ['stageId', 'אבן דרך', 'stage'], ['expenseId', 'הוצאה', 'exp'], ['amount', 'סכום', 'money'], ['method', 'אמצעי', 'method'], ['fundingSource', 'מקור מימון'], ['reference', 'אסמכתא'], ['notes', 'הערות']] },
    { key: 'categories', name: 'קטגוריות', cols: [['order', 'סדר', 'num'], ['name', 'שם'], ['budget', 'תקציב', 'money']] },
    { key: 'expenses', name: 'הוצאות', cols: [['categoryId', 'קטגוריה', 'cat'], ['name', 'פריט'], ['supplier', 'ספק'], ['amount', 'סכום', 'money'], ['status', 'סטטוס', 'estatus'], ['startDate', 'התחלה', 'date'], ['endDate', 'סיום', 'date'], ['notes', 'הערות']] },
    { key: 'contacts', name: 'אנשי קשר', cols: [['domain', 'תחום'], ['company', 'חברה'], ['role', 'תפקיד'], ['name', 'שם'], ['phone', 'טלפון'], ['phone2', 'טלפון נוסף'], ['email', 'מייל'], ['notes', 'הערות']] },
    { key: 'journal', name: 'יומן', cols: [['date', 'תאריך', 'date'], ['title', 'נושא'], ['area', 'תחום'], ['links', 'שיוך', 'link'], ['notes', 'הערות']] },
    { key: 'tasks', name: 'משימות', cols: [['title', 'משימה'], ['area', 'תחום'], ['dueDate', 'יעד', 'date'], ['owner', 'אחראי'], ['priority', 'עדיפות'], ['status', 'סטטוס'], ['notes', 'הערות']] },
    { key: 'docs', name: 'מסמכים', cols: [['name', 'שם'], ['type', 'סוג', 'doctype'], ['links', 'שיוך', 'link'], ['description', 'תיאור'], ['uploadedAt', 'הועלה', 'date'], ['webViewLink', 'קישור']] }
  ];
  function exportAll() {
    var conv = {
      stage: function (v) { return v ? stageName(v) : ''; },
      exp: function (v) { var e = v && expById(v); return e ? e.name : ''; },
      cat: function (v) { var c = v && catById(v); return c ? c.name : ''; },
      ptype: function (v) { return v === 'expense' ? 'הוצאה' : 'קבלן'; },
      method: methodLabel,
      estatus: function (v) { return C.EXP_STATUS[v] || v || ''; },
      link: function (v) { return v ? String(v).split(',').filter(Boolean).map(linkLabel).join(', ') : ''; },
      doctype: function (v) { return docTypeLabel(v); }
    };
    var settings = Object.keys(state.s).sort().map(function (k) { return [k, state.s[k]]; });
    var sheets = [{ name: 'הגדרות', title: 'Home Manager Payments — כל הנתונים', meta: repMeta().filter(function (m) { return m[0] !== 'הערה'; }).concat([['הערה', 'הסכומים כפי שהוזנו (כולל מע״מ)']]),
      cols: [{ label: 'מפתח', type: 'text', w: 24 }, { label: 'ערך', type: 'text', w: 40 }], rows: settings }];
    EXPORT_TABLES.forEach(function (t) {
      var list = state[t.key] || [];
      if (t.key === 'expenses') list = list.map(function (e) { var x = C.expenseCalc(e, expPays(e.id)); return Object.assign({}, e, { amount: x.amount, status: x.status }); });
      sheets.push({ name: t.name, cols: t.cols.map(function (c) { var ty = c[2]; return { label: c[1], type: ty === 'money' || ty === 'date' || ty === 'num' || ty === 'dec' ? ty : 'text' }; }),
        rows: list.map(function (r) { return t.cols.map(function (c) { var v = r[c[0]]; return conv[c[2]] ? conv[c[2]](v) : (v == null ? '' : v); }); }) });
    });
    downloadBlob(XLSX.build(sheets), 'HMP-כל-הנתונים-' + fileStamp() + '.xlsx');
    toast('הקובץ ירד למכשיר', 'ok');
  }

  // ---------- יומן תיעוד ----------
  var JOURNAL_AREAS = ['ביקור באתר', 'שלד', 'חשמל', 'אינסטלציה', 'ריצוף', 'מטבח', 'אמבטיה', 'חלונות ואלומיניום', 'פיתוח חוץ', 'פגישה', 'אחר'];
  function loadJournal() { return readRows('Journal').then(function (r) { state.journal = r.filter(function (x) { return x.id; }); return state.journal; }); }
  function jrById(id) { return state.journal.filter(function (j) { return j.id === id; })[0]; }
  function jrLinkOptions() {
    var o = [['', 'ללא שיוך'], ['contractor', 'קבלן — כללי']];
    ledger().forEach(function (r, i) { o.push(['stage:' + r.stageId, 'קבלן — אבן דרך ' + (i + 1) + ': ' + r.name]); });
    state.categories.forEach(function (c) { o.push(['cat:' + c.id, 'הוצאות — ' + c.name]); });
    return o;
  }
  function areaList(extra) {
    var set = {};
    defOf('journalAreas').concat(extra || []).forEach(function (a) { if (a) set[a] = 1; });
    return Object.keys(set);
  }
  var jrFilter = { area: '', link: '' };
  function journalView() {
    var list = state.journal.filter(function (j) {
      if (jrFilter.area && j.area !== jrFilter.area) return false;
      if (jrFilter.link === 'contractor' && !/^(contractor|stage:)/.test(j.links || '')) return false;
      if (jrFilter.link === 'expenses' && !/^cat:/.test(j.links || '')) return false;
      return true;
    }).sort(function (a, b) { return (a.date + a.updatedAt) < (b.date + b.updatedAt) ? 1 : -1; });
    var areas = areaList(state.journal.map(function (j) { return j.area; }));
    var lastMonth = '';
    var items = list.map(function (j) {
      var mk = String(j.date).slice(0, 7), head = '';
      if (mk !== lastMonth) { lastMonth = mk; var ym = C.ymKey(mk); head = ym ? '<li class="tl-month">' + C.monthName(ym.y, ym.m) + '</li>' : ''; }
      var docs = docsFor('jr:' + j.id);
      return head + '<li class="tl-item"><div class="tl-date num">' + C.fmtDate(j.date).slice(0, 5) + '</div><div class="tl-body card">' +
        '<div class="row between"><b>' + esc(j.title) + '</b><span class="tools">' + clipBtn('jr:' + j.id) +
        '<button type="button" class="icon-btn" data-action="edit-jr" data-id="' + esc(j.id) + '" aria-label="עריכה">' + icon('edit', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="del-jr" data-id="' + esc(j.id) + '" aria-label="מחיקה">' + icon('trash', 18) + '</button></span></div>' +
        '<div class="badges">' + (j.area ? '<span class="badge info">' + esc(j.area) + '</span>' : '') + (j.links ? '<span class="badge muted-b">' + esc(linkLabel(j.links)) + '</span>' : '') + '</div>' +
        (j.notes ? '<p class="jr-notes">' + esc(j.notes) + '</p>' : '') +
        (docs.length ? '<ul class="chips">' + docs.map(function (d) {
          var href = d.webViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(d.driveFileId) + '/view');
          return '<li><a href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(docIcon(d), 16) + '<span>' + esc(d.name) + '</span></a></li>';
        }).join('') + '</ul>' : '') + '</div></li>';
    }).join('');
    var opt = function (arr, v) { return arr.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (v === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
    var body;
    if (viewMode('journal') === 'list' && list.length) {
      body = '<section class="card">' + sortableTable('journal', list, [
        { k: 'date', label: 'תאריך', get: function (j) { return j.date; }, html: function (j) { return '<span class="num nowrap">' + C.fmtDate(j.date) + '</span>'; } },
        { k: 'title', label: 'נושא', get: function (j) { return j.title; }, html: function (j) { return '<b>' + esc(j.title) + '</b>'; } },
        { k: 'area', label: 'תחום', get: function (j) { return j.area; } },
        { k: 'link', label: 'שיוך', get: function (j) { return j.links ? linkLabel(j.links) : ''; } },
        { k: 'notes', label: 'הערות', get: function (j) { return j.notes; }, html: function (j) { return '<span class="clamp">' + esc(j.notes) + '</span>'; } },
        { k: 'files', label: 'קבצים', get: function (j) { return docsFor('jr:' + j.id).length; }, html: function (j) {
          var docs = docsFor('jr:' + j.id);
          return docs.length ? '<ul class="chips">' + docs.map(function (d) {
            var href = d.webViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(d.driveFileId) + '/view');
            return '<li><a href="' + esc(href) + '" target="_blank" rel="noopener" title="' + esc(d.name) + '" aria-label="' + esc(d.name) + '">' + icon(docIcon(d), 16) + '</a></li>';
          }).join('') + '</ul>' : '<span class="muted">—</span>';
        } },
        { k: 'act', label: 'פעולות', noSort: true, get: function () { return ''; }, html: function (j) {
          return '<span class="tools nowrap">' + clipBtn('jr:' + j.id) + '<button type="button" class="icon-btn" data-action="edit-jr" data-id="' + esc(j.id) + '" aria-label="עריכה">' + icon('edit', 18) + '</button>' +
            '<button type="button" class="icon-btn danger" data-action="del-jr" data-id="' + esc(j.id) + '" aria-label="מחיקה">' + icon('trash', 18) + '</button></span>';
        } }
      ], { col: 'date', dir: 'desc' }) + '</section>';
    } else body = items ? '<ul class="timeline">' + items + '</ul>' : '';
    return '<section class="card"><div class="row between"><div class="row"><span class="muted small">' + state.journal.length + ' רשומות</span>' + viewToggle('journal') + '</div>' +
      '<button type="button" class="btn btn-primary" data-action="new-jr">רשומה חדשה</button></div>' +
      '<div class="fields"><div class="field"><label for="jf-area">תחום</label><select id="jf-area" data-jf="area">' + opt([['', 'הכול']].concat(areas.map(function (a) { return [a, a]; })), jrFilter.area) + '</select></div>' +
      '<div class="field"><label for="jf-link">שיוך</label><select id="jf-link" data-jf="link">' + opt([['', 'הכול'], ['contractor', 'קבלן'], ['expenses', 'הוצאות נוספות']], jrFilter.link) + '</select></div></div></section>' +
      (body ? body : '<section class="card"><div class="empty">' + icon('camera', 28) + '<b>היומן ריק</b><span>תעדו ביקורים באתר, התקדמות, בעיות והחלטות — עם תמונות וסרטונים.</span></div></section>');
  }
  function openJournal(id) {
    docUpload = { files: [] };
    var j = id ? jrById(id) : null;
    form = { kind: 'jr', data: j ? clone(j) : { date: todayIso(), title: '', area: '', links: '', notes: '' } };
    openModal(j ? 'עריכת רשומה' : 'רשומה חדשה ביומן', '<div class="fields">' +
      ff('date', 'תאריך', { type: 'date', required: true }) +
      ff('title', 'נושא', { required: true, placeholder: 'לדוגמה: ביקור באתר — יציקת תקרה' }) +
      ff('area', 'תחום', { list: 'jr-areas', placeholder: 'בחר או הקלד' }) +
      ff('links', 'שיוך', { type: 'select', options: jrLinkOptions() }) +
      '<div class="field wide"><label for="m-notes">הערות</label><textarea id="m-notes" data-mf="notes" rows="4">' + esc(form.data.notes) + '</textarea></div>' +
      '</div><datalist id="jr-areas">' + areaList(state.journal.map(function (x) { return x.area; })).map(function (a) { return '<option value="' + esc(a) + '">'; }).join('') + '</datalist>' +
      attachSection(true, form.data.id ? 'jr:' + form.data.id : '') +
      '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-jr">שמירה</button></div>');
  }
  function saveJournal(btn) {
    var d = form.data, errs = [];
    if (!d.date) errs.push('יש להזין תאריך');
    if (!String(d.title).trim()) errs.push('יש להזין נושא');
    showErrors('m-err', errs); if (errs.length) return;
    var obj = { id: d.id || uid(), date: d.date, title: String(d.title).trim(), description: '', area: String(d.area || '').trim(), links: d.links, notes: d.notes, updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('Journal', obj).then(loadJournal), 'הרשומה נשמרה').then(function () {
      logActivity(d.id ? 'update' : 'create', 'Journal', obj.title);
      return attachAfterSave('jr:' + obj.id, 'photo').then(function () { closeModal(); rerender(); });
    }).catch(handleError).then(function () { btn.disabled = false; });
  }
  function deleteJournal(id) {
    var j = jrById(id); if (!j) return;
    var docs = docsFor('jr:' + id);
    if (!confirm('למחוק את הרשומה "' + j.title + '"?' + (docs.length ? '\n' + docs.length + ' הקבצים המצורפים יועברו לסל המחזור של Drive.' : ''))) return;
    var p = docs.reduce(function (acc, d) {
      return acc.then(function () { return api(DRIVE + '/files/' + encodeURIComponent(d.driveFileId) + '?fields=id', { method: 'PATCH', body: { trashed: true } }).catch(function (e) { if (e instanceof AuthError) throw e; }); });
    }, Promise.resolve());
    // מחיקת שורות מסמכים מהסוף להתחלה כדי שמספרי השורות לא יזוזו
    withSync(p.then(function () {
      return docs.map(function (d) { return d._row; }).sort(function (a, b) { return b - a; }).reduce(function (acc, r) { return acc.then(function () { return deleteRow('Documents', r); }); }, Promise.resolve());
    }).then(function () { return deleteRow('Journal', j._row); }).then(function () { return Promise.all([loadJournal(), loadDocs()]); }), 'הרשומה נמחקה').then(rerender).catch(handleError);
  }

  // ---------- אנשי קשר ----------
  var CONTACT_AREAS = ['קבלן', 'מפקח / מנהל פרויקט', 'אדריכל / מעצב', 'עורך דין', 'בנק / משכנתא', 'מטבח', 'נגרות', 'חשמל', 'אינסטלציה', 'מיזוג אוויר', 'אלומיניום', 'גינון', 'הובלות', 'אחר'];
  function loadContacts() { return readRows('Contacts').then(function (r) { state.contacts = r.filter(function (x) { return x.id; }); return state.contacts; }); }
  function ctById(id) { return state.contacts.filter(function (c) { return c.id === id; })[0]; }
  function waNumber(p) {
    var d = String(p || '').replace(/[^\d+]/g, '');
    if (!d) return '';
    if (d.indexOf('+') === 0) return d.slice(1);
    if (d.indexOf('00') === 0) return d.slice(2);
    if (d.indexOf('0') === 0) return '972' + d.slice(1);
    return d;
  }
  var ctSearch = '';
  function contactsView() {
    var q = ctSearch.trim().toLowerCase();
    var list = state.contacts.filter(function (c) {
      return !q || [c.domain, c.company, c.role, c.name, c.phone, c.phone2, c.email, c.notes].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var NO = 'ללא תחום';
    var ctName = function (c) { return c.name || c.company || ''; };
    var groups = {};
    list.forEach(function (c) { var k = c.domain || NO; (groups[k] = groups[k] || []).push(c); });
    var keys = Object.keys(groups).sort(function (a, b) { return a === NO ? 1 : (b === NO ? -1 : heCmp(a, b)); });
    var ctActions = function (c) {
      return (c.phone ? '<a class="icon-btn act" href="tel:' + esc(String(c.phone).replace(/[^\d+]/g, '')) + '" aria-label="חיוג ל' + esc(ctName(c)) + '">' + icon('phone', 18) + '</a>' +
          '<a class="icon-btn act wa" href="https://wa.me/' + esc(waNumber(c.phone)) + '" target="_blank" rel="noopener" aria-label="וואטסאפ ל' + esc(ctName(c)) + '">' + icon('chat', 18) + '</a>' : '') +
        (c.email ? '<a class="icon-btn act" href="mailto:' + esc(c.email) + '" aria-label="מייל ל' + esc(ctName(c)) + '">' + icon('mail', 18) + '</a>' : '') +
        '<button type="button" class="icon-btn" data-action="edit-ct" data-id="' + esc(c.id) + '" aria-label="עריכה">' + icon('edit', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="del-ct" data-id="' + esc(c.id) + '" aria-label="מחיקה">' + icon('trash', 18) + '</button>';
    };
    var html;
    if (viewMode('contacts') === 'list' && list.length) {
      var def = list.slice().sort(function (a, b) { var r = heCmp(a.domain || 'תתת', b.domain || 'תתת'); return r || heCmp(ctName(a), ctName(b)); });
      html = '<section class="card">' + sortableTable('contacts', def, [
        { k: 'domain', label: 'תחום', get: function (c) { return c.domain; } },
        { k: 'company', label: 'חברה', get: function (c) { return c.company; } },
        { k: 'role', label: 'תפקיד', get: function (c) { return c.role; } },
        { k: 'name', label: 'שם', get: function (c) { return c.name; }, html: function (c) { return '<b>' + esc(c.name) + '</b>'; } },
        { k: 'phone', label: 'טלפון', get: function (c) { return c.phone; }, html: function (c) { return '<span class="num nowrap">' + esc(c.phone) + '</span>'; } },
        { k: 'phone2', label: 'טלפון נוסף', get: function (c) { return c.phone2; }, html: function (c) { return '<span class="num nowrap">' + esc(c.phone2) + '</span>'; } },
        { k: 'email', label: 'מייל', get: function (c) { return c.email; }, html: function (c) { return '<span class="nowrap">' + esc(c.email) + '</span>'; } },
        { k: 'notes', label: 'הערות', get: function (c) { return c.notes; }, html: function (c) { return '<span class="clamp">' + esc(c.notes) + '</span>'; } },
        { k: 'act', label: 'פעולות', noSort: true, get: function () { return ''; }, html: function (c) { return '<span class="ct-actions nowrap">' + ctActions(c) + '</span>'; } }
      ]) + '</section>';
    } else html = keys.map(function (k) {
      groups[k].sort(function (a, b) { return heCmp(ctName(a), ctName(b)); });
      return '<section class="card"><h2>' + esc(k) + '</h2><ul class="items">' + groups[k].map(function (c) {
        var phones = [c.phone, c.phone2].filter(Boolean);
        return '<li class="item contact"><div><b>' + esc(c.name || c.company) + '</b>' +
          '<div class="muted small">' + esc([c.company && c.name ? c.company : '', c.role].filter(Boolean).join(' · ')) + '</div>' +
          (phones.length ? '<div class="small num">' + phones.map(esc).join(' · ') + '</div>' : '') +
          (c.email ? '<div class="small">' + esc(c.email) + '</div>' : '') +
          (c.notes ? '<div class="muted small">' + esc(c.notes) + '</div>' : '') + '</div>' +
          '<div class="ct-actions">' + ctActions(c) + '</div></li>';
      }).join('') + '</ul></section>';
    }).join('');
    return '<section class="card"><div class="row between"><div class="field" style="flex:1;min-width:200px"><label for="ct-search" class="sr-only">חיפוש</label><input id="ct-search" data-ct-search="1" type="search" placeholder="חיפוש לפי שם, חברה, תחום, טלפון…" value="' + esc(ctSearch) + '"></div>' +
      viewToggle('contacts') + '<button type="button" class="btn btn-primary" data-action="new-ct">איש קשר חדש</button></div></section>' +
      '<div id="ct-results">' + (html || '<section class="card"><div class="empty">' + icon('contacts', 28) + '<b>' + (q ? 'לא נמצאו תוצאות' : 'אין עדיין אנשי קשר') + '</b></div></section>') + '</div>';
  }
  function openContact(id) {
    var c = id ? ctById(id) : null;
    form = { kind: 'ct', data: c ? clone(c) : { domain: '', company: '', role: '', name: '', phone: '', phone2: '', email: '', notes: '' } };
    openModal(c ? 'עריכת איש קשר' : 'איש קשר חדש', '<div class="fields">' +
      ff('domain', 'תחום', { list: 'ct-areas', placeholder: 'בחר או הקלד' }) + ff('company', 'חברה') + ff('role', 'תפקיד') + ff('name', 'שם') +
      ff('phone', 'טלפון', { type: 'tel', inputmode: 'tel' }) + ff('phone2', 'טלפון נוסף', { type: 'tel', inputmode: 'tel' }) + ff('email', 'מייל', { type: 'email' }) +
      ff('notes', 'הערות', { wide: true }) + '</div>' +
      '<datalist id="ct-areas">' + areaListFrom(CONTACT_AREAS, state.contacts.map(function (x) { return x.domain; })).map(function (a) { return '<option value="' + esc(a) + '">'; }).join('') + '</datalist>' +
      '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-ct">שמירה</button></div>');
  }
  function areaListFrom(base, extra) { var set = {}; base.concat(extra || []).forEach(function (a) { if (a) set[a] = 1; }); return Object.keys(set); }
  function saveContact(btn) {
    var d = form.data, errs = [];
    if (!String(d.name).trim() && !String(d.company).trim()) errs.push('יש להזין שם או חברה');
    if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) errs.push('כתובת המייל לא תקינה');
    showErrors('m-err', errs); if (errs.length) return;
    var obj = { id: d.id || uid(), domain: String(d.domain || '').trim(), company: String(d.company || '').trim(), role: d.role, name: String(d.name || '').trim(), phone: d.phone, phone2: d.phone2, email: d.email, notes: d.notes, updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('Contacts', obj).then(loadContacts), 'איש הקשר נשמר').then(function () { closeModal(); rerender(); }).catch(handleError).then(function () { btn.disabled = false; });
  }
  function deleteContact(id) {
    var c = ctById(id); if (!c) return;
    if (!confirm('למחוק את ' + (c.name || c.company) + '?')) return;
    withSync(deleteRow('Contacts', c._row).then(loadContacts), 'נמחק').then(rerender).catch(handleError);
  }
  function contactDatalist() {
    return '<datalist id="ct-names">' + state.contacts.map(function (c) { return '<option value="' + esc(c.company || c.name) + '">'; }).join('') + '</datalist>';
  }

  // ---------- משימות ----------
  var TASK_STATUS = [['todo', 'לביצוע'], ['doing', 'בטיפול'], ['waiting', 'ממתין לגורם חיצוני'], ['done', 'הושלם']];
  var TASK_PRIO = [['low', 'נמוכה'], ['normal', 'רגילה'], ['high', 'גבוהה']];
  function loadTasks() { return readRows('Tasks').then(function (r) { state.tasks = r.filter(function (x) { return x.id; }); return state.tasks; }); }
  function tkById(id) { return state.tasks.filter(function (t) { return t.id === id; })[0]; }
  // ---------- התראות (דשבורד + חלון בפתיחה) ----------
  // לכל התראה מזהה קבוע (key): שינוי מצב → מזהה חדש → נחשב "חדש" בחלון הפתיחה
  function computeAlerts() {
    var s = state.s, rows = ledger(), out = [], t1 = String(s.track) === '1';
    var add = function (key, level, badge, text, href) { out.push({ key: key, level: level, badge: badge, text: text, href: href }); };
    rows.filter(function (r) { return r.st.overdue; }).forEach(function (r) { add('od:' + r.stageId, 'urgent', 'באיחור', r.name + ' · צפוי היה ב-' + C.fmtDate(r.date), '#/stage/' + encodeURIComponent(r.stageId)); });
    rows.filter(function (r) { return (r.st.status === 'requested' || r.st.status === 'partial') && !r.st.overdue; }).forEach(function (r) { add('rq:' + r.stageId, 'soon', 'דרישה פתוחה', r.name + ' · ' + M(r.st.remaining), '#/stage/' + encodeURIComponent(r.stageId)); });
    state.tasks.filter(taskOverdue).forEach(function (t) { add('to:' + t.id, 'urgent', 'משימה באיחור', t.title + ' · יעד ' + C.fmtDate(t.dueDate), '#/tasks'); });
    var today = todayIso(), in3 = new Date(); in3.setDate(in3.getDate() + 3); in3 = C.isoDate(in3);
    state.tasks.filter(function (t) { return t.status !== 'done' && t.dueDate && t.dueDate >= today && t.dueDate <= in3; }).forEach(function (t) { add('ts:' + t.id, 'soon', 'משימה קרובה', t.title + ' · ' + C.fmtDate(t.dueDate), '#/tasks'); });
    state.categories.forEach(function (c) { var a = catAgg(c); if (a.over) add('ov:' + c.id, 'urgent', 'חריגה', c.name + ' · ' + M(a.value - a.budget) + ' מעל התקציב', '#/category/' + encodeURIComponent(c.id)); });
    if (t1 && !s.baseIndex) add('mi:base', 'missing', 'חסר', 'מדד הבסיס לא הוזן', '#/settings');
    else if (t1 && state.cbs && !contractFactor()) add('mi:month', 'missing', 'חסר', 'חודש מדד הבסיס — נדרש להמרת מדדי הלמ״ס לבסיס החוזה', '#/settings');
    return out;
  }
  function alertLi(a, isNew) {
    return '<li><a href="' + a.href + '"' + (isNew != null ? ' data-action="alerts-go"' : '') + '><span class="badge ' + (a.level === 'soon' ? 'info' : 'warn') + '">' + a.badge + '</span> ' + esc(a.text) + (isNew ? ' <span class="badge new">חדש</span>' : '') + '</a></li>';
  }
  function alertsSeen() { try { var v = JSON.parse(state.s.alertsSeen || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  // חלון התראות בפתיחה: רק כשיש לפחות התראה אחת שלא נראתה
  function maybeShowAlerts() {
    if (DEMO || !isSetup() || uval('alertsPopup') === 'false' || $('modal').open || !$('screen-app') || $('screen-app').hidden) return;
    var all = computeAlerts(); if (!all.length) return;
    var seen = alertsSeen(), fresh = all.filter(function (a) { return seen.indexOf(a.key) < 0; });
    if (!fresh.length) return;
    var old = all.filter(function (a) { return seen.indexOf(a.key) >= 0; });
    var order = { urgent: 0, missing: 1, soon: 2 };
    fresh.sort(function (a, b) { return order[a.level] - order[b.level]; });
    alertsShown = all.map(function (a) { return a.key; });
    form = { kind: 'alerts', data: {} };
    openModal(fresh.length === 1 ? 'התראה חדשה' : fresh.length + ' התראות חדשות',
      '<ul class="alerts">' + fresh.map(function (a) { return alertLi(a, true); }).join('') + '</ul>' +
      (old.length ? '<details class="alerts-old"><summary>עוד ' + old.length + ' התראות שכבר ראית</summary><ul class="alerts">' + old.map(function (a) { return alertLi(a, false); }).join('') + '</ul></details>' : '') +
      '<p class="hint">החלון קופץ רק כשיש התראה חדשה. אפשר לכבות אותו בהגדרות.</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-action="alerts-ok">הבנתי</button></div>');
  }
  var alertsShown = null;
  // נשמרים רק המזהים של ההתראות הפעילות — התראה שנפתרה וחוזרת תיחשב חדשה
  function markAlertsSeen() {
    if (!alertsShown) return;
    var v = JSON.stringify(alertsShown); alertsShown = null;
    if (v !== (state.s.alertsSeen || '')) saveSettings({ alertsSeen: v }).catch(function () {});
  }
  function taskOverdue(t) { return t.status !== 'done' && t.dueDate && t.dueDate < todayIso(); }
  var tkShowDone = false;
  function tasksView() {
    var open = state.tasks.filter(function (t) { return t.status !== 'done'; });
    var done = state.tasks.filter(function (t) { return t.status === 'done'; });
    var sortFn = function (a, b) {
      var pa = { high: 0, normal: 1, low: 2 }[a.priority] || 1, pb = { high: 0, normal: 1, low: 2 }[b.priority] || 1;
      return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : ((a.dueDate || '9999') > (b.dueDate || '9999') ? 1 : pa - pb);
    };
    var row = function (t) {
      var st = TASK_STATUS.filter(function (x) { return x[0] === t.status; })[0] || TASK_STATUS[0];
      var isDone = t.status === 'done';
      return '<li class="item task' + (isDone ? ' done' : '') + '"><button type="button" class="check" role="checkbox" aria-checked="' + isDone + '" data-action="toggle-tk" data-id="' + esc(t.id) + '" aria-label="סימון הושלם: ' + esc(t.title) + '">' + (isDone ? icon('check', 16) : '') + '</button>' +
        '<div style="flex:1;min-width:0"><b>' + esc(t.title) + '</b>' +
        '<div class="badges">' + (taskOverdue(t) ? '<span class="badge warn">באיחור</span>' : '') + (t.priority === 'high' && !isDone ? '<span class="badge warn">עדיפות גבוהה</span>' : '') +
        (!isDone && t.status !== 'todo' ? '<span class="badge info">' + esc(st[1]) + '</span>' : '') + '</div>' +
        '<div class="muted small">' + [t.dueDate ? 'יעד ' + C.fmtDate(t.dueDate) : '', t.owner ? 'אחראי: ' + esc(t.owner) : '', t.area ? esc(t.area) : ''].filter(Boolean).join(' · ') + '</div>' +
        (t.description ? '<div class="muted small">' + esc(t.description) + '</div>' : '') + '</div>' +
        '<span class="tools"><button type="button" class="icon-btn" data-action="edit-tk" data-id="' + esc(t.id) + '" aria-label="עריכה">' + icon('edit', 18) + '</button>' +
        '<button type="button" class="icon-btn danger" data-action="del-tk" data-id="' + esc(t.id) + '" aria-label="מחיקה">' + icon('trash', 18) + '</button></span></li>';
    };
    return '<section class="card"><div class="row between"><div class="muted small">' + open.length + ' פתוחות' + (open.filter(taskOverdue).length ? ' · <span class="warn-text">' + open.filter(taskOverdue).length + ' באיחור</span>' : '') + '</div>' +
      '<button type="button" class="btn btn-primary" data-action="new-tk">משימה חדשה</button></div></section>' +
      '<section class="card"><h2>פתוחות</h2><ul class="items">' + (open.sort(sortFn).map(row).join('') || '<li class="muted small">אין משימות פתוחות.</li>') + '</ul></section>' +
      (done.length ? '<section class="card"><button type="button" class="btn btn-ghost btn-sm" data-action="tk-show-done">' + (tkShowDone ? 'הסתר' : 'הצג') + ' משימות שהושלמו (' + done.length + ')</button>' +
        (tkShowDone ? '<ul class="items">' + done.map(row).join('') + '</ul>' : '') + '</section>' : '');
  }
  function openTask(id) {
    var t = id ? tkById(id) : null;
    form = { kind: 'tk', data: t ? clone(t) : { title: '', description: '', area: '', dueDate: '', owner: '', priority: 'normal', status: 'todo', notes: '' } };
    openModal(t ? 'עריכת משימה' : 'משימה חדשה', '<div class="fields">' +
      ff('title', 'משימה', { required: true, wide: true }) +
      ff('dueDate', 'תאריך יעד', { type: 'date' }) + ff('owner', 'אחראי', { list: 'ct-names' }) +
      ff('priority', 'עדיפות', { type: 'select', options: TASK_PRIO }) + ff('status', 'סטטוס', { type: 'select', options: TASK_STATUS }) +
      ff('area', 'תחום') + ff('description', 'פירוט', { wide: true }) + '</div>' + contactDatalist() +
      '<div class="error-box" id="m-err" hidden></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-tk">שמירה</button></div>');
  }
  function saveTask(btn) {
    var d = form.data;
    if (!String(d.title).trim()) { showErrors('m-err', ['יש להזין משימה']); return; }
    var obj = { id: d.id || uid(), title: String(d.title).trim(), description: d.description, area: d.area, dueDate: d.dueDate, owner: d.owner, priority: d.priority, status: d.status, notes: d.notes || '', updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('Tasks', obj).then(loadTasks), 'המשימה נשמרה').then(function () { closeModal(); rerender(); }).catch(handleError).then(function () { btn.disabled = false; });
  }
  function toggleTask(id) {
    var t = tkById(id); if (!t) return;
    var n = clone(t); n._row = t._row; n.status = t.status === 'done' ? 'todo' : 'done'; n.updatedAt = nowIso();
    withSync(upsertRow('Tasks', n).then(loadTasks)).then(softRerender).catch(handleError);
  }
  function deleteTask(id) {
    var t = tkById(id); if (!t) return;
    if (!confirm('למחוק את המשימה "' + t.title + '"?')) return;
    withSync(deleteRow('Tasks', t._row).then(loadTasks), 'המשימה נמחקה').then(rerender).catch(handleError);
  }

  // ---------- טפסי דרישה ותשלום (חלון) ----------
  var form = null; // {kind:'req'|'pay', data:{...}}
  function openModal(title, html) {
    var d = $('modal');
    $('modal-title').textContent = title;
    var mx = document.querySelector('#modal .modal-head .icon-btn'); if (mx) mx.hidden = false;
    $('modal-body').innerHTML = html;
    bindPickers();
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
    var first = d.querySelector('input,select'); if (first) first.focus();
  }
  function closeModal() { var d = $('modal'); if (d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } form = null; }
  function ff(key, label, opts) {
    opts = opts || {};
    var v = form.data[key] == null ? '' : form.data[key];
    var id = 'm-' + key;
    var req = opts.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    var input;
    if (opts.type === 'select') {
      var optHtml = function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; };
      input = '<select id="' + id + '" data-mf="' + key + '">' + opts.options.map(function (o) {
        // קבוצה: {group: 'שם', options: [[value,label],...]}
        if (o && o.group) return o.options.length ? '<optgroup label="' + esc(o.group) + '">' + o.options.map(optHtml).join('') + '</optgroup>' : '';
        return optHtml(o);
      }).join('') + '</select>';
    } else {
      input = '<input id="' + id + '" data-mf="' + key + '" type="' + (opts.type || 'text') + '" value="' + esc(v) + '"' +
        (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + (opts.step ? ' step="' + opts.step + '"' : '') +
        (opts.list ? ' list="' + opts.list + '"' : '') + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') +
        (opts.required ? ' required aria-required="true"' : '') + '>';
    }
    return '<div class="field' + (opts.wide ? ' wide' : '') + '"><label for="' + id + '">' + label + req + '</label>' + input +
      (opts.hint ? '<div class="hint" id="mh-' + key + '">' + opts.hint + '</div>' : '') + '</div>';
  }
  function stageOptions() { return ledger().map(function (r, i) { return [r.stageId, (i + 1) + '. ' + r.name]; }); }

  function openRequest(stageId, reqId) {
    docUpload = { files: [] };
    var rows = ledger();
    var existing = reqId ? state.requests.filter(function (q) { return q.id === reqId; })[0] : null;
    var sid = existing ? existing.stageId : (stageId || ((rows.filter(function (r) { return r.st.status !== 'paid'; })[0] || rows[0]) || {}).stageId);
    form = { kind: 'req', data: existing ? clone(existing) : { stageId: sid, number: '', receivedDate: todayIso(), dueDate: '', baseAmount: '', indexValue: '', indexMonth: '', contractorAmount: '', notes: '' } };
    if (!existing) { form.data.baseAmount = defaultReqBase(sid); autofillIndex(); }
    renderRequestForm(existing ? 'עריכת דרישת תשלום' : 'דרישת תשלום חדשה');
  }
  function autofillIndex() {
    if (String(state.s.track) !== '1' || !form || form.kind !== 'req') return;
    if (form.data.indexSource === 'manual') return;
    var k = knownIndexAt(form.data.receivedDate);
    if (k && k.v != null) {
      form.data.indexValue = String(k.v);
      form.data.indexMonth = k.y + '-' + ('0' + k.m).slice(-2);
      form.data.indexSource = 'cbs';
    } else {
      form.data.indexValue = ''; form.data.indexMonth = k ? k.y + '-' + ('0' + k.m).slice(-2) : ''; form.data.indexSource = '';
    }
    var iv = $('m-indexValue'), im = $('m-indexMonth');
    if (iv) iv.value = form.data.indexValue;
    if (im) im.value = form.data.indexMonth;
  }
  function indexHintHtml() {
    var d = form.data, k = knownIndexAt(d.receivedDate);
    var parts = [];
    if (!state.cbs) parts.push('שירות המדד עדיין לא פעיל — יש להזין את המדד ידנית.');
    else if (k && k.v != null) parts.push('לפי הלמ״ס: מדד ' + C.monthName(k.y, k.m) + ' = ' + k.v + ' בבסיס החוזה (' + k.raw + ' בבסיס ' + (state.cbs.base || 'הלמ״ס') + ')' + (d.indexSource === 'manual' ? '' : ' · מולא אוטומטית'));
    else if (k && k.raw != null) parts.push('מדד ' + C.monthName(k.y, k.m) + ' בלמ״ס: ' + k.raw + '. כדי להמיר לבסיס החוזה יש להזין בהגדרות את מדד הבסיס ואת החודש שלו.');
    else if (k) parts.push('מדד ' + C.monthName(k.y, k.m) + ' עוד לא פורסם או לא נמשך. אפשר להזין ידנית.');
    parts.push('מדד בסיס בחוזה: ' + esc(state.s.baseIndex || 'לא הוזן') + '.');
    var html = esc(parts[0]) + ' ' + parts.slice(1).join(' ');
    if (d.indexSource === 'manual' && k && k.v != null) html += ' <button type="button" class="link-btn" data-action="index-revert">חזור למדד הלמ״ס</button>';
    if (d.indexSource === 'manual') html += ' <span class="badge warn">ידני</span>';
    return html;
  }
  var lastIndexHint = '';
  function refreshIndexHint() { var h = $('mh-indexValue'); if (!h) return; var x = indexHintHtml(); if (x !== lastIndexHint || !h.innerHTML.trim()) { h.innerHTML = x; lastIndexHint = x; } }
  function defaultReqBase(sid) {
    var row = findStage(sid); if (!row) return '';
    var used = reqsOf(sid).reduce(function (a, q) { return a + C.num(q.baseAmount); }, 0);
    return String(C.round2(Math.max(0, row.base - used)));
  }
  function renderRequestForm(title) {
    var t1 = String(state.s.track) === '1';
    var html = '<div class="fields">' +
      ff('stageId', 'אבן דרך', { type: 'select', options: stageOptions(), required: true, wide: true }) +
      ff('receivedDate', 'תאריך הדרישה', { type: 'date', required: true }) +
      ff('dueDate', 'לתשלום עד', { type: 'date' }) +
      ff('number', 'מספר דרישה') +
      ff('baseAmount', 'סכום בסיס (₪, כולל מע״מ)', { type: 'number', step: 'any', inputmode: 'decimal', required: true, hint: 'ברירת המחדל: יתרת הבסיס של אבן הדרך.' }) +
      (t1 ? ff('indexValue', 'מדד קובע', { type: 'number', step: 'any', inputmode: 'decimal', hint: ' ' }) +
        ff('indexMonth', 'חודש המדד', { type: 'month' }) : '') +
      ff('contractorAmount', 'הסכום בדרישת הקבלן (לבדיקה)', { type: 'number', step: 'any', inputmode: 'decimal', hint: 'אופציונלי. אם יש הפרש מהחישוב — תוצג התראה.' }) +
      ff('notes', 'הערות', { wide: true }) +
      '</div><div class="calc-box" id="req-calc"></div>' + attachSection(false, form.data.id ? 'req:' + form.data.id : '') + '<div class="error-box" id="m-err" hidden></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-secondary" data-action="save-req" data-then="pay">שמירה + רישום תשלום</button><button type="button" class="btn btn-primary" data-action="save-req">שמירה</button></div>';
    openModal(title, html);
    refreshIndexHint();
    updateRequestCalc();
  }
  function updateRequestCalc() {
    if (!form || form.kind !== 'req') return;
    var d = form.data, row = findStage(d.stageId), box = $('req-calc');
    if (!row || !box) return;
    var c = C.requestCalc(state.s, row, d.baseAmount, d.indexValue);
    var t1 = String(state.s.track) === '1';
    var lines = kv('סכום בסיס', M(c.base));
    if (t1) {
      lines += kv('חלק צמוד', c.linked ? M(c.linked) : 'פטור ממדד');
      if (c.linked) lines += kv('שינוי במדד', c.rate == null ? '—' : (c.rate * 100).toFixed(2) + '%') + kv('הצמדה', M(c.adj));
    }
    lines += '<div class="kv total"><span class="k">סה״כ לתשלום</span><b class="num">' + M(c.final) + '</b></div>';
    if (d.contractorAmount !== '' && Math.abs(C.num(d.contractorAmount) - c.final) >= 1) lines += '<div class="warn-text small">הפרש מדרישת הקבלן: ' + M(C.num(d.contractorAmount) - c.final) + '</div>';
    box.innerHTML = lines;
  }
  function saveRequest(btn) {
    var d = form.data, errs = [];
    var row = findStage(d.stageId);
    if (!row) errs.push('יש לבחור אבן דרך');
    if (!d.receivedDate) errs.push('יש להזין תאריך דרישה');
    if (!(C.num(d.baseAmount) > 0)) errs.push('יש להזין סכום בסיס');
    if (d.indexValue !== '' && !(C.num(d.indexValue) > 0)) errs.push('המדד לא תקין');
    showErrors('m-err', errs); if (errs.length) return;
    var c = C.requestCalc(state.s, row, d.baseAmount, d.indexValue);
    var obj = {
      id: d.id || uid(), stageId: d.stageId, number: d.number, receivedDate: d.receivedDate, dueDate: d.dueDate,
      baseAmount: c.base, indexValue: d.indexValue, indexMonth: d.indexMonth, indexSource: d.indexValue ? (d.indexSource || 'manual') : '',
      indexAdj: c.adj, finalAmount: c.final, notes: d.notes, updatedAt: nowIso(), contractorAmount: d.contractorAmount, _row: d._row
    };
    btn.disabled = true;
    withSync(upsertRow('PaymentRequests', obj).then(loadRequests), 'הדרישה נשמרה').then(function () {
      logActivity(d.id ? 'update' : 'create', 'PaymentRequests', stageName(obj.stageId) + ' ' + obj.finalAmount);
      var thenPay = btn.getAttribute('data-then') === 'pay';
      return attachAfterSave('req:' + obj.id, 'request').then(function () {
        closeModal(); rerender();
        if (thenPay) {
          openPayment(obj.stageId);
          form.data.requestId = obj.id;
          var paidOnReq = state.payments.filter(function (p) { return p.requestId === obj.id; }).reduce(function (a, p) { return a + C.num(p.amount); }, 0);
          form.data.amount = String(C.round2(Math.max(0, obj.finalAmount - paidOnReq)));
          renderPaymentForm('רישום תשלום');
        }
      });
    }).catch(handleError).then(function () { btn.disabled = false; });
  }

  function openPayment(stageId, payId, type, expId) {
    if (!form || form.kind !== 'pay') docUpload = { files: [] };
    var rows = ledger();
    var existing = payId ? state.payments.filter(function (p) { return p.id === payId; })[0] : null;
    if ((existing && existing.type === 'expense') || (!existing && type === 'expense')) {
      form = { kind: 'pay', data: existing ? clone(existing) : { type: 'expense', stageId: '', requestId: '', expenseId: expId || '', date: todayIso(), amount: '', method: 'transfer', fundingSource: '', reference: '', notes: '' } };
      if (!existing) { if (!form.data.expenseId) { var o = expOptions()[0]; form.data.expenseId = o ? o[0] : ''; } prefillExpAmount(); }
      renderPaymentForm(existing ? 'עריכת תשלום' : 'רישום תשלום');
      return;
    }
    var sid = existing ? existing.stageId : (stageId || ((rows.filter(function (r) { return r.st.status !== 'paid'; })[0] || rows[0]) || {}).stageId);
    form = { kind: 'pay', data: existing ? clone(existing) : { type: 'contractor', stageId: sid, requestId: '', date: todayIso(), amount: '', method: 'transfer', fundingSource: '', reference: '', notes: '' } };
    if (!existing) {
      var open = reqsOf(sid);
      if (open.length) form.data.requestId = open[open.length - 1].id;
      var row = findStage(sid); if (row && row.st.remaining > 0) form.data.amount = String(C.round2(row.st.remaining));
    }
    renderPaymentForm(existing ? 'עריכת תשלום' : 'רישום תשלום');
  }
  function prefillExpAmount() {
    var e = expById(form.data.expenseId); if (!e) return;
    var x = C.expenseCalc(e, expPays(e.id)), left = x.commit ? x.remaining : Math.max(0, x.amount - x.paid);
    form.data.amount = left > 0 ? String(C.round2(left)) : '';
  }
  function renderPaymentForm(title) {
    var typeSw = form.data.id ? '' : '<div class="seg" role="radiogroup" aria-label="סוג תשלום">' +
      '<button type="button" role="radio" aria-checked="' + (form.data.type === 'contractor') + '" data-action="pay-type" data-type="contractor">קבלן</button>' +
      '<button type="button" role="radio" aria-checked="' + (form.data.type === 'expense') + '" data-action="pay-type" data-type="expense">הוצאה נוספת</button></div>';
    if (form.data.type === 'expense') {
      var e = expById(form.data.expenseId), x = e ? C.expenseCalc(e, expPays(e.id)) : null;
      var eo = expOptions();
      openModal(title, typeSw + (eo.length ? '<div class="fields">' +
        ff('expenseId', 'הוצאה', { type: 'select', options: eo, required: true, wide: true }) +
        ff('date', 'תאריך התשלום', { type: 'date', required: true }) +
        ff('amount', 'סכום ששולם (₪, כולל מע״מ)', { type: 'number', step: 'any', inputmode: 'decimal', required: true, hint: x ? (x.commit ? 'לתשלום: ' + C.fmtMoney(x.remaining) : 'סכום הפריט: ' + C.fmtMoney(x.amount) + ' — רישום תשלום יעביר אותו להתחייבות') : '' }) +
        ff('method', 'אמצעי תשלום', { type: 'select', options: METHODS }) +
        ff('fundingSource', 'מקור מימון', { list: 'funding-list', placeholder: 'הון עצמי / משכנתא…' }) +
        ff('reference', 'אסמכתא') + ff('notes', 'הערות', { wide: true }) +
        '</div><datalist id="funding-list"><option value="הון עצמי"><option value="משכנתא"><option value="הלוואה"></datalist>' + attachSection(false, form.data.id ? 'pay:' + form.data.id : '') +
        '<div class="error-box" id="m-err" hidden></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-pay">שמירה</button></div>'
        : '<p class="muted">עדיין אין הוצאות. קודם צריך להוסיף הוצאה, ואז לרשום לה תשלום.</p><div class="modal-actions"><button type="button" class="btn btn-primary" data-action="new-exp">הוצאה חדשה</button></div>'));
      return;
    }
    var reqOpts = [['', 'ללא שיוך לדרישה']].concat(reqsOf(form.data.stageId).map(function (q) {
      return [q.id, 'דרישה' + (q.number ? ' ' + q.number : '') + ' · ' + C.fmtDate(q.receivedDate) + ' · ' + C.fmtMoney(C.num(q.finalAmount))];
    }));
    var row = findStage(form.data.stageId);
    var html = typeSw + '<div class="fields">' +
      ff('stageId', 'אבן דרך', { type: 'select', options: stageOptions(), required: true, wide: true }) +
      ff('requestId', 'שיוך לדרישה', { type: 'select', options: reqOpts }) +
      ff('date', 'תאריך התשלום', { type: 'date', required: true }) +
      ff('amount', 'סכום ששולם (₪, כולל מע״מ)', { type: 'number', step: 'any', inputmode: 'decimal', required: true, hint: row ? 'יתרה באבן הדרך: ' + C.fmtMoney(Math.max(0, row.st.remaining)) : '' }) +
      ff('method', 'אמצעי תשלום', { type: 'select', options: METHODS }) +
      ff('fundingSource', 'מקור מימון', { list: 'funding-list', placeholder: 'הון עצמי / משכנתא…' }) +
      ff('reference', 'אסמכתא') +
      ff('notes', 'הערות', { wide: true }) +
      '</div><datalist id="funding-list"><option value="הון עצמי"><option value="משכנתא"><option value="הלוואה"></datalist>' + attachSection(false, form.data.id ? 'pay:' + form.data.id : '') +
      '<div class="error-box" id="m-err" hidden></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">ביטול</button><button type="button" class="btn btn-primary" data-action="save-pay">שמירה</button></div>';
    openModal(title, html);
  }
  function savePayment(btn) {
    var d = form.data, errs = [];
    if (d.type === 'expense') {
      if (!expById(d.expenseId)) errs.push('יש לבחור הוצאה');
      if (!d.date) errs.push('יש להזין תאריך תשלום');
      if (!(C.num(d.amount) > 0)) errs.push('יש להזין סכום');
      showErrors('m-err', errs); if (errs.length) return;
      var eo = { id: d.id || uid(), type: 'expense', stageId: '', requestId: '', expenseId: d.expenseId, date: d.date, amount: C.round2(C.num(d.amount)),
        method: d.method, fundingSource: d.fundingSource, reference: d.reference, notes: d.notes, updatedAt: nowIso(), _row: d._row };
      btn.disabled = true;
      // תשלום על פריט בתכנון / הצעת מחיר — הפריט עובר להתחייבות
      var ex = expById(d.expenseId), up = Promise.resolve();
      if (ex && (ex.status === 'planning' || ex.status === 'quote' || !ex.status)) {
        var eu = clone(ex); eu.amount = C.expenseAmount(ex) || ''; eu.status = 'committed'; eu.commitment = eu.amount; eu.updatedAt = nowIso(); eu._row = ex._row;
        up = upsertRow('Expenses', eu);
      }
      withSync(upsertRow('Payments', eo).then(function () { return up; }).then(function () { return Promise.all([loadPayments(), loadExpenses()]); }), 'התשלום נשמר').then(function () {
        logActivity(d.id ? 'update' : 'create', 'Payments', 'expense ' + eo.amount);
        return attachAfterSave('pay:' + eo.id, 'receipt').then(function () { closeModal(); rerender(); });
      }).catch(handleError).then(function () { btn.disabled = false; });
      return;
    }
    if (!findStage(d.stageId)) errs.push('יש לבחור אבן דרך');
    if (!d.date) errs.push('יש להזין תאריך תשלום');
    if (!(C.num(d.amount) > 0)) errs.push('יש להזין סכום');
    showErrors('m-err', errs); if (errs.length) return;
    var prow = findStage(d.stageId);
    if (!d.id && prow && prow.linkedBase > 0 && !reqsOf(d.stageId).length && C.num(d.amount) > prow.base + 1) {
      if (confirm('התשלום (' + C.fmtMoney(C.num(d.amount)) + ') גבוה מסכום הבסיס (' + C.fmtMoney(prow.base) + '), ואין דרישת תשלום לאבן הדרך.\nכנראה שהוא כולל הצמדה.\n\nאישור = להזין קודם דרישת תשלום (כדי שההצמדה תירשם)\nביטול = לשמור את התשלום כמו שהוא')) { openRequest(d.stageId); return; }
    }
    var obj = { id: d.id || uid(), type: 'contractor', stageId: d.stageId, requestId: d.requestId, expenseId: '', date: d.date, amount: C.round2(C.num(d.amount)),
      method: d.method, fundingSource: d.fundingSource, reference: d.reference, notes: d.notes, updatedAt: nowIso(), _row: d._row };
    btn.disabled = true;
    withSync(upsertRow('Payments', obj).then(loadPayments), 'התשלום נשמר').then(function () {
      logActivity(d.id ? 'update' : 'create', 'Payments', stageName(obj.stageId) + ' ' + obj.amount);
      return attachAfterSave('pay:' + obj.id, 'receipt').then(function () { closeModal(); rerender(); });
    }).catch(handleError).then(function () { btn.disabled = false; });
  }
  function deleteRequest(id) {
    var q = state.requests.filter(function (x) { return x.id === id; })[0]; if (!q) return;
    if (state.payments.some(function (p) { return p.requestId === id; })) { toast('יש תשלומים ששויכו לדרישה הזו. יש לערוך או למחוק אותם קודם.', 'err'); return; }
    if (!confirm('למחוק את הדרישה?')) return;
    withSync(deleteRow('PaymentRequests', q._row).then(loadRequests), 'הדרישה נמחקה').then(function () { logActivity('delete', 'PaymentRequests', id); rerender(); }).catch(handleError);
  }
  function deletePayment(id) {
    var p = state.payments.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    if (!confirm('למחוק את התשלום על סך ' + C.fmtMoney(C.num(p.amount)) + '?')) return;
    withSync(deleteRow('Payments', p._row).then(loadPayments), 'התשלום נמחק').then(function () { logActivity('delete', 'Payments', id); rerender(); }).catch(handleError);
  }
  function onModalInput(t) {
    var k = t.getAttribute('data-mf');
    form.data[k] = t.value;
    if (k === 'amount') form.amountTouched = true;
    if (form.kind === 'req') {
      if (k === 'stageId' && !form.data.id) { form.data.baseAmount = defaultReqBase(t.value); var b = $('m-baseAmount'); if (b) b.value = form.data.baseAmount; }
      if (k === 'indexValue' || k === 'indexMonth') form.data.indexSource = 'manual';
      if (k === 'receivedDate') autofillIndex();
      refreshIndexHint();
      updateRequestCalc();
    } else if (form.kind === 'pay' && k === 'expenseId') {
      if (!form.amountTouched && !form.data.id) { prefillExpAmount(); var am = $('m-amount'); if (am) am.value = form.data.amount; }
      var e = expById(form.data.expenseId), x = e ? C.expenseCalc(e, expPays(e.id)) : null, h = $('mh-amount'); if (h) h.textContent = x ? (x.commit ? 'לתשלום: ' + C.fmtMoney(x.remaining) : 'סכום הפריט: ' + C.fmtMoney(x.amount) + ' — רישום תשלום יעביר אותו להתחייבות') : '';
    } else if (form.kind === 'pay' && k === 'stageId') {
      form.data.requestId = ''; var row = findStage(t.value);
      form.data.amount = row && row.st.remaining > 0 ? String(C.round2(row.st.remaining)) : '';
      var keep = clone(form.data); renderPaymentForm($('modal-title').textContent); form.data = keep;
    }
  }

  // ---------- אירועים ----------
  function onInput(e) {
    var t = e.target;
    if (t.hasAttribute('data-mf')) { if (form) onModalInput(t); return; }
    if (t.id === 'wiz-alerts') { if (draft) draft.alertsPopup = t.checked ? 'true' : 'false'; return; }
    if (t.id === 'set-alerts') { if (e.type === 'change') withSync(saveUser({ alertsPopup: t.checked ? 'true' : 'false' }), t.checked ? 'חלון ההתראות הופעל' : 'חלון ההתראות כובה').catch(handleError); return; }
    if (t.id === 'faq-q') { if (e.type === 'input' && t.value !== faqState.q) { faqState.q = t.value; faqRedraw(); } return; } // לא ב-change: היציאה מהתיבה בלחיצה על שאלה הייתה מרנדרת ובולעת את הלחיצה
    if (t.hasAttribute('data-mg')) { if (e.type === 'change') onMgrChange(t); return; }
    if (t.id === 'mg-q') { mg.q = t.value; rerender(); var mq = $('mg-q'); if (mq) { mq.focus(); mq.setSelectionRange(mq.value.length, mq.value.length); } return; }
    if (t.hasAttribute('data-adm')) { if (e.type === 'change') onAdminChange(t); return; }
    if (t.id === 'adm-q') { adm.q = t.value; rerender(); var qi = $('adm-q'); if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } return; }
    if (t.id === 'adm-rep-mgr') { if (e.type === 'change') { adm.repMgr = t.value; rerender(); } return; }
    if (t.hasAttribute('data-de')) { if (defEdit && t.getAttribute('data-de') === 'pct') { defCollect(); var sm = defEdit.rows.reduce(function (a, r) { return a + (C.num(r.pct) || 0); }, 0), se = $('de-sum'); if (se) { se.textContent = 'סה״כ ' + C.round2(sm) + '%'; se.className = 'num ' + (Math.abs(sm - 100) > 0.01 ? 'danger-text' : 'ok-text'); } } return; }
    if (t.id === 'adm-mgr') { if (e.type === 'change') { adm.mgr = t.value; rerender(); } return; }
    if (t.id === 'adm-filter') { if (e.type === 'change') { adm.filter = t.value; rerender(); } return; }
    if (t.hasAttribute('data-cf')) {
      var ck = t.getAttribute('data-cf');
      calcForm[ck] = ck === 'floor' ? t.value === 'true' : t.value;
      if (ck === 'targetMonth') calcForm.monthManual = true;
      if (ck === 'targetDate') { calcForm.monthManual = false; var km = C.knownMonthFor(calcForm.targetDate); if (km) { calcForm.targetMonth = km.y + '-' + ('0' + km.m).slice(-2); var tm = $('cf-targetMonth'); if (tm) tm.value = calcForm.targetMonth; } ck = 'targetMonth'; }
      if (ck === 'targetMonth') { fillCalcTarget(); var ti = $('cf-targetIdx'); if (ti) ti.value = calcForm.targetIdx; }
      if (ck === 'stage') {
        var sr = calcForm.stage ? findStage(calcForm.stage) : null;
        if (sr) {
          calcForm.monthManual = false;
          calcForm.amount = String(sr.base); calcForm.linked = sr.base ? String(C.round2(sr.linkedBase / sr.base * 100)) : '0';
          if (sr.date) { calcForm.targetDate = sr.date < todayIso() ? sr.date : todayIso(); var td = $('cf-targetDate'); if (td) td.value = calcForm.targetDate; var km2 = C.knownMonthFor(calcForm.targetDate); if (km2) { calcForm.targetMonth = km2.y + '-' + ('0' + km2.m).slice(-2); var tm2 = $('cf-targetMonth'); if (tm2) tm2.value = calcForm.targetMonth; fillCalcTarget(); var ti2 = $('cf-targetIdx'); if (ti2) ti2.value = calcForm.targetIdx; } }
          ['amount', 'linked'].forEach(function (k) { var el = $('cf-' + k); if (el) el.value = calcForm[k]; });
        }
      }
      if (ck === 'targetIdx') calcForm.manual = true;
      updateCalcOut(); return;
    }
    if (t.hasAttribute('data-sim')) {
      if (e.type !== 'change') return;
      var sk = t.getAttribute('data-sim'), sv = t.type === 'checkbox' ? String(t.checked) : t.value, so = {}; so[sk] = sv;
      simSave(so); softRerender(); return;
    }
    if (t.hasAttribute('data-cmp')) {
      if (e.type !== 'change') return;
      var ck2 = t.getAttribute('data-cmp');
      if (ck2 !== 'sel') { var nv = C.num(t.value, NaN); if (!(nv >= 0 && nv <= 100)) { toast('אחוז בין 0 ל-100', ''); softRerender(); return; } }
      cmpState[ck2] = t.value; softRerender(); return;
    }
    if (t.hasAttribute('data-sim-date')) {
      if (e.type !== 'change' || !t.value) return;
      var dd = simOpts().dates; dd[t.getAttribute('data-sim-date')] = t.value;
      simSave({ simDates: JSON.stringify(dd) }); softRerender(); return;
    }
    if (t.hasAttribute('data-rf')) { if (e.type === 'change') { repState[t.getAttribute('data-rf')] = t.value; softRerender(); } return; }
    if (t.hasAttribute('data-jf')) { jrFilter[t.getAttribute('data-jf')] = t.value; softRerender(); return; }
    if (t.hasAttribute('data-ct-search')) {
      ctSearch = t.value;
      var tmp = document.createElement('div'); tmp.innerHTML = contactsView();
      var res = $('ct-results'), nr = tmp.querySelector('#ct-results'); if (res && nr) res.innerHTML = nr.innerHTML;
      return;
    }
    if (t.hasAttribute('data-df')) { docFilter[t.getAttribute('data-df')] = t.value; softRerender(); return; }
    if (t.hasAttribute('data-sc')) { scDraft[+t.getAttribute('data-i')][t.getAttribute('data-sc')] = t.getAttribute('data-sc') === 'name' ? t.value : t.value; return; }
    if (!draft) return;
    if (t.hasAttribute('data-k')) {
      var k = t.getAttribute('data-k');
      draft[k] = t.value;
      if (t.hasAttribute('data-money')) { var h = $('h-' + k); if (h) h.textContent = t.value ? C.fmtMoney(C.num(t.value)) : ''; }
      if (['fixSurcharge', 't3Surcharge', 'exemptPct', 'linkedPct'].indexOf(k) >= 0) refreshTrackDescs();
      if (k === 'baseIndexMonth' || k === 'baseIndex') { var bh = $('base-hint'); if (bh) bh.innerHTML = baseIndexHint(); }
      updateEditorSummary();
    } else if (t.hasAttribute('data-se')) {
      var i = +t.getAttribute('data-i');
      draftList()[i][t.getAttribute('data-se')] = t.value;
      updateEditorSummary();
    }
  }
  function refreshTrackDescs() {
    // עדכון התיאורים בלי לאבד פוקוס
    var tr = document.querySelector('.tracks');
    if (!tr) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = trackPicker();
    tr.replaceWith(tmp.firstChild);
  }
  // רינדור מחדש של המסך הנוכחי עם שמירת מיקום הגלילה
  function softRerender() { var y = window.scrollY; rerender(); window.scrollTo(0, y); }

  function onAction(name, btn) {
    if (/^adm-/.test(name)) return onAdminAction(name, btn);
    if (/^mg-/.test(name)) return onMgrAction(name, btn);
    if (/^faq-/.test(name)) return onFaqAction(name, btn);
    if (/^proj-/.test(name)) return onProjAction(name, btn);
    if (name === 'banner-close') { if (access.banner) storeSet('bannerOff', access.banner.id); renderBanner(); return; }
    if (name === 'access-request') return sendAccessRequest(btn);
    if (name === 'alerts-ok') { closeModal(); return; }
    if (name === 'alerts-go') { closeModal(); location.hash = btn.getAttribute('href'); return; }
    if (name === 'access-retry') { loading('בודק הרשאה…'); afterAuth(); return; }
    var i = +btn.getAttribute('data-i');
    switch (name) {
      case 'logout': logout(); return;
      case 'revoke': revokeAccess(); return;
      case 'reconnect':
        requestToken().then(function () { toast('החיבור חודש', 'ok'); }).catch(handleError); return;
      case 'test-save': {
        btn.disabled = true;
        var stamp = nowIso();
        withSync(saveSettings({ lastTest: stamp })).then(function () {
          if (state.s.lastTest === stamp) { $('last-test').textContent = fmtDateTime(stamp); toast('נשמר ונקרא בהצלחה מהגיליון', 'ok'); }
          else toast('הערך שנקרא לא תואם למה שנשמר', 'err');
        }).catch(handleError).then(function () { btn.disabled = false; });
        return;
      }
      case 'pick-track': draft.track = btn.getAttribute('data-track'); softRerender(); return;
      case 'se-add': draftList().push({ name: '', pct: '', month: '', indexExempt: 'auto' }); softRerender(); focusLast(); return;
      case 'se-del': draftList().splice(i, 1); softRerender(); return;
      case 'se-up': if (i > 0) { var L = draftList(); L.splice(i - 1, 0, L.splice(i, 1)[0]); softRerender(); } return;
      case 'se-down': { var L2 = draftList(); if (i < L2.length - 1) { L2.splice(i + 1, 0, L2.splice(i, 1)[0]); softRerender(); } return; }
      case 'se-reset':
        if (!confirm('לטעון את לוח ברירת המחדל? השינויים בלוח יימחקו.')) return;
        if (String(draft.track) === '3') draft.t3 = defOf('t3');
        else draft.stages = defOf('stages').map(function (x) { x.indexExempt = 'auto'; return x; });
        softRerender(); return;
      case 'wiz-next': {
        var errs = wizValidate(wizardStep);
        if (errs.length) { showErrors('wiz-err', errs); return; }
        wizardStep++;
        if (wizardStep === 4 && String(draft.track) !== '1') wizardStep = 5;
        rerender(); window.scrollTo(0, 0); return;
      }
      case 'wiz-back':
        wizardStep--;
        if (wizardStep === 4 && String(draft.track) !== '1') wizardStep = 3;
        rerender(); window.scrollTo(0, 0); return;
      case 'wiz-finish': finishWizard(btn); return;
      case 'save-project': saveProject(btn); return;
      case 'save-contract': saveContract(btn); return;
      case 'save-stages': saveStagesAction(btn); return;
      case 'new-req': openRequest(btn.getAttribute('data-stage')); return;
      case 'edit-req': openRequest(null, btn.getAttribute('data-id')); return;
      case 'del-req': deleteRequest(btn.getAttribute('data-id')); return;
      case 'save-req': saveRequest(btn); return;
      case 'new-pay': openPayment(btn.getAttribute('data-stage'), null, btn.getAttribute('data-type'), btn.getAttribute('data-exp')); return;
      case 'pay-type': {
        var keep = form ? { date: form.data.date, method: form.data.method, fundingSource: form.data.fundingSource } : {};
        openPayment(null, null, btn.getAttribute('data-type'));
        Object.keys(keep).forEach(function (k) { form.data[k] = keep[k]; });
        renderPaymentForm('רישום תשלום'); return;
      }
      case 'new-exp': openExpense(btn.getAttribute('data-cat')); return;
      case 'edit-exp': openExpense(null, btn.getAttribute('data-id')); return;
      case 'del-exp': deleteExpense(btn.getAttribute('data-id')); return;
      case 'save-exp': saveExpense(btn); return;
      case 'new-cat': openCategory(); return;
      case 'edit-cat': openCategory(btn.getAttribute('data-id')); return;
      case 'del-cat': deleteCategory(btn.getAttribute('data-id')); return;
      case 'save-cat': saveCategory(btn); return;
      case 'toggle-slice': { var sid = btn.getAttribute('data-id'); hiddenSlices[sid] = !hiddenSlices[sid]; softRerender(); return; }
      case 'edit-pay': openPayment(null, btn.getAttribute('data-id')); return;
      case 'del-pay': deletePayment(btn.getAttribute('data-id')); return;
      case 'save-pay': savePayment(btn); return;
      case 'modal-close': if (form && form.kind === 'terms') return; closeModal(); return;
      case 'attach': openDocUpload(btn.getAttribute('data-link')); return;
      case 'save-doc': saveDocs(btn); return;
      case 'doc-unpick': docUpload.files.splice(+btn.getAttribute('data-i'), 1); renderPicked(); return;
      case 'del-doc': deleteDoc(btn.getAttribute('data-id')); return;
      case 'install': installApp(); return;
      case 'share-app': shareApp(); return;
      case 'feedback': openFeedback(); return;
      case 'accept-terms':
        if (!$('terms-ok2').checked) { showErrors('m-err', ['יש לסמן את התיבה כדי להמשיך']); return; }
        closeModal(); recordTerms(nowIso()); toast('תודה, האישור נשמר', 'ok'); setTimeout(maybeShowWhatsNew, 600); return;
      case 'send-feedback': sendFeedback(btn); return;
      case 'nav-toggle': try { localStorage.setItem('hmp.navCollapsed', navCollapsed() ? '0' : '1'); } catch (e) {} applyNavCollapsed(); return;
      case 'sim-toggle': {
        var hid = simOpts().hidden, sid = btn.getAttribute('data-id'), at = hid.indexOf(sid);
        if (at >= 0) hid.splice(at, 1); else { if (simScenarios().length - hid.length <= 1) { toast('צריך להשאיר לפחות תרחיש אחד מוצג', ''); return; } hid.push(sid); }
        simSave({ simHidden: JSON.stringify(hid) }); softRerender(); return;
      }
      case 'sim-mode': simMatrixMode = btn.getAttribute('data-mode'); try { localStorage.setItem('hmp.simMatrix', simMatrixMode); } catch (e) {} softRerender(); return;
      case 'sim-tab': simTab = btn.getAttribute('data-tab') === 'cmp' ? 'cmp' : 'sim'; try { localStorage.setItem('hmp.simTab', simTab); } catch (e) {} rerender(); return;
      case 'cmp-reset': cmpState.fix = null; cmpState.t3 = null; softRerender(); return;
      case 'sim-edit': openScenEditor(); return;
      case 'sim-reset-dates': simSave({ simDates: '' }); softRerender(); return;
      case 'scen-add': {
        var tb = $('scen-body'); if (!tb) return;
        var tmp = document.createElement('tbody'); tmp.innerHTML = scenRowHtml({ id: 'sc-' + uid(), name: '', y1: '', y2: '', y3: '', y4: '', y5: '' });
        tb.appendChild(tmp.firstChild); tb.lastChild.querySelector('[data-n]').focus(); return;
      }
      case 'scen-del': { var tr = btn.closest('tr'); if (tr) tr.remove(); return; }
      case 'scen-defaults':
        if (!confirm('להחליף את כל התרחישים בתרחישי ברירת המחדל?')) return;
        $('scen-body').innerHTML = defaultScenarios().map(scenRowHtml).join(''); return;
      case 'scen-save': saveScenEditor(btn); return;
      case 'rep-tab': repState.id = btn.getAttribute('data-id'); rerender(); return;
      case 'rep-xlsx': try { exportReport(); } catch (e) { handleError(e); } return;
      case 'rep-print': window.print(); return;
      case 'export-all': try { exportAll(); } catch (e) { handleError(e); } return;
      case 'reload-app': location.reload(); return;
      case 'new-jr': openJournal(); return;
      case 'edit-jr': openJournal(btn.getAttribute('data-id')); return;
      case 'save-jr': saveJournal(btn); return;
      case 'del-jr': deleteJournal(btn.getAttribute('data-id')); return;
      case 'new-ct': openContact(); return;
      case 'edit-ct': openContact(btn.getAttribute('data-id')); return;
      case 'save-ct': saveContact(btn); return;
      case 'del-ct': deleteContact(btn.getAttribute('data-id')); return;
      case 'new-tk': openTask(); return;
      case 'edit-tk': openTask(btn.getAttribute('data-id')); return;
      case 'save-tk': saveTask(btn); return;
      case 'del-tk': deleteTask(btn.getAttribute('data-id')); return;
      case 'toggle-tk': toggleTask(btn.getAttribute('data-id')); return;
      case 'tk-show-done': tkShowDone = !tkShowDone; softRerender(); return;
      case 'calc-latest':
        calcUseLatest();
        ['targetDate', 'targetMonth', 'targetIdx'].forEach(function (k) { var el = $('cf-' + k); if (el) el.value = calcForm[k]; });
        updateCalcOut(); return;
      case 'set-view': storeSet('view.' + btn.getAttribute('data-key'), btn.getAttribute('data-mode')); softRerender(); return;
      case 'sort': {
        var sk = btn.getAttribute('data-key'), sc = btn.getAttribute('data-col'), cur = sortState[sk] || {};
        sortState[sk] = { col: sc, dir: cur.col === sc && cur.dir === 'asc' ? 'desc' : 'asc' };
        if (sk === 'contacts') { var tmp2 = document.createElement('div'); tmp2.innerHTML = contactsView(); var r2 = $('ct-results'), n2 = tmp2.querySelector('#ct-results'); if (r2 && n2) r2.innerHTML = n2.innerHTML; } else softRerender();
        return;
      }
      case 'pick-sc':
        withSync(saveSettings({ scenarioId: btn.getAttribute('data-id') }), 'התרחיש נבחר').then(softRerender).catch(handleError); return;
      case 'sc-add': scDraft.push({ id: uid(), name: 'תרחיש חדש', y1: 3, y2: 3, y3: 3 }); scEditOpen = true; softRerender(); return;
      case 'sc-del': if (scDraft.length > 1) { scDraft.splice(+btn.getAttribute('data-i'), 1); scEditOpen = true; softRerender(); } return;
      case 'sc-reset': if (confirm('לטעון את תרחישי ברירת המחדל?')) { scDraft = clone(C.DEFAULT_SCENARIOS); scEditOpen = true; softRerender(); } return;
      case 'sc-save': {
        var bad = scDraft.some(function (x) { return !String(x.name).trim() || ['y1', 'y2', 'y3'].some(function (k) { var v = parseFloat(x[k]); return !isFinite(v) || v < -20 || v > 50; }); });
        if (bad) { toast('יש לבדוק שמות ושיעורים (בין ‎-20 ל-50)', 'err'); return; }
        btn.disabled = true;
        var t = nowIso();
        withSync(replaceRows('Scenarios', scDraft.map(function (x) { return { id: x.id, name: String(x.name).trim(), y1: C.num(x.y1), y2: C.num(x.y2), y3: C.num(x.y3), updatedAt: t }; })).then(loadScenarios), 'התרחישים נשמרו')
          .then(function () {
            if (!scenarioList().some(function (x) { return x.id === state.s.scenarioId; })) return saveSettings({ scenarioId: scenarioList()[0].id });
          }).then(function () { scEditOpen = false; scDraft = clone(scenarioList()).map(function (x) { delete x._row; return x; }); softRerender(); })
          .catch(handleError).then(function () { btn.disabled = false; });
        return;
      }
      case 'fill-base': {
        var ym = C.ymKey(draft.baseIndexMonth), raw = ym ? cbsValue(ym.y, ym.m) : null;
        if (raw == null) { toast('אין נתון בלמ״ס לחודש הזה', 'err'); return; }
        draft.baseIndex = String(raw);
        if (!draft.baseIndexLabel && state.cbs && state.cbs.base) draft.baseIndexLabel = state.cbs.base;
        softRerender(); toast('מדד הבסיס מולא לפי הלמ״ס (בסיס נוכחי). יש לוודא מול החוזה ולשמור.'); return;
      }
      case 'index-revert': if (form) { form.data.indexSource = ''; autofillIndex(); refreshIndexHint(); updateRequestCalc(); } return;
      case 'save-display': {
        var r = C.num(draft.vatRate, -1);
        if (r < 0 || r > 50) { toast('שיעור מע״מ לא תקין', 'err'); return; }
        btn.disabled = true;
        withSync(saveSettings({ vatMode: draft.vatMode, vatRate: draft.vatRate }), 'הגדרות התצוגה נשמרו').catch(handleError).then(function () { btn.disabled = false; });
        return;
      }
    }
  }
  function focusLast() {
    var names = document.querySelectorAll('.se-name');
    if (names.length) names[names.length - 1].focus();
  }

  // חידוש חיבור "שקוף": אם החיבור עומד לפוג, הלחיצה הבאה מחדשת אותו
  function maybeRenewOnGesture() {
    if ($('screen-app').hidden || pendingToken || !state.user) return;
    if (!tokenValid(5 * 60000)) requestToken().catch(function () { showReconnect(); });
  }

  // ---------- אתחול ----------

  // ---------- אפליקציה מותקנת (PWA) ----------
  var pwa = { prompt: null };
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function canInstall() { return !DEMO && !isStandalone() && (!!pwa.prompt || isIOS()); }
  function refreshInstallUI() {
    Array.prototype.forEach.call(document.querySelectorAll('.install-entry'), function (el) { el.hidden = !canInstall(); });
    var st = $('install-status'); if (st) st.innerHTML = installStatusHtml();
  }
  function installStatusHtml() {
    if (isStandalone()) return '<span class="badge ok">האפליקציה מותקנת ופועלת כאפליקציה</span>';
    if (pwa.prompt) return '<button type="button" class="btn btn-primary btn-sm" data-action="install">' + icon('download', 16) + 'התקנת האפליקציה</button>';
    if (isIOS()) return '<button type="button" class="btn btn-primary btn-sm" data-action="install">' + icon('download', 16) + 'איך מתקינים באייפון</button>';
    return '<p class="hint">אם האפליקציה כבר מותקנת — פתח אותה מהאייקון. אחרת, בכרום או באדג׳: תפריט הדפדפן ← "התקנת אפליקציה" / "הוספה למסך הבית".</p>';
  }
  function installApp() {
    if (pwa.prompt) {
      var p = pwa.prompt; pwa.prompt = null;
      p.prompt();
      (p.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === 'accepted') toast('האפליקציה מותקנת', 'ok'); refreshInstallUI(); });
      return;
    }
    if (isIOS()) {
      openModal('התקנה באייפון / אייפד',
        '<ol class="steps-list">' +
        '<li>פתח את האתר ב-<b>Safari</b>.</li>' +
        '<li>לחץ על כפתור <b>השיתוף</b> (ריבוע עם חץ למעלה) בתחתית המסך.</li>' +
        '<li>גלול ובחר <b>"הוסף למסך הבית"</b>, ואז <b>"הוסף"</b>.</li>' +
        '<li>מעכשיו פתח את האפליקציה מהאייקון "הבית שלי" — היא תיפתח במסך מלא.</li></ol>' +
        '<div class="row"><button type="button" class="btn btn-primary" data-action="modal-close">הבנתי</button></div>');
      return;
    }
    toast('ההתקנה זמינה מתפריט הדפדפן', '');
  }
  function initPwa() {
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pwa.prompt = e; refreshInstallUI(); });
    window.addEventListener('appinstalled', function () { pwa.prompt = null; toast('האפליקציה הותקנה', 'ok'); refreshInstallUI(); });
    if (isStandalone()) document.documentElement.classList.add('standalone');
    refreshInstallUI();
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      setInterval(function () { reg.update().catch(function () {}); }, 60 * 60 * 1000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) { var b = $('update-bar'); if (b) b.hidden = false; }
      hadController = true;
    });
  }
  function waitForGis(cb, tries) {
    tries = tries || 0;
    if (window.google && google.accounts && google.accounts.oauth2) return cb();
    if (tries > 100) { toast('לא ניתן לטעון את שירות ההתחברות של Google. בדוק את החיבור לאינטרנט.', 'err'); showLogin(); return; }
    setTimeout(function () { waitForGis(cb, tries + 1); }, 100);
  }
  function boot() {
    if (!C) { document.body.innerHTML = '<p style="padding:24px">קובץ calc.js חסר.</p>'; return; }
    if (!CFG.CLIENT_ID || /PASTE_YOUR_CLIENT_ID/.test(CFG.CLIENT_ID)) { show('screen-config'); return; }
    captureRef();
    initPwa();
    $('modal').addEventListener('cancel', function (ev) { if (form && form.kind === 'terms') ev.preventDefault(); });
    $('modal').addEventListener('close', markAlertsSeen); // כל סגירה של חלון ההתראות = נראו
    $('btn-retry').addEventListener('click', function () { location.reload(); });
    if (navigator.onLine === false) { show('screen-offline'); window.addEventListener('online', function () { location.reload(); }, { once: true }); return; }
    buildNav();
    window.addEventListener('hashchange', route);
    document.addEventListener('pointerdown', maybeRenewOnGesture, true);
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-action]');
      if (b && !b.disabled) { e.preventDefault(); onAction(b.getAttribute('data-action'), b); }
    });
    document.addEventListener('input', onInput);
    document.addEventListener('change', onInput);
    window.addEventListener('offline', function () { setSync('err', 'אין חיבור'); toast('החיבור לאינטרנט נותק', 'err'); });
    window.addEventListener('online', function () { setSync('', 'מחובר'); });

    $('btn-login').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      var force = !!storeGet('forceSelect');
      $('login-err').hidden = true;
      if (!termsOkHere()) {
        if (!$('terms-ok').checked) { var lb = $('login-err'); lb.innerHTML = 'כדי להמשיך יש לסמן שקראת ואישרת את מדיניות הפרטיות ותנאי השימוש.'; lb.hidden = false; btn.disabled = false; return; }
        storeSet('terms', TERMS_VERSION); storeSet('termsAt', nowIso());
      }
      requestToken(force).then(function () { storeSet('forceSelect', null); return afterAuth(); }).catch(handleError).then(function () { btn.disabled = false; });
    });
    $('btn-create').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      loading('יוצר את התיקייה והגיליון ב-Drive…');
      createProject().then(function (proj) {
        toast('הפרויקט נוצר ב-Google Drive שלך', 'ok');
        return openProject(proj, true);
      }).catch(handleError).then(function () { btn.disabled = false; });
    });

    loading('טוען…');
    waitForGis(function () {
      initGis();
      if (restoreToken()) afterAuth(); else showLogin();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
