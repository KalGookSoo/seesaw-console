import { useEffect } from 'react'
import { Link } from 'react-router'
import { BusinessInquiryForm } from '../components/BusinessInquiryForm'

/** 비즈니스 문의 페이지. 첫 화면의 문의 링크에서 들어온다. */
export function ContactPage() {
  // 첫 화면 아래쪽에서 들어와도 페이지 맨 위부터 보이게 한다
  useEffect(() => window.scrollTo(0, 0), [])
  return <main className="landing-main contact-page"><section className="landing-contact" aria-labelledby="contact-title"><div className="landing-container contact-inner">
    <div><Link className="landing-text-link" to="/">← 홈으로</Link><h2 id="contact-title">비즈니스 문의</h2><p>서비스 도입, 제작, 제휴에 대해 궁금한 점을 남겨 주세요. 확인한 뒤 이메일로 답해 드립니다.</p></div>
    <BusinessInquiryForm />
  </div></section></main>
}
