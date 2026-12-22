import { Context, h, Session, User } from 'koishi'
import type { Approval } from './approval'
import type { Config } from './config'
import { enabled, isGroup, quoteRefs } from './platform'
import { acknowledgeQQButton, readQQButton } from './qq-markdown'

const denied = '你没有本群的入群审批权限。'
const help = '用法　入群审批 列表 [页码] / 详情 编号 / 同意 编号 / 拒绝 编号 [理由] / 同步 / 状态'

function serial(value?: string) {
  if (!/^#?\d{1,10}$/.test(value ?? '')) return 0
  return Number(value.replace(/^#/, ''))
}

export function registerCommands(ctx: Context, config: Config, approval: Approval) {
  const extraReviewers = new Set(config.extraReviewers.map(value => value.trim()))

  function canReview(session: Session, authority: number) {
    return session.userId !== session.selfId && !session.event.user?.isBot &&
      (authority >= config.minAuthority || extraReviewers.has(session.uid))
  }

  if (config.qqUseMarkdown) {
    ctx.on('interaction/button', async session => {
      if (session.platform !== 'qq' || !isGroup(session) || !enabled(config, session)) return
      const click = readQQButton(session)
      if (!click) return
      await acknowledgeQQButton(session, click.interactionId).catch(() => {
        ctx.logger.warn('申请 #%d 的按钮回执发送失败。', click.id)
      })
      if (session.userId === session.selfId || session.event.user?.isBot) return

      let result: string
      try {
        // 只读查询，避免首次点击和首条群消息并发创建同一用户。新用户沿用 Koishi 默认授权。
        const user = await ctx.database.getUser(session.platform, session.userId, ['authority', 'flag'])
        if (user?.flag & User.Flag.ignore) return
        const authority = user?.authority ?? session.resolve(session.app.koishi.config.autoAuthorize)
        result = canReview(session, authority)
          ? await approval.decide(session, click.id, click.approve, { buttonId: click.buttonId })
          : denied
      } catch {
        ctx.logger.warn('处理申请 #%d 的按钮回调失败，请检查数据库和平台状态。', click.id)
        result = '无法确认申请 #' + click.id + ' 的处理结果，请先核对平台状态。'
      }
      // 仅回复点击事件。反馈失败也不能重新提交审批。
      const ids = await session.send(result)
      if (!ids?.length) ctx.logger.warn('未取得申请 #%d 的按钮反馈消息 ID。', click.id)
    })
  }

  ctx.command('入群审批 [action:string] [id:string] [reason:text]', '在本群查看和处理入群申请', {
    authority: 0,
    captureQuote: false,
  })
    .alias('greq')
    .userFields(['authority'])
    .action(async ({ session }, action = '列表', number, reason) => {
      if (!isGroup(session)) return '请在 QQ 或 OneBot 的目标群内使用。'
      if (action === '状态' || action === 'status') {
        return h.text([
          '群标识　' + session.platform + ':' + session.guildId,
          '你的审核人标识　' + session.uid,
          '群白名单　' + (config.enableGroupsWhitelist ? '开启（仅名单内的群）' : '关闭（所有群）'),
          '本群审批　' + (enabled(config, session) ? '已启用' : '未启用，请将本群标识加入群白名单'),
          ...(session.platform === 'qq' ? ['QQ 通知　' + (config.qqUseMarkdown ? 'Markdown + 审批按钮' : '普通图文')] : []),
          '你的审批权限　' + (canReview(session, session.user?.authority) ? '有' : '无'),
        ].join('\n'))
      }
      if (!enabled(config, session)) return '本群未启用入群审批。发送「入群审批 状态」查看群标识。'
      if (!canReview(session, session.user?.authority)) return denied
      if (action === '同步' || action === 'sync') {
        try {
          return await approval.sync(session)
        } catch {
          return '补录申请失败。请检查 QQ 适配器、机器人管理员身份及数据库。'
        }
      }
      if (action === '列表' || action === 'list') {
        const page = number === undefined ? 1 : serial(number)
        return page ? approval.list(session, page) : '页码应为正整数。'
      }
      const id = serial(number)
      if (!id) return help
      if (action === '详情' || action === 'show') return approval.detail(session, id)
      if (action === '同意' || action === 'y') {
        if (reason) return '同意操作只需填写申请编号。'
        return approval.decide(session, id, true)
      }
      if (action === '拒绝' || action === 'n') {
        return approval.decide(session, id, false, { reason: reason?.trim() || undefined })
      }
      return help
    })

  // 仅处理对本机器人、本群、唯一待审通知的明确回复，不按引用文字猜测编号。
  ctx.middleware<Session<'authority'>>(async (session, next) => {
    if (!isGroup(session) || !enabled(config, session)) return next()
    const { content, hasAt, atSelf } = session.stripped
    if ((hasAt && !atSelf) || !/^[yn]$/i.test(content)) return next()
    const refs = quoteRefs(session)
    if (!refs.size) return next()
    const id = await approval.quotedId(session, refs)
    if (!id) return next()
    if (!canReview(session, session.user?.authority)) return denied
    return approval.decide(session, id, content.toLowerCase() === 'y')
  })
}
