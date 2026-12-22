> 💡 推荐前往 [GitHub](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu) 或 [Gitee](https://gitee.com/vincent-zyu/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu) 阅读 README，体验更好。

![koishi-plugin-qq-onebot-guild-request-approval-vincentzyu](https://socialify.git.ci/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/image?description=1&font=Bitter&forks=1&issues=1&language=1&logo=https%3A%2F%2Fupload.wikimedia.org%2Fwikipedia%2Fcommons%2Ff%2Ff3%2FKoishi.js_Logo.png&name=1&owner=1&pattern=Plus&pulls=1&stargazers=1&theme=Auto)

# 📨 koishi-plugin-qq-onebot-guild-request-approval-vincentzyu

[![npm](https://img.shields.io/npm/v/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu?style=flat-square&logo=npm)](https://www.npmjs.com/package/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)
[![npm-download](https://img.shields.io/npm/dm/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu?style=flat-square&logo=npm)](https://npm-stat.com/charts.html?package=koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)
[![Gitee](https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&logo=gitee&logoColor=white)](https://gitee.com/vincent-zyu/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)

[![Koishi Forum](https://img.shields.io/badge/Koishi%20Forum-13976-5546A3?style=for-the-badge&logo=data%3Aimage%2Fpng%3Bbase64%2CiVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABU0lEQVR42p2UQSsFYRSGnxnqLuytKWKpKFkQNsS%2FsOHPWPADLCmxU5S7UzYWNrJR7lYiRF2FeWzOMKZ7mXHqNNP5vvP2nu%2B850CY2lP4X1K31ZbaDm%2BpO%2Bpyp5wfAXVEPfRvO1JHf4AVQGbUh7j4EZ4VkrNCXPVRnf3CUBN1SH2KC28VGOV3ntRhNclZHdcAKYM11QR1oVBOXctzFlNgBTC8qmXxPQEegbVeYApIgJT6tg%2F0AdMp0B%2FBpCabK2AAmAAa%2F2GRBft1oBFPkqTAba7LCiAfQC9wClwAY1HJHepuiO29Yrsf1Dn1uiDU3RTYCtTkl1Leg8k9MB4NGgReI28rV3azgyCz0og01Xl1Uz1QX8uCTELm3UbkTF1VJ9Wr0tn3iBSGdjYG0XivE3VN3VD31PM4a3cc2tIGGI0VkTO7rLxGuiy25ejmjfqsvkSXui62TxaK03td4FXTAAAAAElFTkSuQmCC&logoColor=white)](https://forum.koishi.xyz/t/topic/13976)

[![QQ群](https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white)](https://qm.qq.com/q/ZHj33L5cuC)

<h2>💬 交流反馈</h2>
<p>🐛 Bug 反馈 / 💡 建议 / 👨‍💻 插件开发交流，欢迎加群：</p>
<p><del>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>259248174</b>   🎉（这个群G了）</del></p>
<p>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>1085190201</b> 🎉</p>
<p>💡 在群里直接艾特我，回复的更快哦~ ✨</p>

**在群里审批入群申请。** 审核人引用机器人的原始通知，回复 `y` 同意或 `n` 拒绝。QQ 官方机器人还可以直接点按钮，OneBot 使用普通图文。开发和测试仅针对 `adapter-qq-crack` 和 `adapter-onebot`。

> ⚠️ 默认对所有群生效。申请人的昵称、头像和验证信息对目标群全员可见，OneBot 还会显示 QQ 号。验证内容敏感时，请关闭 `showVerification`。

| 🐧 QQ 官方机器人 · 点击审批按钮 | 💬 OneBot · 引用通知回复 `y` |
| :---: | :---: |
| <img src="./preview/qq-markdown.png" width="340" alt="QQ Markdown 入群通知、同意和拒绝按钮及审批结果"> | <img src="./preview/onebot-reply.png" width="410" alt="OneBot 图文通知、引用回复 y 和审批结果"> |

## 🚀 快速上手

1. 在 Koishi 启用数据库服务、对应适配器和本插件，让机器人担任目标群的管理员。
2. **QQ** 需接收入群申请事件并能在原群主动发消息。使用按钮时请订阅 `INTERACTIONS`。**OneBot** 需上报加群请求并支持 `set_group_add_request`。
3. 在群里发 `@机器人 入群审批 状态`，检查本群是否启用、自己能否审批。群主和群管理员不会自动获得插件权限。

## ⌨️ 群内指令

用通知里的实际编号替换 `12`。除「状态」外，指令、按钮和引用回复都需要审核权限。

| 指令 | 简写 | 用途 |
| --- | --- | --- |
| `入群审批 状态` | `greq status` | 查看群标识、审核人标识和权限，白名单外也可查 |
| `入群审批` | `greq` | 查看待审列表，每页 10 条 |
| `入群审批 列表 2` | `greq list 2` | 查看第 2 页 |
| `入群审批 详情 12` | `greq show 12` | 查看申请资料 |
| `入群审批 同意 12` | `greq y 12` | 同意申请 |
| `入群审批 拒绝 12 请补充来意` | `greq n 12` | 拒绝申请，理由可省略 |
| `入群审批 同步` | `greq sync` | 仅 QQ，补录平台申请列表首页，不逐条发通知 |

QQ 仅接收 @ 消息时，引用回复也要 @机器人。按钮点击后立即提交，拒绝时不附理由。若未收到结果，请先在 QQ 客户端核实。

## ⚙️ 配置项

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `enableGroupsWhitelist` | `false` | 开启后只处理名单内的群，名单为空则全部暂停 |
| `groupsWhitelist` | `[]` | 每行一个群标识，如 `onebot:123456789` 或 `qq:群OpenID` |
| `minAuthority` | `3` | 审批所需的最低 Koishi 权限等级，可选 1–5 |
| `reviewers` | `[]` | 额外授权的审核人，每行一个 `onebot:QQ号` 或 `qq:用户OpenID`，对所有已启用的群生效 |
| `qqUseMarkdown` | `true` | QQ 使用 Markdown 和审批按钮，关闭后改发普通图文并停用旧按钮 |
| `showAvatar` | `true` | 在通知中展示头像 |
| `showVerification` | `true` | 展示验证信息，关闭后不再保存新申请的验证内容 |
| `expireHours` | `24` | 本地记录有效期为 1–168 小时，过期不会自动同意或拒绝 |

💡 在 `入群审批 状态` 的回复里，复制「群标识」填入 `groupsWhitelist`，复制「你的审核人标识」填入 `reviewers`。审核人满足权限等级或列入名单即可审批。

<details>
<summary>📚 开发测试与参考仓库</summary>

在 Koishi Yarn 工作区根目录执行。测试使用内存数据库，无需真实账号。

```sh
yarn build qq-onebot-guild-request-approval-vincentzyu
yarn node --test external/qq-onebot-guild-request-approval-vincentzyu/test/approval.test.cjs
```

- 框架与适配器参考 [Koishi](https://github.com/koishijs/koishi)、[Satori](https://github.com/satorijs/satori)、[adapter-onebot](https://github.com/koishijs/koishi-plugin-adapter-onebot)、[adapter-qq-crack](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack) 及其 [VincentZyu Fork](https://github.com/VincentZyu233/koishi-plugin-adapter-qq-crack-vincentzyu-fork)。
- QQ 消息与按钮参考 [welcome-message-qq](https://github.com/VincentZyu233/koishi-plugin-welcome-message-qq)、[music-link](https://github.com/VincentZyuApps/koishi-plugin-music-link-vincentzyu-fork)、[test-broadcast](https://github.com/VincentZyuApps/koishi-plugin-test-broadcast)、[sky-shards](https://github.com/VincentZyuApps/koishi-plugin-sky-shards)。
- 项目结构与文档参考 [onebot-info-image](https://github.com/VincentZyuApps/koishi-plugin-onebot-info-image)、[sky-renwu-weibo](https://github.com/VincentZyuApps/koishi-plugin-sky-renwu-weibo)、[awa-quote-image](https://github.com/VincentZyuApps/koishi-plugin-awa-quote-image)。

</details>

