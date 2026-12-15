; 설치·삭제 전에 켜져 있는 퇴근펫을 묻지 않고 끈다.
; 기본 동작은 못 끄면 'cannot be closed' 창을 띄우고 멈춘다.
!macro customCheckAppRunning
  Push $0
  nsExec::Exec `"$SYSDIR\taskkill.exe" /F /T /IM "${APP_EXECUTABLE_FILENAME}"`
  Pop $0
  Pop $0
  ; 끈 앱이 파일을 놓을 때까지
  Sleep 1000
!macroend

; 바탕화면 바로가기가 없으면 만든다. 기본 동작은 처음 설치할 때만 만들고
; 업데이트·재설치 때는 없어진 바로가기를 다시 만들지 않는다.
!macro customInstall
  ${ifNot} ${FileExists} "$newDesktopLink"
    CreateShortCut "$newDesktopLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    ClearErrors
    ; 알림이 퇴근펫 이름으로 뜨게 앱 ID 를 붙인다(electron/main.cjs 의 setAppUserModelId)
    WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
    System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
  ${endIf}
!macroend

; 이전 버전 삭제 프로그램이 실패하면(0.5.0 까지 맥에서 만든 삭제 프로그램은 CRC 가 틀려 늘 실패한다,
; scripts/fix-uninstaller-crc.cjs) 이전 앱 폴더를 직접 지우고 새로 깐다.
; 기록은 %APPDATA%\퇴근펫 에 있어 지워지지 않는다(electron/main.cjs 의 userData).
!macro customUnInstallCheck
  ; 지우는 건 퇴근펫 실행 파일이 든 설치 폴더일 때만
  ${if} $R0 != 0
  ${andIf} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    DetailPrint "Old uninstaller failed ($R0). Removing $INSTDIR."
    RMDir /r "$INSTDIR"
  ${endIf}
  ClearErrors
!macroend
