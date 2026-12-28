# 4back-FE

에코노베이션 배포 플랫폼의 React + Next.js 프론트엔드입니다. JavaScript와 App Router를 사용합니다.

## 로컬 개발

Node.js 24 권장. 이 파일과 package.json이 있는 폴더에서 실행합니다.

```powershell
npm.cmd ci
npm.cmd run dev
```

브라우저에서 http://127.0.0.1:3000 을 엽니다. 프론트엔드만 확인하려면 Spring Boot 없이 http://127.0.0.1:3000/health 에서 {"status":"UP"} 응답을 확인할 수 있습니다.

- 실제 프로젝트를 보려면 프로젝트 등록 기능이 있는 Spring Boot 서버를 먼저 실행합니다. Actuator만 있는 테스트 서버에는 프로젝트 API가 없습니다.
- 기본 백엔드 주소는 http://127.0.0.1:8080 입니다. 주소를 변경하려면 .env.example을 .env.local로 복사하고 BACKEND_URL에 서버 주소만 지정한 뒤 재실행합니다. /api는 붙이지 않습니다.
- 브라우저는 같은 출처의 /api/projects로 요청합니다. Next.js가 Spring Boot로 목록 조회(GET), 등록(POST), 상세 조회(GET /api/projects/{id})만 전달합니다. 등록 요청은 repoUrl 하나를 보내며, 응답 필드는 id, githubRepoId, repoUrl, createdAt입니다. 목록은 배열, 오류 메시지는 message 형식입니다.
- 저장소 소속 검증과 DB 저장은 백엔드가 담당합니다. 사용자 로그인과 권한 제어는 연결 전입니다.

## 서버 없는 회의 시연

실행 중인 개발 서버를 Ctrl+C로 종료하고 `npm.cmd run demo`를 실행합니다. 주소는 동일하며 '데모 모드' 표시를 확인하세요.

https://github.com/JNU-econovation/team-demo.git 입력 → 사양과 포트 선택 → 애플리케이션 생성 → main push 시뮬레이션 → 로그와 예시 URL 확인. 예시 데이터는 새로고침하면 초기화됩니다. 실제 GitHub 검증, 자원 할당, 빌드, 배포는 일어나지 않습니다.

## 빌드와 Docker

```powershell
npm.cmd run build
docker build --platform linux/amd64 -t 4back-fe:local .
docker run --rm -p 127.0.0.1:3000:3000 -e BACKEND_URL=http://host.docker.internal:8080 4back-fe:local
```

Docker Desktop에서 호스트의 8080 포트에 백엔드가 있을 때의 예시입니다. 두 컨테이너가 같은 Compose 네트워크에 있고 백엔드 서비스명이 backend라면 BACKEND_URL=http://backend:8080 으로 주입합니다. Kubernetes에서는 Spring Boot Service의 주소와 서비스 포트를 사용하세요. Dockerfile은 standalone 출력물을 실행하며, 로그는 표준 출력과 표준 오류로 보냅니다.

## 파일 위치

- src/app/page.jsx, src/app/layout.jsx — 첫 화면과 공통 레이아웃
- src/components/Dashboard.jsx — 등록, 검색, 목록, 상세 및 시연 화면
- src/lib/api.js — 브라우저 API 호출, 시연 데이터
- src/app/api/projects, src/lib/backend.js — Next.js 서버에서 Spring Boot API로 요청 전달
- src/app/health/route.js — 프론트엔드 상태 확인
