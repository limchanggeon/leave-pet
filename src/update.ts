import { useEffect, useState } from 'react'

const LATEST = 'https://api.github.com/repos/limchanggeon/leave-pet/releases/latest'
export const VERSION = __APP_VERSION__

/** 'v0.3.0' 이 '0.2.0' 보다 새 버전인가 */
export function isNewer(tag: string, current: string): boolean {
  const a = tag.replace(/^v/, '').split('.').map(Number)
  const b = current.split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0)
  return false
}

export interface Update {
  version: string
  /** 휴대폰은 apk, 맥은 내 칩에 맞는 dmg, 그 밖엔 릴리즈 화면 */
  url: string
  /** 앱이 직접 받아 열 수 있는 파일인가(맥 dmg) */
  direct: boolean
}

/**
 * GitHub 에 새 버전이 올라왔는지. 맥·휴대폰용 — 윈도우는 앱이 알아서 설치한다(electron/main.cjs).
 * 확인 못 하면(오프라인 등) 조용히 null.
 */
export function useUpdate(): Update | null {
  const [found, setFound] = useState<Update | null>(null)
  useEffect(() => {
    if ('pet' in window && navigator.userAgent.includes('Windows')) return
    const android = navigator.userAgent.includes('Android')
    const mac = 'pet' in window && navigator.userAgent.includes('Mac')
    fetch(LATEST)
      .then((r) => (r.ok ? r.json() : null))
      .then((rel: { tag_name: string; html_url: string; assets: { name: string; browser_download_url: string }[] } | null) => {
        if (!rel || !isNewer(rel.tag_name, VERSION)) return
        const file = (end: string) => rel.assets.find((a) => a.name.endsWith(end))?.browser_download_url
        const dmg = mac ? file(`mac-${window.pet!.arch === 'arm64' ? 'arm64' : 'x64'}.dmg`) : undefined
        const url = (android && file('.apk')) || dmg || rel.html_url
        setFound({ version: rel.tag_name.replace(/^v/, ''), url, direct: !!dmg })
      })
      .catch(() => {})
  }, [])
  return found
}
