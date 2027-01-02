// 쪽 안 스크립트를 등록값(sha256 해시)으로만 실행되게 하는 도구예요.
// node tools/csp-hash.mjs --write : 각 쪽의 CSP script-src 에 지금 스크립트의 해시를 다시 적어요.
// node tools/csp-hash.mjs --check : 적힌 해시와 지금 스크립트가 다르면 실패해요(스크립트를 고친 뒤 --write 를 잊으면 여기서 걸려요).
// 해시가 하나라도 있으면 브라우저는 'unsafe-inline' 을 무시해요. 'unsafe-inline' 은 아주 오래된 브라우저용으로만 남겨 둬요.
// 앱 만들기(builder.html·builder_sc.html)는 미리보기(srcdoc)가 이 정책을 물려받아 학생 코드가 막히므로 넣지 않았어요.
// C04(c04.html)·질문 보내기(test.html)는 학생 코드를 따로 떼어 낸 preview-frame.html 에서 돌려서 넣을 수 있어요.
import fs from 'fs';
import crypto from 'crypto';

export const PAGES = [
  'index.html', 'medit-en.html', 'medit-tech.html', 'index2.html', 'medit-booking.html', 'medit-install.html',
  'dev-desk/index.html', 'dev-desk/issues.html', 'dev-desk/setup.html', 'dev-desk/survey.html',
  'dev-desk/c04.html', 'dev-desk/test.html', 'dev-desk/c04-lecture.html', 'dev-desk/books.html', 'dev-desk/devknow.html',
  'dev-desk/en.html', 'dev-desk/winfix.html'
];
// 스크립트 파일이 innerHTML 로 만드는 단추의 on… 값이에요. 그 파일에서 바꾸면 여기도 바꿔요.
export const DYNAMIC_HANDLERS = { 'index.html': ['refreshKaersData()'] };

const sha = t => "'sha256-" + crypto.createHash('sha256').update(t, 'utf8').digest('base64') + "'";
const unent = s => s.replace(/&(#x[0-9a-f]+|#\d+|quot|amp|lt|gt|apos|#39);/gi, (m, e) => {
  e = e.toLowerCase();
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'" }[e];
});

export function wanted(file, html) {
  const scripts = [], handlers = new Set(DYNAMIC_HANDLERS[file] || []);
  const body = html.replace(/<!--[\s\S]*?-->/g, '');
  for (const m of body.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?(application\/(ld\+)?json|importmap|text\/template)/i.test(m[1])) continue;
    scripts.push(m[2]);
  }
  for (const m of body.matchAll(/\son[a-z]+=(?:"([^"]*)"|'([^']*)')/gi)) {
    if (/<(script|style)/i.test(body.slice(Math.max(0, m.index - 1), m.index))) continue;
    handlers.add(unent(m[1] ?? m[2]));
  }
  const hs = [...new Set(scripts.map(sha))], hh = [...handlers].map(sha);
  return { hashes: [...hs, ...[...new Set(hh)].filter(h => !hs.includes(h))], unsafeHashes: handlers.size > 0 };
}

export function scriptSrc(file, html) {
  const m = html.match(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")/);
  if (!m) throw new Error(file + ': CSP meta 가 없어요');
  const dir = m[2].split(';').map(s => s.trim()).find(s => s.startsWith('script-src '));
  return { m, dir };
}

function build(file, html) {
  const { m, dir } = scriptSrc(file, html);
  const w = wanted(file, html);
  const keep = dir.split(/\s+/).slice(1).filter(t => !/^'sha256-|^'unsafe-hashes'$/.test(t));
  const next = ['script-src', ...keep, ...(w.unsafeHashes ? ["'unsafe-hashes'"] : []), ...w.hashes].join(' ');
  return html.replace(m[0], m[1] + m[2].replace(dir, next) + m[3]);
}

const mode = process.argv[2];
if (mode === '--write' || mode === '--check') {
  let bad = 0;
  for (const f of PAGES) {
    const html = fs.readFileSync(f, 'utf8'), out = build(f, html);
    if (out === html) { console.log('ok', f); continue; }
    if (mode === '--write') { fs.writeFileSync(f, out); console.log('적음', f, wanted(f, html).hashes.length + '개'); }
    else { bad++; console.log('어긋남', f, '— node tools/csp-hash.mjs --write 를 돌려 주세요'); }
  }
  if (bad) process.exit(1);
}
