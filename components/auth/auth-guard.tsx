"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAppSelector } from "@/store/hooks"
import { selectIsAuthenticated } from "@/store/slices/auth-slice"

/**
 * 인증이 필요한 라우트를 보호하는 컴포넌트
 * 인증되지 않은 사용자는 /sign-in으로 리다이렉트됩니다.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  useEffect(() => {
    // 공개 경로 목록
    const publicPaths = ["/", "/sign-in"]
    // 정확히 루트("/")이거나, /sign-in 및 그 하위 경로만 공개 경로로 간주
    const isPublicPath =
      pathname === "/" ||
      pathname === "/sign-in" ||
      pathname.startsWith("/sign-in/")

    // 이미 인증된 상태에서 공개 경로에 접근하는 경우 → 대시보드로 이동
    if (isAuthenticated && isPublicPath && pathname !== "/cms/dashboard") {
      router.replace("/cms/dashboard")
      return
    }

    // 인증되지 않았고 보호된 경로에 접근하려는 경우 → 로그인 페이지로 이동
    if (!isAuthenticated && !isPublicPath && pathname !== "/sign-in") {
      router.replace("/sign-in")
    }
  }, [isAuthenticated, pathname, router])

  return <>{children}</>
}
