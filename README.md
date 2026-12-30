<p align="center">
  <img src="docs/hero.png" alt="화면 아래를 돌아다니며 말풍선으로 퇴근 시간을 알려주는 펫들" width="100%">
</p>

<h1 align="center">퇴근펫</h1>

<p align="center">
  화면 아래를 돌아다니며 퇴근까지 남은 시간을 알려주는 펫
</p>

<p align="center">
  <a href="https://limchanggeon.github.io/leave-pet/"><b>다운로드 페이지</b></a>
  &nbsp;·&nbsp; Windows &nbsp;·&nbsp; macOS &nbsp;·&nbsp; Android
</p>

---

## 다운로드

[최신 릴리즈](https://github.com/limchanggeon/leave-pet/releases/latest)에서 내 기기에 맞는 파일을 받습니다.

| 기기 | 파일 | 처음 열 때 |
|---|---|---|
| Windows | `leave-pet-…-win-x64.exe` | 'PC 보호' 창이 뜨면 **추가 정보 → 실행** |
| Mac (M1 이후) | `leave-pet-…-mac-arm64.dmg` | 막히면 **시스템 설정 → 개인정보 보호 및 보안 → 그래도 열기** |
| Mac (인텔) | `leave-pet-…-mac-x64.dmg` | 위와 같음 |
| Android | `leave-pet-…-android.apk` | '출처를 알 수 없는 앱' 설치를 허용 |

## 쓰는 법

<img src="docs/dashboard.png" alt="대시보드: 퇴근까지 남은 시간, 출근·퇴근 버튼, 캐릭터 고르기" width="320" align="right">

1. 출근하면 **출근** 버튼, 퇴근하면 **퇴근** 버튼을 누릅니다.
2. 정해둔 퇴근 시각까지 남은 시간을 펫이 말풍선으로 알려줍니다.
3. 기록이 **7일** 넘게 쌓이면 평소 실제 퇴근 시각(예: 18:04)에 맞춰 알려줍니다.

- 오늘 몇 시간 몇 분 근무했는지 보여줍니다.
- 월급을 넣으면 오늘 번 돈과 초당 버는 돈을 1초마다 보여줍니다(월급 ÷ 209시간 기준).
- 출근·퇴근 버튼을 제때 못 눌렀으면 '최근 기록'에서 시각을 고칠 수 있습니다.
- 점심시간을 정해 두거나 **점심** 버튼을 누르면 점심 시작과 끝을 알려줍니다.
- 펫을 콕 누르면 반응하고, 끌어서 옮길 수 있습니다.
- 펫을 두 번 누르면 대시보드가 열립니다.
- 끄려면 펫을 오른쪽 클릭하고 **종료**를 누릅니다.
- 기록은 기기 안에만 저장됩니다. PC와 휴대폰은 따로 기록합니다.

<br clear="right">

## 캐릭터

말랑 고양이, 시바 강아지, 솜 토끼, 삐약 병아리, 아기 펭귄, 별가루 요정, 식빵 고양이, 방울 용, 도토리 유령, 꼬마 시바 중에서 고르거나 내 그림을 올릴 수 있습니다.
표정은 상태에 따라 바뀝니다.

<p align="center">
  <img src="docs/faces.png" alt="시바 강아지 표정: 근무 중, 출근 전, 초과 근무, 퇴근, 콕 찌르면, 들어 올리면" width="100%">
</p>

## 업데이트

- **Windows**: 새 버전이 나오면 알아서 받아 설치하고 다시 켜집니다.
- **Mac**: 대시보드 맨 위 '새 버전' 알림의 **받기**를 누르면 앱이 직접 받아 설치 창을 엽니다.
- **Android**: 같은 알림을 누르면 새 apk 를 받습니다.
- 업데이트해도 기록은 그대로 남습니다. 앱을 지웠다가 다시 깔면 사라집니다.

---

## 개발

```bash
pnpm install
pnpm test        # 계산 로직 테스트
pnpm pc          # PC(Electron)로 실행: 펫 + 대시보드
pnpm dist:mac    # 맥 앱(dmg)
pnpm dist:win    # 윈도우 설치 파일(exe)
pnpm android     # 안드로이드(Capacitor) 동기화 후 Android Studio 로 빌드
```

### 새 버전 올리기

1. `package.json` 의 `"version"` 을 올리고(예: 0.2.0 → 0.3.0) 커밋합니다.
2. `pnpm release` — 윈도우 exe·맥 dmg·안드로이드 apk 를 만들어 GitHub 릴리즈로 올립니다.

맥은 애플 공증 서명이 없어 스스로 설치할 수 없으므로 알림만 띄웁니다.

## 라이선스

[GPL-3.0](LICENSE). 고쳐서 배포하면 그 코드도 GPL-3.0 으로 공개해야 합니다.
