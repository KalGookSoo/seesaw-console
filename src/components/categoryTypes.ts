export type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'

/** 화면에 보이는 카테고리 유형 이름. 유형 선택 목록과 상세 화면이 함께 쓴다. */
export const categoryTypeNames: Record<CategoryType, string> = { NONE: '메뉴 그룹', STATIC_CONTENT: '페이지', BOARD: '게시판', QNA: '문의', SCHEDULE: '일정', STORE: '상점', BUSINESS: '비즈니스' }

/** 유형 선택 모달에 보이는 설명. icon은 24px 선 아이콘 path. */
export const categoryTypeDetails: Record<CategoryType, { icon: string; summary: string; examples: string; note: string }> = {
  NONE: { icon: 'M4 6h16M4 12h16M4 18h10', summary: '글 없이 아래 메뉴를 묶는 상위 메뉴입니다.', examples: '회사 소개, 고객 지원처럼 하위 메뉴를 모을 때', note: '직접 글을 쓰지 않고 하위 카테고리만 둡니다.' },
  STATIC_CONTENT: { icon: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4', summary: '블록을 순서대로 쌓아 만드는 한 장짜리 페이지입니다.', examples: '인사말, 오시는 길, 이용 안내', note: '페이지 구성 탭에서 글·버튼·이미지·지도 블록으로 꾸밉니다.' },
  BOARD: { icon: 'M4 5h16v14H4zM8 9h8M8 13h8M8 17h5', summary: '회원이 글을 올리고 목록으로 보는 일반 게시판입니다.', examples: '공지사항, 자유게시판, 후기', note: '접근 권한 탭에서 읽기·쓰기 범위를 정합니다.' },
  QNA: { icon: 'M12 18h.01M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M4 4h16v13H8l-4 4z', summary: '질문을 받고 운영진이 답하는 문의 게시판입니다.', examples: '1:1 문의, 자주 묻는 질문 접수', note: '답변 상태로 문의를 관리합니다.' },
  SCHEDULE: { icon: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M8 13h3M13 13h3M8 16h3', summary: '날짜가 있는 글을 달력과 목록으로 보여 줍니다.', examples: '행사 일정, 모임 공지, 교육 일정', note: '글마다 시작일과 종료일을 넣습니다.' },
  STORE: { icon: 'M4 9h16l-1 11H5zM8 9V7a4 4 0 0 1 8 0v2', summary: '상품을 소개하고 판매하는 상점 메뉴입니다.', examples: '굿즈, 회원 전용 상품', note: '아직 준비 중이라 만들 수 없습니다.' },
  BUSINESS: { icon: 'M4 20V8l8-4 8 4v12M9 20v-6h6v6M8 10h.01M12 10h.01M16 10h.01', summary: '가게·업체 정보를 모아 보여 주는 메뉴입니다.', examples: '제휴 업체, 동네 가게 소개', note: '업체별 연락처와 위치를 함께 보여 줍니다.' },
}

/** 아직 구현하지 않아 새로 만들 수 없는 유형. 서버도 생성 요청을 거절한다. */
export const unavailableCategoryTypes: ReadonlySet<CategoryType> = new Set(['STORE'])
