import { Camera } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ProfileImageSectionProps {
  name: string
  avatarUrl: string
}

export function ProfileImageSection({ name, avatarUrl }: ProfileImageSectionProps) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-white">프로필 이미지</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <Avatar className="h-24 w-24 border border-gray-800">
          <AvatarImage src={avatarUrl || "/placeholder-user.jpg"} alt={name} />
          <AvatarFallback className="bg-gray-800 text-xl text-gray-300">
            {name.slice(0, 1)}
          </AvatarFallback>
        </Avatar>
        <Button
          type="button"
          variant="outline"
          className="border-gray-700 bg-gray-900 text-gray-200 hover:bg-gray-800 hover:text-white"
        >
          <Camera className="mr-2 h-4 w-4" />
          이미지 변경
        </Button>
      </CardContent>
    </Card>
  )
}
