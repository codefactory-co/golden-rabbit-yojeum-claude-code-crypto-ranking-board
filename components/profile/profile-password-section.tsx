import { KeyRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ProfilePasswordSection() {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-white">비밀번호 변경</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-sm text-gray-400">
          주기적으로 비밀번호를 변경하여 계정을 안전하게 보호하세요.
        </p>
        <Button
          type="button"
          variant="outline"
          className="border-gray-700 bg-gray-900 text-gray-200 hover:bg-gray-800 hover:text-white"
        >
          <KeyRound className="mr-2 h-4 w-4" />
          비밀번호 변경
        </Button>
      </CardContent>
    </Card>
  )
}
