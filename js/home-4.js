/* index.html 에서 옮긴 스크립트 (2026-12-25, HTML 크기·첫 화면 속도). 순서는 원래 자리대로 defer 로 이어서 돌아요. */

function toggleLogoState(el){
  var svg = el.querySelector('.logo-svg');
  if(!svg) return;
  var pulse = svg.querySelector('.pulse-icon');
  var check = svg.querySelector('.check-icon');
  if(!pulse || !check) return;
  if(pulse.style.display !== 'none'){
    pulse.style.display = 'none';
    check.style.display = '';
    svg.style.transform = 'scale(1.15)';
    setTimeout(function(){ svg.style.transform = ''; }, 200);
  } else {
    pulse.style.display = '';
    check.style.display = 'none';
  }
}



// ============================================
// DEMO 06: KAERS Data-Powered AI Response (Live Mode)
// 실시간 원격 데이터 + 날짜 스크리닝 NEW 감지
// ============================================
window.KAERS_DATA = null;
window.KAERS_REFRESH_LOG = [];

const KAERS_REMOTE_URL = 'kaers-sample-data.json';
const KAERS_SEEN_KEY = 'medit_kaers_last_seen';

async function fetchKaersFresh(){
  const url = KAERS_REMOTE_URL + '?t=' + Date.now();
  // 사용자 지정 헤더(Cache-Control·Pragma)를 넣으면 브라우저가 CORS 사전 요청을 보내는데,
  // raw.githubusercontent.com 이 이를 403으로 거절해 데모가 항상 실패했다(2026-10-27 QA). 헤더 없이
  // 주소 뒤 ?t= 값과 cache:'no-store' 만으로 캐시를 피한다.
  const resp = await fetch(url, {cache: 'no-store'});
  if(!resp.ok) throw new Error('HTTP ' + resp.status);
  return await resp.json();
}

function formatTimestamp(date){
  const pad = n => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth()+1) + '-' + pad(date.getDate()) + ' ' +
         pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
}

function logRefresh(message, isError){
  const ts = formatTimestamp(new Date());
  window.KAERS_REFRESH_LOG.unshift({time: ts, msg: message, error: !!isError});
  if(window.KAERS_REFRESH_LOG.length > 5) window.KAERS_REFRESH_LOG = window.KAERS_REFRESH_LOG.slice(0, 5);
  const logEl = document.getElementById('kaersRefreshLog');
  if(logEl){
    logEl.style.display = 'block';
    logEl.innerHTML = window.KAERS_REFRESH_LOG.map(l => {
      const color = l.error ? 'var(--coral)' : 'var(--mint)';
      const icon = l.error ? '✗' : '✓';
      return '<div style="color:' + color + '">[' + l.time + '] ' + icon + ' ' + escapeHtml(l.msg) + '</div>';
    }).join('');
  }
}

function updateStatus(text, color, bg){
  const el = document.getElementById('kaersStatus');
  if(!el) return;
  el.textContent = text;
  el.style.color = color;
  el.style.background = bg;
}

function updateMeta(){
  const el = document.getElementById('kaersDataMeta');
  if(!el) return;
  if(window.KAERS_DATA){
    const drugCount = window.KAERS_DATA.drugs.length;
    const updated = window.KAERS_DATA._meta && window.KAERS_DATA._meta.last_updated || 'unknown';
    const version = window.KAERS_DATA._meta && window.KAERS_DATA._meta.version || '1.0';
    const fetchedAt = formatTimestamp(new Date());
    el.innerHTML = '<strong style="color:var(--mint)">' + drugCount + '개 의약품</strong> · v' + escapeHtml(version) + ' · 데이터 갱신일: ' + escapeHtml(updated) + ' · 가져온 시각: ' + fetchedAt;
  } else {
    el.textContent = '데이터 없음';
  }
}

