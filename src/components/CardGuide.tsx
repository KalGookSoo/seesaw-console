import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from './Badge'
import { Button } from './Button'
import { Card, CardBody, CardFooter, CardHeader } from './Card'
import { Progress } from './Display'

export function CardGuide() {
  const [saved, setSaved] = useState(false)
  return <div className="button-guide card-guide">
    <h4>기본 카드</h4><p>제목과 설명을 묶어 관련 정보를 보여줍니다.</p>
    <div className="card-guide-grid"><Card><CardBody><h5>워크스페이스 안내</h5><p>작업에 필요한 정보를 한 곳에서 확인합니다.</p></CardBody></Card><Card variant="outlined"><CardBody><h5>테두리 카드</h5><p>그림자 없이 주변 콘텐츠와 구분합니다.</p></CardBody></Card><Card variant="muted"><CardBody><h5>보조 카드</h5><p>배경색으로 영역을 가볍게 구분합니다.</p></CardBody></Card></div>
    <h4>상태와 요약</h4><p>수치와 상태를 텍스트로 함께 전달합니다.</p>
    <div className="card-guide-grid"><Card><CardHeader><h5>이번 달 작업</h5><Badge variant="success" dot>정상</Badge></CardHeader><CardBody><strong className="card-stat">128<span>건</span></strong><p>최근 집계된 작업 수입니다.</p></CardBody></Card><Card><CardHeader><h5>진행 상태</h5><Badge variant="primary">진행 중</Badge></CardHeader><CardBody><Progress label="작업 진행" value={65} /><p>전체 작업의 65%를 완료했습니다.</p></CardBody></Card></div>
    <h4>이미지와 콘텐츠</h4><p>이미지, 본문, 링크를 조합한 카드입니다.</p>
    <div className="card-guide-grid"><Card><div className="card-media"><img src="/seesaw-symbol.svg" alt="Seesaw 심볼" /></div><CardBody><h5>디자인 토큰</h5><p>일관된 인터페이스를 위한 색상과 간격을 확인합니다.</p></CardBody><CardFooter><Link to="/style-guide/foundation" className="text-link">디자인 토큰 보기 →</Link></CardFooter></Card><Card><CardHeader><h5>긴 내용</h5><Badge>안내</Badge></CardHeader><CardBody><p>카드의 제목과 설명이 길어져도 내용을 생략하지 않고 사용할 수 있는 너비에 맞춰 자연스럽게 줄바꿈합니다.</p><p className="card-long-text">workspace-example-with-a-very-long-identifier.example.com</p></CardBody></Card></div>
    <h4>동작이 있는 카드</h4><p>카드 전체를 중첩된 버튼으로 만들지 않고 필요한 동작을 명확히 구분합니다.</p>
    <div className="card-guide-grid"><Card><CardBody><h5>즐겨찾기</h5><p>자주 사용하는 항목을 저장합니다.</p></CardBody><CardFooter><Button variant="secondary" size="small" aria-pressed={saved} onClick={() => setSaved((value) => !value)}>{saved ? '저장됨' : '저장하기'}</Button><span role="status">{saved ? '즐겨찾기에 저장했습니다.' : ''}</span></CardFooter></Card></div>
  </div>
}
