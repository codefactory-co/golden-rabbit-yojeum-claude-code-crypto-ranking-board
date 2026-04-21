"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SocialButtons } from "@/components/auth/SocialButtons"
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth"

export function LoginForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (formValues: LoginFormValues) => {
    setServerError(null)
    const result = await signIn("credentials", {
      email: formValues.email,
      password: formValues.password,
      redirect: false,
    })

    if (result?.error) {
      setServerError("이메일 또는 비밀번호가 올바르지 않습니다")
      return
    }

    router.push("/dashboard")
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-400">이메일</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-gray-400">비밀번호</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-sm text-red-500">{serverError}</p>
        )}

        <Button
          type="submit"
          className="w-full bg-green-400 text-black hover:bg-green-300 font-semibold"
          disabled={isSubmitting}
        >
          {isSubmitting ? "로그인 중..." : "로그인"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-700" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-gray-900 px-2 text-gray-500">또는</span>
        </div>
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-gray-400">
        계정이 없으신가요?{" "}
        <Link href="/register" className="text-green-400 hover:text-green-300 hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  )
}
