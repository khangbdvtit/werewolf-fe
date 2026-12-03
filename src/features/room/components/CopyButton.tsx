import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const id = setTimeout(() => {
      setState('idle')
    }, 2000)
    return () => {
      clearTimeout(id)
    }
  }, [state])

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11"
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => {
            setState('copied')
          },
          () => {
            setState('failed')
          },
        )
      }}
    >
      {state === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">
        {state === 'copied' ? 'Đã sao chép' : state === 'failed' ? 'Không sao chép được' : label}
      </span>
    </Button>
  )
}
