import { Alert } from './Alert'
import { BlockEditor } from '../staticPage/editor/BlockEditor'
import { pageTemplates } from '../staticPage/editor/catalog'
import type { ImageUploader } from '../staticPage/editor/ImageUploadModal'

/** 스타일 가이드 예시는 서버에 올리지 않고 브라우저 안의 임시 주소를 쓴다. */
const previewUpload: ImageUploader = async (files, onProgress) => {
  onProgress(100)
  return files.map((file, index) => ({ id: `preview-${index}`, url: URL.createObjectURL(file), originalName: file.name }))
}

export function StaticPageEditorGuide() {
  return <div className="button-guide">
    <Alert variant="info" title="편집기 미리보기">이 예시는 저장·게시하지 않습니다. 올린 이미지도 이 브라우저에서만 보입니다.</Alert>
    <p>왼쪽 구성요소에서 + 로 블록을 넣고, 캔버스에서 블록을 선택해 오른쪽 속성 패널에서 바꿉니다. 선택한 블록 아래 툴바로 이동·복사·삭제합니다.</p>
    <BlockEditor content={pageTemplates[0].document()} upload={previewUpload} />
  </div>
}
