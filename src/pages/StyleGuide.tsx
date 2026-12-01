import { Button, ButtonLink } from '../components/Button'
import { Input } from '../components/Input'
import { Dropdown } from '../components/Dropdown'
import { Badge } from '../components/Badge'
import { Textarea } from '../components/Textarea'
import { Switch } from '../components/Switch'
import { FieldLabel, Heading, Image, Meter, Output, Progress, Separator, Spinner, Text, TextLink } from '../components/Display'

const colors = [
  ['배경', '--color-background', '#F5F6F3'],
  ['표면', '--color-surface', '#FFFFFF'],
  ['기본 글자', '--color-text', '#202722'],
  ['보조 글자', '--color-muted', '#59665C'],
  ['테두리', '--color-border', '#CBD2CA'],
  ['강조', '--color-primary', '#4F6855'],
  ['오류', '--color-error', '#A43832'],
  ['성공', '--color-success', '#306A48'],
  ['주의', '--color-warning', '#805B13'],
] as const

const sections = [
  { id: 'atoms', number: '01', title: 'Atoms', description: '버튼, 입력란, 배지 등 가장 작은 인터페이스 요소', examples: ['버튼', '입력 요소', '배지'] },
  { id: 'molecules', number: '02', title: 'Molecules', description: '기본 요소를 조합한 입력과 탐색 단위', examples: ['입력 필드', '검색 필드', '버튼 그룹'] },
  { id: 'organisms', number: '03', title: 'Organisms', description: '독립적인 기능을 구성하는 인터페이스', examples: ['로그인 폼', '사이트 카드', '데이터 테이블'] },
  { id: 'templates', number: '04', title: 'Templates', description: '공통 화면 구조와 반응형 레이아웃', examples: ['인증 화면', '사이트 선택', '관리 화면'] },
  { id: 'pages', number: '05', title: 'Pages', description: '실제 사용자 흐름을 담은 화면', examples: ['로그인', '사이트 선택', '대시보드'] },
]

