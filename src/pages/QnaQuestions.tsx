import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Spinner } from '../components/Display'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { Textarea } from '../components/Textarea'
import { useToast } from '../components/ToastContext'
import { useSession } from '../auth/session'

type Question = { id: string; title: string; createdBy: string; createdDate: string | null; answered: boolean; replyCount: number; lastAnsweredDate: string | null }
type Reply = { id: string; content: string; createdBy: string; createdDate: string | null; operator: boolean }
type Detail = { id: string; title: string; content: string | null; createdBy: string; createdDate: string | null; answered: boolean; replies: Reply[] }
type Filter = 'WAITING' | 'ANSWERED' | 'ALL'

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const ANSWER_MAX = 5000
const filters: Record<Filter, string> = { WAITING: '답변 대기', ANSWERED: '답변 완료', ALL: '전체' }

const formatDate = (value: string | null) => value ? new Date(value).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : ''

function message(status: number) {
  if (status === 403) return '문의를 관리할 권한이 없습니다.'
  if (status === 404) return '문의 유형의 카테고리가 아니거나 글을 찾을 수 없습니다.'
  if (status === 400) return '입력한 내용을 확인해 주세요.'
  return '서버에서 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

/** 문의(QNA) 카테고리 관리: 질문은 회원의 게시글, 답변은 운영진 댓글. */
export function QnaQuestions({ siteId, categoryId }: { siteId: string; categoryId: string }) {
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<Filter>('WAITING')
  const [openId, setOpenId] = useState<string | null>(null)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const path = `${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(categoryId)}/questions`

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setError('')
      try {
        const response = await fetch(path, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(message(response.status)); return }
        const result = await response.json() as { questions?: Question[] }
        if (!controller.signal.aborted) setQuestions(Array.isArray(result.questions) ? result.questions : [])
      } catch { if (!controller.signal.aborted) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => controller.abort()
  }, [path, attempt, navigate, setUser])

  if (error) return <Alert variant="danger" title="문의를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert>
  if (questions === null) return <div className="site-categories-loading" role="status"><Spinner label="문의 불러오는 중" /><span>문의를 불러오는 중입니다.</span></div>
  if (openId) return <QnaDetail path={path} articleId={openId} onBack={() => { setOpenId(null); setAttempt((value) => value + 1) }} />

  const count = (value: Filter) => questions.filter((question) => value === 'ALL' || (value === 'ANSWERED') === question.answered).length
  const visible = questions.filter((question) => filter === 'ALL' || (filter === 'ANSWERED') === question.answered)

  return <div className="qna">
    <Alert variant="info" title="문의 관리 방법">회원이 남긴 글이 문의이고, 여기서 단 답변은 운영진 댓글로 저장되어 작성자에게 알림이 갑니다. 운영진 댓글이 있으면 답변 완료로 바뀝니다. 회원끼리 서로의 문의를 못 보게 하려면 접근 권한에서 다른 회원의 글 읽기를 꺼 두세요.</Alert>
    <div className="block-segmented qna-filter" role="radiogroup" aria-label="답변 상태">
      {(Object.keys(filters) as Filter[]).map((value) => <button key={value} type="button" role="radio" aria-checked={filter === value} className={filter === value ? 'is-active' : ''} onClick={() => setFilter(value)}>{filters[value]} {count(value)}</button>)}
    </div>
    {visible.length === 0 ? <div className="static-content-empty"><strong>{filter === 'WAITING' ? '답변을 기다리는 문의가 없습니다.' : '문의가 없습니다.'}</strong></div> : <ul className="qna-list">
      {visible.map((question) => <li key={question.id}>
        <button type="button" className="qna-item" onClick={() => setOpenId(question.id)}>
          <span className="qna-item-head"><Badge variant={question.answered ? 'success' : 'warning'}>{question.answered ? '답변 완료' : '답변 대기'}</Badge><span className="qna-item-meta">{question.createdBy} · {formatDate(question.createdDate)}</span></span>
          <strong>{question.title}</strong>
          <span className="qna-item-meta">댓글 {question.replyCount}개{question.lastAnsweredDate ? ` · 마지막 답변 ${formatDate(question.lastAnsweredDate)}` : ''}</span>
        </button>
      </li>)}
    </ul>}
  </div>
}

