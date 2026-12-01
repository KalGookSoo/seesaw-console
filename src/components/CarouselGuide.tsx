import { Link } from 'react-router'
import { Badge } from './Badge'
import { Card, CardBody } from './Card'
import { Carousel } from './Carousel'

const featureSlides = [
  { id: 'one', label: '차분한 시작', content: <div className="carousel-feature feature-sage"><div><span>01 / BEGIN</span><h5>작업의 흐름을<br />가볍게 시작하세요.</h5><p>필요한 정보를 한곳에 모아 차분하게 살펴봅니다.</p><Link to="/style-guide/foundation">디자인 토큰 보기 <span aria-hidden="true">↗</span></Link></div><div className="feature-art feature-art-orbit" aria-hidden="true"><i /><i /><i /></div></div> },
  { id: 'two', label: '함께 정리', content: <div className="carousel-feature feature-sand"><div><span>02 / ORGANIZE</span><h5>작은 정보들이<br />하나의 흐름으로.</h5><p>관련된 내용을 명확하고 간결하게 연결합니다.</p><Link to="/style-guide/organisms/card">카드 살펴보기 <span aria-hidden="true">↗</span></Link></div><div className="feature-art feature-art-cards" aria-hidden="true"><i /><i /><i /></div></div> },
  { id: 'three', label: '명확한 기준', content: <div className="carousel-feature feature-dark"><div><span>03 / FOCUS</span><h5>중요한 순간에<br />집중할 수 있도록.</h5><p>명확한 상태와 동작을 일관되게 전달합니다.</p><Link to="/style-guide/molecules/alert">알림 살펴보기 <span aria-hidden="true">↗</span></Link></div><div className="feature-art feature-art-rings" aria-hidden="true"><i /><i /><i /></div></div> },
]
const cardSlides = [
  { id: 'one', label: '정리', title: '한눈에 보는 현황', text: '중요한 정보를 간결하게 정리합니다.', tag: 'OVERVIEW', number: '01' },
  { id: 'two', label: '탐색', title: '필요한 정보 찾기', text: '원하는 항목을 빠르게 탐색합니다.', tag: 'EXPLORE', number: '02' },
  { id: 'three', label: '관리', title: '작업을 이어가기', text: '변경 사항을 확인하고 다음 작업으로 이동합니다.', tag: 'MANAGE', number: '03' },
]
const quoteSlides = [
  { id: 'one', label: '첫 번째 메시지', quote: '좋은 도구는 해야 할 일에 집중할 여유를 만듭니다.', author: '작업 경험에 대한 생각' },
  { id: 'two', label: '두 번째 메시지', quote: '작은 일관성이 모여 편안한 사용 경험을 만듭니다.', author: '디자인에 대한 생각' },
]

export function CarouselGuide() {
  return <div className="button-guide carousel-guide">
    <h4>비주얼 콘텐츠</h4><p>색상과 도형으로 구분한 배너형 슬라이드입니다.</p><Carousel label="비주얼 콘텐츠 예시" slides={featureSlides} />
    <h4>정보 카드</h4><p>하나의 항목에 집중할 수 있는 간결한 카드형 구성입니다.</p><Carousel label="정보 카드 예시" variant="cards" slides={cardSlides.map((slide) => ({ id: slide.id, label: slide.label, content: <Card variant="outlined" className="carousel-info-card"><CardBody><div className="carousel-card-top"><Badge variant="primary">{slide.tag}</Badge><span>{slide.number}</span></div><h5>{slide.title}</h5><p>{slide.text}</p></CardBody></Card> }))} />
    <h4>메시지와 인용</h4><p>텍스트 중심 콘텐츠에 여백과 타이포그래피를 활용합니다.</p><Carousel label="메시지 예시" variant="quote" slides={quoteSlides.map((slide) => ({ id: slide.id, label: slide.label, content: <div className="carousel-quote"><span aria-hidden="true">“</span><blockquote>{slide.quote}</blockquote><p>{slide.author}</p></div> }))} />
    <p>자동으로 이동하지 않습니다. 화살표, 슬라이드 선택 버튼, 키보드 방향키 또는 터치 스와이프로 탐색할 수 있습니다.</p>
  </div>
}
