const { name: packageName, version } = require('../package.json')

const KOISHI_LOGO_BASE64 = 'data%3Aimage%2Fpng%3Bbase64%2CiVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABU0lEQVR42p2UQSsFYRSGnxnqLuytKWKpKFkQNsS%2FsOHPWPADLCmxU5S7UzYWNrJR7lYiRF2FeWzOMKZ7mXHqNNP5vvP2nu%2B850CY2lP4X1K31ZbaDm%2BpO%2Bpyp5wfAXVEPfRvO1JHf4AVQGbUh7j4EZ4VkrNCXPVRnf3CUBN1SH2KC28VGOV3ntRhNclZHdcAKYM11QR1oVBOXctzFlNgBTC8qmXxPQEegbVeYApIgJT6tg%2F0AdMp0B%2FBpCabK2AAmAAa%2F2GRBft1oBFPkqTAba7LCiAfQC9wClwAY1HJHepuiO29Yrsf1Dn1uiDU3RTYCtTkl1Leg8k9MB4NGgReI28rV3azgyCz0og01Xl1Uz1QX8uCTELm3UbkTF1VJ9Wr0tn3iBSGdjYG0XivE3VN3VD31PM4a3cc2tIGGI0VkTO7rLxGuiy25ejmjfqsvkSXui62TxaK03td4FXTAAAAAElFTkSuQmCC'

const detailsStyle = 'margin:10px 0;border:1px solid var(--k-color-border, #909399);border-radius:8px;background:var(--k-card-bg, transparent);color:var(--k-text-dark, inherit);overflow:hidden;box-shadow:var(--k-card-shadow, 0 1px 3px rgb(0 0 0 / 12%))'
const summaryStyle = 'padding:9px 12px;background:var(--k-hover-bg, rgba(127, 127, 127, .12));cursor:pointer;user-select:none'
const detailsBodyStyle = 'padding:2px 14px 8px;border-top:1px solid var(--k-color-divider, rgba(127, 127, 127, .28));overflow-wrap:anywhere'

function section(title: string, color: string, body: string) {
  return `<details style="${detailsStyle}">
<summary style="${summaryStyle}"><b style="color:${color}">${title}</b></summary>
<div style="${detailsBodyStyle}">
${body.trim()}
</div>
</details>`
}

export const usage = `
<h1>📨 入群审批 · QQ / OneBot</h1>
<h2>🎯 插件版本：v${version}</h2>
<p>仅针对 <code>adapter-qq-crack</code> 和 <code>adapter-onebot</code> 开发与测试。</p>

<p>
  <a href="https://www.npmjs.com/package/${packageName}" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/npm/v/${packageName}?style=flat-square&logo=npm" alt="npm version">
  </a>
  <a href="https://npm-stat.com/charts.html?package=${packageName}" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/npm/dm/${packageName}?style=flat-square&logo=npm" alt="npm downloads">
  </a>
</p>
<p>
  <a href="https://github.com/VincentZyuApps/${packageName}" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
  </a>
  <a href="https://gitee.com/vincent-zyu/${packageName}" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee">
  </a>
  <br>
  <a href="https://forum.koishi.xyz/t/topic/13976" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Koishi%20Forum-13976-5546A3?style=for-the-badge&logo=${KOISHI_LOGO_BASE64}&logoColor=white" alt="Koishi Forum">
  </a>
  <a href="https://qm.qq.com/q/ZHj33L5cuC" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white" alt="QQ群">
  </a>
</p>

<ol>
  <li><b>接入 QQ 或 OneBot。</b>启用 <code>adapter-qq-crack</code> 或 <code>adapter-onebot</code>、数据库服务和本插件，并将机器人设为目标群管理员。</li>
  <li><b>检查群和审核权限。</b>在目标群发送 <code>@机器人 入群审批 状态</code>，检查本群是否启用、自己能否审批。</li>
</ol>

${section('⌨️ 群内指令速查 · 入群审批 / greq', '#3b82f6', `
<p><code>greq</code> 是 <code>入群审批</code> 的英文别名，可以按 <b>g</b>uild + <b>req</b>uest 来记。把示例中的 <code>67</code> 换成实际申请编号，按本机 Koishi 设置添加指令前缀。</p>
<div style="overflow-x:auto">
<table>
  <thead><tr><th>群内指令</th><th>英文写法</th><th>用途</th></tr></thead>
  <tbody>
    <tr><td><code>入群审批 状态</code></td><td><code>greq status</code></td><td>查看群标识、审核人标识和权限</td></tr>
    <tr><td><code>入群审批</code></td><td><code>greq</code></td><td>查看本群待审列表</td></tr>
    <tr><td><code>入群审批 列表 2</code></td><td><code>greq list 2</code></td><td>查看第 2 页，每页 10 条</td></tr>
    <tr><td><code>入群审批 详情 67</code></td><td><code>greq show 67</code></td><td>在群里查看申请资料</td></tr>
    <tr><td><code>入群审批 同意 67</code></td><td><code>greq y 67</code></td><td>通过申请</td></tr>
    <tr><td><code>入群审批 拒绝 67</code></td><td><code>greq n 67</code></td><td>拒绝申请，可在编号后加理由</td></tr>
    <tr><td><code>入群审批 同步</code></td><td><code>greq sync</code></td><td>仅 QQ，补录申请列表首页，不逐条发通知</td></tr>
  </tbody>
