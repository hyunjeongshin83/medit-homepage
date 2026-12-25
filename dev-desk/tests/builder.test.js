// MedIT 앱 만들기 챗봇 자동 점검 (체험 모드 + 가짜 응답). 실패하면 exit 1.
const {JSDOM} = require('jsdom'); const fs = require('fs'); const path = require('path'); const assert = require('assert');
const file = process.argv[2] || path.join(__dirname, '..', 'builder.html');
/* builder.html 은 스크립트를 builder.js 로 따로 둬요. 시험에서는 그 자리에 내용을 넣어 그대로 돌려요. */
const html = fs.readFileSync(file, 'utf8').replace(/<script src="builder\.js[^"]*"><\/script>/, () => '<script>' + fs.readFileSync(path.join(path.dirname(file), 'builder.js'), 'utf8') + '<\/script>');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B = (d, t) => [...d.querySelectorAll('button')].find(b => b.textContent === t);
const results = [];
function make(fetchImpl){
  const errors = [];
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.test/builder.html',
    beforeParse(w){ w.fetch = fetchImpl; w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.open = () => null;
      w.addEventListener('error', e => errors.push(e.message)); w.console.error = (...a) => errors.push(a.join(' ')); }});
  return {dom, w: dom.window, d: dom.window.document, errors};
}
async function check(name, fn){ try { await fn(); results.push(['ok', name]); } catch (e) { results.push(['FAIL', name + ': ' + e.message]); } }
function sse(chunks){ const enc = new TextEncoder(); let i = 0; return {ok: true, status: 200, body: {getReader: () => ({read: async () => i < chunks.length ? {value: enc.encode(chunks[i++]), done: false} : {done: true}})}}; }
(async () => {
  await check('체험 모드: 만들기→미리보기→고치기→게시하기', async () => {
    const {w, d, errors} = make(async () => { throw new Error('no network'); });
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '이 기획서로 만들기').click(); await sleep(20);
    assert.ok([...d.querySelectorAll('.msg.bot')].pop().textContent.includes('빈칸'), '빈칸 안내 없음');
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(800);
    const f = d.querySelector('iframe'); assert.ok(f, '미리보기 없음');
    assert.strictEqual(f.getAttribute('sandbox'), 'allow-scripts allow-forms allow-modals', 'sandbox 바뀜');
    assert.ok(f.srcdoc.includes('localStorage'), '저장소 대체 스크립트 없음');
    d.getElementById('vTablet').click(); assert.strictEqual(d.querySelector('iframe').style.width, '796px', '태블릿 미리보기가 실제 768px 폭이 아님');
    d.getElementById('vWide').click(); assert.strictEqual(d.querySelector('iframe').style.width, '1440px', '넓게 미리보기가 실제 1440px 폭이 아님');
    for (const id of ['vTablet', 'vWide', 'vCode', 'vPhone']) d.getElementById(id).click();
    B(d, '반응형으로 바꾸기').click(); await sleep(800);
    d.getElementById('pubBtn').click(); assert.ok(d.getElementById('pubUrl'), '게시하기 카드 없음');
    d.getElementById('dbBtn').click(); assert.ok(d.getElementById('db_projectId'), 'DB 카드 없음');
    B(d, '안드로이드 APK 만들기').click(); assert.ok(d.getElementById('and_appId'), 'APK 카드 없음');
    d.getElementById('evalBtn').click(); B(d, 'AI 사전 점검 받기').click(); await sleep(50);
    assert.ok(d.querySelector('.report').textContent.includes('점검'), '게시 전 평가 없음');
    d.getElementById('noteBtn').click(); B(d, 'AI 화면 검토').click(); await sleep(50);
    assert.ok(d.getElementById('note_0').value.length > 0, '화면 검토 없음');
    const st = JSON.parse(w.localStorage.getItem('medit-builder-v1'));
    assert.ok(st.log.length >= 2, '수정 기록 없음');
    assert.ok(!JSON.stringify(w.localStorage).includes('"demo"'), '키가 localStorage에 남음');
    assert.deepStrictEqual(errors, []);
  });
  await check('개인정보 든 자료 막기', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    const up = d.getElementById('upIn'); const f = new w.File(['name,phone\n홍,010-1234-5678\n'], 'p.csv', {type: 'text/csv'}); if (!f.text) f.text = async () => 'name,phone\n홍,010-1234-5678\n';
    Object.defineProperty(up, 'files', {value: [f]}); up.dispatchEvent(new w.Event('change')); await sleep(100);
    assert.strictEqual(d.querySelectorAll('.chip').length, 0, '개인정보 파일이 올라감');
    assert.deepStrictEqual(errors, []);
  });
  for (const prov of ['claude', 'openai', 'gemini', 'openrouter', 'xai']) await check('AI 호출 형식: ' + prov, async () => {
    const calls = [];
    const {w, d, errors} = make(async (url, opt = {}) => {
      calls.push({url, opt});
      if (!opt.method) return {ok: true, status: 200, json: async () => prov === 'gemini' ? {models: [{name: 'models/gemini-pro-latest', supportedGenerationMethods: ['generateContent']}]} : {data: [{id: prov === 'claude' ? 'claude-opus-5-5' : prov === 'xai' ? 'grok-x' : 'gpt-x', created: 1}]}};
      if (prov === 'claude') return sse(['data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"됐어요\\n```html\\n<p>A</p>\\n```"}}\n\n', 'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":3}}\n\n']);
      if (prov === 'gemini') return sse(['data: {"candidates":[{"content":{"parts":[{"text":"됐어요\\n```html\\n<p>A</p>\\n```"}]},"finishReason":"STOP"}]}\n\n']);
      return sse(['data: {"choices":[{"delta":{"content":"됐어요\\n```html\\n<p>A</p>\\n```"},"finish_reason":"stop"}]}\n\n', 'data: [DONE]\n\n']);
    });
    d.getElementById('provIn').value = prov; d.getElementById('provIn').dispatchEvent(new w.Event('change'));
    d.getElementById('keyIn').value = 'k'; B(d, '키 저장').click(); await sleep(50);
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(100);
    assert.ok(calls.some(c => c.opt.method === 'POST'), 'POST 없음');
    assert.ok(d.querySelector('iframe') && d.querySelector('iframe').srcdoc.includes('<p>A</p>'), '앱이 미리보기에 안 뜸');
    assert.deepStrictEqual(errors, []);
  });
  for (const prov of ['claude', 'gemini', 'openai']) await check('참조 링크: ' + prov, async () => {
    const posts = [];
    const {w, d, errors} = make(async (url, opt = {}) => {
      if (!opt.method) return {ok: true, status: 200, json: async () => prov === 'gemini' ? {models: [{name: 'models/gemini-pro-latest', supportedGenerationMethods: ['generateContent']}]} : {data: [{id: prov === 'claude' ? 'claude-opus-5-5' : 'gpt-x', created: 1}]}};
      const body = JSON.parse(opt.body); posts.push(body);
      if (posts.length === 1 && prov === 'claude') return {ok: false, status: 400, json: async () => ({error: {message: 'web fetch off'}}), text: async () => '{"error":{"message":"web fetch off"}}'};
      if (prov === 'claude') return sse(['data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"됐어요\\n```html\\n<p>A</p>\\n```"}}\n\n']);
      if (prov === 'gemini') return sse(['data: {"candidates":[{"content":{"parts":[{"text":"됐어요\\n```html\\n<p>A</p>\\n```"}]},"finishReason":"STOP"}]}\n\n']);
      return sse(['data: {"choices":[{"delta":{"content":"됐어요\\n```html\\n<p>A</p>\\n```"},"finish_reason":"stop"}]}\n\n', 'data: [DONE]\n\n']);
    });
    d.getElementById('provIn').value = prov; d.getElementById('provIn').dispatchEvent(new w.Event('change'));
    d.getElementById('keyIn').value = 'k'; B(d, '키 저장').click(); await sleep(50);
    const li = d.getElementById('linkIn'); li.value = 'https://www.mfds.go.kr/a 식약처 안내\nhttps://x.test/p?token=abc 비밀\n그냥 글자'; li.dispatchEvent(new w.Event('change'));
    const stl = JSON.parse(w.localStorage.getItem('medit-builder-v1')).links;
    assert.strictEqual(stl.length, 1, '링크 거르기 실패');
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(150);
    const user = JSON.stringify(posts[posts.length - 1]);
    assert.ok(user.includes('www.mfds.go.kr/a') && user.includes('참고 자료'), '링크가 요청에 없음');
    if (prov === 'claude') { assert.ok(posts[0].tools && posts[0].tools[0].type === 'web_fetch_20260318', 'web_fetch 없음'); assert.ok(!posts[1].tools, '400 뒤 다시 보내기 없음'); }
    if (prov === 'gemini') assert.ok(posts[0].tools && posts[0].tools[0].url_context, 'url_context 없음');
    if (prov !== 'gemini') assert.ok([...d.querySelectorAll('.msg.bot')].some(m => m.textContent.includes('주소와 설명만')), '링크 못 읽음 안내 없음');
    assert.ok(d.querySelector('iframe').srcdoc.includes('<p>A</p>'), '앱 없음');
    assert.ok(d.querySelector('iframe').srcdoc.includes('www.mfds.go.kr/a'), '참고 자료 칸 없음');
    assert.deepStrictEqual(errors, []);
  });
  await check('기획서 파일로 7칸 채우기(체험)', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '올린 기획서로 7칸 채우기').click(); await sleep(20);
    assert.ok([...d.querySelectorAll('.msg.bot')].pop().textContent.includes('자료 올리기'), '파일 없을 때 안내 없음');
    const up = d.getElementById('upIn'); const f = new w.File(['누구: 대학생\n문제: 약을 잊음'], 'plan.md', {type: 'text/markdown'}); if (!f.text) f.text = async () => '누구: 대학생\n문제: 약을 잊음';
    Object.defineProperty(up, 'files', {value: [f]}); up.dispatchEvent(new w.Event('change')); await sleep(100);
    B(d, '올린 기획서로 7칸 채우기').click(); await sleep(100);
    assert.ok(d.getElementById('f_who').value.length > 0, '7칸이 안 채워짐');
    assert.deepStrictEqual(errors, []);
  });
  await check('기획서 파일로 7칸 채우기(실제 응답)', async () => {
    const {w, d, errors} = make(async (url, opt = {}) => {
      if (!opt.method) return {ok: true, status: 200, json: async () => ({data: [{id: 'claude-opus-5-5', created: 1}]})};
      const body = JSON.parse(opt.body); const u = JSON.stringify(body.messages);
      if (!u.includes('할머니')) throw new Error('올린 자료가 요청에 없음');
      return sse(['data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"```json\\n{\\"who\\":\\"혈압약 먹는 할머니 1명\\",\\"problem\\":\\"아침약 헷갈림\\",\\"features\\":\\"체크\\",\\"data\\":\\"날짜\\",\\"screens\\":\\"1개\\",\\"done\\":\\"체크됨\\",\\"not\\":\\"로그인\\"}\\n```"}}\n\n']);
    });
    d.getElementById('keyIn').value = 'k'; B(d, '키 저장').click(); await sleep(50);
    const up = d.getElementById('upIn'); const f = new w.File(['누구: 혈압약 먹는 할머니'], 'plan.txt', {type: 'text/plain'}); if (!f.text) f.text = async () => '누구: 혈압약 먹는 할머니';
    Object.defineProperty(up, 'files', {value: [f]}); up.dispatchEvent(new w.Event('change')); await sleep(100);
    B(d, '올린 기획서로 7칸 채우기').click(); await sleep(150);
    assert.strictEqual(d.getElementById('f_who').value, '혈압약 먹는 할머니 1명', '자료로 7칸이 안 채워짐');
    assert.deepStrictEqual(errors, []);
  });
  await check('디자인 칸: 비워도 만들기, 참고 사이트는 참조 링크로', async () => {
    const posts = [];
    const {w, d, errors} = make(async (url, opt = {}) => {
      if (!opt.method) return {ok: true, status: 200, json: async () => ({data: [{id: 'claude-opus-5-5', created: 1}]})};
      posts.push(JSON.parse(opt.body));
      return sse(['data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"됐어요\\n```html\\n<p>A</p>\\n```"}}\n\n']);
    });
    d.getElementById('keyIn').value = 'k'; B(d, '키 저장').click(); await sleep(50);
    assert.ok(d.getElementById('f_design'), '디자인 칸 없음');
    B(d, '예시로 채우기').click(); d.getElementById('f_design').value = '';
    B(d, '이 기획서로 만들기').click(); await sleep(150);
    assert.ok(d.querySelector('iframe') && d.querySelector('iframe').srcdoc.includes('<p>A</p>'), '디자인 칸 비우면 못 만듦');
    assert.ok(!JSON.stringify(posts[0].messages).includes('디자인 (선택)'), '빈 디자인 칸이 요청에 들어감');
    d.getElementById('resetBtn').click(); await sleep(30);
    B(d, '예시로 채우기').click(); d.getElementById('f_design').value = '파란색 둥근 버튼, 참고 https://www.mfds.go.kr/design';
    B(d, '이 기획서로 만들기').click(); await sleep(150);
    const p1 = posts.filter(x => JSON.stringify(x.messages).includes('다음 기획서로')).pop();
    const u = JSON.stringify(p1.messages);
    assert.ok(u.includes('파란색 둥근 버튼'), '디자인 칸이 요청에 없음');
    assert.ok(u.includes('www.mfds.go.kr/design'), '참고 사이트가 참조 링크로 안 들어감');
    assert.ok(p1.system && JSON.stringify(p1.system).includes('디자인 칸'), '디자인 규칙 없음');
    assert.deepStrictEqual(errors, []);
  });
  await check('구현 점검(체험) + 만족도', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    w.MEDIT_TEST_MS = 300;
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(800);
    const rb = [...d.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === '만족도 4점'); assert.ok(rb, '만족도 단추 없음'); rb.click();
    let st = JSON.parse(w.localStorage.getItem('medit-builder-v1'));
    assert.strictEqual(st.log[st.log.length - 1].sat, 4, '만족도 저장 안 됨');
    d.getElementById('checkBtn').click(); B(d, '구현 점검 시작').click(); await sleep(2500);
    const rep = [...d.querySelectorAll('.report')].pop().textContent;
    assert.ok(rep.includes('구현 점수') && rep.includes('93점'), '구현 점수 없음: ' + rep.slice(0, 80));
    assert.ok(rep.includes('AI별 비교') && rep.includes('4.0점'), 'AI별 비교·만족도 없음');
    st = JSON.parse(w.localStorage.getItem('medit-builder-v1'));
    assert.ok(st.checks && st.checks.length === 1 && st.log.some(l => l.ask === '구현 점검'), '점검 기록 없음');
    assert.ok(!d.querySelector('iframe[aria-hidden]'), '숨은 테스트 창이 남음');
    assert.deepStrictEqual(errors, []);
  });
  await check('구현 점검 100점까지 자동으로 고치기(체험)', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    w.MEDIT_TEST_MS = 300;
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(800);
    d.getElementById('checkBtn').click(); B(d, '구현 점검 시작').click(); await sleep(3000);
    let rep = [...d.querySelectorAll('.report')].pop().textContent;
    assert.ok(rep.includes('93점'), '처음 점수가 93점이 아님: ' + rep.slice(0, 80));
    const fx = B(d, '100점까지 자동으로 고치기'); assert.ok(fx, '100점 고치기 단추 없음');
    assert.ok([...d.querySelectorAll('.card li')].some(li => li.textContent.includes('데이터 칸')), '부족한 점 목록 없음');
    fx.click(); await sleep(5000);
    rep = [...d.querySelectorAll('.report')].pop().textContent;
    assert.ok(rep.includes('100점'), '100점이 안 됨: ' + rep.slice(0, 120));
    assert.ok(d.querySelector('.pv iframe, iframe').srcdoc.includes('id="med"'), '고친 앱에 약 이름 칸 없음');
    assert.ok([...d.querySelectorAll('.msg.bot')].some(m => m.textContent.includes('100점이 됐어요')), '100점 안내 없음');
    const st = JSON.parse(w.localStorage.getItem('medit-builder-v1'));
    assert.strictEqual(st.checks.length, 2, '다시 점검 기록 수가 다름');
    assert.ok(!d.querySelector('iframe[aria-hidden]'), '숨은 테스트 창이 남음');
    assert.deepStrictEqual(errors, []);
  });
  await check('자동 클릭 테스트 동작', async () => {
    const lit = html.match(/const HARNESS = ('[\s\S]*?<\\\/script>');/); assert.ok(lit, 'HARNESS 없음');
    const H = eval(lit[1]);
    const app = '<!DOCTYPE html><html><head><style>.x{color:#b91c1c}</style></head><body><button id="b">오늘 먹음</button><div id="w"><span class="d x">✗</span></div><script>document.getElementById("b").onclick=function(){var w=document.getElementById("w");w.innerHTML="<span class=\\"d\\">✓</span>"}<\/script>' + H + '</body></html>';
    const run = async steps => { const dom = new JSDOM(app, {runScripts: 'dangerously'}); const r = new Promise(ok => dom.window.addEventListener('message', e => { if (e.data && e.data.medit === 'testResult') ok(e.data); })); await sleep(20); dom.window.postMessage({medit: 'test', id: 'x', steps}, '*'); return await r; };
    assert.strictEqual((await run([{do: 'expect', sel: '.d.x', min: 1, color: 'red'}])).ok, true, '색 확인 실패');
    assert.strictEqual((await run([{do: 'click', text: '오늘 먹음'}, {do: 'expect', sel: '#w .d:last-child', text: '✓'}])).ok, true, '클릭 후 확인 실패');
    assert.strictEqual((await run([{do: 'click', sel: '#없음'}])).ok, false, '없는 버튼을 통과로 봄');
    assert.strictEqual((await run([{do: 'expect', text: '없는 글'}])).ok, false, '없는 글을 통과로 봄');
    const rl = await run([{do: 'click', text: '오늘 먹음'}, {do: 'reload'}, {do: 'expect', text: '없는 글'}]);
    assert.ok(rl.reload === true && rl.at === 2 && rl.store && rl.store.localStorage, '새로고침 때 저장 내용을 넘기지 않음');
    const app2 = '<!DOCTYPE html><html><body><p id="m" hidden>저장 완료</p><button id="s">저장</button><script>var msg="저장 완료";<\/script>' + H + '</body></html>';
    const dom2 = new JSDOM(app2, {runScripts: 'dangerously'}); const r2 = new Promise(ok => dom2.window.addEventListener('message', e => { if (e.data && e.data.medit === 'testResult') ok(e.data); })); await sleep(20);
    dom2.window.postMessage({medit: 'test', id: 'y', steps: [{do: 'expect', text: '저장 완료'}]}, '*');
    assert.strictEqual((await r2).ok, false, '스크립트·숨은 글을 보인 글로 봄');
    const bh = html.match(/const NOSEND = ('[\s\S]*?<\\\/script>');/); assert.ok(bh && eval(bh[1]).includes("connect-src 'none'"), '테스트 중 서버 저장 막기 없음');
  });
  await check('키 눈 단추·아이콘·색', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    const k = d.getElementById('keyIn'), e = d.getElementById('keyEye');
    assert.ok(e, '눈 단추 없음'); assert.strictEqual(k.type, 'password');
    k.value = 'demo'; e.click(); assert.strictEqual(k.type, 'text', '눈을 눌러도 안 보임'); assert.strictEqual(e.getAttribute('aria-pressed'), 'true');
    e.click(); assert.strictEqual(k.type, 'password', '다시 눌러도 안 숨겨짐');
    e.click(); B(d, '키 저장').click(); await sleep(30);
    for (const id of ['keyBtn','dbBtn','pubBtn','photoBtn','iconBtn','checkBtn','evalBtn','logBtn','resetBtn']) assert.ok(d.querySelector('#' + id + ' svg.i use'), id + ' 아이콘 없음');
    assert.ok(d.querySelector('link[rel=icon]'), '파비콘 없음');
    assert.ok(/--bur:#8a1c3c/.test(html) && /--blue:#3370e8/.test(html) && !/#2f6fe4|#8db8ff|#d0557c/.test(html) && /--bg:#0b0b0e/.test(html), '버건디·블루·검은 바탕 색 없음');
    assert.deepStrictEqual(errors, []);
  });
  await check('개편: 기획서→키→하고 싶은 말, 왼쪽 결과, 안내 카드', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    const secs = [...d.querySelectorAll('.wrap > section')]; assert.ok(secs[0].classList.contains('pv'), '결과 화면이 왼쪽(먼저)이 아님');
    const h3 = [...d.querySelectorAll('#chat .card h3')].map(h => h.textContent);
    assert.ok(h3.indexOf('1. 기획서 올리기') >= 0 && h3.indexOf('1. 기획서 올리기') < h3.indexOf('2. AI 고르고 내 API 키 넣기'), '순서가 기획서→키가 아님: ' + h3.join('/'));
    assert.strictEqual(d.querySelector('header img.logo').getAttribute('src'), 'pour_icon.png', '약병 아이콘 아님');
    assert.strictEqual(d.querySelector('link[rel=icon]').getAttribute('href'), 'pour_icon.png', '파비콘이 약병 아이콘 아님');
    d.getElementById('ask').value = '약 체크 앱'; d.getElementById('send').click(); await sleep(20);
    assert.ok([...d.querySelectorAll('.msg.bot')].pop().textContent.includes('키'), '키 없이 보낼 때 안내 없음');
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    assert.ok([...d.querySelectorAll('#chat .card h3')].some(h => h.textContent === '3. 하고 싶은 말 보내기'), '3단계 카드 없음');
    d.getElementById('ask').value = '자기 전 약 체크 앱'; d.getElementById('send').click(); await sleep(1200);
    assert.ok(d.querySelector('iframe'), '하고 싶은 말만으로 앱이 안 만들어짐');
    let st = JSON.parse(w.localStorage.getItem('medit-builder-v1')); assert.ok(st.spec && st.spec.who, '기획서 자동 정리 안 됨');
    const g = d.querySelector('.card.guide'); assert.ok(g && g.querySelectorAll('.gap').length === 2, '안내 카드 없음');
    assert.strictEqual(st.autoN, 1);
    B(d, '이걸로 고치기').click(); await sleep(1500);
    st = JSON.parse(w.localStorage.getItem('medit-builder-v1'));
    assert.ok(st.log.length >= 2 && /오늘은 이미 먹었어요/.test(st.log[st.log.length - 1].ask), '안내 카드로 고치기 안 됨');
    assert.strictEqual(st.autoN, 2, '고친 뒤 다시 분석 안 함');
    B(d, '이걸로 고치기').click(); await sleep(1500);
    st = JSON.parse(w.localStorage.getItem('medit-builder-v1')); assert.strictEqual(st.autoN, 3, '세 번째 분석 안 함');
    const g3 = d.querySelector('.card.guide'); assert.ok(g3 && /찾지 못했어요/.test(g3.textContent) && /100점/.test(g3.textContent), '다 고친 뒤 빠진 곳 없음 안내가 없음');
    assert.strictEqual(st.gapN, 0, '부족한 점 수가 저장 안 됨');
    const nx = [...d.querySelectorAll('.card.ok')].pop().textContent; assert.ok(/✓ 부족한 점 고치기/.test(nx) && /지금 할 일: 구현 점검 100점/.test(nx), '다음 단계가 구현 점검으로 안 넘어감: ' + nx.slice(0, 120));
    B(d, '구현 점검').click(); await sleep(30); assert.ok(B(d, '구현 점검 시작'), '지금 할 일 단추로 구현 점검이 안 열림');
    B(d, '이 단계 건너뛰기').click(); await sleep(30);
    assert.ok(/지금 할 일: 반응형/.test([...d.querySelectorAll('.card.ok')].pop().textContent), '건너뛰기 뒤 다음 단계로 안 넘어감');
    assert.ok(d.querySelector('.card.guide') === null || !/분석 4번째/.test(d.querySelector('.card.guide').textContent), '4번째 자동 분석이 돔');
    assert.deepStrictEqual(errors, []);
  });
  await check('안드로이드 APK: 빌드 설정·아이콘·받는 주소', async () => {
    const puts = [];
    const fetchImpl = async (u, o) => {
      if (o && o.method === 'PUT') { puts.push([decodeURIComponent(u.split('/contents/')[1]), JSON.parse(o.body)]); return {ok: true, status: 201, json: async () => ({commit: {html_url: 'x'}})}; }
      if (String(u).includes('/contents/')) return {ok: false, status: 404, json: async () => ({})};
      throw new Error('no network');
    };
    const {w, d, errors} = make(fetchImpl);
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(800);
    const i0 = html.indexOf('const APK_WORKFLOW = `'), i1 = html.indexOf('`;\n', i0);
    const wf = eval(html.slice(i0 + 'const APK_WORKFLOW = '.length, i1 + 1));
    assert.ok(!/uses: android-actions\/setup-android/.test(wf), '없어진 tools 패키지를 받는 setup-android가 남아 있음');
    assert.ok(/apk-latest/.test(wf) && /contents: write/.test(wf) && /\$\{\{ github\.token \}\}/.test(wf), 'Release 올리기 단계 없음');
    assert.ok(/medit-icon\.png/.test(wf) && /versionCode \$GITHUB_RUN_NUMBER/.test(wf) && /debug\.keystore/.test(wf), '아이콘·버전·같은 서명 키 단계 없음');
    B(d, '안드로이드 APK 만들기').click(); await sleep(30);
    const set = (id, v) => { d.getElementById(id).value = v; };
    set('and_owner', 'stu'); set('and_repo', 'app'); set('and_tok', 'github_pat_test'); set('and_appName', '약 체크');
    B(d, '빌드 환경 자동으로 보내기').click(); await sleep(300);
    const paths = puts.map(p => p[0]);
    assert.deepStrictEqual(paths, ['index.html', 'medit-android.json', '.github/workflows/medit-android.yml'], '보낸 파일: ' + paths.join(','));
    const link = [...d.querySelectorAll('a')].find(a => a.textContent === 'APK 받는 주소');
    assert.ok(link && link.href === 'https://github.com/stu/app/releases/download/apk-latest/app.apk', 'APK 받는 주소 없음');
    assert.ok(B(d, '빌드 끝났는지 보기'), '빌드 상태 단추 없음');
    assert.deepStrictEqual(errors, []);
  });
  await check('APK 빌드 확인: 방금 보낸 버전만 준비됨으로, 권한 없으면 Actions 안내', async () => {
    let n = 0, runsMode = 'old';
    const fetchImpl = async (u, o) => {
      if (o && o.method === 'PUT') { n++; return {ok: true, status: 201, json: async () => ({commit: {sha: 'sha' + n}})}; }
      if (String(u).includes('/contents/')) return {ok: false, status: 404, json: async () => ({})};
      if (String(u).includes('/actions/workflows/medit-android.yml/runs')) {
        assert.ok(/branch=main/.test(String(u)), '브랜치로 걸러 묻지 않음');
        if (runsMode === 'noperm') return {ok: false, status: 403, json: async () => ({})};
        const runs = [{head_sha: 'oldsha', status: 'completed', conclusion: 'success', html_url: 'x'}];
        if (runsMode === 'new') runs.unshift({head_sha: 'sha3', status: 'completed', conclusion: 'success', html_url: 'y'});
        return {ok: true, status: 200, json: async () => ({workflow_runs: runs})};
      }
      throw new Error('no network');
    };
    const {w, d, errors} = make(fetchImpl);
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    B(d, '예시로 채우기').click(); B(d, '이 기획서로 만들기').click(); await sleep(800);
    B(d, '안드로이드 APK 만들기').click(); await sleep(30);
    assert.ok(d.body.textContent.includes('Actions: Read-only'), '토큰 안내에 Actions 읽기 권한 없음');
    const set = (id, v) => { d.getElementById(id).value = v; };
    set('and_owner', 'stu'); set('and_repo', 'app'); set('and_tok', 'github_pat_test'); set('and_appName', '약 체크');
    B(d, '빌드 환경 자동으로 보내기').click(); await sleep(300);
    const status = () => B(d, '빌드 끝났는지 보기').parentNode.nextElementSibling;
    B(d, '빌드 끝났는지 보기').click(); await sleep(50);
    assert.ok(/아직 시작되지 않았어요/.test(status().textContent), '예전 빌드를 준비됨으로 봄: ' + status().textContent);
    runsMode = 'new'; B(d, '빌드 끝났는지 보기').click(); await sleep(50);
    assert.ok(/APK가 준비됐어요/.test(status().textContent), '방금 보낸 버전 빌드를 못 찾음');
    runsMode = 'noperm'; B(d, '빌드 끝났는지 보기').click(); await sleep(50);
    assert.ok(/Actions: Read-only/.test(status().textContent), '권한 없을 때 Actions 안내 없음');
    assert.deepStrictEqual(errors, []);
  });
  await check('AI 분석: 끄고 켜도 단추가 남고, 다음 할 일에서 다시 부를 수 있음', async () => {
    const {w, d, errors} = make(async () => { throw new Error('x'); });
    d.getElementById('keyIn').value = 'demo'; B(d, '키 저장').click(); await sleep(30);
    d.getElementById('ask').value = '약 체크 앱'; d.getElementById('send').click(); await sleep(1200);
    B(d, '자동 분석 끄기').click(); await sleep(20);
    assert.ok(d.querySelector('.card.guide'), '끄기를 누르면 안내 카드가 사라짐');
    assert.ok(B(d, '자동 분석 켜기') && B(d, '한 번 더 분석'), '켜기·한 번 더 분석 단추가 사라짐');
    B(d, '자동 분석 켜기').click(); await sleep(20); assert.ok(B(d, '자동 분석 끄기'), '다시 켜기 안 됨');
    B(d, '이걸로 고치기').click(); await sleep(1500); B(d, '이걸로 고치기').click(); await sleep(1500);
    let st = JSON.parse(w.localStorage.getItem('medit-builder-v1')); assert.strictEqual(st.autoN, 2, '다시 켠 뒤 다시 세지 않음');
    assert.ok(B(d, 'AI로 부족한 점 찾기'), '자동 분석을 다 쓴 뒤 다시 부를 단추 없음');
    B(d, 'AI로 부족한 점 찾기').click(); await sleep(500);
    assert.ok(/분석 3번째/.test(d.querySelector('.card.guide').textContent), 'AI로 부족한 점 찾기가 안 됨');
    assert.deepStrictEqual(errors, []);
  });
  let fail = 0; for (const [s, n] of results) { console.log(s, n); if (s !== 'ok') fail++; }
  process.exit(fail ? 1 : 0);
})();
