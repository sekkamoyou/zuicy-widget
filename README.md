# zuicy

한국어 | [English](README.en.md)

[Cider](https://cider.sh)에서 재생 중인 곡을 OBS에 띄워 주는 Now Playing 위젯입니다.

- 앨범아트 색에 맞춘 자동 테마
- 앨범아트 / 아티스트 사진 / 단색 배경
- Cider 재생 API v1, v2 지원
- 빌드 없이 OBS 브라우저 소스에 추가

## 사용법

### 1. Cider 설정

**Settings → Connectivity**에서 RPC/API와 WebSocket을 켜세요. 인증을 사용하는 경우 같은 화면의 **API Tokens**에서 앱 토큰을 발급하세요. 위젯에는 **Playback**, 대시보드의 다음 곡 목록에는 **Queue** 권한이 필요합니다.

### 2. ZIP 선택 및 설치

| 환경 | ZIP | 설치 |
| --- | --- | --- |
| Cider 4 · v2 | `zuicy-widget-cider-<버전>.zip` | 릴리스의 `cider://install-plugin` 주소를 열고 Cider에서 승인한 뒤 **설정 → 확장 기능**에서 Zuicy를 활성화하세요. |
| 기존 Cider · v1 | `zuicy-widget-<버전>.zip` | 새 폴더에 압축을 풀고 OBS 브라우저 소스의 **로컬 파일**에서 새 `index.html`을 선택하세요. 기존 로컬 설정 파일과 `artist-images/`는 새 폴더로 옮기세요. |

[최신 릴리스에서 ZIP과 Cider 설치 주소 보기](https://github.com/sekkamoyou/zuicy-widget/releases/latest)

수동 설치가 필요한 경우 플러그인 ZIP을 [Cider 앱 데이터 폴더](https://taproom.cider.sh/faq?article=app-data-location)의 `plugins/io.github.sekkamoyou.zuicy`에 풉니다. `plugin.yml`과 `dashboard.html`이 그 폴더 바로 아래에 있어야 합니다. 토큰이 들어 있는 예전 설정은 Cider가 제공하는 폴더에 복사하지 마세요.

### 3. Cider 4 위젯을 OBS에 추가

1. OBS에서 **브라우저 소스**를 추가하고 **로컬 파일**을 끈 다음 크기를 **460 × 120**으로 설정하세요.
2. URL에 `http://127.0.0.1:10767/plugins/io.github.sekkamoyou.zuicy/index.html`을 넣으세요. Cider의 포트를 바꿨다면 주소에도 같은 포트를 사용하세요.
3. 인증을 쓰는 경우 URL 끝에 `?setup=1`을 붙이고 소스의 **상호작용**에서 앱 토큰을 입력해 저장하세요. 저장 후 `?setup=1`을 지우세요. 토큰을 지우려면 입력란을 비우고 저장하면 됩니다.

위젯은 재생 중에 표시됩니다. 일시정지하면 2초 뒤에, Cider 연결이 끊기면 바로 사라집니다.

### 4. 대시보드와 업데이트

Cider의 **··· → 플러그인 → Zuicy 대시보드 열기**를 누르면 시스템 기본 브라우저가 열립니다. 직접 열 주소는 `http://127.0.0.1:10767/plugins/io.github.sekkamoyou.zuicy/dashboard.html`입니다. 앱 토큰은 대시보드와 OBS에 각각 입력하세요. 대시보드의 토큰과 백업은 브라우저 프로필과 주소(호스트·포트)별로 저장됩니다.

대시보드에서 **위젯 폴더 연결**을 누르고 설치 폴더에 쓰기 권한을 허용하면 디자인 변경이 OBS에 반영됩니다. 폴더 연결을 지원하지 않는 브라우저에서는 **설정 파일 다운로드**로 받은 두 파일을 `index.html` 옆에 넣으세요.

- **이전 위젯 폴더에서 가져오기** · 기존 위젯 폴더를 선택해 디자인과 아티스트 사진·별칭을 옮기세요. 토큰은 가져오지 않습니다. JPG, PNG, WebP, GIF, AVIF, BMP, ICO를 지원합니다.
- **업데이트 후 복원** · Cider 설치기는 플러그인 폴더를 교체합니다. 업데이트 전에 연결된 대시보드에서 자동 백업 상태를 확인하고, 업데이트 후 같은 주소와 브라우저 프로필에서 **이전 설정 복원**을 누르세요. 이전 버전에 백업 기능이 없다면 업데이트 전에 위젯 폴더를 복사해 두고, 업데이트 후 그 복사본에서 가져오세요.

가져오기와 복원은 이름이 겹치는 이미지와 설정을 덮어씁니다. 사이트 데이터를 지우면 브라우저에 저장된 백업도 삭제됩니다.

## 설정

아래는 `widget-config.js`의 기본 설정입니다.

```js
window.__zuicyConfig = { "bg": "art", "font": "" };
```

| 키 | 기본값 | 설명 |
|---|---|---|
| `bg` | `art` | `art` 앨범아트, `artist` 아티스트 사진, `accent` 단색 |
| `font` | | OBS PC에 설치된 폰트 이름 |
| `debug` | `false` | 위젯 하단에 진단 정보 표시 (URL에서는 `debug=1`) |

`bg`, `font`를 URL 파라미터(예: `index.html?bg=artist`)로 지정하면 파일 설정보다 우선합니다. Cider 내장 서버에서 열면 현재 주소로 API에 연결합니다. 기존 로컬 파일이나 별도 호스트에서 사용하던 설치는 `host`, `token` 설정을 계속 읽습니다.

`widget-config.json`은 같은 내용의 JSON 버전입니다. http로 띄웠는데 JS 파일이 없을 때만 읽습니다.

## 아티스트 사진

`bg`를 `artist`로 두면 위젯 폴더의 `artist-images/`에서 사진을 먼저 찾고, 없으면 Deezer에서 검색합니다.

대시보드에서 위젯 폴더를 연결하면 재생했던 아티스트 목록이 나옵니다. 항목을 펼치면 Deezer에서 사진을 저장하거나 파일·URL로 교체하는 버튼이 있습니다. 같은 아티스트가 다른 이름으로 나올 때는(한글/영문 표기 등) **다른 이름에도 적용**에 추가해 주세요.

<details>
<summary>직접 넣기</summary>

파일명은 아티스트명을 소문자로 바꾸고, 악센트를 빼고(é → e), 기호와 공백을 `-`로 바꾼 이름입니다. 예를 들어 `Daft Punk`는 `artist-images/daft-punk.jpg`가 됩니다.

별칭은 `artist-images/index.js`에 적습니다. http에서는 같은 내용의 `index.json`도 읽습니다.

```js
window.__zuicyArtistImages = {
  "images": { "daft punk": "daft-punk.jpg" },
  "aliases": { "다프트 펑크": "daft punk" }
};
```

</details>

## 안 될 때

- 위젯이 안 보이면 곡이 재생 중인지 확인하세요. OBS에서 `?setup=1`로 앱 토큰과 **Playback** 권한을 확인할 수 있습니다. 대시보드의 연결 상태는 대시보드에 입력한 토큰으로 확인합니다.
- 설정이 반영되지 않으면 `index.html`과 같은 폴더에 `widget-config.js`가 있는지 확인해 주세요.
- 그래도 원인을 모르겠다면 설정에 `"debug": true`를 넣어 보세요. 위젯 하단에 설정을 어디서 읽었는지, 아티스트 사진을 어디서 가져왔는지, API 버전과 소켓 연결 상태가 표시됩니다.

## 알려진 문제

- 위젯 크기는 460 × 120으로 고정되어 있습니다.

## 확인한 환경

- macOS에서 Cider 4.0.40의 플러그인 설치, OBS와 대시보드의 v2 연결, Cider 메뉴에서 기본 브라우저로 대시보드 열기를 확인했습니다.
- 기존 v1 폴백은 모의 API로 확인했습니다. Windows에서 Cider 4 플러그인 메뉴와 OBS 연결은 실기 확인 전입니다.

## 개발

Cider 없이 테스트하려면 모의 서버를 띄우면 됩니다.

```sh
cd tools && npm install && npm run mock   # localhost:10767
python3 -m http.server 8080               # 다른 터미널에서, 프로젝트 루트 기준
```

`http://localhost:8080/index.html?debug=1`과 `http://localhost:8080/dashboard.html`을 엽니다. 모의 서버는 Cider v1 API를 재현하고 8초마다 곡을 바꿉니다. OBS 로컬 파일 모드를 확인하려면 `index.html`을 브라우저에서 파일로도 엽니다.

OBS와 대시보드는 `assets/css/`의 CSS를 직접 읽습니다. SCSS를 수정했다면 아래 명령으로 CSS를 다시 생성합니다.

```sh
sass --no-source-map assets/sass/style.scss assets/css/style.css    # 대시보드
sass --no-source-map assets/sass/widget.scss assets/css/widget.css  # 위젯
```

일반 ZIP과 Cider 플러그인 ZIP을 함께 만듭니다. 아래 버전은 명령의 예시입니다.

```sh
python3 tools/package-release.py 0.1.2 --output ../zuicy-release
```

두 ZIP은 초기 디자인 설정으로 생성됩니다. 개인 설정과 아티스트 사진은 사용 환경에서 따로 옮깁니다.

## 라이선스

[MIT](LICENSE) 라이선스로 배포합니다. 포함된 외부 파일은 각각의 라이선스를 따릅니다.

- socket.io 클라이언트: MIT
- destyle.css: MIT
- Pretendard JP: SIL OFL 1.1 ([assets/fonts/LICENSE.txt](assets/fonts/LICENSE.txt))
