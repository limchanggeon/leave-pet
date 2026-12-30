// 퇴근펫 데스크톱: 화면 아래를 돌아다니는 투명한 펫 창 + 대시보드 창
const { app, BrowserWindow, globalShortcut, ipcMain, Menu, powerMonitor, screen, shell } = require('electron')
const { autoUpdater } = require('electron-updater')
const path = require('node:path')

// 기록 폴더를 '퇴근펫'으로 고정한다. 맥 앱은 이름이 LeavePet 이라(한글 이름이면 맥에서 켜지자마자 죽는다) 고정하지 않으면 기록 폴더가 바뀐다
// --user-data-dir 를 주면(테스트) 그쪽을 쓴다
if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', path.join(app.getPath('appData'), '퇴근펫'))

// 한 번만 켠다. 켜진 채로 바로가기를 또 누르면 펫이 둘이 되고 설정도 한쪽만 바뀐다 — 대신 켜져 있는 쪽의 대시보드를 연다
if (!app.requestSingleInstanceLock()) app.exit()
app.on('second-instance', () => openDashboard())

const DEV = process.env.VITE_DEV_URL // 'npm run dev' 와 함께 띄울 때만
const BASE_W = 240
const BASE_H = 150
/** 펫 창 크기. 대시보드에서 펫 크기를 바꾸면 배율만큼 커진다 */
let PET_W = BASE_W
let PET_H = BASE_H
let pet = null
let dash = null
/** 잡혀 있거나 떨어지는 중에는 돌아다니지 않는다 */
let held = false
let falling = false
/** 떨어지는 중인 타이머. 다시 잡으면 멈춘다 */
let fall = 0
/** 잡은 순간 커서가 창의 어디에 있었나. 끄는 동안 이 자리를 지킨다 */
let grip = { x: 0, y: 0 }
/** 길게 눌러 재우면 깰 때까지 제자리에 있는다 */
let napping = false
/** 야근 중이면 화면 가운데로 와서 떼쓴다 */
let nagging = false

/** 펫 창 옮기기. 윈도우 화면 배율(125% 등)에선 위치만 바꾸면 창 크기가 조금씩 달라질 수 있어 크기도 함께 정한다 */
const place = (x, y) => pet.setBounds({ x, y, width: PET_W, height: PET_H })

function load(win, hash) {
  if (DEV) win.loadURL(`${DEV}#${hash}`)
  else win.loadFile(path.join(__dirname, '../dist/index.html'), { hash })
}

function openDashboard() {
  if (dash && !dash.isDestroyed()) {
    if (dash.isMinimized()) dash.restore()
    return dash.show(), dash.focus()
  }
  dash = new BrowserWindow({
    width: 520, height: 820, title: '퇴근펫', backgroundColor: '#111820', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
  })
  // 새 버전 받기 같은 바깥 링크는 브라우저로
  dash.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  load(dash, 'dash')
}

function createPet() {
  const area = screen.getPrimaryDisplay().workArea
  pet = new BrowserWindow({
    width: PET_W, height: PET_H,
    x: area.x + Math.round(area.width / 2), y: area.y + area.height - PET_H,
    transparent: true, frame: false, resizable: false, hasShadow: false,
    alwaysOnTop: true, skipTaskbar: true, focusable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
  })
  pet.setAlwaysOnTop(true, 'floating')
  pet.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  // 창은 투명한 네모라 그대로 두면 빈 곳도 클릭을 막는다 — 평소엔 통과시키고, 캐릭터 위에 마우스가 오면 받는다
  pet.setIgnoreMouseEvents(true, { forward: true })
  load(pet, 'pet')
  wander()
}

/**
 * 어슬렁거리기. 대개 가까운 곳까지 천천히 걷고, 가끔 멀리 종종걸음으로 간다.
 * 출발할 땐 속도를 붙이고 도착할 땐 늦춘다. 쉬는 시간도 들쭉날쭉(잠깐 두리번 / 넉넉히 쉬기).
 * 화면에는 걸음새를 보낸다: 0 쉬기, 1 걷기, 2 종종걸음.
 */
