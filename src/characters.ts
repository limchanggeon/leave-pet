import type { ComponentType } from 'react'
import type { Phase } from './core'
import type { Mood } from './Character'
import { MochiSvg } from './MochiSvg'
import { DragonArt, GhostArt, PuppyArt, StarArt, ToastArt } from './art'
import { BunnySvg, ChickSvg, PenguinSvg, ShibaSvg } from './critters'
import type { Data } from './store'

export interface Look {
  id: string
  name: string
  /** 그림 파일. 코드로 그린 캐릭터(Svg)면 없다 */
  src?: string
  /** 코드로 그린 캐릭터: 상태·손길마다 표정이 바뀐다 */
  Svg?: ComponentType<{ phase: Phase; mood?: Mood; walking?: boolean }>
  /** 시안 그대로 옮긴 캐릭터(art.tsx): 초과 근무·퇴근 표정이 없어 머리 위 표시를 같이 쓴다 */
  art?: true
}

/** 기본 캐릭터 목록. 새 캐릭터는 critters.tsx 에 그리고 여기 한 줄 더한다. 첫 캐릭터가 기본값. */
export const BUILTIN: Look[] = [
  { id: 'mochi', name: '말랑 고양이', Svg: MochiSvg },
  { id: 'shiba', name: '시바 강아지', Svg: ShibaSvg },
  { id: 'bunny', name: '솜 토끼', Svg: BunnySvg },
  { id: 'chick', name: '삐약 병아리', Svg: ChickSvg },
  { id: 'penguin', name: '아기 펭귄', Svg: PenguinSvg },
  { id: 'star', name: '별가루 요정', Svg: StarArt, art: true },
  { id: 'toast', name: '식빵 고양이', Svg: ToastArt, art: true },
  { id: 'dragon', name: '방울 용', Svg: DragonArt, art: true },
  { id: 'ghost', name: '도토리 유령', Svg: GhostArt, art: true },
  { id: 'puppy', name: '꼬마 시바', Svg: PuppyArt, art: true },
]

export const CUSTOM_ID = 'custom'

/** 지금 고른 캐릭터. 고른 게 없거나 사라졌으면 첫 기본 캐릭터. */
export function lookOf(d: Data): Look {
  if (d.character === CUSTOM_ID && d.customSrc) return { id: CUSTOM_ID, name: '내 그림', src: d.customSrc }
  return BUILTIN.find((l) => l.id === d.character) ?? BUILTIN[0]
}

/** 올린 그림을 펫 크기에 맞게 줄여 data URL 로. 기기 저장소(약 5MB)에 넉넉히 들어가게 긴 변 420px. */
export async function shrinkImage(file: File, max = 420): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('그림 파일(PNG 등)만 올릴 수 있어요')
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}
