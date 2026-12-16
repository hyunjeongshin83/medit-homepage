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
  let fail = 0; for (const [s, n] of results) { console.log(s, n); if (s !== 'ok') fail++; }
  process.exit(fail ? 1 : 0);
})();
