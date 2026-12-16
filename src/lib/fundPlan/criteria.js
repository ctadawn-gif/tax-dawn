/*
  자금조달계획서 진단: 판정 기준 (화면 코드와 분리)
  원본은 "자금조달 진단 사이트/js/criteria.js" 이고, 계산은 원본과 같고, 문구는 2026-12-16 세무사 승인으로 다듬어 원본과 다르다.
  나중에 따로 떼어 낼 수 있게 다른 파일을 불러오지 않는다.
  법이나 규제지역이 바뀌면 이 파일만 고친다: CHECKED_ON, N(숫자), REGION(지정 현황), L(근거), SIGNALS(문구)
*/

  var CHECKED_ON = '2026-12-14';

/* ---------- 1. 숫자 (법령에 적힌 값) ---------- */
var N = {
  planPriceMin: 600000000,          // 시행령 별표 1 제3호: 실제 거래가격 6억원 이상 주택
  submitDays: 30,                    // 법 제3조 제1항, 시행규칙 제2조 제9항
  brokerDays: 25,                    // 시행규칙 제2조 제10항
  fairRatePermille: 46,              // 법인세법 시행규칙 제43조 제2항: 연간 1,000분의 46
  loanBenefitMin: 10000000,          // 상증세법 시행령 제31조의4 제2항: 기준금액 1천만원
  deduction: {                       // 상증세법 제53조
    spouse: 600000000,
    lineal_up: 50000000,             // 직계존속(성년 기준). 미성년자는 2천만원
    lineal_down: 50000000,
    kin: 10000000,                   // 4촌 이내 혈족, 3촌 이내 인척
    none: 0
  },
  marriageDeduction: 100000000,      // 제53조의2 제1항, 제3항
  taxFloor: 500000,                  // 제55조 제2항: 과세표준 50만원 미만
  brackets: [                        // 제26조(제56조가 준용)
    { upTo: 100000000, base: 0, over: 0, pct: 10 },
    { upTo: 500000000, base: 10000000, over: 100000000, pct: 20 },
    { upTo: 1000000000, base: 90000000, over: 500000000, pct: 30 },
    { upTo: 3000000000, base: 240000000, over: 1000000000, pct: 40 },
    { upTo: Infinity, base: 1040000000, over: 3000000000, pct: 50 }
  ],
  generationSkipPct: 30,             // 제57조 제1항
  reportCreditPct: 3,                // 제69조 제2항
  aggregateMin: 10000000,            // 제47조 제2항: 10년 합산 1천만원 이상
  presumePct: 20,                    // 시행령 제34조 제1항 단서
  presumeCap: 200000000,
  withholdPct: 25,                   // 소득세법 제129조 제1항 제1호 나목 (2026-12-16 원문 대조)
  localPctOfIncomeTax: 10,           // 지방세법 제103조의13
  penaltyNoData: [                   // 시행령 별표 3 제2호 가목 3): 신고가격 구간별 기준 금액
    { upTo: 150000000, amount: 5000000 },
    { upTo: 200000000, amount: 7000000 },
    { upTo: 250000000, amount: 9000000 },
    { upTo: 300000000, amount: 11000000 },
    { upTo: 350000000, amount: 13000000 },
    { upTo: 400000000, amount: 15000000 },
    { upTo: 450000000, amount: 17000000 },
    { upTo: 500000000, amount: 19000000 },
    { upTo: 600000000, amount: 21000000 },
    { upTo: 700000000, amount: 23000000 },
    { upTo: 800000000, amount: 25000000 },
    { upTo: 900000000, amount: 27000000 },
    { upTo: 1000000000, amount: 29000000 },
    { upTo: Infinity, amount: 30000000 }
  ],
  penaltyOtherData: 5000000          // 별표 3 제2호 나목 4)
};

/* ---------- 2. 근거 표시 문구 ---------- */
var L = {
  byl1_3: '부동산 거래신고 등에 관한 법률 시행령 별표 1 제3호 (2025-12-09 개정, 확인일 ' + CHECKED_ON + ')',
  byl1_3_2: '같은 시행령 별표 1 제3호의2 (토지거래허가를 받아 허가구역의 주택을 매수하는 경우)',
  byl1_2: '같은 시행령 별표 1 제2호 나목 (법인이 주택을 매수하는 경우)',
  byl1_note3: '같은 시행령 별표 1 비고 3 (주택의 뜻: 단독주택 또는 공동주택과 이를 취득할 수 있는 권리)',
  byl1_1: '같은 시행령 별표 1 제1호 나목 (계약 체결일, 중도금 지급일, 잔금 지급일은 신고사항)',
  rule2_6: '부동산 거래신고 등에 관한 법률 시행규칙 제2조 제6항 (계획서를 함께 제출, 확인일 ' + CHECKED_ON + ')',
  rule2_7: '같은 시행규칙 제2조 제7항 (항목별 첨부 서류와 사유서, 확인일 ' + CHECKED_ON + ')',
  rule2_9: '같은 시행규칙 제2조 제9항 (계약 체결일부터 30일 이내 별도 제출), 제10항 (신고하는 사람에게 25일 이내 제공)',
  act3: '부동산 거래신고 등에 관한 법률 제3조 제1항 (계약 체결일부터 30일 이내 신고, 확인일 ' + CHECKED_ON + ')',
  act6: '같은 법 제6조 제1항 (거래계약서, 거래대금 지급을 증명할 수 있는 자료 등의 제출 요구)',
  act28: '같은 법 제28조 제1항 제3호 (3천만원 이하), 제2항 제4호 (500만원 이하), 제3항 (취득가액의 100분의 10 이하)',
  byl3: '같은 법 시행령 별표 3 (과태료의 부과기준, 2025-04-29 개정, 확인일 ' + CHECKED_ON + ')',
  form: '같은 시행규칙 별지 제1호의3서식 (2026-02-06 개정, 확인일 ' + CHECKED_ON + ')',
  form_m1: '별지 제1호의3서식 작성방법 1 (매수인이 여럿이면 매수인별로 작성, 합산한 금액이 거래신고된 주택거래금액과 일치)',
  form_m11: '별지 제1호의3서식 작성방법 11 (취득 주택의 임대보증금), 작성방법 19 (입주 계획은 계약 뒤 첫 번째 입주자 기준)',
  form_m18: '별지 제1호의3서식 작성방법 18 (현금 등으로 지급하는 구체적인 사유를 적음)',
  form_m14: '별지 제1호의3서식 ⑭ 조달자금 지급방식, 작성방법 15～18',
  form_note: '별지 제1호의3서식 유의사항 1 (국세청 등 관계기관에 통보), 유의사항 2 (미제출, 거짓 작성 시 법 제28조 제2항 또는 제3항)',
  gift53: '상속세 및 증여세법 제53조 (증여재산 공제, 확인일 ' + CHECKED_ON + ')',
  gift53_2: '상속세 및 증여세법 제53조의2 제1항, 제3항 (혼인, 출산 증여재산 공제 합계 1억원)',
  gift26: '상속세 및 증여세법 제26조, 제56조 (세율), 제55조 제2항 (과세표준 50만원 미만)',
  gift57: '상속세 및 증여세법 제57조 제1항 (자녀가 아닌 직계비속이 받으면 100분의 30 가산)',
  gift47: '상속세 및 증여세법 제47조 제2항 (10년 이내 같은 사람에게서 받은 증여의 합산)',
  gift68: '상속세 및 증여세법 제68조 제1항 (증여받은 날이 속하는 달의 말일부터 3개월 이내 신고)',
  gift69: '상속세 및 증여세법 제69조 제2항 (제68조에 따라 신고한 경우 100분의 3 공제)',
  gift45: '상속세 및 증여세법 제45조 제1항, 제3항 (재산 취득자금의 증여 추정과 소명)',
  gift45r: '상속세 및 증여세법 시행령 제34조 제1항 (입증되지 않은 금액이 취득가액의 100분의 20과 2억원 중 적은 금액에 미달하면 제외)',
  loan41: '상속세 및 증여세법 제41조의4 제1항, 제2항 (금전 무상대출 등에 따른 이익의 증여)',
  loan41r: '같은 법 시행령 제31조의4 제2항 (기준금액 1천만원), 시행규칙 제10조의5, 법인세법 시행규칙 제43조 제2항 (연간 1,000분의 46)',
  wht: '소득세법 제127조, 제129조 제1항 제1호 나목 (비영업대금의 이익 100분의 25), 지방세법 제103조의13 (확인일 2026-12-16)',
  nat47: '국세기본법 제47조의2 (무신고가산세, 확인일 2026-12-16)'
};

