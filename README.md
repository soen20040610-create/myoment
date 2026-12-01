# myoment

반려묘 홈캠 앱 myoment의 MVP 프로토타입이에요. React + Vite로 만들었고, 아이폰 Safari에서 홈 화면에 추가해 앱처럼 쓰는 걸 기준으로 맞췄어요.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 앱 시작 페이지 (아이폰 전체화면·아이콘 설정 포함) |
| `src/main.js` | 화면을 React로 그려 주는 런타임, 화면 전환, 폰 크기 맞춤 |
| `src/screens.js` | 디자인 캔버스에서 만든 12개 화면(.dc.html) 원본 |
| `public/media/` | 화면에 쓰는 이미지·영상·폰트 |
| `public/manifest.webmanifest`, 아이콘 | 홈 화면 아이콘(물고기)과 앱 이름 |
| `public/sw.js` | 한 번 연 뒤 빨리 열리게 해 주는 캐시 |
| `vercel.json` | Vercel 캐시 설정 |

화면 주소는 `#/화면이름` 형식이에요. 예: `/#/Main`, `/#/Chat`, `/#/Saved`. 주소 없이 열면 스플래시부터 시작해요.

## 내 컴퓨터에서 실행

Node.js 20 이상이 필요해요.

```bash
npm install
npm run dev
```

터미널에 나오는 `Network:` 주소를 같은 와이파이에 있는 아이폰 Safari로 열면 폰에서 바로 볼 수 있어요.

## Vercel에 배포

**방법 A. GitHub로 연결 (추천: 수정할 때마다 자동 배포)**

1. GitHub에 새 저장소를 만들고 이 폴더를 올려요.
2. https://vercel.com/new 에서 그 저장소를 **Import**해요.
3. Framework Preset이 **Vite**로 잡혔는지 확인하고 **Deploy**를 눌러요. Build Command `npm run build`, Output Directory `dist`가 기본값이에요.
4. `https://프로젝트이름.vercel.app` 주소가 나와요.

**방법 B. 터미널에서 바로 배포**

```bash
npm install
npx vercel        # 처음엔 로그인하고 질문에 엔터로 답하면 미리보기 주소가 나와요
npx vercel --prod # 정식 주소로 배포
```

## 아이폰에 설치

1. Safari로 배포 주소를 열어요.
2. 아래쪽 **공유 버튼 → 홈 화면에 추가 → 추가**를 눌러요.
3. 홈 화면의 물고기 아이콘으로 열면 주소창 없이 전체화면으로 실행돼요. 이때 화면 위쪽의 9:41 상태바는 자동으로 숨고 아이폰의 진짜 상태바가 보여요.

## 화면 수정하기

화면 디자인은 `src/screens.js` 안의 각 `.dc.html` 원본에 들어 있어요. 디자인 캔버스에서 고친 뒤 새 `screens.js`로 바꿔 넣으면 돼요. 새 이미지는 `public/media/`에 넣고 화면 원본에서 `media/파일이름`으로 부르면 돼요.