function QnaDetail({ path, articleId, onBack }: { path: string; articleId: string; onBack: () => void }) {
  const [detail, setDetail] = useState<Detail | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState('')
  const [answerError, setAnswerError] = useState('')
  const [pending, setPending] = useState(false)
  const [deleting, setDeleting] = useState<Reply | null>(null)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const url = `${path}/${encodeURIComponent(articleId)}`

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setError('')
      try {
        const response = await fetch(url, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(message(response.status)); return }
        const result = await response.json() as { question: Detail }
        if (!controller.signal.aborted) setDetail(result.question)
      } catch { if (!controller.signal.aborted) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => controller.abort()
  }, [url, attempt, navigate, setUser])

  async function send(target: string, init: RequestInit, success: string) {
    setPending(true)
    try {
      const response = await fetch(target, { ...init, credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice', ...init.headers } })
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return false }
      if (!response.ok) throw new Error(message(response.status))
      showToast({ variant: 'success', title: success })
      setAttempt((value) => value + 1)
      return true
    } catch (cause) {
      showToast({ variant: 'danger', title: '처리하지 못했습니다.', description: cause instanceof Error && cause.message !== 'Failed to fetch' ? cause.message : '서버에 연결하지 못했습니다.' })
      return false
    } finally { setPending(false) }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const content = answer.trim()
    if (!content) { setAnswerError('답변을 입력해 주세요.'); return }
    setAnswerError('')
    if (await send(`${url}/answers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content }) }, '답변을 등록했습니다.')) setAnswer('')
  }

  async function remove() {
    if (!deleting) return
    if (await send(`${url}/answers/${encodeURIComponent(deleting.id)}`, { method: 'DELETE' }, '댓글을 삭제했습니다.')) setDeleting(null)
  }

  return <div className="qna">
    <div><Button size="small" variant="secondary" onClick={onBack}>← 문의 목록</Button></div>
    {error && <Alert variant="danger" title="문의를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert>}
    {!error && !detail && <div className="site-categories-loading" role="status"><Spinner label="문의 불러오는 중" /><span>문의를 불러오는 중입니다.</span></div>}
    {detail && <>
      <article className="qna-question">
        <div className="qna-item-head"><Badge variant={detail.answered ? 'success' : 'warning'}>{detail.answered ? '답변 완료' : '답변 대기'}</Badge><span className="qna-item-meta">{detail.createdBy} · {formatDate(detail.createdDate)}</span></div>
        <h3>{detail.title}</h3>
        <div className="ss-content" dangerouslySetInnerHTML={{ __html: detail.content ?? '' }} />
      </article>
      <section className="qna-replies" aria-label="답변과 댓글">
        <h4>답변 {detail.replies.length}개</h4>
        {detail.replies.length === 0 && <p className="qna-item-meta">아직 답변이 없습니다.</p>}
        {detail.replies.map((reply) => <div key={reply.id} className={`qna-reply${reply.operator ? ' is-operator' : ''}`}>
          <div className="qna-item-head">{reply.operator ? <Badge variant="primary">운영진 답변</Badge> : <Badge>댓글</Badge>}<span className="qna-item-meta">{reply.createdBy} · {formatDate(reply.createdDate)}</span><Button size="small" variant="outline-danger" disabled={pending} onClick={() => setDeleting(reply)}>삭제</Button></div>
          <p>{reply.content}</p>
        </div>)}
      </section>
      <form className="qna-answer" onSubmit={(event) => void submit(event)} noValidate>
        <label className="form-field-label" htmlFor={`answer-${articleId}`}>답변 작성</label>
        <Textarea id={`answer-${articleId}`} rows={5} maxLength={ANSWER_MAX} value={answer} disabled={pending} invalid={Boolean(answerError)} onChange={(event) => setAnswer(event.target.value)} placeholder="작성자에게 알림이 갑니다." />
        <div className="qna-answer-foot"><span className="qna-item-meta">{answer.trim().length}/{ANSWER_MAX}자</span>{answerError && <span className="static-content-error" role="alert">{answerError}</span>}<Button size="small" type="submit" disabled={pending}>{pending ? '등록 중…' : '답변 등록'}</Button></div>
      </form>
    </>}
    <Modal open={deleting !== null} onOpenChange={(open) => { if (!open && !pending) setDeleting(null) }}>
      {deleting && <ModalContent size="small">
        <ModalTitle>댓글을 삭제할까요?</ModalTitle>
        <ModalDescription>삭제하면 되돌릴 수 없습니다.{deleting.operator ? ' 운영진 답변이 모두 없어지면 답변 대기로 돌아갑니다.' : ''}</ModalDescription>
        <div className="static-content-modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={() => setDeleting(null)}>취소</Button><Button size="small" variant="danger" disabled={pending} onClick={() => void remove()}>{pending ? '삭제 중…' : '삭제'}</Button></div>
      </ModalContent>}
    </Modal>
  </div>
}
