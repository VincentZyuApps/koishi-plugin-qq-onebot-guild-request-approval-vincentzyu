const { test } = require('node:test')
const assert = require('node:assert/strict')
const { Context, Bot, h, User } = require('koishi')
const sqlite = require('@koishijs/plugin-database-sqlite').default
const plugin = require('../lib')

async function setup(t, options = {}, authority = 1) {
  const app = new Context({ autoAuthorize: authority, prefix: ['', '/'] })
  app.plugin(sqlite, { path: ':memory:' })
  app.plugin(plugin, {
    extraReviewers: ['onebot:9', 'qq:9'],
    ...options,
  })
  await app.start()
  t.after(() => app.stop())
  const sent = []
  const decisions = []
  function makeBot(platform, id) {
    const bot = new Bot(app, { id: '123456' }, platform)
    bot.user = { id, name: 'test-bot', isBot: true }
    bot.internal = {}
    bot.getUser = async () => ({ id: '7', name: '小明' })
    bot.sendMessage = async (group, content, _, options) => {
      const elements = h.normalize(content)
      sent.push({ group, elements, text: elements.join(''), passive: !!options?.session })
      return ['N' + sent.length]
    }
    bot.handleGuildMemberRequest = async (...args) => { decisions.push(args) }
    return bot
  }

  const ob = makeBot('onebot', '42')
  const qq = makeBot('qq', '43')

  async function emit(type, { bot = ob, user = '9', group = '100', content = '', quote, raw, id = 'M', direct = false, button }) {
    const session = bot.session({
      type, user: { id: user }, timestamp: Date.now(),
      guild: group ? { id: group } : undefined,
      channel: group ? { id: group, type: 0 } : undefined,
    })
    session.isDirect = direct
    if (button) {
      session.event.button = button
    } else {
      session.content = content
      session.messageId = id
    }
    if (quote) session.quote = { id: quote }
    if (raw) session.setInternal(bot.platform, raw)
    await app.parallel(session, type, session)
    return session
  }

  const request = (options = {}) => emit('guild-member-request', {
    user: '7', id: 'flag', content: '来联机', ...options,
  })
  const message = (content, options = {}) => emit('message', { content, ...options })
  const click = (button, options = {}) => emit('interaction/button', {
    bot: qq, button: { id: button.id, data: button.action.data }, ...options,
  })
  const rows = () => app.database.get('vzy_guild_request', {})
  return { app, sent, decisions, request, message, click, rows, ob, qq, makeBot }
}

function qqCard(notice) {
  assert.equal(notice.passive, false)
  assert.equal(notice.elements.length, 1)
  const [card] = notice.elements
  assert.equal(card.type, 'qq:rawmarkdown')
  const { markdown, keyboard } = card.attrs
  assert.equal(keyboard.content.rows.length, 1)
  return { content: markdown.content, buttons: keyboard.content.rows[0].buttons }
}

test('默认关闭白名单，QQ 和 OneBot 各自通知原群，其他平台和私聊不处理', async t => {
  const { request, sent, message, decisions, rows, qq, makeBot } = await setup(t)
  await request({ group: '300' })
  await request({ group: 'OPENID', bot: qq })
  await request({ group: '400', bot: makeBot('other', '44') })
  await request({ group: '500', direct: true })
  await request({ group: '' })
  assert.deepEqual(sent.map(item => item.group), ['300', 'OPENID'])
  assert.equal((await rows()).length, 2)
  await message('入群审批 状态', { group: '300' })
  assert.match(sent.at(-1).text, /群白名单　关闭.*本群审批　已启用/s)
  await message('y', { group: '300', user: '8', quote: 'N1' })
  assert.match(sent.at(-1).text, /没有.*权限/)
  assert.deepEqual(decisions, [])
})

