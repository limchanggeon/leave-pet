import { useEffect, useState } from 'react'
import { bubble, status } from './core'
import { useData } from './store'
import { Character } from './Character'

declare global {
  interface Window {
    pet?: { onDir: (cb: (dir: 1 | -1) => void) => void; openDashboard: () => void }
  }
}

/** 화면을 돌아다니는 펫. 창을 움직이는 일은 Electron 메인 프로세스가 하고, 여기선 그리기만 한다. */
export function Pet() {
  const { data, now } = useData()
  const [dir, setDir] = useState<1 | -1>(1)
  useEffect(() => window.pet?.onDir(setDir), [])
  const s = status(data.schedule, data.recs, now)

  return (
    <div className="pet" onDoubleClick={() => window.pet?.openDashboard()} title="두 번 누르면 대시보드">
      <div className={`pet__bubble is-${s.phase}`}>{bubble(s)}</div>
      <Character dir={dir} phase={s.phase} />
    </div>
  )
}
