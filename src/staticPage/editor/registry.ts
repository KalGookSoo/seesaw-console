import type { ReactNode } from 'react'
import type { Editor } from '@tiptap/core'
import type { SelectedBlock } from './operations'

export type ImageRequest = { multiple: boolean; onSelect: (urls: string[]) => void }
export type BlockPropertyProps = { editor: Editor; block: SelectedBlock; set: (attributes: Record<string, unknown>) => void; requestImages: (request: ImageRequest) => void }

export const blockNames: Record<string, string> = {
  ssTitle: '타이틀 텍스트', ssText: '본문형 텍스트', ssList: '목록형 텍스트', ssImage: '이미지 한 장', ssGallery: '이미지 여러 장',
  ssButton: '버튼', ssDivider: '구분선', ssTable: '표', ssVideo: '동영상', ssSlide: '전환효과 이미지', ssMap: '지도',
}

/** 블록 속성 패널 편집기를 블록 종류별로 등록한다. 2·3단계 블록도 여기에 더한다. */
export const propertyEditors: Record<string, (props: BlockPropertyProps) => ReactNode> = {}

/** 링크 주소는 http·https·전화·메일과 사이트 상대 경로만 받는다. */
export function isAllowedHref(href: string) {
  return href === '' || /^(https?:\/\/\S+|tel:[0-9+\-#*]+|mailto:\S+@\S+|\/(?!\/)\S*)$/.test(href)
}
