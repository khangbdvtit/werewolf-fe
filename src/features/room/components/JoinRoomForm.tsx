import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { parseRoomInput } from '../lib/parse-room-input'

const ERROR_MESSAGES = {
  INVALID: 'Mã hoặc link không hợp lệ.',
  FOREIGN_LINK: 'Link không thuộc ứng dụng.',
}

export function JoinRoomForm() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const result = parseRoomInput(value)
    if ('error' in result) {
      setError(ERROR_MESSAGES[result.error])
      return
    }
    void navigate(`/r/${result.code}`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-md flex-col gap-2">
      <label htmlFor="room-input" className="text-sm font-medium">
        Mã phòng hoặc link mời
      </label>
      <div className="flex gap-2">
        <input
          id="room-input"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
          placeholder="Nhập mã phòng hoặc dán link mời"
          aria-invalid={error !== null}
          aria-describedby={error ? 'room-input-error' : undefined}
          className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-primary px-4 py-2 font-medium whitespace-nowrap text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Vào phòng
        </button>
      </div>
      {error && (
        <p id="room-input-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}
