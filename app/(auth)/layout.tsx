export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-mono text-green-400">
            CRYPTO RANKING
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            실시간 암호화폐 랭킹 대시보드
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
