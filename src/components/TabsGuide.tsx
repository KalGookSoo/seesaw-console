import { NavLink } from 'react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

export function TabsGuide() {
  return <div className="button-guide tabs-guide">
    <h4>기본 탭</h4><p>같은 화면에서 관련된 콘텐츠를 전환합니다.</p>
    <Tabs defaultValue="overview"><TabsList aria-label="사이트 정보"><TabsTrigger value="overview">개요</TabsTrigger><TabsTrigger value="activity">활동</TabsTrigger><TabsTrigger value="settings">설정</TabsTrigger></TabsList><TabsContent className="tabs-panel" value="overview"><strong>사이트 개요</strong><p>사이트의 주요 정보를 확인합니다.</p></TabsContent><TabsContent className="tabs-panel" value="activity"><strong>최근 활동</strong><p>최근 작업과 변경 사항을 확인합니다.</p></TabsContent><TabsContent className="tabs-panel" value="settings"><strong>사이트 설정</strong><p>사이트의 기본 설정을 확인합니다.</p></TabsContent></Tabs>
    <h4>채워진 탭과 비활성 상태</h4><p>선택한 항목을 배경색으로 구분하고 사용할 수 없는 항목은 비활성화합니다.</p>
    <Tabs defaultValue="all"><TabsList className="tabs-list--filled" aria-label="작업 상태"><TabsTrigger value="all">전체</TabsTrigger><TabsTrigger value="active">진행 중</TabsTrigger><TabsTrigger value="archived" disabled>보관됨</TabsTrigger></TabsList><TabsContent className="tabs-panel" value="all"><p>모든 작업을 확인합니다.</p></TabsContent><TabsContent className="tabs-panel" value="active"><p>진행 중인 작업을 확인합니다.</p></TabsContent></Tabs>
    <h4>세로 탭</h4><p>항목이 많거나 이름이 긴 설정은 세로로 배치할 수 있습니다.</p>
    <Tabs className="tabs-vertical" defaultValue="profile" orientation="vertical"><TabsList aria-label="계정 설정"><TabsTrigger value="profile">프로필</TabsTrigger><TabsTrigger value="security">보안</TabsTrigger><TabsTrigger value="notifications">알림</TabsTrigger></TabsList><div className="tabs-vertical-content"><TabsContent className="tabs-panel" value="profile"><strong>프로필</strong><p>계정의 표시 정보를 관리합니다.</p></TabsContent><TabsContent className="tabs-panel" value="security"><strong>보안</strong><p>계정 보안 설정을 확인합니다.</p></TabsContent><TabsContent className="tabs-panel" value="notifications"><strong>알림</strong><p>알림 수신 설정을 확인합니다.</p></TabsContent></div></Tabs>
    <h4>페이지 내비게이션</h4><p>다른 페이지로 이동할 때는 탭 대신 현재 위치가 표시되는 링크를 사용합니다.</p>
    <nav className="tabs-navigation" aria-label="스타일 가이드 분류"><NavLink to="/style-guide/atoms">Atoms</NavLink><NavLink to="/style-guide/molecules">Molecules</NavLink><NavLink to="/style-guide/organisms">Organisms</NavLink></nav>
  </div>
}
