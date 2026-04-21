import { LoginForm } from "@/components/auth/LoginForm"

export const metadata = { title: "로그인 | Crypto Ranking" }

export default function LoginPage() {
  return (
    <>
      <h2 className="text-xl font-semibold text-center mb-6">로그인</h2>
      <LoginForm />
    </>
  )
}
