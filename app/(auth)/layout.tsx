export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-mono text-primary">
            CRYPTO RANKING
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            실시간 암호화폐 랭킹 대시보드
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
