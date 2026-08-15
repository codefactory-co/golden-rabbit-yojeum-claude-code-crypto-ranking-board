import { LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ProfileLogoutSection() {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-white">로그아웃</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-sm text-gray-400">현재 기기에서 로그아웃합니다.</p>
        <Button type="button" variant="destructive">
          <LogOut className="mr-2 h-4 w-4" />
          로그아웃
        </Button>
      </CardContent>
    </Card>
  )
}
