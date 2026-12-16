// MedIT 앱 만들기 챗봇 자동 점검 (체험 모드 + 가짜 응답). 실패하면 exit 1.
const {JSDOM} = require('jsdom'); const fs = require('fs'); const path = require('path'); const assert = require('assert');
const file = process.argv[2] || path.join(__dirname, '..', 'builder.html');
const html = fs.readFileSync(file, 'utf8');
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
  let fail = 0; for (const [s, n] of results) { console.log(s, n); if (s !== 'ok') fail++; }
  process.exit(fail ? 1 : 0);
})();
