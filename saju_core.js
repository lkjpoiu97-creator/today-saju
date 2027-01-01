/* =========================================================================
 * 오늘의 사주 — 공용 계산·문구 코어 (브라우저 + Node 공용)
 *  - 만세력(lunar.js) 위에서 사주팔자·십신·오행·강약·용신·대운을 계산
 *  - 2027 정미년(丁未)과 12띠의 관계(육합·삼합·방합·충·형·파·해·원진)를 계산
 *  - 5대 고민 카테고리별 무료 풀이 섹션을 HTML 문자열로 생성
 * 브라우저: <script src="lunar.js"></script> 뒤에 로드 → window.SAJU
 * Node    : const SAJU = require('./saju_core.js')
 * ========================================================================= */
;(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./lunar.js'));
  } else {
    root.SAJU = factory({ Solar: root.Solar, Lunar: root.Lunar });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (L) {
  'use strict';

  /* ---------------------------------------------------------------- 기본 상수 */
  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GAN_EL = { 甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수' };
  var ZHI_EL = { 子: '수', 丑: '토', 寅: '목', 卯: '목', 辰: '토', 巳: '화', 午: '화', 未: '토', 申: '금', 酉: '금', 戌: '토', 亥: '수' };
  var GAN_KOR = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' };
  var ZHI_KOR = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' };
  var ZHI_ANIMAL = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var EL_KOR = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
  var EL_COLOR = { 목: '#5b7c59', 화: '#b4523c', 토: '#ad8447', 금: '#8b8880', 수: '#4a6c70' };
  var SAENG = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };  // 생하는 관계
  var GEUK = { 목: '토', 화: '금', 토: '수', 금: '목', 수: '화' };    // 극하는 관계
  var SAENG_FROM = { 목: '수', 화: '목', 토: '화', 금: '토', 수: '금' }; // 나를 생하는(낳는) 오행
  var GEUK_INV = { 목: '금', 화: '수', 토: '목', 금: '화', 수: '토' };  // 나를 극하는 오행(관성)
  var EL_ORDER = ['목', '화', '토', '금', '수'];
  var GAN_YANG = { 甲: 1, 乙: 0, 丙: 1, 丁: 0, 戊: 1, 己: 0, 庚: 1, 辛: 0, 壬: 1, 癸: 0 };

  /* 지장간(여기·중기·정기) — lunar-javascript ZHI_HIDE_GAN 과 동일 순서 */
  var HIDE_GAN = {
    子: ['癸'], 丑: ['癸', '辛', '己'], 寅: ['甲', '丙', '戊'], 卯: ['乙'],
    辰: ['乙', '癸', '戊'], 巳: ['庚', '丙', '戊'], 午: ['丁', '己'], 未: ['乙', '丁', '己'],
    申: ['庚', '壬', '戊'], 酉: ['辛'], 戌: ['辛', '丁', '戊'], 亥: ['壬', '甲']
  };

  /* ---------------------------------------------------- 12지지 관계(합·충·형·파·해·원진) */
  var YUKHAP = [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']];
  var SAMHAP = [{ z: ['申', '子', '辰'], el: '수' }, { z: ['亥', '卯', '未'], el: '목' }, { z: ['寅', '午', '戌'], el: '화' }, { z: ['巳', '酉', '丑'], el: '금' }];
  var BANGHAP = [{ z: ['寅', '卯', '辰'], el: '목' }, { z: ['巳', '午', '未'], el: '화' }, { z: ['申', '酉', '戌'], el: '금' }, { z: ['亥', '子', '丑'], el: '수' }];
  var CHUNG = [['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']];
  var HYEONG3 = [['寅', '巳', '申'], ['丑', '戌', '未']];
  var HYEONG2 = [['子', '卯']];
  var JAHYEONG = ['辰', '午', '酉', '亥'];
  var PA = [['子', '酉'], ['丑', '辰'], ['寅', '亥'], ['卯', '午'], ['巳', '申'], ['未', '戌']];
  var HAE = [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']];
  var WONJIN = [['子', '未'], ['丑', '午'], ['寅', '酉'], ['卯', '申'], ['辰', '亥'], ['巳', '戌']];

  function hasPair(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      if ((list[i][0] === a && list[i][1] === b) || (list[i][0] === b && list[i][1] === a)) return true;
    }
    return false;
  }
  function inGroup(groups, a, b) {
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i].z || groups[i];
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return groups[i];
    }
    return null;
  }

  /** 두 지지의 관계를 전부 돌려준다. 예: zhiRelations('子','未') → [{type:'원진'},{type:'해'}] */
  function zhiRelations(a, b) {
    var out = [];
    if (!a || !b) return out;
    if (a === b) {
      out.push({ type: '복음', label: '복음(伏吟)' });
      if (JAHYEONG.indexOf(a) >= 0) out.push({ type: '형', label: '자형(自刑)' });
      return out;
    }
    if (hasPair(YUKHAP, a, b)) out.push({ type: '육합', label: '육합(六合)' });
    var s = inGroup(SAMHAP, a, b);
    if (s) out.push({ type: '삼합', label: '삼합(三合 · ' + s.el + ')', element: s.el });
    var bh = inGroup(BANGHAP, a, b);
    if (bh) out.push({ type: '방합', label: '방합(方合 · ' + bh.el + ')', element: bh.el });
    if (hasPair(CHUNG, a, b)) out.push({ type: '충', label: '충(沖)' });
    var h3 = inGroup(HYEONG3, a, b);
    if (h3) out.push({ type: '형', label: '형(刑 · 삼형)' });
    if (hasPair(HYEONG2, a, b)) out.push({ type: '형', label: '형(刑 · 상형)' });
    if (hasPair(PA, a, b)) out.push({ type: '파', label: '파(破)' });
    if (hasPair(HAE, a, b)) out.push({ type: '해', label: '해(害)' });
    if (hasPair(WONJIN, a, b)) out.push({ type: '원진', label: '원진(怨嗔)' });
    return out;
  }

  /** 2027년 미(未)와 각 띠의 관계 — 표·테스트의 기준 데이터 */
  function relationsWith2027(zhi) { return zhiRelations(zhi, '未'); }

  var REL_SCORE = { 육합: 2, 삼합: 2, 방합: 1, 평: 0, 복음: 0, 파: -1, 형: -1, 해: -1, 원진: -1, 충: -2 };
  function relationScore(rels, isMyYear) {
    if (isMyYear) return 0;
    if (!rels.length) return 0;
    var s = 0;
    rels.forEach(function (r) { s += (REL_SCORE[r.type] || 0); });
    return Math.max(-2, Math.min(3, s));
  }
  function relationLabel(rels, isMyYear) {
    if (isMyYear) return '본명년(本命年)';
    if (!rels.length) return '특별한 관계 없음';
    return rels.map(function (r) { return r.type; }).join('·');
  }
  function relationTone(rels, isMyYear) {
    if (isMyYear) return 'neutral';
    if (!rels.length) return 'neutral';
    var s = relationScore(rels, false);
    return s > 0 ? 'good' : (s < 0 ? 'caution' : 'neutral');
  }

  /** 받침에 따라 조사를 고른다. type: '은는' '이가' '을를' '과와' */
  function josa(word, type) {
    var table = { '은는': ['은', '는'], '이가': ['이', '가'], '을를': ['을', '를'], '과와': ['과', '와'] };
    var w = String(word == null ? '' : word).replace(/\)+\s*$/, '');
    var code = null;
    for (var i = w.length - 1; i >= 0; i--) {
      var c = w.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) { code = c; break; }
    }
    if (code === null) return table[type][0];
    var jong = (code - 0xAC00) % 28;
    return jong ? table[type][0] : table[type][1];
  }

  /* ---------------------------------------------------------------- 십신 계산 */
  var SIP_ORDER = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var SIP_GROUP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };
  var SIP_HANJA = { 비견: '比肩', 겁재: '劫財', 식신: '食神', 상관: '傷官', 편재: '偏財', 정재: '正財', 편관: '偏官', 정관: '正官', 편인: '偏印', 정인: '正印' };

  /** 일간(me)에 대한 다른 천간(other)의 십신 */
  function shiShen(me, other) {
    var meEl = GAN_EL[me], otEl = GAN_EL[other];
    var same = GAN_YANG[me] === GAN_YANG[other];
    if (meEl === otEl) return same ? '비견' : '겁재';
    if (SAENG[meEl] === otEl) return same ? '식신' : '상관';
    if (GEUK[meEl] === otEl) return same ? '편재' : '정재';
    if (GEUK[otEl] === meEl) return same ? '편관' : '정관';
    if (SAENG[otEl] === meEl) return same ? '편인' : '정인';
    return '';
  }

  var UNSUNG_ORDER = ['장생', '목욕', '관대', '임관', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var UNSUNG_START = { 甲: '亥', 乙: '午', 丙: '寅', 丁: '酉', 戊: '寅', 己: '酉', 庚: '巳', 辛: '子', 壬: '申', 癸: '卯' };
  /** 일간(gan)이 지지(zhi)에서 갖는 12운성 */
  function unsung(gan, zhi) {
    var zi = ZHI.indexOf(zhi), si = ZHI.indexOf(UNSUNG_START[gan]);
    if (zi < 0 || si < 0) return '';
    var k = GAN_YANG[gan] ? (zi - si + 12) % 12 : (si - zi + 12) % 12;
    return UNSUNG_ORDER[k];
  }

  function emptyCounts() { return { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 }; }

  /* ---------------------------------------------------------------- 문구 사전 */
  var SAJU_TEXT = {
    gan: {
      '甲': { name: '갑목(甲木)', s: '곧게 뻗는 큰 나무', key: '세우고 이끄는 힘',
        t: '한번 정한 방향으로 밀고 나가는 힘이 있습니다. 앞에서 이끄는 자리에 잘 맞고, 남이 시키는 일보다 내가 세운 계획에서 성과가 납니다. 다만 휘어지지 않으려다 사람과 부딪히면 손해를 봅니다.',
        like: '자라나는 것 — 배움, 새 사업, 사람 키우기', hate: '꺾이는 것 — 무시, 잦은 번복, 위임 없는 통제' },
      '乙': { name: '을목(乙木)', s: '휘어져도 살아남는 덩굴', key: '유연하게 끝까지 가는 힘',
        t: '부드럽게 처신하면서도 결국 원하는 자리에 도착합니다. 사람을 잘 챙기고 환경에 맞춰 적응하는 감각이 좋습니다. 다만 속으로 참는 일이 많아, 결정을 미루다 기회를 놓치지 않게 조심하세요.',
        like: '기댈 곳 — 든든한 울타리, 함께하는 사람', hate: '혼자 밀어붙이는 일, 갑작스러운 단절' },
      '丙': { name: '병화(丙火)', s: '한낮의 태양', key: '드러내고 밝히는 힘',
        t: '감정이 밝고 표현이 분명해 사람이 모입니다. 무대에 서거나 알리는 일에서 강하고, 시작할 때의 추진력이 좋습니다. 다만 기세가 꺾이는 순간이 오면 회복이 느리니, 끝까지 갈 일을 셋 이하로 줄이는 게 좋습니다.',
        like: '환하게 드러나는 자리 — 발표, 영업, 콘텐츠', hate: '뒤에서만 일하는 것, 인정 없는 반복' },
      '丁': { name: '정화(丁火)', s: '촛불·모닥불', key: '한 점을 깊이 밝히는 힘',
        t: '한 사람에게 깊이 마음을 쓰는 힘이 있습니다. 겉으로 크게 떠들지 않아도 분위기를 읽는 감각이 예리합니다. 조용히 전문성을 쌓는 일에 유리하고, 남의 시선보다 내 기준이 분명합니다.',
        like: '깊이 파고드는 일 — 전문 기술, 돌봄, 연구', hate: '소란한 자리, 잦은 간섭' },
      '戊': { name: '무토(戊土)', s: '넓은 산', key: '버티고 지켜 주는 힘',
        t: '쉽게 흔들리지 않는 중심이 있습니다. 맡은 일을 끝까지 지키고 사람을 편하게 만듭니다. 다만 고집이 되면 바꿔야 할 때를 놓치니, 한 번씩 "지금 조건이 달라졌나"를 점검하세요.',
        like: '맡기고 기대는 일 — 관리, 부동산, 조직 운영', hate: '말이 자주 바뀌는 사람, 즉흥적 지시' },
      '己': { name: '기토(己土)', s: '작물을 키우는 밭', key: '챙기고 가꾸는 힘',
        t: '챙기고 관리하는 재주가 뛰어납니다. 살림·재무·문서처럼 세심함이 필요한 일에서 강하고, 사람 사이를 조율하는 데 능합니다. 다만 남의 일까지 떠안아 지치기 쉬우니 선을 그어 두세요.',
        like: '꾸준히 가꾸는 일 — 살림, 회계, 교육, 돌봄', hate: '엉망인 상태로 던져지는 일, 무한한 요구' },
      '庚': { name: '경금(庚金)', s: '단단한 무쇠', key: '결단하고 정리하는 힘',
        t: '결단이 빠르고 말이 분명합니다. 문제를 정면으로 다루는 힘이 있어 어려운 자리에 잘 맞습니다. 다만 표현이 세게 읽혀 관계에서 오해를 사기 쉬우니, 한 박자 쉬어 말하는 습관이 큰 차이를 만듭니다.',
        like: '고쳐야 할 것을 고치는 일 — 개선, 감사, 결단', hate: '미적대는 판단, 두루뭉술한 약속' },
      '辛': { name: '신금(辛金)', s: '잘 벼린 칼·보석', key: '정밀하게 완성하는 힘',
        t: '결과물의 완성도를 중요하게 여깁니다. 감각이 예민하고 남들이 지나치는 부분을 봅니다. 전문직·기술·디자인처럼 정밀함이 값을 갖는 일에 유리합니다. 다만 스스로에게 너무 엄격해 시작을 미루지 마세요.',
        like: '정확함이 값을 갖는 일 — 전문직, 기술, 편집', hate: '대충 넘어가는 일, 지저분한 환경' },
      '壬': { name: '임수(壬水)', s: '큰 강·바다', key: '크게 보고 흘려보내는 힘',
        t: '생각이 넓고 유연해 판을 크게 봅니다. 새로운 곳으로 움직이는 일에 두려움이 적고, 사람을 받아들이는 그릇이 큽니다. 다만 방향이 정해지지 않으면 힘만 쓰고 남지 않으니, 올해 목표는 숫자로 정해 두세요.',
        like: '넓게 연결하는 일 — 영업, 기획, 무역, 이동', hate: '좁은 규칙, 같은 자리에서의 반복' },
      '癸': { name: '계수(癸水)', s: '비·이슬', key: '스며들어 읽어내는 힘',
        t: '감수성이 좋고 사람의 마음을 읽는 힘이 있습니다. 꾸준함이 강점이라 작은 일을 오래 이어 갑니다. 다만 생각이 많아 결정이 늦어지기 쉬우니, 기한을 정해 결론 내는 연습이 도움이 됩니다.',
        like: '쌓아 올리는 일 — 기록, 상담, 글, 연구', hate: '소리 지르는 자리, 갑작스러운 마감' }
    },

    sip: {
      '비견': { hanja: '比肩', t: '나와 같은 기운이 올해 들어오는 해입니다. 내 뜻대로 밀고 나가기 좋지만, 같은 자리를 두고 사람과 겨루는 일이 생깁니다. 내 이름을 걸고 하는 일에 힘을 주고, 공동 작업은 조건을 문서로 남기세요.' },
      '겁재': { hanja: '劫財', t: '사람과 돈이 함께 움직이는 해입니다. 인맥이 무기가 되지만 동업·보증·지인 거래에서 조건이 흐려지기 쉽습니다. 들어오는 돈보다 나가는 돈을 먼저 정리하면 오히려 크게 남습니다.' },
      '식신': { hanja: '食神', t: '내가 낳는 것 — 결과물과 여유가 붙는 해입니다. 꾸준히 만드는 일(글·음식·수업·돌봄)이 쌓여 수입으로 이어지기 좋습니다. 몸을 쓰는 즐거운 일이 운을 열어 줍니다.' },
      '상관': { hanja: '傷官', t: '내 안의 것이 밖으로 쏟아지는 해입니다. 말·글·콘텐츠처럼 표현하는 일에서 성과가 나고, 대신 구설과 잔소리가 따라붙기 쉬워 한 번 더 다듬어 내보내세요. 윗사람과의 말다툼이 손실이 됩니다.' },
      '편재': { hanja: '偏財', t: '크게 벌고 크게 쓰는 돈이 붙는 해입니다. 사업·부업 감각이 살아나지만 관리하지 않으면 들어온 만큼 나갑니다. 한 곳에 몰지 말고 들어오는 길을 두 개 이상 만들어 두세요.' },
      '정재': { hanja: '正財', t: '꾸준한 수입과 관리가 붙는 해입니다. 월급·저축·계약처럼 안정적인 돈의 흐름을 만들기에 가장 좋은 자리입니다. 욕심을 줄이고 한 우물을 깊게 파면 그대로 남습니다.' },
      '편관': { hanja: '偏官', t: '책임과 압박이 붙는 해입니다. 도전적인 자리에 서기 좋지만 무리한 일정은 몸에 먼저 옵니다. 시험·경쟁·재취업처럼 밀어붙여야 하는 일에 유리하고, 건강 관리가 곧 성과입니다.' },
      '정관': { hanja: '正官', t: '자리와 평판이 붙는 해입니다. 승진·이직·공식 절차처럼 정당하게 평가받는 일에 유리합니다. 규칙을 지키는 쪽이 이득이고, 신용을 한 번 잃으면 회복이 오래 걸리는 해입니다.' },
      '편인': { hanja: '偏印', t: '공부와 전환이 붙는 해입니다. 새 기술을 배우거나 하던 일을 바꿔 보기 좋고, 생각이 많아져 잠이 얕아질 수 있습니다. 자격증·온라인 강의처럼 혼자 몰입하는 공부가 재산이 됩니다.' },
      '정인': { hanja: '正印', t: '배움과 보호가 붙는 해입니다. 자격·문서·계약처럼 형식을 갖추는 일이 힘이 되고, 윗사람의 도움을 받기 좋습니다. 서류와 계약서를 꼼꼼히 챙기면 한 해가 편안해집니다.' }
    },

    /* 2027 정미년 — 띠(연지)별 관계 문구 */
    year2027: {
      '子': { kw: ['관계의 온도', '서운함 조심', '말 한마디'], t: '2027년 미(未)와 쥐(子)는 원진·해 관계입니다. 일은 크게 흔들리지 않지만 가족·연인 사이에서 서운함이 쌓이기 쉬운 해예요. 일보다 사람에게 쓰는 시간이 결과를 바꿉니다.' },
      '丑': { kw: ['자리 이동', '큰 지출 점검', '주도적 변화'], t: '소(丑)와 미(未)는 정면으로 부딪히는 충이고 형까지 겹칩니다. 이사·이직·부서 이동처럼 사는 자리가 바뀌는 일이 생기기 쉬운 해예요. 막기보다 계획한 변화라면 내가 먼저 움직이는 편이 낫고, 보증·큰 대출은 한 번 더 확인하세요.' },
      '寅': { kw: ['예민한 감', '잠과 컨디션', '직감 활용'], t: '2027년 호랑이(寅)는 미(未)와 뚜렷한 합·충이 걸리지 않습니다. 띠로 보는 큰 사건은 적고, 개인 사주의 나머지 글자가 한 해를 정하는 편이에요. 감이 날카로워지는 대신 잠이 얕아질 수 있으니 컨디션 관리가 성과를 좌우합니다.' },
      '卯': { kw: ['다시 시작', '미뤄둔 일 재개', '삼재 마무리'], t: '토끼(卯)는 미(未)와 해묘미 삼합의 짝입니다. 멈춰 있던 계획이 다시 움직이고 사람이 붙는 해예요. 다만 2025년부터 이어진 삼재의 마지막 해(날삼재)라, 새로 크게 벌이기보다 하던 일을 마무리해 결과로 남기는 쪽이 유리합니다.' },
      '辰': { kw: ['실속', '개인 사주가 결정', '무리 않은 확장'], t: '2027년 용(辰)은 미(未)와 뚜렷한 합·충이 없습니다. 띠만으로는 큰 변화가 잡히지 않는 해라, 내 사주의 나머지 글자가 방향을 정합니다. 크게 벌이기보다 실속을 챙기는 선택이 잘 맞습니다.' },
      '巳': { kw: ['같은 방향', '동료·모임', '일의 규모'], t: '뱀(巳)은 미(未)와 사오미 방합으로 묶입니다. 같은 목표를 가진 사람을 만나 일의 규모가 커지는 해예요. 혼자 하던 일을 여럿이 하는 형태로 바꿀 때 성과가 납니다.' },
      '午': { kw: ['성사', '계약·인연', '귀인'], t: '말(午)과 미(未)는 육합입니다. 열두 띠 가운데 합이 가장 두텁게 겹치는 해라, 계약·이직·연애처럼 사람과 손잡는 일이 잘 성사됩니다. 2026년에 벌여 둔 일이 결과로 돌아오는 해이니, 미뤄 둔 제안에 답하세요.' },
      '未': { kw: ['정리', '재정비', '12년 마감'], t: '2027년은 양(未)에게 본명년(자기 띠의 해)입니다. 같은 글자가 겹쳐 기운이 커지지만, 12년 동안 해 온 일을 마감하고 다음 계획을 세우는 해로 읽습니다. 새 일을 벌이기보다 정리와 재정비에 힘을 주세요.' },
      '申': { kw: ['이어가기', '진행 중 성과', '기회 탐색'], t: '2027년 원숭이(申)는 미(未)와 뚜렷한 관계가 없습니다. 진행 중인 일을 이어 가 성과를 거두기 좋은 해예요. 새로 시작하기보다 지금 하는 일의 완성도를 올리는 쪽이 이득입니다.' },
      '酉': { kw: ['실무 성과', '정확함', '평판'], t: '2027년 닭(酉)은 미(未)와 특별한 합·충이 없습니다. 띠로 보는 변동은 적고, 실제로 하는 일의 정확도가 평판을 만드는 해예요. 문서·숫자·계약에서 실수가 없도록 한 번 더 확인하세요.' },
      '戌': { kw: ['약속 재확인', '계약 조건', '말실수 조심'], t: '개(戌)는 미(未)와 형·파가 걸립니다. 계약 조건이나 약속 날짜가 바뀌는 일이 생기기 쉬운 해예요. 구두 약속은 글로 남기고, 말실수로 사람을 잃지 않도록 한 박자 쉬어 말하세요.' },
      '亥': { kw: ['새 출발', '부업이 고정수입', '새 인맥'], t: '돼지(亥)는 미(未)와 해묘미 삼합의 짝입니다. 삼재를 마치고 처음 시작하는 일이 커지는 해예요. 새 직장·새 부업처럼 처음 시작한 일이 자리를 잡고, 그중 하나가 매달 들어오는 수입이 될 수 있습니다.' }
    },

    /* 12운성 — 일간이 각 지지에서 갖는 기세 */
    unsung: {
      '장생': '새로 태어나는 자리 — 시작과 도움을 받기 좋습니다.',
      '목욕': '몸을 씻는 자리 — 감정 기복과 유혹이 늘지만 인연이 붙습니다.',
      '관대': '관을 쓰는 자리 — 책임이 생기고 이름이 드러납니다.',
      '임관': '벼슬에 오르는 자리 — 안정된 자리와 실권이 붙습니다.',
      '제왕': '기세가 정점인 자리 — 힘이 세지만 오만해지기 쉽습니다.',
      '쇠': '기세가 꺾이는 자리 — 무리보다 정비가 이득입니다.',
      '병': '몸이 아픈 자리 — 건강과 사람 사이를 살펴야 합니다.',
      '사': '생이 끝나는 자리 — 끝맺음과 정리가 필요합니다.',
      '묘': '무덤에 드는 자리 — 보관과 축적, 때를 기다립니다.',
      '절': '끊어지는 자리 — 단절과 전환이 함께 옵니다.',
      '태': '잉태하는 자리 — 보이지 않게 새 일이 시작됩니다.',
      '양': '기르는 자리 — 준비와 학습으로 채웁니다.'
    },

    /* 관계 해설 — 무료 풀이와 PDF가 함께 쓴다 */
    rel: {
      '육합': '서로 다른 두 글자가 짝을 이뤄 하나로 묶이는 관계입니다. 사람과의 약속, 계약, 인연이 실제 결과로 이어지기 좋습니다.',
      '삼합': '세 글자가 힘을 모아 하나의 기운을 만드는 관계입니다. 같은 방향의 사람이 모여 일이 커지고, 미뤄 둔 일이 다시 움직입니다.',
      '방합': '같은 계절의 기운이 모이는 관계입니다. 동료·가족처럼 이미 가까운 사람과 힘을 합칠 때 성과가 납니다.',
      '충': '정면으로 부딪히는 관계입니다. 자리·관계·계획이 흔들리지만, 계획한 변화라면 오히려 밀어붙일 수 있는 힘이 됩니다.',
      '형': '서로를 조이고 다듬는 관계입니다. 일이 꼬이거나 말이 오가기 쉬워, 문서와 약속을 두 번 확인하는 것이 안전합니다.',
      '파': '이어지던 것이 어긋나는 관계입니다. 이미 정한 일정·조건이 바뀌기 쉬워 대안을 미리 준비해 두면 손실이 줄어듭니다.',
      '해': '겉으로는 조용한데 속으로 상처가 쌓이는 관계입니다. 가까운 사람일수록 서운함을 오래 담아 두지 않는 것이 좋습니다.',
      '원진': '이유 없이 마음이 부딪히는 관계입니다. 애정이 있어도 말투에서 오해가 생기니, 감정이 올라온 순간에는 한 박자 쉬어 말하세요.',
      '복음': '같은 글자가 두 번 겹치는 관계입니다. 하던 일을 심화하면 성과가 되고, 새로 벌이면 힘만 듭니다.'
    }
  };

  /* ------------------------------------------------------------ 5대 고민 카테고리 */
  var CONCERNS = {
    newyear: {
      key: 'newyear', no: '①', icon: '🎋', label: '2027 신년운세·총운', short: '신년운세',
      card: '올해 내게 성사되는 일과 조심할 달',
      previewTitle: '2027 정미년 · 내 사주의 총운',
      hook: '2027년, 내게 성사되는 일과 조심할 달',
      product: '2027 신년운세 맞춤 감정서 · A4 22쪽 PDF',
      price: '10,000원', pages: 22,
      lockTitle: '{name}님의 큰 기운과 2027년 방향은 여기까지 짚었습니다',
      lockTitleAnon: '내 사주의 큰 기운과 2027년 방향은 여기까지 짚었습니다',
      lockNext: '다만 같은 기운이라도 <b>어느 달에 기회가 열리고 어느 달을 건너뛰어야 하는지</b>는 매달 들어오는 월주의 십신에서 갈립니다. 「2027 신년운세 맞춤 감정서」(A4 22쪽 PDF · 10,000원)는 원국·오행·대운·2027 세운과 열두 달 운세 캘린더를 한 사람 몫으로 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다.',
      anchor: '2027 신년운세'
    },
    love: {
      key: 'love', no: '②', icon: '💞', label: '궁합·연애·결혼', short: '궁합',
      card: '상대와의 궁합, 결혼·재회 시기',
      previewTitle: '두 사람의 궁합 · 연애운',
      hook: '이 사람과 나, 어디까지 갈 수 있을까',
      product: '연애·결혼 사주궁합 감정서 · A4 22쪽 PDF',
      price: '19,000원', pages: 22,
      needsPartner: true,
      lockTitle: '두 분의 기본 합(合)과 부딪히는 결은 여기까지 보았습니다',
      lockNext: '다만 <b>상대가 겉으로 말하지 않는 속마음과, 두 분이 같은 문제로 다투기 쉬운 달</b>은 두 사람의 사주 여덟 글자를 달 단위로 겹쳐 봐야 정확히 드러납니다. 「연애·결혼 사주궁합 감정서」(A4 22쪽 PDF · 19,000원)는 두 사람의 원국과 궁합 12항목, 갈등 패턴과 12개월 관계 캘린더를 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다.',
      lockTitleAlone: '{name}님의 연애 성향과 인연의 문은 여기까지 짚었습니다',
      lockTitleAloneAnon: '내 연애 성향과 인연의 문은 여기까지 짚었습니다',
      lockNextAlone: '다만 <b>어느 시기에 인연이 들어오고, 어떤 사람에게 마음이 오래 머무는지</b>는 상대의 사주 여덟 글자와 매달 들어오는 운을 함께 봐야 정확히 드러납니다. 「연애·결혼 사주궁합 감정서」(A4 22쪽 PDF · 19,000원)는 두 사람의 원국과 12개월 관계 캘린더를 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다. 상대방 생년월일시는 결제 화면에서 적어 주세요.',
      anchor: '두 사람 궁합'
    },
    child: {
      key: 'child', no: '③', icon: '🌱', label: '자녀운·임신·출산운', short: '자녀운',
      card: '아이와의 인연, 임신·출산 시기',
      previewTitle: '자녀운 · 임신·출산의 흐름',
      hook: '아이는 언제, 어떤 기질로 올까',
      product: '자녀운·임신운 맞춤 감정서 · A4 22쪽 PDF',
      price: '19,000원', pages: 22,
      lockTitle: '{name}님 사주의 자녀 인연과 2027년 흐름은 여기까지 짚었습니다',
      lockTitleAnon: '내 사주의 자녀 인연과 2027년 흐름은 여기까지 짚었습니다',
      lockNext: '다만 <b>임신·출산의 기운이 열리는 달과 조심해야 할 달</b>은 매달 들어오는 자녀·책임의 기운(식상·관성)이 월주와 겹치는 자리에서 갈립니다. 「자녀운·임신운 맞춤 감정서」(A4 22쪽 PDF · 19,000원)는 자녀 인연의 두께와 임신·출산에 유리한 달 셋, 아이의 기질과 양육 포인트를 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다.',
      anchor: '자녀운'
    },
    career: {
      key: 'career', no: '④', icon: '💼', label: '이직·직장·사업운', short: '이직·사업',
      card: '움직일 달, 사업의 문',
      previewTitle: '직장·이직·사업운',
      hook: '지금 옮겨도 될까, 버텨야 할까',
      product: '2027 이직·사업운 맞춤 감정서 · A4 22쪽 PDF',
      price: '10,000원', pages: 22,
      lockTitle: '{name}님의 직장·사업 기운과 2027년 방향은 여기까지 짚었습니다',
      lockTitleAnon: '내 사주의 직장·사업 기운과 2027년 방향은 여기까지 짚었습니다',
      lockNext: '다만 같은 관성이라도 <b>옮겨야 할 시기와 버텨야 할 달</b>은 매달 들어오는 직장·이동의 기운(관성·역마)이 월주와 겹치는 자리에서 갈립니다. 「2027 이직·사업운 맞춤 감정서」(A4 22쪽 PDF · 10,000원)는 옮길 달과 버틸 달, 직업 적성과 12개월 직장운 캘린더를 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다.',
      anchor: '이직·사업'
    },
    wealth: {
      key: 'wealth', no: '⑤', icon: '💰', label: '재물·투자·금전운', short: '재물운',
      card: '돈이 들어오는 달, 새는 달',
      previewTitle: '재물·금전의 흐름',
      hook: '올해 돈은 어디서 들어와 어디로 샐까',
      product: '2027 재물·투자운 맞춤 감정서 · A4 22쪽 PDF',
      price: '10,000원', pages: 22,
      lockTitle: '{name}님의 돈의 그릇과 2027년 흐름은 여기까지 짚었습니다',
      lockTitleAnon: '내 사주의 돈의 그릇과 2027년 흐름은 여기까지 짚었습니다',
      lockNext: '다만 <b>돈이 들어오는 달과 새는 달</b>은 매달 들어오는 돈의 기운(재성·식상)이 월주와 겹치는 자리에서 갈립니다. 「2027 재물·투자운 맞춤 감정서」(A4 22쪽 PDF · 10,000원)는 돈의 그릇과 수입·지출 구조, 12개월 재물 캘린더를 풀어, 결제 후 1~2일 안에 A4 22쪽 PDF로 전달해 드립니다.',
      anchor: '재물운'
    }
  };

  /* 판매 상품 —
     · 고민 다섯 갈래마다 그 고민에 맞춘 A4 22쪽 「맞춤 감정서」로 1:1 연결한다. 주문 후 제작해 결제 후 1~2일 안에 전달.
       newyear UwRnxn 10,000원 · career Z42FhC 10,000원 · wealth 9tWQRh 10,000원 · love peuZ39 19,000원 · child peuT39 19,000원
     · 가볍게 볼 수 있는 상품은 A4 16쪽 「2027 정미년 내 일간 12달 체크리스트」(Jv4FkR · 2,900원 · 결제 즉시 다운로드) 하나. */
  var REPORT_URL = {
    newyear: 'https://www.groble.im/products/UwRnxn',
    love: 'https://www.groble.im/products/peuZ39',
    child: 'https://www.groble.im/products/peuT39',
    career: 'https://www.groble.im/products/Z42FhC',
    wealth: 'https://www.groble.im/products/9tWQRh'
  };
  var REPORT_CTA = {
    newyear: '신년운세 맞춤 감정서 · 10,000원 →',
    love: '연애·결혼 궁합 감정서 · 19,000원 →',
    child: '자녀운·임신운 감정서 · 19,000원 →',
    career: '이직·사업운 감정서 · 10,000원 →',
    wealth: '재물·투자운 감정서 · 10,000원 →'
  };
  var REPORT_BAR = {
    newyear: '신년운세 감정서 →',
    love: '궁합 감정서 →',
    child: '자녀운 감정서 →',
    career: '이직·사업 감정서 →',
    wealth: '재물·투자 감정서 →'
  };
  /* 잠금 카드 목차 — 고민별 A4 22쪽 맞춤 감정서의 실제 구성(상품 안내 기준) */
  var REPORT_TOC = {
    newyear: [
      '표지·목차·한 장 요약 — 2027년을 세 문장으로 정리 (A4 22쪽)',
      '사주 원국과 오행 밸런스 — 십신·지장간·12운성, 용신·희신·기신',
      '일간 심층과 대운의 흐름 — 성격·강점·그림자, 지금 대운과 다음 변곡점',
      '2027 세운 분석 — 정미년이 원국에 들어오는 자리, 세 가지 키워드, 상·하반기',
      '12개월 운세 캘린더 — 절기 기준 열두 달, 신호등·별점, 달마다 할 일과 피할 일',
      '좋은 달·조심할 달, 개운법 카드와 맞춤 질문, 실행 계획과 계산 근거'
    ],
    love: [
      '표지에 두 사람의 이름 — 목차와 한 장 요약 (A4 22쪽)',
      '두 사람 원국과 오행 밸런스 — 십신·지장간·12운성, 용신·희신·기신',
      '궁합 12항목 정밀 진단 — 궁합 온도(100점 기준), 일간·일지·오행·십신 점수',
      '관계의 갈등 패턴과 대화법 — 반복되는 갈등 지점, 관계를 살리는 말',
      '12개월 관계 캘린더 — 절기 기준 열두 달, 신호등·별점, 달마다 할 일과 피할 일',
      '결혼·재회 시기 — 마음이 열리는 달과 말이 어긋나는 달'
    ],
    child: [
      '표지·목차·한 장 요약 — 2027년을 세 문장으로 정리 (A4 22쪽)',
      '사주 원국과 오행 밸런스 — 십신·지장간·12운성, 용신·희신·기신',
      '일간 심층과 대운의 흐름 — 성격·강점·그림자, 지금 대운과 다음 변곡점',
      '자녀 인연과 임신·출산 시기 — 자녀 인연의 두께, 유리한 달 셋',
      '아이의 기질과 양육 포인트 — 가족 관계에서 조심할 것, 임신 준비 3단계',
      '12개월 자녀운 캘린더와 개운법 카드, 실행 계획'
    ],
    career: [
      '표지·목차·한 장 요약 — 2027년을 세 문장으로 정리 (A4 22쪽)',
      '사주 원국과 오행 밸런스 — 십신·지장간·12운성, 용신·희신·기신',
      '일간 심층과 대운의 흐름 — 성격·강점·그림자, 지금 대운과 다음 변곡점',
      '직업 적성과 일의 그릇 — 일간으로 보는 적성, 일의 그릇 네 가지 지표',
      '사업과 조직의 변수 — 아이템, 상사·동료, 연봉 협상, 동업에서 조심할 지점',
      '이직·창업 판단 심층과 12개월 직장운 캘린더 — 옮길 달과 버틸 달'
    ],
    wealth: [
      '표지·목차·한 장 요약 — 2027년을 세 문장으로 정리 (A4 22쪽)',
      '사주 원국과 오행 밸런스 — 십신·지장간·12운성, 용신·희신·기신',
      '일간 심층과 돈의 그릇 — 정재·편재·식상의 구성, 버는 힘과 지키는 힘',
      '대운과 2027 세운 분석 — 지금 대운, 다음 변곡점, 세 가지 키워드',
      '수입·지출 심층 — 수입원 구조, 투자 성향, 2027년 수입 3층 구조',
      '12개월 재물 캘린더 — 좋은 달·조심할 달, 개운법 카드, 실행 계획'
    ]
  };
  /* 가벼운 체크리스트 — A4 16쪽 PDF · 2,900원 · 결제 즉시 다운로드 */
  var GROBLE_URL = 'https://www.groble.im/products/Jv4FkR';
  var GROBLE_CTA = '2027 12달 체크리스트 · 2,900원 →';
  var SUB_LEAD = '가볍게 보고 싶다면?';
  function reportFor(concern) {
    var k = metaFor(concern).key;
    return { url: REPORT_URL[k], cta: REPORT_CTA[k], bar: REPORT_BAR[k], price: CONCERNS[k].price, pages: CONCERNS[k].pages };
  }
  function grobleUrl(concern) { return reportFor(concern).url; }
  function grobleCtaUrl(concern, place) { return reportFor(concern).url; }

  /** 가격·분량 앵커 — 실제 상품 사실(A4 22쪽 맞춤 PDF · 가격)만 적는다. 정가·할인가 같은 앵커는 쓰지 않는다. */
  function priceAnchor(concern) {
    return 'A4 22쪽 맞춤 PDF · ' + metaFor(concern).price;
  }

  /** 주문 안내 문구 — 22쪽 맞춤 감정서는 결제 즉시가 아니라 결제 후 1~2일 안에 전달한다 */
  function reportNote(concern) {
    return '결제 후 1~2일 안에 A4 22쪽 맞춤 PDF로 전달해 드려요';
  }

  /** 맞춤 감정서 버튼 바로 아래에 붙는 2,900원 체크리스트 작은 글씨 링크 */
  function lightOfferHtml(place) {
    return SUB_LEAD + ' <a href="' + esc(GROBLE_URL) + '" target="_blank" rel="noopener noreferrer" data-cta="' + esc(place || 'light') + '">' + GROBLE_CTA + '</a>';
  }

  /* -------------------------------------------------------------- 만세력 계산 */
  function validSolar(y, m, d) {
    var chk = new Date(y, m - 1, d);
    return chk.getFullYear() === y && chk.getMonth() === m - 1 && chk.getDate() === d;
  }

  /**
   * input: {cal:'s'|'l', leap:bool, y,m,d, hour:number(-1=모름), gender:0|1}
   * return: 사주 데이터 묶음
   */
  function sajuCalc(input) {
    if (!L || !L.Solar || !L.Lunar) throw new Error('lunar-lib-missing');
    if (input.cal === 's') {
      if (!validSolar(input.y, input.m, input.d)) throw new Error('invalid-date');
    }
    var lunar, solar;
    if (input.cal === 'l') {
      var lm = input.leap ? -input.m : input.m;
      lunar = L.Lunar.fromYmdHms(input.y, lm, input.d, input.hour < 0 ? 12 : input.hour, 0, 0);
      var gotM = lunar.getMonth(), gotLeap = gotM < 0, gotAbs = Math.abs(gotM);
      if (gotAbs !== input.m || lunar.getDay() !== input.d || gotLeap !== !!input.leap) throw new Error('invalid-lunar-date');
      solar = lunar.getSolar();
    } else {
      solar = L.Solar.fromYmdHms(input.y, input.m, input.d, input.hour < 0 ? 12 : input.hour, 0, 0);
      lunar = solar.getLunar();
    }
    var ec = lunar.getEightChar();
    var dayGan = ec.getDayGan();
    var gz = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
    var posName = ['년', '월', '일', '시'];
    var shiShenGan = [shiShen(dayGan, gz[0][0]), shiShen(dayGan, gz[1][0]), '일간', shiShen(dayGan, gz[3][0])];
    var diShi = [unsung(dayGan, gz[0][1]), unsung(dayGan, gz[1][1]), unsung(dayGan, gz[2][1]), unsung(dayGan, gz[3][1])];

    var pillars = [];
    var counts = emptyCounts();
    var sipCount = {};
    SIP_ORDER.forEach(function (s) { sipCount[s] = 0; });
    var unknownTime = input.hour < 0;

    for (var i = 0; i < 4; i++) {
      var g = gz[i][0], z = gz[i][1];
      var hid = HIDE_GAN[z] || [];
      var p = {
        pos: posName[i], gz: gz[i], gan: g, zhi: z,
        ganKor: GAN_KOR[g] + GAN_EL[g], zhiKor: ZHI_KOR[z] + ZHI_EL[z],
        ganEl: GAN_EL[g], zhiEl: ZHI_EL[z],
        shiShen: shiShenGan[i],
        hideGan: hid.map(function (h) { return { gan: h, shiShen: shiShen(dayGan, h) }; }),
        diShi: diShi[i],
        unknown: i === 3 && unknownTime
      };
      pillars.push(p);
      // 오행 개수: 천간·지지 8글자 (시간 모름이면 6글자)
      if (p.unknown) continue;
      counts[p.ganEl]++; counts[p.zhiEl]++;
      // 십신 개수: 일간 제외 7글자 (천간 + 지지 본기)
      if (i !== 2) sipCount[p.shiShen]++;
      var mainGan = hid.length ? hid[hid.length - 1] : null;
      if (mainGan) sipCount[shiShen(dayGan, mainGan)]++;
    }

    // 십신 그룹 합계
    var groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    SIP_ORDER.forEach(function (s) { groups[SIP_GROUP[s]] += sipCount[s]; });

    // 강약(억부) — 위치별 가중치
    var posWeight = [1.0, 1.6, 1.2, 0.9];   // 년 월 일 시 (지지 본기 기준)
    var support = 0, drain = 0;
    pillars.forEach(function (p, idx) {
      if (p.unknown) return;
      var w = posWeight[idx];
      if (idx === 0) w *= 0.8;
      var el = p.zhiEl, mainGan = p.hideGan.length ? p.hideGan[p.hideGan.length - 1].gan : null;
      var zhiGroup = mainGan ? SIP_GROUP[shiShen(dayGan, mainGan)] : null;
      [p.ganEl, el].forEach(function (e, k) { });
      // 천간
      var gGroup = idx === 2 ? '비겁' : SIP_GROUP[p.shiShen];
      if (gGroup === '비겁' || gGroup === '인성') support += w * (idx === 2 ? 1.2 : 1.0); else drain += w;
      // 지지
      if (zhiGroup === '비겁' || zhiGroup === '인성') support += w * 1.1; else drain += w * 1.1;
    });
    var total = support + drain || 1;
    var ratio = support / total;
    var strength = ratio >= 0.58 ? '신강' : (ratio <= 0.42 ? '신약' : '중화');

    // 용신(억부법 요약)
    var meEl = GAN_EL[dayGan];
    var yong, hee, gi, yongReason;
    var elSik = SAENG[meEl], elJae = GEUK[meEl], elGwan = GEUK_INV[meEl], elIn = SAENG_FROM[meEl];
    var yongGroup;
    if (strength === '신강') {
      if (counts[elGwan] > 0) {
        yong = elGwan; hee = elJae; gi = elIn; yongGroup = '관성';
        yongReason = '내 기운이 강한 편이라, 나를 눌러 주는 ' + EL_KOR[elGwan] + '(' + elGwan + ') 기운이 균형을 잡습니다. 그 기운을 살리는 ' + EL_KOR[elJae] + '(' + elJae + ')도 함께 쓰입니다.';
      } else {
        yong = elSik; hee = elJae; gi = elIn; yongGroup = '식상';
        yongReason = '내 기운이 강한데 나를 눌러 줄 기운이 사주에 보이지 않습니다. 이때는 내가 낳아 내보내는 ' + EL_KOR[elSik] + '(' + elSik + ') 기운으로 힘을 빼는 쪽이 낫습니다.';
      }
    } else if (strength === '신약') {
      yong = elIn; hee = meEl; gi = elJae; yongGroup = '인성';
      yongReason = '내 기운이 약한 편이라, 나를 살려 주는 ' + EL_KOR[elIn] + '(' + elIn + ') 기운과 같은 편(' + EL_KOR[meEl] + ')이 힘이 됩니다.';
    } else {
      var lackEl = null, min = 99;
      EL_ORDER.forEach(function (e) { if (counts[e] < min) { min = counts[e]; lackEl = e; } });
      yong = lackEl; hee = SAENG_FROM[lackEl]; gi = GEUK[lackEl]; yongGroup = '조후';
      yongReason = '다섯 기운이 비교적 고른 편이라, 가장 적은 ' + EL_KOR[lackEl] + '(' + lackEl + ') 기운을 보태는 것이 균형에 도움이 됩니다.';
    }

    // 대운
    var daYun = [];
    try {
      var yun = ec.getYun(input.gender === 1 ? 1 : 0);
      var list = yun.getDaYun();
      for (var k = 1; k < list.length && k < 9; k++) {
        var d = list[k];
        var dgz = d.getGanZhi();
        if (!dgz) continue;
        daYun.push({
          startAge: d.getStartAge(), endAge: d.getEndAge(),
          startYear: d.getStartYear(), endYear: d.getEndYear(),
          gz: dgz, gan: dgz[0], zhi: dgz[1],
          shiShen: shiShen(dayGan, dgz[0]),
          zhiShiShen: shiShen(dayGan, (HIDE_GAN[dgz[1]] || [''])[HIDE_GAN[dgz[1]] ? HIDE_GAN[dgz[1]].length - 1 : 0])
        });
      }
    } catch (e) { daYun = []; }
    var nowYear = 2026;
    var currentDaYun = null;
    daYun.forEach(function (d) { if (d.startYear <= 2027 && d.endYear >= 2027) currentDaYun = d; });
    if (!currentDaYun && daYun.length) currentDaYun = daYun[0];

    // 2027 정미년 세운
    var syGz = '丁未';
    var sy = {
      gz: syGz, gan: '丁', zhi: '未',
      shiShen: shiShen(dayGan, '丁'),
      zhiShiShen: shiShen(dayGan, '己'),
      diShi: unsung(dayGan, '未')
    };
    // 세운 지지와 원국 각 지지의 관계
    sy.relations = pillars.map(function (p) {
      return { pos: p.pos, zhi: p.zhi, rels: p.unknown ? [] : zhiRelations(p.zhi, '未') };
    });
    // 세운 천간과 원국 천간의 관계(합/충)
    var GAN_HAP = [['甲', '己'], ['乙', '庚'], ['丙', '辛'], ['丁', '壬'], ['戊', '癸']];
    sy.ganRelations = pillars.filter(function (p) { return !p.unknown; }).map(function (p) {
      var out = [];
      if (hasPair(GAN_HAP, p.gan, '丁')) out.push('천간합');
      if (GEUK[GAN_EL[p.gan]] === '화' || GEUK['화'] === GAN_EL[p.gan]) out.push('천간극');
      return { pos: p.pos, gan: p.gan, rels: out };
    });

    var yz = gz[0][1];
    var y2027 = SAJU_TEXT.year2027[yz];
    var rels2027 = relationsWith2027(yz);
    var isMyYear = yz === '未';

    return {
      name: input.name || '',
      gender: input.gender === 1 ? 1 : 0,
      hourUnknown: unknownTime,
      solarYmd: solar.getYear() + '.' + pad(solar.getMonth()) + '.' + pad(solar.getDay()),
      lunarYmd: lunar.getYear() + '년 ' + (lunar.getMonth() < 0 ? '윤' + (-lunar.getMonth()) : lunar.getMonth()) + '월 ' + lunar.getDay() + '일',
      solarLong: solar.getYear() + '년 ' + solar.getMonth() + '월 ' + solar.getDay() + '일',
      pillars: pillars,
      counts: counts,
      sipCount: sipCount,
      sipGroups: groups,
      dayGan: dayGan,
      dayGanInfo: SAJU_TEXT.gan[dayGan],
      meEl: meEl,
      strength: strength,
      strengthRatio: Math.round(ratio * 100),
      yongshin: { yong: yong, hee: hee, gi: gi, group: yongGroup, reason: yongReason },
      lack: (function () {
        var zeros = EL_ORDER.filter(function (e) { return counts[e] === 0; });
        if (zeros.length) return zeros;
        var mn = Math.min.apply(null, EL_ORDER.map(function (e) { return counts[e]; }));
        var mins = EL_ORDER.filter(function (e) { return counts[e] === mn; });
        return mins.length === 1 ? mins : [];
      })(),
      yearZhi: yz,
      yearAnimal: ZHI_ANIMAL[yz],
      year2027: y2027,
      rels2027: rels2027,
      rel2027Label: relationLabel(rels2027, isMyYear),
      rel2027Tone: relationTone(rels2027, isMyYear),
      rel2027Score: relationScore(rels2027, isMyYear),
      isMyYear: isMyYear,
      sip2027: SAJU_TEXT.sip[shiShen(dayGan, '丁')],
      sip2027Name: shiShen(dayGan, '丁'),
      daYun: daYun,
      currentDaYun: currentDaYun,
      saeun: sy
    };
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------------------------------------------------------------- 궁합 계산 */
  function compat(a, b) {
    var items = [];
    var score = 50;
    // 1) 일간 오행 관계
    var ea = GAN_EL[a.dayGan], eb = GAN_EL[b.dayGan];
    var ganRel, ganPts;
    if (ea === eb) { ganRel = '같은 기운(' + ea + '·' + eb + ')'; ganPts = 12; }
    else if (SAENG[ea] === eb) { ganRel = '내가 상대를 살리는 ' + ea + '→' + eb; ganPts = 14; }
    else if (SAENG[eb] === ea) { ganRel = '상대가 나를 살리는 ' + eb + '→' + ea; ganPts = 16; }
    else if (GEUK[ea] === eb) { ganRel = '내가 상대를 누르는 ' + ea + '→' + eb; ganPts = 2; }
    else { ganRel = '상대가 나를 누르는 ' + eb + '→' + ea; ganPts = 4; }
    score += ganPts - 10;
    items.push({ name: '일간(중심 성향)', value: ganRel, pts: ganPts, max: 20 });

    // 2) 일지 관계
    var dzRel = zhiRelations(a.pillars[2].zhi, b.pillars[2].zhi);
    var dzPts = 8, dzTxt = '특별한 합·충 없이 담담한 편';
    if (dzRel.length) {
      dzTxt = dzRel.map(function (r) { return r.label; }).join(' · ');
      var s = 0; dzRel.forEach(function (r) { s += (REL_SCORE[r.type] || 0); });
      dzPts = s > 0 ? 18 : 4;
    } else if (a.pillars[2].zhi === b.pillars[2].zhi) { dzTxt = '같은 지지 — 닮아서 편하지만 변화가 적음'; dzPts = 12; }
    score += dzPts - 8;
    items.push({ name: '일지(생활·부부궁)', value: dzTxt, pts: dzPts, max: 20 });

    // 3) 오행 보완
    var cover = 0;
    EL_ORDER.forEach(function (e) {
      var aLack = a.counts[e] === 0 && b.counts[e] > 0;
      var bLack = b.counts[e] === 0 && a.counts[e] > 0;
      if (aLack) cover++;
      if (bLack) cover++;
    });
    var covPts = Math.min(16, 8 + cover * 2);
    score += covPts - 8;
    items.push({ name: '오행 보완', value: cover ? '서로 빈 기운을 ' + cover + '개 채워 줌' : '비슷한 기운이 많아 취향이 겹침', pts: covPts, max: 20 });

    // 4) 십신 — 상대가 내게 어떤 존재인가
    var aOfB = shiShen(a.dayGan, b.pillars[2].gan);  // 내 일간에서 본 상대 일간
    var bOfA = shiShen(b.dayGan, a.pillars[2].gan);
    var sipPts = 12, sipTxt = aOfB + ' / ' + bOfA;
    if (['정재', '정관', '정인', '식신'].indexOf(aOfB) >= 0 || ['정재', '정관', '정인', '식신'].indexOf(bOfA) >= 0) sipPts = 16;
    if (['상관', '편관', '겁재'].indexOf(aOfB) >= 0 && ['상관', '편관', '겁재'].indexOf(bOfA) >= 0) sipPts = 7;
    score += sipPts - 12;
    items.push({ name: '십신(관계의 결)', value: '내게 ' + aOfB + ' / 상대에겐 ' + bOfA, pts: sipPts, max: 20 });

    // 5) 세운 동시 작용
    var both = a.rel2027Score + b.rel2027Score;
    score += Math.max(-6, Math.min(6, both * 2));
    items.push({ name: '2027년 동시 작용', value: a.rel2027Label + ' / ' + b.rel2027Label, pts: null, max: null });

    score = Math.max(38, Math.min(97, Math.round(score)));
    var label = score >= 80 ? '손잡으면 멀리 가는 관계' : score >= 68 ? '잘 맞는 편, 속도를 맞추면 더 좋음' : score >= 55 ? '노력이 값을 하는 관계' : '부딪히는 지점이 많은 관계 — 대화법이 관건';
    return { score: score, label: label, items: items, ganRel: ganRel, dzTxt: dzTxt, aOfB: aOfB, bOfA: bOfA };
  }

  /* ------------------------------------------------------------- 공용 HTML 조각 */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function elChip(el) {
    return '<span class="el" style="background:' + EL_COLOR[el] + '"></span>';
  }
  function stars(n, max) {
    var s = '';
    for (var i = 0; i < max; i++) s += (i < n ? '★' : '☆');
    return s;
  }

  /* --------------------------------------------------- 카테고리별 무료 풀이 빌더 */
  function metaFor(concern) { return CONCERNS[concern] || CONCERNS.newyear; }

  function pillarTable(r) {
    var h = '<div class="ptable">';
    ['시', '일', '월', '년'].forEach(function (pos) {
      var p = null;
      r.pillars.forEach(function (x) { if (x.pos === pos) p = x; });
      if (!p) return;
      if (p.unknown) {
        h += '<div class="pcol unk"><div class="phead">' + pos + '주</div><div class="pgz">?</div><div class="psub">시간 모름</div></div>';
        return;
      }
      h += '<div class="pcol">'
        + '<div class="phead">' + pos + '주</div>'
        + '<div class="pgz" style="color:' + EL_COLOR[p.ganEl] + '">' + p.gan + '<small>' + GAN_KOR[p.gan] + '</small></div>'
        + '<div class="pgz" style="color:' + EL_COLOR[p.zhiEl] + '">' + p.zhi + '<small>' + ZHI_KOR[p.zhi] + '</small></div>'
        + '<div class="psub">' + (p.shiShen === '일간' ? '<b>일간(나)</b>' : p.shiShen) + '</div>'
        + '<div class="psub dim" title="' + esc(SAJU_TEXT.unsung[p.diShi] || '') + '">' + p.diShi + '</div>'
        + '</div>';
    });
    h += '</div>';
    return h;
  }

  function elBar(r) {
    var total = 0;
    EL_ORDER.forEach(function (e) { total += r.counts[e]; });
    var h = '<div class="elbar">';
    EL_ORDER.forEach(function (e) {
      if (!r.counts[e]) return;
      h += '<span style="width:' + (r.counts[e] / total * 100).toFixed(2) + '%;background:' + EL_COLOR[e] + '"></span>';
    });
    h += '</div>';
    return h;
  }
  function elLegend(r, withPct) {
    var total = 0;
    EL_ORDER.forEach(function (e) { total += r.counts[e]; });
    return EL_ORDER.map(function (e) {
      var pct = total && withPct ? ' (' + Math.round(r.counts[e] / total * 100) + '%)' : '';
      return '<span><i style="background:' + EL_COLOR[e] + '"></i>' + e + ' ' + r.counts[e] + pct + '</span>';
    }).join('');
  }

  function relBadges(r) {
    if (r.isMyYear) return '<span class="badge neutral">본명년(本命年)</span>';
    if (!r.rels2027.length) return '<span class="badge neutral">특별한 관계 없음</span>';
    return r.rels2027.map(function (x) {
      var cls = r.rel2027Tone === 'good' ? 'good' : 'caution';
      return '<span class="badge ' + cls + '">' + x.label + '</span>';
    }).join(' ');
  }

  function allZodiacTable(myZhi) {
    var h = '<div class="ztable">';
    ZHI.forEach(function (z) {
      var isMe = z === myZhi;
      var rels = relationsWith2027(z);
      var isMy = z === '未';
      var tone = relationTone(rels, isMy);
      h += '<div class="zrow' + (isMe ? ' me' : '') + '">'
        + '<b>' + ZHI_ANIMAL[z] + ' ' + z + '</b>'
        + '<span class="zrel ' + tone + '">' + relationLabel(rels, isMy) + '</span>'
        + (isMe ? '<em>내 띠</em>' : '')
        + '</div>';
    });
    h += '</div>';
    return h;
  }

  function sipMiniBars(r) {
    var g = r.sipGroups;
    var max = Math.max(1, g.비겁, g.식상, g.재성, g.관성, g.인성);
    var h = '<div class="sipbars">';
    [['비겁', '나·동료'], ['식상', '표현·자녀'], ['재성', '돈·현실'], ['관성', '직장·책임'], ['인성', '배움·보호']].forEach(function (row) {
      var v = g[row[0]];
      h += '<div class="siprow"><span class="lbl">' + row[0] + '<i>' + row[1] + '</i></span>'
        + '<span class="track"><span class="fill" style="width:' + (v / max * 100).toFixed(0) + '%"></span></span>'
        + '<b>' + v + '</b></div>';
    });
    h += '</div>';
    return h;
  }

  function sipNames(r) {
    var list = [];
    SIP_ORDER.forEach(function (s) { if (r.sipCount[s]) list.push(s + '(' + SIP_HANJA[s] + ') ' + r.sipCount[s]); });
    return list.join(' · ') || '한쪽으로 치우치지 않은 구성';
  }

  /* ---- ① 신년운세 */
  function previewNewyear(r) {
    var y = r.year2027, sy = r.saeun;
    var kw = (y.kw || []).map(function (k) { return '<span>' + k + '</span>'; }).join('');
    var d = r.currentDaYun;
    var dTxt = d ? (d.gz + ' 대운 (' + d.startAge + '~' + d.endAge + '세, ' + d.startYear + '~' + d.endYear + ') · ' + d.shiShen) : '대운 정보 없음';
    var relTxt = r.isMyYear
      ? '2027년은 내 띠의 해(본명년)예요. 같은 기운이 두 번 겹쳐 힘은 세지지만, 판을 새로 벌기보다 12년을 정리하는 해로 읽어요.'
      : (r.rels2027.length
        ? '2027년 미(未)와 내 띠 ' + r.yearAnimal + '(' + r.yearZhi + ')' + josa(r.yearAnimal, '은는') + ' <b>' + r.rel2027Label + '</b>이에요. ' + r.rels2027.map(function (x) { return SAJU_TEXT.rel[x.type] || ''; }).join(' ')
        : '2027년 미(未)와 내 띠 ' + r.yearAnimal + '(' + r.yearZhi + ')' + josa(r.yearAnimal, '은는') + ' 뚜렷한 합·충이 없는 평범한 흐름이에요. 띠로 정해지는 큰 사건이 적은 대신, 내 사주의 나머지 글자가 한 해를 정해요.');

    return {
      html:
        '<div class="k2027">'
        + '<div class="t">2027 정미년 · 나의 한 해</div>'
        + '<div class="kwbadges">' + kw + '</div>'
        + '<div class="relbox">' + relBadges(r) + '<span class="relnote">' + r.yearAnimal + '띠 · ' + r.yearZhi + ' / 2027년 미(未)</span></div>'
        + '<p>' + relTxt + '</p>'
        + '<div class="two">'
        + '<div><b>2027년 운이 내게 들어오는 자리</b><p>' + r.sip2027.t + '</p></div>'
        + '<div><b>지금 서 있는 10년의 큰 운</b><p>' + dTxt + ' — 이 10년의 큰 방향 안에서 2027년을 읽어야 정확합니다.</p></div>'
        + '</div>'
        + '<div class="hookline">여기까지가 2027년의 큰 틀입니다. 이 틀 위에서 <b>어느 달에 문이 열고 어느 달에 닫히는지</b>가 한 해의 결과를 가릅니다.</div>'
        + '</div>',
      extra: ''
    };
  }

  /* ---- ② 연애·결혼·궁합 */
  function previewLove(r, partner) {
    var g = r.sipGroups;
    var loveIdx = g.관성 + g.식상;
    var myTxt = r.dayGanInfo.name + '인 나는 ' + r.dayGanInfo.s + ' — ' + r.dayGanInfo.t;
    var relPara = r.rels2027.length
      ? '2027년은 내 띠에 <b>' + r.rel2027Label + '</b>이 걸립니다. ' + (r.rels2027.map(function (x) { return SAJU_TEXT.rel[x.type]; }).join(' '))
      : '2027년은 띠로 보는 큰 합·충이 없어, 관계의 성사 여부가 내 사주의 관성·식상과 상대의 글자에 달려 있습니다.';
    var partnerBlock = '';
    var myName = esc(r.name || '나');
    if (partner) {
      var c = compat(r, partner);
      var hisName = esc(partner.name || '상대');
      var rows = c.items.map(function (it) {
        return '<div class="crow"><span>' + it.name + '</span><b>' + it.value + '</b></div>';
      }).join('');
      partnerBlock =
        '<div class="sec-title" style="margin-top:18px">두 사람의 궁합 · ' + myName + ' × ' + hisName + '</div>'
        + '<div class="compat">'
        + '<div class="compat-head"><div><span class="who">' + myName + ' × ' + hisName + '</span>'
        + '<small>나 ' + r.solarYmd + ' ' + r.dayGanInfo.name + ' ↔ 상대 ' + partner.solarYmd + ' ' + partner.dayGanInfo.name + '</small></div>'
        + '<div class="gauge"><b>' + c.score + '</b><span>°C</span><i>' + c.label + '</i></div></div>'
        + '<div class="cmeter"><span style="width:' + c.score + '%"></span></div>'
        + '<div class="ctable">' + rows + '</div>'
        + '<div class="hookline">합(合)과 부딪히는 결은 위에서 보신 그대로입니다. 이 결이 <b>어느 달에 가까워지고 어느 달에 어긋나는지</b>가 두 사람의 한 해를 가릅니다.</div>'
        + '</div>';
    } else {
      partnerBlock =
        '<div class="partner-ask">'
        + '<b>상대방 생년월일시를 넣으면 궁합 온도가 바로 나옵니다</b>'
        + '<p>2단계의 <b>상대방 생년월일시</b> 칸에 생년월일을 넣고(시간은 몰라도 됩니다) 다시 보면, 두 사람의 중심 성향·생활 궁합·오행·관계를 대조한 궁합 온도와 부딪히는 지점을 보여 드립니다.</p>'
        + '<button type="button" class="ask-btn" data-act="partner">상대방 생년월일시 넣으러 가기 ↑</button>'
        + '</div>';
    }
    return {
      html:
        '<div class="card-inner">'
        + '<div class="sec-title">내 연애 성향 · 관성 ' + g.관성 + ' · 식상 ' + g.식상 + '</div>'
        + '<p>' + myTxt + '</p>'
        + '<p class="small">사주에서 인연은 <b>관성(나를 책임지는 사람)</b>과 <b>식상(내가 표현하고 낳는 것)</b>으로 봅니다. 지금 내 사주는 관성 ' + g.관성 + '개, 식상 ' + g.식상 + '개로 ' + (loveIdx >= 5 ? '인연의 문이 넓게 열려 있는 편' : loveIdx >= 3 ? '인연은 있으나 시기를 타는 편' : '한 사람에게 깊게 가는 편') + '입니다.</p>'
        + '<p>' + relPara + '</p>'
        + partnerBlock
        + '</div>',
      extra: ''
    };
  }

  /* ---- ③ 자녀운 */
  function previewChild(r) {
    var g = r.sipGroups;
    var sik = g.식상, gwan = g.관성;
    var timeKnown = !r.hourUnknown;
    var verdict = sik >= 5 ? '자녀·양육의 기운이 두껍게 들어와 있는 사주' : sik >= 3 ? '자녀 인연이 있는 편, 시기를 타는 사주' : '자녀 인연이 얇아 시기와 노력이 중요한 사주';
    var flow = r.sip2027Name === '식신' || r.sip2027Name === '상관'
      ? '2027년 정미년의 기운(丁)이 내 사주에 <b>' + r.sip2027Name + '</b>으로 들어옵니다. 식상은 곧 자녀·출산의 기운이라, 2027년은 아이와 관련된 이야기가 실제로 움직이기 좋은 해입니다.'
      : '2027년 정미년의 기운(丁)이 내 사주에 <b>' + r.sip2027Name + '</b>으로 들어옵니다. 자녀의 기운(식상)을 직접 밀어 주는 해는 아니지만, ' + (gwan >= 4 ? '관성이 두터워 책임과 자리가 먼저 정리되는 해' : '기반을 다지는 해') + '로 읽습니다. 임신·출산은 2027년의 달 흐름과 내년에 들어오는 운을 함께 봐야 정확합니다.';
    return {
      html:
        '<div class="card-inner">'
        + '<div class="sec-title">' + verdict + '</div>'
        + '<p>자녀운은 <b>식상(내가 낳는 기운)</b>과 <b>시주(자녀궁)</b>로 봅니다. 내 사주는 식상 ' + sik + '개 · 관성 ' + gwan + '개' + (timeKnown ? '이고, 시주가 ' + r.pillars[3].gz + '로 채워져 있습니다.' : '이고, 태어난 시간을 몰라 시주(자녀궁)는 비워 두고 봤습니다.') + '</p>'
        + '<p>' + flow + '</p>'
        + '<div class="two">'
        + '<div><b>지금 보이는 흐름</b><p>' + (sik >= 4 ? '아이를 돌보고 키우는 일에 에너지가 자연스럽게 나가는 구성입니다. 낳는 것뿐 아니라 기르는 일에서 성취가 큽니다.' : '자녀와의 인연은 특정 시기에 몰려 나타나는 편입니다. 무리하게 시기를 앞당기기보다 몸의 리듬을 먼저 보세요.') + '</p></div>'
        + '<div><b>주의할 지점</b><p>' + (gwan >= 5 ? '관성이 많아 책임이 몸에 먼저 옵니다. 임신·출산을 준비한다면 일과 몸의 부담을 먼저 줄이세요.' : (sik >= 4 ? '식상이 강해 말과 표현이 앞서면 가족 사이에 오해가 생깁니다. 한 번 더 다듬어 말하세요.' : '자녀 인연이 얇게 나왔다고 조바심을 내기보다, 몸의 리듬과 시기를 먼저 살피세요. 급하게 결정한 일은 오래 부담이 됩니다.')) + '</p></div>'
        + '</div>'
        + '<div class="hookline">아이와의 인연은 식상과 시주로 보았습니다. 이 인연이 <b>어느 달에 열리고 어느 달에 몸을 쉬어 가야 하는지</b>가 시기를 가릅니다.</div>'
        + '</div>',
      extra: ''
    };
  }

  /* ---- ④ 이직·직장·사업 */
  function previewCareer(r) {
    var g = r.sipGroups;
    var yeokma = ['寅', '申', '巳', '亥'].filter(function (z) {
      return r.pillars.some(function (p) { return !p.unknown && p.zhi === z; });
    });
    var gwan = g.관성, jae = g.재성;
    var d = r.currentDaYun;
    var verdict = gwan >= 4 ? '조직·직책의 기운이 강한 사주' : jae >= 4 ? '돈을 직접 만드는 일에 강한 사주' : yeokma.length >= 2 ? '움직임이 많은 사주 — 한자리에 오래 있기 어려움' : '한 우물을 파는 힘이 있는 사주';
    var move = r.sip2027Name === '정관' || r.sip2027Name === '편관'
      ? '2027년 정미년의 기운(丁)이 <b>' + r.sip2027Name + '</b>으로 들어옵니다. 관성은 직장·직책·평가의 기운이라, 승진·이직·재취업처럼 <b>자리가 바뀌는 일</b>이 실제로 진행되기 좋은 해입니다.'
      : r.sip2027Name === '정재' || r.sip2027Name === '편재'
        ? '2027년 정미년의 기운(丁)이 <b>' + r.sip2027Name + '</b>으로 들어옵니다. 재성은 성과와 수입의 기운이라, 직장에서 <b>성과를 숫자로 남기는 일</b>이 유리합니다. 옮기는 것보다 조건을 올리는 협상이 이득입니다.'
        : '2027년 정미년의 기운(丁)이 <b>' + r.sip2027Name + '</b>으로 들어옵니다. ' + SAJU_TEXT.sip[r.sip2027Name].t;
    return {
      html:
        '<div class="card-inner">'
        + '<div class="sec-title">' + verdict + '</div>'
        + '<p>직업운은 <b>관성(직장·책임)</b>과 <b>재성(성과·돈)</b>, 그리고 <b>역마(寅申巳亥)</b>로 봅니다. 내 사주는 관성 ' + gwan + '개 · 재성 ' + jae + '개 · 역마 ' + yeokma.length + '개(' + (yeokma.join('·') || '없음') + ')입니다.</p>'
        + '<p>' + move + '</p>'
        + '<div class="two">'
        + '<div><b>지금 10년 큰 운의 방향</b><p>' + (d ? d.gz + ' 대운(' + d.shiShen + ') — ' + (d.shiShen === '정관' || d.shiShen === '편관' ? '조직 안에서 자리를 잡는 10년' : d.shiShen === '정재' || d.shiShen === '편재' ? '돈의 그릇을 키우는 10년' : d.shiShen === '정인' || d.shiShen === '편인' ? '배움과 자격으로 몸값을 올리는 10년' : '내 힘으로 판을 만드는 10년') : '대운 정보를 계산하지 못했습니다') + '</p></div>'
        + '<div><b>사업을 한다면</b><p>' + (jae >= 3 ? '재성이 있어 혼자 벌이는 장사보다, 물건과 사람을 연결하는 형태가 잘 맞습니다.' : '재성이 얇아 큰 자본을 넣는 사업은 위험합니다. 기술·서비스처럼 손과 시간으로 시작하는 쪽이 안전합니다.') + '</p></div>'
        + '</div>'
        + '<div class="hookline">직장·사업의 큰 방향은 위에서 보신 그대로입니다. 이 흐름 위에서 <b>어느 달에 움직이고 어느 달에 머물러야 하는지</b>가 한 해의 성과를 가릅니다.</div>'
        + '</div>',
      extra: ''
    };
  }

  /* ---- ⑤ 재물 */
  function previewWealth(r) {
    var g = r.sipGroups;
    var jeong = r.sipCount['정재'], pyeon = r.sipCount['편재'];
    var sik = g.식상;
    var verdict = g.재성 >= 4 ? '돈의 그릇이 큰 사주' : g.재성 >= 2 ? '돈이 드나드는 길이 있는 사주' : '돈을 지키는 힘으로 승부하는 사주';
    var flow = r.sip2027Name === '정재' || r.sip2027Name === '편재'
      ? '2027년 정미년의 기운(丁)이 <b>' + r.sip2027Name + '</b>으로 들어옵니다. 2027년 운이 재성으로 들어오면 <b>수입의 통로가 실제로 열리는 해</b>입니다. 다만 들어온 돈은 그 해에 관리해야 남습니다.'
      : '2027년 정미년의 기운(丁)이 <b>' + r.sip2027Name + '</b>으로 들어옵니다. ' + SAJU_TEXT.sip[r.sip2027Name].t;
    return {
      html:
        '<div class="card-inner">'
        + '<div class="sec-title">' + verdict + '</div>'
        + '<p>재물운은 <b>재성(정재·편재)</b>과 <b>식상(돈을 만드는 기술)</b>으로 봅니다. 내 사주는 정재 ' + jeong + '개 · 편재 ' + pyeon + '개 · 식상 ' + sik + '개입니다.</p>'
        + '<p>' + flow + '</p>'
        + '<div class="two">'
        + '<div><b>내 돈의 성격</b><p>' + (jeong + pyeon === 0
          ? '재성이 사주에 직접 보이지는 않아, <b>만든 것(식상)·전문성(인성)이 돈으로 바뀌는</b> 구조에 어울립니다. 돈 자체보다 그 돈을 만드는 수단에 집중하세요.'
          : (jeong > pyeon
            ? '정재가 ' + jeong + '개' + (pyeon ? ', 편재 ' + pyeon + '개보다 많아' : ' 있어') + ' 월급·계약처럼 <b>정해진 돈</b>이 어울립니다. 한 우물을 깊게 파면 그대로 쌓입니다.'
            : (pyeon > jeong
              ? '편재가 ' + pyeon + '개' + (jeong ? ', 정재 ' + jeong + '개보다 많아' : ' 있어') + ' <b>한 번에 크게 들어오는 돈</b>에 인연이 있습니다. 대신 관리하지 않으면 나가는 속도도 빠릅니다.'
              : '정재·편재가 ' + jeong + '개씩 고르게 있어 <b>정해진 수입과 한 번에 들어오는 돈</b>이 둘 다 있을 수 있습니다. 한쪽에 몰지 말고 두 길을 함께 두세요.'))) + '</p></div>'
        + '<div><b>새는 지점</b><p>' + (g.비겁 >= 4 ? '동료·사람의 기운(비겁)이 많아 사람과의 일에서 돈이 샙니다. 보증·동업·지인 대여는 조건을 문서로 남기세요.' : r.counts['수'] >= 4 ? '수가 많아 생각과 이동에서 지출이 늘어납니다. 고정지출을 먼저 고정하세요.' : '지출은 크지 않지만, 기회가 왔을 때 판단이 늦어 놓치는 쪽을 조심하세요.') + '</p></div>'
        + '</div>'
        + '<div class="hookline">돈의 그릇과 2027년 흐름은 위에서 보신 그대로입니다. 이 그릇에 <b>어느 달에 돈이 차고 어느 달에 새는지</b>가 한 해의 잔고를 좌우합니다.</div>'
        + '</div>',
      extra: ''
    };
  }

  /** 리포트 안내 문구 — 무료 풀이 다음 깊이를 전문가 어조로 잇는다.
   *  이름이 있으면 호칭을 붙이고, 없으면 익명 문구로 바꾼다. */
  function lockCopy(concern, name, hasPartner) {
    var c = metaFor(concern);
    var alone = c.key === 'love' && !hasPartner;
    var tpl = alone ? c.lockTitleAlone : c.lockTitle;
    var anon = alone ? c.lockTitleAloneAnon : c.lockTitleAnon;
    var next = alone ? c.lockNextAlone : c.lockNext;
    var title;
    if (tpl.indexOf('{name}') >= 0) title = name ? tpl.replace(/\{name\}/g, name) : (anon || tpl.replace(/\{name\}/g, '내'));
    else title = tpl;
    return { title: title, next: next };
  }

  /** 지금 서 있는 10년 큰 운 — 목차 문장에 방문자의 실제 계산값을 넣는다 */
  function daYunSummary(r) {
    var d = r.currentDaYun;
    if (!d) return '';
    var next = null;
    (r.daYun || []).forEach(function (x) {
      if (x.startYear > d.endYear && (!next || x.startYear < next.startYear)) next = x;
    });
    var s = '지금 서 있는 10년 큰 운 — ' + d.gz + ' 대운(' + d.startAge + '~' + d.endAge + '세, ' + d.startYear + '~' + d.endYear + '년)';
    if (next) s += ' · 다음 변곡점 ' + next.startYear + '년 ' + next.gz + ' 대운';
    return s;
  }

  function yeokmaCount(r) {
    return ['寅', '申', '巳', '亥'].filter(function (z) {
      return r.pillars.some(function (p) { return !p.unknown && p.zhi === z; });
    }).length;
  }

  /** 잠금 카드 목차 — 고민별 A4 22쪽 맞춤 감정서의 실제 구성 */
  function lockListFor(r, concern, partner) {
    return REPORT_TOC[metaFor(concern).key];
  }

  /** 무료 풀이의 hookline 바로 아래에 붙는 인라인 CTA (가격·쪽수 표기) */
  function inlineCtaHtml(r, concern, partner) {
    var c = metaFor(concern);
    var p = reportFor(c.key);
    return '<div class="cta-inline">'
      + '<a class="btn btn-gold" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" data-cta="inline">' + p.cta + '</a>'
      + '<p class="cta-inline-note">' + priceAnchor(c.key) + ' · 1회 결제, 자동결제 없음<br>결제 후 1~2일 안에 A4 22쪽 맞춤 PDF로 전달</p>'
      + '<p class="cta-sub">' + lightOfferHtml('inline-light') + '</p>'
      + '</div>';
  }

  function buildPreview(r, concern, partner) {
    var m = metaFor(concern);
    var head = {
      newyear: previewNewyear,
      love: function (r) { return previewLove(r, partner); },
      child: previewChild,
      career: previewCareer,
      wealth: previewWealth
    }[m.key](r);
    var summary = {
      newyear: (r.year2027.kw || []).join(' · '),
      love: partner ? '궁합 ' : '연애 성향 · 관성 ' + r.sipGroups.관성 + ' · 식상 ' + r.sipGroups.식상,
      child: '식상 ' + r.sipGroups.식상 + ' · 관성 ' + r.sipGroups.관성,
      career: '관성 ' + r.sipGroups.관성 + ' · 재성 ' + r.sipGroups.재성,
      wealth: '정재 ' + r.sipCount['정재'] + ' · 편재 ' + r.sipCount['편재']
    }[m.key];
    return { html: head.html + inlineCtaHtml(r, m.key, partner), summary: summary, concern: m, extra: head.extra || '',
      lock: lockCopy(m.key, r.name, !!partner) };
  }

  /* ---------------------------------------------------------------- 내보내기 */
  return {
    GAN: GAN, ZHI: ZHI, GAN_EL: GAN_EL, ZHI_EL: ZHI_EL, GAN_KOR: GAN_KOR, ZHI_KOR: ZHI_KOR,
    ZHI_ANIMAL: ZHI_ANIMAL, EL_COLOR: EL_COLOR, EL_KOR: EL_KOR, HIDE_GAN: HIDE_GAN,
    SAJU_TEXT: SAJU_TEXT, CONCERNS: CONCERNS, GROBLE_URL: GROBLE_URL, GROBLE_CTA: GROBLE_CTA, grobleUrl: grobleUrl,
    REPORT_URL: REPORT_URL, REPORT_CTA: REPORT_CTA, REPORT_BAR: REPORT_BAR, REPORT_TOC: REPORT_TOC, reportFor: reportFor, lightOfferHtml: lightOfferHtml, SUB_LEAD: SUB_LEAD,
    SIP_ORDER: SIP_ORDER, SIP_GROUP: SIP_GROUP, SIP_HANJA: SIP_HANJA,
    zhiRelations: zhiRelations, relationsWith2027: relationsWith2027, relationScore: relationScore,
    relationLabel: relationLabel, relationTone: relationTone,
    shiShen: shiShen, josa: josa, sajuCalc: sajuCalc, compat: compat, buildPreview: buildPreview, lockCopy: lockCopy,
    grobleCtaUrl: grobleCtaUrl, priceAnchor: priceAnchor, reportNote: reportNote,
    lockListFor: lockListFor, inlineCtaHtml: inlineCtaHtml, daYunSummary: daYunSummary, yeokmaCount: yeokmaCount,
    pillarTable: pillarTable, elBar: elBar, elLegend: elLegend, allZodiacTable: allZodiacTable, sipMiniBars: sipMiniBars,
    sipNames: sipNames, relBadges: relBadges, stars: stars, esc: esc, elChip: elChip
  };
});
