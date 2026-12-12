import { Badge } from './Badge'
import { SiteAvatar } from './SiteAvatar'

const examples = [
  { name: '대전 독서모임', description: '대표 이미지를 등록한 사이트', avatar: <SiteAvatar imageUrl="/icon-192.png" /> },
  { name: '마을 기록', description: '대표 이미지가 없는 사이트', avatar: <SiteAvatar /> },
  { name: '전역 워크스페이스', description: '사이트가 아닌 플랫폼 전체', avatar: <SiteAvatar global /> },
]

export function SiteAvatarGuide() {
  return <div className="button-guide component-guide">
    <h4>종류</h4><p>대표 이미지가 있으면 이미지를, 없거나 불러오지 못하면 사이트 아이콘을 표시합니다.</p>
    <ul className="site-avatar-examples">{examples.map(({ name, description, avatar }) => <li key={name}>{avatar}<div><strong>{name}</strong><span>{description}</span></div></li>)}</ul>
    <h4>이름과 함께 쓰는 경우</h4><p>사이트 전환 메뉴처럼 좁은 곳에서는 이름과 상태를 나란히 둡니다.</p>
    <div className="site-avatar-inline"><SiteAvatar /><strong>작은 도서관</strong><Badge variant="primary">사이트 관리자</Badge></div>
  </div>
}