/* ---------- 3. 도우미 ---------- */
function num(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
// 문장 속 날짜: 2026-12-14 -> 2026년 12월 14일
function dt(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일' : (s || ''); }
function won(v) { return Math.floor(v).toLocaleString('ko-KR') + '원'; }
function mulDiv(a, b, c) { return Math.floor(a * b / c); }

function giftTax(taxBase) {
  if (taxBase < N.taxFloor) return 0;
  for (var i = 0; i < N.brackets.length; i++) {
    var b = N.brackets[i];
    if (taxBase <= b.upTo) return b.base + mulDiv(taxBase - b.over, b.pct, 100);
  }
  return 0;
}

var REL = {
  spouse: { label: '배우자', ded: 'spouse' },
  parent: { label: '부모', ded: 'lineal_up' },
  grand: { label: '조부모', ded: 'lineal_up' },
  child: { label: '자녀 등 직계비속', ded: 'lineal_down' },
  kin: { label: '형제자매 등 4촌 이내 혈족, 3촌 이내 인척', ded: 'kin' },
  other: { label: '그 밖의 사람', ded: 'none' }
};

var STAGE = { pre: '가계약금(약정금)', deposit: '계약금', mid: '중도금', balance: '잔금' };

function addDays(iso, days) {
  var p = iso.split('-');
  var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}


/* ---------- 규제지역 지정 현황 (법령이 아니라 국토교통부 지정 발표. 바뀌면 여기만 고친다) ----------
   근거 1: 2025-10-15 관계부처 합동 발표(정책브리핑) - 서울 25개 자치구 전체와 경기 12곳을 조정대상지역, 투기과열지구로 지정
   근거 2: 2026-06-30 국토교통부 보도참고자료 - 화성시 동탄구, 용인시 기흥구, 구리시를 2026-07-01부터 추가 지정(토지거래허가구역은 07-05부터)
   확인하지 못한 것: 2026-07-01 뒤에 해제나 추가 지정 공고가 없었는지를 관보로 대조하지 못했다. 2026-12-14 자 보도에는 같은 목록으로 나온다. */
var REGION = {
  checkedOn: '2026-12-14',
  sido: ['서울특별시', '경기도', '부산광역시', '대구광역시', '인천광역시', '광주광역시', '대전광역시', '울산광역시', '세종특별자치시',
    '강원특별자치도', '충청북도', '충청남도', '전북특별자치도', '전라남도', '경상북도', '경상남도', '제주특별자치도'],
  allDesignated: ['서울특별시'],
  areas: {
    '경기도': ['과천시', '광명시', '구리시', '성남시 분당구', '성남시 수정구', '성남시 중원구', '수원시 영통구', '수원시 장안구', '수원시 팔달구',
      '안양시 동안구', '용인시 기흥구', '용인시 수지구', '의왕시', '하남시', '화성시 동탄구']
  },
  basis: '2025-10-15 관계부처 합동 발표(서울 25개 자치구, 경기 12곳), 2026-06-30 국토교통부 보도참고자료(화성시 동탄구, 용인시 기흥구, 구리시 추가). 확인일 2026-12-14',
  /* 토지거래허가구역 (위 지정 지역의 아파트와, 같은 단지에 아파트가 1개 동 이상 있는 연립, 다세대주택)
     first : 2025-10-15 국토교통부 보도자료 원문 확인 - 대상과 효력 발생일(2025-10-20). 끝나는 날은 보도자료 본문에 없어 언론 보도(2026-12-31)에 따름
     added : 2026-06-30 국토교통부 보도참고자료 원문 확인 - 경기도가 2026-07-05부터 2027-12-31까지 지정 */
  heoga: {
    scope: '아파트와, 같은 단지에 아파트가 1개 동 이상 있는 연립주택, 다세대주택',
    first: { from: '2025-10-20', until: '2026-12-31', untilConfirmed: false },
    added: { from: '2026-07-05', until: '2027-12-31', untilConfirmed: true, areas: ['구리시', '용인시 기흥구', '화성시 동탄구'] },
    foreignUntil: '2027-08-25',
    basis: '2025-10-15 국토교통부 보도자료 「주택시장 안정화 대책」 발표(대상, 2025-10-20 효력), 2026-06-30 국토교통부 보도참고자료(추가 3곳 2026-07-05부터 2027-12-31까지), 2026-08-21 국토교통부 발표(외국인 등 대상 허가구역 2027-08-25까지). 확인일 2026-12-14'
  }
};
function regionInfo(sido, area) {
  if (!sido || REGION.sido.indexOf(sido) < 0) return null;
  var list = REGION.areas[sido], designated;
  if (REGION.allDesignated.indexOf(sido) >= 0) designated = true;
  else if (list) { if (!area) return null; designated = list.indexOf(area) >= 0; }
  else designated = false;
  var name = sido + (area && area !== 'etc' ? ' ' + area : (area === 'etc' ? '의 그 밖의 지역' : ''));
  var note = designated
    ? '선택하신 지역(' + name + ')은 ' + dt(REGION.checkedOn) + ' 기준으로 투기과열지구이자 조정대상지역이어서 아래에 그렇게 표시했습니다. 이 지역의 아파트(같은 단지에 아파트가 있는 연립·다세대주택 포함)는 토지거래허가구역으로도 지정되어 있습니다. 허가를 받아 사는 주택이면 아래에서 토지거래허가구역도 선택하세요. 규제지역은 바뀔 수 있으니 계약일 기준으로 관할 시청, 군청, 구청에 한 번 더 확인하세요.'
    : '선택하신 지역(' + name + ')은 ' + dt(REGION.checkedOn) + ' 기준으로 투기과열지구나 조정대상지역이 아니어서 "모두 해당하지 않습니다"로 표시했습니다. 시장이나 도지사가 따로 지정한 토지거래허가구역은 확인하지 않았으니, 허가를 받아 사는 주택이면 직접 선택하세요. 규제지역은 바뀔 수 있으니 계약일 기준으로 관할 시청, 군청, 구청에 한 번 더 확인하세요.';
  var hg = null;
  if (designated) hg = REGION.heoga.added.areas.indexOf(area) >= 0 ? REGION.heoga.added : REGION.heoga.first;
  return { designated: designated, name: name, note: note, basis: REGION.basis, heoga: hg };
}

/* ---------- 4. 입력값에서 계산값 만들기 ---------- */
function derive(s) {
  var c = {};
  c.price = num(s.price);
  c.propType = s.propType === 'officetel' || s.propType === 'commercial' || s.propType === 'other' ? s.propType : 'house';
  c.house = c.propType === 'house';
  c.joint = s.buyerType === 'joint';
  c.corp = s.buyerType === 'corp';
  c.B = c.joint ? num(s.myShare) : c.price;     // 본인 몫 매수가
  var z = s.zone || {};
  c.zone = { tugi: !!z.tugi, jojeong: !!z.jojeong, heoga: !!z.heoga, none: !!z.none, unknown: !!z.unknown };
  c.region = s.region && s.region.sido ? regionInfo(s.region.sido, s.region.area) : null;
  c.zoneAnswered = c.zone.tugi || c.zone.jojeong || c.zone.heoga || c.zone.none || c.zone.unknown;

  // 계획서 대상 판정
  if (!c.price) c.planRequired = 'na';
  else if (!c.house) c.planRequired = 'notHouse';
  else if (c.corp) c.planRequired = 'yes';
  else if (c.price >= N.planPriceMin || c.zone.tugi || c.zone.jojeong || c.zone.heoga) c.planRequired = 'yes';
  else if (c.zone.none && !c.zone.unknown) c.planRequired = 'no';
  else c.planRequired = 'unknown';

  if (!c.price || !c.house || c.corp) c.evidenceRequired = 'na';   // 법인의 첨부서류 규정은 대조하지 않아 판정하지 않음
  else if (c.zone.tugi || c.zone.heoga) c.evidenceRequired = 'yes';
  else if (c.zone.unknown || !c.zoneAnswered) c.evidenceRequired = 'unknown';
  else c.evidenceRequired = 'no';

  // 자기자금
  var f = s.funds || {};
  var gifts = (s.gifts || []).filter(function (g) { return num(g.amount) > 0; }).map(function (g) {
    return { kind: g.kind === 'inherit' ? 'inherit' : 'gift', rel: REL[g.rel] ? g.rel : 'parent', amount: num(g.amount),
      reported: g.reported === 'y', prior10: num(g.prior10), marriage: !!g.marriage, inDate: g.inDate || '', stage: g.stage || '' };
  });
  c.gifts = gifts.filter(function (g) { return g.kind === 'gift'; });
  c.inherits = gifts.filter(function (g) { return g.kind === 'inherit'; });
  c.giftSum = c.gifts.reduce(function (a, g) { return a + g.amount; }, 0);
  c.inheritSum = c.inherits.reduce(function (a, g) { return a + g.amount; }, 0);
  c.f = {
    deposit: num(f.deposit), stock: num(f.stock), crypto: num(f.crypto),
    cash: num(f.cash), otherAsset: num(f.otherAsset),
    saleHouse: num(f.saleHouse), leaseBack: num(f.leaseBack), saleOther: num(f.saleOther)
  };
  c.n2 = c.f.deposit;
  c.n3 = c.f.stock + c.f.crypto;
  c.n4 = c.giftSum + c.inheritSum;
  c.n5 = c.f.cash + c.f.otherAsset;
  c.n6 = c.f.saleHouse + c.f.leaseBack + c.f.saleOther;
  c.own = c.n2 + c.n3 + c.n4 + c.n5 + c.n6;                 // ⑦

  // 차입금
  var l = s.loans || {};
  c.l = {
    mortgage: num(l.mortgage), credit: num(l.credit), biz: num(l.biz), overseas: num(l.overseas), otherLoan: num(l.otherLoan),
    leaseDeposit: num(l.leaseDeposit), company: num(l.company), sachae: num(l.sachae)
  };
  c.priv = (s.privLoans || []).filter(function (p) { return num(p.amount) > 0; }).map(function (p) {
    var rate = Number(p.rate); if (!isFinite(rate) || rate < 0) rate = 0;
    var amount = num(p.amount);
    var fair = mulDiv(amount, N.fairRatePermille, 1000);
    var interest = Math.floor(amount * rate / 100);
    return { rel: REL[p.rel] ? p.rel : 'parent', amount: amount, rate: rate, note: p.note === 'y',
      fair: fair, interest: interest, benefit: Math.max(0, fair - interest), inDate: p.inDate || '', stage: p.stage || '' };
  });
  c.n8 = c.l.mortgage + c.l.credit + c.l.biz + c.l.overseas + c.l.otherLoan;
  c.n9 = c.l.leaseDeposit;
  c.n10 = c.l.company + c.l.sachae;
  c.n11 = c.priv.reduce(function (a, p) { return a + p.amount; }, 0);
  c.debt = c.n8 + c.n9 + c.n10 + c.n11;                     // ⑫
  c.total = c.own + c.debt;                                  // ⑬
  c.diff = c.total - c.B;
  c.hasMoney = c.total > 0;

  // 지급 방식
  var p = s.pay || {};
  c.pay = { transfer: num(p.transfer), assume: num(p.assume), cash: num(p.cash), reason: (p.reason || '').trim() };
  c.paySum = c.pay.transfer + c.pay.assume + c.pay.cash;
  c.moveIn = s.moveIn || '';

  // 증여세 추정 (가정: 성년 거주자, 기한 안 신고, 같은 공제 묶음에 증여 한 건, 최근 10년 다른 증여 없음)
  var groupCount = {};
  c.gifts.forEach(function (g) { var k = REL[g.rel].ded; groupCount[k] = (groupCount[k] || 0) + 1; });
  c.gifts.forEach(function (g) {
    var dedKey = REL[g.rel].ded;
    g.relLabel = REL[g.rel].label;
    g.ded = N.deduction[dedKey];
    g.marriageOk = g.marriage && dedKey === 'lineal_up';
    if (g.marriageOk) g.ded += N.marriageDeduction;
    g.calcable = groupCount[dedKey] === 1 && g.prior10 === 0;
    g.taxBase = Math.max(0, g.amount - g.ded);
    if (g.calcable) {
      g.tax = giftTax(g.taxBase);
      g.surtax = g.rel === 'grand' ? mulDiv(g.tax, N.generationSkipPct, 100) : 0;
      g.credit = mulDiv(g.tax + g.surtax, N.reportCreditPct, 100);
      g.payable = g.tax + g.surtax - g.credit;
    }
  });
  c.unreportedGifts = c.gifts.filter(function (g) { return !g.reported; });
  c.unreportedInherits = c.inherits.filter(function (g) { return !g.reported; });
  c.unreportedSum = c.unreportedGifts.concat(c.unreportedInherits).reduce(function (a, g) { return a + g.amount; }, 0);

  // 소득 등으로 설명되는 금액 (제45조, 시행령 제34조)
  var inc = s.income || {};
  c.incomeEntered = (inc.earned !== '' && inc.earned != null) || (inc.past !== '' && inc.past != null);
  c.S = c.n2 + c.n3 + c.n5;                                   // 예금, 주식 등, 현금 등
  c.P = Math.min(c.S, num(inc.earned) + num(inc.past));
  c.U = Math.max(0, c.S - c.P) + c.unreportedSum;
  c.presumeLine = Math.min(mulDiv(c.B, N.presumePct, 100), N.presumeCap);

  // 날짜
  var d = s.dates || {};
  c.hasPre = !!d.hasPre;                       // 가계약금, 약정금을 계약금보다 먼저 냈는지
  c.d = { pre: c.hasPre ? (d.pre || '') : '', contract: d.contract || '', mid: d.mid || '', balance: d.balance || '',
    preAmt: c.hasPre ? num(d.preAmt) : 0, depositAmt: num(d.depositAmt), midAmt: num(d.midAmt), balanceAmt: num(d.balanceAmt) };
  c.stageDate = { pre: c.d.pre, deposit: c.d.contract, mid: c.d.mid, balance: c.d.balance };
  c.stageSum = c.d.preAmt + c.d.depositAmt + c.d.midAmt + c.d.balanceAmt;
  c.preDeadline = c.d.pre ? addDays(c.d.pre, N.submitDays) : '';
  c.today = new Date().toISOString().slice(0, 10);
  c.deadline = c.d.contract ? addDays(c.d.contract, N.submitDays) : '';
  c.brokerDeadline = c.d.contract ? addDays(c.d.contract, N.brokerDays) : '';
  var seq = [c.d.pre, c.d.contract, c.d.mid, c.d.balance].filter(Boolean);
  c.dateOrderBad = false;
  for (var i = 1; i < seq.length; i++) if (seq[i] < seq[i - 1]) c.dateOrderBad = true;

  // 돈이 들어온 날과 쓰는 때
  var fd = s.fundDates || {};
  var dated = [];
  function pushDated(label, amount, inDate, stage) {
    if (amount > 0 && inDate && stage && c.stageDate[stage]) dated.push({ label: label, amount: amount, inDate: inDate, stage: stage, stageDate: c.stageDate[stage] });
  }
  var FL = FUND_LABELS;
  Object.keys(FL).forEach(function (k) {
    var amt = (c.f[k] != null ? c.f[k] : c.l[k]) || 0;
    var x = fd[k] || {};
    pushDated(FL[k], amt, x.inDate, x.stage);
  });
  c.gifts.concat(c.inherits).forEach(function (g) { pushDated((g.kind === 'gift' ? '증여' : '상속') + '(' + REL[g.rel].label + ')', g.amount, g.inDate, g.stage); });
  c.priv.forEach(function (q) { pushDated('그 밖의 차입금(' + REL[q.rel].label + ')', q.amount, q.inDate, q.stage); });
  c.lateFunds = dated.filter(function (x) { return x.inDate > x.stageDate; });

  // 부대비용
  var e = s.extra || {};
  c.extra = { amount: num(e.amount), source: e.source || '' };

  // 자금 흐름 그림용 목록
  c.items = [];
  function it(key, label, amount, cls) { if (amount > 0) c.items.push({ key: key, label: label, amount: amount, cls: cls }); }
  it('deposit', '예금', c.n2, 'own');
  it('stock', '주식, 채권 등', c.n3, 'own');
  it('gift', '증여, 상속', c.n4, 'gift');
  it('cash', '현금 등', c.n5, 'own');
  it('sale', '처분대금 등', c.n6, 'own');
  it('bank', '금융기관 대출', c.n8, 'bank');
  it('lease', '임대보증금', c.n9, 'lease');
  it('company', '회사지원금, 사채', c.n10, 'bank');
  it('priv', '그 밖의 차입금', c.n11, 'priv');
  return c;
}

var FUND_LABELS = {
  stock: '주식, 채권 매각대금', crypto: '가상화폐 매각대금', otherAsset: '그 밖의 자산',
  saleHouse: '주택, 토지 처분대금', leaseBack: '돌려받는 임대보증금', saleOther: '그 밖의 처분대금',
  mortgage: '주택담보대출', credit: '신용대출', biz: '사업자대출', overseas: '해외 금융기관 대출', otherLoan: '그 밖의 대출',
  company: '회사지원금', sachae: '사채'
};

/* ---------- 5. 신호 ----------
   level: check(확인 필요) > look(살펴볼 것) > info(안내)
   when(c): 켜지면 참(또는 데이터), 아니면 거짓
*/
var SIGNALS = [
  /* --- 가. 제출 대상 --- */
  {
    id: 'T01', group: '제출 대상', level: 'info',
    when: function (c) { return c.planRequired === 'yes' && !c.corp; },
    title: function () { return '입력하신 내용대로라면 자금조달계획서를 내야 합니다.'; },
    body: function (c) {
      var why = [];
      if (c.price >= N.planPriceMin) why.push('실제 거래가격이 6억원 이상입니다(' + won(c.price) + ').');
      if (c.zone.tugi) why.push('투기과열지구에 있는 주택입니다.');
      if (c.zone.jojeong) why.push('조정대상지역에 있는 주택입니다.');
      if (c.zone.heoga) why.push('토지거래허가를 받아 허가구역의 주택을 매수한다고 선택하셨습니다.');
      if (c.region) why.push('규제지역 여부는 선택하신 지역(' + c.region.name + ')을 기준으로 표시했으며, 이후 바뀔 수 있습니다.');
      return why.join(' ');
    },
    prepare: function () {
      return ['주택취득자금 조달 및 입주계획서(별지 제1호의3서식)에 매수인이 서명하거나 도장을 찍어 제출하세요.',
        '중개 거래라면 누가 언제 계획서를 제출할지 중개사무소와 미리 정하세요.'];
    },
    basis: function (c) { return [L.byl1_3].concat(c.zone.heoga ? [L.byl1_3_2] : [], [L.rule2_6], c.region ? ['지역 지정: ' + c.region.basis] : []); }
  },
  {
    id: 'T02', group: '제출 대상', level: 'info',
    when: function (c) { return c.planRequired === 'no'; },
    title: function () { return '입력하신 내용대로라면 자금조달계획서를 내지 않아도 됩니다.'; },
    body: function () { return '거래가격이 6억원 미만이고 투기과열지구, 조정대상지역, 토지거래허가구역에 모두 해당하지 않는다고 선택하신 경우입니다. 규제지역은 바뀔 수 있으니 계약 전에 관할 시청, 군청, 구청에 한 번 더 확인하세요.'; },
    prepare: function () { return ['계약일 기준으로 그 주소가 규제지역인지 관할 시청, 군청, 구청에 문의하세요.', '계획서를 내지 않는 거래라도 자금 출처에 관한 세법 규정은 그대로 적용됩니다.']; },
    basis: function (c) { return [L.byl1_3].concat(c.region ? ['지역 지정: ' + c.region.basis] : []); }
  },
  {
    id: 'T03', group: '제출 대상', level: 'look',
    when: function (c) { return c.planRequired === 'unknown' || (c.planRequired === 'yes' && c.evidenceRequired === 'unknown'); },
    title: function (c) { return c.planRequired === 'unknown' ? '규제지역인지 확인해야 계획서를 내야 하는지 알 수 있습니다.' : '증빙서류를 첨부해야 하는 지역인지 확인이 필요합니다.'; },
    body: function (c) {
      return (c.planRequired === 'unknown'
        ? '거래가격이 6억원 미만이면 투기과열지구나 조정대상지역에 있는 주택을 살 때만 계획서를 냅니다.'
        : '투기과열지구에 있는 주택이거나 토지거래허가를 받아 사는 주택이면 계획서에 항목별 증빙서류를 첨부해야 합니다.')
        + ' 1단계에서 시, 도를 선택하면 규제지역 여부가 자동으로 표시됩니다. 다만 이후 바뀌었을 수 있으니 한 번 더 확인하세요.';
    },
    prepare: function () { return ['계약일 기준으로 그 주소가 투기과열지구, 조정대상지역, 토지거래허가구역인지 관할 시청, 군청, 구청에 문의하세요.', '확인한 뒤 1단계에서 지역을 다시 선택하면 결과에 반영됩니다.']; },
    basis: function () { return [L.byl1_3, L.byl1_3_2, L.rule2_7]; }
  },
  {
    id: 'T04', group: '제출 대상', level: 'info',
    when: function (c) { return c.planRequired === 'yes' && c.evidenceRequired === 'yes' && !c.corp; },   // 법인의 첨부서류는 대조하지 않아 넣지 않음
    title: function () { return '입력하신 내용대로라면 계획서에 항목별 증빙서류를 첨부해야 합니다.'; },
    body: function (c) { return (c.zone.tugi ? '투기과열지구에 있는 주택입니다. ' : '') + (c.zone.heoga ? '토지거래허가를 받아 허가구역의 주택을 매수한다고 선택하셨습니다. ' : '') + '계획서에 금액을 적은 항목마다 그 금액을 증명하는 서류를 첨부하세요. 필요한 서류는 결과 화면 아래에 정리해 두었습니다.'; },
    prepare: function () { return ['계획서를 낼 때까지 대출이 실행되지 않았거나 본인 부동산의 매매계약이 체결되지 않아 증빙하기 어려운 항목은 사유서를 첨부하세요.']; },
    basis: function () { return [L.byl1_3, L.byl1_3_2, L.rule2_7]; }
  },
  {
    id: 'T05', group: '제출 대상', level: 'look',
    when: function (c) { return c.corp && c.house && c.price > 0; },
    title: function () { return '법인이 주택을 살 때는 금액과 관계없이 계획서를 내야 합니다. 다만 이 진단은 개인을 기준으로 만들었습니다.'; },
    body: function () { return '법인이 주택을 사면 거래가격과 관계없이 자금조달계획과 이용계획을 신고하고, 법인 주택 거래계약 신고서(별지 제1호의2서식)도 함께 내야 합니다. 이 진단의 증여, 차입금 항목은 개인 매수인을 기준으로 하므로 법인에는 맞지 않을 수 있습니다.'; },
    prepare: function () { return ['신고서에 적을 수 있도록 법인 등기 현황과, 법인과 거래 상대방의 관계(임원, 친족 여부)를 정리하세요.']; },
    basis: function () { return [L.byl1_2, '같은 시행규칙 제2조 제5항, 제6항']; }
  },
  {
    id: 'T06', group: '제출 대상', level: 'info',
    when: function (c) { return c.price > 0 && !c.house; },
    title: function () { return '주택이 아닌 부동산은 주택취득자금 조달 및 입주계획서를 내는 대상이 아닙니다.'; },
    body: function () { return '이 계획서는 단독주택, 공동주택과 이를 취득할 수 있는 권리를 살 때 냅니다. 오피스텔이나 상가는 건축물 용도에 따라 달라질 수 있으니 관할 신고관청에 확인하세요. 토지를 살 때 쓰는 서식(별지 제1호의4서식)은 따로 있습니다.'; },
    prepare: function () { return ['건축물대장에서 용도를 확인하고, 계획서를 내야 하는지 관할 신고관청에 문의하세요.']; },
    basis: function () { return [L.byl1_note3]; }
  },
  {
    id: 'T07', group: '제출 대상', level: 'info',
    when: function (c) { return c.planRequired === 'yes' && !!c.deadline; },
    title: function (c) { return '계획서는 계약일부터 30일 이내에 내야 합니다. 30일이 되는 날은 ' + dt(c.deadline) + '입니다.'; },
    body: function (c) { return '첨부서류가 필요한 거래라면 첨부서류도 같은 기한 안에 내야 합니다. 중개사처럼 매수인이 아닌 사람이 거래를 신고한다면, 매수인은 계약일부터 25일 이내(' + dt(c.brokerDeadline) + ')에 계획서를 그 사람에게 전달해야 합니다. 위 날짜는 계약일에 30일과 25일을 단순히 더한 것입니다. 공휴일이 끼어 있으면 신고관청에 확인하세요.'
        + (c.hasPre && c.d.pre ? ' 가계약금(약정금)은 ' + dt(c.d.pre) + '에 먼저 내셨습니다. 기한은 가계약금을 낸 날이 아니라 실제로 본계약을 한 날(' + dt(c.d.contract) + ')부터 계산했습니다.' : ''); },
    prepare: function () { return ['가계약금이나 약정금을 먼저 냈더라도 1단계의 계약일에는 실제로 본계약을 한 날을 입력하세요.']; },
    basis: function () { return [L.act3, L.rule2_9, L.form_note]; }
  },
  {
    id: 'T08', group: '제출 대상', level: 'look',
    when: function (c) { return c.house && !c.corp && c.price > 0 && c.region && c.region.heoga && !c.zone.heoga; },
    title: function () { return '선택하신 지역의 아파트는 토지거래허가구역으로 지정되어 있습니다.'; },
    body: function (c) {
      var h = c.region.heoga, ref = c.d.contract || c.today;
      var t = '대상은 ' + REGION.heoga.scope + '입니다. 허가구역에서는 계약하기 전에 허가를 받아야 합니다.'
        + (h.untilConfirmed ? ' 지정 기간은 ' + dt(h.from) + '부터 ' + dt(h.until) + '까지입니다.'
          : ' 지정은 ' + dt(h.from) + '부터 시작되었고, 언론 보도에 따르면 ' + dt(h.until) + '에 끝납니다. 끝나는 날은 정부 보도자료 원문에서 확인하지 못했습니다.');
      if (ref > h.until) t += ' ' + (c.d.contract ? '입력하신 계약일' : '오늘') + '(' + dt(ref) + ')은 지정이 끝나는 날보다 뒤입니다. 지정이 연장되었는지 관할 구청이나 시청에 꼭 확인하세요.';
      else if (!h.untilConfirmed) t += ' 이후 연장된다는 공식 발표는 마지막 확인일까지 찾지 못했습니다.';
      t += ' 이 주택이 대상이고 허가를 받아 사신다면 1단계에서 "토지거래허가구역이며, 허가를 받아 매수합니다."를 선택하세요. 결과에 반영됩니다.';
      t += ' 이 밖에 시장이나 도지사가 정비사업 구역 등에 따로 지정한 허가구역과, 외국인 등에게만 적용되는 수도권 허가구역(' + dt(REGION.heoga.foreignUntil) + '까지)이 있습니다. 이 진단은 주소별로 해당 여부를 확인해 드리지 않습니다.';
      return t;
    },
    prepare: function () {
      return ['사려는 집이 아파트인지, 같은 단지에 아파트가 있는 연립·다세대주택인지 건축물대장으로 확인하세요.',
        '계약 전에 그 주소가 허가 대상인지, 지정 기간이 언제까지인지 관할 구청이나 시청에 문의하세요.',
        '허가를 받아 사는 주택이면 계획서에 항목별 증빙서류를 함께 제출하세요.'];
    },
    basis: function () { return [REGION.heoga.basis, L.byl1_3_2, L.rule2_7]; }
  },

  /* --- 나. 합계와 서식 --- */
  {
    id: 'S01', group: '합계와 서식', level: 'check',
    when: function (c) { return c.B > 0 && c.hasMoney && c.diff !== 0; },
    title: function (c) { return c.diff < 0 ? '자금 합계가 매수가보다 ' + won(-c.diff) + ' 모자랍니다.' : '자금 합계가 매수가보다 ' + won(c.diff) + ' 많습니다.'; },
    body: function (c) { return '계획서의 합계(⑬)는 신고하는 거래금액과 같아야 합니다. 지금 자금 합계는 ' + won(c.total) + ', 매수가' + (c.joint ? '(공동명의는 본인 몫)' : '') + '는 ' + won(c.B) + '입니다.'; },
    prepare: function (c) {
      return c.diff < 0
        ? ['통장을 보며 빠뜨린 자금이 있는지 다시 확인하세요(예: 돌려받는 전세보증금, 가족에게 받는 돈, 아직 확정되지 않은 대출).', '모자란 금액을 어떻게 마련할지 정하지 않았다면 그것부터 정하세요.']
        : ['계획서에는 이 집의 매매대금으로 쓸 금액만 적습니다. 가진 돈 전부를 입력하지 않았는지 확인하세요.', '취득세, 중개보수처럼 매매대금이 아닌 비용이 섞여 있는지 확인하세요.'];
    },
    basis: function () { return [L.form_m1]; }
  },
  {
    id: 'S02', group: '합계와 서식', level: 'look',
    when: function (c) { return c.B > 0 && c.paySum > 0 && c.paySum !== c.B; },
    title: function (c) { return '지급 방법별 금액을 더하면 매수가와 ' + won(Math.abs(c.paySum - c.B)) + ' 차이가 납니다.'; },
    body: function (c) { return '계획서에는 ⑭ 총 거래금액을 ⑮ 계좌이체, ⑯ 보증금·대출 승계, ⑰ 현금 및 그 밖의 방식으로 나누어 적습니다. 지금 세 칸의 합계는 ' + won(c.paySum) + ', 매수가' + (c.joint ? '(공동명의는 본인 몫)' : '') + '는 ' + won(c.B) + '입니다.'; },
    prepare: function () { return ['매도인에게 지급하는 돈을 계좌이체, 승계(임대보증금, 대출), 그 밖의 방식으로 다시 나누어 보세요.']; },
    basis: function () { return [L.form_m14]; }
  },
  {
    id: 'S03', group: '합계와 서식', level: 'look',
    when: function (c) { return c.pay.cash > 0; },
    title: function (c) { return '현금 등으로 지급하는 금액(' + won(c.pay.cash) + ')은 구체적인 이유를 적어야 합니다.'; },
    body: function (c) { return '계좌이체나 승계가 아닌 방법으로 지급하는 금액은 계획서에 그 이유를 적어야 합니다.' + (c.pay.reason ? '' : ' 아직 이유를 입력하지 않으셨습니다.'); },
    prepare: function () { return ['현금이나 수표로 지급하는 이유를 정리하고, 그 돈이 언제 어느 계좌에서 나왔는지 보여 줄 출금 내역을 준비하세요.', '가능하면 금융기관에 기록이 남도록 계좌이체로 지급하세요.']; },
    basis: function () { return [L.form_m18]; }
  },
  {
    id: 'S04', group: '합계와 서식', level: 'look',
    when: function (c) { return c.n9 > 0 && c.moveIn === 'self'; },
    title: function () { return '이 집의 임대보증금을 입력하셨는데, 입주 계획은 본인 입주로 선택하셨습니다.'; },
    body: function () { return '⑨에는 이 집에 세를 놓고 받거나 매도인에게서 넘겨받는 보증금을 적고, ⑱ 입주 계획은 계약 후 가장 먼저 입주하는 사람을 기준으로 적습니다. 이미 세입자가 살고 있다면 두 내용이 서로 맞는지 확인하세요.'; },
    prepare: function () { return ['세입자의 임대차계약서(보증금, 기간)를 확인하고, 가장 먼저 입주하는 사람에 맞춰 ⑱을 선택하세요.', '넘겨받는 보증금을 ⑯ 보증금, 대출 승계 금액에도 입력했는지 확인하세요.']; },
    basis: function () { return [L.form_m11]; }
  },
  {
    id: 'S05', group: '합계와 서식', level: 'info',
    when: function (c) { return c.joint && c.price > 0; },
    title: function () { return '공동명의라면 매수인마다 계획서를 따로 작성해야 합니다.'; },
    body: function (c) {
      var t = '매수인이 여러 명이면 각자 계획서를 작성하며, 각자 적은 금액을 모두 더한 금액이 신고한 거래금액과 같아야 합니다.';
      if (c.B > 0) t += ' 이 결과는 전체 매수가 ' + won(c.price) + ' 중 본인 몫 ' + won(c.B) + '만 계산한 것입니다. 다른 매수인은 따로 진단해 보세요.';
      if (c.B > c.price) t += ' 본인 몫이 전체 매수가보다 큽니다. 금액을 다시 확인하세요.';
      return t;
    },
    prepare: function () { return ['각자 부담할 금액을 먼저 정하고, 그 돈을 어떻게 마련할지 따로 정리하세요.', '한 사람의 돈으로 다른 사람 몫까지 낸다면 증여인지 빌려주는 돈인지부터 정리하세요.']; },
    basis: function () { return [L.form_m1]; }
  },

  /* --- 다. 증여, 상속 --- */
  {
    id: 'G01', group: '증여와 상속', level: 'check',
    when: function (c) { return c.unreportedGifts.length > 0; },
    title: function (c) { return '증여받은 돈 중 ' + won(c.unreportedGifts.reduce(function (a, g) { return a + g.amount; }, 0)) + '은 증여세 신고를 하지 않았습니다.'; },
    body: function (c) {
      return '증여세는 증여받은 달의 말일부터 3개월 이내에 신고해야 합니다. 계획서 ④에는 신고 여부를 사실대로 표시하세요. 공제 범위 안이라 낼 세금이 없더라도, 신고해 두면 그 신고서를 자금 출처 자료로 쓸 수 있습니다.'
        + (c.evidenceRequired === 'yes' ? ' 이 거래는 증빙서류를 첨부해야 하므로 증여세 신고서나 납세증명서 등 증여받은 금액을 증명할 서류가 필요합니다.' : '');
    },
    prepare: function () {
      return ['통장에서 증여받은 날(입금된 날)을 확인하고, 신고기한이 남았는지 확인하세요.',
        '증여한 사람이 증여받은 사람에게 보낸 이체확인증, 두 사람의 통장 사본, 가족관계증명서를 준비하세요.',
        '신고기한이 지났다면 기한 후 신고를 해야 하고 가산세가 붙을 수 있습니다. 금액과 날짜에 따라 달라지므로 신고하기 전에 세액을 확인해 보세요.',
        '최근 10년 동안 같은 사람에게 받은 다른 증여가 있으면 합산해 계산하므로 함께 적어 두세요.'];
    },
    basis: function () { return [L.gift68, L.form + ' ④ 증여, 상속 칸', L.rule2_7 + ' 제3호', L.nat47]; }
  },
  {
    id: 'G02', group: '증여와 상속', level: 'look',
    when: function (c) { var a = c.gifts.filter(function (g) { return g.calcable && g.taxBase >= N.taxFloor; }); return a.length ? a : false; },
    title: function (c, a) { return '증여받은 금액이 공제 한도를 넘습니다. 아래 조건으로 계산한 증여세는 ' + won(a.reduce(function (s, g) { return s + g.payable; }, 0)) + '입니다.'; },
    body: function (c, a) {
      return a.map(function (g) {
        var t = g.relLabel + '에게 받는 ' + won(g.amount) + '에서 공제 ' + won(g.ded) + (g.marriageOk ? '(혼인·출산 공제 1억원 포함)' : '') + '을 빼면 과세표준은 ' + won(g.taxBase) + ', 산출세액은 ' + won(g.tax) + '입니다.';
        if (g.surtax) t += ' 조부모에게 받는 증여라 산출세액의 30%인 ' + won(g.surtax) + '이 더해집니다. 부모가 먼저 돌아가셔서 조부모에게 받는 경우에는 더하지 않습니다.';
        t += ' 기한 안에 신고하면 신고세액공제 3%(' + won(g.credit) + ')를 빼고 ' + won(g.payable) + '을 냅니다.';
        return t;
      }).join(' ') + ' 받는 사람이 성년인 거주자이고, 최근 10년 동안 같은 관계의 사람에게 받은 다른 증여가 없으며, 현금을 받아 기한 안에 신고하는 경우로 계산했습니다. 원 미만은 버렸습니다. 조건이 하나라도 다르면 세액이 달라집니다.';
    },
    prepare: function () {
      return ['증여세 신고서와 납부 영수증을 보관하세요. 계획서 ④에 적은 금액의 근거 서류로 쓸 수 있습니다.',
        '혼인·출산 공제를 받으려면 혼인신고일 전후 2년 이내(출산은 출생일부터 2년 이내)에 직계존속에게 받은 증여인지 날짜를 확인하세요.',
        '아버지와 어머니에게 각각 받은 돈은 합산해 계산한다는 점에 주의하세요.'];
    },
    basis: function (c, a) {
      var b = [L.gift53, L.gift26, L.gift69];
      if (a.some(function (g) { return g.marriageOk; })) b.push(L.gift53_2);
      if (a.some(function (g) { return g.surtax; })) b.push(L.gift57);
      return b;
    }
  },
  {
    id: 'G03', group: '증여와 상속', level: 'look',
    when: function (c) { var a = c.gifts.filter(function (g) { return g.rel === 'other'; }); return a.length ? a : false; },
    title: function () { return '증여재산 공제를 받을 수 없는 관계의 사람에게 받는 돈이 있습니다.'; },
    body: function () { return '증여재산 공제는 배우자, 직계존속, 직계비속, 4촌 이내의 혈족과 3촌 이내의 인척에게 받을 때만 적용됩니다. 여기서 배우자는 혼인신고를 한 배우자를 말합니다. 혼인신고 전의 예비 배우자나 사실혼 배우자에게 받은 돈은 공제 대상에 들어 있지 않습니다.'; },
    prepare: function () { return ['돈을 주는 사람과의 관계를 가족관계증명서로 확인하세요.', '결혼을 앞두고 있다면 혼인신고일과 돈을 받는 날 중 어느 쪽이 먼저인지 확인하세요.', '빌리는 돈이라면 증여가 아니라 3단계의 그 밖의 차입금에 입력하고, 빌린 사실을 보여 줄 서류를 준비하세요.']; },
    basis: function () { return [L.gift53]; }
  },
  {
    id: 'G04', group: '증여와 상속', level: 'look',
    when: function (c) { var a = c.gifts.filter(function (g) { return !g.calcable; }); return a.length ? a : false; },
    title: function () { return '합산해야 하는 증여가 있어 세액을 따로 계산해야 합니다.'; },
    body: function (c, a) {
      var prior = a.some(function (g) { return g.prior10 > 0; });
      return (prior ? '최근 10년 동안 같은 사람에게 받은 다른 증여가 있다고 입력하셨습니다. 같은 사람(직계존속이면 그 배우자 포함)에게 10년 이내에 받은 증여재산가액의 합계가 1천만원 이상이면 이번 증여와 합산합니다. ' : '')
        + '같은 관계의 사람에게 여러 번 나누어 받아도 공제 한도는 10년 동안 합쳐서 적용합니다. 예를 들어 부모와 조부모는 모두 직계존속이라 한도를 함께 씁니다. 이 진단에서는 이런 경우의 세액까지 계산하지 않습니다.';
    },
    prepare: function () { return ['최근 10년 동안 같은 사람과 그 배우자에게 받은 증여의 날짜, 금액, 신고 여부를 정리하세요.', '예전에 낸 증여세 신고서가 있으면 함께 준비하세요.']; },
    basis: function () { return [L.gift47, L.gift53, '상속세 및 증여세법 시행령 제46조 제1항 (공제는 먼저 받은 증여부터 차례로)']; }
  },
  {
    id: 'G05', group: '증여와 상속', level: 'look',
    when: function (c) { return c.unreportedInherits.length > 0; },
    title: function () { return '상속받은 돈의 상속세를 신고하지 않았다고 선택하셨습니다.'; },
    body: function (c) { return '계획서 ④에는 상속받은 금액과 상속세 신고 여부를 사실대로 적어야 합니다.' + (c.evidenceRequired === 'yes' ? ' 이 거래는 증빙서류를 첨부해야 하므로 상속받은 금액을 증명할 서류가 필요합니다.' : '') + ' 상속세를 신고해야 하는지, 기한이 언제인지는 이 진단에서 확인해 드리지 않습니다.'; },
    prepare: function () { return ['상속받은 금액과 날짜를 보여 주는 자료(상속재산 분할 내역, 입금 내역)를 준비하세요.', '상속세 신고 대상인지, 기한이 남았는지 따로 확인하세요.']; },
    basis: function () { return [L.form + ' ④ 증여, 상속 칸', L.rule2_7 + ' 제3호']; }
  },

  /* --- 라. 차입금 --- */
  {
    id: 'L01', group: '차입금', level: 'check',
    when: function (c) { var a = c.priv.filter(function (p) { return !p.note; }); return a.length ? a : false; },
    title: function (c, a) { return '가족 등 개인에게 빌리는 ' + won(a.reduce(function (s, p) { return s + p.amount; }, 0)) + '에 차용증이 없습니다.'; },
    body: function (c) {
      return '자기 힘으로 재산을 샀다고 보기 어려우면 그 돈을 증여받은 것으로 추정하는 규정이 있습니다. 돈의 출처를 충분히 소명하면 이 규정은 적용되지 않습니다. 빌린 돈이라는 사실은 빌린 사람이 자료로 보여 주어야 합니다.'
        + (c.evidenceRequired === 'yes' ? ' 이 거래는 증빙서류를 첨부해야 하므로 돈을 빌린 사실과 금액을 확인할 수 있는 서류가 필요합니다.' : '');
    },
    prepare: function () {
      return ['빌려준 사람 계좌에서 내 계좌로 입금된 내역을 준비하세요.',
        '이자와 원금을 갚은 이체 내역이 있으면 날짜순으로 모으세요. 앞으로 갚을 예정이라면 날짜와 금액을 정해 계좌이체로 갚으세요.',
        '아직 돈을 받지 않았다면 받기 전에 금액, 이자, 갚는 날을 적은 차용증을 작성하세요.',
        '이미 돈을 받았다면 당시 정한 내용을 확인하는 문서를 오늘 날짜로 작성하세요. 작성일을 과거 날짜로 적으면 안 됩니다. 거짓 자료를 내면 과태료 대상이 됩니다.'];
    },
    basis: function () { return [L.gift45, L.rule2_7 + ' 제8호', L.act28]; }
  },
  {
    id: 'L02', group: '차입금', level: 'look',
    when: function (c) { var a = c.priv.filter(function (p) { return p.benefit >= N.loanBenefitMin; }); return a.length ? a : false; },
    title: function () { return '무이자나 낮은 이자로 빌려 얻는 이익이 1년에 1천만원 이상입니다.'; },
    body: function (c, a) {
      return a.map(function (p) {
        return REL[p.rel].label + '에게 ' + won(p.amount) + '을 빌리는 경우, 적정 이자율(연 4.6%)로 계산한 이자는 ' + won(p.fair) + '이고 약정한 이자(연 ' + p.rate + '%)는 ' + won(p.interest) + '이므로 차이는 ' + won(p.benefit) + '입니다.';
      }).join(' ') + ' 이 차이가 1천만원 이상이면 빌린 사람이 그만큼 증여받은 것으로 봅니다. 1년 동안 빌리고 약정한 이자를 실제로 지급하는 경우로 계산했으며, 원 미만은 버렸습니다. 빌려주는 사람이 특수관계인이 아니면 거래 관행상 정당한 이유가 없을 때만 적용됩니다.';
    },
    prepare: function () { return ['차용증에 빌리는 금액과 이자율을 적고, 이자를 실제로 보낸 이체 내역을 남기세요.', '빌리는 기간이 1년 이상이면 1년이 지날 때마다 다음 날 새로 빌린 것으로 보고 해마다 다시 계산합니다.', '원금을 일부 갚았다면 남은 금액으로 다시 계산해 보세요.']; },
    basis: function () { return [L.loan41, L.loan41r]; }
  },
  {
    id: 'L03', group: '차입금', level: 'look',
    when: function (c) { var a = c.priv.filter(function (p) { return p.rate > 0 && p.interest > 0; }); return a.length ? a : false; },
    title: function () { return '개인에게 이자를 줄 때는 세금을 떼고 신고해야 합니다(원천징수).'; },
    body: function (c, a) {
      return a.map(function (p) {
        var it = mulDiv(p.interest, N.withholdPct, 100);
        var lt = mulDiv(it, N.localPctOfIncomeTax, 100);
        return REL[p.rel].label + '에게 ' + won(p.amount) + '을 연 ' + p.rate + '%로 빌리면 1년 이자는 ' + won(p.interest) + '입니다. 이 이자의 25%인 소득세가 ' + won(it) + ', 소득세의 10%인 지방소득세가 ' + won(lt) + '입니다.';
      }).join(' ') + ' 이자를 주는 사람(빌린 사람)이 이 세금을 떼고 지급한 뒤, 다음 달 10일까지 신고하고 내야 합니다. 위 금액은 1년 이자를 한 번에 계산한 것입니다. 실제로는 이자를 줄 때마다 계산하므로 끝수 처리에 따라 조금 다를 수 있습니다.';
    },
    prepare: function () { return ['이자를 보낼 때는 세금을 뺀 금액을 보내고, 뗀 세금은 신고하고 내세요. 신고 방법은 세무서나 세무대리인에게 확인하세요.', '이체할 때 받는 분 통장 표시에 이자인지 원금인지 구분해 적으세요.']; },
    basis: function () { return [L.wht]; }
  },

  /* --- 마. 소득과 출처 --- */
  {
    id: 'I01', group: '소득과 출처', level: 'look',
    when: function (c) { return c.B > 0 && c.incomeEntered && c.U > 0 && c.U >= c.presumeLine; },
    title: function (c) { return '신고한 소득이나 증여, 상속으로 설명되지 않는 금액이 ' + won(c.U) + '입니다.'; },
    body: function (c) {
      return '예금, 주식 등을 판 돈, 현금 등으로 입력하신 금액은 ' + won(c.S) + '입니다. 이 중 신고한 소득과 예전에 신고한 증여, 상속 등으로 모았다고 입력하신 금액은 ' + won(c.P) + '입니다. 나머지에 신고하지 않은 증여, 상속 ' + won(c.unreportedSum) + '을 더하면 설명되지 않는 금액은 ' + won(c.U) + '입니다. 이 금액이 취득가액의 20%와 2억원 중 적은 금액(이 거래에서는 ' + won(c.presumeLine) + ')보다 적으면 증여로 추정하지 않는데, 지금은 그 기준 이상입니다. 다만 돈의 출처를 충분히 소명하면 증여로 추정하지 않습니다. 취득가액은 매수가' + (c.joint ? '(공동명의는 본인 몫)' : '') + '로 계산했고, 소득에서 세금과 생활비는 빼지 않았습니다. 기준보다 적더라도 실제로 증여받은 돈은 증여세 대상입니다.';
    },
    prepare: function () {
      return ['소득금액증명원, 근로소득 원천징수영수증처럼 신고한 소득을 보여 주는 자료를 여러 해 분량으로 모으세요.',
        '5년보다 더 전에 모은 돈, 돌려받은 전세보증금, 재산을 판 돈처럼 지금 예금이 된 돈의 날짜와 금액을 정리하세요.',
        '설명되지 않는 금액이 실제로 가족에게 받은 돈이라면 증여받은 돈인지 빌린 돈인지부터 확인하세요.'];
    },
    basis: function () { return [L.gift45, L.gift45r]; }
  },

  /* --- 바. 날짜 순서 --- */
  {
    id: 'D01', group: '날짜 순서', level: 'check',
    when: function (c) { return c.dateOrderBad; },
    title: function (c) { return (c.d.pre ? '가계약금을 낸 날, ' : '') + '계약일, 중도금 지급일, 잔금 지급일의 순서가 맞지 않습니다.'; },
    body: function (c) { return '입력하신 날짜는 ' + (c.d.pre ? '가계약금(약정금)을 낸 날 ' + dt(c.d.pre) + ', ' : '') + '계약일 ' + (dt(c.d.contract) || '(비어 있음)') + ', 중도금 지급일 ' + (dt(c.d.mid) || '(비어 있음)') + ', 잔금 지급일 ' + (dt(c.d.balance) || '(비어 있음)') + '입니다. 뒤에 와야 할 날짜가 앞 날짜보다 빠릅니다.'; },
    prepare: function () { return ['매매계약서를 보고 날짜를 다시 입력하세요. 계약일, 중도금 지급일, 잔금 지급일은 거래신고서에도 적는 내용입니다.']; },
    basis: function () { return [L.byl1_1]; }
  },
  {
    id: 'D02', group: '날짜 순서', level: 'look',
    when: function (c) { return c.B > 0 && c.stageSum > 0 && c.stageSum !== c.B; },
    title: function (c) { return (c.hasPre ? '가계약금, ' : '') + '계약금, 중도금, 잔금을 더하면 매수가와 ' + won(Math.abs(c.stageSum - c.B)) + ' 차이가 납니다.'; },
    body: function (c) { return (c.hasPre ? '계약금에는 먼저 낸 가계약금(약정금)을 뺀 금액을 입력하세요. ' : '') + '입력하신 금액의 합계는 ' + won(c.stageSum) + ', 매수가' + (c.joint ? '(공동명의는 본인 몫)' : '') + '는 ' + won(c.B) + '입니다.'; },
    prepare: function () { return ['매매계약서에 적힌 지급 금액과 날짜를 그대로 입력하세요.', '넘겨받는 보증금이나 대출을 잔금에서 빼기로 했다면 그 금액까지 더해 합계를 맞추세요.']; },
    basis: function () { return [L.byl1_1, L.act6]; }
  },
  {
    id: 'D03', group: '날짜 순서', level: 'check',
    when: function (c) { return c.lateFunds.length ? c.lateFunds : false; },
    title: function () { return '돈이 들어온 날이 그 돈을 쓴 지급일보다 늦습니다.'; },
    body: function (c, a) {
      return a.map(function (x) { return x.label + ' ' + won(x.amount) + '은 ' + dt(x.inDate) + '에 들어오는데, ' + STAGE[x.stage] + ' 지급일은 ' + dt(x.stageDate) + '입니다.'; }).join(' ')
        + ' 지급일에 아직 들어오지 않은 돈으로 낼 수는 없습니다. 그날 실제로 어떤 돈으로 냈는지 다시 확인하세요.';
    },
    prepare: function () { return ['매도인에게 보낸 돈이 어느 계좌에서 나갔는지, 그 계좌에는 언제 어디서 들어온 돈인지 통장을 보며 날짜순으로 적으세요.', '먼저 다른 돈으로 내고 나중에 들어온 돈으로 채웠다면, 먼저 쓴 돈의 출처가 계획서에 맞게 적혀 있는지 확인하세요.']; },
    basis: function () { return [L.act6, L.byl1_1]; }
  },
  {
    id: 'D04', group: '날짜 순서', level: 'info',
    when: function (c) { return c.hasPre; },
    title: function () { return '가계약금(약정금)을 먼저 내셨습니다. 계약금에는 가계약금을 뺀 나머지 금액을 입력하세요.'; },
    body: function (c) {
      var t = '여기서 계약금은 계약일에 낸 돈만 말합니다. 그 전에 낸 가계약금이나 약정금은 따로 입력합니다.';
      if (c.d.preAmt || c.d.depositAmt) t += ' 입력하신 가계약금(약정금)은 ' + won(c.d.preAmt) + ', 계약금은 ' + won(c.d.depositAmt) + '으로 합계는 ' + won(c.d.preAmt + c.d.depositAmt) + '입니다. 계약서에 적힌 계약금과 같은지 확인하세요.';
      if (!c.d.pre) t += ' 가계약금을 낸 날을 입력하면 날짜 순서도 확인해 드립니다.';
      t += ' 가계약금도 매매대금의 일부이므로 그 돈의 출처도 계획서에 포함해야 합니다.';
      return t;
    },
    prepare: function () {
      return ['가계약금(약정금)을 보낸 이체 내역과, 그 돈이 어떻게 마련됐는지 보여 줄 자료를 준비하세요. 가족 계좌에서 매도인에게 바로 보냈다면 증여인지 빌린 돈인지부터 정리하세요.',
        '매매계약서에 가계약금이 계약금에 포함되어 있는지, 따로 적혀 있는지 확인하세요.',
        '2단계와 3단계의 "어디에 쓰나요?"에서 가계약금(약정금)을 선택하면 돈이 들어온 날과 낸 날의 순서도 확인해 드립니다.'];
    },
    basis: function () { return [L.byl1_1, L.act6]; }
  },

  /* --- 사. 부대비용 --- */
  {
    id: 'X01', group: '부대비용', level: 'look',
    when: function (c) { return c.extra.source === 'undecided' || (c.extra.source === '' && c.B > 0 && c.hasMoney && c.diff === 0 && c.extra.amount > 0); },
    title: function () { return '취득세, 중개보수 등 부대비용을 어떤 돈으로 낼지 아직 정하지 않으셨습니다.'; },
    body: function (c) { return '계획서에는 집값에 해당하는 돈만 적습니다. 취득세, 중개보수, 등기 비용은 따로 준비해야 합니다.' + (c.extra.amount ? ' 예상 부대비용은 ' + won(c.extra.amount) + '으로 입력하셨습니다.' : ''); },
    prepare: function () { return ['취득세는 관할 시청, 군청, 구청 세무 부서나 위택스에서, 중개보수는 중개사무소에서, 등기 비용은 법무사 견적으로 확인하세요.', '부대비용을 낼 계좌와 그 돈의 출처를 매매대금과 구분해 적어 두세요.']; },
    basis: function () { return [L.form_m1]; }
  },
  {
    id: 'X02', group: '부대비용', level: 'look',
    when: function (c) { return c.extra.source === 'family'; },
    title: function () { return '부대비용을 가족에게 받는 돈으로 낸다고 선택하셨습니다.'; },
    body: function (c) { return '계획서에 적지 않는 부대비용이라도 가족에게 받은 돈에는 증여세 규정이 그대로 적용됩니다. 같은 사람에게 집값으로 받는 돈이 있으면 합산해 공제와 세액을 계산합니다.' + (c.extra.amount ? ' 예상 부대비용은 ' + won(c.extra.amount) + '으로 입력하셨습니다.' : ''); },
    prepare: function () { return ['증여받는 돈인지 빌리는 돈인지 정하세요. 증여라면 집값으로 받는 돈과 합산해 신고해야 하는지 확인하세요.', '빌리는 돈이라면 금액, 이자, 갚는 날을 적은 서류와 이체 내역을 남기세요.']; },
    basis: function () { return [L.gift53, L.gift47, L.gift68]; }
  }
];

/* ---------- 6. 증빙서류 목록 (시행규칙 제2조 제7항) ---------- */
var EVIDENCE = [
  { when: function (c) { return c.n2 > 0; }, item: '② 금융기관 예금액', doc: '예금잔액증명서 등 예금 금액을 증명할 수 있는 서류', where: '그 예금이 있는 금융기관' },
  { when: function (c) { return c.n3 > 0; }, item: '③ 주식, 채권 매각대금', doc: '주식거래내역서 또는 예금잔액증명서 등 매각 금액을 증명할 수 있는 서류', where: '거래한 증권사, 매각대금이 들어온 금융기관' },
  { when: function (c) { return c.n4 > 0; }, item: '④ 증여, 상속', doc: '증여세, 상속세 신고서 또는 납세증명서 등 증여 또는 상속받은 금액을 증명할 수 있는 서류', where: '국세청 홈택스 또는 세무서' },
  { when: function (c) { return c.n5 > 0; }, item: '⑤ 현금 등 그 밖의 자금', doc: '소득금액증명원 또는 근로소득 원천징수영수증 등 소득을 증명할 수 있는 서류', where: '국세청 홈택스 또는 세무서, 원천징수영수증은 회사' },
  { when: function (c) { return c.n6 > 0; }, item: '⑥ 부동산 처분대금 등', doc: '부동산 매매계약서 또는 부동산 임대차계약서 등 처분 등에 따른 금액을 증명할 수 있는 서류', where: '본인이 보관하는 계약서' },
  { when: function (c) { return c.n8 > 0; }, item: '⑧ 금융기관 대출액', doc: '금융거래확인서, 부채증명서 또는 금융기관 대출신청서 등 대출받은 금액을 증명할 수 있는 서류', where: '대출받는 금융기관' },
  { when: function (c) { return c.n9 > 0; }, item: '⑨ 취득주택의 임대보증금', doc: '부동산 임대차계약서', where: '본인이 보관하는 계약서, 승계하는 경우 매도인에게 받은 계약서' },
  { when: function (c) { return c.n10 + c.n11 > 0; }, item: '⑩ 회사지원금, 사채 또는 ⑪ 그 밖의 차입금', doc: '돈을 빌린 사실과 그 금액을 확인할 수 있는 서류', where: '당사자가 작성한 차용증, 입금 내역은 금융기관' }
];

var LEVEL_ORDER = { check: 0, look: 1, info: 2 };
var LEVEL_LABEL = { check: '확인 필요', look: '살펴볼 것', info: '안내' };

function evaluate(state) {
  var c = derive(state);
  var out = [];
  SIGNALS.forEach(function (sig) {
    var d = sig.when(c);
    if (!d) return;
    out.push({ id: sig.id, group: sig.group, level: sig.level, levelLabel: LEVEL_LABEL[sig.level],
      title: sig.title(c, d), body: sig.body(c, d), prepare: sig.prepare(c, d), basis: sig.basis(c, d) });
  });
  out.sort(function (a, b) { return LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]; });
  var ev = EVIDENCE.filter(function (e) { return e.when(c); });
  return { ctx: c, signals: out, evidence: ev };
}

function penaltyFor(price) {
  price = num(price);
  if (!price) return null;
  for (var i = 0; i < N.penaltyNoData.length; i++) if (price <= N.penaltyNoData[i].upTo) return N.penaltyNoData[i].amount;
  return null;
}

export {
  CHECKED_ON, dt, N, L, REL, STAGE, FUND_LABELS, SIGNALS, LEVEL_LABEL, REGION,
  regionInfo, derive, evaluate, giftTax, penaltyFor, won
};
