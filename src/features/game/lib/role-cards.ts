import type { Role } from '@/features/room/api'

/** Role card text from docs/design/assets/role-card-preview.html. `**x**` marks emphasis. */
export type RoleCardText = { line: string; night: string; win: string; tactic: string }

const VILLAGE_WIN = 'Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.'
const WOLF_WIN =
  'Giành chiến thắng khi số **Ma Sói bằng hoặc nhiều hơn** tổng số Dân Làng còn sống sót.'

export const ROLE_CARD: Record<Role, RoleCardText> = {
  VILLAGER: {
    line: 'Một lá phiếu, một đôi tai tinh tường.',
    night: 'Bạn không có kỹ năng ban đêm. Hãy ngủ yên và chờ trời sáng.',
    win: VILLAGE_WIN,
    tactic:
      'Lắng nghe, đối chiếu lời của mọi người. **Bỏ phiếu có lý lẽ** thay vì theo cảm tính hay đám đông.',
  },
  WEREWOLF: {
    line: 'Săn mồi trong bóng tối, giả làm dân lành dưới ánh ngày.',
    night:
      'Mỗi đêm, bạn thức dậy cùng đồng bọn, nhận diện nhau trong bóng tối và thống nhất chọn **1 nạn nhân** để hạ sát.',
    win: WOLF_WIN,
    tactic:
      'Ban ngày hãy hòa nhập như một dân làng vô tội, dẫn dắt thảo luận khéo léo và ưu tiên loại bỏ **Tiên Tri** hoặc **Bảo Vệ**.',
  },
  CURSED_WOLF: {
    line: 'Một vết cắn đủ kéo cả làng vào bóng tối.',
    night:
      'Bạn thức dậy cùng bầy Sói. **Một lần duy nhất trong ván**, thay vì giết nạn nhân đêm đó, bạn có thể **nguyền** họ: người này không chết mà trở thành Ma Sói.',
    win: WOLF_WIN,
    tactic:
      'Giữ lời nguyền cho lúc làng bắt đầu nghi ngờ bạn. Nguyền một người **có vai trò mạnh** sẽ lật cả thế trận.',
  },
  // Not in the design preview: written from GAME_RULES §1 (MINION), same voice as the others.
  MINION: {
    line: 'Lòng theo Sói, mặt vẫn là dân làng.',
    night:
      'Đêm đầu tiên, bạn được biết **ai là Ma Sói**. Sau đó bạn không thức dậy nữa, và bầy Sói **không biết** bạn là ai.',
    win: 'Thắng cùng phe Ma Sói, khi số **Ma Sói bằng hoặc nhiều hơn** số người còn lại (tính cả bạn).',
    tactic:
      'Tiên Tri soi bạn ra **không phải Sói**: hãy dùng điều đó để che cho bầy Sói và kéo phiếu về phía dân làng.',
  },
  SEER: {
    line: 'Mỗi đêm nhìn thấu một linh hồn.',
    night: 'Mỗi đêm, bạn chọn **1 người** để biết họ có phải Ma Sói hay không.',
    win: VILLAGE_WIN,
    tactic:
      'Đừng lộ diện quá sớm. Chia sẻ thông tin vừa đủ để dẫn dắt làng mà **không thành mục tiêu** của Ma Sói.',
  },
  BODYGUARD: {
    line: 'Đêm đêm che chở một người khỏi nanh sói.',
    night:
      'Mỗi đêm, bạn chọn **1 người** để bảo vệ: nếu bị Ma Sói tấn công, người đó vẫn sống sót. Bạn không được bảo vệ cùng một người 2 đêm liên tiếp.',
    win: VILLAGE_WIN,
    tactic:
      'Đoán xem Ma Sói nhắm vào ai: thường là người nói chuẩn. **Giữ kín vai trò** để không thành mục tiêu.',
  },
  WITCH: {
    line: 'Một bình cứu, một bình độc, và chỉ một lần dùng.',
    night:
      'Bạn có **2 bình thuốc, mỗi bình dùng 1 lần cả ván**: bình cứu hồi sinh nạn nhân của Ma Sói đêm đó (kể cả chính bạn), bình độc giết 1 người bạn chọn.',
    win: VILLAGE_WIN,
    tactic:
      'Đừng vội dùng bình độc theo cảm tính. **Chờ bằng chứng**, và cân nhắc giữ bình cứu cho chính mình hoặc Tiên Tri.',
  },
  HUNTER: {
    line: 'Ngã xuống cũng phải kéo theo một kẻ.',
    night:
      'Bạn không có kỹ năng ban đêm. **Khi bị loại** (ban đêm hay bị làng treo cổ), bạn được bắn **1 người** chết theo ngay lập tức.',
    win: VILLAGE_WIN,
    tactic:
      'Cứ tỏ ra đáng ngờ cũng được: Ma Sói sợ giết bạn. Khi bắn, **chọn người bạn nghi nhất**, đừng bắn bừa.',
  },
  SILENCER: {
    line: 'Một câu thần chú, một cái miệng khép lại.',
    night:
      'Mỗi đêm, bạn chọn **1 người chơi**. Người đó bị **câm lặng** cả ngày hôm sau và **không thể làm gì**: không nói, không chat, không bỏ phiếu.',
    win: VILLAGE_WIN,
    tactic:
      'Câm lặng người **nói nhiều và dẫn dắt làng**: họ không thể làm gì suốt cả ngày. Đừng lộ vai.',
  },
}
