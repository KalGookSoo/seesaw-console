"use client"

import { useState } from "react"

import type { SignInRequest } from "@/types/auth"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SignInFormProps {
    onSubmit: (credentials: SignInRequest) => void
    isLoading?: boolean
}

export function SignInForm({ onSubmit, isLoading = false }: SignInFormProps) {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onSubmit({ username, password })
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="mx-auto w-full max-w-md space-y-6 rounded-lg border bg-card p-8 shadow-lg dark:border-input"
        >
            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-bold">로그인</h1>
                <p className="text-muted-foreground text-sm">
                    계정 정보를 입력하여 로그인하세요
                </p>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label
                        htmlFor="username"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        사용자명
                    </label>
                    <Input
                        id="username"
                        type="text"
                        placeholder="사용자명을 입력하세요"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        disabled={isLoading}
                        autoComplete="username"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="password"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        비밀번호
                    </label>
                    <Input
                        id="password"
                        type="password"
                        placeholder="비밀번호를 입력하세요"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        autoComplete="current-password"
                    />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "로그인 중..." : "로그인"}
                </Button>
            </div>
        </form>
    )
}
