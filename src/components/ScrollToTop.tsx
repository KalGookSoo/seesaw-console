import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** 경로가 바뀌면 새 화면을 맨 위부터 보여 준다. 같은 화면 안의 #앵커 이동은 그대로 둔다. */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [pathname])
  return null
}
