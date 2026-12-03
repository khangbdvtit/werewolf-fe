import { GoogleLogin } from '@react-oauth/google'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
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

/** Google sign-in (mock button while VITE_GOOGLE_AUTH_MOCK is on). `autoPrompt` opens Google One Tap. */
export function GoogleSignIn({
  onDone,
  autoPrompt = false,
}: {
  onDone?: () => void
  autoPrompt?: boolean
}) {
  const login = useMutation({ mutationFn: loginWithGoogle, onSuccess: () => onDone?.() })

  return (
    <div className="flex flex-col gap-2">
      {env.googleAuthMock ? (
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={login.isPending}
          onClick={() => {
            login.mutate(mockGoogleToken())
          }}
        >
          Tiếp tục với Google (mock)
        </Button>
      ) : (
        <div className="flex justify-center">
          <GoogleLogin
            useOneTap={autoPrompt}
            onSuccess={({ credential }) => {
              if (credential) login.mutate(credential)
            }}
          />
        </div>
      )}
      {login.isError && (
        <p role="alert" className="text-sm text-destructive">
          Không đăng nhập được với Google. Thử lại sau nhé.
        </p>
      )}
    </div>
  )
}
