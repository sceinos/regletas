/* Diez criaturas propias, una por regleta. Dibujadas en SVG, sin imágenes. ES5. */
(function () {
  'use strict';
  var COL = ['', '#f4f4f0', '#d8322c', '#8cc63f', '#ee7fae', '#f9d31c', '#1c8a48', '#3b3b44', '#9a5d38', '#2f74c9', '#f08a24'];
  var INK = '#3a2e25';
  function sh(tag, a) { var s = '<' + tag, k; for (k in a) s += ' ' + k + '="' + a[k] + '"'; return s + '/>'; }
  function ell(x, y, rx, ry, f, rot) { var a = { cx: x, cy: y, rx: rx, ry: ry, fill: f }; if (rot) a.transform = 'rotate(' + rot + ' ' + x + ' ' + y + ')'; return sh('ellipse', a); }
  function path(d, f) { return sh('path', { d: d, fill: f }); }
  function mirror(s) { return s + '<g transform="translate(200 0) scale(-1 1)">' + s + '</g>'; }
  function tint(hex, k) {              // k>0 aclara, k<0 oscurece
    var o = '#', i, v;
    for (i = 1; i < 7; i += 2) { v = parseInt(hex.substr(i, 2), 16); v = Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); o += ('0' + v.toString(16)).slice(-2); }
    return o;
  }
  /* Lo que va detrás y delante del cuerpo en cada una */
  var PARTS = {
    1: function (c, l) { return [mirror(ell(74, 48, 15, 40, c, -10) + ell(74, 50, 7, 26, '#f3b6c8', -10)), '']; },
    2: function (c, l, d) { return [path('M150 150 C200 150 196 96 170 78 C174 100 160 108 146 118 Z', c) + path('M180 98 C190 112 184 128 172 134 C178 120 176 108 170 96 Z', '#fff'), mirror(path('M58 84 L46 34 L88 62 Z', c) + path('M60 72 L54 48 L74 62 Z', d))]; },
    3: function (c, l, d) { return ['', ell(100, 42, 11, 26, d) + ell(76, 50, 10, 24, l, -32) + ell(124, 50, 10, 24, l, 32)]; },
    4: function (c, l, d) { return [path('M156 158 C196 166 198 116 176 108 C184 130 172 142 150 138 Z', d), mirror(path('M54 88 L52 36 L92 62 Z', c) + path('M61 74 L60 52 L77 63 Z', '#fff')) + mirror('<path d="M56 126 L30 120 M56 134 L30 138" fill="none"/>')]; },
    5: function (c, l, d) { var s = '', i, a; for (i = 0; i < 5; i++) { a = Math.PI * (1 + i / 4); s += ell(100 + Math.cos(a) * 62, 104 + Math.sin(a) * 58, 26, 26, '#f7a81b'); } return [s, '']; },
    6: function (c, l, d) { var s = '', i, a, x, y; for (i = 0; i < 6; i++) { a = 200 + i * 28; s += '<g transform="rotate(' + (a + 90) + ' 100 118)">' + path('M84 60 L100 26 L116 60 Z', l) + '</g>'; } return [s, '']; },
    7: function (c, l, d) { return [mirror(path('M52 118 C30 70 14 72 4 66 C8 88 4 104 10 124 C20 116 26 122 30 134 C38 126 46 130 54 142 Z', '#6d5aa8')), mirror(path('M60 78 L62 34 L92 60 Z', c)) + path('M100 66 L104 76 L114 76 L106 83 L109 93 L100 87 L91 93 L94 83 L86 76 L96 76 Z', '#f9d31c')]; },
    8: function (c, l, d) { var s = '', i; for (i = 0; i < 8; i++) s += ell(37 + i * 18, 170 + (i % 2) * 6, 10, 20, i % 2 ? l : c, (i - 3.5) * -7); return [s, '']; },
    9: function (c, l, d) { return [path('M152 146 C176 150 178 128 194 120 C196 138 200 146 192 158 C186 170 160 172 146 162 Z', d) + mirror(ell(38, 138, 12, 28, d, 36)), path('M90 62 L100 10 L110 62 Z', '#fff2c4') + '<path d="M94 46 L107 40 M96 32 L104 27" fill="none"/>']; },
    10: function (c, l, d) { return [mirror(path('M54 112 C32 58 16 56 2 48 C6 74 0 96 6 120 C18 110 28 118 34 132 Z', l)) + path('M148 156 C184 170 192 138 186 116 L198 112 L182 92 L170 114 L178 116 C178 136 168 142 148 138 Z', c), mirror(path('M66 74 C52 58 54 40 60 28 C68 42 80 50 90 60 Z', '#fff2c4'))]; }
  };
  function rodBelly(n, y, f) {
    var w = Math.min(15, 84 / n), x = 100 - w * n / 2, s = sh('rect', { x: x, y: y, width: w * n, height: 17, rx: 4, fill: f, 'stroke-width': 3 }), i;
    for (i = 1; i < n; i++) s += '<path d="M' + (x + i * w) + ' ' + y + ' v17" stroke-width="2.5"/>';
    return s;
  }
  function star(x, y, r, f) { return '<path stroke="none" fill="' + f + '" d="M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z"/>'; }
  /* fase: 0 huevo, 1 bebé, 2 grande, 3 leyenda */
  function draw(n, st, shine) {
    var c = COL[n], l = tint(c, 0.45), d = tint(c, -0.28), s = '', i, p, ink = shine ? '#b88700' : INK;
    if (st === 0) {
      s = ell(100, 114, 54, 68, '#fffaf0');
      for (i = 0; i < n; i++) s += '<circle cx="' + (100 + Math.cos(i * 2.4) * (8 + i * 3.6)) + '" cy="' + (116 + Math.sin(i * 2.4) * (10 + i * 4.4)) + '" r="' + (n > 6 ? 7 : 10) + '" fill="' + c + '" stroke-width="2.5"/>';
    } else {
      p = PARTS[n](c, l, d);
      if (st === 3) s += '<circle cx="100" cy="104" r="96" fill="#fff3b8" stroke="none"/>';
      s += p[0];
      if (n !== 8) s += mirror(ell(74, 180, 19, 11, d));
      if (st > 1 && n !== 7 && n !== 9 && n !== 10) s += mirror(ell(38, 132, 11, 21, c, 32));
      s += ell(100, 122, 62, 60, c) + '<ellipse cx="80" cy="84" rx="18" ry="9" fill="#fff" opacity=".35" stroke="none" transform="rotate(-24 80 84)"/>';
      s += p[1];
      s += mirror('<circle cx="77" cy="112" r="16" fill="#fff" stroke-width="4"/><circle cx="80" cy="114" r="8.5" fill="' + INK + '" stroke="none"/><circle cx="83" cy="110" r="3" fill="#fff" stroke="none"/>');
      s += '<path d="M89 131 Q100 ' + (st > 1 ? 143 : 139) + ' 111 131" fill="' + (st > 1 ? '#fff' : 'none') + '" stroke-width="4"/>';
      s += rodBelly(n, 156, n === 7 ? '#77778a' : tint(c, -0.22));
      if (st === 3) s += path('M72 ' + 62 + ' L68 30 L86 44 L100 22 L114 44 L132 30 L128 62 Z', '#f9d31c');
      if (st === 1) s = '<g transform="translate(24 44) scale(.76)">' + s + '</g>';
    }
    if (shine) s += star(26, 40, 16, '#f2b600') + star(176, 30, 20, '#f2b600') + star(180, 170, 13, '#f2b600') + star(20, 160, 11, '#f2b600');
    return '<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><g stroke="' + ink + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">' + s + '</g></svg>';
  }
  /* Nublo se ha llevado los colores: los devuelve con cada acierto */
  function nublo(hit, total, bare) {
    var s = path('M40 140 C8 140 8 98 40 96 C40 56 92 44 108 74 C128 52 170 68 162 100 C196 102 192 140 160 140 Z', hit >= total ? '#fff' : '#aab4c4'), i;
    s += '<circle cx="80" cy="100" r="7" fill="' + INK + '"/><circle cx="122" cy="100" r="7" fill="' + INK + '"/>';
    s += hit >= total ? '<path d="M86 118 Q101 132 116 118" fill="none"/>' : '<path d="M88 124 Q101 114 114 124 M68 86 L88 92 M134 86 L114 92" fill="none"/>';
    for (i = 0; i < total && !bare; i++) s += '<circle cx="' + (100 + (i - (total - 1) / 2) * 27) + '" cy="172" r="11" stroke-width="4" fill="' + (i < hit ? COL[2 + i] : '#e6e6e6') + '"/>';
    return '<svg viewBox="0 ' + (bare ? '40 200 106' : '0 200 190') + '" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><g stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">' + s + '</g></svg>';
  }
  window.Criaturas = { col: COL, draw: draw, nublo: nublo, names: ['', 'Unito', 'Dosi', 'Tresko', 'Cuatrín', 'Cincolín', 'Seisón', 'Sietín', 'Ochito', 'Nuevix', 'Diezor'] };
})();
