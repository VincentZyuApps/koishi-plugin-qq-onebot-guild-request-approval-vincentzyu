import { Schema } from 'koishi'

export interface Config {
  enableGroupsWhitelist: boolean
  groupsWhitelist: string[]
  minAuthority: number
  extraReviewers: string[]
  qqUseMarkdown: boolean
  showAvatar: boolean
  showVerification: boolean
  expireHours: number
}

export const Config: Schema<Config> = Schema.intersect([
  Schema.object({
    enableGroupsWhitelist: Schema.boolean().default(false)
      .description('🌐 <b>启用群白名单</b>'
        + '<br>默认关闭，对所有 QQ 和 OneBot 群生效。收到申请后，机器人只在对应群内尝试发送通知。'
        + '<br>开启后仅处理白名单内的群。'),
    groupsWhitelist: Schema.array(Schema.string()).default([])
      .description('📋 <b>群白名单</b>'
        + '<br>每行填一个群号或群 OpenID。建议带上平台前缀，如 <code>onebot:123456789</code> 或 <code>qq:GROUP_OPENID</code>。'
        + '<br>在目标群发送 <code>入群审批 状态</code>，复制「群标识」即可。'
        + '<br>⚠️ <b>开启白名单后留空会暂停所有群的审批。</b>关闭白名单时忽略此列表。'),
  }).description('🎯 生效范围'),
  Schema.object({
    minAuthority: Schema.number().min(1).max(5).step(1).default(3)
      .description('🛡️ <b>最低 Koishi 权限等级</b>'
        + '<br>可选 <code>1</code> 至 <code>5</code>，默认 <code>3</code>。达到此等级或列入额外审核人名单即可审批。'
        + '<br>群主和群管理员身份不会自动授予审批权限。'),
    extraReviewers: Schema.array(Schema.string()).default([])
      .description('👤 <b>额外授权的审核人</b>（可留空）'
        + '<br>名单内的用户无需达到最低 Koishi 权限等级，即可在<b>所有已启用的群</b>审批。'
        + '<br>每行填一个 <code>platform:uid</code>，<b>必须带平台前缀</b>。'
        + '<br>🟢 <b>OneBot</b> 用审核人的 QQ 号，格式为 <code>onebot:QQ号</code>，例如 <code>onebot:123456789</code>。'
        + '<br>🔵 <b>QQ 官方机器人</b> 用审核人的 OpenID，格式为 <code>qq:用户OpenID</code>，例如 <code>qq:ABCDEF123456789</code>。'
        + '<br>查询 QQ OpenID 时，请让审核人在目标群直接发送 <code>inspect</code>，将返回的「用户 ID」填在 <code>qq:</code> 后面。请勿使用「自身 ID」。'
        + '<br>💡 两个平台都可以让审核人发送 <code>入群审批 状态</code>，直接复制「你的审核人标识」，无需再加前缀。'),
  }).description('🔑 审核权限'),
  Schema.object({
    qqUseMarkdown: Schema.boolean().default(true)
      .description('🐧 <b>QQ 群使用 Markdown 入群通知</b>'
        + '<br>默认开启。审核人点击 <code>✅ y 同意</code> 或 <code>❌ n 拒绝</code> 即可提交，按钮拒绝不附理由。'
        + '<br>请在 QQ 适配器中订阅 <code>INTERACTIONS</code>，以接收按钮点击事件 <code>INTERACTION_CREATE</code>。关闭此选项后使用普通图文，旧通知的按钮也会停用。'
        + '<br>💡 仍可引用通知回复 <code>y</code> / <code>n</code> 或按编号审批。此设置不影响 OneBot。'),
    showAvatar: Schema.boolean().default(true)
      .description('🖼️ <b>展示申请人头像</b>'
        + '<br>默认开启。QQ Markdown 使用 <code>128 × 128</code> 像素的头像，普通通知尝试发送图文。'),
    showVerification: Schema.boolean().default(true)
      .description('💬 <b>展示验证信息</b>'
        + '<br>默认开启。⚠️ <b>验证文字或入群问答对全群可见。</b>'
        + '<br>关闭后不再展示验证内容，也不保存新申请的验证内容。已发出的通知不会撤回。'),
    expireHours: Schema.number().min(1).max(168).step(1).default(24)
      .description('⏳ <b>本地记录有效期（小时）</b>'
        + '<br>可选 <code>1</code> 至 <code>168</code> 小时，默认 <code>24</code> 小时。'
        + '<br>过期后只清理本地记录，<b>不会自动同意或拒绝申请</b>。'),
  }).description('🔔 通知与数据保留'),
])