test('关闭白名单时保留的名单不限制申请和编号审批', async t => {
  const { request, message, decisions, sent } = await setup(t, {
    enableGroupsWhitelist: false, groupsWhitelist: ['onebot:200'],
  })
  await request()
  assert.equal(sent[0].group, '100')
  await message('入群审批 同意 1')
  assert.deepEqual(decisions, [['flag', true, undefined]])
})

test('开启空白名单时不接收申请、不补录，仍可在 QQ 群查状态', async t => {
  const { request, message, rows, sent, qq } = await setup(t, { enableGroupsWhitelist: true })
  let calls = 0
  qq.internal.getJoinRequestList = async () => { calls++; return { list: [] } }
  await request()
  await request({ bot: qq })
  assert.equal(sent.length, 0)
  assert.equal((await rows()).length, 0)
  await message('入群审批 同步', { bot: qq })
  assert.equal(calls, 0)
  assert.match(sent.at(-1).text, /本群未启用/)
  await message('<at id="43"/>入群审批 状态', {
    group: '', bot: qq, raw: { t: 'GROUP_AT_MESSAGE_CREATE', d: { group_openid: 'OPENID' } },
  })
  assert.match(sent.at(-1).text, /qq:OPENID.*群白名单　开启.*本群审批　未启用/s)
})

test('名单支持平台前缀、裸群号和群 OpenID，名单外不接收申请', async t => {
  const { request, sent, rows, qq } = await setup(t, {
    enableGroupsWhitelist: true, groupsWhitelist: [' onebot:100 ', 'qq:200', '300', 'OPENID'],
  })
  await request({ group: '100', bot: qq })
  await request({ group: '200' })
  await request({ group: '400' })
  assert.equal(sent.length, 0)
  await request({ group: '100' })
  await request({ group: '200', bot: qq })
  await request({ group: '300' })
  await request({ group: 'OPENID', bot: qq })
  assert.deepEqual(sent.map(item => item.group), ['100', '200', '300', 'OPENID'])
  assert.equal((await rows()).length, 4)
})

test('OneBot 隐藏验证信息时仍留一行空白，通知只提示引用回复，编号审批仍可用', async t => {
  const { request, sent, message, decisions } = await setup(t, { showAvatar: false, showVerification: false })
  await request()
  assert.equal(sent[0].elements[0].attrs.content, '【入群申请 #1】\n申请用户　小明（7）\n\n< 引用本通知回复 y 同意 / n 拒绝')
  await message('入群审批 同意 1')
  assert.deepEqual(decisions, [['flag', true, undefined]])
})

test('OneBot 原群通知、事件去重、权限和引用校验', async t => {
  const { request, sent, message, decisions, rows } = await setup(t, {
    enableGroupsWhitelist: true, groupsWhitelist: ['100', '200'],
  })
  await request({ group: '300' })
  await request({ raw: { sub_type: 'invite' } })
  assert.equal(sent.length, 0)
  await Promise.all([request(), request()])
  assert.equal(sent.length, 1)
  assert.equal(sent[0].group, '100')
  assert.equal(sent[0].passive, false)
  assert.equal(sent[0].elements[0].type, 'img')
  assert.equal(sent[0].elements[1].attrs.content, '【入群申请 #1】\n申请用户　小明（7）\n验证信息　来联机\n\n< 引用本通知回复 y 同意 / n 拒绝')
  await message('y')
  await message('y', { quote: 'wrong' })
  await message('yes', { quote: 'N1' })
  await message('y', { quote: 'N1', user: '8' })
  assert.match(sent.at(-1).text, /没有.*权限/)
  await message('入群审批 同意 1', { user: '8' })
  assert.deepEqual(decisions, [])
  await message('Y', { raw: { message: [{ type: 'reply', data: { id: 'N1' } }] } })
  await request()
  await message('入群审批 拒绝 1')
  assert.deepEqual(decisions, [['flag', true, undefined]])
  const [row] = await rows()
  assert.equal(row.state, 'approved')
  assert.equal(row.requestId + row.verification + row.applicant, '')
})

