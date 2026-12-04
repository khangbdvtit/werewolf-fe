import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/** Password field with a show/hide toggle (design S1, S5). */
export function PasswordInput(props: Omit<ComponentProps<typeof Input>, 'type'>) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <Input
        {...props}
        type={shown ? 'text' : 'password'}
        autoComplete="off"
        className="h-12 bg-input/40 pr-12"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={shown}
        onClick={() => {
          setShown((s) => !s)
        }}
        className="absolute top-0 right-0 size-12"
      >
        {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Button>
    </div>
  )
}