function wander() {
  let trip = null
  let restUntil = Date.now() + 2000 // 펫 화면이 다 뜬 뒤 출발 — 먼저 보낸 방향 신호가 묻히지 않게
  let dir = 1
  let gait = 0
  let fx = null // 소수점 위치 — 느린 걸음도 부드럽게 쌓이게
  const setGait = (g) => {
    if (g === gait) return
    gait = g
    pet.webContents.send('pet:walk', g)
  }
  setInterval(() => {
    if (!pet || pet.isDestroyed()) return
    const area = screen.getDisplayMatching(pet.getBounds()).workArea
    const [x, py] = pet.getPosition()
    const y = area.y + area.height - PET_H
    const now = Date.now()
    if (held || falling || napping) return (trip = null), (fx = null), (restUntil = now + 1500), setGait(0)
    const min = area.x
    const max = area.x + area.width - PET_W
    // 쉬는 중에도 늘 화면 안·바닥에 있게: 모니터를 빼거나 해상도·독 크기가 바뀌면 안으로 돌아온다
    const cx = Math.min(Math.max(x, min), max)
    // 1px 차이는 화면 배율 때문에 생기는 반올림이라 둔다
    if (cx !== x || Math.abs(py - y) > 1) {
      place(Math.round(cx), y)
      fx = cx
      if (trip) trip.target = Math.min(Math.max(trip.target, min), max)
    }
    if (now < restUntil) return setGait(0)
    if (fx === null || Math.abs(fx - cx) > 3) fx = cx // 끌어서 옮겼으면 그 자리부터
    if (!trip) {
      const mid = Math.round(area.x + (area.width - PET_W) / 2)
      if (nagging && Math.abs(fx - mid) < 2) return (restUntil = now + 3000), setGait(0)
      const far = nagging || Math.random() < 0.25
      const dist = (far ? 300 + Math.random() * 500 : 60 + Math.random() * 220) * (Math.random() < 0.5 ? -1 : 1)
      let target = fx + dist
      if (target < min || target > max) target = fx - dist // 벽에 막히면 반대쪽으로
      if (nagging) target = mid
      trip = { from: fx, target: Math.min(max, Math.max(min, target)), speed: far ? 3.2 : 1.1 + Math.random() * 1.2 }
      // 걸음마다 방향을 다시 알린다. 한 번이라도 놓치면 반대쪽을 본 채 걷는다(뒷걸음)
      dir = Math.sign(trip.target - fx) || dir
      pet.webContents.send('pet:dir', dir)
    }
    const left = trip.target - fx
    if (Math.abs(left) < 1) {
      trip = null
      restUntil = now + (Math.random() < 0.4 ? 1000 + Math.random() * 2000 : 5000 + Math.random() * 9000)
      return setGait(0)
    }
    // 처음 40px 동안 속도를 붙이고, 남은 40px 동안 늦춘다
    const ease = Math.min(1, 0.35 + Math.abs(fx - trip.from) / 40, 0.35 + Math.abs(left) / 40)
    const step = Math.sign(left) * Math.min(Math.abs(left), trip.speed * ease)
    setGait(trip.speed > 2.5 ? 2 : 1)
    if (Math.sign(step) !== dir) {
      dir = Math.sign(step)
      pet.webContents.send('pet:dir', dir)
    }
    fx += step
    place(Math.round(fx), y)
  }, 40)
}

