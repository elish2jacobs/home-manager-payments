/* Home Manager Payments — מצב הדגמה (index.html?demo=1)
 * מדמה את Google (התחברות, Drive, Sheets) בזיכרון בלבד. שום דבר לא יוצא מהדפדפן ושום דבר לא נשמר:
 * רענון הדף מחזיר את פרויקט הדוגמה למצב ההתחלתי. נטען רק במצב הדגמה. */
(function () {
  'use strict';
  var SEED = window.__HM_SEED, CBS = window.__HM_CBS;
  var DEMO_LINK = 'https://example.invalid/hm-demo-file';
  var sheets = JSON.parse(JSON.stringify(SEED.sheets));
  var files = JSON.parse(JSON.stringify(SEED.files));
  var nid = 1000;
  // קישורי Drive בנתוני הדוגמה → קישור הדגמה
  (sheets.Documents || []).forEach(function (r, i) { if (i > 0 && r[7]) r[7] = DEMO_LINK; });
  Object.keys(files).forEach(function (k) { files[k].webViewLink = DEMO_LINK; });

  window.HM_CONFIG = { CLIENT_ID: 'demo.apps.googleusercontent.com', LOG_URL: '', CONTACT_EMAIL: '' };
  try {
    sessionStorage.setItem('hmp.token', JSON.stringify({ v: 'demo', exp: Date.now() + 12 * 3600 * 1000 }));
    sessionStorage.setItem('hmp.logged', 'demo@example.com');
  } catch (e) { /* ignore */ }

  window.google = { accounts: { oauth2: {
    initTokenClient: function (o) { return { requestAccessToken: function () { setTimeout(function () { o.callback({ access_token: 'demo', expires_in: 43200, scope: 'https://www.googleapis.com/auth/drive.file openid' }); }, 30); } }; },
    hasGrantedAllScopes: function () { return true; },
    revoke: function (t, cb) { if (cb) cb(); }
  } } };

  function json(o, st) { return Promise.resolve(new Response(JSON.stringify(o), { status: st || 200, headers: { 'Content-Type': 'application/json' } })); }
  function colRow(a1) { var m = /^([A-Z]+)(\d+)/.exec(a1); return m ? +m[2] - 1 : 0; }
  function setRange(rng, vals) {
    var m = /^'?(\w+)'?!([A-Z]+\d+)/.exec(rng); if (!m) return;
    var rows = sheets[m[1]] = sheets[m[1]] || [], row = colRow(m[2]);
    vals.forEach(function (v, i) { while (rows.length <= row + i) rows.push([]); rows[row + i] = v; });
  }
  function bodyText(b) {
    if (b == null) return Promise.resolve('');
    if (typeof b === 'string') return Promise.resolve(b);
    if (b instanceof Blob) return b.slice(0, 4096).text();
    return Promise.resolve('');
  }
  function handle(url, opts) {
    var m = (opts.method || 'GET').toUpperCase();
    if (/data\/index\.json/.test(url)) return CBS ? json(CBS) : null; // בלי מדד מוטמע — המדד האמיתי מהאתר
    if (/oauth2\/v3\/userinfo/.test(url)) return json({ email: 'demo@example.com', name: 'משתמש הדגמה', given_name: 'משתמש הדגמה' });
    if (/script\.google\.com/.test(url)) return Promise.resolve(new Response('ok'));
    if (/upload\/drive\/v3\/files/.test(url)) {
      return bodyText(opts.body).then(function (t) {
        var nm = /"name":"(.*?)"/.exec(t), mt = (opts.body && opts.body.type) || '';
        var fid = 'demo' + (++nid);
        var mime = /image\//.test(t) ? 'image/jpeg' : 'application/pdf';
        return json({ id: fid, name: nm ? JSON.parse('"' + nm[1] + '"') : 'קובץ', webViewLink: DEMO_LINK, mimeType: mime, size: String((opts.body && opts.body.size) || 0) });
      });
    }
    if (/\/drive\/v3\/files\//.test(url) && m === 'PATCH') return json({ id: 'x' });
    if (/\/drive\/v3\/files/.test(url)) {
      if (m === 'POST') {
        var b = JSON.parse(opts.body), fid = 'f' + (++nid);
        b.id = fid; b.webViewLink = DEMO_LINK; files[fid] = b; return json(b);
      }
      var q = new URL(url).searchParams.get('q') || '';
      var role = (/value='(\w+)'/.exec(q) || [])[1], pm = /'(\w+)' in parents/.exec(q);
      return json({ files: Object.keys(files).map(function (k) { return files[k]; }).filter(function (f) {
        return (f.appProperties || {}).hmRole === role && (!pm || (f.parents || []).indexOf(pm[1]) >= 0);
      }) });
    }
    if (/sheets\.googleapis\.com/.test(url)) {
      if (/fields=sheets\.properties$/.test(url)) return json({ sheets: Object.keys(sheets).map(function (t, i) { return { properties: { sheetId: i, title: t } }; }) });
      if (/:batchUpdate/.test(url) && !/\/values/.test(url)) {
        JSON.parse(opts.body).requests.forEach(function (r) {
          if (r.deleteDimension) { var rg = r.deleteDimension.range, t = Object.keys(sheets)[rg.sheetId]; sheets[t].splice(rg.startIndex, rg.endIndex - rg.startIndex); }
          else { var p = (r.updateSheetProperties || r.addSheet || {}).properties; if (p && !sheets[p.title]) sheets[p.title] = []; }
        });
        return json({});
      }
      if (/values:batchUpdate/.test(url)) { JSON.parse(opts.body).data.forEach(function (d) { setRange(d.range, d.values); }); return json({}); }
      var path = decodeURIComponent(url.split('/values/')[1].split('?')[0]);
      var name = (/^'?(\w+)'?/.exec(path) || [])[1];
      sheets[name] = sheets[name] || [];
      if (/:clear$/.test(path)) { sheets[name] = sheets[name].slice(0, 1); return json({}); }
      if (/:append$/.test(path)) { Array.prototype.push.apply(sheets[name], JSON.parse(opts.body).values); return json({}); }
      if (m === 'PUT') { setRange(path, JSON.parse(opts.body).values); return json({}); }
      return json({ values: sheets[name] });
    }
    return null;
  }
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, opts) {
    var url = typeof input === 'string' ? input : input.url;
    opts = opts || {};
    var r = null;
    try { r = handle(url, opts); } catch (e) { r = json({ error: String(e) }, 500); }
    return r || realFetch(input, opts);
  };

  // ---------- ממשק ההדגמה ----------
  function demoToast(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.className = 'toast'; t.hidden = false;
    clearTimeout(demoToast._t); demoToast._t = setTimeout(function () { t.hidden = true; }, 2800);
  }
  var BLOCK = {
    logout: 'בהדגמה אין התנתקות. ליציאה לחצו "התחל פרויקט אמיתי", ולחזרה לנתוני הדוגמה — "התחלה מחדש".',
    revoke: 'בהדגמה אין חיבור אמיתי ל-Google.',
    feedback: 'בהדגמה שליחת משוב לא פעילה. באפליקציה עצמה המשוב נשלח ישירות למפתח.',
    install: 'התקנה זמינה באפליקציה האמיתית, לא בהדגמה.'
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]');
    if (b && BLOCK[b.getAttribute('data-action')]) { e.preventDefault(); e.stopImmediatePropagation(); demoToast(BLOCK[b.getAttribute('data-action')]); return; }
    var a = e.target.closest('a[href]');
    if (a && /example\.invalid|drive\.google\.com|docs\.google\.com|^https:\/\/drive\//.test(a.href)) {
      e.preventDefault(); e.stopImmediatePropagation();
      demoToast('בהדגמה הקבצים לא נשמרים ב-Drive, ולכן לא נפתחים. באפליקציה הקישור פותח את הקובץ ב-Google Drive שלך.');
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.className = 'demo-bar';
    bar.innerHTML = '<span><b>מצב הדגמה</b> · נתונים לדוגמה. אפשר לנסות הכול, ושום דבר לא נשמר.</span>' +
      '<span class="demo-bar-btns"><button type="button" class="btn btn-sm btn-secondary" id="demo-reset">התחלה מחדש</button>' +
      '<button type="button" class="btn btn-sm btn-primary" id="demo-real">התחל פרויקט אמיתי</button></span>';
    var content = document.querySelector('#screen-app .content');
    if (content) content.insertBefore(bar, content.firstChild);
    document.getElementById('demo-reset').addEventListener('click', function () { location.hash = '#/dashboard'; location.reload(); });
    // יציאה מההדגמה: מוחקים את החיבור המדומה ועוברים למסך הכניסה האמיתי
    document.getElementById('demo-real').addEventListener('click', function () {
      try { sessionStorage.removeItem('hmp.token'); sessionStorage.removeItem('hmp.logged'); } catch (e) { /* ignore */ }
      location.href = location.pathname;
    });
  });
})();
