"use client"

import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"

const socialProviders = [
  { providerId: "google", label: "Google", bgColor: "bg-white text-gray-900 border border-gray-300 hover:bg-gray-50" },
  { providerId: "github", label: "GitHub", bgColor: "bg-gray-900 text-white hover:bg-gray-800" },
  { providerId: "kakao", label: "Kakao", bgColor: "bg-yellow-400 text-gray-900 hover:bg-yellow-300" },
  { providerId: "naver", label: "Naver", bgColor: "bg-green-500 text-white hover:bg-green-400" },
] as const

export function SocialButtons() {
  const handleSocialSignIn = (providerId: string) => {
    signIn(providerId, { callbackUrl: "/dashboard" })
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {socialProviders.map(({ providerId, label, bgColor }) => (
        <Button
          key={providerId}
          type="button"
          variant="outline"
          className={bgColor}
          onClick={() => handleSocialSignIn(providerId)}
        >
          {label}로 계속
        </Button>
      ))}
    </div>
  )
}