async function loadKaersData(){
  updateStatus('원격 데이터 가져오는 중...', '#00a892', 'rgba(240,200,102,.15)');
  try{
    let data, fromCopy = false;
    try{
      data = await fetchKaersFresh();
    } catch(remoteErr) {
      // 약국·병원 망처럼 raw.githubusercontent.com 이 막힌 곳을 위해, 같은 사이트에 둔 사본으로 대신한다.
      const r2 = await fetch('kaers-sample-data.json?t=' + Date.now(), {cache: 'no-store'});
      if(!r2.ok) throw remoteErr;
      data = await r2.json();
      fromCopy = true;
    }
    window.KAERS_DATA = data;
    updateStatus(fromCopy ? '✓ 사이트 내 사본 사용 (원격 연결 실패)' : '✓ 실시간 원격 연결됨', 'var(--mint)', 'rgba(0,210,180,.15)');
    updateMeta();
    checkForNewData(data);
    logRefresh((fromCopy ? '시연 파일을 새로 받지 못해 저장된 사본에서 ' : '이 사이트의 시연 파일에서 ') + data.drugs.length + '개 의약품 데이터 가져옴');
  } catch(err) {
    window.KAERS_DATA = null;
    // 차분한 노란색 (에러보다는 대기 상태로 표현)
    updateStatus('데이터 연결 대기 중', '#00a892', 'rgba(240,200,102,.15)');
    const meta = document.getElementById('kaersDataMeta');
    if(meta){
      meta.innerHTML = '<span style="color:var(--muted);font-size:.75rem">원격 데이터를 가져올 수 없습니다.</span> ' +
        '<button onclick="refreshKaersData()" style="background:var(--mint);color:var(--bg);border:none;padding:.3rem .8rem;border-radius:6px;font-size:.75rem;font-weight:700;cursor:pointer;font-family:inherit;margin-left:.5rem">다시 시도</button>';
    }
    logRefresh('연결 실패: ' + err.message, true);
  }
}

async function refreshKaersData(){
  updateStatus('새로고침 중...', '#00a892', 'rgba(240,200,102,.15)');
  await loadKaersData();
}

