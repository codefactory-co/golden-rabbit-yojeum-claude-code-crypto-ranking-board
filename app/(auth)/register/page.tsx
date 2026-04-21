import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata = { title: "회원가입 | Crypto Ranking" }

export default function RegisterPage() {
  return (
    <>
      <h2 className="text-xl font-semibold text-center mb-6">회원가입</h2>
      <RegisterForm />
    </>
  )
}
