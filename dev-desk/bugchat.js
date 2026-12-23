/* MedIT 버그 리포트 단추 (학생 앱에 한 줄로 넣어요)
   <script src="https://hyunjeongshin83.github.io/medit-homepage/dev-desk/bugchat.js" data-repo="내아이디/내저장소" defer></script>
   - 화면 이름·주소·오류 문구·기기를 모아 "내 저장소"의 새 이슈 양식을 채워 열어요.
   - 키·토큰·비밀번호를 받지 않고, 아무것도 저장하거나 보내지 않아요. 이슈는 학생이 GitHub에서 직접 올려요.
   - 제목이 [버그 수정]으로 시작하고, 내 저장소에 medit-bugfix.yml이 있으면 Claude가 고친 브랜치를 만들어요. */
(function () {
  'use strict';
  var me = document.currentScript;
  var repo = String((me && me.dataset.repo) || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
  var PREFIX = '[버그 수정] ';
  var MAX_URL = 7500;
  var errs = [];
  function keep(msg) { msg = String(msg || '').slice(0, 300); if (msg && errs.indexOf(msg) < 0) { errs.push(msg); if (errs.length > 5) errs.shift(); } }
  window.addEventListener('error', function (e) { keep((e.message || '오류') + (e.filename ? ' (' + e.filename.split(/[?#]/)[0].split('/').pop() + ':' + (e.lineno || '') + ')' : '')); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; keep('Promise: ' + (r && r.message ? r.message : r)); });
  var ce = console.error;
  console.error = function () { try { keep(Array.prototype.map.call(arguments, function (a) { return a && a.message ? a.message : String(a); }).join(' ')); } catch (x) {} return ce.apply(console, arguments); };

  var RISKY = /(sk-ant-[\w-]{6,}|sk-[\w-]{20,}|ghp_\w{10,}|github_pat_\w{10,}|gh[ousr]_\w{10,}|AIza[\w-]{20,}|xox[bp]-[\w-]+|01[016789][- ]?\d{3,4}[- ]?\d{4}|\d{6}[- ]?[1-4]\d{6}|password\s*[:=]|비밀번호\s*[:=])/i;
  var VALID = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo);

  function el(tag, attrs, text) { var n = document.createElement(tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; }
  var css = '#medit-bug-btn{position:fixed;left:14px;bottom:14px;z-index:2147483000;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#8a1c3c;color:#fff;font:700 15px/1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}' +
    '#medit-bug{position:fixed;left:10px;right:10px;bottom:68px;max-width:420px;max-height:78vh;overflow:auto;z-index:2147483001;background:#16161a;color:#f2f2f4;border:1px solid #33333b;border-radius:16px;padding:16px;font:15px/1.5 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;display:none;word-break:keep-all;box-sizing:border-box}' +
    '#medit-bug.on{display:block}#medit-bug h2{font-size:17px;margin:0 0 8px}#medit-bug label{display:block;margin:10px 0 4px;font-weight:700;font-size:14px}' +
    '#medit-bug textarea,#medit-bug input{width:100%;box-sizing:border-box;font:16px/1.4 system-ui,sans-serif;padding:8px;border-radius:8px;border:1px solid #3a3a44;background:#0e0e12;color:#f2f2f4}' +
    '#medit-bug textarea{min-height:64px}#medit-bug .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#medit-bug button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #3a3a44;background:#22222a;color:#f2f2f4;font:700 15px system-ui,sans-serif;cursor:pointer}' +
    '#medit-bug button.go{background:#3370e8;border-color:#3370e8;color:#fff}#medit-bug .msg{font-size:13px;color:#c9c9d2;margin-top:8px}#medit-bug .bad{color:#ff9db0}#medit-bug :focus-visible{outline:2px solid #6aa0ff;outline-offset:2px}';
  function build() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    var btn = el('button', {type: 'button', id: 'medit-bug-btn', 'aria-expanded': 'false', 'aria-controls': 'medit-bug'}, '🐞 버그 리포트');
    var box = el('div', {id: 'medit-bug', role: 'dialog', 'aria-label': '버그 리포트'});
    box.innerHTML = '<h2>이 화면 버그 알리기</h2>' +
      '<div class="msg" data-k="where"></div>' +
      '<label for="mb-what">무엇이 안 되나요? (필수)</label><textarea id="mb-what" placeholder="예: 저장 단추를 눌러도 목록에 안 떠요"></textarea>' +
      '<label for="mb-want">원래 어떻게 돼야 하나요?</label><textarea id="mb-want" placeholder="예: 누르면 목록 맨 위에 보여야 해요"></textarea>' +
      '<label for="mb-steps">다시 나타나게 하는 순서</label><textarea id="mb-steps" placeholder="1. 약 이름 입력&#10;2. 저장 누르기"></textarea>' +
      '<label for="mb-err">이 화면에서 잡힌 오류 문구 (고쳐도 돼요)</label><textarea id="mb-err"></textarea>' +
      '<div class="row"><button type="button" class="go" data-k="send">내 저장소에 이슈로 올리기</button><button type="button" data-k="close">닫기</button></div>' +
      '<div class="msg" data-k="out" role="status"></div>' +
      '<div class="msg">환자정보·개인정보·비밀번호·API 키는 적지 마세요. 이 단추는 아무것도 저장하거나 보내지 않아요. 다음 화면에서 GitHub에 로그인해 직접 올려요.</div>';
    document.body.appendChild(btn); document.body.appendChild(box);
    var $ = function (k) { return box.querySelector('[data-k="' + k + '"]'); };
    var out = $('out');
    function where() { return (document.title || '(제목 없음)') + ' · ' + location.pathname + (location.hash || ''); }
    function open() {
      box.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
      $('where').textContent = '화면: ' + where();
      var e = box.querySelector('#mb-err'); if (!e.value) e.value = errs.join('\n');
      box.querySelector('#mb-what').focus();
      if (!VALID) { out.textContent = '이 페이지의 data-repo 값이 "아이디/저장소" 모양이 아니에요. 넣은 코드 한 줄을 확인해 주세요.'; out.className = 'msg bad'; }
      else checkRepo();
    }
    function close() { box.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    var checked = '';
    function checkRepo() {
      if (checked || !window.fetch) return;
      checked = 'wait';
      fetch('https://api.github.com/repos/' + repo, {headers: {Accept: 'application/vnd.github+json'}}).then(function (r) {
        checked = r.status === 200 ? 'public' : r.status === 404 ? 'missing' : 'unknown';
        if (checked === 'missing') { out.textContent = repo + ' 저장소를 찾지 못했어요. 비공개 저장소라면 GitHub에 로그인돼 있으면 그대로 열려요. 아니면 data-repo 철자를 확인해 주세요.'; out.className = 'msg'; }
      }).catch(function () { checked = 'unknown'; });
    }
    function body() {
      var v = function (id) { return box.querySelector(id).value.trim(); };
      return [
        '### 무엇이 안 되나요?', v('#mb-what'), '',
        '### 원래 어떻게 돼야 하나요?', v('#mb-want') || '(안 적음)', '',
        '### 다시 나타나게 하는 순서', v('#mb-steps') || '(안 적음)', '',
        '### 화면', where(), location.origin + location.pathname, '',
        '### 오류 문구', '```text', (v('#mb-err') || '(잡힌 오류 없음)').slice(0, 1500), '```', '',
        '### 기기', (navigator.userAgent || '').slice(0, 160) + ' · 화면 너비 ' + window.innerWidth + 'px', '',
        '---', '버그 수정 모드: 저장소에 medit-bugfix.yml이 있으면 Claude가 이 이슈를 보고 고친 브랜치를 만들어요. 병합은 내가 직접 해요.'
      ].join('\n');
    }
    $('send').addEventListener('click', function () {
      var what = box.querySelector('#mb-what').value.trim();
      if (!VALID) return;
      if (!what) { out.textContent = '무엇이 안 되는지 한 줄은 적어 주세요.'; out.className = 'msg bad'; box.querySelector('#mb-what').focus(); return; }
      var b = body();
      if (RISKY.test(b)) { out.textContent = '키·비밀번호·전화번호·주민번호처럼 보이는 글자가 있어요. 지우고 다시 눌러 주세요.'; out.className = 'msg bad'; return; }
      var title = PREFIX + what.split('\n')[0].slice(0, 60);
      var head = 'https://github.com/' + repo + '/issues/new?title=' + encodeURIComponent(title) + '&body=';
      var url = head + encodeURIComponent(b);
      if (url.length > MAX_URL) {
        // 한글은 주소로 바꾸면 9배까지 길어져요. 바꾼 뒤 길이가 한도 안에 들 때까지 줄여요.
        var note = '\n\n(내용이 길어 줄였어요. 나머지는 이슈에 붙여 넣어 주세요.)', lo = 0, hi = b.length;
        while (lo < hi) { var mid = Math.ceil((lo + hi) / 2); if ((head + encodeURIComponent(b.slice(0, mid) + note)).length <= MAX_URL) lo = mid; else hi = mid - 1; }
        url = head + encodeURIComponent(b.slice(0, lo) + note);
      }
      window.open(url, '_blank', 'noopener');
      out.textContent = 'GitHub 새 이슈 화면을 열었어요. 내용을 확인하고 Submit new issue(또는 Create)를 눌러요.'; out.className = 'msg';
    });
    $('close').addEventListener('click', close);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    btn.addEventListener('click', function () { box.classList.contains('on') ? close() : open(); });
    window.MeditBugChat = {open: open, close: close, url: function () { return 'https://github.com/' + repo + '/issues/new'; }, _body: body};
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
