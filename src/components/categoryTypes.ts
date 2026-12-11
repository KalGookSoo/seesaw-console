export type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'

/** 화면에 보이는 카테고리 유형 이름. 유형 선택 목록과 상세 화면이 함께 쓴다. */
export const categoryTypeNames: Record<CategoryType, string> = { NONE: '메뉴 그룹', STATIC_CONTENT: '페이지', BOARD: '게시판', QNA: '문의', SCHEDULE: '일정', STORE: '상점', BUSINESS: '비즈니스' }