</table>
</div>
<p><b>🔢 申请编号是怎么来的？</b></p>
<p>每保存一条新申请，Koishi 数据库就会分配一个自增编号。共用同一张申请表的群和机器人一起编号，所以群内可能跳号。比如 A 群收到 <code>#67</code>，B 群收到 <code>#68</code>，A 群的下一条就可能是 <code>#69</code>。</p>
<p>审批时，插件只查找当前平台、当前机器人在本群的待审申请，再用 QQ 的 <code>join_request_id</code> 或 OneBot 的 <code>flag</code> 提交结果。</p>
<p>💡 例如 <code>入群审批 拒绝 67 请补充来意</code>。群成员也能看到理由。除「状态」外，以上指令都需要审核权限。</p>
`)}

${section('💬 引用回复与 QQ 审批按钮', '#0d9488', `
<p><b>QQ 和 OneBot</b> 都可以引用机器人发出的原始通知，只回复 <code>y</code> 同意或 <code>n</code> 拒绝。单独发字母不会触发审批。QQ 仅接收 @ 消息时，请同时 @机器人。</p>
<p><b>QQ 默认启用 Markdown</b>，点击「✅ y 同意」或「❌ n 拒绝」会立即提交。按钮拒绝不附理由，需要说明时请用编号指令。</p>
<p>请在 QQ 适配器订阅 <code>INTERACTIONS</code>，以接收按钮点击事件 <code>INTERACTION_CREATE</code>。关闭 <code>qqUseMarkdown</code> 后改发普通图文，旧按钮也会停用。OneBot 始终使用普通通知。</p>
`)}

${section('🛡️ 群白名单与审核权限', '#8b5cf6', `
<p><b>限制群范围</b>　开启 <code>enableGroupsWhitelist</code> 后仅处理白名单内的群。开启后留空会暂停所有群的审批，关闭时忽略列表。名单外也能查状态。</p>
<p><b>审核权限</b>　达到 <code>minAuthority</code>（默认 3）或列入 <code>extraReviewers</code> 即可审批。额外授权对所有已启用的群生效。群主和群管理员不会自动获得插件权限。</p>
<div style="border-left:3px solid #0d9488;padding-left:12px;margin:10px 0">
  <b>💡 配置填写帮助指令</b>
  <p>在目标群发送 <code>@机器人 入群审批 状态</code>。返回的标识已带平台前缀，直接复制，每行填写一个。</p>
  <ul>
    <li>📋 开启群白名单时，将「群标识」填入 <code>groupsWhitelist</code>。</li>
    <li>👤 额外授权时，请审核人本人发送指令，复制回复中的「你的审核人标识」填入 <code>extraReviewers</code>，如 <code>onebot:123456789</code> 或 <code>qq:用户OpenID</code>。</li>
  </ul>
</div>
`)}

${section('🔧 接入要求与常见问题', '#d97706', `
<p><b>🐧 QQ 官方机器人</b>　订阅 <code>GROUP_MEMBER_EVENT</code> 接收 <code>GROUP_JOIN_REQUEST</code>，订阅 <code>GROUP_AND_C2C_EVENT</code> 接收群消息。确保机器人能在原群主动发言并审批入群申请。</p>
<p><b>💬 OneBot 11</b>　协议端需上报加群请求（<code>request.group.add</code>）和群消息，并支持 <code>send_group_msg</code> 发通知及 <code>set_group_add_request</code> 提交审批。</p>
<p><b>通知没发出或引用失效</b>　发送 <code>入群审批 列表</code>，按编号处理。若已点击按钮却没有结果，请先在 QQ 客户端核实，避免重复操作。</p>
<p><b>申请过期</b>　本地记录默认保留 24 小时，可用 <code>expireHours</code> 调整。过期不会自动同意或拒绝。</p>
`)}
`
