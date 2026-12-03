/** Only same-app paths, so `?next=` cannot redirect off-site. */
export function safeNext(next: string | null) {
  return next?.startsWith('/') && !next.startsWith('//') ? next : '/'
}
