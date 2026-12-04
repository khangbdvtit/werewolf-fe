import { GoogleLogin, useGoogleOAuth } from '@react-oauth/google'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { env } from '@/lib/env'
import { loginWithGoogle } from '../api'

const MOCK_SUB_KEY = 'werewolf-mock-google-sub'

/** BE mock token `mock:<sub>:<displayName>`; the sub is kept per browser so it stays the same user. */
function mockGoogleToken() {
  let sub = localStorage.getItem(MOCK_SUB_KEY)
  if (!sub) {
    sub = crypto.randomUUID().slice(0, 8)
    localStorage.setItem(MOCK_SUB_KEY, sub)
  }
  return `mock:${sub}:Google ${sub.slice(0, 4)}`
}

const GOOGLE_REFUSED =
  'Google chưa cho đăng nhập: cửa sổ Google bị đóng hoặc bị trình duyệt chặn. Cho phép cửa sổ bật lên rồi thử lại, hoặc chơi với tư cách khách.'

function backendMessage(error: Error) {
  if (error instanceof ApiError && error.code === 'INVALID_GOOGLE_TOKEN')
    return 'Máy chủ không chấp nhận tài khoản Google này. Đăng nhập Google lại, hoặc chơi với tư cách khách.'
  return 'Không đăng nhập được với Google. Thử lại sau nhé.'
}

/** Real Google button (Google Identity Services, ID token). Needs GoogleOAuthProvider (App). */
function RealGoogleButton({
  autoPrompt,
  onCredential,
  onGoogleError,
}: {
  autoPrompt: boolean
  onCredential: (idToken: string) => void
  onGoogleError: () => void
}) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth()
  return (
    <div className="flex min-h-11 justify-center">
      {scriptLoadedSuccessfully ? (
        <GoogleLogin
          useOneTap={autoPrompt}
          onSuccess={({ credential }) => {
            if (credential) onCredential(credential)
            else onGoogleError()
          }}
          onError={onGoogleError}
        />
      ) : (
        // shortcut: the provider gives no "script failed" state here, so the hint covers slow and blocked loads alike.
        <p role="status" className="text-center text-sm text-muted-foreground">
          Đang tải nút Google… Nếu nút không hiện, tắt chặn quảng cáo cho trang này hoặc chơi với tư
          cách khách.
        </p>
      )}
    </div>
  )
}

/** Google sign-in (mock button while VITE_GOOGLE_AUTH_MOCK is on). `autoPrompt` opens Google One Tap. */
export function GoogleSignIn({
  onDone,
  autoPrompt = false,
}: {
  onDone?: () => void
  autoPrompt?: boolean
}) {
  const [googleError, setGoogleError] = useState(false)
  const login = useMutation({ mutationFn: loginWithGoogle, onSuccess: () => onDone?.() })
  const signIn = (idToken: string) => {
    setGoogleError(false)
    login.mutate(idToken)
  }

  const error = googleError ? GOOGLE_REFUSED : login.error && backendMessage(login.error)

  return (
    <div className="flex flex-col gap-2">
      {env.googleAuthMock ? (
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={login.isPending}
          onClick={() => {
            signIn(mockGoogleToken())
          }}
        >
          Tiếp tục với Google (mock)
        </Button>
      ) : (
        <RealGoogleButton
          autoPrompt={autoPrompt}
          onCredential={signIn}
          onGoogleError={() => {
            login.reset()
            setGoogleError(true)
          }}
        />
      )}
      {login.isPending && (
        <p role="status" className="text-center text-sm text-muted-foreground">
          Đang đăng nhập…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
