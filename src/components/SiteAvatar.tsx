import { useState } from 'react'
import { MenuIcon } from './MenuIcon'

type SiteAvatarProps = { imageId?: string | null; global?: boolean }
export function SiteAvatar({ imageId, global = false }: SiteAvatarProps) {
  const [failed, setFailed] = useState(false)
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
  return <span className="header-site-avatar" aria-hidden="true">{imageId && !failed && !global ? <img src={`${base}/api/attachments/${encodeURIComponent(imageId)}`} alt="" onError={() => setFailed(true)} /> : <MenuIcon name={global ? 'workspace' : 'site'} />}</span>
}
