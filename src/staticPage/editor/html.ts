import { toSiteRelative } from './media'

/**
 * 편집기 HTML을 게시용으로 정리한다.
 * 편집 전용 자리표시를 빼고, 콘솔용 절대 이미지 주소를 사이트 상대 경로로 되돌리고, 표의 인라인 style을 지운다.
 * 최종 정제는 서버(StaticPageHtmlSanitizer)가 한다.
 */
export function toPublishHtml(editorHtml: string): string {
  const container = document.createElement('div')
  container.innerHTML = editorHtml
  container.querySelectorAll('[data-editor-only]').forEach((element) => element.remove())
  container.querySelectorAll('figure.ss-image').forEach((figure) => { if (!figure.querySelector('img')) figure.remove() })
  container.querySelectorAll('.ss-gallery-item').forEach((item) => { if (!item.querySelector('img')) item.remove() })
  container.querySelectorAll('.ss-video-empty, .ss-slide-empty, .ss-map-empty').forEach((element) => element.remove())
  container.querySelectorAll('section.ss-gallery').forEach((gallery) => { if (!gallery.querySelector('.ss-gallery-item')) gallery.remove() })
  container.querySelectorAll('img[src]').forEach((image) => image.setAttribute('src', toSiteRelative(image.getAttribute('src') ?? '')))
  container.querySelectorAll('[style]').forEach((element) => element.removeAttribute('style'))
  container.querySelectorAll('colgroup').forEach((element) => element.remove())
  return container.innerHTML
}
