# 무료 사주 페이지 (2027 정미년)

생년월일시를 넣으면 **여덟 글자·십신·오행·강약·용신·대운**, 그리고 **2027 정미년 세운**을 무료로 보여 주고,
선택한 고민(5가지)에 맞춰 무료 풀이 섹션과 리포트 안내를 바꾸는 정적 웹페이지입니다. 서버·가입·개인정보 수집이 없습니다.

- 공개 주소: https://lkjpoiu97-creator.github.io/today-saju/
- 판매 페이지: https://kmong.com/@오늘의노트

## 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 화면(고민 선택 → 입력 → 결과 → CTA) |
| `saju_core.js` | 계산·문구 코어(브라우저와 Node 공용). 만세력 위에서 십신·오행·강약·용신·대운·12띠 관계·궁합·카테고리별 무료 풀이 HTML 생성 |
| `lunar.js` | 만세력 라이브러리(lunar-javascript 1.7.4, MIT) |
| `LICENSE-lunar.txt` | 라이브러리 라이선스 |

## 고민 카테고리와 결과

| 키 | 카테고리 | 무료로 보여 주는 것 |
|---|---|---|
| `newyear` | 2027 신년운세·총운 | 띠 관계·세운 십신·대운 방향·키워드 3·상/하반기 |
| `love` | 연애·결혼·궁합 | 내 연애 원형, (상대 입력 시) 일간·일지·오행·십신 궁합 온도 |
| `child` | 자녀운·임신·출산운 | 식상·관성 지표, 시주, 2027 자녀운 흐름 |
| `career` | 이직·직장·사업운 | 관성·재성·역마 지표, 2027 이직·사업 방향 |
| `wealth` | 재물·투자·금전운 | 정재·편재·식상 구조, 2027 돈의 흐름 |

모든 카테고리 끝에 **“같은 기운이라도 어느 달에 기회가 열리고 어느 달을 건너뛰어야 하는지는 월별 세운·대운이 겹치는 자리에서 갈립니다”**처럼
다음 깊이를 자연스럽게 잇는 문구와 카테고리별 리포트 목차가 붙고, CTA는 `KMONG_URLS`의 해당 상품으로 연결됩니다.
(‘맛보기’ 같은 끊고 파는 표현은 쓰지 않습니다.)

## 크몽 상품 URL

`saju_core.js`의 `KMONG_URLS`가 CTA 목적지입니다. 상품 심사가 끝나면 각 상품 주소
(`https://kmong.com/gig/상품번호`)로 값만 바꾸면 됩니다. 승인 전에는 판매자 프로필
(`https://kmong.com/@오늘의노트`)로 연결됩니다.

```js
var KMONG_PROFILE_URL = 'https://kmong.com/@%EC%98%A4%EB%8A%98%EC%9D%98%EB%85%B8%ED%8A%B8';
var KMONG_URLS = {
  newyear: KMONG_PROFILE_URL,
  love:    KMONG_PROFILE_URL,
  child:   KMONG_PROFILE_URL,
  career:  KMONG_PROFILE_URL,
  wealth:  KMONG_PROFILE_URL
};
```

## 배포

GitHub Pages(`main` 브랜치 루트)에 그대로 올라가 있습니다. `index.html`·`saju_core.js`·`lunar.js`·
`LICENSE-lunar.txt` 4개를 같은 폴더에 두면 어디서든 동작합니다(Netlify Drop 등도 가능).
`lunar.js`를 못 불러오면 CDN에서 자동으로 다시 받습니다.

## 계산 기준

- 한국 표준시, 절기(입춘) 기준 연주, 진태양시 보정 없음
- 시간 모름 → 시주를 빼고 6글자로 계산(결과에 표시)
- 강약은 월지·일지·천간·지지 가중치 합산(억부), 용신은 그 요약
- 결과는 문화·오락 콘텐츠이며 의료·법률·투자 판단을 대신하지 않습니다