function parseKaersDate(s){
  if(!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function checkForNewData(data){
  if(!data || !data._meta || !data._meta.last_updated) return;
  const remoteDate = parseKaersDate(data._meta.last_updated);
  if(!remoteDate) return;

  let lastSeenStr = null;
  try { lastSeenStr = localStorage.getItem(KAERS_SEEN_KEY); } catch(e) {}
  const lastSeenDate = parseKaersDate(lastSeenStr);

  if(!lastSeenDate){
    try { localStorage.setItem(KAERS_SEEN_KEY, data._meta.last_updated); } catch(e) {}
    return;
  }

  if(remoteDate.getTime() > lastSeenDate.getTime()){
    showKaersNewBadge(data, lastSeenStr);
  }
}

function showKaersNewBadge(data, prevSeenStr){
  const badge = document.getElementById('kaersNewBadge');
  const prompt = document.getElementById('kaersNewPrompt');
  const promptBody = document.getElementById('kaersNewPromptBody');
  if(!badge || !prompt || !promptBody) return;

  badge.style.display = 'inline-block';
  prompt.style.display = 'block';

  const version = data._meta.version || '?';
  const updated = data._meta.last_updated || '?';
  const drugCount = data.drugs.length;
  const prevMsg = prevSeenStr ? '이전 확인: <strong style="color:var(--text)">' + escapeHtml(prevSeenStr) + '</strong>' : '';

  promptBody.innerHTML =
    '데이터 갱신일이 <strong style="color:var(--text)">' + escapeHtml(updated) + '</strong> (v' + escapeHtml(version) + ')로 변경되었습니다. ' +
    (prevMsg ? prevMsg + ' → 새로 도착한 갱신입니다.' : '') +
    '<br>현재 <strong style="color:var(--mint)">' + drugCount + '개 의약품</strong> 데이터가 활성화되어 있습니다.';
}

function dismissKaersNewPrompt(){
  const badge = document.getElementById('kaersNewBadge');
  const prompt = document.getElementById('kaersNewPrompt');
  if(badge) badge.style.display = 'none';
  if(prompt) prompt.style.display = 'none';
  if(window.KAERS_DATA && window.KAERS_DATA._meta && window.KAERS_DATA._meta.last_updated){
    try {
      localStorage.setItem(KAERS_SEEN_KEY, window.KAERS_DATA._meta.last_updated);
      logRefresh('"' + window.KAERS_DATA._meta.last_updated + '" 갱신 확인 완료');
    } catch(e) {}
  }
}

function findDrug(query){
  if(!window.KAERS_DATA || !query) return null;
  const q = query.trim().toLowerCase();
  return window.KAERS_DATA.drugs.find(d => {
    if(d.ingredient.toLowerCase().includes(q)) return true;
    if(d.brand_examples && d.brand_examples.some(b => b.toLowerCase().includes(q))) return true;
    return false;
  });
}

// 자연어 문장에서 KAERS 등록 약품 찾기 (성분명+상품명 전체 스캔)
function findDrugsInText(text){
  if(!window.KAERS_DATA || !text) return [];
  const t = text.toLowerCase();
  const matches = [];
  for(const drug of window.KAERS_DATA.drugs){
    const ingr = drug.ingredient.toLowerCase();
    // 성분명 전체 또는 첫 단어 매칭
    if(t.includes(ingr) || (ingr.length > 3 && t.includes(ingr.split(/[+ ]/)[0]))) {
      matches.push({drug, matched_name: drug.ingredient, type: 'ingredient'});
      continue;
    }
    // 상품명 매칭
    for(const brand of drug.brand_examples || []){
      if(t.includes(brand.toLowerCase())){
        matches.push({drug, matched_name: brand, type: 'brand'});
        break;
      }
    }
  }
  return matches;
}

// 자연어에서 증상 키워드 추출
function findSymptomInText(text, drugEvents){
  if(!text || !drugEvents) return null;
  const t = text.toLowerCase();
  // 알려진 부작용 키워드와 매칭
  for(const ev of drugEvents){
    const symptom = ev.symptom.toLowerCase();
    // 괄호 제거하고 핵심 키워드만
    const cleanSymptom = symptom.replace(/[(].*?[)]/g, '').trim();
    const keywords = cleanSymptom.split(/[ ·,]/);
    for(const kw of keywords){
      if(kw.length >= 2 && t.includes(kw)){
        return ev;
      }
    }
  }
  return null;
}

// 자연어에서 환자 요청·의도 분석
function detectIntent(text){
  if(!text) return {type: 'general', label: '일반 문의'};
  const t = text.toLowerCase();
  // 병용 문의 (가장 먼저 - safety보다 우선)
  if(/같이.*먹|함께.*먹|병용|같이.*복용|동시.*복용|섞어/.test(t)){
    return {type: 'interaction', label: '약물 병용 문의'};
  }
  // 약효 관련 요청 (빠른 효과)
  if(/약효.*빠르|빨리.*효과|효과.*빨리|얼마나.*걸리|효과.*언제|언제.*효과|빨랐으면|빠르게.*효과/.test(t)){
    return {type: 'effect_speed', label: '약효 발현 시점 문의'};
  }
  // 부작용 우려 / 안전성
  if(/위험|괜찮|계속.*먹|복용.*해도|중단|끊어/.test(t)){
    return {type: 'safety', label: '복용 지속 안전성 문의'};
  }
  // 증상·부작용 호소
  if(/하는데|나요|심합|있어|있습니|아파|아픕|불편/.test(t)){
    return {type: 'symptom', label: '복용 후 증상 문의'};
  }
  return {type: 'general', label: '일반 문의'};
}

function setQuery(text){
  document.getElementById('kaersNaturalQuery').value = text;
  runKaersDemo();
}

function runKaersDemo(){
  const queryRaw = document.getElementById('kaersNaturalQuery').value.trim();
  const resultEl = document.getElementById('kaersResult');
  const matchEl = document.getElementById('kaersMatchInfo');
  const aiEl = document.getElementById('kaersAIResponse');

  if(!queryRaw){ alert('환자 문의를 입력해주세요.'); return; }

  if(!window.KAERS_DATA){
    matchEl.innerHTML = '<div style="padding:1rem;text-align:center"><div style="color:var(--muted);font-size:.8rem;margin-bottom:.8rem">데이터를 아직 가져오지 못했습니다.</div><button onclick="refreshKaersData()" class="btn btn-mint" style="font-size:.78rem">데이터 다시 불러오기</button></div>';
    aiEl.innerHTML = '';
    resultEl.style.display = 'flex';
    return;
  }

  // 자연어 파싱: 약품·증상·의도 추출
  const drugMatches = findDrugsInText(queryRaw);
  const intent = detectIntent(queryRaw);
  
  resultEl.style.display = 'flex';
  resultEl.scrollIntoView({behavior:'smooth', block:'nearest'});

  // STEP 02: 자연어 파싱 결과 + KAERS 매칭
  let matchHTML = '<div style="background:rgba(0,232,200,.04);border-left:3px solid var(--ice);padding:.7rem .9rem;border-radius:6px;margin-bottom:1rem;font-size:.75rem;line-height:1.6">';
  matchHTML += '<strong style="color:var(--ice);font-size:.75rem;font-family:var(--font-mono);letter-spacing:.05em">규칙 기반 문장 분석 결과 (AI 모델 아님)</strong><br>';
  matchHTML += '<div style="display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.4rem">';
  matchHTML += '<span style="background:var(--bg3);padding:.15rem .5rem;border-radius:4px;font-size:.75rem"><span style="color:var(--dim)">의도:</span> <span style="color:var(--text)">' + escapeHtml(intent.label) + '</span></span>';
  if(drugMatches.length > 0){
    drugMatches.forEach(m => {
      matchHTML += '<span style="background:var(--mint-soft);color:var(--mint);padding:.15rem .5rem;border-radius:4px;font-size:.75rem">약품: ' + escapeHtml(m.matched_name) + (m.type === 'brand' ? ' → ' + escapeHtml(m.drug.ingredient.split(/[+ ]/)[0]) : '') + '</span>';
    });
  } else {
    matchHTML += '<span style="background:rgba(51,112,232,.1);color:var(--coral);padding:.15rem .5rem;border-radius:4px;font-size:.75rem">약품: 미확인</span>';
  }
  matchHTML += '</div></div>';

  if(drugMatches.length === 0){
    matchHTML += '<div style="padding:1rem;color:var(--muted);font-size:.78rem;line-height:1.6">문의에서 시연용 예시 데이터에 등록된 의약품을 찾지 못했습니다. 현재 <strong style="color:var(--mint)">' + window.KAERS_DATA.drugs.length + '개 의약품</strong>이 등록되어 있습니다. 약품명이나 상품명을 더 명확히 포함해 다시 시도해주세요.</div>';
    matchEl.innerHTML = matchHTML;
    aiEl.innerHTML = '<div style="color:var(--muted)">약품 매칭이 안 되어 시연 응답을 만들 수 없습니다. (더 큰 약품 DB 연동은 아직 계획 단계입니다.)</div>';
    return;
  }

  // 첫 번째 매칭 약품 기준으로 답변 (다중 약품 검출 시 모두 안내)
  const primaryDrug = drugMatches[0].drug;
  const matchedSymptom = findSymptomInText(queryRaw, primaryDrug.common_adverse_events);

  // KAERS 데이터 표시
  matchHTML += '<div style="font-size:.88rem;font-weight:700;color:var(--text);margin-bottom:.4rem">' + escapeHtml(primaryDrug.ingredient) + ' <span style="font-size:.75rem;color:var(--muted);font-weight:400">(' + escapeHtml(primaryDrug.class) + ')</span></div>';
  matchHTML += '<div style="font-size:.75rem;color:var(--muted);margin-bottom:.8rem">상품명: ' + primaryDrug.brand_examples.map(escapeHtml).join(' · ') + ' · ATC ' + escapeHtml(primaryDrug.atc_code) + '</div>';

  matchHTML += '<div style="font-size:.75rem;color:var(--ice);font-family:var(--font-mono);margin:.6rem 0 .4rem;letter-spacing:.05em">시연용 가상 수치 (상위 5개, 실제 KAERS 통계 아님)</div>';
  matchHTML += '<div style="display:flex;flex-direction:column;gap:.3rem">';
  primaryDrug.common_adverse_events.slice(0,5).forEach(ev => {
    const isHighlight = matchedSymptom && ev.symptom === matchedSymptom.symptom;
    const sevColor = ev.severity.includes('중대') ? 'var(--coral)' : ev.severity.includes('주의') ? '#00a892' : ev.severity.includes('효과') ? 'var(--ice)' : 'var(--mint)';
    matchHTML += '<div style="display:flex;justify-content:space-between;align-items:center;padding:.4rem .7rem;background:' + (isHighlight ? 'rgba(0,210,180,.12)' : 'var(--bg3)') + ';border-radius:6px;font-size:.75rem;' + (isHighlight ? 'border-left:3px solid var(--mint)' : '') + '">';
    matchHTML += '<span style="color:var(--text)">' + escapeHtml(ev.symptom) + (isHighlight ? ' <span style="font-size:.75rem;color:var(--mint);font-weight:700;letter-spacing:.05em">← 환자 호소 매칭</span>' : '') + '</span>';
    matchHTML += '<span style="display:flex;gap:.6rem;align-items:center">';
    matchHTML += '<span style="font-family:var(--font-mono);font-size:.75rem;color:' + sevColor + '">' + escapeHtml(ev.severity) + '</span>';
    matchHTML += '<span style="font-family:var(--font-mono);font-weight:700;color:var(--mint);min-width:50px;text-align:right">' + ev.frequency_pct + '%</span>';
    matchHTML += '</span></div>';
  });
  matchHTML += '</div>';

  if(primaryDrug.dur_warnings && primaryDrug.dur_warnings.length){
    matchHTML += '<div style="margin-top:.7rem;padding:.5rem .7rem;background:rgba(51,112,232,.08);border-radius:6px;font-size:.75rem;color:var(--muted)">';
    matchHTML += '<strong style="color:var(--coral)">DUR 경고:</strong> ' + primaryDrug.dur_warnings.map(escapeHtml).join(' · ');
    matchHTML += '</div>';
  }

  // 다중 약품 검출 시
  if(drugMatches.length > 1){
    matchHTML += '<div style="margin-top:.7rem;padding:.5rem .7rem;background:rgba(114,242,222,.08);border-radius:6px;font-size:.75rem;color:var(--muted)">';
    matchHTML += '<strong style="color:var(--lav)">추가 검출 약품:</strong> ' + drugMatches.slice(1).map(m => escapeHtml(m.matched_name)).join(', ') + ' — 병용 정보는 약사가 검토합니다.';
    matchHTML += '</div>';
  }

  matchEl.innerHTML = matchHTML;

  // STEP 03: AI 응답 초안 — 의도에 따라 다른 답변 생성
  let aiHTML = '<div style="margin-bottom:.7rem">안녕하세요, 문의주신 <strong style="color:var(--mint)">' + escapeHtml(drugMatches[0].matched_name) + '</strong>(' + escapeHtml(primaryDrug.class) + ') 관련 안내드립니다.</div>';

  // 의도별 맞춤 답변
  if(intent.type === 'effect_speed'){
    // "약효가 빨랐으면" 같은 요청
    const effectInfo = primaryDrug.common_adverse_events.find(ev => ev.severity === '효과');
    if(effectInfo){
      aiHTML += '<div style="margin-bottom:.7rem">말씀하신 효과는 보통 <strong style="color:var(--mint)">' + escapeHtml(effectInfo.onset_typical) + '</strong>에 나타나며, 시연용 가상 수치로 <strong>' + effectInfo.frequency_pct + '%</strong>(가상)의 환자가 효과를 보고한 것으로 표시됩니다.</div>';
    }
    aiHTML += '<div style="margin-bottom:.7rem"><strong style="color:var(--ice)">복용 참고 정보:</strong> ' + escapeHtml(primaryDrug.guidance) + '</div>';
  } else if(intent.type === 'safety'){
    if(matchedSymptom){
      aiHTML += '<div style="margin-bottom:.7rem">말씀하신 <strong>' + escapeHtml(matchedSymptom.symptom) + '</strong>은 시연용 예시 데이터(가상 수치)상 이 약품의 알려진 이상사례 중 하나로, 보고 빈도는 <strong style="color:var(--mint)">' + matchedSymptom.frequency_pct + '%</strong>(가상)이며 일반적으로 <strong>' + escapeHtml(matchedSymptom.severity) + '</strong> 수준입니다. 보통 ' + escapeHtml(matchedSymptom.onset_typical) + '에 나타날 수 있습니다.</div>';
    }
    aiHTML += '<div style="margin-bottom:.7rem"><strong style="color:var(--ice)">복용 참고 정보:</strong> ' + escapeHtml(primaryDrug.guidance) + ' 복용을 계속할지, 용량을 바꿀지, 중단할지는 처방한 의사·약사와 상의하세요.</div>';
  } else if(intent.type === 'interaction'){
    aiHTML += '<div style="margin-bottom:.7rem">병용 안전성은 환자의 다른 처방약·기저질환·DUR 기록을 종합 검토해야 합니다. 본 답변은 정해진 규칙으로 만든 시연 문구이며, 실제 서비스라면 <strong style="color:var(--coral)">단골 약사의 개별 검토가 필수</strong>입니다.</div>';
    aiHTML += '<div style="margin-bottom:.7rem"><strong style="color:var(--ice)">복용 정보:</strong> ' + escapeHtml(primaryDrug.guidance) + '</div>';
  } else if(intent.type === 'symptom' && matchedSymptom){
    aiHTML += '<div style="margin-bottom:.7rem">말씀하신 <strong>' + escapeHtml(matchedSymptom.symptom) + '</strong>은 시연용 예시 데이터(가상 수치)상 보고 빈도 <strong style="color:var(--mint)">' + matchedSymptom.frequency_pct + '%</strong>(가상)이며 <strong>' + escapeHtml(matchedSymptom.severity) + '</strong> 수준입니다. 보통 ' + escapeHtml(matchedSymptom.onset_typical) + '에 나타날 수 있습니다.</div>';
    aiHTML += '<div style="margin-bottom:.7rem"><strong style="color:var(--ice)">참고 정보:</strong> ' + escapeHtml(primaryDrug.guidance) + '</div>';
  } else {
    aiHTML += '<div style="margin-bottom:.7rem"><strong style="color:var(--ice)">복용 안내:</strong> ' + escapeHtml(primaryDrug.guidance) + '</div>';
  }

  aiHTML += '<div style="margin-bottom:.4rem;padding:.6rem .8rem;background:rgba(0,210,180,.06);border-left:3px solid var(--mint);border-radius:4px;font-size:.78rem">';
  aiHTML += '<strong style="color:var(--mint)">다음 단계:</strong><br>';
  aiHTML += '• 이 시연 답변은 발송되지 않습니다 (실제 서비스는 약사 검토·승인 후 발송하도록 설계 중입니다)<br>';
  aiHTML += '• 증상이 심해지거나 새로운 증상이 나타나면 즉시 약국·병원 방문<br>';
  aiHTML += '• 복용 지속·용량 조정·중단 여부는 스스로 판단하지 말고 처방한 의사·약사와 상의하세요<br>';
  aiHTML += '• 본인 명의로 KAERS 자가보고를 원하시면 안내해 드립니다 (선택사항)';
  aiHTML += '</div>';

  aiHTML += '<div style="margin-top:.9rem;padding-top:.7rem;border-top:1px dashed var(--card-border);font-size:.75rem;color:var(--dim);line-height:1.6">';
  aiHTML += '<em style="color:var(--dim)">※ 시연용 자동 문구입니다. 약사가 검토한 답변이 아닙니다. 의학적 판단은 약사·의사와 상담하세요.</em>';
  aiHTML += '</div>';

  aiEl.innerHTML = aiHTML;
}


function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// === 데모 런처: 사용자가 "체험하기 시작" 클릭 시에만 데이터 fetch ===
function launchKaersDemo(){
  const launcher = document.getElementById('demo-06-launcher');
  const content = document.getElementById('demo-06-content');
  if(launcher) launcher.style.display = 'none';
  if(content) content.style.display = 'block';
  // 처음 클릭 시에만 fetch (이미 로드되었으면 재로드 안 함)
  if(!window.KAERS_DATA){
    loadKaersData();
  }
  // 스크롤 이동 (자연스러운 UX)
  setTimeout(function(){
    if(content) content.scrollIntoView({behavior:'smooth', block:'start'});
  }, 100);
}

// 탭 재활성화 시 데이터 갱신 (이미 데모를 펼친 사용자에게만)
document.addEventListener('visibilitychange', function(){
  const content = document.getElementById('demo-06-content');
  if(document.visibilityState === 'visible' && window.KAERS_DATA && content && content.style.display !== 'none'){
    loadKaersData();
  }
});
