import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="underline">
        Về trang chủ
      </Link>
    </main>
  )
}