ipcMain.on('pet:dashboard', openDashboard)
ipcMain.on('pet:nap', (_e, on) => (napping = !!on))
ipcMain.on('pet:nag', (_e, on) => (nagging = !!on))
// 펫 크기: 창을 배율만큼 키우고 바닥에 붙인다(그림은 화면 쪽 CSS zoom 이 키운다)
ipcMain.on('pet:size', (_e, f) => {
  if (!pet || pet.isDestroyed() || !(f >= 0.5 && f <= 2)) return
  const [x, y] = pet.getPosition()
  const [, h] = pet.getSize()
  PET_W = Math.round(BASE_W * f)
  PET_H = Math.round(BASE_H * f)
  pet.setBounds({ x, y: y + h - PET_H, width: PET_W, height: PET_H })
})
// PC 켤 때 자동 실행. 개발 중(electron .)엔 electron 자체가 등록되니 설치본에서만
ipcMain.on('app:autostart', (_e, on) => {
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!on })
})

/**
 * 맥: 새 버전 dmg 를 '다운로드' 폴더에 받아 바로 연다(설치 창). 우리 릴리즈 파일만 받는다.
 * 받는 동안 진행률을 대시보드에 보낸다.
 */
const RELEASES = 'https://github.com/limchanggeon/leave-pet/releases/download/'
ipcMain.on('update:get', (e, url) => {
  if (typeof url !== 'string' || !url.startsWith(RELEASES)) return
  const wc = e.sender
  wc.session.once('will-download', (_ev, item) => {
    item.setSavePath(path.join(app.getPath('downloads'), item.getFilename()))
    item.on('updated', () => {
      const total = item.getTotalBytes()
      if (total) wc.send('update:progress', item.getReceivedBytes() / total)
    })
    item.once('done', (_e, state) => {
      wc.send('update:progress', state === 'completed' ? 1 : -1)
      if (state === 'completed') shell.openPath(item.getSavePath())
    })
  })
  wc.downloadURL(url)
})
ipcMain.on('pet:hover', (_e, on) => {
  if (pet && !pet.isDestroyed() && !held) pet.setIgnoreMouseEvents(!on, { forward: true })
})

// 누른 순간: 걷기도 떨어지기도 멈추고 손에 붙는다
// x, y 는 누른 순간 커서의 창 안 위치. 여기서 커서를 다시 재면 PC 가 느릴 때 그 사이 움직인 만큼 벌어진다
ipcMain.on('pet:grab', (_e, x, y) => {
  if (!pet || pet.isDestroyed() || !Number.isFinite(x) || !Number.isFinite(y)) return
  clearInterval(fall)
  falling = false
  held = true
  grip = { x: Math.round(x), y: Math.round(y) }
})

// 끌지 않고 손을 뗌. 떨어지던 걸 눌렀으면 마저 떨어진다
ipcMain.on('pet:release', () => {
  held = false
  if (!pet || pet.isDestroyed()) return
  const area = screen.getDisplayMatching(pet.getBounds()).workArea
  if (pet.getPosition()[1] < area.y + area.height - PET_H - 1) drop(0, 0)
})

// 잡아서 끌기: 커서를 그대로 따라간다. 이동량을 더해 가면 화면 끝에서 막힌 만큼 커서와 벌어진다
ipcMain.on('pet:drag', () => {
  if (!held || !pet || pet.isDestroyed()) return
  const c = screen.getCursorScreenPoint()
  // 끌어도 화면(가장 가까운 모니터) 밖으로는 못 나간다. 모니터 사이로는 옮길 수 있다
  const nx = c.x - grip.x
  const ny = c.y - grip.y
  const b = screen.getDisplayNearestPoint({ x: nx + PET_W / 2, y: ny + PET_H / 2 }).bounds
  place(Math.min(Math.max(nx, b.x), b.x + b.width - PET_W), Math.min(Math.max(ny, b.y), b.y + b.height - PET_H))
})

