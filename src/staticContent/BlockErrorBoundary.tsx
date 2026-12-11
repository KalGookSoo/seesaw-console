import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; onRetry?: () => void }
type State = { error: Error | null }

/** 블록 하나를 그리다 오류가 나도 페이지 구성 전체가 사라지지 않게 그 블록 자리에만 안내를 보여 준다. */
export class BlockErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('[page-builder] 블록을 그리지 못했습니다.', error)
  }

  render() {
    if (!this.state.error) return this.props.children
    return <div className="page-block-error" role="alert">
      <strong>이 블록을 표시하지 못했습니다.</strong>
      <span>{this.state.error.message || '알 수 없는 오류'}</span>
      <button type="button" className="button button--small button--secondary" onClick={(event) => { event.stopPropagation(); this.setState({ error: null }); this.props.onRetry?.() }}>다시 시도</button>
    </div>
  }
}
