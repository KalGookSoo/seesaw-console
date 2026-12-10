import { expect, test } from 'vitest'
import { convertTextBlock } from './operations'
import { mediaUrl } from './media'
import { toPublishHtml } from './html'

test('게시 HTML에서 편집 전용 요소, 빈 이미지, 인라인 style을 지우고 이미지 주소를 사이트 상대 경로로 바꾼다', () => {
  const html = [
    '<div class="ss-editor-placeholder" data-editor-only="true">이미지를 선택하세요</div>',
    '<figure class="ss-block ss-image"></figure>',
    `<figure class="ss-block ss-image"><img src="${mediaUrl('/api/attachments/abc')}" alt=""></figure>`,
    '<section class="ss-block ss-table"><table style="min-width: 50px"><colgroup><col></colgroup><tbody><tr><td>칸</td></tr></tbody></table></section>',
  ].join('')

  const result = toPublishHtml(html)

  expect(result).not.toContain('data-editor-only')
  expect(result).not.toContain('style=')
  expect(result).not.toContain('colgroup')
  expect(result.match(/ss-image/g)).toHaveLength(1)
  expect(result).toContain('src="/api/attachments/abc"')
})

test('본문형 텍스트의 문단 하나가 목록 항목 하나가 되고 다시 본문형으로 돌아온다', () => {
  const text = { type: 'ssText', attrs: { align: 'center' }, content: [
    { type: 'paragraph', content: [{ type: 'text', text: '하나' }] },
    { type: 'paragraph', content: [{ type: 'text', text: '둘' }] },
  ] }

  const list = convertTextBlock(text, { kind: 'list', ordered: true })
  expect(list.type).toBe('ssList')
  expect(list.attrs?.ordered).toBe(true)
  expect(list.content).toHaveLength(2)

  const back = convertTextBlock(list, { kind: 'text' })
  expect(back.type).toBe('ssText')
  expect(back.content?.map((paragraph) => paragraph.content?.[0]?.text)).toEqual(['하나', '둘'])
})
