; 업데이트할 때 예전 버전 삭제 프로그램이 실패해도 멈추지 않고 새 버전을 덮어 깐다.
; 0.5.0 까지 맥에서 만든 삭제 프로그램은 CRC 가 틀려 늘 실패한다(scripts/fix-uninstaller-crc.cjs).
!macro customUnInstallCheck
  ${if} $R0 != 0
    DetailPrint "Old uninstaller failed ($R0). Installing over it."
  ${endIf}
  ClearErrors
!macroend
