/* Regletas: práctica adaptativa. JavaScript ES5 a propósito (iPad antiguo). */
(function () {
  'use strict';

  var COL = ['', '#ffffff', '#d8322c', '#8cc63f', '#ee7fae', '#f9d31c', '#14733a', '#262626', '#8a5130', '#1f62b5', '#f08a24'];
  var NAME = ['', 'blanca', 'roja', 'verde clara', 'rosa', 'amarilla', 'verde oscura', 'negra', 'marrón', 'azul', 'naranja'];
  var DARK = { 2: 1, 6: 1, 7: 1, 8: 1, 9: 1 };
  var STICKERS = ['🚀', '🐶', '🐱', '🐼', '🐸', '🐵', '🐰', '🐯', '🐙', '🐬', '🐳', '🐧', '🐢', '🐝', '🐞', '🐘', '🐨', '🐷', '🚂', '🚒', '🚁', '🎈', '🌈', '⭐'];
  var PRAISE = ['¡Muy bien!', '¡Eso es!', '¡Genial!', '¡Lo tienes!'];

  /* ---------- Niveles ---------- */
  var LEVELS = [
    { t: 'Conocer las regletas del 1 al 5', k: 'find', lo: 1, hi: 5 },
    { t: 'La escalera hasta el 5', k: 'stair', lo: 1, hi: 5 },
    { t: 'Conocer las regletas del 1 al 10', k: 'find', lo: 1, hi: 10 },
    { t: 'La escalera hasta el 10', k: 'stair', lo: 1, hi: 10 },
    { t: 'Hacer trenes hasta el 5', k: 'train', lo: 3, hi: 5 },
    { t: 'La regleta que falta, hasta el 5', k: 'miss', lo: 3, hi: 5, gap: 1 },
    { t: 'La regleta que falta, hasta el 7 (sin ver el hueco)', k: 'miss', lo: 5, hi: 7 },
    { t: 'Hacer trenes hasta el 10', k: 'train', lo: 6, hi: 10 },
    { t: 'Los amigos del 10', k: 'miss', lo: 10, hi: 10, gap: 1 },
    { t: 'Los amigos del 10 (sin ver el hueco)', k: 'miss', lo: 10, hi: 10 },
    { t: 'Sumar con regletas', k: 'add', lo: 4, hi: 10 },
    { t: 'Restar con regletas', k: 'sub', lo: 4, hi: 10 },
    { t: 'Sumar solo con números', k: 'add', lo: 4, hi: 10, bare: 1 },
    { t: 'Restar solo con números', k: 'sub', lo: 4, hi: 10, bare: 1 }
  ];
  var REAL = {
    find: 'Cierra los ojos, coge una regleta y adivina cuál es tocándola.',
    stair: 'Haz una escalera con las regletas, de la más corta a la más larga.',
    train: 'Coge la regleta amarilla. ¿Cuántos trenes distintos miden lo mismo?',
    miss: 'Coge la regleta naranja y busca dos regletas que juntas midan igual.',
    add: 'Pon dos regletas en fila. ¿Qué regleta mide lo mismo que las dos juntas?',
    sub: 'Pon una regleta corta encima de una larga. ¿Qué regleta tapa lo que falta?'
  };

  function pool(li) {
    var L = LEVELS[li], out = [], t, a, pre;
    for (t = L.lo; t <= L.hi; t++) {
      if (L.k === 'find') out.push({ key: 'f:' + t, t: t });
      else if (L.k === 'stair') out.push({ key: 's' + L.hi + ':' + t, t: t });
      else if (L.k === 'train') out.push({ key: 't:' + t, t: t });
      else {
        pre = L.k === 'miss' ? 'm' : L.k === 'add' ? (L.bare ? 'A' : 'a') : (L.bare ? 'R' : 'r');
        for (a = 1; a < t; a++) out.push({ key: pre + ':' + t + ',' + a, t: t, a: a, b: t - a });
      }
    }
    for (a = 0; a < out.length; a++) { out[a].li = li; out[a].k = L.k; }
    return out;
  }
  function label(key) {
    var p = key.split(':'), n = p[1].split(','), t = +n[0], a = +n[1];
    switch (p[0]) {
      case 'f': return 'la regleta del ' + t;
      case 't': return 'trenes del ' + t;
      case 'm': return a + ' + ? = ' + t;
      case 'a': return a + ' + ' + (t - a);
      case 'A': return a + ' + ' + (t - a) + ' (solo números)';
      case 'r': return t + ' − ' + a;
      case 'R': return t + ' − ' + a + ' (solo números)';
      default: return 'el ' + t + ' en la escalera';
    }
  }

  /* ---------- Datos guardados: solo en este aparato ---------- */
  var KEY = 'regletas-v1', S;
  function fresh() {
    return { name: '', level: 0, top: 0, placing: true, streak: 0, miss: 0, hist: [], items: {}, q: 0, sessions: [], stickers: 0, set: { voice: 1, labels: 1, per: 10 } };
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || !S.set || !S.items) S = fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- Motor adaptativo ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  var lastKey = '';

  function weighted(list) {
    var i, sum = 0, w = [], it;
    for (i = 0; i < list.length; i++) {
      it = S.items[list[i].key];
      w[i] = list[i].key === lastKey ? 0 : 6 / (1 + (it ? it.b : 0));
      sum += w[i];
    }
    var r = Math.random() * sum;
    for (i = 0; i < list.length; i++) { r -= w[i]; if (r < 0 && w[i]) return list[i]; }
    return list[0];
  }
  function pick() {
    var i, j, p, it, due = [], old = [];
    for (i = 0; i <= S.level; i++) {
      p = pool(i);
      for (j = 0; j < p.length; j++) {
        it = S.items[p[j].key];
        if (!it || p[j].key === lastKey) continue;
        if (it.due && it.due <= S.q) due.push(p[j]);
        else if (i < S.level && it.b < 4) old.push(p[j]);
      }
    }
    var q;
    if (due.length) q = due[rnd(due.length)];                       // lo que falló, vuelve
    else if (old.length && Math.random() < 0.2) q = weighted(old);  // repaso
    else q = weighted(pool(S.level));
    lastKey = q.key;
    return q;
  }
  /* score: 1 a la primera, 0.7 a la primera pero muy despacio, 0 con ayuda */
  function record(q, score) {
    var it = S.items[q.key] || (S.items[q.key] = { b: 0, n: 0, ok: 0, due: 0 });
    S.q++; it.n++;
    if (score > 0) { it.ok++; it.b = Math.min(5, it.b + 1); it.due = 0; }
    else { it.b = Math.max(0, it.b - 2); it.due = S.q + 3; }
    if (q.li === S.level) {
      if (S.placing) {
        if (score > 0) { S.streak++; S.miss = 0; if (S.streak >= 3) move(1); }
        else { S.streak = 0; S.miss++; if (S.miss >= 2) { S.placing = false; S.hist = []; } }
      } else {
        S.hist.push(score);
        if (S.hist.length > 8) S.hist.shift();
        var i, sum = 0, n = S.hist.length, last5 = 0, bad = 0;
        for (i = 0; i < n; i++) sum += S.hist[i];
        for (i = Math.max(0, n - 5); i < n; i++) last5 += S.hist[i];
        for (i = Math.max(0, n - 4); i < n; i++) if (!S.hist[i]) bad++;
        if ((n >= 5 && last5 === 5) || (n === 8 && sum >= 6.7)) move(1);
        else if (bad >= 3) move(-1);
      }
    }
    save();
  }
  function move(d) {
    var to = Math.max(0, Math.min(LEVELS.length - 1, S.level + d));
    if (to === S.level && d > 0) S.placing = false;
    S.level = to; S.top = Math.max(S.top, to); S.hist = []; S.streak = 0; S.miss = 0;
  }

  /* ---------- Voz y sonidos ---------- */
  var utter, actx;
  function say(text, queue) {
    if (!S.set.voice || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      if (!queue && speechSynthesis.speaking) speechSynthesis.cancel();
      utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES'; utter.rate = 0.9;
      var v = speechSynthesis.getVoices() || [], i;
      for (i = 0; i < v.length; i++) if (/^es[-_]ES/i.test(v[i].lang)) { utter.voice = v[i]; break; }
      speechSynthesis.speak(utter);
    } catch (e) {}
  }
  function tone(f, at, d) {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!actx) actx = new A();
      if (actx.state === 'suspended' && actx.resume) actx.resume();
      var o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + at;
      o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.12, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
      o.start(s); o.stop(s + d);
    } catch (e) {}
  }
  function ding() { tone(523, 0, 0.15); tone(659, 0.1, 0.15); tone(784, 0.2, 0.3); }
  function tock() { tone(330, 0, 0.12); }

  /* ---------- Ayudas de pantalla ---------- */
  var app = document.getElementById('app'), run = 0;
  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.appendChild(document.createTextNode(text));
    if (parent) parent.appendChild(e);
    return e;
  }
  function clear() { run++; app.innerHTML = ''; app.scrollTop = 0; }
  function later(fn, ms) { var r = run; setTimeout(function () { if (r === run) fn(); }, ms); }
  function rod(v, u, h, o) {
    o = o || {};
    var e = el(o.tap ? 'button' : 'div', 'rod' + (DARK[v] ? ' dark' : ''));
    e.style.width = v * u + 'px'; e.style.height = h + 'px'; e.style.lineHeight = h + 'px';
    e.style.fontSize = Math.round(Math.min(h, u) * 0.6) + 'px';
    e.style.background = COL[v]; e.style.color = DARK[v] ? '#fff' : '#3a2e25';
    e.setAttribute('aria-label', 'regleta ' + NAME[v]);
    e.setAttribute('data-v', v);
    if (o.seg) segs(e, v, u);
    if (o.num) el('span', '', v, e);
    return e;
  }
  function segs(e, v, u) {
    for (var i = 1; i < v; i++) { var s = el('i', 'seg', null, e); s.style.left = i * u - 1 + 'px'; }
  }
  function hole(w, h, ball) {
    var e = el('div', 'hole' + (ball ? ' ball' : ''), '?');
    e.style.width = w + 'px'; e.style.height = h + 'px';
    e.style.lineHeight = h - 6 + 'px'; e.style.fontSize = Math.round(h * 0.6) + 'px';
    return e;
  }
  function unit(rows) {
    return Math.max(18, Math.min(Math.floor((window.innerWidth - 60) / 11), Math.floor((window.innerHeight - 190) / rows * 0.75), 60));
  }
  function bar(onBack) {
    var b = el('div', 'bar', null, app);
    var x = el('button', 'round left', '✕', b); x.setAttribute('aria-label', 'Volver'); x.onclick = onBack;
    return b;
  }

  /* ---------- Inicio ---------- */
  function home() {
    clear();
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    var b = el('div', 'bar', null, app);
    var g = el('button', 'small right', 'Mayores', b); g.onclick = gate;
    var h = el('div', 'home', null, app), i;
    var l = el('div', 'lane', null, h), u = Math.min(30, Math.floor((window.innerWidth - 60) / 10));
    for (i = 1; i <= 5; i++) el('div', 'line', null, l).appendChild(rod(i * 2, u, 24));
    el('h1', '', S.name ? '¡Hola, ' + S.name + '!' : '¡Hola!', h);
    var done = playedOn(new Date()), w = el('div', 'week', null, h), day = new Date(), names = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], wd = (day.getDay() + 6) % 7, c;
    for (i = 0; i < 7; i++) {
      c = new Date(day.getFullYear(), day.getMonth(), day.getDate() - wd + i);
      el('span', 'day' + (playedOn(c) ? ' done' : '') + (i === wd ? ' today' : ''), names[i], w);
    }
    if (done) el('div', 'tip', '¡La tarea de hoy está hecha!', h);
    el('button', 'big', done ? 'Jugar más' : 'La tarea de hoy', h).onclick = session;
    el('button', 'big alt', 'Construir', h).onclick = free;
    if (S.stickers) {
      var t = '', n = Math.min(S.stickers, 48);
      for (i = S.stickers - n; i < S.stickers; i++) t += STICKERS[i % STICKERS.length];
      el('div', 'stickers', t, h);
    }
  }

  function playedOn(d) {
    for (var i = 0; i < S.sessions.length; i++) if (new Date(S.sessions[i].d).toDateString() === d.toDateString()) return true;
    return false;
  }

  /* ---------- Partida ---------- */
  var ses, cur;
  function session() {
    ses = { i: 0, ok: 0, d: new Date().getTime(), top: S.top };
    say(S.name ? '¡Vamos, ' + S.name + '!' : '¡Vamos allá!');
    ask();
  }
  function ask(same) {
    clear();
    var q = same || pick(), L = LEVELS[q.li], i;
    var b = bar(home), d = el('div', 'dots', null, b);
    for (i = 0; i < S.set.per; i++) el('span', 'dot' + (i < ses.i ? ' on' : ''), null, d);
    var again = el('button', 'round right', '🔊', b); again.setAttribute('aria-label', 'Repetir la pregunta');
    var text = {
      find: '¿Cuál es la regleta del ' + q.t + '?',
      stair: '¿Qué regleta falta en la escalera?',
      train: 'Haz un tren tan largo como la regleta ' + NAME[q.t],
      miss: '¿Qué regleta falta para llegar al ' + q.t + '?',
      add: '¿Cuánto es ' + q.a + ' más ' + q.b + '?',
      sub: '¿Cuánto es ' + q.t + ' menos ' + q.a + '?'
    }[q.k];
    el('div', 'ask', text, app);
    cur = { q: q, L: L, text: text, wrong: 0, lock: false, at: new Date().getTime(), tip: el('div', 'tip', '', app), stage: el('div', 'stage', null, app), opts: el('div', 'opts', null, app) };
    again.onclick = function () { say(cur.text); };
    ({ find: qFind, stair: qStair, train: qTrain, miss: qMiss, add: qNum, sub: qNum })[q.k]();
    say(text, true);
  }
  function tip(t, quiet) { cur.tip.innerHTML = ''; cur.tip.appendChild(document.createTextNode(t)); if (!quiet) say(t); }

  function win(fact) {
    cur.lock = true;
    var slow = cur.q.k !== 'train' && new Date().getTime() - cur.at > 25000;
    var clean = cur.wrong === 0;
    record(cur.q, clean ? (slow ? 0.7 : 1) : 0);
    ses.i++; if (clean) ses.ok++;
    ding();
    tip((clean ? PRAISE[rnd(PRAISE.length)] + ' ' : '') + fact);
    later(function () { if (ses.i >= S.set.per) finish(); else ask(); }, 2400);
  }
  /* Opciones: 1.er fallo, pista; 2.º fallo, se enseña la buena y la toca él. */
  function choices(vals, answer, make, onWrong, onHelp, onRight, fact) {
    var i, btns = [];
    function add(v) {
      var e = make(v); btns.push(e); cur.opts.appendChild(e);
      e.onclick = function () {
        if (cur.lock || e.className.indexOf('off') >= 0) return;
        if (v === answer) { onRight(e); e.className = e.className.replace(' glow', '') + ' pop'; win(fact); return; }
        cur.wrong++; tock(); e.className += ' off'; onWrong(v);
        if (cur.wrong >= 2) {
          onHelp();
          for (var j = 0; j < btns.length; j++) {
            if (+btns[j].getAttribute('data-v') === answer) btns[j].className += ' glow';
            else if (btns[j].className.indexOf('off') < 0) btns[j].className += ' off';
          }
          tip(fact + ' Toca la que se mueve.');
        }
      };
    }
    for (i = 0; i < vals.length; i++) add(vals[i]);
  }
  function near(ans, lo, hi) {
    var c = [], i, out = [ans];
    for (i = lo; i <= hi; i++) if (i !== ans) c.push(i);
    shuffle(c);
    c.sort(function (x, y) { return Math.min(3, Math.abs(x - ans)) - Math.min(3, Math.abs(y - ans)); });
    // una muy parecida y otra algo más lejana
    if (c.length) out.push(c[0]);
    if (c.length > 1) out.push(c[1 + rnd(Math.min(3, c.length - 1))]);
    return shuffle(out);
  }

  function qFind() {
    var q = cur.q, u = unit(4), h = Math.min(u, 60), els = [];
    choices(near(q.t, 1, cur.L.hi), q.t,
      function (v) { var e = rod(v, u, h, { tap: 1 }); els.push(e); return e; },
      function (v) {
        // pista: aparecen las marcas para poder contar
        for (var i = 0; i < els.length; i++) if (!els[i].getElementsByTagName('i').length) segs(els[i], +els[i].getAttribute('data-v'), u);
        tip('Esa es la del ' + v + '. Cuenta los cuadraditos.');
      },
      function () {}, function (e) { el('span', '', q.t, e); },
      'La regleta del ' + q.t + ' es la ' + NAME[q.t] + '.');
  }
  function qStair() {
    var q = cur.q, n = cur.L.hi, u = Math.min(unit(n + 3), 46), h = u - 2, lane = el('div', 'lane', null, cur.stage), slot, i;
    for (i = 1; i <= n; i++) {
      var ln = el('div', 'line', null, lane);
      ln.style.marginBottom = '1px';
      if (i === q.t) { slot = ln; ln.appendChild(hole(u, h)); } else ln.appendChild(rod(i, u, h));
    }
    function put(v, o) { slot.innerHTML = ''; slot.appendChild(rod(v, u, h, o)); }
    choices(near(q.t, 1, n), q.t,
      function (v) { return rod(v, u, Math.max(h, 40), { tap: 1 }); },
      function (v) { put(v); tip(v > q.t ? 'Es demasiado larga para ese escalón.' : 'Es demasiado corta para ese escalón.'); },
      function () { slot.innerHTML = ''; slot.appendChild(hole(q.t * u, h)); },
      function () { put(q.t, { num: 1 }); },
      'Falta la ' + NAME[q.t] + ', la del ' + q.t + '.');
  }
  function rowOf(parent) { return el('div', 'line', null, parent); }
  function qMiss() {
    var q = cur.q, u = unit(5), h = u, num = S.set.labels, lane = el('div', 'lane', null, cur.stage);
    lane.style.minWidth = Math.min(q.t * u, window.innerWidth - 30) + 'px';
    rowOf(lane).appendChild(rod(q.t, u, h, { num: num }));
    var r = rowOf(lane);
    function put(x) { r.innerHTML = ''; r.appendChild(rod(q.a, u, h, { num: num })); if (x) r.appendChild(x); }
    put(cur.L.gap ? hole(q.b * u, h) : hole(h, h, 1));
    choices(near(q.b, 1, Math.max(4, q.t - 1)), q.b,
      function (v) { return rod(v, u, h, { tap: 1, num: num }); },
      function (v) { put(rod(v, u, h, { num: num })); tip(v > q.b ? 'Se pasa: es demasiado larga. Prueba otra.' : 'Se queda corta. Prueba otra.'); },
      function () { put(hole(q.b * u, h)); },
      function () { put(rod(q.b, u, h, { num: 1 })); },
      q.a + ' y ' + q.b + ' son ' + q.t + '.');
  }
  function qTrain() {
    var q = cur.q, u = unit(q.t > 5 ? 7 : 5), h = u, num = S.set.labels, lane = el('div', 'lane', null, cur.stage), parts = [], over = 0, i;
    lane.style.minWidth = q.t * u + 'px';
    rowOf(lane).appendChild(rod(q.t, u, h, { num: num }));
    var r = rowOf(lane); r.style.minHeight = h + 'px';
    function total() { var s = 0; for (var k = 0; k < parts.length; k++) s += parts[k]; return s; }
    function draw() {
      r.innerHTML = '';
      if (!parts.length) { r.appendChild(hole(q.t * u, h)); return; }
      for (var k = 0; k < parts.length; k++) (function (k) {
        var e = rod(parts[k], u, h, { tap: 1, num: num });
        e.onclick = function () { if (!cur.lock) { parts.splice(k, 1); tock(); draw(); } };
        r.appendChild(e);
      })(k);
    }
    function add(v) {
      if (cur.lock) return;
      if (total() + v > q.t) {
        over++; tock();
        if (over === 3) cur.wrong = 1;
        var left = q.t - total();
        tip(over >= 3 ? 'Queda sitio para un ' + left + '. Busca la ' + NAME[left] + '.' : 'Esa no cabe, es demasiado larga. Prueba una más corta.');
        return;
      }
      parts.push(v); tone(300 + v * 40, 0, 0.12); draw();
      if (total() === q.t) win(q.t + ' es ' + parts.join(' y ') + '.');
    }
    for (i = 1; i < q.t; i++) (function (v) {
      var e = rod(v, u, h, { tap: 1, num: num }); e.onclick = function () { add(v); }; cur.opts.appendChild(e);
    })(i);
    draw();
    tip('Toca las regletas para ponerlas. Si tocas una del tren, se quita.', true);
  }
  function qNum() {
    var q = cur.q, sub = q.k === 'sub', ans = sub ? q.b : q.t, u = unit(5), h = Math.min(u, 54);
    var expr = sub ? q.t + ' − ' + q.a : q.a + ' + ' + q.b;
    var sum = el('div', 'sum', expr + ' = ?', cur.stage), lane = el('div', 'lane', null, cur.stage);
    function show(done) {
      lane.innerHTML = '';
      var r;
      if (sub) {
        rowOf(lane).appendChild(rod(q.t, u, h, { num: 1, seg: cur.wrong }));
        r = rowOf(lane); r.appendChild(rod(q.a, u, h, { num: 1, seg: cur.wrong }));
        if (done) r.appendChild(rod(q.b, u, h, { num: 1 }));
        else if (cur.wrong) r.appendChild(hole(q.b * u, h));
        else r.appendChild(hole(h, h, 1));
      } else {
        r = rowOf(lane);
        r.appendChild(rod(q.a, u, h, { num: 1, seg: cur.wrong })); r.appendChild(rod(q.b, u, h, { num: 1, seg: cur.wrong }));
        if (done) rowOf(lane).appendChild(rod(q.t, u, h, { num: 1 }));
      }
    }
    if (!cur.L.bare) show();
    choices(near(ans, 1, 10), ans,
      function (v) { var e = el('button', 'num', v); e.setAttribute('data-v', v); return e; },
      function (v) { show(); tip((v > ans ? 'Es un poco menos.' : 'Es un poco más.') + ' Míralo con las regletas.'); },
      function () { show(true); },
      function () { show(true); sum.innerHTML = ''; sum.appendChild(document.createTextNode(expr + ' = ' + ans)); },
      sub ? q.t + ' menos ' + q.a + ' son ' + q.b + '.' : q.a + ' más ' + q.b + ' son ' + q.t + '.');
  }

  function finish() {
    clear();
    var s = STICKERS[S.stickers % STICKERS.length];
    S.stickers++;
    S.sessions.push({ d: ses.d, ok: ses.ok, n: ses.i, l: S.level });
    if (S.sessions.length > 60) S.sessions.shift();
    save(); ding();
    var h = el('div', 'home', null, app);
    el('div', 'prize pop', s, h);
    var up = S.top > ses.top;
    el('h1', '', up ? '¡Has subido al nivel ' + (S.top + 1) + '!' : '¡Has terminado!', h);
    var c = el('div', 'card', null, h), t = REAL[LEVELS[S.level].k];
    el('b', '', 'Ahora con las regletas de verdad: ', c);
    c.appendChild(document.createTextNode(t));
    el('button', 'big', 'Listo', h).onclick = home;
    say((up ? '¡Has subido de nivel!' : '¡Has terminado!') + ' Tienes una pegatina nueva. Ahora, con las regletas de verdad. ' + t);
  }

  /* ---------- Construir libremente ---------- */
  function free() {
    clear();
    var b = bar(home), wipe = el('button', 'small right', 'Vaciar', b);
    var tray = el('div', 'tray', null, app), board = el('div', 'board', null, app), bin = el('div', 'bin', '🗑', board);
    var narrow = window.innerWidth <= 600, u = narrow ? 24 : 42, tu = narrow ? 11 : 19, pcs = [], i;
    var th = Math.max(24, Math.min(46, Math.floor((window.innerHeight - 90) / 10) - 8));
    wipe.onclick = function () { while (pcs.length) board.removeChild(pcs.pop().e); };
    function hit(c, r, v) {
      for (var k = 0; k < pcs.length; k++) { var p = pcs[k]; if (p.r === r && c < p.c + p.v && p.c < c + v) return true; }
      return false;
    }
    function place(p) { p.e.style.left = p.c * u + 'px'; p.e.style.top = p.r * u + 'px'; }
    function add(v) {
      var rows = Math.floor(board.clientHeight / u), cols = Math.floor(board.clientWidth / u), r, c;
      for (r = 0; r < rows; r++) for (c = 0; c + v <= cols; c++) if (!hit(c, r, v)) { drop(v, c, r); return; }
    }
    function drop(v, c, r) {
      var p = { v: v, c: c, r: r, e: rod(v, u, u, { num: S.set.labels }) }, sx, sy, ox, oy, moved;
      function down(x, y) { sx = x; sy = y; ox = p.c * u; oy = p.r * u; moved = false; p.e.style.zIndex = 5; }
      function drag(x, y) {
        if (Math.abs(x - sx) + Math.abs(y - sy) > 6) moved = true;
        p.e.style.left = ox + x - sx + 'px'; p.e.style.top = oy + y - sy + 'px';
      }
      function up(x, y) {
        p.e.style.zIndex = '';
        if (!moved) { place(p); say('' + v); return; }
        var z = bin.getBoundingClientRect();
        if (x > z.left && y > z.top) { board.removeChild(p.e); pcs.splice(pcs.indexOf(p), 1); tock(); return; }
        var nc = Math.round((ox + x - sx) / u), nr = Math.round((oy + y - sy) / u);
        nc = Math.max(0, Math.min(Math.floor(board.clientWidth / u) - v, nc));
        nr = Math.max(0, Math.min(Math.floor(board.clientHeight / u) - 1, nr));
        pcs.splice(pcs.indexOf(p), 1);
        if (!hit(nc, nr, v)) { p.c = nc; p.r = nr; tone(300 + v * 40, 0, 0.1); }
        pcs.push(p); place(p);
      }
      p.e.addEventListener('touchstart', function (e) { var t = e.targetTouches[0]; if (e.targetTouches.length === 1) down(t.clientX, t.clientY); e.preventDefault(); }, false);
      p.e.addEventListener('touchmove', function (e) { var t = e.targetTouches[0]; drag(t.clientX, t.clientY); e.preventDefault(); }, false);
      p.e.addEventListener('touchend', function (e) { if (e.targetTouches.length) return; var t = e.changedTouches[0]; up(t.clientX, t.clientY); e.preventDefault(); }, false);
      p.e.addEventListener('touchcancel', function () { p.e.style.zIndex = ''; place(p); }, false);
      p.e.onmousedown = function (e) {
        down(e.clientX, e.clientY); e.preventDefault();
        document.onmousemove = function (m) { drag(m.clientX, m.clientY); };
        document.onmouseup = function (m) { document.onmousemove = document.onmouseup = null; up(m.clientX, m.clientY); };
      };
      pcs.push(p); place(p); board.appendChild(p.e);
    }
    for (i = 1; i <= 10; i++) (function (v) {
      var e = rod(v, tu, th, { tap: 1, num: S.set.labels }); e.onclick = function () { tone(300 + v * 40, 0, 0.1); add(v); }; tray.appendChild(e);
    })(i);
  }

  /* ---------- Zona de mayores ---------- */
  function gate() {
    clear(); bar(home);
    var a = 6 + rnd(4), b = 6 + rnd(4), o = shuffle([a * b, a * b + a, a * b - b, a * b + 10]), i;
    el('div', 'ask', 'Para mayores: ¿cuánto es ' + a + ' × ' + b + '?', app);
    var d = el('div', 'opts', null, app);
    for (i = 0; i < 4; i++) (function (v) { el('button', 'num', v, d).onclick = v === a * b ? grown : home; })(o[i]);
  }
  function grown() {
    clear(); bar(home);
    var g = el('div', 'grown', null, app), i, k, it, know = [], hard = [], r, p, n, ok;
    el('h2', '', 'Cómo va', g);
    el('div', 'row', S.sessions.length ? 'Partidas terminadas: ' + S.stickers + '. Nivel ' + (S.level + 1) + ' de ' + LEVELS.length + (S.placing ? ' (aún buscando su nivel).' : '.') : 'Aún no ha terminado ninguna partida.', g);
    for (k in S.items) if (S.items.hasOwnProperty(k)) {
      it = S.items[k];
      if (it.b >= 3) know.push(k); else if (it.due || it.ok / it.n < 0.6) hard.push(k);
    }
    function tags(title, list, none) {
      el('h2', '', title, g);
      if (!list.length) el('div', '', none, g);
      for (var j = 0; j < list.length; j++) el('span', 'tag', label(list[j]), g);
    }
    tags('Le cuesta (saldrá más a menudo)', hard, 'Nada por ahora.');
    tags('Lo domina', know, 'Aparecerá aquí lo que acierte varias veces.');

    el('h2', '', 'Últimas partidas', g);
    if (!S.sessions.length) el('div', '', 'Todavía no hay.', g);
    for (i = S.sessions.length - 1; i >= Math.max(0, S.sessions.length - 7); i--) {
      r = S.sessions[i]; p = new Date(r.d);
      el('div', 'row', p.getDate() + '/' + (p.getMonth() + 1) + ': ' + r.ok + ' de ' + r.n + ' a la primera, nivel ' + (r.l + 1), g);
    }

    el('h2', '', 'Niveles', g);
    for (i = 0; i < LEVELS.length; i++) (function (i) {
      p = pool(i); n = ok = 0;
      for (var j = 0; j < p.length; j++) if ((it = S.items[p[j].key])) { n += it.n; ok += it.ok; }
      r = el('div', 'row' + (i === S.level ? ' now' : ''), (i + 1) + '. ' + LEVELS[i].t + (n ? ' · ' + Math.round(100 * ok / n) + ' % a la primera' : ''), g);
      if (i !== S.level) { r.style.paddingRight = '110px'; el('button', 'small', 'Poner', r).onclick = function () { S.level = i; S.placing = false; S.hist = []; S.streak = S.miss = 0; save(); grown(); }; }
    })(i);

    el('h2', '', 'Ajustes', g);
    r = el('div', 'row', 'Nombre: ', g);
    var inp = el('input', '', null, r); inp.value = S.name; inp.maxLength = 20;
    inp.onchange = inp.onblur = function () { S.name = inp.value.replace(/^\s+|\s+$/g, ''); save(); };
    function opt(text, key, vals, names) {
      var r = el('div', 'row', text + ' ', g);
      for (var j = 0; j < vals.length; j++) (function (j) {
        var b = el('button', 'small' + (S.set[key] === vals[j] ? ' on' : ''), names[j], r);
        b.style.position = 'static'; b.style.marginLeft = '8px';
        b.onclick = function () { var y = app.scrollTop; S.set[key] = vals[j]; save(); grown(); app.scrollTop = y; };
      })(j);
    }
    opt('Voz', 'voice', [1, 0], ['Sí', 'No']);
    opt('Números escritos en las regletas', 'labels', [1, 0], ['Sí', 'No']);
    opt('Preguntas por partida', 'per', [6, 10, 15], ['6', '10', '15']);
    r = el('div', 'row', 'Borrar todo su progreso', g);
    el('button', 'small', 'Borrar', r).onclick = function () { if (window.confirm('¿Borrar todo el progreso? No se puede deshacer.')) { S = fresh(); save(); grown(); } };
    el('p', '', 'El progreso se guarda solo en este aparato. No se envía nada a internet.', g);
  }

  /* No dejar que la página rebote al arrastrar en iOS antiguo */
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, false);

  /* Copia para abrirla sin conexión (iOS 11.3 o posterior, solo en https) */
  if (navigator.serviceWorker && location.protocol === 'https:') navigator.serviceWorker.register('sw.js')['catch'](function () {});

  load(); home();
  window.Regletas = { state: function () { return S; }, set: function (s) { S = s; }, fresh: fresh, pick: pick, record: record, pool: pool, levels: LEVELS, cur: function () { return cur; }, ask: ask, grown: grown };
})();
