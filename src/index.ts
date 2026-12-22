import { Context } from 'koishi'
import { Approval } from './approval'
import { registerCommands } from './commands'
import { Config } from './config'
import { enabled, fillQQGroup, isGroup } from './platform'

export const name = 'qq-onebot-guild-request-approval-vincentzyu'
export const inject = ['database']
export { Config } from './config'
export { usage } from './usage'

export function apply(ctx: Context, config: Config) {
  const approval = new Approval(ctx, config)

  ctx.on('message', session => fillQQGroup(session, config), true)
  ctx.on('guild-member-request', async session => {
    if (!isGroup(session) || !enabled(config, session)) return
    try {
      await approval.receive(session)
    } catch {
      ctx.logger.warn('保存或发送入群申请失败，请检查数据库与适配器，核对本群申请列表。')
    }
  })

  registerCommands(ctx, config, approval)
}
