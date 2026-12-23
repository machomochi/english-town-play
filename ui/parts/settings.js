/* The settings screen: window.SettingsScreen.open() -> a promise, 'next' when "Start now" (the next day) was pressed.
   Three tabs so she only meets what is hers: Game (help language, sound, the next day), My save (move it, load it,
   erase it) and Helper (the AI conversation and the mic log, for Daniel). Styles: ui/parts/settings.css. */
(function () {
  'use strict';
  var SAVE = 'englishtown.save.v1';
  function $(id) { return document.getElementById(id); }

  function open() {
    var UI = window.UI, ET = window.ET, S = ET.S();
    return new Promise(function (res) {
      UI.open(true); $('box').classList.add('set'); UI.head('Settings');
      var body = UI.el('div', '', 'set-body'), rail = UI.el('div', '', 'set-tabs', body), hold = UI.el('div', '', 'set-panes', body), tabs = [];
      function pane(id, icon, name) {
        var b = UI.el('button', '', 'set-tab', rail), p = UI.el('div', '', 'set-pane', hold); b.dataset.tab = id;
        if (window.Icons) { b.appendChild(Icons.el(icon, 2)); } UI.el('span', name, '', b);
        var t = { b: b, p: p }; tabs.push(t); b.onclick = function () { pick(t); }; return p;
      }
      function pick(t) { tabs.forEach(function (x) { x.b.classList.toggle('on', x === t); x.p.classList.toggle('on', x === t); }); }
      // one setting: its icon and name on the left, a small note under it, its buttons on the right
      function row(p, icon, name, note) {
        var r = UI.el('div', '', 'set-row', p), i = UI.el('span', '', 'set-ic', r); if (window.Icons) { i.appendChild(Icons.el(icon, 2)); }
        var t = UI.el('div', '', 'set-t', r); UI.el('b', name, '', t); if (note) { UI.el('span', note, 'set-note', t); }
        return UI.el('div', '', 'set-c', r);
      }
      function on(b, yes) { b.classList.toggle('on', yes); b.setAttribute('aria-pressed', yes ? 'true' : 'false'); }

      /* ---------- Game ---------- */
      var g = pane('game', 'gear', 'Game');
      if (window.HelpLang) {
        var hl = row(g, 'book', 'Help language', 'The small line under what people say.');
        var lb = HelpLang.LANGS.map(function (l) {
          var b = UI.el('button', l.name, '', hl); if (l.id === 'zh') { b.lang = 'zh-Hans'; } on(b, HelpLang.lang() === l.id);
          b.onclick = function () { HelpLang.set(l.id); S.lang = l.id; ET.save(); lb.forEach(function (x) { on(x, x === b); }); }; return b;
        });
      }
      var sc = row(g, 'speaker', 'Sound', 'Voices and music.');
      var snd = UI.el('button', '', '', sc); snd.id = 'set-snd';
      function sound() { snd.textContent = Snd.muted ? 'Off' : 'On'; on(snd, !Snd.muted); }
      sound(); snd.onclick = function () { $('b-snd').click(); sound(); };
      var nd = UI.el('button', 'Start now', '', row(g, 'sun', 'Next day', 'It opens by itself tomorrow, after the nap.')); nd.id = 'next-day';
      nd.disabled = !(S.phase === 'asleep' && !S.finished); nd.onclick = function () { S.napDate = ''; ET.save(); res('next'); };

      /* ---------- My save ---------- */
      var v = pane('save', 'note', 'My save');
      // her game to another browser: WeChat, Safari and the Home Screen app each keep their own (ui/parts/movesave.js; break test 2, A3)
      if (window.MoveSave) {
        var cp = UI.el('button', 'Copy my save', '', row(v, 'phone', 'Move to another phone', 'Copy the code here.')); cp.id = 'save-copy';
        var ld = UI.el('button', 'Load a save', '', row(v, 'back', 'Bring a game here', 'Paste the code here.')); ld.id = 'save-load';
        cp.onclick = function () { MoveSave.panel(v, 'copy'); }; ld.onclick = function () { MoveSave.panel(v, 'load'); };
      }
      // erasing takes a second, deliberate tap 1.5 to 8 s after the first (break test, 18 Dec: two taps 0.7 s apart wiped day 9)
      var armed = 0, rs = UI.el('button', 'Erase the saved game', 'set-erase', row(v, 'cross', 'Start again', 'Everything goes back to day 1.'));
      rs.onclick = function () {
        var n = performance.now(); if (!armed || n - armed > 8000) { armed = n; rs.textContent = 'Erase everything?'; return; } if (n - armed < 1500) { return; }
        localStorage.removeItem(SAVE); var go = function () { location.reload(); };
        (window.SaveCopy ? SaveCopy.erase() : Promise.resolve()).then(go, go);
      };

      /* ---------- Helper ---------- */
      var a = pane('helper', 'phone', 'Helper'), s = AI.load(), f = UI.el('div', '', 'set-form', a);
      function field(name, tag, val, id, type) {
        var l = UI.el('label', name, '', f), e = document.createElement(tag); if (type) { e.type = type; } if (val != null) { e.value = val; }
        e.id = id; l.appendChild(e); e.onkeydown = function (ev) { ev.stopPropagation(); }; return e;
      }
      var sel = field('AI conversation', 'select', null, 'ai-provider');
      Object.keys(CONFIG.providers).forEach(function (id) { UI.el('option', CONFIG.providers[id].label, '', sel).value = id; }); sel.value = s.provider;
      var model = field('Model name', 'input', s.model, 'ai-model'), url = field('Address (base URL)', 'input', s.baseUrl, 'ai-url'), key = field('API key (saved only on this device)', 'input', s.key, 'ai-key', 'password');
      sel.onchange = function () { var p = CONFIG.providers[sel.value]; url.value = p.baseUrl || ''; model.value = p.model || ''; };
      function keep() { AI.save({ provider: sel.value, baseUrl: url.value.trim(), model: model.value.trim(), key: key.value.trim() }); }
      var acts = UI.el('div', '', 'set-acts', a), out = UI.el('div', '', 'fb', a);
      UI.el('button', 'Save', '', acts).onclick = function () { keep(); out.textContent = 'Saved.'; };
      UI.el('button', 'Test the AI', '', acts).onclick = async function () { keep(); out.textContent = 'Testing...'; out.textContent = await AI.test(); };
      // the mic diary (ui/parts/hear.js): what the mic heard on this device, to paste into the project
      if (window.Hear && Hear.log) {
        UI.el('button', 'Copy mic log', '', acts).onclick = function () {
          var t = Hear.log(), n = t.split('\n').length - 4;
          (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { out.textContent = 'Mic log copied (' + Math.max(0, n) + ' tries).'; },
            function () { out.textContent = ''; var x = UI.el('textarea', '', '', out); x.value = t; x.rows = 4; x.select(); });
        };
      }
      UI.el('div', 'With the AI off, shop people use built-in replies and no internet is needed.', 'set-note', a);

      pick(tabs[0]);
      var c = UI.el('div', '', 'center'), x = UI.el('button', 'OK', '', c); x.dataset.go = 1; x.onclick = function () { res(); };
      UI.onKey = function (k) { if (k === 'escape' || k === 'e') { res(); return true; } };
    });
  }
  window.SettingsScreen = { open: open };
})();
