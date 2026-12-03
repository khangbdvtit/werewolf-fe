import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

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
    <button
      type="button"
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
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-input px-4 py-2 font-medium hover:bg-secondary"
    >
      {state === 'copied' ? (
        <Check className="size-4" aria-hidden />
      ) : (
        <Copy className="size-4" aria-hidden />
      )}
      <span aria-live="polite">
        {state === 'copied' ? 'Đã sao chép' : state === 'failed' ? 'Không sao chép được' : label}
      </span>
    </button>
  )
}