// 놓으면 바닥(작업 영역 아래)까지 떨어지고, 닿으면 화면에 착지를 알린다.
// 세게 던졌으면(vx, vy: 놓는 순간 속도, 16ms 당 px) 날아가서 벽에 튕기고 바닥에서 통통 튄다
ipcMain.on('pet:drop', (_e, vx, vy) => drop(vx, vy))
function drop(vx0, vy0) {
  if (!pet || pet.isDestroyed()) return
  clearInterval(fall)
  const speed = (n) => (Number.isFinite(n) ? Math.max(-60, Math.min(60, n)) : 0)
  let vx = speed(vx0)
  let v = speed(vy0)
  const thrown = vx !== 0 || v !== 0
  let bounces = 0
  held = false
  falling = true
  fall = setInterval(() => {
    if (pet.isDestroyed()) return clearInterval(fall) // 떨어지는 중에 앱이 꺼졌다
    const area = screen.getDisplayMatching(pet.getBounds()).workArea
    const floor = area.y + area.height - PET_H
    const right = area.x + area.width - PET_W
    const [x, y] = pet.getPosition()
    v += 1.6
    let nx = x + vx
    if (nx < area.x || nx > right) {
      nx = Math.min(Math.max(nx, area.x), right)
      vx = -vx * 0.6
    }
    let ny = Math.min(floor, y + v)
    if (ny < area.y) (ny = area.y), (v = 0)
    place(Math.round(nx), Math.round(ny))
    if (ny < floor) return
    if (thrown && v > 8 && bounces < 3) {
      v = -v * 0.45
      vx *= 0.7
      bounces++
      return
    }
    clearInterval(fall)
    falling = false
    pet.webContents.send('pet:landed')
  }, 16)
}

app.whenReady().then(() => {
  // 윈도우는 설치 바로가기와 같은 앱 ID 가 있어야 알림이 뜬다(package.json build.appId)
  if (process.platform === 'win32') app.setAppUserModelId('kr.leavepet.app')
  createPet()
  openDashboard()
  // 펫을 오른쪽 클릭하면 메뉴 — 창 테두리가 없으니 여기서 끈다
  pet.webContents.on('context-menu', () =>
    Menu.buildFromTemplate([
      { label: '대시보드 열기', click: openDashboard },
      { label: '집중 타이머 25분 (켜기/끄기)', click: () => pet.webContents.send('pet:focus') },
      { type: 'separator' },
      { label: '퇴근펫 종료', click: () => app.quit() },
    ]).popup(),
  )
  app.on('activate', openDashboard)
  // 어디서든 출근·퇴근. 엑셀(Ctrl+Shift+L)·IDE 단축키와 겹치지 않게 네 키 조합
  globalShortcut.register('CommandOrControl+Alt+Shift+L', () => pet.webContents.send('pet:punch'))
  // 잠자기에서 깨거나 잠금을 풀면 자동 출근을 다시 확인한다(밤새 켜 두는 사람)
  const wake = () => pet && !pet.isDestroyed() && pet.webContents.send('pet:wake')
  powerMonitor.on('resume', wake)
  powerMonitor.on('unlock-screen', wake)
  autoUpdate()
})
app.on('will-quit', () => globalShortcut.unregisterAll())

/**
 * 윈도우: GitHub 릴리즈에 새 버전이 올라오면 받아서 조용히 설치하고 다시 켠다.
 * 기록은 앱 밖(사용자 데이터 폴더)에 있어 설치해도 남는다.
 * shortcut: 맥은 애플 공증 서명이 있어야 스스로 설치할 수 있다 — 지금은 대시보드가 새 버전을 알려준다. 개발자 계정이 생기면 여기서 맥도 켠다.
 */
function autoUpdate() {
  if (!app.isPackaged || process.platform !== 'win32') return
  autoUpdater.on('update-downloaded', () => autoUpdater.quitAndInstall(true, true))
  autoUpdater.on('error', () => {}) // 오프라인 등: 다음 확인 때 다시
  const check = () => autoUpdater.checkForUpdates().catch(() => {})
  check()
  setInterval(check, 6 * 60 * 60 * 1000)
}

// 대시보드를 닫아도 펫은 남는다. 끝내려면 펫 오른쪽 클릭 → 종료
app.on('window-all-closed', () => {})
