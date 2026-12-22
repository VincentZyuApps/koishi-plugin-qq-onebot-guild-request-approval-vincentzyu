import { clearTimeout, setTimeout } from 'node:timers'
import { Bot, Session } from 'koishi'
import type { Config } from './config'

export interface Application {
  requestId: string
  applicant: string
  nickname: string
  verification: string
  createdAt: Date
}

interface QQRequest {
  join_request_id?: string
  member_openid?: string
  username?: string
  apply_at?: string
  auto_approved?: unknown
  verify_info?: {
    verify_message?: string
    review_qa_list?: { question: string, answer: string }[]
  }
}

interface QQEvent {
  t?: string
  d?: QQRequest & {
    group_openid?: string
    message_scene?: { ext?: string[] }
  }
}

interface QQBot extends Bot {
  registerJoinRequest?(group: string, member: string, request: string): void
  internal: {
    getQuoteReference?(group: string, message: string): string | undefined
    getJoinRequestList?(group: string, options: { limit: number }): Promise<{ list: QQRequest[] }>
  }
}

interface OneBotEvent {
  sub_type?: string
  request_type?: string
  flag?: string
  comment?: string
  time?: number
  message?: { type: string, data: { id?: string } }[]
}

export function enabled(config: Config, session: Session, group = session.guildId) {
  if (!group) return false
  if (!config.enableGroupsWhitelist) return true
  const key = session.platform + ':' + group
  return config.groupsWhitelist.some(entry => {
    const value = entry.trim()
    return value === group || value === key
  })
}

export function isGroup(session: Session) {
  return ['qq', 'onebot'].includes(session.platform) && !session.isDirect &&
    !!session.selfId && !!session.userId && !!session.guildId && session.channelId === session.guildId
}

// 部分 Fork 只读旧字段 group_id。Koishi 附加频道数据前，补全有明确来源的群消息。
export function fillQQGroup(session: Session, config: Config) {
  if (session.platform !== 'qq' || session.isDirect || (session.guildId && session.channelId)) return
  const raw = session.event._data as QQEvent
  if (raw?.t !== 'GROUP_AT_MESSAGE_CREATE' && raw?.t !== 'GROUP_MESSAGE_CREATE') return
  const group = raw.d?.group_openid
  if (!group) return
  if (!enabled(config, session, group) && !/(入群审批|greq)\s+(状态|status)\s*$/.test(session.content)) return
  if ((session.guildId && session.guildId !== group) || (session.channelId && session.channelId !== group)) return
  session.guildId = session.channelId = group
}

