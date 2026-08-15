import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ProfileBioSectionProps {
  bio: string
}

export function ProfileBioSection({ bio }: ProfileBioSectionProps) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg font-semibold text-white">소개</CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-gray-700 bg-gray-900 text-gray-200 hover:bg-gray-800 hover:text-white"
        >
          <Pencil className="mr-2 h-4 w-4" />
          수정
        </Button>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-gray-300">{bio}</p>
      </CardContent>
    </Card>
  )
}
