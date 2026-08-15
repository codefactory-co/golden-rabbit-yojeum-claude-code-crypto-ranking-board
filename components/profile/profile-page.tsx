import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProfileBioSection } from "@/components/profile/profile-bio-section"
import { ProfileImageSection } from "@/components/profile/profile-image-section"
import { ProfileLogoutSection } from "@/components/profile/profile-logout-section"
import { ProfilePasswordSection } from "@/components/profile/profile-password-section"

interface MockProfileUser {
  name: string
  email: string
  bio: string
  avatarUrl: string
}

const mockProfileUser: MockProfileUser = {
  name: "김민준",
  email: "minjun.kim@example.com",
  bio: "암호화폐와 블록체인 기술에 관심이 많은 개발자입니다. 시장 동향을 분석하고 투자 전략을 연구합니다.",
  avatarUrl: "/placeholder-user.jpg",
}

export function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="border-b border-gray-800">
            <Link
              href="/"
              className="flex w-fit items-center gap-1 text-sm text-gray-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              순위로 돌아가기
            </Link>
            <CardTitle className="text-2xl font-bold text-white">내 프로필</CardTitle>
            <p className="text-sm text-gray-400">{mockProfileUser.email}</p>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <ProfileImageSection name={mockProfileUser.name} avatarUrl={mockProfileUser.avatarUrl} />
              <ProfileBioSection bio={mockProfileUser.bio} />
              <ProfilePasswordSection />
              <ProfileLogoutSection />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
