"use client"

import type { SignInRequest } from "@/types/auth"
import { SignInForm } from "@/components/auth/sign-in-form"

export default function SignInPage() {
  const handleSignIn = async (credentials: SignInRequest) => {
    // TODO: Redux Toolkit을 사용한 로그인 로직 구현
    // TODO: useFetch를 사용하여 POST /sign-in 요청
    // TODO: accessToken, refreshToken 저장
    console.log("Sign in credentials:", credentials)
  }

  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8">
      <SignInForm onSubmit={handleSignIn} />
    </section>
  )
}
