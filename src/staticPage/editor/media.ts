const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'

/** 문서에는 웹앱 프록시 경로(/api/attachments/...)로 저장하고, 콘솔에서는 API 서버 주소를 붙여 연다. */
export function mediaUrl(src: string) {
  return src.startsWith('/api/') ? `${apiBase}${src}` : src
}

/** 게시 HTML에 들어간 콘솔용 절대 주소를 사이트 상대 경로로 되돌린다. */
export function toSiteRelative(src: string) {
  return src.startsWith(`${apiBase}/api/`) ? src.slice(apiBase.length) : src
}
