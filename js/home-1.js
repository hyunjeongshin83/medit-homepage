/* index.html 에서 옮긴 스크립트 (2026-12-25, HTML 크기·첫 화면 속도). 순서는 원래 자리대로 defer 로 이어서 돌아요. */

function markTaken(btn){
  btn.parentElement.style.display = 'none';
  var takenBubble = document.querySelector('.taken-indicator');
  var congratsBubble = document.querySelector('.congrats-indicator');
  if(takenBubble) takenBubble.style.display = '';
  setTimeout(function(){
    if(congratsBubble) congratsBubble.style.display = '';
    var logoSvg = document.querySelector('.logo .logo-svg');
    if(logoSvg){
      var pulse = logoSvg.querySelector('.pulse-icon');
      var check = logoSvg.querySelector('.check-icon');
      if(pulse) pulse.style.display = 'none';
      if(check) check.style.display = '';
      logoSvg.style.transform = 'scale(1.15)';
      setTimeout(function(){ logoSvg.style.transform = ''; }, 250);
    }
    var thread = document.getElementById('chatThread');
    if(thread) thread.scrollTop = thread.scrollHeight;
  }, 500);
}
function reportSideEffect(){
  alert('실제 운영 시: 부작용 자가 보고 양식이 열립니다.\n환자가 직접 입력 → 약사가 검토 → KAERS 자가 보고 지원');
}
function sendReport(type){
  var thread = document.getElementById('chatThread');
  var time = new Date().toTimeString().slice(0,5);
  var labels = {
    'kaers': 'KAERS 자가 보고 (시연)',
    'doctor': '처방 의사에게 공유 (시연)',
    'pharmacist': '가상 약사에게 후속 상담 요청'
  };
  var sentMsg = document.createElement('div');
  sentMsg.className = 'chat-msg chat-to';
  sentMsg.innerHTML = '<div class="chat-bubble bubble-to"><div style="font-size:0.85rem;">' + 
                      labels[type] + '</div><div style="font-size:.75rem;opacity:0.75;margin-top:4px;">' + 
                      time + ' 기록됨</div></div>';
  thread.appendChild(sentMsg);
  setTimeout(function(){
    var reply = document.createElement('div');
    reply.className = 'chat-msg chat-from';
    var texts = {
      'kaers': '(시연) 실제로 접수되지 않았습니다. 실제 서비스에서는 환자분 본인 명의로 한국의약품안전관리원(KAERS)에 접수하도록 안내하는 흐름을 계획하고 있습니다.',
      'doctor': '(시연) 실제 서비스에서는 의사에게 전달하기 전에 1회용 별도 동의를 받도록 설계 중입니다.',
      'pharmacist': '가상 약사가 검토 후 영업시간 내 답변드릴 예정입니다. 심각하시면 즉시 119.'
    };
    reply.innerHTML = '<div class="chat-meta"><span class="chat-badge">가상 약사</span> · 안내</div>' +
                      '<div class="chat-bubble bubble-from"><div style="font-size:0.85rem;color:var(--text);">' + texts[type] + '</div></div>';
    thread.appendChild(reply);
    thread.scrollTop = thread.scrollHeight;
  }, 700);
  thread.scrollTop = thread.scrollHeight;
}
function sendMsg(){
  var input = document.getElementById('chatInput');
  if(!input || !input.value.trim()) return;
  var text = input.value.trim();
  var thread = document.getElementById('chatThread');
  var msg = document.createElement('div');
  msg.className = 'chat-msg chat-to';
  msg.innerHTML = '<div class="chat-bubble bubble-to"><div style="font-size:0.85rem;">' + 
                  text.replace(/[<>]/g, '') + '</div></div>';
  thread.appendChild(msg);
  input.value = '';
  thread.scrollTop = thread.scrollHeight;
  setTimeout(function(){
    var reply = document.createElement('div');
    reply.className = 'chat-msg chat-from';
    reply.innerHTML = 
      '<div class="chat-meta"><span class="chat-badge">가상 약사</span> <span class="chat-sub">· AI 초안 → 약사 검토 중</span></div>' +
      '<div class="chat-bubble bubble-from"><div style="font-size:0.85rem;color:var(--text);">메시지 받았어요. AI가 답변 초안을 작성하면 가상 약사가 검토 후 답변드릴게요 (영업시간 내 8분 목표, 예시).</div></div>';
    thread.appendChild(reply);
    thread.scrollTop = thread.scrollHeight;
  }, 800);
}
