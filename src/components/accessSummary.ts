import type { CategoryAccess } from './CategoryMenuTree'

/** 권한 조합에 따른 접근 범위 안내 문구. */
export function accessSummary(access: CategoryAccess): { title: string; description: string } {
  return access.anonymousRead
    ? { title: '누구나 읽을 수 있습니다', description: access.userCreate ? '방문자는 공개 글을 읽고, 회원은 글을 작성할 수 있습니다.' : '방문자와 회원은 공개 글을 읽을 수 있습니다. 회원의 새 글 작성은 허용되지 않습니다.' }
    : access.userRead
      ? { title: '회원이 글을 읽을 수 있습니다', description: access.userCreate ? '회원은 다른 회원의 글을 읽고 새 글을 작성할 수 있습니다.' : '회원은 다른 회원의 글을 읽을 수 있지만 새 글은 작성할 수 없습니다.' }
      : { title: '회원은 본인 글만 볼 수 있습니다', description: access.userCreate ? '회원은 새 글을 작성하고 본인 글만 볼 수 있습니다. 비로그인 방문자에게는 글이 보이지 않습니다.' : '회원은 기존 본인 글만 볼 수 있으며 새 글은 작성할 수 없습니다.' }
}
