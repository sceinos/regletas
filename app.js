/* Regletas: práctica adaptativa. JavaScript ES5 a propósito (iPad antiguo). */
(function () {
  'use strict';

  var COL = ['', '#ffffff', '#d8322c', '#8cc63f', '#ee7fae', '#f9d31c', '#14733a', '#262626', '#8a5130', '#1f62b5', '#f08a24'];
  var NAME = ['', 'blanca', 'roja', 'verde clara', 'rosa', 'amarilla', 'verde oscura', 'negra', 'marrón', 'azul', 'naranja'];
  var DARK = { 2: 1, 6: 1, 7: 1, 8: 1, 9: 1 };
  /* Cosas para el paisaje: precio, posición (%) y tamaño */
  var SHOP = [
    { e: '🌻', p: 30, x: 6, y: 62, s: 34 }, { e: '🌳', p: 30, x: 88, y: 44, s: 58 }, { e: '🏠', p: 50, x: 20, y: 46, s: 54 },
    { e: '🎈', p: 50, x: 34, y: 8, s: 44 }, { e: '🌙', p: 60, x: 92, y: 5, s: 40 }, { e: '🗻', p: 70, x: 52, y: 32, s: 74 },
    { e: '🌵', p: 40, x: 72, y: 44, s: 44 }, { e: '🌈', p: 90, x: 44, y: 4, s: 70 }, { e: '🎡', p: 110, x: 66, y: 36, s: 68 },
    { e: '🏰', p: 130, x: 36, y: 36, s: 70 }, { e: '🚁', p: 120, x: 14, y: 6, s: 48 }, { e: '🚀', p: 150, x: 78, y: 6, s: 50 }
  ];
  /* Las criaturas crecen con la energía de cada acierto en el que sale su número */
  var CR = window.Criaturas, GROW = [12, 80, 320];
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
  /* Retos sin pantalla: desde qué nivel tiene sentido cada uno */
  var REAL = [
    [0, 'Cierra los ojos, coge una regleta y adivina cuál es tocándola.'],
    [0, 'Haz una escalera con las regletas, de la más corta a la más larga.'],
    [0, 'Haz un dibujo con tus regletas y enséñaselo a alguien.'],
    [0, 'Haz una torre muy alta con las regletas. ¿Cuántas has puesto?'],
    [2, 'Busca en casa algo que mida lo mismo que la regleta naranja.'],
    [4, 'Coge la regleta amarilla. ¿Cuántos trenes distintos miden lo mismo?'],
    [5, 'Esconde una regleta en la mano y que alguien adivine cuál es con pistas.'],
    [7, 'Coge la regleta marrón y haz tres trenes distintos que midan igual.'],
    [8, 'Coge la regleta naranja y busca dos regletas que juntas midan igual.'],
    [10, 'Pon dos regletas en fila. ¿Qué regleta mide lo mismo que las dos juntas?'],
    [11, 'Pon una regleta corta encima de una larga. ¿Qué regleta tapa lo que falta?']
  ];
  /* Las zonas de la aventura diaria: parte del tiempo que ocupa cada una */
  var ZONES = [
    { e: '🌳', t: 'El bosque', part: 0.25 }, { e: '🗻', t: 'La montaña', part: 0.35 },
    { e: '🔦', t: 'La cueva', part: 0.2 }, { e: '', t: '¡Cuidado, viene Nublo!', hits: 6 }
  ];
  var MEDALS = [
    ['dia1', '🎒', 'La primera aventura', function () { return S.adv >= 1; }],
    ['dia5', '🌻', 'Cinco aventuras', function () { return S.adv >= 5; }],
    ['dia15', '🌳', 'Quince aventuras', function () { return S.adv >= 15; }],
    ['dia30', '🗻', 'Treinta aventuras', function () { return S.adv >= 30; }],
    ['nace1', '🐣', 'La primera criatura', function () { return stages(1) >= 1; }],
    ['nace5', '🐥', 'Cinco criaturas', function () { return stages(1) >= 5; }],
    ['nace10', '🎉', 'Las diez criaturas', function () { return stages(1) >= 10; }],
    ['crece1', '⚡', 'La primera que crece', function () { return stages(2) >= 1; }],
    ['crece10', '💪', 'Todas han crecido', function () { return stages(2) >= 10; }],
    ['leyenda1', '👑', 'La primera leyenda', function () { return stages(3) >= 1; }],
    ['leyenda10', '🏆', 'Diez leyendas', function () { return stages(3) >= 10; }],
    ['bien100', '🎯', 'Cien aciertos', function () { return S.good >= 100; }],
    ['bien500', '🔥', 'Quinientos aciertos', function () { return S.good >= 500; }],
    ['bien2000', '🚀', 'Dos mil aciertos', function () { return S.good >= 2000; }],
    ['color', '🎨', 'Conozco todas las regletas', function () { return known(2); }],
    ['escalera', '📶', 'La escalera perfecta', function () { return known(3); }],
    ['diez', '🔟', 'Los amigos del diez', function () { return known(9); }],
    ['reto5', '✋', 'Cinco misiones de verdad', function () { return S.reals >= 5; }],
    ['reto20', '🙌', 'Veinte misiones de verdad', function () { return S.reals >= 20; }],
    ['mapa7', '🚩', 'La mitad del mapa', function () { return S.top >= 6; }],
    ['mapa14', '🏁', 'El final del mapa', function () { return S.top >= 13; }]
  ];
  var RANKS = [[0, 'Aprendiz'], [3, 'Explorador'], [7, 'Guardián'], [12, 'Maestro'], [17, 'Leyenda']];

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
    return { name: '', level: 0, top: 0, placing: true, streak: 0, miss: 0, hist: [], items: {}, q: 0, sessions: [], games: 0, stars: 0, own: {}, days: {}, en: {}, shine: {}, pal: 0, med: {}, pend: [], adv: 0, good: 0, reals: 0, now: null, set: { voice: 1, labels: 1, min: 10 } };
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    var f = fresh(), k, i;
    if (!S || !S.set || !S.items) S = f;
    for (k in f) if (S[k] === undefined) S[k] = f[k];
    if (!S.set.min) S.set.min = 10;
    delete S.stickers; delete S.cars; delete S.gift; delete S.special; delete S.paint; delete S.set.per;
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
  function pick(kind) {
    var i, j, p, it, due = [], old = [], all = [];
    if (kind === 'easy') {
      for (i = Math.max(0, S.level - 3); i < S.level; i++) all = all.concat(pool(i));
      if (all.length) { it = weighted(all); lastKey = it.key; return it; }
    } else if (kind) {
      for (i = 0; i <= S.level; i++) if (LEVELS[i].k === kind) all = all.concat(pool(i));
      if (all.length) { it = weighted(all); lastKey = it.key; return it; }
    }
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
  var utter, actx, bufs = {}, line = [], playing = null, turn = 0;
  var WORD = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce'];
  /* Cada frase es un archivo de voz/. «¡Muy bien! 3 y 2 son 5.» son dos: muy-bien y tres-y-dos-son-cinco */
  function clipId(t) {
    var from = 'áéíóúüñ', to = 'aeiouun';
    return t.toLowerCase().replace(/\d+/g, function (n) { return WORD[+n] || n; })
      .replace(/[áéíóúüñ]/g, function (c) { return to.charAt(from.indexOf(c)); })
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function clips(text) {
    var p = text.match(/[^.!?]+[.!?]*/g) || [], out = [], i, id;
    for (i = 0; i < p.length; i++) { id = clipId(p[i]); if (id) out.push(id); }
    return out;
  }
  function audio() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!actx) actx = new A();
    if (actx.state === 'suspended' && actx.resume) actx.resume();
    return actx;
  }
  function fetchClip(id, cb) {
    if (bufs[id]) { cb(bufs[id]); return; }
    var x = new XMLHttpRequest();
    x.open('GET', 'voz/' + id + '.m4a?v=10', true); x.responseType = 'arraybuffer';
    x.onload = function () {
      if (x.status && x.status >= 400) { cb(null); return; }
      try { actx.decodeAudioData(x.response, function (b) { bufs[id] = b; cb(b); }, function () { cb(null); }); } catch (e) { cb(null); }
    };
    x.onerror = function () { cb(null); };
    x.send();
  }
  function hush() {
    turn++; line = [];
    if (playing) { try { playing.onended = null; playing.stop(0); } catch (e) {} playing = null; }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
  }
  function next() {
    if (playing || !line.length) return;
    var id = line.shift(), my = turn;
    playing = {};                                   // reservado mientras carga
    fetchClip(id, function (b) {
      if (my !== turn) return;
      if (!b) { playing = null; next(); return; }
      var n = actx.createBufferSource(); n.buffer = b; n.connect(actx.destination);
      n.onended = function () { if (my === turn) { playing = null; setTimeout(function () { if (my === turn) next(); }, 180); } };
      playing = n; n.start(0);
    });
    if (line.length) fetchClip(line[0], function () {});
  }
  function say(text, queue) {
    if (!S.set.voice) return;
    var ids = clips(text), i, all = !!window.VOZ && !!audio();
    if (window.Regletas && Regletas.log) Regletas.log(ids, text);
    for (i = 0; i < ids.length; i++) if (!all || !VOZ[ids[i]]) all = false;
    if (!queue) hush();
    if (all) { line = line.concat(ids); next(); return; }
    robot(text);
  }
  /* Solo si falta la grabación */
  function robot(text) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES'; utter.rate = 0.9;
      speechSynthesis.speak(utter);
    } catch (e) {}
  }
  function tone(f, at, d) {
    try {
      if (!audio()) return;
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
  function clear() { run++; app.className = ''; app.innerHTML = ''; app.scrollTop = 0; }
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

  /* ---------- Premios ---------- */
  function dkey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today() {
    var k = dkey(new Date()), d = S.days[k], kinds = [], i;
    if (!d) {
      for (i = 0; i <= S.level; i++) if (kinds.indexOf(LEVELS[i].k) < 0) kinds.push(LEVELS[i].k);
      var real = [], n = Math.floor(new Date().getTime() / 864e5);
      for (i = 0; i < REAL.length; i++) if (REAL[i][0] <= S.level) real.push(i);
      d = S.days[k] = { a: 0, real: real[n % real.length], kind: kinds[n % kinds.length] };
      save();
    }
    return d;
  }
  function weekDay(i) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + i); }
  function starBox(parent, cls) { return el('div', 'stars ' + (cls || ''), '⭐ ' + S.stars, parent); }
  function confetti() {
    var i, c = el('div', 'confetti', null, app), e;
    for (i = 0; i < 26; i++) {
      e = el('i', '', null, c);
      e.style.left = rnd(100) + '%'; e.style.width = 14 + rnd(40) + 'px'; e.style.background = COL[2 + rnd(9)];
      e.style.webkitAnimationDelay = e.style.animationDelay = rnd(12) / 10 + 's';
    }
    later(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 4500);
  }
  /* ---------- Criaturas ---------- */
  function open(n) { return n <= (S.top >= 2 ? 10 : 5); }             // del 6 al 10, al llegar a la estación 3
  function stage(n) { var e = S.en[n] || 0, i = 0; while (i < 3 && e >= GROW[i]) i++; return i; }
  function stages(min) { var c = 0, n; for (n = 1; n <= 10; n++) if (stage(n) >= min) c++; return c; }
  function known(li) { var p = pool(li), i, it; for (i = 0; i < p.length; i++) { it = S.items[p[i].key]; if (!it || it.b < 3) return false; } return true; }
  function feed(n, e) {
    if (!open(n)) return;
    var a = stage(n), b;
    S.en[n] = (S.en[n] || 0) + e; b = stage(n);
    if (b > a) { S.pend.push('crece:' + n + ':' + b); if (!S.pal) S.pal = n; }
  }
  function medals() {
    for (var i = 0; i < MEDALS.length; i++) if (!S.med[MEDALS[i][0]] && MEDALS[i][3]()) { S.med[MEDALS[i][0]] = 1; S.pend.push('medalla:' + i); }
  }
  function rank() { var n = 0, k, i, r = RANKS[0][1]; for (k in S.med) n++; for (i = 0; i < RANKS.length; i++) if (n >= RANKS[i][0]) r = RANKS[i][1]; return r; }
  function beast(n, size, parent, st, cls) {
    var b = el('div', 'beast ' + (cls || ''), null, parent);
    b.style.width = b.style.height = size + 'px';
    b.innerHTML = CR.draw(n, st == null ? stage(n) : st, S.shine[n]);
    return b;
  }
  function energy(n, parent) {
    var st = stage(n), e = S.en[n] || 0, lo = st ? GROW[st - 1] : 0, hi = GROW[Math.min(st, 2)], b = el('div', 'energy', null, parent);
    el('i', '', null, b).style.width = (st === 3 ? 100 : Math.round(100 * (e - lo) / (hi - lo))) + '%';
  }
  function island(parent) {
    var sc = el('div', 'scene', null, parent), i, e, n, w = Math.min(window.innerWidth, 1000), born = [], size;
    el('div', 'grass', null, sc);
    for (i = 0; i < SHOP.length; i++) if (S.own[SHOP[i].e]) {
      e = el('div', 'thing', SHOP[i].e, sc);
      e.style.left = SHOP[i].x + '%'; e.style.top = SHOP[i].y + '%'; e.style.fontSize = SHOP[i].s + 'px';
    }
    for (n = 1; n <= 10; n++) if (stage(n)) born.push(n);
    if (!born.length) born = [1, 2, 3, 4, 5];
    size = Math.min(112, Math.floor((w - 20) / born.length));
    for (i = 0; i < born.length; i++) {
      e = beast(born[i], size, sc, null, 'live');
      e.style.left = Math.round((w - 20 - size * born.length) / 2 + 10 + i * size) + 'px'; e.style.bottom = (i % 2 ? 4 : 18) + 'px';
      e.style.webkitAnimationDelay = e.style.animationDelay = -i * 0.7 + 's';
    }
    return sc;
  }

  /* Pantallas de premio pendientes: se guardan, así que no se pierde ninguna si se cierra la app */
  function flow(after) {
    if (!S.pend.length) { after(); return; }
    var p = S.pend[0].split(':'), n = +p[1], st = +p[2], h, i, text, list;
    clear(); h = el('div', 'home party', null, app);
    function done() { S.pend.shift(); save(); flow(after); }
    function ok(t) { el('button', 'big', t || '¡Bien!', h).onclick = done; }
    if (p[0] === 'crece') {
      text = st === 1 ? '¡Ha nacido ' + CR.names[n] + '!' : st === 2 ? '¡' + CR.names[n] + ' ha crecido!' : '¡' + CR.names[n] + ' ya es una leyenda!';
      var box = beast(n, 280, h, st - 1, 'shake');
      later(function () { box.innerHTML = CR.draw(n, st, S.shine[n]); box.className = 'beast pop'; ding(); confetti(); el('h1', '', text, h); ok(); say(text, true); }, 1300);
    } else if (p[0] === 'medalla') {
      el('div', 'medal big1', MEDALS[n][1], h); el('h1', '', '¡Has ganado una medalla!', h); el('div', 'card', MEDALS[n][2], h); ok();
      confetti(); ding(); say('¡Has ganado una medalla! ' + MEDALS[n][2] + '.', true);
    } else if (p[0] === 'estacion') {
      text = '¡Has llegado a la estación ' + n + '!';
      el('div', 'prize pop', '🚩', h); el('h1', '', text, h); ok(); confetti(); ding(); say(text, true);
    } else {
      list = [];
      for (i = 1; i <= 10; i++) if (open(i) && (p[0] === 'baya' || (stage(i) && !S.shine[i]))) list.push(i);
      if (!list.length) { done(); return; }
      text = p[0] === 'baya' ? '¿A quién le damos la baya de hoy?' : '¡Cinco días esta semana! Elige quién va a brillar.';
      el('h1', '', text, h);
      for (i = 0; i < list.length; i++) (function (k) {
        var b = el('button', 'pick', null, h); beast(k, 120, b); energy(k, b);
        b.onclick = function () {
          S.pend.shift();
          if (p[0] === 'baya') { feed(k, 15); S.pal = k; } else S.shine[k] = 1;
          medals(); save(); ding(); flow(after);
        };
      })(list[i]);
      say(text);
    }
  }

  /* ---------- Inicio ---------- */
  function home() {
    if (S.pend.length) { flow(home); return; }
    clear(); hush();
    var T = today(), b = el('div', 'bar', null, app), i, w, n = 0, half = S.now && S.now.day === dkey(new Date());
    starBox(b, 'left');
    el('div', 'hello', S.name ? '¡Hola, ' + S.name + '!' : '¡Hola!', b);
    el('button', 'small right', 'Mayores', b).onclick = gate;
    island(app).onclick = zoo;
    var h = el('div', 'home', null, app);
    w = el('div', 'week', null, h);
    for (i = 0; i < 7; i++) {
      var on = playedOn(weekDay(i)); if (on) n++;
      el('span', 'day' + (on ? ' done' : '') + (dkey(weekDay(i)) === dkey(new Date()) ? ' today' : ''), 'LMXJVSD'.charAt(i), w);
    }
    el('span', 'chest' + (n >= 5 ? ' open' : ''), '🎁 ' + Math.min(n, 5) + ' de 5', w);
    if (T.a) {
      el('div', 'card', '¡Aventura completada! Mañana habrá otra.', h);
    } else el('button', 'big huge', half ? 'Seguir la aventura' : 'La aventura de hoy', h).onclick = function () { adventure('adv'); };
    var x = el('div', 'extras', null, h);
    function go(icon, t, f) { var m = el('button', 'tile', null, x); el('div', 'icon', icon, m); el('div', '', t, m); m.onclick = f; }
    if (T.a) go('🎯', 'Practicar', function () { adventure('free'); });
    go('🐣', 'Criaturas', zoo); go('🏆', 'Medallas', medalRoom); go('🚩', 'Mapa', map); go('🌻', 'Mi isla', shop); go('🔨', 'Construir', free);
    el('div', 'tip', 'Rango: ' + rank(), h);
  }
  function zoo() {
    clear(); bar(home); el('div', 'ask', 'Mis criaturas', app);
    var h = el('div', 'home', null, app), n;
    for (n = 1; n <= 10; n++) (function (n) {
      var on = open(n), st = stage(n), b = el('button', 'pick' + (on ? '' : ' far'), null, h);
      beast(n, 120, b, on ? st : 0); energy(n, b);
      el('div', 'who', st ? CR.names[n] : on ? 'Huevo del ' + n : '?', b);
      b.onclick = function () { tone(300 + n * 40, 0, 0.12); say(!on ? 'Este huevo aparecerá más adelante.' : st ? CR.names[n] + '.' : 'Acierta para que nazca.'); };
    })(n);
  }
  function medalRoom() {
    clear(); bar(home); el('div', 'ask', 'Mis medallas', app);
    var h = el('div', 'home', null, app), i;
    for (i = 0; i < MEDALS.length; i++) (function (m) {
      var on = S.med[m[0]], b = el('button', 'medalbox' + (on ? '' : ' far'), null, h);
      el('div', 'medal', on ? m[1] : '?', b); el('div', '', m[2], b);
      b.onclick = function () { say(m[2] + '.'); };
    })(MEDALS[i]);
  }
  function shop() {
    clear(); var b = bar(home), i, sh; starBox(b, 'right');
    island(app);
    var h = el('div', 'home', null, app);
    el('h2', '', 'Decora tu isla', h); sh = el('div', '', null, h);
    for (i = 0; i < SHOP.length; i++) (function (t) {
      var owned = S.own[t.e] !== undefined, can = owned || S.stars >= t.p, e = el('button', 'item' + (S.own[t.e] ? ' now' : '') + (can ? '' : ' far'), null, sh);
      el('div', 'pic', t.e, e); el('div', 'price', owned ? '✓' : '⭐ ' + t.p, e);
      e.onclick = function () {
        if (!can) { tock(); say('Te faltan estrellas.'); return; }
        if (!owned) { S.stars -= t.p; ding(); } else tone(440, 0, 0.1);
        S.own[t.e] = S.own[t.e] ? 0 : 1; save(); var y = app.scrollTop; shop(); app.scrollTop = y;
      };
    })(SHOP[i]);
  }
  function map() {
    clear(); bar(home);
    el('div', 'ask', 'El mapa', app);
    var h = el('div', 'home', null, app), i;
    for (i = 0; i < LEVELS.length; i++) (function (i) {
      var st = el('button', 'station' + (i <= S.top ? ' been' : ''), i === S.top ? '' : i === LEVELS.length - 1 ? '🏁' : i + 1, h);
      if (i === S.top) beast(S.pal || 1, 90, st);
      st.onclick = function () { say('Estación ' + (i + 1) + '.'); };
    })(i);
    el('div', 'tip', 'Estación ' + (S.top + 1) + ' de ' + LEVELS.length + ': ' + LEVELS[S.top].t, h);
  }

  function playedOn(d) {
    var k = S.days[dkey(d)];
    if (k) return !!k.a;
    for (var i = 0; i < S.sessions.length; i++) if (new Date(S.sessions[i].d).toDateString() === d.toDateString()) return true;
    return false;
  }

  /* ---------- Partida ---------- */
  var ses, cur;
  /* Aventura diaria: tres zonas por tiempo, el reto de Nublo y una misión con las regletas de verdad.
     Se guarda a cada pregunta (S.now) para poder seguirla más tarde el mismo día. */
  function adventure(mode) {
    var k = dkey(new Date());
    if (mode === 'adv') {
      if (!S.now || S.now.day !== k) S.now = { day: k, z: 0, ms: 0, hit: 0, n: 0, ok: 0, stars: 0, total: 0 };
      ses = S.now;
    } else ses = { z: 1, ms: 0, hit: 0, n: 0, ok: 0, stars: 0, total: 0, free: 1 };
    ses.last = []; ses.easy = 0; ses.top = S.top;
    if (ses.free) { say('¡Vamos allá!'); ask(); } else zone();
  }
  function budget() { return ses.free ? 180000 : S.set.min * 60000 * 0.8 * (ZONES[ses.z].part || 1); }
  function zoneOver() { return !ses.free && ZONES[ses.z].hits ? ses.hit >= ZONES[ses.z].hits : ses.ms >= budget(); }
  function zone() {
    if (ses.z > 3) { mission(); return; }
    if (S.pend.length) { flow(zone); return; }
    clear(); bar(home);
    app.className = 'w' + ses.z;
    var Z = ZONES[ses.z], h = el('div', 'home zone z' + ses.z, null, app), row = el('div', '', null, h), c;
    if (ses.z === 3) { c = el('div', 'beast', null, row); c.style.width = '260px'; c.style.height = '240px'; c.innerHTML = CR.nublo(ses.hit, 6); }
    else el('div', 'prize', ses.z === 0 ? '🌲🌳🌲' : ses.z === 1 ? '🗻' : '🔦💎', row);
    if (S.pal) beast(S.pal, 150, row, null, 'live2');
    el('h1', '', Z.t, h);
    if (ses.z === 3) el('div', 'card', 'Se ha llevado los colores. ¡Acierta para recuperarlos!', h);
    el('button', 'big', '¡Vamos!', h).onclick = function () { ask(); };
    say(ses.z === 3 ? Z.t + ' Se ha llevado los colores. ¡Acierta para recuperarlos!' : Z.t + '.', true);
  }
  function mission() {
    if (S.pend.length) { flow(mission); return; }
    clear(); bar(home);
    var h = el('div', 'home', null, app), t = REAL[today().real][1];
    el('div', 'prize', '✋', h); el('h1', '', 'La última misión: con tus regletas', h);
    el('div', 'card', t, h);
    el('button', 'big alt', '🔊 Repetir', h).onclick = function () { say(t); };
    el('button', 'big', '¡Ya lo he hecho!', h).onclick = function () { S.reals++; ses.stars += 10; finish(); };
    el('div', '', null, h); el('button', 'small', 'Hoy no tengo las regletas', h).onclick = finish;
    say(t, true);
  }
  function cloudBar(d) {
    var i, e; d.innerHTML = '';
    el('div', 'beast', null, d).innerHTML = CR.nublo(ses.hit, 6, true);
    for (i = 0; i < 6; i++) { e = el('span', 'dot', null, d); if (i < ses.hit) e.style.background = CR.col[i + 2]; }
  }
  function ask(same) {
    if (S.pend.length && !same) { flow(ask); return; }
    clear();
    if (!ses.free) app.className = 'w' + ses.z;
    var kind = ses.easy > 0 ? 'easy' : ses.free ? null : ses.z === 0 && !S.placing ? 'easy' : ses.z === 2 ? today().kind : null;
    var q = same || pick(kind), L = LEVELS[q.li];
    var b = bar(home), d;
    if (!ses.free && ses.z === 3) cloudBar(el('div', 'cloud', null, b));
    else {
      d = el('div', 'path', null, b);
      var done = Math.min(1, ses.ms / budget());
      el('i', '', null, d).style.width = Math.round(done * 100) + '%';
      if (S.pal) beast(S.pal, 50, d).style.left = 'calc(' + Math.round(done * 100) + '% - 25px)';
    }
    var again = el('button', 'round right', '🔊', b); again.setAttribute('aria-label', 'Repetir la pregunta');
    var text = {
      find: '¿Cuál es la regleta del ' + q.t + '?',
      stair: '¿Qué regleta falta en la escalera?',
      train: 'Haz un tren tan largo como la regleta ' + NAME[q.t] + '.',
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
  function tip(t, quiet, voice) { cur.tip.innerHTML = ''; cur.tip.appendChild(document.createTextNode(t)); if (!quiet) say(voice || t); }

  function win(fact, voice) {
    cur.lock = true;
    var spent = new Date().getTime() - cur.at, slow = cur.q.k !== 'train' && spent > 25000;
    var clean = cur.wrong === 0, q = cur.q, i, bad = 0, top = S.top;
    record(q, clean ? (slow ? 0.7 : 1) : 0);
    ses.total++; ses.n++; ses.ms += Math.min(spent, 45000) + 2400;       // si se distrae, no le consume toda la aventura
    if (clean) { ses.ok++; S.good++; ses.hit++; }
    if (!ses.free) { ses.stars += clean ? 2 : 1; feed(q.t, clean ? 2 : 1); if (q.b) feed(q.b, 1); }
    if (S.top > top) S.pend.push('estacion:' + (S.top + 1));
    ses.last.push(clean ? 0 : 1); if (ses.last.length > 5) ses.last.shift();
    for (i = 0; i < ses.last.length; i++) bad += ses.last[i];
    if (ses.easy > 0) ses.easy--; else if (bad >= 3) { ses.easy = 3; ses.last = []; }   // se está atascando: tres fáciles
    if (ses.z === 3 && !ses.free && ses.total >= 12) ses.hit = 6;                          // Nublo nunca se eterniza
    medals(); save();
    var cl = app.querySelector('.cloud'); if (cl) cloudBar(cl);
    ding();
    var p = clean ? PRAISE[rnd(PRAISE.length)] + ' ' : '';
    tip(p + fact, false, p + (voice || fact));
    later(function () {
      if (!zoneOver()) { ask(); return; }
      if (ses.free) { finish(); return; }
      if (ses.z === 3) say('¡Has recuperado los colores!', true);
      ses.z++; ses.ms = 0; ses.hit = 0; ses.total = 0; save(); zone();
    }, 2400);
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
      function (v) { put(rod(v, u, h, { num: num })); tip(v > q.b ? 'Se pasa, es demasiado larga. Prueba otra.' : 'Se queda corta. Prueba otra.'); },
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
      if (total() === q.t) win(parts.join(' y ') + ' son ' + q.t + '.', parts.length === 2 ? '' : '¡El tren mide lo mismo!');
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
    var T = today(), i, n = 0, won = ses.free ? 0 : ses.stars;
    S.games++;
    if (!ses.free && !T.a) {
      S.sessions.push({ d: new Date().getTime(), ok: ses.ok, n: ses.n, l: S.level });
      if (S.sessions.length > 60) S.sessions.shift();
      S.stars += won; S.adv++; T.a = 1; S.now = null; S.pend.push('baya');
      for (i = 0; i < 7; i++) if (playedOn(weekDay(i))) n++;
      if (n === 5) S.pend.push('brilla');       // cinco días de siete, no hace falta que sean seguidos
    }
    medals(); save(); clear(); ding();
    var h = el('div', 'home party', null, app), t = ses.free ? '¡Has terminado!' : '¡Aventura completada!';
    if (S.pal) beast(S.pal, 230, h, null, 'live2'); else el('div', 'prize pop', '🎉', h);
    el('h1', '', t, h);
    if (won) el('div', 'won', '+' + won + ' ⭐', h);
    el('button', 'big', 'Seguir', h).onclick = home;
    confetti(); say(t + (won ? ' Has ganado estrellas.' : ''));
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
        if (!moved) { place(p); say('El ' + v + '.'); return; }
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
    el('div', 'row', S.sessions.length ? 'Aventuras completadas: ' + S.adv + '. Criaturas: ' + stages(1) + ' de 10. Nivel ' + (S.level + 1) + ' de ' + LEVELS.length + (S.placing ? ' (aún buscando su nivel).' : '.') : 'Aún no ha terminado ninguna aventura.', g);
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

    el('h2', '', 'Últimas aventuras', g);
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
    opt('Aventura diaria', 'min', [5, 10, 15], ['5 min', '10 min', '15 min']);
    r = el('div', 'row', 'Borrar todo su progreso', g);
    el('button', 'small', 'Borrar', r).onclick = function () { if (window.confirm('¿Borrar todo el progreso? No se puede deshacer.')) { S = fresh(); save(); grown(); } };
    el('p', '', 'El progreso se guarda solo en este aparato. No se envía nada a internet.', g);
  }

  /* No dejar que la página rebote al arrastrar en iOS antiguo */
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, false);

  /* Copia para abrirla sin conexión (iOS 11.3 o posterior, solo en https) */
  if (navigator.serviceWorker && location.protocol === 'https:') navigator.serviceWorker.register('sw.js')['catch'](function () {});

  load(); home();
  window.Regletas = { state: function () { return S; }, set: function (s) { S = s; }, fresh: fresh, pick: pick, record: record, pool: pool, levels: LEVELS, home: home, adventure: adventure, zone: zone, ses: function () { return ses; }, medals: MEDALS, clips: clips, real: REAL, cur: function () { return cur; }, ask: ask, grown: grown };
})();
