import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// 쿠키 키 상수 정의
const COOKIE = {
  ACCESS_TOKEN: 'access_token',
  CURRENT_SITE: 'current_site'
} as const;

// 인증 여부 확인 (서버 사이드 쿠키 확인)
function isAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get('Authorization')?.value || req.cookies.get(COOKIE.ACCESS_TOKEN)?.value;
  return Boolean(token);
}

// 사이트 선택 여부 확인
function hasSite(req: NextRequest): boolean {
  return Boolean(req.cookies.get(COOKIE.CURRENT_SITE)?.value);
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const authed = isAuthenticated(req);
  const siteExists = hasSite(req);

  // 1. 로그인 페이지 처리
  if (pathname === '/sign-in') {
    if (authed) {
      // 이미 로그인 된 상태라면
      if (siteExists) {
        // 사이트까지 선택되어 있으면 대시보드로
        const url = req.nextUrl.clone();
        url.pathname = '/cms/dashboard';
        return NextResponse.redirect(url);
      }
      // 사이트 선택이 안되어 있으면 사이트 선택 페이지로
      const url = req.nextUrl.clone();
      url.pathname = '/sign-in/sites';
      return NextResponse.redirect(url);
    }
    // 미로그인 상태면 로그인 페이지 보여줌 + 남아있는 사이트 쿠키는 정리
    if (siteExists) {
      const res = NextResponse.next();
      res.cookies.delete(COOKIE.CURRENT_SITE);
      return res;
    }
    return NextResponse.next();
  }

  // 2. 사이트 선택 페이지 처리
  if (pathname === '/sign-in/sites') {
    if (!authed) {
      // 로그인 안되어 있으면 로그인 페이지로
      const url = req.nextUrl.clone();
      url.pathname = '/sign-in';
      const res = NextResponse.redirect(url);
      if (siteExists) {
        res.cookies.delete(COOKIE.CURRENT_SITE);
      }
      return res;
    }
    // 로그인 되어 있으면 사이트 선택 페이지 보여줌
    return NextResponse.next();
  }

  // 3. 그 외 보호된 페이지들 (대시보드 등)
  if (!authed) {
    // 로그인 안되어 있으면 로그인 페이지로
    const url = req.nextUrl.clone();
    url.pathname = '/sign-in';
    const res = NextResponse.redirect(url);
    if (siteExists) {
      res.cookies.delete(COOKIE.CURRENT_SITE);
    }
    return res;
  }

  // 로그인 되어 있는데 사이트 선택이 안되어 있으면
  if (!siteExists) {
    const url = req.nextUrl.clone();
    url.pathname = '/sign-in/sites';
    return NextResponse.redirect(url);
  }

  // 로그인O + 사이트O -> 정상 접근
  return NextResponse.next();
}

// 모든 라우트에 적용하되, 정적 파일 및 API 등은 필요에 따라 제외 가능
export const config = {
  matcher: [
    // 앱의 모든 페이지를 대상으로 하되, 정적/이미지/아이콘 등은 제외
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|icons/|images/|api/|sw.js).*)'
  ]
};
