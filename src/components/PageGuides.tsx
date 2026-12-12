import { useEffect, useState } from 'react'
import { Dashboard } from '../pages/WorkspacePage'
import { Button } from './Button'
import { GuideScreen } from './GuideScreen'
import { sampleOverview, sampleSites } from './guideSamples'
import { SiteOverview } from './OperationOverview'
import { SignInForm } from './SignInForm'
import { SiteList } from './SiteList'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { WorkspaceNavigation } from './WorkspaceNavigation'

const noop = () => {}

/** 서버 응답을 기다리는 시간을 흉내 낸다. */
function useDelay(active: boolean, done: () => void) {
  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(done, 700)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])
}

function LoginFlow({ fails = false }: { fails?: boolean }) {
  const [step, setStep] = useState<'form' | 'pending' | 'failed' | 'recommend' | 'done'>('form')
  useDelay(step === 'pending', () => setStep(fails ? 'failed' : 'recommend'))
  return <div className="guide-screen-frame console-auth-page"><div className="console-auth-inner">
    {step === 'recommend' || step === 'done' ? <section className="password-recommendation">
      <span className="sign-in-form-eyebrow">{step === 'done' ? 'SEESAW WORKSPACE' : 'ACCOUNT SECURITY'}</span>
      <h4>{step === 'done' ? '로그인했습니다' : '패스워드를 확인해 주세요'}</h4>
      <p role="status">{step === 'done' ? '실제 서비스에서는 운영할 사이트를 고르는 화면으로 이어집니다.' : '패스워드 만료일이 한 달 이내입니다. 새로운 패스워드로 변경하는 것을 권장합니다.'}</p>
      <div className="password-recommendation-actions">{step === 'done' ? <Button variant="secondary" onClick={() => setStep('form')}>처음부터 다시 보기</Button> : <Button variant="secondary" onClick={() => setStep('done')}>다음에 변경하기</Button>}</div>
    </section> : <SignInForm pending={step === 'pending'} error={step === 'failed' ? '아이디 또는 패스워드를 확인해 주세요.' : undefined} onSubmit={() => setStep('pending')} />}
  </div></div>
}

export function LoginPageGuide() {
  return <div className="component-guide">
    <h4>로그인 흐름</h4><p>아무 값이나 입력해 흐름을 따라가 보세요. 입력한 값은 전송하거나 저장하지 않으니 실제 패스워드는 넣지 마세요.</p>
    <Tabs defaultValue="success">
      <TabsList aria-label="로그인 흐름 예시"><TabsTrigger value="success">로그인 성공</TabsTrigger><TabsTrigger value="failure">로그인 실패</TabsTrigger></TabsList>
      <TabsContent value="success"><GuideScreen label="로그인 성공 흐름"><LoginFlow /></GuideScreen></TabsContent>
      <TabsContent value="failure"><GuideScreen label="로그인 실패 흐름"><LoginFlow fails /></GuideScreen></TabsContent>
    </Tabs>
  </div>
}

export function SiteSelectionPageGuide() {
  const [selectingId, setSelectingId] = useState<string>()
  const [enteredId, setEnteredId] = useState<string>()
  useDelay(Boolean(selectingId), () => { setEnteredId(selectingId); setSelectingId(undefined) })
  const entered = sampleSites.find((site) => site.id === enteredId)
  return <div className="component-guide">
    <h4>사이트를 골라 시작하기</h4><p>맡은 사이트를 고르면 그 사이트의 대시보드로 들어갑니다. 사이트를 눌러 보세요.</p>
    <GuideScreen label="사이트 선택 화면 예시">
      {entered ? <><WorkspaceNavigation scope="site" siteName={entered.name} active="dashboard" onNavigate={noop}><SiteOverview siteId={entered.id} load={sampleOverview} /></WorkspaceNavigation><div className="guide-screen-actions"><Button size="small" variant="secondary" onClick={() => setEnteredId(undefined)}>다른 사이트 선택</Button></div></>
        : <SiteList variant="assigned" sites={sampleSites} selectingId={selectingId} onSelect={setSelectingId} />}
    </GuideScreen>
  </div>
}

export function DashboardPageGuide() {
  return <div className="component-guide">
    <h4>전역 대시보드</h4><p>최고관리자가 로그인한 뒤 처음 만나는 화면입니다. 실제 화면과 같은 컴포넌트에 가상의 값을 넣었습니다.</p>
    <GuideScreen label="전역 대시보드 화면 예시"><WorkspaceNavigation scope="global" active="dashboard" onNavigate={noop}><Dashboard name="한하루" load={sampleOverview} /></WorkspaceNavigation></GuideScreen>
  </div>
}
