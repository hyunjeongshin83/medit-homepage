/* 웹 글꼴 한 번에 바꾸기 (2026-12-25)
   한글 글꼴은 조각(파일) 수십 개로 나뉘어 와요. 조각이 하나 올 때마다 브라우저가 화면 전체를 다시 그려서,
   느린 휴대폰에서는 첫 화면이 뜬 뒤 1초 넘게 눌러도 반응이 늦었어요.
   그래서 이 화면에 실제로 보이는 글자에 필요한 조각만 먼저 모아 받고, 다 오면 한 번에 바꿔요.
   글꼴 종류와 모양은 원래 그대로예요. 나머지 조각은 원래처럼 필요할 때 받아요.
   문제가 생기면(오래된 브라우저, 받기 실패, 20초 넘음) 원래 방식대로 글꼴 스타일시트를 켜요. */
(function () {
  var me = document.currentScript;
  var url = me && me.getAttribute('data-css');
  /* data-first 가 있으면 첫 화면 글자 조각을 먼저 바꿔요(홈페이지). 없으면 한 번에만 바꿔요(개발 창구). */
  var twoStep = !!(me && me.hasAttribute('data-first'));
  if (!url) return;
  url = new URL(url, document.baseURI).href;
  var done = false;
  function fallback() {
    if (done) return;
    done = true;
    document.documentElement.classList.remove('fbw');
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
    var ws = prop(b, 'font-weight') || '400', wp = ws.split(/\s+/).map(function (x) { return parseInt(x, 10); });
    /* 글꼴 파일 주소는 CSS 파일 자리를 기준으로 바꿔 둬요(사이트 안 글꼴). */
    var src = prop(b, 'src').replace(/url\((['"]?)([^'")]+)\1\)/g, function (_, q, u) { return 'url("' + new URL(u, url).href + '")'; });
    return {
      fam: prop(b, 'font-family').replace(/['"]/g, ''),
      ws: ws,
      lo: wp[0] || 400,
      hi: wp[1] || wp[0] || 400,
      st: prop(b, 'font-style') || 'normal',
      src: src,
      ur: prop(b, 'unicode-range'),
      ranges: ranges
    };
  }

  /* CSS 글꼴 고르기 규칙(굵기)을 따라, 그 굵기를 그리는 데 쓰일 글꼴(굵기 범위)을 골라요. */
  function pickWeight(want, list) {
    for (var i = 0; i < list.length; i++) if (list[i].lo <= want && want <= list[i].hi) return list[i].ws;
    var below = list.filter(function (x) { return x.hi < want; }).sort(function (a, b) { return b.hi - a.hi; });
    var above = list.filter(function (x) { return x.lo > want; }).sort(function (a, b) { return a.lo - b.lo; });
    if (want >= 400 && want <= 500) {
      var to500 = above.filter(function (x) { return x.lo <= 500; });
      if (want === 400 && to500.length) return to500[0].ws;
      return below.length ? below[0].ws : (above.length ? above[0].ws : null);
    }
    if (want > 500) return above.length ? above[0].ws : (below.length ? below[0].ws : null);
    return below.length ? below[0].ws : (above.length ? above[0].ws : null);
  }

  function run(css) {
    if (done) return;
    var blocks = css.split('@font-face').slice(1);
    var faces = [];
    chunked(blocks, 120, function (b) {
      var e = b.indexOf('}');
      var f = parseFace(e < 0 ? b : b.slice(0, e));
      f.i = faces.length;
      faces.push(f);
    }, function () { if (!faces.length) fallback(); else later(function () { collect(faces); }); });
  }

  function collect(faces) {
    if (done) return;
    /* 글꼴 이름·모양·굵기마다 범위를 정렬해 두고 반씩 나눠 찾아요. */
    var groups = {}, weights = {};
    faces.forEach(function (f) {
      var fam = f.fam.toLowerCase(), gk = fam + '|' + f.st + '|' + f.ws;
      (groups[gk] = groups[gk] || []);
      f.ranges.forEach(function (r) { groups[gk].push([r[0], r[1], f]); });
      var wk = fam + '|' + f.st;
      weights[wk] = weights[wk] || [];
      if (!weights[wk].some(function (x) { return x.ws === f.ws; })) weights[wk].push({ ws: f.ws, lo: f.lo, hi: f.hi });
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      g.sort(function (a, b) { return a[0] - b[0]; });
      /* 범위가 겹칠 수 있어서, 앞쪽 범위들의 가장 큰 끝값도 적어 둬요. */
      var mx = -1;
      g.forEach(function (r) { mx = Math.max(mx, r[1]); r[3] = mx; });
    });
    function find(arr, cp) {
      var lo = 0, hi = arr.length - 1, last = -1;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (arr[mid][0] <= cp) { last = mid; lo = mid + 1; } else hi = mid - 1; }
      /* 여러 조각이 같은 글자를 가지면 브라우저처럼 CSS에서 나중에 적은 조각을 골라요. */
      var best = null;
      for (var k = last; k >= 0 && arr[k][3] >= cp; k--) if (arr[k][1] >= cp && (!best || arr[k][2].i > best.i)) best = arr[k][2];
      return best;
    }
    var famKnown = {};
    faces.forEach(function (f) { famKnown[f.fam.toLowerCase()] = 1; });

    /* 보이는 글자를 글꼴 설정별로 모아요. */
    var texts = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (var n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue && n.nodeValue.trim() && n.parentElement) texts.push(n);
    var styleCache = new Map(), chars = {}, top1 = {};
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
      if (twoStep && info.top === undefined) { var rc = el.getBoundingClientRect(); info.top = rc.top < innerHeight && rc.bottom > 0; }
      if (info.top) {
        var set1 = top1[info.key] || (top1[info.key] = new Set());
        for (var ch1 of n.nodeValue) { var cp1 = ch1.codePointAt(0); if (cp1 > 32) set1.add(cp1); }
      }
    }, function () {
      /* 입력칸의 안내 글자·값과 고른 항목 글자도 그 칸의 글꼴로 그려져요. */
      document.querySelectorAll('input[placeholder],textarea[placeholder],input[value],textarea,select,button,[aria-label]').forEach(function (el) {
        if (!el.getClientRects().length) return;
        var t = (el.getAttribute('placeholder') || '') + (el.value || '') + (el.tagName === 'SELECT' && el.selectedOptions && el.selectedOptions[0] ? el.selectedOptions[0].text : '');
        if (!t) return;
        var cs = getComputedStyle(el);
        var key = cs.fontFamily + '|' + (cs.fontStyle === 'normal' ? 'normal' : 'italic') + '|' + (parseInt(cs.fontWeight, 10) || 400);
        var set = chars[key] || (chars[key] = new Set());
        for (var ch of t) { var cp = ch.codePointAt(0); if (cp > 32) set.add(cp); }
      });
      later(function () { resolve(faces, groups, weights, famKnown, find, chars, top1); });
    });
  }

  var GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|emoji|math|fangsong|-apple-system|blinkmacsystemfont)$/;

  function resolve(faces, groups, weights, famKnown, find, chars, top1) {
    if (done) return;
    function need(map, withBasic) {
      var out = new Set();
      Object.keys(map).forEach(function (key) {
        var parts = key.split('|'), st = parts[1], w = parseInt(parts[2], 10);
        var stack = parts[0].split(',').map(function (x) { return x.trim().replace(/['"]/g, '').toLowerCase(); });
        var arrs = [];
        for (var s = 0; s < stack.length; s++) {
          var fam = stack[s].replace(/ fbw$/, ''); /* 구역별로 나눠 바꾸려고 붙인 다른 이름(… FBW)은 원래 글꼴로 봐요 */
          if (GENERIC.test(fam)) break; /* sans-serif 같은 기본 글꼴 이름에서 멈춰요 */
          if (!famKnown[fam]) continue; /* 기기에 없을 수도 있는 글꼴(예: HCR Dotum)은 건너뛰고 다음 글꼴을 봐요 */
          var useSt = weights[fam + '|' + st] ? st : 'normal';
          var ws = weights[fam + '|' + useSt];
          if (!ws) continue;
          arrs.push(groups[fam + '|' + useSt + '|' + pickWeight(w, ws)] || []);
        }
        if (!arrs.length) return;
        /* 나중에 그려질 숫자·영문(예: 움직이는 글자, 시각)도 같은 때에 바꾸려고 기본 영문 조각은 늘 함께 받아요. */
        if (withBasic) [0x41, 0x61, 0x30].forEach(function (cp) { var f0 = find(arrs[0], cp); if (f0) out.add(f0); });
        map[key].forEach(function (cp) {
          for (var a = 0; a < arrs.length; a++) { var f = find(arrs[a], cp); if (f) { out.add(f); break; } }
        });
      });
      return out;
    }
    var needed = need(chars, true);
    var neededTop = need(top1, false);
    var objs = [], topObjs = [], restObjs = [];
    /* 글꼴 조각(개발 창구는 870개쯤) 만들기도 잘게 나눠서, 그 사이 누름이 먼저 처리되게 해요. */
    chunked(faces, 150, function (f) {
      var ff = new FontFace(f.fam, f.src, { weight: f.ws, style: f.st, unicodeRange: f.ur, display: 'swap' });
      objs.push({ ff: ff, f: f });
      if (twoStep && neededTop.has(f)) topObjs.push(ff); else if (needed.has(f)) restObjs.push(ff);
    }, start);
    function loadAll(list) { return Promise.all(list.map(function (ff) { return ff.load().catch(function () {}); })); }
    /* 1) 첫 화면에 보이는 글자의 조각을 먼저 받아 바꿔요(첫 화면이 빨리 제 모양이 돼요).
       2) 나머지 조각을 다 받으면 한 번 더 바꾸고, 남은 조각은 필요할 때 받게 넣어 둬요. 다시 그리기는 두 번이에요. */
    function start() {
    loadAll(topObjs).then(function () {
      if (done) return;
      topObjs.forEach(function (ff) { document.fonts.add(ff); });
      return loadAll(restObjs);
    }).then(function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      var order = waitingParts();
      /* 받은 조각만 지금 넣어요. 글꼴 조각을 넣을 때마다 브라우저가 쪽 전체를 다시 배치하는데, 넣은 조각이 많을수록
         그 배치가 느려져요(홈페이지 4배 느린 휴대폰 기준 약 0.24초 → 0.12초). 아직 안 받은 조각(접힌 글·나중에 나올 글에만
         쓰이는 글자)은 화면이 한가해진 뒤 한 번에 넣어요. 그 전에 그런 글자가 나오면 잠깐 기본 글꼴로 보였다가 바뀌어요. */
      var rest = [];
      objs.forEach(function (o) {
        if (topObjs.indexOf(o.ff) >= 0) return;
        if (o.ff.status === 'loaded') document.fonts.add(o.ff); else rest.push(o.ff);
      });
      releaseParts(order);
      addLater(rest);
    });
    }
  }

  /* 남은 조각은 쪽이 다 뜨고 조금 지난 뒤, 브라우저가 한가할 때 한 번에 넣어요. 다른 탭으로 가면 바로 넣어요. */
  function addLater(list) {
    if (!list.length) return;
    var added = false;
    function addAll() {
      if (added) return;
      added = true;
      list.forEach(function (ff) { document.fonts.add(ff); });
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) addAll(); });
    setTimeout(function () {
      if (window.requestIdleCallback) requestIdleCallback(addAll, { timeout: 4000 }); else addAll();
    }, 6000);
  }

  /* 홈페이지(<html class="fbw">)는 첫 화면 밖 구역이 같은 글꼴의 다른 이름(… FBW)을 써요. 웹 글꼴로 바꾸면 글자가 많은 쪽에서
     다시 그리기가 한 번에 0.2초 넘게 걸려 그동안 누름이 늦어요. 그래서 첫 화면만 먼저 바꾸고, 나머지 구역은 화면에서
     가까운 순서로 한 그림(프레임)에 하나씩 원래 이름으로 돌려 바꿔요. 다 바꾼 뒤의 모습은 원래와 똑같아요. */
  function waitingParts() {
    var root = document.documentElement;
    if (!root.classList.contains('fbw')) return null;
    var vh = innerHeight || 800;
    return [].slice.call(document.querySelectorAll('main>section:not(:first-child),footer')).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, d: r.bottom < 0 ? -r.bottom : (r.top > vh ? r.top - vh : 0) };
    }).sort(function (a, b) { return a.d - b.d; }).map(function (x) { return x.el; });
  }
  function releaseParts(order) {
    if (!order) return;
    var root = document.documentElement, i = 0;
    function all() { for (; i < order.length; i++) order[i].classList.add('fbw-ok'); }
    if (document.hidden || !window.requestAnimationFrame) { all(); return; }
    /* 화면을 안 보고 있으면(다른 탭) 그림을 안 그리므로 남은 구역을 한 번에 바꿔요. */
    document.addEventListener('visibilitychange', function () { if (document.hidden) all(); });
    function step() {
      if (i >= order.length) return;
      order[i++].classList.add('fbw-ok');
      requestAnimationFrame(step);
    }
    requestAnimationFrame(function () { requestAnimationFrame(step); });
  }

  fetch(url)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (css) {
      /* 글이 다 그려진 뒤 필요한 글자를 세요. */
      /* 다른 스크립트(defer)가 화면을 다 만든 뒤(DOMContentLoaded 다음)에 세요. */
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      var dclDone = document.readyState === 'complete' || (nav && nav.domContentLoadedEventEnd > 0);
      if (dclDone) run(css);
      else document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { run(css); }, 0); });
    })
    .catch(fallback);
})();
