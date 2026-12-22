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

1. **接入 QQ 或 OneBot。** 在 Koishi 启用 `adapter-qq-crack`（QQ 官方机器人）或 `adapter-onebot`（OneBot 11），启用数据库服务和本插件，并将机器人设为目标群管理员。
2. **检查群和审核权限。** 在目标群发送 `@机器人 入群审批 状态`，确认本群已启用、自己有审批权限。群主和群管理员不会自动获得插件权限。

<details>
<summary>🔗 两个平台和 Satori 的对应关系</summary>

两个适配器都把入群申请转成 `guild-member-request`。插件校验审核人权限后，调用同一个审批方法，由适配器向各自平台提交结果。点击表中链接可查看对应提交的源码。

| 功能 | QQ 官方机器人 · adapter-qq-crack | OneBot 11 · adapter-onebot | Koishi / Satori |
| --- | --- | --- | --- |
| 接收申请 | [`GROUP_JOIN_REQUEST`][qq-request] | [`request.group.add`][ob-request] | [`guild-member-request`][satori-request] |
| 申请标识 | [`join_request_id`][qq-request-id] | [`flag`][ob-flag] | [`session.messageId`][satori-id] |
| 发送通知 | [`internal.sendMessage()`][qq-send] | [`send_group_msg`][ob-send] | [`bot.sendMessage()`][satori-send] |
| 接收群消息 | [`GROUP_AT_MESSAGE_CREATE` / `GROUP_MESSAGE_CREATE`][qq-group] | [`message.group`][ob-group] | [`message`][satori-message] |
| 接收按钮 | [`INTERACTION_CREATE`][qq-button] | [本插件未使用按钮][plugin-buttons]，可用 [`reply`][ob-reply] 引用通知 | [`interaction/button`][satori-button] |
| 提交审批 | [`internal.approveJoinRequest()`][qq-approve] | [`set_group_add_request`][ob-approve] | [`bot.handleGuildMemberRequest()`][satori-approve] |

- 🐧 **QQ** 需能在原群主动发消息。请在适配器中订阅 `GROUP_MEMBER_EVENT` 接收入群申请、`GROUP_AND_C2C_EVENT` 接收群消息。使用按钮时还需订阅 `INTERACTIONS`。表中的 `internal` 方法链接到 QQ 的 HTTP 接口定义。
- 💬 **OneBot 11** 需协议端上报加群请求和群消息，并支持表中的发送、审批操作。`request.group.add` 是三个字段的简写，即 `post_type=request`、`request_type=group`、`sub_type=add`。

[qq-request]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/utils.ts#L539-L541
[qq-request-id]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/utils.ts#L549
[qq-send]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/internal/group.ts#L78-L80
[qq-group]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/utils.ts#L480-L493
[qq-button]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/utils.ts#L562-L566
[qq-approve]: https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/internal/group.ts#L136-L138
[ob-request]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/utils.ts#L214-L224
[ob-flag]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/utils.ts#L216
[ob-send]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/types.ts#L638
[ob-group]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/utils.ts#L183-L201
[ob-reply]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/utils.ts#L103-L106
[ob-approve]: https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/b9d3c3ccfcdab46a13edbe75a15c10251db41b5b/src/types.ts#L655
[plugin-buttons]: https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/2d25214a158c474a4eb741a786d3b03f755b03d8/src/commands.ts#L23-L27
[satori-request]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/core/src/index.ts#L68
[satori-id]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/core/src/session.ts#L183
[satori-send]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/core/src/bot.ts#L200-L203
[satori-message]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/core/src/index.ts#L46
[satori-button]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/core/src/index.ts#L45
[satori-approve]: https://github.com/satorijs/satori/blob/fa5ec61ac75c4fc3b204b5e2d01442f4bb29f410/packages/protocol/src/index.ts#L86

</details>

## ⌨️ 群内指令

