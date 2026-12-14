// electron-builder 의 win.signtoolOptions.sign 훅. 인증서 서명은 하지 않고, NSIS 삭제 프로그램의 CRC 만 바로잡는다.
// 맥에서 빌드하면 electron-builder 가 설치 파일을 뜯어 삭제 프로그램을 조립하는데(UninstallerReader) 아이콘을 바꿔 넣지 않아
// CRC 가 틀린다. 그대로 두면 다음 업데이트 때 'Installer integrity check has failed' → 'cannot be closed' 로 멈춘다.
const fs = require('node:fs')
const zlib = require('node:zlib')

function fixCrc(file) {
  const b = fs.readFileSync(file)
  let fh = -1
  for (let p = 0; p + 28 <= b.length; p += 512)
    if (b.readUInt32LE(p + 4) === 0xdeadbeef && b.toString('latin1', p + 8, p + 20) === 'NullsoftInst') {
      fh = p
      break
    }
  if (fh < 0) throw new Error(`NSIS 헤더를 못 찾음: ${file}`)
  const end = fh + b.readUInt32LE(fh + 24) - 4
  if (end + 4 !== b.length) throw new Error(`NSIS 길이가 파일과 다름: ${file}`)
  // NSIS 는 서명 때 바뀌는 앞 512바이트를 빼고 CRC 를 잰다
  b.writeUInt32LE(zlib.crc32(b.subarray(512, end)), end)
  fs.writeFileSync(file, b)
}

module.exports = async ({ path }) => {
  if (path.endsWith('__uninstaller.exe')) fixCrc(path)
}
module.exports.fixCrc = fixCrc
