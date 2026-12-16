/* MedIT 개발 창구 질문 챗봇
   - 기본: 사이트 안내로 만든 자주 묻는 질문에서 바로 답해요 (키·비용 없음, 서버 없음).
   - 선택: 학생 본인의 Claude API 키를 넣으면 Claude가 더 자세히 답해요. 키는 이 브라우저 탭에만 두고 Anthropic으로만 보내요.
   - 답이 안 되면: 질문 내용을 채운 GitHub 질문 이슈 화면으로 넘겨요.
   대화 내용은 어디에도 저장하지 않아요. */
(function () {
  if (window.__meditQbot) return;
  window.__meditQbot = true;
  var EN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var MAIL = 'hyunjeong.shin@sookmyung.ac.kr';
  var MODEL = 'claude-opus-5-5';
  var KEY_TAB = 'medit-qbot-key';           // 이 탭에서만 (sessionStorage)
  var KEY_BUILDER = 'medit-builder-key-claude'; // 앱 만들기 챗봇에 넣어 둔 키가 있으면 같이 써요

  var T = EN ? {
    open: 'Ask the bot', title: 'Dev Desk helper', close: 'Close',
    hello: 'Hi! Ask me how to use the MedIT Dev Desk. I answer from the site guides. Please don\'t type personal details, passwords or API keys here.',
    ph: 'Type a question', send: 'Send', sug: 'Try:',
    none: 'I couldn\'t find that in the guides. You can ask Claude with your own key, or send it as a GitHub question.',
    more: 'Ask Claude (my key)', issue: 'Send as GitHub question', mail: 'Email instead',
    keyAsk: 'Paste your own Claude API key (sk-ant-…). It stays in this browser tab and goes only to Anthropic. You pay for its use.',
    keyPh: 'sk-ant-...', keySave: 'Use key', keyBad: 'That doesn\'t look like a Claude API key (it starts with sk-ant-).',
    thinking: 'Claude is answering…', err: 'Claude couldn\'t answer: ',
    repoAsk: 'Your repository address (github.com/ID/repo). It is remembered on this device only.',
    repoBad: 'Please check the address. Example: https://github.com/my-id/my-repo',
    pii: 'This looks like it may include personal details or a key. Please remove it first.',
    repoGo: 'Open', sugs: ['Where do I post a question?', 'When will I get an answer?', 'How do I register my repository?', 'How do I get a fix as a PR?']
  } : {
    open: '챗봇에 묻기', title: '개발 창구 도우미', close: '닫기',
    hello: '안녕하세요! 개발 창구 쓰는 법을 물어보세요. 사이트 안내에서 바로 답해요. 개인정보·비밀번호·API 키는 적지 말아 주세요.',
    ph: '궁금한 것을 적어 주세요', send: '보내기', sug: '이런 걸 물어보세요:',
    none: '안내에서 답을 찾지 못했어요. 내 키로 Claude에게 더 물어보거나, GitHub 질문으로 보낼 수 있어요.',
    more: '내 키로 Claude에게 묻기', issue: 'GitHub 질문으로 보내기', mail: '메일로 묻기',
    keyAsk: '내 Claude API 키(sk-ant-…)를 붙여 넣어 주세요. 키는 이 브라우저 탭에만 두고 Anthropic으로만 보내요. 사용료는 내 계정에서 나가요.',
    keyPh: 'sk-ant-...', keySave: '키 쓰기', keyBad: 'Claude API 키가 아닌 것 같아요. sk-ant-로 시작해요.',
    thinking: 'Claude가 답을 쓰고 있어요…', err: 'Claude 답을 받지 못했어요: ',
    repoAsk: '내 저장소 주소(github.com/아이디/저장소)를 넣어 주세요. 이 기기에만 기억해요.',
    repoBad: '주소를 확인해 주세요. 예: https://github.com/my-id/my-repo',
    pii: '개인정보나 키가 들어 있는 것 같아요. 지우고 다시 적어 주세요.',
    repoGo: '열기', sugs: ['질문은 어디에 올려요?', '답은 언제 와요?', '저장소 등록은 어떻게 해요?', '수정안(PR)은 어떻게 받아요?']
  };

  // 자주 묻는 질문: [찾는 말들, 한국어 답, 영어 답]. 링크는 사이트 안 상대 주소만 써요.
  var FAQ = [
    [['어디', '올려', '올리', '질문하', '이슈', 'issue', 'where', 'post', 'ask', 'new issue'],
     '내 저장소의 <b>Issues → New issue → MedIT에 질문하기</b>로 올려요. 제목의 [MedIT 질문]은 지우지 마세요. <a href="issues.html#quick">바로 질문하기</a>에 저장소 주소를 넣으면 양식이 바로 열려요.',
     'In your own repository: <b>Issues → New issue → "MedIT에 질문하기"</b>. Keep the [MedIT 질문] title prefix. The <a href="issues.html#quick">quick-ask box</a> opens the form for you.'],
    [['언제', '시간', '몇 시', '몇시', '빨리', '답이 와', '답변', 'when', 'time', 'how long', 'schedule'],
     '창구는 <b>하루 5번(10·13·16·19·22시)</b> 쌓인 질문에 한꺼번에 답해요. 답은 이슈 댓글로 달리고 알림 메일도 와요.',
     'The desk answers <b>five times a day (10:00, 13:00, 16:00, 19:00, 22:00 Korea time)</b>. Answers arrive as issue comments with an email notice.'],
    [['등록', '세팅', '협업자', 'collaborator', 'invite', '초대', 'register', 'setup', 'set up', '양식 파일', 'template'],
     '<a href="setup.html">GitHub 세팅 카드</a>대로 내 저장소를 만들고 <b>hyunjeongshin83</b>을 협업자(Collaborator)로 초대해요. 그다음 질문·검토 양식 파일 두 개를 <code>.github/ISSUE_TEMPLATE/</code>에 넣고, 세팅 카드 끝의 등록 메일을 보내요. MedIT가 저장소를 창구에 등록하면 그때부터 답이 달려요.',
     'Follow the <a href="setup.html">GitHub setup cards</a>: create your repository, invite <b>hyunjeongshin83</b> as a collaborator, add the two form files to <code>.github/ISSUE_TEMPLATE/</code>, and send the registration email at the end of the cards. Answers start once MedIT registers your repository.'],
    [['검토', '결과', '리뷰', 'review', 'result', '화면', '캡처', 'screenshot', '사이트 주소'],
     '다 만든 뒤에는 <b>MedIT에 결과 검토 신청</b> 이슈를 써요. 게시한 사이트 주소를 적으면 PC·휴대폰 화면과 코드를 함께 보고 오류·보안·고칠 점을 정리해요. 로그인해야 보이는 화면은 캡처를 끌어다 놓아요.',
     'When you are done, open a <b>"MedIT에 결과 검토 신청"</b> issue. Add your site address and Claude checks the PC and phone screens with your code. Drag in screenshots for screens behind a login.'],
    [['수정안', 'pr', '고쳐', '고치', '수정', 'merge', 'fix', 'pull request'],
     '양식의 "원하는 도움"에서 <b>수정안(PR)까지</b>를 고르거나, 답이 달린 뒤 댓글에 <code>/수정</code>을 적으면 요청대로 고친 PR이 내 저장소에 와요. <b>Files changed</b>를 보고 괜찮으면 직접 Merge해요.',
     'Choose <b>"수정안(PR)까지"</b> in the form, or comment <code>/수정</code> after an answer. A pull request with the fix arrives in your repository. Check <b>Files changed</b>, then merge it yourself.'],
    [['더 묻', '추가 질문', '다시', '/질문', '/검토', 'follow', 'again', 'more question'],
     '더 묻고 싶으면 같은 이슈 댓글에 <code>/질문</code>, 고친 뒤 다시 검토받으려면 <code>/검토</code>를 적어요. 다음 회차에 답이 달려요.',
     'Comment <code>/질문</code> on the same issue to ask more, or <code>/검토</code> to get a new review after you fix things. The next run answers it.'],
    [['비용', '무료', '돈', '요금', 'cost', 'free', 'price', 'pay'],
     '창구 이용은 <b>무료</b>예요. 내 AI 도구(내 키로 쓰는 Claude·ChatGPT 등)를 쓰는 비용만 각자 내요.',
     'The desk is <b>free</b> for club members. You only pay for AI tools you use with your own account.'],
    [['키', 'api', 'key', 'secret', '시크릿', '.env', '비밀'],
     'API 키는 <b>내 저장소 Settings → Secrets and variables → Actions</b>에만 넣어요. 코드·이슈·카톡에 올리지 말아요. 실수로 올렸다면 바로 지우고 키를 새로 만든 뒤 담당자에게 알려 주세요.',
     'Put API keys only in <b>Settings → Secrets and variables → Actions</b> of your repository. Never in code, issues or chats. If one leaks, delete it, make a new key and tell the desk.'],
    [['개인정보', '환자', '실명', '학번', '연락처', 'privacy', 'personal', 'patient'],
     '환자 정보, 실명·연락처·학번 같은 개인정보는 올리지 않아요. 공개 저장소의 이슈는 누구나 볼 수 있으니 화면 캡처도 가려 주세요.',
     'Never post patient information or personal details. Issues in public repositories can be seen by anyone, so hide details in screenshots too.'],
    [['게시', '배포', 'pages', 'netlify', '도메인', 'domain', 'publish', 'deploy', '주소'],
     '<b>GitHub Pages</b>는 저장소 Settings → Pages에서 켜요. Netlify나 내 도메인으로 게시해도 돼요. 게시한 주소를 질문·검토 양식의 "결과 화면 주소" 칸에 적어 주세요.',
     'Turn on <b>GitHub Pages</b> in your repository Settings → Pages. Netlify or your own domain also works. Put the published address in the "결과 화면 주소" field.'],
    [['안 달려', '안달려', '안 와', '답이 없', '응답', 'no answer', 'not answered', 'nothing'],
     '확인해 주세요: ① 제목이 [MedIT 질문]·[MedIT 검토]로 시작하나요? ② 저장소 등록과 협업자 초대가 끝났나요? ③ 다음 회차(10·13·16·19·22시)까지 기다렸나요? 그래도 안 되면 메일로 알려 주세요.',
     'Check: 1) Does the title start with [MedIT 질문] or [MedIT 검토]? 2) Is your repository registered and the invite accepted? 3) Did the next run (10·13·16·19·22 KST) pass? If so, email us.'],
    [['메일', '이메일', 'email', 'mail', '행사', '진로', '자료 요청'],
     'GitHub 저장소와 관계없는 문의(행사·자료·진로 등)는 <a href="mailto:' + MAIL + '">' + MAIL + '</a>로 메일 주세요.',
     'For anything not about your repository (events, materials, careers), email <a href="mailto:' + MAIL + '">' + MAIL + '</a>.'],
    [['앱 만들', '앱만들', '빌더', 'builder', '웹앱', 'app'],
     '<a href="builder.html">앱 만들기 챗봇</a>에서 기획서나 화면 녹화를 올리면 내가 고른 AI가 한 파일짜리 웹앱을 만들어 미리보기로 보여 줘요.',
     'The <a href="builder.html">app builder chatbot</a> turns a plan or a screen recording into a one-file web app with a live preview (Korean page).'],
    [['강의', '영상', '동영상', 'c04', 'lecture', 'video', '실습'],
     '<a href="index.html#lecture-video">강의 영상</a>과 <a href="c04-lecture.html">C04 클릭 강의</a>, <a href="c04.html">실습 키트</a>가 있어요.',
     'See the <a href="index.html#lecture-video">lecture video</a>, the <a href="c04-lecture.html">C04 click-through lecture</a> and the <a href="c04.html">practice kit</a> (Korean).']
  ];

  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function find(q) {
    var n = norm(q), best = null, bestScore = 0;
    FAQ.forEach(function (f) {
      var sc = 0;
      f[0].forEach(function (k) { if (n.indexOf(k) >= 0) sc += k.length >= 2 ? 2 : 1; });
      if (sc > bestScore) { bestScore = sc; best = f; }
    });
    return bestScore >= 2 ? best : null;
  }
  // 개인정보·키처럼 보이면 보내지 않아요
  function risky(s) {
    return /sk-ant-|sk-[a-z0-9]{10,}|ghp_|github_pat_|AIza[0-9A-Za-z_-]{10,}|\b01[016789]-?\d{3,4}-?\d{4}\b|\b\d{6}-?[1-4]\d{6}\b/.test(s);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }

  var css = '' +
    'body{padding-bottom:76px}' +
    '#mqb-btn{position:fixed;right:16px;bottom:16px;z-index:2147483000;min-height:52px;padding:0 20px;border-radius:26px;border:0;background:#19d3b0;color:#04211b;font:700 16px/1 "IBM Plex Sans KR",system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);cursor:pointer}' +
    '#mqb{position:fixed;right:16px;bottom:80px;z-index:2147483000;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 110px));display:none;flex-direction:column;background:#121826;color:#eef3f7;border:1px solid #232b3b;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.45);font:15px/1.55 "IBM Plex Sans KR",system-ui,sans-serif;overflow:hidden}' +
    '#mqb.on{display:flex}#mqb *{box-sizing:border-box;min-width:0}' +
    '#mqb header{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #232b3b;font-weight:700}' +
    '#mqb header button{margin-left:auto;min-height:40px;min-width:40px;border:1px solid #232b3b;border-radius:10px;background:transparent;color:#eef3f7;font:inherit;cursor:pointer}' +
    '#mqb .log{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}' +
    '#mqb .m{max-width:88%;padding:9px 12px;border-radius:12px;overflow-wrap:anywhere}' +
    '#mqb .b{background:#0b0f17;border:1px solid #232b3b;align-self:flex-start}#mqb .u{background:#19d3b0;color:#04211b;align-self:flex-end}' +
    '#mqb a{color:#19d3b0}#mqb code{background:#0b0f17;padding:0 4px;border-radius:4px}' +
    '#mqb .acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}' +
    '#mqb .acts button,#mqb .sug button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid #2f3a4f;background:transparent;color:#eef3f7;font:inherit;font-size:14px;cursor:pointer}' +
    '#mqb .sug{display:flex;flex-wrap:wrap;gap:6px}' +
    '#mqb form{display:flex;gap:8px;padding:10px;border-top:1px solid #232b3b}' +
    '#mqb input{flex:1;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #232b3b;background:#0b0f17;color:#eef3f7;font:inherit;font-size:16px}' +
    '#mqb form button{min-height:44px;padding:0 14px;border-radius:10px;border:0;background:#19d3b0;color:#04211b;font:inherit;font-weight:700;cursor:pointer}' +
    '#mqb button:focus-visible,#mqb input:focus-visible,#mqb-btn:focus-visible{outline:3px solid #19d3b0;outline-offset:2px}' +
    '@media print{#mqb,#mqb-btn{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.id = 'mqb-btn'; btn.type = 'button'; btn.textContent = T.open;
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mqb');
  var box = document.createElement('section');
  box.id = 'mqb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.title);
  box.innerHTML = '<header><span>' + esc(T.title) + '</span><button type="button" aria-label="' + esc(T.close) + '">✕</button></header>' +
    '<div class="log" aria-live="polite"></div>' +
    '<form><input type="text" autocomplete="off" aria-label="' + esc(T.ph) + '" placeholder="' + esc(T.ph) + '" maxlength="1500"><button type="submit">' + esc(T.send) + '</button></form>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector('.log'), form = box.querySelector('form'), input = box.querySelector('input');
  var history = []; // 이번 창에서만, 저장하지 않아요
  var started = false, lastQ = '';

  function add(html, who) {
    var d = document.createElement('div'); d.className = 'm ' + (who || 'b');
    if (who === 'u') d.textContent = html; else d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function actions(list) {
    var w = document.createElement('div'); w.className = 'acts';
    list.forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.addEventListener('click', a[1]); w.appendChild(b); });
    log.appendChild(w); log.scrollTop = log.scrollHeight;
  }
  function fallbackActs(q) {
    actions([[T.more, function () { askClaude(q); }], [T.issue, function () { toIssue(q); }], [T.mail, function () { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('[MedIT 개발 창구] 문의'); }]]);
  }
  function open() {
    box.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true; add(esc(T.hello));
      var s = document.createElement('div'); s.className = 'sug';
      T.sugs.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.addEventListener('click', function () { ask(q); }); s.appendChild(b); });
      log.appendChild(s);
    }
    input.focus();
  }
  function close() { box.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', function () { box.classList.contains('on') ? close() : open(); });
  box.querySelector('header button').addEventListener('click', close);
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  function ask(q) {
    q = String(q || '').trim(); if (!q) return;
    if (risky(q)) { add(esc(T.pii)); return; }
    add(q, 'u'); lastQ = q;
    var f = find(q);
    if (f) { add(EN ? f[2] : f[1]); history.push({role: 'user', content: q}, {role: 'assistant', content: (EN ? f[2] : f[1]).replace(/<[^>]+>/g, '')}); }
    else { add(esc(T.none)); fallbackActs(q); }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; input.value = ''; ask(q); });

  // 내 키로 Claude에게 묻기
  function getKey() {
    try { return sessionStorage.getItem(KEY_TAB) || sessionStorage.getItem(KEY_BUILDER) || localStorage.getItem(KEY_BUILDER) || ''; } catch (e) { return ''; }
  }
  function askKey(then) {
    add(esc(T.keyAsk));
    var f = document.createElement('form'); f.className = 'acts'; f.style.display = 'flex'; f.style.width = '100%'; f.style.gap = '6px';
    f.innerHTML = '<input type="password" autocomplete="off" aria-label="Claude API key" placeholder="' + esc(T.keyPh) + '" style="flex:1;min-height:40px;padding:0 10px;border-radius:10px;border:1px solid #232b3b;background:#0b0f17;color:#eef3f7;font-size:16px"><button type="submit">' + esc(T.keySave) + '</button>';
    log.appendChild(f); f.querySelector('input').focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var v = f.querySelector('input').value.trim();
      if (!/^sk-ant-/.test(v)) { add(esc(T.keyBad)); return; }
      try { sessionStorage.setItem(KEY_TAB, v); } catch (err) {}
      f.remove(); then(v);
    });
  }
  function sysPrompt() {
    var guide = FAQ.map(function (f) { return '- ' + f[1].replace(/<[^>]+>/g, ''); }).join('\n');
    return (EN ? 'You help university students use the MedIT Dev Desk, a development help desk for a pharmacy school vibe coding club. Answer in English.'
               : '당신은 숙명여대 약학대학 바이브코딩 동아리 학생들의 MedIT 개발 창구 도우미예요. 한국어로, 짧고 쉬운 문장으로 답해요.') +
      '\n아래 사이트 안내를 근거로 답하고, 안내에 없는 운영 규칙은 지어내지 말고 "GitHub 질문으로 보내 주세요"라고 해요. 일반적인 코딩 질문에는 단계별로 답해요.' +
      ' 개인정보·환자 정보·비밀번호·API 키를 묻거나 받지 마세요. 약 복용량·상호작용 같은 약학 판단은 교수님이나 약사 확인이 필요하다고 말해요.\n\n# 사이트 안내\n' + guide;
  }
  async function askClaude(q) {
    var key = getKey();
    if (!key) { askKey(function () { askClaude(q); }); return; }
    var wait = add(esc(T.thinking));
    try {
      var msgs = history.slice(-8).concat([{role: 'user', content: q}]);
      var res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'anthropic-beta': 'server-side-fallback-2026-07-01'},
        body: JSON.stringify({model: MODEL, max_tokens: 4000, output_config: {effort: 'low'}, fallbacks: 'default', system: sysPrompt(), messages: msgs})
      });
      var j = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + res.status));
      if (j.stop_reason === 'refusal') throw new Error(EN ? 'Claude declined this question.' : 'Claude가 이 질문에는 답하지 않았어요.');
      var text = (j.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('\n').trim();
      wait.innerHTML = esc(text || '…').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
      history.push({role: 'user', content: q}, {role: 'assistant', content: text});
      actions([[T.issue, function () { toIssue(q); }]]);
    } catch (e) {
      wait.textContent = T.err + e.message;
      if (/auth|key|401/i.test(e.message)) { try { sessionStorage.removeItem(KEY_TAB); } catch (err) {} }
      actions([[T.issue, function () { toIssue(q); }]]);
    }
  }

  // GitHub 질문 이슈로 넘기기 (issues.html과 같은 저장소 기억 칸을 써요)
  function parseRepo(v) {
    v = String(v || '').trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/^github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
    var m = v.match(/^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)/); return m ? m[1] + '/' + m[2] : null;
  }
  function openIssue(repo, q) {
    var url = 'https://github.com/' + repo + '/issues/new?template=medit-question.yml&title=' + encodeURIComponent('[MedIT 질문] ' + q.slice(0, 60)) + '&question=' + encodeURIComponent(q);
    window.open(url, '_blank', 'noopener');
  }
  function toIssue(q) {
    var saved = ''; try { saved = localStorage.getItem('medit_repo') || ''; } catch (e) {}
    if (saved) { openIssue(saved, q); return; }
    add(esc(T.repoAsk));
    var f = document.createElement('form'); f.className = 'acts'; f.style.display = 'flex'; f.style.width = '100%'; f.style.gap = '6px';
    f.innerHTML = '<input type="text" inputmode="url" autocomplete="off" aria-label="repository" placeholder="https://github.com/my-id/my-repo" style="flex:1;min-height:40px;padding:0 10px;border-radius:10px;border:1px solid #232b3b;background:#0b0f17;color:#eef3f7;font-size:16px"><button type="submit">' + esc(T.repoGo) + '</button>';
    log.appendChild(f); f.querySelector('input').focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var r = parseRepo(f.querySelector('input').value);
      if (!r) { add(esc(T.repoBad)); return; }
      try { localStorage.setItem('medit_repo', r); } catch (err) {}
      f.remove(); openIssue(r, q);
    });
  }
})();
