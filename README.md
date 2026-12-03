# 퇴근펫

화면을 돌아다니며 퇴근까지 남은 시간을 말풍선으로 알려주는 데스크톱 펫과, 출퇴근 기록 대시보드.

- 대시보드에서 **출근 / 퇴근** 버튼을 누르고, 정해둔 출퇴근 시각을 설정한다.
- 기록이 **7일 이상** 쌓이면 정해둔 시각 대신 최근 평균 퇴근 시각(예: 18:03)을 기준으로 남은 시간을 계산한다.
- 기록은 기기 안(localStorage)에만 저장한다. PC와 휴대폰은 각자 따로 기록한다.
- 캐릭터(`src/Character.tsx`)는 임시 그림이다.

## 실행

```bash
pnpm install
pnpm test        # 계산 로직 테스트
pnpm pc          # PC(Electron)로 실행: 펫 + 대시보드
pnpm dist:mac    # 맥 앱(dmg)
pnpm dist:win    # 윈도우 exe(portable)
pnpm android     # 안드로이드(Capacitor) 동기화 후 Android Studio 로 빌드
```

펫을 두 번 누르면 대시보드가 열리고, 오른쪽 클릭하면 종료 메뉴가 나온다.
