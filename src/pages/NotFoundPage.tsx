import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Button asChild variant="outline" className="h-11">
        <Link to="/">Về trang chủ</Link>
      </Button>
    </main>
  )
}