用通知里的实际编号替换 `67`。除「状态」外，指令、按钮和引用回复都需要审核权限。

| 指令 | 简写 | 用途 |
| --- | --- | --- |
| `入群审批 状态` | `greq status` | 查看群标识、审核人标识和权限，白名单外也可查 |
| `入群审批` | `greq` | 查看待审列表，每页 10 条 |
| `入群审批 列表 2` | `greq list 2` | 查看第 2 页 |
| `入群审批 详情 67` | `greq show 67` | 查看申请资料 |
| `入群审批 同意 67` | `greq y 67` | 同意申请 |
| `入群审批 拒绝 67 请补充来意` | `greq n 67` | 拒绝申请，理由可省略 |
| `入群审批 同步` | `greq sync` | 仅 QQ，补录平台申请列表首页，不逐条发通知 |

QQ 仅接收 @ 消息时，引用回复也要 @机器人。按钮点击后立即提交，拒绝时不附理由。若未收到结果，请先在 QQ 客户端核实。

## ⚙️ 配置项

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `enableGroupsWhitelist` | `false` | 开启后只处理名单内的群，名单为空则全部暂停 |
| `groupsWhitelist` | `[]` | 每行一个群标识，如 `onebot:123456789` 或 `qq:群OpenID` |
| `minAuthority` | `3` | 审批所需的最低 Koishi 权限等级，可选 1–5 |
| `extraReviewers` | `[]` | 额外授权的审核人，无需达到最低权限等级。每行一个 `onebot:QQ号` 或 `qq:用户OpenID`，对所有已启用的群生效 |
| `qqUseMarkdown` | `true` | QQ 使用 Markdown 和审批按钮，关闭后改发普通图文并停用旧按钮 |
| `showAvatar` | `true` | 在通知中展示头像 |
| `showVerification` | `true` | 展示验证信息，关闭后不再保存新申请的验证内容 |
| `expireHours` | `24` | 本地记录有效期为 1–168 小时，过期不会自动同意或拒绝 |

> [!TIP]
> **💡 配置填写帮助指令**
>
> 在目标群发送 `@机器人 入群审批 状态`，返回的标识已带平台前缀，可直接复制。
>
> - 📋 开启群白名单时，将「群标识」填入 `groupsWhitelist`。
> - 👤 额外授权时，请审核人本人发送指令，复制回复中的「你的审核人标识」填入 `extraReviewers`。
>
> 达到 `minAuthority` 或列入 `extraReviewers`，满足任一条件即可审批。

<details>
<summary>📚 开发测试与参考仓库</summary>

在 Koishi Yarn 工作区根目录执行。测试使用内存数据库，无需真实账号。

```sh
yarn build qq-onebot-guild-request-approval-vincentzyu
yarn node --test external/qq-onebot-guild-request-approval-vincentzyu/test/approval.test.cjs
```

- 框架与适配器参考 [Koishi](https://github.com/koishijs/koishi)、[Satori](https://github.com/satorijs/satori)、[adapter-onebot](https://github.com/koishijs/koishi-plugin-adapter-onebot)、[adapter-qq-crack](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack)。
- QQ 消息与按钮参考 [welcome-message-qq](https://github.com/VincentZyu233/koishi-plugin-welcome-message-qq)、[music-link](https://github.com/VincentZyuApps/koishi-plugin-music-link-vincentzyu-fork)、[test-broadcast](https://github.com/VincentZyuApps/koishi-plugin-test-broadcast)、[sky-shards](https://github.com/VincentZyuApps/koishi-plugin-sky-shards)。
- 项目结构与文档参考 [onebot-info-image](https://github.com/VincentZyuApps/koishi-plugin-onebot-info-image)、[sky-renwu-weibo](https://github.com/VincentZyuApps/koishi-plugin-sky-renwu-weibo)、[awa-quote-image](https://github.com/VincentZyuApps/koishi-plugin-awa-quote-image)。

</details>

