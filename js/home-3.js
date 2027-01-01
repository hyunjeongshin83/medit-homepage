/* index.html 에서 옮긴 스크립트 (2026-12-25, HTML 크기·첫 화면 속도). 순서는 원래 자리대로 defer 로 이어서 돌아요. */

// ═══════════════════════════════════════════════════════════════════
// 언어 토글 시스템 (한국어 ↔ 영어)
// ═══════════════════════════════════════════════════════════════════
(function(){
  
  // 짧은 텍스트 사전 (정확히 일치하는 텍스트 노드 번역)
  var T = {
    // Nav
    "제품":"Product",
    "알림 채널":"Channels",
    "배송 플로우":"Service Flow",
    "재택수령":"Home Delivery",
    "데모 체험":"Demo",
    "규제 전략":"Regulatory",
    "팀 소개":"About",
    "리소스":"Resources",
    "문의하기":"Contact",
    
    // Hero
    "숙명여자대학교 창업보육센터":"Sookmyung Women's University Business Incubator",
    "데모 체험하기 →":"Try the Demo →",
    "데모 체험하기":"Try the Demo",
    "솔루션 알아보기":"Learn More",
    "※ 본 서비스는 의학적 진단·치료·처방을 제공하지 않습니다.":"※ This service does not provide medical diagnosis, treatment, or prescriptions.",
    "법령 참고 설계 원칙":"Design Principles Informed by Applicable Laws",
    "현행 약사법·의료법·개인정보 보호법을 참고해 정한 4가지 설계 원칙입니다(법률 자문이 아님).":"Four design principles set with reference to current pharmacy, medical service, and personal data protection laws (not legal advice).",
    "약사 확인 후 발송":"Sent only after pharmacist review",
    "AI가 만든 답변은 약사가 검토·승인한 뒤에만 환자에게 갑니다.":"AI-generated replies reach patients only after a pharmacist reviews and approves them.",
    "QR에는 토큰만":"Token-only QR codes",
    "QR에 개인정보를 담지 않고, 약봉투의 법정 기재사항은 그대로 표기합니다.":"QR codes carry no personal data, and the legally required labeling stays on the medication bag.",
    "7일 자동 파기":"Auto-deletion within 7 days",
    "복약 종료 후 7일 안에 MedIT 사본을 파기합니다. (개발 중인 설계 원칙)":"MedIT's copy is deleted within 7 days after the medication course ends. (Design principle under development)",
    "환자가 직접 발송":"Patients send messages themselves",
    "병원·약국 문자는 환자가 확인한 뒤 직접 보내며, 연결 대가를 받지 않습니다.":"Patients review and send hospital or pharmacy messages themselves; MedIT takes no referral fees.",
    "※ 적용 기준: 2026.12.24부터 개정 의료법(법률 제21238호)이 적용됩니다(그 전에는 보건복지부의 비대면진료 시범사업 지침). 의료법 시행령(대통령령 제36968호, 2026.12.23 공포)과 시행규칙(보건복지부령 제1221호, 2026.12.24 공포)도 2026.12.24 시행됩니다. 개정 의료법 부칙상 시행 당시 비대면진료 중개매체를 제공·운영 중인 자는 시행일부터 3개월 이내에 신고하고, 인증 대상은 6개월 이내에 인증을 신청해야 합니다. MedIT은 비대면진료 중개매체 해당 여부를 검토하며, 중개매체를 제공·운영하려는 경우에는 의료법 제34조의8 제2항에 따라 먼저 신고하겠습니다. 특정 의료기관·약국을 추천하거나 연결 대가를 받지 않습니다.":"※ Applicable rules: the amended Medical Service Act (Act No. 21238) has applied since Dec 24, 2026 (before that, the Ministry of Health and Welfare's telemedicine pilot guidelines applied). The enforcement decree (Presidential Decree No. 36968, promulgated Dec 23, 2026) and the enforcement rule (Ministry Ordinance No. 1221, promulgated Dec 24, 2026) also take effect on Dec 24, 2026. Under the addenda to the amended Act, those already providing or operating a telemedicine intermediary at enforcement must report within 3 months of the effective date, and those subject to certification must apply within 6 months. MedIT is reviewing whether it qualifies as a telemedicine intermediary and, if it plans to provide or operate one, will file a report first under Article 34-8(2) of the Medical Service Act. MedIT does not recommend specific institutions or take referral fees.",
    
    // Stat strip
    "선진국 만성질환 환자의 장기 치료 순응도 평균":"Average long-term treatment adherence of chronic-disease patients in developed countries",
    "WHO, 2003 · 한국 수치 아님":"WHO, 2003 · not a Korean figure",
    "연간 최소 10만 명의 예방 가능한 사망 (복약 비순응이 원인으로 추정, 미국 소속 저자 논문)":"At least 100,000 preventable deaths per year in the US (estimated, linked to medication nonadherence)",
    "추정치 · Kleinsinger, Perm J 2018 (PMC6045499, 초록에 국가 표기 없음)":"Estimate · Kleinsinger, Perm J 2018 (PMC6045499)",
    "약물 관련 입원 중 비순응과 관련된 비율 (미국 추정 범위)":"Share of drug-related hospital admissions linked to nonadherence (US estimated range)",
    "Osterberg & Blaschke, NEJM 2005":"Osterberg & Blaschke, NEJM 2005",
    "2025년 국내 의약품 이상사례 보고 건수 (KAERS)":"Adverse drug event reports in Korea, 2025 (KAERS)",
    "한국의약품안전관리원, 약사공론 2026.3.10 보도 기준":"Korea Institute of Drug Safety & Risk Management; per KPA News (Yaksa Gongron) report of Mar 10, 2026",
    
    // Product
    "MedIT은 이렇게 작동합니다":"How MedIT Works",
    "약국 → 환자 → 복약 관리의 전 과정을 디지털로 연결합니다.":"Connecting pharmacy → patient → medication management digitally.",
    "QR 코드 등록":"QR Code Registration",
    "약국에서 조제 시 QR 코드를 생성하여 환자에게 제공하는 시스템을 개발 중입니다. 환자가 스캔하면 복약 일정이 등록되도록 설계되었습니다.":"Developing a system that generates QR codes at the pharmacy. When patients scan, their medication schedule is automatically registered.",
    "맞춤형 알림 발송":"Personalized Reminders",
    "카카오톡 알림톡, SMS, 음성 안내 — 환자의 디지털 접근성에 맞는 채널로 복약 시간을 안내하는 기능을 개발하고 있습니다.":"KakaoTalk Alimtalk, SMS, voice — sending reminders through the channel that matches each patient's accessibility.",
    "복약 자가 기록":"Medication Self-Logging",
    "환자가 본인의 복약 여부를 직접 기록할 수 있는 기능을 기획하고 있습니다. 약사 협업 환경은 향후 단계로 검토 중입니다.":"Patients log their own adherence. Pharmacist collaboration is planned for a later phase.",
    "기획 단계":"PLANNED",
    "기획":"PLANNED",
    
    // Multi-channel
    "모든 세대를 위한 3채널 알림":"Three-Channel Reminders for Every Generation",
    "스마트폰이 없어도, 문자를 못 봐도, 놓치지 않도록 설계했습니다.":"No smartphone? Can't read texts? Designed so you don't miss a dose.",
    "MedIT 복약 알림":"MedIT Reminder",
    "아침 약 복용 시간입니다.":"Time for morning medication.",
    "혈압약 1정 · 위장약 1정":"BP 1 tab · Gastric 1 tab",
    "식사 직후 물 한 컵과 함께 드세요.":"Take after meal with a glass of water.",
    "오전 08:00 · 복용 완료":"08:00 AM · Taken",
    "카카오톡":"KakaoTalk",
    "익숙한 메신저로 복약 알림을 받는 방식입니다. 카카오 알림톡으로 안내하는 방식을 도입 예정입니다(카카오 알림톡 계약 전). 카카오톡 채널 '메디아이티'는 사업자 정보 확인을 거쳐 2026년 11월 비즈니스 채널로 전환되었습니다. 이 전환은 사업자 정보 확인일 뿐 서비스의 안전성이나 효과를 카카오가 보증한다는 뜻이 아닙니다. 채널에서는 문의를 남기시면 확인 후 안내드립니다. AI 자동응답이 켜져 있는 동안에는 AI가 이 홈페이지의 안내 내용으로 먼저 답하며(답변마다 AI가 답했다는 표시를 붙입니다), 진단·처방 상담은 제공하지 않습니다.":"Designed so reminders arrive through Korea's most familiar messenger. Kakao Alimtalk delivery is planned (no Alimtalk contract yet). The KakaoTalk channel 메디아이티 (MedIT) was converted to a business channel in November 2026 after Kakao checked our business information. This is a business-information check only; it does not mean Kakao vouches for the safety or effectiveness of any service. On the channel, leave an inquiry and we reply after reviewing it. While the AI auto-reply is switched on, an AI answers first using only the information on this website and marks each answer as written by AI. The channel does not provide diagnosis or prescription advice.",
    "아침약 복용 시간입니다.":"Time for morning medication.",
    "혈압약 1정 · 식후 30분":"BP 1 tab · 30min after meal",
    "점심약 복용 시간입니다.":"Time for afternoon medication.",
    "저녁약 복용 시간입니다.":"Time for evening medication.",
    "SMS 문자":"SMS",
    "앱 설치 없이 문자로 복용 시간을 안내합니다. 2G 피처폰에서도 동작하도록 설계되어 기기 격차를 줄입니다.":"No app needed. Works on 2G phones, reducing the digital divide.",
    "음성 안내":"Voice Guidance",
    "음성 합성 기술을 활용해 복약 시간을 전화로 안내하는 기능을 검토하고 있습니다. 문자 사용이 어려운 사용자를 위한 보조 채널입니다.":"Considering voice synthesis for phone-based reminders.",
    
    // Service Flow
    "약국과 환자를 디지털로 연결합니다":"Connecting Pharmacies and Patients Digitally",
    "약국 방문 전 사전 안내 흐름을 디자인합니다. (※ 약 배송은 의료법·약사법 개정에 따라 단계적으로 도입 예정)":"Designing pre-visit guidance flow. (※ Delivery introduced as laws are revised)",
    "문의 기록":"Inquiry Log",
    "처방전·복용 중인 약에 대한 문의를 약국에 메시지로 전달.":"Send questions about your prescription or current medications to the pharmacy as a message.",
    "약봉투 촬영":"Photo Capture",
    "약봉투 이미지 텍스트 추출(개발 중).":"Text extraction from medication packaging (in development).",
    "본인 인증":"Identity Verification",
    "휴대폰 본인확인으로 자동 검증합니다.":"Auto-verify with mobile authentication.",
    "약국 조제":"Pharmacy Dispensing",
    "약사가 확인 후 조제합니다.":"Pharmacist reviews and dispenses.",
    "약사 복약지도":"Pharmacist Counseling",
    "약사가 환자에게 직접 복약지도 제공.":"Pharmacist provides direct counseling.",
    
    // Home Delivery
    "재택수령 솔루션":"Home Delivery Solution",
    "개정 의료법이 2026.12.24부터 시행됨에 따라, 취약계층 환자에게 안전한 약 수령 경로를 제공할 계획입니다.":"With the amended Medical Act in effect from Dec 24, 2026, we plan to provide a safe medication-receiving route for vulnerable patients.",
    "법정 재택수령 허용 대상":"Legally Permitted Recipients",
    "· 섬·벽지 거주자":"· Remote island residents",
    "· 장기요양 수급자":"· Long-term care recipients",
    "· 등록장애인":"· Registered disabled",
    "· 제1급·제2급 감염병 환자":"· Class 1 or Class 2 infectious disease patients",
    "· 희귀질환자":"· Rare disease patients",
    "재택수령 4단계 플로우":"4-Step Home Delivery Flow",
    "대상자 자격 확인":"Eligibility Verification",
    "법령이 허용하는 범위에서 환자의 법정 자격(장애·요양·감염병 등)을 확인하는 방법을 검토합니다.":"We are reviewing, within what the law allows, how to confirm the patient's legal eligibility (disability, long-term care, infectious disease, etc.).",
    "전자처방전 전송":"E-Prescription Transmission",
    "의료기관에서 발급한 전자처방전이 환자가 선택한 약국으로 안전하게 전달되는 구조를 계획합니다.":"We plan a structure in which e-prescriptions issued by clinics are securely sent to the pharmacy the patient chooses.",
    "약사 조제·확인":"Pharmacist Dispense",
    "약사가 처방 검토·조제 후 비대면 복약지도를 진행하는 구조를 계획합니다.":"We plan a structure in which the pharmacist reviews the prescription, dispenses, and provides remote counseling.",
    "안전 재택수령":"Safe Home Delivery",
    "의료법 제34조의5가 허용하는 범위에서(2026.12.24 시행 이후) 약을 받은 뒤, MedIT 알림으로 복약 알림·기록을 시작하는 구조를 계획합니다. (MedIT은 배송을 직접 하지 않습니다)":"Within what Article 34-5 of the Medical Service Act allows (after Dec 24, 2026), we plan a structure in which MedIT reminders and logging start once the patient has received the medication. (MedIT does not deliver medication itself.)",
    "MedIT이 목표하는 방향":"Where MedIT is aiming",
    "조제→복약 폐쇄루프":"Dispense → Adherence Closed Loop",
    "단순 배송이 아닌, 수령 후 복약 추적까지 한 번에 잇는 것을 목표로 합니다.":"The aim is to go beyond delivery and connect adherence tracking after receipt.",
    "3채널 복약 알림 연동":"3-Channel Reminder Integration",
    "카카오톡·SMS·음성 안내(기획 중)가 수령 직후 자동 활성화되도록 계획합니다.":"We plan for KakaoTalk, SMS and voice reminders (voice is at the planning stage) to activate immediately upon receipt.",
    "약사 직접 복약지도":"Direct Pharmacist Counseling",
    "비대면 환경에서도 약사·환자 양방향 소통을 지원하는 것을 목표로 합니다.":"The aim is to support two-way pharmacist-patient communication, even remotely.",
    
    // Demo
    "직접 체험해 보세요":"Try It Yourself",
    "실시간 환자 대시보드":"Real-time Patient Dashboard",
    "복약 일정 진행 상황, 사용자 기록, 처방 안내 현황을 한눈에 확인할 수 있도록 설계 중입니다.":"Designed to show medication progress, user logs, and prescription status at a glance.",
    "약봉투 텍스트 추출":"Medication Label Text Extraction",
    "약봉투 이미지에서 텍스트를 추출하는 기능을 개발 중입니다. (의료기기 해당 여부 식약처 사전 검토 진행 예정)":"Developing text extraction from medication packaging (MFDS pre-review pending).",
    "복약 안내 카드 초안 작성":"Medication Guidance Card Draft",
    "환자별 안내 자료를 디지털 카드 초안으로 만들고, 약사가 확인·수정한 뒤 전달하도록 설계합니다.":"Drafts patient-specific guidance as a digital card, designed for pharmacist review and edits before it is shared.",
    "이상반응 자가기록":"Self-Logged Adverse Reactions",
    "환자가 본인의 이상반응을 직접 기록할 수 있는 인터페이스를 시연합니다. (※ 의학적 판단은 약사·의사와 상담)":"Demo interface for patient-logged reactions. (※ Always consult a pharmacist/physician)",
    "약국 앱 데모 열기 →":"Open Pharmacy Demo →",
    "환자 앱 데모":"Patient Demo",
    "※ 데모는 합성 데이터로 구성되어 있으며, 실제 환자 정보는 포함되지 않습니다.":"※ Demo uses synthetic data only. No real patient information.",
    "MedIT 약국 관리":"MedIT Pharmacy",
    "오늘 처방":"Today's Rx",
    "복약 준수율":"Adherence",
    "사용자 기록":"User Log",
    "데모 사용자 — 이상반응 자가기록":"Demo User — Self-logged reaction",
    "예시 데이터 · 합성 시연":"Sample data · Synthetic",
    "예시":"SAMPLE",
    
    // Regulation
    "규제를 경쟁력으로":"Regulation as Competitive Edge",
    "MedIT은 단순한 제품이 아닌, 제도 혁신 플랫폼입니다.":"MedIT is more than a product — it's a regulatory innovation platform.",
    "약사법 개정 제안":"Pharmaceutical Affairs Act Reform",
    "제안함":"Proposed",
    "시민 입법의견서":"Citizen Legislative Opinions",
    "개정 검토 영역":"Amendment Review Areas",
    "(※ 시민 입법의견 제안)":"(※ Citizen legislative opinion submission)",
    "(2026.12 시행)":"(Effective Dec 2026)",
    "의료법 개정 (비대면진료 제도화)":"Medical Service Act Amendment (Telemedicine)",
    "2025.12 의료법 개정(취약계층 약 배달 허용)을 기반으로, 인증 플랫폼을 통한 일반 대중 확대를 입법 의견으로 제안합니다. 현행법상 일반 대중 약 배송은 허용되지 않습니다.":"Building on the December 2025 Medical Service Act amendment, MedIT proposes, as a legislative opinion, extending access to the general public via certified platforms. Under current law, medication delivery to the general public is not permitted.",
    "의료법 시행":"Medical Act Effective",
    "규제 경로 추진 계획":"Planned Regulatory Pathways",
    "해외 벤치마크":"International Benchmarks",
    "미국 Non-Device CDS(21st Century Cures Act), EU MDR·AI Act, 일본 PMDA의 SaMD 2단계 승인, 영국 Yellow Card·미국 MedWatch 환자 자발보고 제도를 참고해 한국형 제도를 설계하고 있습니다. (입법 제안서의 해외 입법 목록·참고문헌 기준)":"We are designing a Korea-specific framework with reference to the US Non-Device CDS framework (21st Century Cures Act), EU MDR and AI Act, Japan's two-stage PMDA SaMD approval, and UK Yellow Card / US MedWatch patient reporting. (Based on the overseas legislation list and references in our legislative proposal.)",
    "해외 제도 참고":"Foreign Systems Referenced",
    "학술 논문 인용":"Academic Citations",
    
    // Team
    "MedIT을 만드는 사람들":"The People Behind MedIT",
    "환자의 복약 경험을 바꾸기 위해 모인 팀입니다.":"A team committed to transforming the patient medication experience.",
    "신현정":"Hyun Jeong Shin",
    "대표 · FOUNDER":"CEO · FOUNDER",
    "1인 + AI 협업":"SOLO + AI",
    "자문 네트워크":"Advisory Network",
    "구성 예정":"FORMING",
    "협의 중":"UNDER DISCUSSION",
    
    // News
    "업계 동향 · 리소스":"Industry Insights · Resources",
    "MedIT이 주목하는 디지털 헬스케어 뉴스":"Digital healthcare news we follow",
    "정책":"Policy",
    "비대면진료 의료법 개정안 통과 — 2026.12.24 시행":"Telemedicine Bill Passed — Effective Dec 24, 2026",
    "기술":"Technology",
    "멀티모달 AI 모델, 한국어 문서 인식 성능 향상":"Multimodal AI Improves Korean Document Recognition",
    "최신 멀티모달 AI 모델들이 한국어 의료 문서 인식 분야에서 빠르게 발전하고 있습니다. (※ 실제 수치는 모델·환경에 따라 상이)":"Latest multimodal AI is rapidly improving Korean medical document recognition.",
    "연구":"Research",
    "연하곤란 환자 35%, 약을 씹거나 부수어 복용 — 안전성 우려":"35% of Dysphagia Patients Crush Medications — Safety Concerns",
    
    // CTA
    "서면 문의 →":"Contact Us →",
    
    // Disclaimer
    "⚠ 서비스 면책 안내":"⚠ Service Disclaimer",
    
    // Footer
    "솔루션 개요":"Solution Overview",
    "멀티채널 알림":"Multi-Channel",
    "복약 안내 카드":"Medication Guidance Cards",
    "규제 · 리소스":"Regulatory · Resources",
    "규제 샌드박스":"Regulatory Sandbox",
    "업계 동향":"Industry News",
    "정보":"Info",
    "개인정보 처리방침":"Privacy Policy",
    "서비스 면책 안내":"Disclaimer",
    "DEMO":"DEMO",

    // === US/Global market compliant translations (added 2026-06) ===
    // Positioning: pharmacist assistance tool, NOT patient-direct AI
    "환자의 복약 경험을 바꾸기 위해 모인 팀입니다.":"A small team building information tools to support pharmacists and improve patient medication adherence.",
    "약사 검증 AI 응답 흐름 (설계 예시)":"Pharmacist-review AI response flow (design example)",
    "시연 응답 생성":"Generate Demo Response",
        "약사 검토 필수":"Pharmacist Review Required",
    "규칙 기반 시연 · 약사 검토 아님":"Rule-based demo · Not pharmacist-reviewed",
    "3단계 · 규칙 기반 시연 답변 (약사 검토 아님)":"Step 3 · Rule-based demo reply (not reviewed by a pharmacist)",
    "환자 자연어 문의 입력":"Patient Inquiry Input (Natural Language)",
    "예시 데이터 매칭 결과 (시연용 가상 수치)":"Sample data match result (synthetic demo figures)",
    "KAERS 예시 데이터 연동 응답 시연 (규칙 기반, AI 모델 아님)":"Sample-data-linked response demo (rule-based, no AI model)",
    "환자 KAERS 자가 보고":"Patient Self-Reporting Assistance (Korea: KAERS / US: MedWatch / UK: Yellow Card)",
    "KAERS 자가 보고":"Self-Report Assistance",
    "처방 의사 1회 공유":"Optional Sharing with Prescriber",
    "제약사 제공은 하지 않음":"No provision to pharmaceutical companies",
    "단골 약국":"User's Pharmacy",
    "본 화면의 수치는 시연용 가상 수치이며 실제 KAERS 통계가 아닙니다.":"Figures on this screen are synthetic demo values, not actual KAERS statistics. Real adverse event reports do not establish causality.",
    "※ 시연용 예시 카드이며 실제 약사 검토를 거친 것이 아닙니다. 의학적 판단은 약사·의사와 상담하세요.":"※ This is a demonstration example card and has not been reviewed by a real pharmacist. Consult a pharmacist or physician for medical decisions.",
    "※ 시연용 자동 문구입니다. 약사가 검토한 답변이 아닙니다. 의학적 판단은 약사·의사와 상담하세요.":"※ Automatic demonstration text. This is not an answer reviewed by a pharmacist. Consult a pharmacist or physician for medical decisions.",
    "복약 알림":"Medication Reminders",
    "디지털 사각지대 포용":"Inclusive Multi-Channel Delivery",
    "약사 워크플로우 대시보드":"Pharmacist Workflow Dashboard",
    "복약 안내 카드 (예시, 약사 검토 전 초안)":"Medication Guidance Card (example; draft before pharmacist review)",
    "6대 금지선":"Six Operating Boundaries",
    "MedIT이 절대 하지 않을 여섯 가지":"Six things MedIT will never do",
    "RED LINES · 6대 금지선":"OPERATING BOUNDARIES · Non-Negotiable Safety Lines",
    "정책 인사이트":"Policy Insights",
    "정책 인사이트는 한국 시장 콘텐츠입니다":"Policy Insights (Korean Market Content)",
    "문의 예시 → 입법 제안":"Inquiry Examples → Policy Recommendations",
    "DEMO 06의 빠른 예시 버튼 5개는 대표가 가정해 만든 문의 예시이며 실제 환자 데이터가 아닙니다. 이 예시를 바탕으로 현행 약사법·의료법·디지털의료제품법의 제도상 공백을 설명하는 입법 제안서를 작성했습니다.":"The five quick-example buttons in DEMO 06 are inquiry examples assumed by the founder and are not real patient data. Based on these examples, we drafted a policy proposal explaining the gaps in the current Pharmaceutical Affairs Act, Medical Service Act and Digital Medical Products Act.",
    "데이터 연결 대기 중":"Awaiting Data Connection",
    "지금 새로고침":"Refresh Now",
    "체험하기 시작 →":"Start Demo →",
    "버튼 클릭 시 원격 데이터를 가져옵니다.":"Clicking starts a remote data fetch.",
    "단어 일치 규칙으로 약품명·증상·요청을 찾습니다 (AI 모델 아님)":"Finds medication, symptom, and request by keyword-matching rules (no AI model)",
    "빠른 예시:":"Quick Examples:",
    "약품명을 입력해주세요. (예: 로사르탄)":"Please enter a medication name (e.g., losartan)",
    "환자 문의를 입력해주세요.":"Please enter a patient inquiry.",
  };

  // HTML 포함 긴 문장 사전 (innerHTML 매칭)
  var T_HTML = {
    '메디신 테크놀로지,<br><span style="color:var(--mint)">지금 시작하세요</span>':
      'Medicine technology,<br><span style="color:var(--mint)">start now</span>',
    'MedIT은 약국과 환자를 디지털로 연결하여,<br>단 한 알의 약도 놓치지 않는 세상을 만듭니다.':
      'MedIT connects pharmacies and patients digitally,<br>so no dose is ever missed.',
    '약을 잊는 사람은<br>없어야 합니다.<br><span class="hl">MedIT이 기억합니다.</span>':
      'No one should<br>forget their medication.<br><span class="hl">MedIT remembers for you.</span>',
    'QR 기반 복약 일정 알림부터 음성 안내까지.<br>모든 세대를 위한 디지털 복약 관리 도구입니다.<br><span style="font-size:.75rem;color:var(--dim);display:block;margin-top:.6rem">※ 본 서비스는 의학적 진단·치료·처방을 제공하지 않습니다.</span>':
      'From QR-based reminders to voice guidance.<br>A digital medication tool for every generation.<br><span style="font-size:.75rem;color:var(--dim);display:block;margin-top:.6rem">※ This service does not provide medical diagnosis, treatment, or prescriptions.</span>',
    '• 본 서비스는 의학적 <strong>진단·치료·처방</strong>을 제공하지 않습니다.':
      '• This service does not provide medical <strong>diagnosis, treatment, or prescriptions</strong>.',
    '• 복약·증상 관련 의학적 판단은 반드시 <strong>의사·약사</strong>와 상담하시기 바랍니다.':
      '• Always consult a <strong>physician or pharmacist</strong> for medication decisions.',
    '• 페이지에 표시된 일부 기능은 <strong>개발·기획·데모 단계</strong>이며 실제 상용 서비스가 아닙니다.':
      '• Some features are in <strong>development, planning, or demo stages</strong>.',
    '• 데모 화면은 <strong>합성 데이터</strong>로 구성되어 있으며 실제 환자 정보는 포함되지 않습니다.':
      '• Demo uses <strong>synthetic data only</strong>. No real patient information.',
    '• 본 페이지는 투자 권유 또는 청약을 의미하지 않습니다.':
      '• This page is not an investment solicitation.',
    '• MedIT은 의료기기가 되는 것을 의도하지 않으며, 의료기기 해당 여부는 식약처의 검토를 거치지 않았습니다. 향후 식약처 사전 검토를 진행할 예정입니다.':
      '• MedIT does not intend to be a medical device; classification has not been reviewed by MFDS, and a pre-review is planned.',
    'Doan et al. (2022) 연구에 따르면, 정제를 삼키지 못하는 환자 상당수가 위험한 방법으로 복용합니다.':
      'According to Doan et al. (2022), many patients unable to swallow tablets resort to unsafe administration.',
    '섬·벽지 거주자, 장기요양 수급자, 등록장애인, 제1급·제2급 감염병 환자, 희귀질환자 등 <strong>취약계층 한정</strong>으로 약 배송 법적 근거 마련. 일반 대중 약 배송은 허용되지 않으며, 구체 기준은 하위 법령에서 마련 예정. <span style="color:var(--dim);font-size:.75rem">(출처: 보건복지부 보도자료)</span>':
      'Legal basis for medication delivery <strong>limited to vulnerable populations</strong>: remote islands, long-term care, disabled, Class 1 or Class 2 infectious disease patients, rare diseases. General public delivery not permitted. <span style="color:var(--dim);font-size:.75rem">(Source: MOHW press release)</span>',
    '<p><strong style="color:var(--mint)">약사법·의료법 개정 의견서를 작성해 국민참여입법센터(opinion.lawmaking.go.kr)에 제안했습니다</strong>. 액상 제형 대체 조제, 분말 조제 안전 기준, 전자상거래 배송, 의료법 인증 플랫폼 확장 — 시민 입법의견 형태이며, 채택 여부는 정해진 바 없습니다. <span style="font-size:.75rem;color:var(--dim)">(※ 시민 의견이며 의원 발의나 정부 입법안과 구분됨)</span></p>':
      '<p>Drafted <strong>legislative opinions on the Pharmaceutical Affairs Act and Medical Service Act and proposed them</strong> to the National Citizen Legislation Portal (opinion.lawmaking.go.kr): liquid formulation substitution, powder compounding safety standards, e-commerce delivery, and Medical Service Act certified platform expansion — as citizen legislative opinions; no decision has been made on adopting them. <span style="font-size:.75rem;color:var(--dim)">(※ Citizen opinions, distinct from formal legislator-introduced or government bills)</span></p>',
    '<p>숙명여자대학교 창업보육센터 입주(개인사업자). 디지털 헬스케어 기획 및 규제 전략 설계, 약사법·의료법 개정 의견서를 작성해 국민참여입법센터에 제안. <span style="font-size:.75rem;color:var(--dim)">(※ 시민 입법의견 제안)</span></p>':
      '<p>Sole proprietor at Sookmyung University Business Incubator. Digital healthcare planning, regulatory strategy, and drafting legislative opinions on the Pharmaceutical Affairs Act and Medical Service Act, proposed to the National Citizen Legislation Portal.</p>',
    '<p>대표 신현정이 Claude API를 활용해 직접 개발 중. OCR 파이프라인, 3채널 알림, 약사 협업 인터페이스. Flask · Claude API · KakaoTalk API. <span style="color:var(--dim);font-size:.75rem">(별도 엔지니어 채용은 시드 라운드 이후 계획)</span></p>':
      '<p>CEO Hyun Jeong Shin builds directly using Claude API. OCR pipeline, 3-channel reminders, pharmacist collaboration. Flask · Claude API · KakaoTalk API. <span style="color:var(--dim);font-size:.75rem">(Engineer hires planned post-seed round)</span></p>',
    '<p>자문 체계(자문 약사단 등)는 구성을 협의 중입니다. 숙명여자대학교 약학대학 교수님께 자문을 요청드리고 있으나 확정된 사항은 없으며, 서면 합의가 끝나면 안내드립니다.</p>':
      "<p>The advisory structure (including an advisory pharmacist panel) is still being arranged. We have asked a professor at the Sookmyung Women's University College of Pharmacy for advice, but nothing has been confirmed, and we will announce it once a written agreement is in place.</p>",
    '메디신 테크놀로지 플랫폼<br>MedIT (대표 신현정 · 개인사업자)<br>숙명여자대학교 창업보육센터 입주':
      'Medicine Technology Platform<br>MedIT (CEO: Hyun Jeong Shin · Sole Proprietor)<br>Sookmyung University Business Incubator',
    '서울특별시 용산구 청파로47길 46, 202호<br>(청파동2가, 숙명캠퍼스타운)<br>':
      '46 Cheongpa-ro 47-gil, Yongsan-gu, Seoul, 202<br>(Sookmyung Campus Town)<br>',
    '© 2026 MedIT (개인사업자, 대표 신현정). All rights reserved.':
      '© 2026 MedIT (Sole Proprietor, CEO: Hyun Jeong Shin). All rights reserved.',
    '본 서비스는 의학적 진단·치료·처방을 제공하지 않습니다. 일부 기능은 데모·기획 단계입니다.':
      'This service does not provide medical diagnosis/treatment/prescription. Some features in demo/planning stages.',
    'SERVICE FLOW (계획)':'SERVICE FLOW (Planned)',
    '(출처: 보건복지부 보도자료)':'(Source: MOHW press release)',
  };

  function getLang(){
    try { return localStorage.getItem('medit_lang') || 'ko'; } catch(e){ return 'ko'; }
  }
  
  function setLang(lang){
    try { localStorage.setItem('medit_lang', lang); } catch(e){}
  }

  // 한국어 → 영어 전환
  function applyEnglish(){
    // HTML 단위 치환
    document.querySelectorAll('p, h1, h2, h3, h4, span, li, a, div').forEach(function(el){
      var html = el.innerHTML.trim();
      if(T_HTML[html] && !el.hasAttribute('data-orig-html')){
        el.setAttribute('data-orig-html', html);
        el.innerHTML = T_HTML[html];
      }
    });
    
    // 텍스트 노드 치환
    document.querySelectorAll('a, button, h1, h2, h3, h4, p, span, div, li, td, th').forEach(function(el){
      var hasElementChild = false;
      for(var i=0;i<el.childNodes.length;i++){
        if(el.childNodes[i].nodeType === 1){ hasElementChild = true; break; }
      }
      if(hasElementChild) return;
      
      var t = el.textContent.trim();
      if(T[t] && !el.hasAttribute('data-orig-text')){
        el.setAttribute('data-orig-text', t);
        el.textContent = el.textContent.replace(t, T[t]);
      }
    });
    
    document.documentElement.lang = 'en';

    // Show US/Global legal panel
    var usPanel = document.getElementById('us-legal-panel');
    if(usPanel) usPanel.style.display = 'block';
    // Hide Korean-only sections (policy insight is Korea-specific)
    document.querySelectorAll('.ko-only').forEach(function(el){ el.style.display = 'none'; });

    var btn = document.getElementById('langToggle');
    if(btn){
      btn.textContent = '🇰🇷';
      btn.title = '한국어';
    }
  }
  
  // 접힌 글을 나중에 문서에 다시 넣을 때 영어 화면이면 다시 바꾸도록 밖에서 부를 수 있게 둬요(index.html 접기 스크립트)
  window.__meditApplyEnglish = applyEnglish;

  // 영어 → 한국어 복원
  function applyKorean(){
    document.querySelectorAll('[data-orig-html]').forEach(function(el){
      el.innerHTML = el.getAttribute('data-orig-html');
      el.removeAttribute('data-orig-html');
    });
    document.querySelectorAll('[data-orig-text]').forEach(function(el){
      el.textContent = el.getAttribute('data-orig-text');
      el.removeAttribute('data-orig-text');
    });
    document.documentElement.lang = 'ko';

    // Hide US/Global legal panel
    var usPanel = document.getElementById('us-legal-panel');
    if(usPanel) usPanel.style.display = 'none';
    // Restore Korean-only sections
    document.querySelectorAll('.ko-only').forEach(function(el){ el.style.display = ''; });

    var btn = document.getElementById('langToggle');
    if(btn){
      btn.textContent = '🇺🇸';
      btn.title = 'English';
    }
  }
  
  function toggleLanguage(){
    if(getLang() === 'ko'){
      applyEnglish();
      setLang('en');
    } else {
      applyKorean();
      setLang('ko');
    }
  }
  
  // 초기화: 영문은 별도 페이지(medit-en.html)로 안내 — 한영 혼합 화면 방지
  document.addEventListener('DOMContentLoaded', function(){
    if(/[?&]lang=en(&|$)/.test(location.search)){ location.replace('medit-en.html'+location.hash); return; }
    setLang('ko');
  });
})();
