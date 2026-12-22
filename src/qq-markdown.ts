import { h, Session } from 'koishi'
import type { RecordRow } from './store'

// 与普通通知的文本清洗分开，避免昵称或验证信息生成链接、图片、指令或 @。
function literal(value: string) {
  return value.replace(/[\r\n]+/g, ' ').replace(/[\\`*_~#|!\[\]()<>@&]/g,
    char => String.fromCharCode(char.charCodeAt(0) + 0xfee0))
}

// 数据库重建后编号可能重用。用申请指纹区分旧按钮，不向客户端发送平台申请凭据。
export function qqButtonId(row: RecordRow, approve: boolean) {
  return 'greq_' + (approve ? 'y' : 'n') + '_' + row.fingerprint.slice(0, 16)
}

function button(row: RecordRow, approve: boolean) {
  const label = approve ? '✅ y 同意' : '❌ n 拒绝'
  return {
    id: qqButtonId(row, approve),
    render_data: { label, visited_label: label, style: approve ? 1 : 0 },
    action: {
      type: 1,
      // QQ 管理员与 Koishi 审核人不一定相同。收到回调后按点击者身份鉴权。
      permission: { type: 2 },
      data: 'greq:' + row.id + (approve ? ':y' : ':n'),
      unsupport_tips: '请发送「入群审批 列表」按编号处理',
    },
  }
}

export function qqNotice(row: RecordRow, showVerification: boolean, avatar?: string) {
  const lines = ['## 📨 入群申请 #' + row.id]
  if (avatar) lines.push('![申请人头像 #128px #128px](' + avatar + ')')
  lines.push('**申请用户**　' + literal(row.nickname || row.applicant))
  if (showVerification) lines.push('**验证信息**　' + literal(row.verification || '未提供'))
  lines.push('> 审核人可直接点击下方按钮，或引用本通知回复 y / n。')
  return h('qq:rawmarkdown', {
    markdown: { content: lines.join('\n\n') },
    keyboard: { content: { rows: [{ buttons: [button(row, true), button(row, false)] }] } },
  })
}

interface Interaction {
  t?: string
  d?: {
    id?: string
    type?: number
    chat_type?: number
    group_openid?: string
    group_member_openid?: string
  }
}

export function readQQButton(session: Session) {
  const button = session.event.button as { id?: string, data?: string } | undefined
  if (typeof button?.data !== 'string' || typeof button.id !== 'string') return
  const match = /^greq:([1-9]\d{0,9}):([yn])$/.exec(button.data)
  if (!match || !/^greq_[yn]_[a-f0-9]{16}$/.test(button.id)) return

  // 两版适配器会把多种互动映射成 interaction/button，只接收群聊消息按钮。
  const raw = session.event._data as Interaction | undefined
  const d = raw?.d
  if (raw?.t && raw.t !== 'INTERACTION_CREATE') return
  if (d?.type != null && d.type !== 11) return
  if (d?.chat_type != null && d.chat_type !== 1) return
  if (d?.group_openid && d.group_openid !== session.guildId) return
  if (d?.group_member_openid && d.group_member_openid !== session.userId) return
  return { id: Number(match[1]), approve: match[2] === 'y', buttonId: button.id, interactionId: d?.id }
}

export async function acknowledgeQQButton(session: Session, interactionId?: string) {
  // 默认由适配器自动应答。手动模式下只确认收到点击，审批结果另行发送。
  if (!interactionId || !(session.bot.config as { manualAcknowledge?: boolean })?.manualAcknowledge) return
  const internal = session.bot.internal as {
    acknowledgeInteraction(id: string, data: { code: number }): Promise<unknown>
  }
  await internal.acknowledgeInteraction(interactionId, { code: 0 })
}

// 只在 QQ 明确拒绝格式、键盘或图片时降级。超时、审核中、限频及内容风控不重发。
const formatErrors = new Set([
  22006, 304036, 304061, 305007, 340069, 40034004, 40034008, 40034009, 40034010,
  40034011, 40034029, 40034106, 40034108, 40034109, 40034124, 40034127, 40054007, 40054010,
])

export function rejectedQQFormat(error: unknown): boolean {
  if (error instanceof AggregateError) {
    return error.errors.length > 0 && error.errors.every(rejectedQQFormat)
  }
  const err = error as { code?: number, message?: string, response?: { data?: { code?: number, err_code?: number } } }
  const data = err?.response?.data
  // adapter-qq-crack 把 HTTP 错误转成带方括号错误码的 Error。
  const code = data?.err_code ?? data?.code ?? err?.code ?? /^QQ 消息发送失败 \[(\d+)\]/.exec(err?.message)?.[1]
  return formatErrors.has(Number(code))
}