export default function StyleGuide() {
  return (
    <div className="guide-layout">
      <header className="guide-header"><h1><a className="guide-brand" href="/">seesaw <span>console</span></a></h1><span className="guide-header-label">DESIGN SYSTEM / 초안</span></header>
      <div className="guide-body">
        <aside className="guide-sidebar" aria-label="스타일 가이드 탐색">
          <p className="guide-sidebar-label">STYLE GUIDE</p>
          <nav><a href="#tokens">디자인 토큰</a>{sections.map((section) => <a key={section.id} href={`#${section.id}`}><span>{section.number}</span> {section.title}</a>)}</nav>
        </aside>
        <main className="guide-main">
          <div className="guide-intro"><p className="guide-eyebrow">SEESAW CONSOLE / DESIGN SYSTEM</p><h2 className="guide-title">스타일 가이드</h2><p>차분하고 명확한 관리 경험을 위한 디자인 기준입니다.</p><span className="guide-theme">● &nbsp; Sage Workspace</span></div>
          <section id="tokens" className="guide-section" aria-labelledby="tokens-title">
            <div className="section-heading"><div><p className="guide-eyebrow">FOUNDATION</p><h3 id="tokens-title">디자인 토큰</h3><p>일관된 화면을 만드는 기본 색상과 시각적 기준입니다.</p></div><span className="section-status">초안</span></div>
            <h4>색상 팔레트</h4><div className="color-grid">{colors.map(([name, variable, value]) => <div className="color-card" key={variable}><div className="color-swatch" style={{ backgroundColor: `var(${variable})` }} /><div className="color-info"><strong>{name}</strong><span>{value}</span><code>{variable}</code></div></div>)}</div>
            <div className="foundation-grid"><div><h4>타이포그래피</h4><p className="type-example">명확한 정보, 편안한 작업</p><p>시스템 산세리프 · 본문 1rem / 0.875rem</p></div><div><h4>간격</h4><p>0.25rem 단위를 기준으로 사용합니다.</p><div className="spacing-list">{['0.25', '0.5', '0.75', '1', '1.5', '2'].map((size) => <span key={size}>{size}rem</span>)}</div></div></div>
            <div className="foundation-grid"><div><h4>상태별 색상</h4><p>호버 · 포커스 · 비활성</p><div className="token-samples"><span className="state-hover">호버</span><span className="state-focus">포커스</span><span className="state-disabled">비활성</span></div></div><div><h4>형태와 텍스트</h4><p>모서리 0.375 / 0.5rem · 테두리 1px</p><p>그림자: 기본 / 팝오버 · 줄 높이: 1.2 / 1.5 · 굵기: 400 / 500 / 700</p></div></div>
            <div className="grid-guide" aria-labelledby="grid-title">
              <h4 id="grid-title">반응형 그리드</h4>
              <p>화면 너비에 따라 열 수와 열 사이 간격, 양쪽 여백이 바뀝니다.</p>
              <div className="grid-rules"><span>모바일 · 768px 미만 · 4열 · 간격 1rem · 여백 1.25rem</span><span>태블릿 · 768–1199px · 8열 · 간격 1.25rem · 여백 2rem</span><span>데스크톱 · 1200px 이상 · 12열 · 간격 1.5rem · 여백 3rem</span></div>
              <div className="grid-preview" aria-label="현재 화면 크기에 따른 그리드 미리보기"><div className="layout-grid">{Array.from({ length: 12 }, (_, index) => <div className="grid-column" key={index} aria-hidden="true">{index + 1}</div>)}</div></div>
              <p className="grid-preview-note">현재 화면 크기에 맞춰 표시됩니다. 최대 콘텐츠 너비는 90rem입니다.</p>
            </div>
          </section>
          {sections.map((section) => <section id={section.id} className="guide-section" key={section.id} aria-labelledby={`${section.id}-title`}><div className="section-heading"><div><p className="guide-eyebrow">{section.number} / ATOMIC DESIGN</p><h3 id={`${section.id}-title`}>{section.title}</h3><p>{section.description}</p></div><span className="section-status">준비 중</span></div>{section.id === 'atoms' && <div className="button-guide"><h4>버튼</h4><p>용도에 따라 기본, 보조, 위험 버튼을 사용합니다.</p><div className="button-guide-row"><Button>기본 버튼</Button><Button variant="secondary">보조 버튼</Button><Button variant="danger">삭제</Button><Button disabled>비활성</Button></div><div className="button-guide-row"><Button size="small">작은 버튼</Button><Button>기본 크기</Button><Button size="large">큰 버튼</Button></div><div className="button-guide-row"><Button><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>사이트 추가</Button><Button variant="secondary">다음 <span aria-hidden="true">→</span></Button><Button variant="secondary" iconOnly aria-label="검색"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg></Button><Button variant="link">링크 스타일 동작</Button><ButtonLink href="#tokens" variant="link">디자인 토큰으로 이동</ButtonLink></div><p>키보드 Tab 키로 이동하면 포커스 상태를 확인할 수 있습니다.</p></div>}{section.id === 'atoms' && <div className="button-guide input-guide"><h4>입력 요소</h4><p>텍스트 입력의 기본 및 상태별 표현입니다.</p><div className="input-guide-grid"><div><label htmlFor="input-default">기본 입력</label><Input id="input-default" placeholder="내용을 입력하세요" /></div><div><label htmlFor="input-password">패스워드</label><Input id="input-password" type="password" placeholder="패스워드를 입력하세요" autoComplete="new-password" /></div><div><label htmlFor="input-error">오류</label><Input id="input-error" invalid aria-describedby="input-error-message" defaultValue="잘못된 입력" /><p id="input-error-message" className="input-error-message">입력 내용을 확인해 주세요.</p></div><div><label htmlFor="input-disabled">비활성</label><Input id="input-disabled" disabled placeholder="입력할 수 없습니다" /></div><div><label htmlFor="input-readonly">읽기 전용</label><Input id="input-readonly" readOnly value="수정할 수 없는 값" /></div></div><h4 className="input-types-title">입력 타입</h4><div className="input-guide-grid">{([['search', '검색', '검색어를 입력하세요'], ['email', '이메일', 'name@example.com'], ['tel', '전화번호', '010-1234-5678'], ['url', 'URL', 'https://example.com'], ['number', '숫자', '숫자를 입력하세요'], ['date', '날짜', undefined], ['datetime-local', '날짜와 시간', undefined], ['month', '월', undefined], ['week', '주', undefined], ['time', '시간', undefined], ['file', '파일', undefined], ['color', '색상', undefined], ['range', '범위', undefined]] as const).map(([type, label, placeholder]) => <div key={type}><label htmlFor={`input-${type}`}>{label} <code>{type}</code></label><Input id={`input-${type}`} type={type} placeholder={placeholder} /></div>)}<div><label htmlFor="input-checkbox">체크박스</label><Input id="input-checkbox" type="checkbox" /></div><div><label htmlFor="input-radio">라디오</label><Input id="input-radio" type="radio" name="example-radio" /></div></div><p>텍스트와 패스워드는 위에서 확인할 수 있습니다. 날짜·시간 등은 브라우저의 기본 입력 안내를 사용합니다. hidden은 화면에 표시되지 않으며, button·submit·reset·image는 버튼 요소로 처리합니다.</p><h4 className="input-types-title">여러 줄 입력과 스위치</h4><div className="input-guide-grid"><div><label htmlFor="textarea-example">설명</label><Textarea id="textarea-example" rows={4} placeholder="설명을 입력하세요" /></div><div><label htmlFor="textarea-error">오류가 있는 설명</label><Textarea id="textarea-error" rows={4} invalid aria-describedby="textarea-error-message" defaultValue="입력 내용" /><p id="textarea-error-message" className="input-error-message">설명을 확인해 주세요.</p></div><div><label htmlFor="switch-example">알림 사용</label><Switch id="switch-example" name="notifications" defaultChecked /></div><div><label htmlFor="switch-disabled">비활성 스위치</label><Switch id="switch-disabled" disabled /></div></div><h4 className="input-types-title">드롭다운</h4><div className="input-guide-grid"><div><label htmlFor="dropdown-example">상태</label><Dropdown id="dropdown-example" options={[{ value: 'active', label: '사용 중' }, { value: 'inactive', label: '사용 안 함' }]} /></div><div><label htmlFor="dropdown-disabled">비활성</label><Dropdown id="dropdown-disabled" disabled options={[]} /></div></div></div>}{section.id === 'atoms' && <div className="button-guide badge-guide"><h4>배지</h4><p>색상과 함께 상태를 나타내는 텍스트를 표시합니다.</p><div className="badge-guide-row"><Badge>기본</Badge><Badge variant="primary">관리자</Badge><Badge variant="success" dot>활성</Badge><Badge variant="warning" dot>확인 필요</Badge><Badge variant="danger" dot>오류</Badge></div></div>}{section.id === 'atoms' && <div className="button-guide display-guide"><h4>상태와 진행</h4><div className="display-row"><Spinner /><span>불러오는 중</span></div><div className="display-stack"><FieldLabel htmlFor="progress-example">업로드 진행</FieldLabel><Progress id="progress-example" label="업로드 진행" value={65} /><Text as="small">65% 완료</Text><FieldLabel htmlFor="meter-example">저장 공간 사용량</FieldLabel><Meter id="meter-example" label="저장 공간 사용량" min={0} max={100} value={40} /><Output>40% 사용 중</Output></div><Separator /><h4>텍스트와 콘텐츠</h4><div className="content-examples"><section aria-labelledby="heading-examples"><h5 id="heading-examples">헤딩</h5><p>h1은 로고에만 사용하며 나머지 제목은 문서 구조에 맞게 순서대로 사용합니다.</p><div className="heading-examples">{([2, 3, 4, 5, 6] as const).map((level) => <div className="heading-example" key={level}><code>h{level}</code><span className={`heading heading--${level}`}>제목 {level}단계</span></div>)}</div><p>위 예시는 문서 제목 계층을 유지하기 위해 크기만 표시합니다.</p><Heading level={6}>실제 h6 제목 예시</Heading></section><section aria-labelledby="text-examples"><h5 id="text-examples">텍스트</h5><div className="text-examples"><Text>본문 · 읽기 쉬운 기본 문장입니다.</Text><Text as="span">span · 문장 안의 텍스트</Text><Text as="strong">strong · 중요한 내용</Text><Text as="em">em · 강조하는 내용</Text><Text as="small">small · 보조 설명</Text><Text as="code">code · ROLE_MANAGER</Text><Text as="time" dateTime="2026-12-01">time · 2026년 12월 1일</Text><Text as="mark">mark · 표시된 내용</Text><span>kbd · <Text as="kbd">Ctrl</Text> + <Text as="kbd">K</Text></span></div></section><section aria-labelledby="content-more"><h5 id="content-more">링크·이미지·구분선</h5><div className="display-stack"><TextLink href="#tokens">디자인 토큰 보기</TextLink><Image src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='80'%3E%3Crect width='160' height='80' rx='8' fill='%23e4ece5'/%3E%3C/svg%3E" alt="세이지 색상 이미지 예시" /><Text as="small">이미지에는 용도에 맞는 대체 텍스트를 제공합니다.</Text></div><Separator /><Text as="small">위 가로선은 콘텐츠 영역을 구분합니다.</Text></section></div></div>}<div className="placeholder-grid">{section.examples.filter((example) => section.id !== 'atoms' || !['버튼', '입력 요소', '배지'].includes(example)).map((example) => <div className="placeholder-card" key={example}><span className="placeholder-icon" aria-hidden="true">＋</span><strong>{example}</strong><span>컴포넌트 추가 예정</span></div>)}</div></section>)}
          <footer className="guide-footer">SEESAW CONSOLE <span>·</span> STYLE GUIDE</footer>
        </main>
      </div>
    </div>
  )
}
