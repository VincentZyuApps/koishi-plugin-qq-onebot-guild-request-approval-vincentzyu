import { createHash } from 'node:crypto'
import { Context, Session } from 'koishi'
import type { Config } from './config'
import type { Application } from './platform'

const table = 'vzy_guild_request'

export interface RecordRow extends Application {
  id: number
  scope: string
  fingerprint: string
  notices: string[]
  state: 'pending' | 'processing' | 'approved' | 'declined'
  expiresAt: Date
}

declare module 'koishi' {
  interface Tables {
    vzy_guild_request: RecordRow
  }
}

function digest(...values: string[]) {
  return createHash('sha256').update(JSON.stringify(values)).digest('hex')
}

function scopeOf(session: Session) {
  return digest(session.platform, session.selfId, session.guildId)
}

export class RequestStore {
  private inserting = new Set<string>()

  constructor(private ctx: Context, private config: Config) {
    ctx.model.extend(table, {
      id: 'unsigned',
      scope: 'string(64)',
      fingerprint: 'string(64)',
      requestId: 'text',
      applicant: 'text',
      nickname: 'text',
      verification: 'text',
      createdAt: 'timestamp',
      expiresAt: 'timestamp',
      notices: 'json',
      state: 'string(16)',
    }, { primary: 'id', autoInc: true, unique: ['fingerprint'] })

    const cleanup = async () => {
      try {
        await ctx.database.remove(table, { expiresAt: { $lte: new Date() } })
      } catch {
        ctx.logger.warn('清理过期入群申请失败，将在下一轮重试。')
      }
    }
    ctx.on('ready', cleanup)
    ctx.setInterval(cleanup, 60 * 60 * 1000)
  }

  async add(session: Session, item: Application): Promise<RecordRow | undefined> {
    const expiresAt = new Date(item.createdAt.getTime() + this.config.expireHours * 3_600_000)
    if (expiresAt.getTime() <= Date.now()) return
    const scope = scopeOf(session)
    const fingerprint = digest(scope, item.requestId)
    // 先挡住本进程的并发重投，避免驱动在唯一键冲突时记录含验证信息的 SQL 参数。
    if (this.inserting.has(fingerprint)) return
    this.inserting.add(fingerprint)
    try {
      if ((await this.ctx.database.get(table, { fingerprint }, ['id'])).length) return
      return await this.ctx.database.create(table, {
        ...item, scope, fingerprint, expiresAt, notices: [], state: 'pending',
      })
    } catch (error) {
      if (!(await this.ctx.database.get(table, { fingerprint }, ['id'])).length) throw error
    } finally {
      this.inserting.delete(fingerprint)
    }
  }

  async attachNotice(row: RecordRow, notices: string[]) {
    await this.ctx.database.set(table, { id: row.id, state: 'pending' }, {
      nickname: row.nickname, notices,
    })
  }

  async list(session: Session) {
    return this.ctx.database.get(table, {
      scope: scopeOf(session), state: 'pending', expiresAt: { $gt: new Date() },
    }, { fields: ['id', 'nickname', 'applicant'], sort: { id: 'desc' } })
  }

  async find(session: Session, id: number) {
    const [row] = await this.ctx.database.get(table, {
      scope: scopeOf(session), id, state: 'pending', expiresAt: { $gt: new Date() },
    })
    return row
  }

  async quotedId(session: Session, refs: Set<string>) {
    const rows = await this.ctx.database.get(table, {
      scope: scopeOf(session), state: 'pending', expiresAt: { $gt: new Date() },
    }, ['id', 'notices'])
    const matches = rows.filter(row => row.notices.some(ref => refs.has(ref)))
    if (matches.length === 1) return matches[0].id
  }

  async claim(row: RecordRow) {
    const result = await this.ctx.database.set(table, {
      id: row.id, scope: row.scope, state: 'pending', expiresAt: { $gt: new Date() },
    }, { state: 'processing' })
    return (result.matched ?? result.modified) === 1
  }

  async complete(row: RecordRow, state: 'pending' | 'approved' | 'declined') {
    // 成功后只需保留去重所需的标识和状态，不再保存申请资料或 OneBot flag。
    const clear = { applicant: '', requestId: '', nickname: '', verification: '', notices: [] }
    await this.ctx.database.set(table, { id: row.id, scope: row.scope, state: 'processing' },
      state === 'pending' ? { state } : { ...clear, state })
  }
}
