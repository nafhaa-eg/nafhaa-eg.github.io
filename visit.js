/* Anonymous visit counter: adds 1 to today's totals in the back office. No cookies, no names, no IP stored, nothing about who visited.
   The browser only remembers the date of its last visit, so one person counts once a day. Opening any page with ?preview=1 turns counting off for that browser. */
(function () {
  const EXEC = 'https://script.google.com/macros/s/AKfycbxf6WTsg0-feYMjeIARWl6_lrbY4vr7I6iPBCItaECKo_Pxg0ruJxVpzhKI7uyEqALf0w/exec', q = new URLSearchParams(location.search);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  if (q.get('preview') === '1') set('nf-owner', '1');
  const off = get('nf-owner') || navigator.webdriver || /^(localhost|127\.)/.test(location.hostname);
  const send = o => { if (off) return; try { navigator.sendBeacon(EXEC, JSON.stringify(Object.assign({ type: 'visit' }, o))); } catch (e) {} };
  window.nfEvent = e => send({ e });
  window.nfVisit = p => setTimeout(() => {   // the short wait skips pages that only redirect
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), fromQuiz = /^nafha/.test(q.get('utm_source') || ''), fresh = get('nf-day') !== day && !fromQuiz;
    set('nf-day', day);
    send({ p, n: fresh ? 1 : 0, ig: /inst|ista/i.test((q.get('utm_source') || '') + document.referrer + navigator.userAgent) ? 1 : 0 });
  }, 1500);
})();
