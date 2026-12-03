// 퇴근펫 데스크톱: 화면 아래를 돌아다니는 투명한 펫 창 + 대시보드 창
const { app, BrowserWindow, ipcMain, Menu, screen } = require('electron')
const path = require('node:path')

const DEV = process.env.VITE_DEV_URL // 'npm run dev' 와 함께 띄울 때만
const PET_W = 240
const PET_H = 150
let pet = null
let dash = null
/** 잡혀 있거나 떨어지는 중에는 돌아다니지 않는다 */
let held = false
let falling = false

function load(win, hash) {
  if (DEV) win.loadURL(`${DEV}#${hash}`)
  else win.loadFile(path.join(__dirname, '../dist/index.html'), { hash })
}

function openDashboard() {
  if (dash && !dash.isDestroyed()) return dash.show(), dash.focus()
  dash = new BrowserWindow({ width: 520, height: 820, title: '퇴근펫', backgroundColor: '#111820', autoHideMenuBar: true })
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
  load(pet, 'pet')
  wander()
}

/** 목표 지점을 골라 천천히 걷고, 가끔 멈춰 쉰다 */
function wander() {
  let target = null
  let restUntil = 0
  let dir = 1
  let walking = false
  const setWalking = (w) => {
    if (w === walking) return
    walking = w
    pet.webContents.send('pet:walk', w)
  }
  setInterval(() => {
    if (!pet || pet.isDestroyed()) return
    const area = screen.getDisplayMatching(pet.getBounds()).workArea
    const [x] = pet.getPosition()
    const y = area.y + area.height - PET_H
    const now = Date.now()
    if (held || falling) return setWalking(false), (restUntil = now + 1500)
    if (now < restUntil) return setWalking(false)
    if (target === null) target = area.x + Math.random() * (area.width - PET_W)
    const step = Math.sign(target - x) * 2
    if (Math.abs(target - x) <= 2) {
      target = null
      // 한 번 쉬면 넉넉히 쉰다 — 쉬는 동안 기지개·콩 뛰기 같은 동작을 보여줄 틈
      restUntil = now + 4000 + Math.random() * 9000
      return setWalking(false)
    }
    setWalking(true)
    if (Math.sign(step) !== dir) {
      dir = Math.sign(step)
      pet.webContents.send('pet:dir', dir)
    }
    pet.setPosition(Math.round(x + step), y)
  }, 40)
}

ipcMain.on('pet:dashboard', openDashboard)

// 잡아서 끌기: 화면이 보낸 이동량만큼 창을 옮긴다
ipcMain.on('pet:drag', (_e, dx, dy) => {
  if (!pet || pet.isDestroyed()) return
  held = true
  const [x, y] = pet.getPosition()
  pet.setPosition(Math.round(x + dx), Math.round(y + dy))
})

// 놓으면 바닥(작업 영역 아래)까지 떨어지고, 닿으면 화면에 착지를 알린다
ipcMain.on('pet:drop', () => {
  if (!pet || pet.isDestroyed()) return
  held = false
  falling = true
  let v = 0
  const fall = setInterval(() => {
    const area = screen.getDisplayMatching(pet.getBounds()).workArea
    const floor = area.y + area.height - PET_H
    const [x, y] = pet.getPosition()
    v += 1.6
    const ny = Math.min(floor, y + v)
    const nx = Math.min(Math.max(x, area.x), area.x + area.width - PET_W)
    pet.setPosition(Math.round(nx), Math.round(ny))
    if (ny >= floor) {
      clearInterval(fall)
      falling = false
      pet.webContents.send('pet:landed')
    }
  }, 16)
})

app.whenReady().then(() => {
  createPet()
  openDashboard()
  // 펫을 오른쪽 클릭하면 메뉴 — 창 테두리가 없으니 여기서 끈다
  pet.webContents.on('context-menu', () =>
    Menu.buildFromTemplate([
      { label: '대시보드 열기', click: openDashboard },
      { type: 'separator' },
      { label: '퇴근펫 종료', click: () => app.quit() },
    ]).popup(),
  )
  app.on('activate', openDashboard)
})

// 대시보드를 닫아도 펫은 남는다. 끝내려면 펫 오른쪽 클릭 → 종료
app.on('window-all-closed', () => {})
