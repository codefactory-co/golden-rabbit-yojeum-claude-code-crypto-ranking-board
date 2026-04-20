import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  return (
    <div className="min-h-[calc(100vh-57px)] flex flex-col items-center justify-center bg-background font-mono">
      <div className="text-center space-y-8 max-w-lg px-4">
        <div className="space-y-2">
          <h1 className="text-primary text-4xl font-bold tracking-widest">
            CRYPTO RANKING
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            실시간 상위 20개 암호화폐 시세를 터미널 스타일로 모니터링하세요.
          </p>
        </div>
        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-background font-mono"
            >
              로그인
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary text-background hover:bg-primary/90 font-mono">
              회원가입
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