// 限制不可信文本的长度和排版，避免伪造下一行审批提示或平台特殊标签。
function display(input: string | undefined, limit: number) {
  const text = String(input ?? '').replace(/[\s\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/gu, ' ')
    .replace(/</g, '＜').replace(/>/g, '＞').replace(/@/g, '＠').replace(/\[CQ:/gi, '［CQ:').trim()
  const chars = Array.from(text)
  return chars.length > limit ? chars.slice(0, limit).join('') + '…' : text
}

function applicationTime(timestamp?: number) {
  const now = Date.now()
  return new Date(timestamp > 0 ? Math.min(now, timestamp) : now)
}

function qqApplication(data: QQRequest, config: Config, session?: Session): Application | undefined {
  if (data.auto_approved) return
  const requestId = data.join_request_id || session?.messageId
  const applicant = data.member_openid || session?.userId
  if (!requestId || !applicant) return
  const info = data.verify_info
  const answers = info?.review_qa_list?.map(({ question, answer }) => question + ' → ' + answer).join(' / ')
  return {
    requestId,
    applicant,
    nickname: display(data.username || session?.event.user?.name, 48),
    verification: config.showVerification ? display(info?.verify_message || answers || session?.content, 360) : '',
    createdAt: applicationTime(Date.parse(data.apply_at) || session?.timestamp),
  }
}

export function readApplication(session: Session, config: Config): Application | undefined {
  if (session.platform === 'qq') {
    const { d } = (session.event._data ?? {}) as QQEvent
    if (d?.group_openid && d.group_openid !== session.guildId) return
    return qqApplication(d || {}, config, session)
  }
  const raw = (session.event._data ?? {}) as OneBotEvent
  if ((raw.request_type && raw.request_type !== 'group') || (raw.sub_type && raw.sub_type !== 'add')) return
  const requestId = raw.flag || session.messageId
  if (!requestId || !session.userId) return
  return {
    requestId,
    applicant: session.userId,
    nickname: display(session.event.user?.name, 48),
    verification: config.showVerification ? display(raw.comment ?? session.content, 360) : '',
    createdAt: applicationTime(raw.time * 1000 || session.timestamp),
  }
}

export async function loadNickname(bot: Bot, applicant: string) {
  // OneBot 的申请事件一般只有 QQ 号。陌生人查询失败或超时仍要发出通知。
  let timer: ReturnType<typeof setTimeout>
  try {
    const user = await Promise.race([
      bot.getUser(applicant),
      new Promise<undefined>(resolve => { timer = setTimeout(() => resolve(undefined), 3000) }),
    ])
    return display(user?.name, 48)
  } catch {
    return ''
  } finally {
    clearTimeout(timer)
  }
}

export function avatarUrl(bot: Bot, applicant: string) {
  if (bot.platform === 'onebot' && /^\d+$/.test(applicant)) {
    return 'https://q.qlogo.cn/headimg_dl?dst_uin=' + applicant + '&spec=640'
  }
  // QQ 申请里没有头像，沿用适配器的 QQ 头像地址，避免把 OpenID 传给第三方查询服务。
  const appId = (bot.config as { id?: string })?.id
  if (bot.platform === 'qq' && appId && /^[\w-]+$/.test(applicant)) {
    return 'https://q.qlogo.cn/qqapp/' + encodeURIComponent(appId) + '/' + applicant + '/640'
  }
}

export function noticeRefs(session: Session, ids: string[]) {
  const refs = new Set(ids.filter(Boolean).map(String))
  if (session.platform === 'qq') {
    const { internal } = session.bot as QQBot
    for (const id of ids) {
      const ref = internal?.getQuoteReference?.(session.guildId, id)
      if (ref) refs.add(ref)
    }
  }
  return [...refs]
}

export function quoteRefs(session: Session) {
  const refs = new Set<string>()
  if (session.quote?.id) refs.add(String(session.quote.id))
  if (session.platform === 'qq') {
    const raw = session.event._data as QQEvent
    const ext = raw?.d?.message_scene?.ext
    if (Array.isArray(ext)) {
      for (const item of ext) {
        const ref = /^ref_msg_idx=(REFIDX_.+)$/.exec(item)?.[1]
        if (ref) refs.add(ref)
      }
    }
  } else {
    // OneBot 的 get_msg 失败时，适配器可能未设置 session.quote。
    const raw = session.event._data as OneBotEvent
    const first = Array.isArray(raw?.message) ? raw.message[0] : undefined
    if (first?.type === 'reply' && first.data?.id != null) refs.add(String(first.data.id))
  }
  return refs
}

export async function fetchQQRequests(session: Session, config: Config) {
  const { internal } = session.bot as QQBot
  if (!internal?.getJoinRequestList) return
  const result = await internal.getJoinRequestList(session.guildId, { limit: 50 })
  return (result.list ?? []).map(item => qqApplication(item, config)).filter(Boolean)
}

export async function submit(session: Session, item: Application, approve: boolean, reason?: string) {
  if (session.platform === 'qq') {
    // adapter-qq-crack 的申请映射只在内存中，重启后根据持久化记录重建。
    const bot = session.bot as QQBot
    bot.registerJoinRequest?.(session.guildId, item.applicant, item.requestId)
  }
  await session.bot.handleGuildMemberRequest(item.requestId, approve, approve ? undefined : reason)
}