test('extraReviewers 按平台区分同名用户，状态指令返回可直接填写的标识', async t => {
  const { request, message, sent, decisions, qq, click } = await setup(t, {
    extraReviewers: [' onebot:9 '],
  })
  await message('入群审批 状态')
  assert.match(sent.at(-1).text, /群标识　onebot:100.*你的审核人标识　onebot:9.*你的审批权限　有/s)
  await message('入群审批 状态', { bot: qq })
  assert.match(sent.at(-1).text, /群标识　qq:100.*你的审核人标识　qq:9.*你的审批权限　无/s)
  await request({ bot: qq, id: 'qq-request' })
  await click(qqCard(sent.at(-1)).buttons[0])
  assert.match(sent.at(-1).text, /没有.*权限/)
  await request({ group: '200', id: 'ob-request' })
  await message('y', { group: '200', quote: 'N' + sent.length })
  assert.deepEqual(decisions, [['ob-request', true, undefined]])
})

test('群、机器人、平台和私聊隔离，权限等级独立于额外授权', async t => {
  const { request, message, decisions, makeBot, qq } = await setup(t, { extraReviewers: [] }, 3)
  await request()
  // 先让 Koishi 将当前群分配给 42，显式 @44 才能让另一机器人进入中间件。
  await message('入群审批 状态')
  await message('入群审批 同意 1', { group: '200' })
  await message('入群审批 同意 1', { bot: qq })
  await message('<at id="44"/>入群审批 同意 1', { bot: makeBot('onebot', '44') })
  await message('入群审批 同意 1', { direct: true })
  await message('入群审批 同意 1.2')
  assert.deepEqual(decisions, [])
  await message('/greq n #1 缺少 验证信息')
  assert.deepEqual(decisions, [['flag', false, '缺少 验证信息']])
})

test('QQ 映射群 OpenID、过滤自动通过、保留引用索引并补回申请映射', async t => {
  const { request, message, decisions, qq, rows, sent } = await setup(t)
  const registered = []
  qq.registerJoinRequest = (...args) => registered.push(args)
  qq.internal.getQuoteReference = (_, id) => 'REFIDX_' + id
  const d = {
    group_openid: '100', member_openid: '7', join_request_id: 'A', username: '小满',
    verify_info: { review_qa_list: [{ question: '来意', answer: '学习' }] },
  }
  await request({ bot: qq, raw: { d: { ...d, auto_approved: {} } } })
  assert.equal((await rows()).length, 0)
  await request({ bot: qq, raw: { d } })
  assert.match(qqCard(sent[0]).content, /小满.*来意 → 学习/s)
  const session = await message('<at id="43"/>n', {
    group: '', bot: qq, raw: { t: 'GROUP_AT_MESSAGE_CREATE', d: {
      group_openid: '100', message_scene: { ext: ['ref_msg_idx=REFIDX_N1'] },
    } },
  })
  assert.equal(session.channelId, '100')
  assert.deepEqual(registered, [['100', '7', 'A']])
  assert.deepEqual(decisions, [['A', false, undefined]])
})

