#!/bin/sh
# 새 버전 올리기: package.json 의 "version" 을 올리고 커밋·푸시한 뒤 `pnpm release`.
# 윈도우 설치 파일·맥 dmg·안드로이드 apk 를 만들어 GitHub 릴리즈로 올린다.
# 올라가면 윈도우 앱은 스스로 업데이트하고, 맥·휴대폰은 대시보드에 '새 버전' 알림이 뜬다.
set -e
cd "$(dirname "$0")/.."
V=$(node -p "require('./package.json').version")

[ -z "$(git status --porcelain)" ] || { echo "커밋 안 된 변경이 있어요. 커밋부터 해 주세요."; exit 1; }
git push -q
gh release view "v$V" >/dev/null 2>&1 && { echo "v$V 는 이미 올라가 있어요. package.json 의 version 을 올려 주세요."; exit 1; }

rm -rf release
pnpm build
pnpm exec electron-builder --win --publish never
# 맥은 앱 이름을 영문으로 — 한글 앱 이름이면 맥에서 켜지자마자 죽는다(화면에 보이는 이름은 퇴근펫)
pnpm exec electron-builder --mac --publish never -c.productName=LeavePet

pnpm exec cap sync android
# shortcut: 이 컴퓨터의 디버그 키로 서명한다 — 다른 컴퓨터에서 빌드하면 키가 달라 휴대폰에 업데이트 설치가 안 된다(지우고 다시 깔면 기록이 사라짐). 배포를 넓히면 릴리즈 키를 만든다.
(cd android && JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home}" ./gradlew -q assembleDebug)
cp android/app/build/outputs/apk/debug/app-debug.apk "release/leave-pet-$V-android.apk"

# latest.yml·blockmap 은 윈도우 자동 업데이트가 읽는 파일이라 꼭 같이 올린다
gh release create "v$V" --title "퇴근펫 $V" --target "$(git rev-parse HEAD)" --generate-notes \
  release/latest.yml release/*.exe release/*.exe.blockmap release/*.dmg release/*.apk
