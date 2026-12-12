import { useState } from 'react'
import { MenuIcon } from './MenuIcon'

/** imageUrl은 첨부파일이 아닌 이미지를 바로 보여 줄 때만 쓴다. */
type SiteAvatarProps = { imageId?: string | null; imageUrl?: string; global?: boolean }
export function SiteAvatar({ imageId, imageUrl, global = false }: SiteAvatarProps) {
  const [failed, setFailed] = useState(false)
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
  const src = imageUrl ?? (imageId ? `${base}/api/attachments/${encodeURIComponent(imageId)}` : undefined)
  return <span className="header-site-avatar" aria-hidden="true">{src && !failed && !global ? <img src={src} alt="" onError={() => setFailed(true)} /> : <MenuIcon name={global ? 'workspace' : 'site'} />}</span>
}