test('QQ 默认发送头像、验证信息和两枚回调按钮，内容只作文字展示', async t => {
  const { request, sent, qq, message } = await setup(t)
  await request({ bot: qq, raw: { d: {
    member_openid: 'OPENID', join_request_id: 'secret-token',
    username: '小满**[x](url)', verify_info: {
      verify_message: '欢迎\n![头像](https://example.org) <qqbot-at-everyone />',
    },
  } } })
  assert.equal(sent.length, 1)
  assert.equal(sent[0].group, '100')
  const { content, buttons } = qqCard(sent[0])
  assert.match(content, /入群申请 #1/)
  assert.ok(content.includes('![申请人头像 #128px #128px](https://q.qlogo.cn/qqapp/123456/OPENID/640)'))
  assert.match(content, /\*\*申请用户\*\*　小满.*\n\n\*\*验证信息\*\*　欢迎/)
  assert.doesNotMatch(content, /小满\*\*|\[x\]\(url\)|!\[头像\]|<qqbot-|secret-token/)
  assert.deepEqual(buttons.map(b => b.render_data.label), ['✅ y 同意', '❌ n 拒绝'])
  assert.deepEqual(buttons.map(b => b.action.type), [1, 1])
  assert.deepEqual(buttons.map(b => b.action.data), ['greq:1:y', 'greq:1:n'])
  assert.notEqual(buttons[0].id, buttons[1].id)
  assert.doesNotMatch(JSON.stringify(buttons), /secret-token|OPENID/)
  await message('入群审批 状态', { bot: qq })
  assert.match(sent.at(-1).text, /Markdown \+ 审批按钮/)
})

test('QQ 回调检查点击者权限、申请指纹与群范围，拒绝跨群、错配和非按钮互动', async t => {
  const { request, sent, qq, ob, makeBot, click, decisions, rows } = await setup(t)
  await request({ bot: qq, id: 'A' })
  await request({ bot: qq, id: 'B' })
  const [yes, no] = qqCard(sent[0]).buttons
  await click(yes, { user: '8' })
  assert.match(sent.at(-1).text, /没有.*权限/)
  await click(yes, { group: '200' })
  await click(yes, { bot: makeBot('qq', '44') })
  await click(yes, { bot: ob })
  await click(yes, { direct: true })
  await click(yes, { raw: { t: 'INTERACTION_CREATE', d: { type: 12 } } })
  await click(yes, { raw: { t: 'INTERACTION_CREATE', d: { group_member_openid: '8' } } })
  await click(yes, { button: { id: 'other', data: 'command:入群审批 同意 1' } })
  await click(yes, { button: { id: yes.id, data: 'greq:2:y' } })
  await click(yes, { button: { id: no.id, data: 'greq:1:y' } })
  assert.deepEqual(decisions, [])
  await click(yes)
  assert.match(sent.at(-1).text, /已同意入群申请 #1/)
  await click(no)
  assert.deepEqual(decisions, [['A', true, undefined]])
  assert.deepEqual((await rows()).map(row => row.state), ['approved', 'pending'])
})

test('QQ 回调从 Koishi 数据库实时读取权限，按钮拒绝不附理由，手动回执只处理自己的按钮', async t => {
  const { app, request, sent, qq, click, decisions } = await setup(t, { extraReviewers: [] })
  const acknowledgements = []
  qq.config.manualAcknowledge = true
  qq.internal.acknowledgeInteraction = async (...args) => acknowledgements.push(args)
  const raw = { t: 'INTERACTION_CREATE', d: {
    type: 11, chat_type: 1, id: 'event-id', group_openid: '100', group_member_openid: '9',
  } }
  await request({ bot: qq })
  const [, no] = qqCard(sent[0]).buttons
  await click(no, { button: { id: 'another-plugin', data: 'test' }, raw })
  assert.equal(acknowledgements.length, 0)
  await app.database.createUser('qq', '9', { authority: 4 })
  await click(no, { raw })
  assert.deepEqual(acknowledgements, [['event-id', { code: 0 }]])
  assert.deepEqual(decisions, [['flag', false, undefined]])
  assert.match(sent.at(-1).text, /已拒绝入群申请 #1/)
  await app.database.setUser('qq', '9', { authority: 1 })
  await request({ bot: qq, id: 'B' })
  await click(qqCard(sent.at(-1)).buttons[0])
  assert.match(sent.at(-1).text, /没有.*权限/)
  assert.equal(decisions.length, 1)
})

test('QQ 首次点击沿用默认权限且不创建绑定，忽略被停用的审核人和机器人', async t => {
  const { app, request, sent, qq, click, decisions } = await setup(t, {}, 3)
  await request({ bot: qq })
  const [yes] = qqCard(sent[0]).buttons
  await app.database.createUser('qq', '9', { authority: 4, flag: User.Flag.ignore })
  await click(yes)
  await click(yes, { user: qq.selfId })
  assert.equal(decisions.length, 0)
  await click(yes, { user: '8' })
  assert.deepEqual(decisions, [['flag', true, undefined]])
  assert.ok(!await app.database.getUser('qq', '8', ['authority']))
})

test('QQ 默认由适配器回执，按钮与编号指令并发时只提交一次', async t => {
  const { request, sent, qq, click, message, decisions } = await setup(t)
  let acknowledgements = 0
  qq.internal.acknowledgeInteraction = async () => { acknowledgements++ }
  await request({ bot: qq })
  const [yes, no] = qqCard(sent[0]).buttons
  await Promise.all([
    click(yes, { raw: { t: 'INTERACTION_CREATE', d: { id: 'E' } } }),
    click(no),
    message('入群审批 同意 1', { bot: qq }),
  ])
  assert.equal(acknowledgements, 0)
  assert.equal(decisions.length, 1)
  assert.ok(!sent.some(item => item.text.includes('无法确认')))
})

test('QQ 可隐藏头像和验证内容，名单外的点击不会触发反馈或审批', async t => {
  const { request, sent, qq, click, rows, decisions } = await setup(t, {
    showAvatar: false, showVerification: false, enableGroupsWhitelist: true, groupsWhitelist: ['qq:100'],
  })
  await request({ bot: qq, content: 'secret' })
  const { content, buttons } = qqCard(sent[0])
  assert.doesNotMatch(content, /验证信息|secret|qlogo|!\[/)
  assert.equal((await rows())[0].verification, '')
  await click(buttons[0], { group: '200' })
  assert.equal(sent.length, 1)
  assert.equal(decisions.length, 0)
})

test('QQ 关闭 Markdown 后恢复普通通知、停用旧按钮，引用审批照常可用', async t => {
  const { request, sent, qq, message, click, decisions, rows } = await setup(t, { qqUseMarkdown: false })
  await request({ bot: qq })
  assert.match(sent[0].text, /<img .*#1】\n申请用户　7\n验证信息　来联机\n引用本通知回复.*\n或发送「入群审批 同意 1」/s)
  const [row] = await rows()
  await click({ id: 'greq_y_' + row.fingerprint.slice(0, 16), action: { data: 'greq:1:y' } })
  assert.equal(decisions.length, 0)
  await message('y', { bot: qq, quote: 'N1' })
  assert.deepEqual(decisions, [['flag', true, undefined]])
})

test('QQ 明确拒绝键盘后回退普通图文，仍保存通知引用', async t => {
  const { request, sent, qq, message, decisions } = await setup(t)
  const send = qq.sendMessage
  let attempts = 0
  qq.sendMessage = async (group, content) => {
    if (++attempts === 1) throw new AggregateError([new Error('QQ 消息发送失败 [305007] invalid keyboard')])
    return send(group, content)
  }
  await request({ bot: qq })
  assert.equal(attempts, 2)
  assert.match(sent[0].text, /<img .*#1.*来联机/s)
  await message('n', { bot: qq, quote: 'N1' })
  assert.deepEqual(decisions, [['flag', false, undefined]])
})

test('QQ 普通通知保留头像失败后改发纯文字的行为', async t => {
  const { request, sent, qq } = await setup(t, { qqUseMarkdown: false })
  const send = qq.sendMessage
  qq.sendMessage = async (group, content) => {
    if (Array.isArray(content)) throw Error('bad image')
    return send(group, content)
  }
  await request({ bot: qq })
  assert.equal(sent.length, 1)
  assert.match(sent[0].text, /入群申请 #1.*来联机/s)
  assert.doesNotMatch(sent[0].text, /<img |qq:rawmarkdown/)
})

test('QQ 已完成的审批不会因按钮反馈缺失而再次提交，过期按钮失效', async t => {
  const { app, request, sent, qq, rows, click, decisions } = await setup(t)
  await request({ bot: qq, id: 'A' })
  await request({ bot: qq, id: 'B' })
  const [yes] = qqCard(sent[0]).buttons
  const [, no] = qqCard(sent[1]).buttons
  await app.database.set('vzy_guild_request', { id: 2 }, { expiresAt: new Date(0) })
  await click(no)
  assert.match(sent.at(-1).text, /已处理或过期/)
  const send = qq.sendMessage
  qq.sendMessage = async () => []
  await click(yes)
  qq.sendMessage = send
  await click(yes)
  assert.equal((await rows())[0].state, 'approved')
  assert.deepEqual(decisions, [['A', true, undefined]])
})

test('QQ 超时、限频、未返回 ID 和内容风控均不盲目重发，保留待审记录', async t => {
  const { request, qq, rows } = await setup(t)
  const outcomes = [new Error('timeout'), { response: { data: { code: 40034100 } } }, null, { code: 40034006 }]
  let attempts = 0
  qq.sendMessage = async () => {
    const outcome = outcomes[attempts++]
    if (outcome) throw outcome
    return []
  }
  for (const id of ['A', 'B', 'C', 'D']) await request({ bot: qq, id })
  assert.equal(attempts, 4)
  assert.deepEqual((await rows()).map(row => row.state), Array(4).fill('pending'))
})

test('QQ 补录去重、跳过过期，禁用验证信息时不存储内容', async t => {
  const { qq, message, sent, rows } = await setup(t, { showVerification: false })
  const item = { join_request_id: 'A', member_openid: '7', username: 'Alice', verify_info: { verify_message: 'secret' } }
  qq.internal.getJoinRequestList = async () => ({ list: [
    item, { ...item, join_request_id: 'B', apply_at: '2020-01-01T00:00:00Z' },
    { ...item, join_request_id: 'C', auto_approved: {} },
  ] })
  await message('入群审批 同步', { bot: qq })
  await message('入群审批 同步', { bot: qq })
  assert.equal(sent.length, 2)
  assert.equal((await rows()).length, 1)
  assert.equal((await rows())[0].verification, '')
  await message('入群审批 详情 1', { bot: qq })
  assert.doesNotMatch(sent.at(-1).text, /secret/)
})

test('通知发送失败仍可查询，平台异常后允许人工核对重试，并发只提交一次', async t => {
  const { request, message, rows, ob, sent } = await setup(t)
  const send = ob.sendMessage
  ob.sendMessage = async () => { throw Error('send') }
  await request()
  ob.sendMessage = send
  await message('入群审批 列表')
  assert.match(sent.at(-1).text, /#1/)
  ob.handleGuildMemberRequest = async () => { throw Error('api') }
  await message('入群审批 同意 1')
  assert.equal((await rows())[0].state, 'pending')
  let submitted = 0
  ob.handleGuildMemberRequest = async () => { submitted++ }
  await Promise.all([message('入群审批 同意 1'), message('入群审批 拒绝 1')])
  assert.equal(submitted, 1)
})

test('头像和陌生人查询失败时只发纯文字，验证信息不能注入消息元素', async t => {
  const { request, sent, ob, rows, message, decisions, app } = await setup(t)
  const send = ob.sendMessage
  ob.getUser = async () => { throw Error('unavailable') }
  ob.sendMessage = async (id, value) => {
    if (Array.isArray(value)) throw Error('bad image')
    return send(id, value)
  }
  await request({ raw: { comment: '<at type="all"/>\n伪造通知' } })
  ob.sendMessage = send
  assert.equal(sent.length, 1)
  assert.doesNotMatch(sent[0].text, /<at |<img /)
  assert.match(sent[0].text, /申请用户　7/)
  await app.database.set('vzy_guild_request', { id: 1 }, { expiresAt: new Date(0) })
  await message('y', { quote: 'N1' })
  await message('入群审批 同意 1')
  assert.equal((await rows())[0].state, 'pending')
  assert.equal(decisions.length, 0)
})
