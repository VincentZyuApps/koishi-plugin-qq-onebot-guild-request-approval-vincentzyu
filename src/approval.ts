import { Context, h, Session } from 'koishi'
import type { Config } from './config'
import { avatarUrl, fetchQQRequests, loadNickname, noticeRefs, readApplication, submit } from './platform'
import { qqButtonId, qqNotice, rejectedQQFormat } from './qq-markdown'
import { RecordRow, RequestStore } from './store'

const missing = '本群没有这条待审申请，可能已处理或过期。请用「入群审批 列表」核对。'

function applicantLabel(item: Pick<RecordRow, 'nickname' | 'applicant'>, platform: string) {
  if (!item.nickname) return item.applicant
  return platform === 'onebot' ? item.nickname + '（' + item.applicant + '）' : item.nickname
}

export class Approval {
  private store: RequestStore
  private busy = new Set<number>()

  constructor(private ctx: Context, private config: Config) {
    this.store = new RequestStore(ctx, config)
  }

  private describe(session: Session, item: RecordRow) {
    const lines = [
      '【入群申请 #' + item.id + '】',
      '申请用户　' + applicantLabel(item, session.platform),
    ]
    if (this.config.showVerification) lines.push('验证信息　' + (item.verification || '未提供'))
    const hint = '引用本通知回复 y 同意 / n 拒绝'
    if (session.platform === 'onebot') {
      lines.push('', '< ' + hint)
    } else {
      lines.push(hint + '（仅收 @ 时请同时 @机器人）',
        '或发送「入群审批 同意 ' + item.id + '」「入群审批 拒绝 ' + item.id + ' 理由」')
    }
    return h.text(lines.join('\n'))
  }

  private async notify(session: Session, row: RecordRow) {
    const avatar = this.config.showAvatar ? avatarUrl(session.bot, row.applicant) : undefined
    const useMarkdown = session.platform === 'qq' && this.config.qqUseMarkdown
    // 入群申请 ID 不能当作被动回复的 msg_id。始终主动发到原群。
    if (useMarkdown) {
      try {
        const notice = qqNotice(row, this.config.showVerification, avatar)
        return await session.bot.sendMessage(session.guildId, notice)
      } catch (error) {
        if (!rejectedQQFormat(error)) throw error
        this.ctx.logger.warn('QQ 拒绝了申请 #%d 的 Markdown 通知，改用普通通知。', row.id)
      }
    }

    const text = this.describe(session, row)
    if (avatar) {
      try {
        const ids = await session.bot.sendMessage(session.guildId, [h.image(avatar), text])
        if (ids.length || useMarkdown) return ids
      } catch (error) {
        if (useMarkdown && !rejectedQQFormat(error)) throw error
        this.ctx.logger.warn('申请 #%d 的头像通知失败，改发纯文字。', row.id)
      }
    }
    return session.bot.sendMessage(session.guildId, text)
  }

  async receive(session: Session) {
    const application = readApplication(session, this.config)
    if (!application) return
    const row = await this.store.add(session, application)
    if (!row) return
    if (!row.nickname && session.platform === 'onebot') {
      row.nickname = await loadNickname(session.bot, row.applicant)
    }

    let ids: string[] = []
    try {
      ids = await this.notify(session, row)
    } catch {
      // 不打印平台错误正文，其中可能带有验证信息或访问凭据。
    }
    await this.store.attachNotice(row, noticeRefs(session, ids))
    if (!ids.length) {
      this.ctx.logger.warn('申请 #%d 未取得通知消息 ID，已保留待审。请检查主动发送权限并用「入群审批 列表」核对。', row.id)
    }
  }

  async list(session: Session, page: number) {
    const rows = await this.store.list(session)
    if (!rows.length) return '本群暂无待审申请。'
    const pages = Math.ceil(rows.length / 10)
    if (page > pages) return '本群待审列表共 ' + pages + ' 页。'
    const lines = rows.slice((page - 1) * 10, page * 10)
      .map(item => '#' + item.id + '　' + applicantLabel(item, session.platform))
    return h.text(['本群待审 ' + rows.length + ' 条（' + page + '/' + pages + '）', ...lines,
      '发送「入群审批 详情 编号」查看。'].join('\n'))
  }

  async detail(session: Session, id: number) {
    const row = await this.store.find(session, id)
    if (!row) return missing
    // 详情消息本身不登记为可审批的原始通知。
    const info = this.config.showVerification ? '\n验证信息　' + (row.verification || '未提供') : ''
    return h.text('#' + row.id + '　' + applicantLabel(row, session.platform) + info +
      '\n请用「入群审批 同意 ' + id + '」或「入群审批 拒绝 ' + id + ' 理由」。')
  }

  async sync(session: Session) {
    if (session.platform !== 'qq') return '仅 QQ 官方机器人支持补录申请列表。'
    const requests = await fetchQQRequests(session, this.config)
    if (!requests) return '当前 QQ 适配器未提供申请列表接口。'
    let added = 0
    for (const item of requests) {
      if (await this.store.add(session, item)) added++
    }
    return '已检查 QQ 申请列表首页，新增 ' + added + ' 条。请用「入群审批 列表」查看。'
  }

  async quotedId(session: Session, refs: Set<string>) {
    return this.store.quotedId(session, refs)
  }

  async decide(session: Session, id: number, approve: boolean, options: { reason?: string, buttonId?: string } = {}) {
    if (this.busy.has(id)) return '这条申请正在处理，请勿重复提交。'
    this.busy.add(id)
    try {
      const row = await this.store.find(session, id)
      if (!row || (options.buttonId && options.buttonId !== qqButtonId(row, approve))) return missing
      if (!await this.store.claim(row)) return missing
      try {
        await submit(session, row, approve, options.reason)
      } catch {
        await this.store.complete(row, 'pending')
        this.ctx.logger.warn('平台未确认申请 #%d 的审批结果。', id)
        return '平台未确认申请 #' + id + ' 的结果，已保留待审。请先核对平台状态和机器人管理员权限，再决定是否重试。'
      }

      try {
        await this.store.complete(row, approve ? 'approved' : 'declined')
      } catch {
        this.ctx.logger.warn('申请 #%d 已提交成功，本地记录更新失败。', id)
        return '平台已确认申请 #' + id + ' 的操作，但本地记录更新失败。请勿重复提交。'
      }
      return (approve ? '已同意' : '已拒绝') + '入群申请 #' + id + '。'
    } finally {
      this.busy.delete(id)
    }
  }
}
