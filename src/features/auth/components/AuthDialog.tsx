import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { GoogleSignIn } from './GoogleSignIn'
import { GuestForm } from './GuestForm'

/**
 * Asks a signed-out user to sign in with Google or pick a guest name.
 * Signing in updates the auth store, so the caller re-renders into the page they wanted.
 */
export function AuthDialog({ onCancel }: { onCancel: () => void }) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel()
      }}
    >
      <DialogContent className="gap-4 rounded-card sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Vào làng với tên gì?</DialogTitle>
          <DialogDescription>
            Đăng nhập Google, hoặc đặt tên để chơi với tư cách khách.
          </DialogDescription>
        </DialogHeader>
        <GoogleSignIn />
        <p className="text-center text-sm text-muted-foreground">hoặc</p>
        <GuestForm />
      </DialogContent>
    </Dialog>
  )
}
