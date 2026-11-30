/* Home Manager Payments — מונה ביקורים אנונימי
 * נספר ביקור אחד לכל דף, לכל דפדפן, לכל יום. נשלחים רק: סוג הדף וסוג המכשיר.
 * לא נשלחים מייל, שם, מזהה או תוכן. דורש LOG_URL ב-config.js.
 * שימוש: <script src="visit.js" data-page="promo"></script>  או  HMVisit('app')
 */
(function () {
  'use strict';
  var PAGES = { promo: 1, about: 1, app: 1, demo: 1 };
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  window.HMVisit = function (page) {
    try {
      var url = (window.HM_CONFIG || {}).LOG_URL;
      if (!PAGES[page] || !url || !/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) return;
      var key = 'hmp.visit.' + page, day = today();
      if (localStorage.getItem(key) === day) return;
      localStorage.setItem(key, day);
      var mobile = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
      fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, keepalive: true,
        body: JSON.stringify({ event: 'visit', page: page, device: (mobile ? 'נייד' : 'מחשב') + (standalone ? ' · אפליקציה' : '') }) }).catch(function () {});
    } catch (e) { /* ignore */ }
  };
  var me = document.currentScript, pg = me && me.getAttribute('data-page');
  if (pg) window.HMVisit(pg);
})();
