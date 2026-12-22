export const usage = `
<h2>📨 入群审批 · 仅 QQ / OneBot</h2>
<p>在申请人入群前，由授权人员决定是否通过。开发和测试只针对 <code>adapter-qq-crack</code> 与 <code>adapter-onebot</code>。</p>
<p>⚠️ <strong>默认对所有群生效，每条申请只通知对应的群。</strong>昵称、头像和验证信息对全群可见。验证信息敏感时，请关闭 <code>showVerification</code>。</p>
<h3>🚀 开始使用</h3>
<ol>
  <li>🔌 启用数据库服务，让机器人担任目标群的管理员。QQ 官方机器人还需能接收加群申请并在原群主动发消息。</li>
  <li>🔍 在群内发送 <code>@机器人 入群审批 状态</code>，查看群标识、白名单开关、你的审核人标识和权限。名单外也能查状态。</li>
  <li>📋 只想在指定群使用时，开启 <code>enableGroupsWhitelist</code>，把群标识逐行填入 <code>groupsWhitelist</code>。开启后留空将暂停所有群的审批，关闭时忽略列表。</li>
  <li>🛡️ 默认 Koishi 权限等级达到 3 或列入额外审核人即可审批。群白名单不会授予审核权限。</li>
</ol>
<h3>💬 处理申请</h3>
<p>🐧 QQ 默认发送 Markdown 通知。审核人点击 <code>✅ y 同意</code> 或 <code>❌ n 拒绝</code> 会<b>立即提交</b>。需要写拒绝理由时请用编号指令。以机器人返回的审批结果为准。</p>
<p>🔔 QQ 适配器需要订阅 <code>INTERACTIONS</code> 才能收到按钮点击。关闭 <code>qqUseMarkdown</code> 后 QQ 恢复普通图文，旧按钮停用。OneBot 始终使用普通通知。</p>
<p>引用机器人发出的申请通知，单独回复 <code>y</code> ✅ 同意或 <code>n</code> ❌ 拒绝。QQ 仅收 @ 消息时请同时 @机器人。未引用的 y / n 不会触发审批。</p>
<table>
  <tr><th>示例</th><th>用途</th></tr>
  <tr><td>入群审批 列表</td><td>📋 查看本群待审编号</td></tr>
  <tr><td>入群审批 详情 12</td><td>🔍 查看申请资料</td></tr>
  <tr><td>入群审批 同意 12</td><td>✅ 通过第 12 号申请</td></tr>
  <tr><td>入群审批 拒绝 12 请补充来意</td><td>❌ 拒绝并填写可选理由</td></tr>
  <tr><td>入群审批 同步</td><td>🔄 仅 QQ，补录平台申请列表首页，不逐条发群通知</td></tr>
</table>
<p>💡 编号以实际通知为准。通知失败、引用过期或机器人重启后，可用列表和编号操作。超过本地有效期不会自动同意或拒绝。</p>
`
