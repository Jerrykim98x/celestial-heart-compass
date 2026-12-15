# Celestial Heart Compass

프로젝트: AI 동양·서양 명리 통합 분석 서비스

한국어 기반의 프리미엄 사주 및 궁합 분석 웹사이트를 제작해 줘.

1. 서비스 목적

사주팔자, 자미두수, 서양 점성술 세 가지 체계를 활용하여 개인의 운세와 두 사람의 연애 궁합을 분석하는 서비스다.

주요 타깃은 연애, 궁합, 결혼, 재회에 관심이 많은 사용자다.

2. 디자인 방향

전체적으로 고급스럽고 신비로운 분위기

딥 네이비, 블랙, 아이보리, 앤티크 골드 컬러

동양의 전통 명리학과 서양의 천체학이 조화된 디자인

별자리, 천체, 오행, 전통 문양을 절제해서 사용

지나치게 화려하거나 촌스러운 디자인은 피할 것

모바일과 데스크톱 모두 반응형 지원

한국어 UI 사용

3. 메인 페이지

상단 메뉴:

홈

나의 사주

연애 궁합

운세 리포트

마이페이지

메인 카피:

"세 가지 운명의 언어로 읽는 당신의 이야기"

서브 카피:

"사주팔자, 자미두수, 서양 점성술.
서로 다른 세 가지 관점에서 당신과 인연을 깊이 있게 분석합니다."

주요 버튼:

나의 사주 분석하기

두 사람의 궁합 알아보기

하단에는 세 가지 분석 체계를 소개하는 섹션을 배치한다.

4. 출생정보 입력 페이지

다음 정보를 입력받는다.

이름 또는 닉네임

성별

생년월일

양력 / 음력

출생시간

출생시간 모름 선택

출생 도시

입력 완료 후 다음 화면으로 이동한다.

5. 궁합 입력 페이지

본인과 상대방의 출생정보를 각각 입력할 수 있도록 한다.

두 사람의 정보 입력 후 궁합 분석 요청 버튼을 제공한다.

6. 분석 결과 페이지

다음 섹션을 탭 형식으로 구성한다.

종합 분석

사주팔자

자미두수

서양 점성술

연애 궁합

미래의 관계 흐름

각 분석에는 제목, 요약, 세부 설명, 분석 근거 영역을 배치한다.

7. 개발 요구사항

React와 TypeScript 기반

재사용 가능한 컴포넌트 구조

반응형 레이아웃

페이지 간 이동 구현

입력 폼의 유효성 검사

임시 샘플 데이터로 결과 페이지 미리보기

향후 Supabase, OpenAI API, 별도의 사주 및 천문 계산 엔진을 연동할 수 있도록 구조화

중요: 현재 단계에서는 실제 운세 계산이나 AI 분석을 구현하지 않는다. 먼저 완성도 높은 화면 디자인과 페이지 이동이 가능한 프론트엔드 프로토타입을 제작한다.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d6273731-d1bc-5fc6-9478-cb1e87d8fc81).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
