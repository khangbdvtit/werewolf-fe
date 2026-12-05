import { ApiError } from '@/lib/api'
import { MIN_PLAYERS } from '../api'

export const JOIN_ERRORS: Record<string, string> = {
  ROOM_NOT_FOUND: 'Phòng không tồn tại hoặc đã kết thúc.',
  ROOM_FULL: 'Phòng đã đầy.',
  GAME_IN_PROGRESS: 'Ván đang diễn ra, chưa vào được.',
  ROOM_LOCKED: 'Chủ phòng đã khoá phòng, chưa vào được.',
  KICKED: 'Chủ phòng đã mời bạn ra khỏi phòng này.',
}

export const START_ERRORS: Record<string, string> = {
  NOT_ENOUGH_PLAYERS: `Cần ít nhất ${String(MIN_PLAYERS)} người để bắt đầu.`,
  GAME_IN_PROGRESS: 'Ván đã bắt đầu.',
  FORBIDDEN: 'Chỉ chủ phòng mới bắt đầu được.',
  ROLE_COUNT_MISMATCH: 'Số vai chưa khớp số người chơi.',
}

export const isCode = (error: unknown, ...codes: string[]) =>
  error instanceof ApiError && codes.includes(error.code)

export function errorMessage(error: unknown, messages: Record<string, string>) {
  return (error instanceof ApiError && messages[error.code]) || 'Có lỗi xảy ra, thử lại sau nhé.'
}
