# codexProject

Hive Axyl JS SDK를 사용하는 로그인 데모입니다.

1. `npm ci`로 의존성을 설치합니다.
2. `npm run dev`를 실행해 로컬 주소를 엽니다.

기본 설정은 `dicorp.codexproject.web`을 사용합니다. 다른 앱을 사용하려면 `.env.example`을 `.env.local`로 복사하고 웹 App ID와 브라우저용 Client ID를 입력합니다.

아이디·비밀번호 로그인은 Hive Axyl Console의 설정에 따라 미등록 아이디로 계정을 생성할 수 있습니다. 신규 가입에 Grant Key가 필요한 설정에서는 기존 계정을 사용합니다. 비밀번호와 세션 토큰은 앱에서 저장하지 않습니다. 새로고침하면 다시 로그인합니다.

`npm run check`로 타입을 확인하고 `npm run build`로 배포용 파일을 생성합니다.

로그인 레시피는 [Hive Axyl JS 공식 예제 v1.1.0](https://github.com/com2usplatform/hiveaxyl-sdk-example-js/tree/v1.1.0)에서 가져왔습니다.
