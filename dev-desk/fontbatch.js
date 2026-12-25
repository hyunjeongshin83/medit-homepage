/* 웹 글꼴 한 번에 바꾸기 (2026-12-25)
   한글 글꼴은 조각(파일) 수십 개로 나뉘어 와요. 조각이 하나 올 때마다 브라우저가 화면 전체를 다시 그려서,
   느린 휴대폰에서는 첫 화면이 뜬 뒤 1초 넘게 눌러도 반응이 늦었어요.
   그래서 이 화면에 실제로 보이는 글자에 필요한 조각만 먼저 모아 받고, 다 오면 한 번에 바꿔요.
   글꼴 종류와 모양은 원래 그대로예요. 나머지 조각은 원래처럼 필요할 때 받아요.
   문제가 생기면(오래된 브라우저, 받기 실패, 20초 넘음) 원래 방식대로 글꼴 스타일시트를 켜요. */
(function () {
  var me = document.currentScript;
  var url = me && me.getAttribute('data-css');
  if (!url) return;
  var done = false;
  function fallback() {
    if (done) return;
    done = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = url;
    document.head.appendChild(l);
  }
  if (!window.FontFace || !document.fonts || !window.fetch || !window.Promise) { fallback(); return; }
  var timer = setTimeout(fallback, 20000);

  /* 긴 일을 짧게 나눠서, 그 사이에 누름·스크롤이 먼저 처리되게 해요. */
  function later(fn) { if (window.scheduler && scheduler.yield) scheduler.yield().then(fn); else setTimeout(fn, 0); }
  function chunked(items, size, each, after) {
    var i = 0;
    (function step() {
      var end = Math.min(items.length, i + size);
      for (; i < end; i++) each(items[i]);
      if (i < items.length) later(step); else after();
    })();
  }

  function prop(b, k) {
    var i = b.indexOf(k + ':');
    if (i < 0) return '';
    var j = b.indexOf(';', i);
    return b.slice(i + k.length + 1, j < 0 ? undefined : j).trim();
  }

  function parseFace(b) {
    var ranges = [];
    prop(b, 'unicode-range').split(',').forEach(function (p) {
      p = p.trim().replace(/^U\+/i, '');
      if (!p) return;
      var ab = p.split('-');
      var a = parseInt(ab[0].replace(/\?/g, '0'), 16), z = ab[1] ? parseInt(ab[1], 16) : parseInt(ab[0].replace(/\?/g, 'F'), 16);
      if (!isNaN(a) && !isNaN(z)) ranges.push([a, z]);
    });
    return {
      fam: prop(b, 'font-family').replace(/['"]/g, ''),
      w: parseInt(prop(b, 'font-weight'), 10) || 400,
      st: prop(b, 'font-style') || 'normal',
      src: prop(b, 'src'),
      ur: prop(b, 'unicode-range'),
      ranges: ranges
    };
  }

  /* CSS 글꼴 고르기 규칙(굵기)을 따라, 그 굵기를 그리는 데 쓰일 굵기를 골라요. */
  function pickWeight(want, have) {
    if (have.indexOf(want) >= 0) return want;
    var lo = have.filter(function (w) { return w < want; }).sort(function (a, b) { return b - a; });
    var hi = have.filter(function (w) { return w > want; }).sort(function (a, b) { return a - b; });
    if (want >= 400 && want <= 500) {
      if (want === 400 && have.indexOf(500) >= 0) return 500;
      return lo.length ? lo[0] : hi[0];
    }
    if (want > 500) return hi.length ? hi[0] : lo[0];
    return lo.length ? lo[0] : hi[0];
  }

  function run(css) {
    if (done) return;
    var blocks = css.split('@font-face').slice(1);
    var faces = [];
    chunked(blocks, 120, function (b) {
      var e = b.indexOf('}');
      faces.push(parseFace(e < 0 ? b : b.slice(0, e)));
    }, function () { if (!faces.length) fallback(); else later(function () { collect(faces); }); });
  }

  function collect(faces) {
    if (done) return;
    /* 글꼴 이름·모양·굵기마다 범위를 정렬해 두고 반씩 나눠 찾아요. */
    var groups = {}, weights = {};
    faces.forEach(function (f) {
      var fam = f.fam.toLowerCase(), gk = fam + '|' + f.st + '|' + f.w;
      (groups[gk] = groups[gk] || []);
      f.ranges.forEach(function (r) { groups[gk].push([r[0], r[1], f]); });
      var wk = fam + '|' + f.st;
      weights[wk] = weights[wk] || [];
      if (weights[wk].indexOf(f.w) < 0) weights[wk].push(f.w);
    });
    Object.keys(groups).forEach(function (k) { groups[k].sort(function (a, b) { return a[0] - b[0]; }); });
    function find(arr, cp) {
      var lo = 0, hi = arr.length - 1;
      while (lo <= hi) {
        var mid = (lo + hi) >> 1, r = arr[mid];
        if (cp < r[0]) hi = mid - 1; else if (cp > r[1]) lo = mid + 1; else return r[2];
      }
      return null;
    }
    var famKnown = {};
    faces.forEach(function (f) { famKnown[f.fam.toLowerCase()] = 1; });

    /* 보이는 글자를 글꼴 설정별로 모아요. */
    var texts = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (var n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue && n.nodeValue.trim() && n.parentElement) texts.push(n);
    var styleCache = new Map(), chars = {};
    chunked(texts, 150, function (n) {
      var el = n.parentElement, info = styleCache.get(el);
      if (!info) {
        var cs = getComputedStyle(el);
        info = {
          shown: el.getClientRects().length > 0,
          key: cs.fontFamily + '|' + (cs.fontStyle === 'normal' ? 'normal' : 'italic') + '|' + (parseInt(cs.fontWeight, 10) || 400)
        };
        styleCache.set(el, info);
      }
      if (!info.shown) return;
      var set = chars[info.key] || (chars[info.key] = new Set());
      for (var ch of n.nodeValue) { var cp = ch.codePointAt(0); if (cp > 32) set.add(cp); }
    }, function () { later(function () { resolve(faces, groups, weights, famKnown, find, chars); }); });
  }

  function resolve(faces, groups, weights, famKnown, find, chars) {
    if (done) return;
    var needed = new Set();
    Object.keys(chars).forEach(function (key) {
      var parts = key.split('|'), st = parts[1], w = parseInt(parts[2], 10);
      var stack = parts[0].split(',').map(function (s) { return s.trim().replace(/['"]/g, '').toLowerCase(); });
      var arrs = [];
      for (var s = 0; s < stack.length && famKnown[stack[s]]; s++) {
        var fam = stack[s], useSt = weights[fam + '|' + st] ? st : 'normal';
        var ws = weights[fam + '|' + useSt];
        if (!ws) continue;
        arrs.push(groups[fam + '|' + useSt + '|' + pickWeight(w, ws)] || []);
      }
      if (!arrs.length) return;
      chars[key].forEach(function (cp) {
        for (var a = 0; a < arrs.length; a++) { var f = find(arrs[a], cp); if (f) { needed.add(f); break; } }
      });
    });
    var first = [], objs = [];
    faces.forEach(function (f) {
      var ff = new FontFace(f.fam, f.src, { weight: String(f.w), style: f.st, unicodeRange: f.ur, display: 'swap' });
      objs.push(ff);
      if (needed.has(f)) first.push(ff);
    });
    Promise.all(first.map(function (ff) { return ff.load().catch(function () {}); })).then(function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      /* 받은 조각과 나머지(필요할 때 받는) 조각을 한꺼번에 넣어서 다시 그리기를 한 번만 해요. */
      objs.forEach(function (ff) { document.fonts.add(ff); });
    });
  }

  fetch(url)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (css) {
      /* 글이 다 그려진 뒤 필요한 글자를 세요. */
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { run(css); });
      else run(css);
    })
    .catch(fallback);
})();
