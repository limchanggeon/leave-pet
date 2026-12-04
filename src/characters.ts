import type { ComponentType } from 'react'
import catImg from './assets/pet/idle.png'
import type { Phase } from './core'
import type { Mood } from './Character'
import { MochiSvg } from './MochiSvg'
import { BunnySvg, ChickSvg, DragonSvg, GhostSvg, PenguinSvg, PuppySvg, ShibaSvg, StarSvg, ToastSvg } from './critters'
import type { Data } from './store'

/** 눈 위치(그림 크기 대비 %). 있으면 그 자리에 눈꺼풀을 얹어 깜빡이게 한다. */
export interface Eye {
  x: number
  y: number
  w: number
  h: number
}

export interface Look {
  id: string
  name: string
  /** 그림 파일. 코드로 그린 캐릭터(Svg)면 없다 */
  src?: string
  /** 코드로 그린 캐릭터: 상태·손길마다 표정이 바뀐다 */
  Svg?: ComponentType<{ phase: Phase; mood?: Mood }>
  eyes?: Eye[]
  /** 눈꺼풀 색 = 얼굴 색 */
  lid?: string
}

/** 기본 캐릭터 목록. 새 캐릭터는 그림을 src/assets/pet/ 에 넣고 여기 한 줄 더한다. */
export const BUILTIN: Look[] = [
  {
    id: 'cat',
    name: '찹쌀떡 고양이',
    src: catImg,
    eyes: [
      { x: 66.6, y: 33.3, w: 5.6, h: 6 },
      { x: 87.7, y: 31.2, w: 5.2, h: 5.8 },
    ],
    lid: '#FFF7E7',
  },
  { id: 'mochi', name: '말랑 고양이', Svg: MochiSvg },
  { id: 'shiba', name: '시바 강아지', Svg: ShibaSvg },
  { id: 'bunny', name: '솜 토끼', Svg: BunnySvg },
  { id: 'chick', name: '삐약 병아리', Svg: ChickSvg },
  { id: 'penguin', name: '아기 펭귄', Svg: PenguinSvg },
  { id: 'star', name: '별가루 요정', Svg: StarSvg },
  { id: 'toast', name: '식빵 고양이', Svg: ToastSvg },
  { id: 'dragon', name: '방울 용', Svg: DragonSvg },
  { id: 'ghost', name: '도토리 유령', Svg: GhostSvg },
  { id: 'puppy', name: '꼬마 시바', Svg: PuppySvg },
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
