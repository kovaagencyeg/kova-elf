/* KOVA Elf Academy: shared helpers for the player and staff pages */
var ELFUI = (function () {
  var API = window.ELF_API || '';
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Preview mode: no backend set, so the rules run inside the browser with sample settings */
  function mockStore() {
    var db = load('elf_demo_db', { players: {}, att: {}, log: [] });
    function w() { save('elf_demo_db', db); }
    return {
      settings: function () { return { staffPassword: 'demo', blnkPin: '1111', kovaPin: '2222' }; },
      all: function () { return Object.keys(db.players).map(function (k) { return JSON.parse(JSON.stringify(db.players[k])); }); },
      get: function (id) { return db.players[id] ? JSON.parse(JSON.stringify(db.players[id])) : null; },
      put: function (p) { db.players[p.id] = JSON.parse(JSON.stringify(p)); w(); },
      log: function (p, e) { db.log.push([new Date().toISOString(), p.id, e]); w(); },
      attempts: function (k) { return db.att[k] || null; },
      setAttempts: function (k, a) { db.att[k] = a; w(); }
    };
  }
  function call(body) {
    if (!API) {
      return new Promise(function (res) {
        setTimeout(function () {
          var d = new Date();
          res(window.ELF.api(mockStore(), body, { ms: d.getTime(), text: d.toLocaleString('en-GB', { timeZone: 'Africa/Cairo' }).replace(',', '') }));
        }, 250);
      });
    }
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: 'offline', message: 'No connection. Check your internet and try again.' }; });
  }

  var DEFS = '<defs><linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D774"/><stop offset=".55" stop-color="#E2A93B"/><stop offset="1" stop-color="#B07A1C"/></linearGradient>' +
    '<linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8574A"/><stop offset=".6" stop-color="#C8372D"/><stop offset="1" stop-color="#8E2119"/></linearGradient>' +
    '<linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D9A69"/><stop offset="1" stop-color="#1F5A3D"/></linearGradient></defs>';
  function starPts(R, r) { var p = []; for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r : R; p.push((q * Math.cos(a)).toFixed(1) + ',' + (q * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function icon(kind, size) {
    var g = {
      star: '<polygon points="' + starPts(22, 9.5) + '" fill="url(#gS)" stroke="#A8761A" stroke-width="1.2" stroke-linejoin="round"/>',
      bell: '<path d="M-17 12 Q-17 -15 0 -17 Q17 -15 17 12 L22 18 H-22 Z" fill="url(#gB)"/><circle cx="0" cy="22" r="5" fill="url(#gS)"/>',
      gift: '<rect x="-18" y="-10" width="36" height="30" rx="3" fill="url(#gG)"/><rect x="-20" y="-17" width="40" height="9" rx="2" fill="#2E7A52"/><rect x="-3.5" y="-17" width="7" height="37" fill="url(#gS)"/>',
      heart: '<path d="M0 18 C-26 0 -16 -20 0 -8 C16 -20 26 0 0 18 Z" fill="url(#gB)"/>',
      circle: '<circle r="18" fill="url(#gS)" stroke="#A8761A" stroke-width="1.2"/>'
    }[kind] || '';
    return '<svg viewBox="-26 -26 52 52" width="' + (size || 44) + '" height="' + (size || 44) + '" aria-hidden="true">' + DEFS + g + '</svg>';
  }
  return { API: API, call: call, load: load, save: save, esc: esc, icon: icon, preview: !API };
})();
