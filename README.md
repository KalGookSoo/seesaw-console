# Seesaw Console

React, TypeScript, Vite로 구성한 Seesaw 백오피스입니다.

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

콘솔의 기본 스타일 가이드는 [docs/style-guide.md](docs/style-guide.md)를 참고하세요. CMS API를 구독하는 다른 웹앱은 별도의 디자인을 적용할 수 있습니다. 인증과 관리 화면은 후속 작업입니다.

### 백오피스 API 주소

`VITE_API_BASE_URL`에 seesaw-api 컨텍스트 경로를 포함한 주소를 설정합니다. 설정하지 않은 로컬 환경에서는 `http://localhost:9000/seesaw-api`를 사용합니다. Vercel 배포에서는 실제 HTTPS API 주소를 빌드 환경변수로 설정하고, API의 `kr.me.seesaw.backoffice-allowed-origins`와 CORS에 콘솔 출처를 등록해야 합니다. 쿠키는 `Secure`, `HttpOnly`, `SameSite=None`으로 발급되므로 배포 브라우저의 교차 사이트 쿠키 정책을 확인해야 합니다.
