# 📨 koishi-plugin-qq-onebot-guild-request-approval-vincentzyu

[![npm](https://img.shields.io/npm/v/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu?style=flat-square&logo=npm)](https://www.npmjs.com/package/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)
[![npm-download](https://img.shields.io/npm/dm/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu?style=flat-square&logo=npm)](https://npm-stat.com/charts.html?package=koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)
[![Gitee](https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&logo=gitee&logoColor=white)](https://gitee.com/vincent-zyu/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu)

[![Koishi Forum](https://img.shields.io/badge/Koishi%20Forum-13976-5546A3?style=for-the-badge&logo=data%3Aimage%2Fpng%3Bbase64%2CiVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABU0lEQVR42p2UQSsFYRSGnxnqLuytKWKpKFkQNsS%2FsOHPWPADLCmxU5S7UzYWNrJR7lYiRF2FeWzOMKZ7mXHqNNP5vvP2nu%2B850CY2lP4X1K31ZbaDm%2BpO%2Bpyp5wfAXVEPfRvO1JHf4AVQGbUh7j4EZ4VkrNCXPVRnf3CUBN1SH2KC28VGOV3ntRhNclZHdcAKYM11QR1oVBOXctzFlNgBTC8qmXxPQEegbVeYApIgJT6tg%2F0AdMp0B%2FBpCabK2AAmAAa%2F2GRBft1oBFPkqTAba7LCiAfQC9wClwAY1HJHepuiO29Yrsf1Dn1uiDU3RTYCtTkl1Leg8k9MB4NGgReI28rV3azgyCz0og01Xl1Uz1QX8uCTELm3UbkTF1VJ9Wr0tn3iBSGdjYG0XivE3VN3VD31PM4a3cc2tIGGI0VkTO7rLxGuiy25ejmjfqsvkSXui62TxaK03td4FXTAAAAAElFTkSuQmCC&logoColor=white)](https://forum.koishi.xyz/t/topic/13976)

[![QQ群](https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white)](https://qm.qq.com/q/ZHj33L5cuC)

仅支持 **QQ 官方机器人和 OneBot**。收到入群申请时，机器人会尝试在原群发出通知。QQ 默认使用 Markdown 和两个审批按钮，OneBot 使用普通图文。两个平台都可以引用通知回复 `y` 同意或 `n` 拒绝，也能按编号审批。超时、通知失败和无人回复都不会自动通过或拒绝。

**开发和测试只针对 `adapter-qq-crack` 与 `adapter-onebot`。** 已用本地 QQ 上游 1.0.37、VincentZyu Fork 1.1.0 和 OneBot 6.9.4 做离线适配测试。真群投递、头像可用性和平台权限需要用自己的测试账号验证。当前未适配其他平台或私聊审批。

> ⚠️ **默认不限制群范围。** 机器人收到申请后，会尝试在对应群内展示申请人的昵称、头像和验证内容。OneBot 还会显示 QQ 号。如需保护验证信息，请关闭 `showVerification`。只想在测试群试用时，请先开启群白名单。

## 🚀 快速试用

1. 在 Koishi 启用数据库服务、对应适配器和本插件。让机器人担任目标群的管理员，群设置允许产生需要人工审批的入群申请。
2. 在测试群发 `@机器人 入群审批 状态`。按 Koishi 实例的前缀配置使用指令。状态回复会显示群标识、白名单开关、本群是否启用、你的审核人标识和权限。名单外的群也能查状态。
3. 如需限制范围，开启 `enableGroupsWhitelist`，把群标识逐行填入 `groupsWhitelist`。QQ 官方机器人的群 OpenID 与 OneBot 群号不同，两边要分别填写。
4. 默认 Koishi 权限等级至少为 3 才能处理。也可以把状态指令返回的审核人标识逐行填入「额外授权的审核人」。群主和群管理员身份不会自动授予插件权限。
5. 用测试账号申请入群。先让未授权成员尝试审批，确认申请仍待审。再让审核人在 QQ 点击同意按钮，或在 OneBot 引用通知回复 `y`。另提一条申请，试用拒绝并核对 QQ 客户端的结果。

## 🐧 QQ Markdown 和审批按钮

从 0.2.0-beta.1 起，`qqUseMarkdown` 默认开启。新申请通知包含编号、申请人、可选的 128 × 128 头像和验证信息。底部两个按钮直接向机器人发送回调，群里无需再发一条指令。

| 按钮 | 点击后的操作 |
| --- | --- |
| ✅ y 同意 | 立即提交同意 |
| ❌ n 拒绝 | 立即提交拒绝，不附理由。如需说明原因，请改发 `入群审批 拒绝 12 理由` |

- 🛡️ 其他群成员也能看到按钮。插件会核对点击者的 Koishi 权限或 `reviewers` 授权、平台、机器人、群和申请记录。只允许处理当前群仍待审且未过期的申请。
- 🔔 请为机器人开启原群主动发言，并订阅 `INTERACTION_CREATE`（适配器选项 `INTERACTIONS`）。默认由适配器回应点击。若开启 `manualAcknowledge`，插件会回应自己的审批按钮。**按钮回执只表示收到点击**，请以审批结果消息或 QQ 客户端记录为准。
- ⚙️ 关闭 `qqUseMarkdown` 后，新申请改用普通通知，旧按钮停用。引用回复和编号指令仍可使用。OneBot 不受开关影响。
- 🖼️ QQ 图片使用已有的 HTTPS 头像地址。可分别通过 `showAvatar` 和 `showVerification` 隐藏头像和验证信息。昵称和验证信息中的 Markdown 特殊符号会转成全角，避免生成指令或图片。

## ⚙️ 群范围与权限

| 群白名单开关 `enableGroupsWhitelist` | 群列表 `groupsWhitelist` | 处理范围 |
| --- | --- | --- |
| 🌐 关闭（默认） | 忽略列表 | 所有能收到申请的 QQ 和 OneBot 群 |
| 📋 开启 | 已填写 | 仅名单内的群 |
| 🔒 开启 | 空列表 | 暂停所有群的申请处理，仍可查状态 |

下面的示例只允许两个测试群。请按状态指令返回的标识替换占位值。想开放所有群时，把开关改为 `false` 即可，无需清空列表。

```yaml
qq-onebot-guild-request-approval-vincentzyu:
  enableGroupsWhitelist: true
  groupsWhitelist:
    - "onebot:123456789"
    - "qq:GROUP_OPENID"
  minAuthority: 3
  reviewers:
    - "onebot:987654321"
    - "qq:REVIEWER_OPENID"
  qqUseMarkdown: true
  showAvatar: true
  showVerification: true
  expireHours: 24
```

- 📋 `groupsWhitelist` 也可直接填群号或群 OpenID。推荐带上平台名，避免两个平台的同名标识同时匹配。
- 🛡️ 白名单只限制群范围。达到最低 Koishi 权限等级或列入 `reviewers` 的用户才能审批。额外授权对该实例启用的所有群生效。
- 🔄 从旧版升级时，如需继续限制群范围，请把 `groups` 改名为 `groupsWhitelist`，并显式设置 `enableGroupsWhitelist: true`。

## ✅ 审批方式

引用机器人发出的**原始申请通知**，只回复 `y` 同意或 `n` 拒绝，大小写均可。普通聊天里的字母、引用其他消息、转发的通知文字、私聊和跨群编号均不能触发该条审批。多机器人群和 QQ 仅接收 @ 的群，请同时 @ 对应机器人。

下表中的编号 `12` 仅作示例。主指令可以换成 `greq`。

| 群内指令 | 效果 |
| --- | --- |
| `入群审批 状态` | 查询当前群和自己的授权状态，配置前即可用 |
| `入群审批` 或 `入群审批 列表 2` | 查看本群待审记录，默认第一页，每页 10 条 |
| `入群审批 详情 12` | 在原群显示该条申请的文字资料 |
| `入群审批 同意 12` | 同意申请，也可用 `greq y 12` |
| `入群审批 拒绝 12 请补充来意` | 拒绝申请，理由可省略，也可用 `greq n 12` |
| `入群审批 同步` | 仅 QQ 官方机器人，补录平台申请列表首页，最多 50 条，不逐条重发通知 |

除状态外，指令、引用回复和按钮均检查审核权限。拒绝理由通过平台审批接口提交，在原群发送指令时也对群成员可见。联调时请避免其他自动审核插件同时处理同一条申请。

## 🔍 平台差异和故障排查

| 现象 | 检查项 |
| --- | --- |
| 本群没有通知 | 先发「入群审批 状态」。若开启了白名单，请核对本群的完整标识，空名单会暂停所有群。 |
| QQ 没收到申请 | 检查群管理员身份和 `GROUP_JOIN_REQUEST` 订阅。官方事件页要求 `GROUP_MEMBER_EVENT (1 << 24)`，部分适配器使用旧枚举名。已自动通过的事件会被跳过。可尝试「入群审批 同步」。 |
| QQ 有记录但没有通知 | 新申请通知需要原群主动消息能力。申请 ID 不能当作被动回复的消息 ID。检查群开关和平台限制，再用列表及编号处理。 |
| QQ 只收到普通通知 | 用「入群审批 状态」检查通知模式。QQ 明确拒绝 Markdown、键盘或图片格式时，插件会尝试改发普通通知。超时、限频或发送结果不明时不会重复发送 Markdown 通知。 |
| QQ 点击后没有结果 | 核对 `INTERACTIONS` 订阅、群白名单和审核人权限。先查「入群审批 列表」并核对平台记录，再决定是否用编号处理。 |
| QQ 引用回复没反应 | 先 @机器人。上游能保存引用索引。若 Fork 没有 `getQuoteReference()`，其约 2 分钟的缓存过期或重启后可能无法识别引用，请改用编号。插件不会根据引用里的文字猜测申请。 |
| OneBot 没收到申请 | 检查协议端是否推送 `request_type=group` 且 `sub_type=add`，并支持 `set_group_add_request`。邀请机器人入群的 `invite` 和好友申请不处理。 |
| 头像或昵称缺失 | QQ 使用申请昵称及 QQ 头像地址，图片能否展示取决于 QQ 转存结果。OneBot 尝试查询陌生人昵称，超时或失败就显示 QQ 号。 |
| 平台未确认结果 | 本地保留待审，不自动重试。请先在 QQ 客户端核实是否已被其他管理员处理，再决定是否手动重试。补录只新增记录，不能确认所有历史记录的实时状态。 |

## 🗄️ 数据与实现

- Koishi 数据库表 `vzy_guild_request` 按平台、机器人和群隔离，使用自增编号、唯一申请指纹和处理状态。单实例内，同一编号只会同时提交一次。
- 待审记录保存申请 ID 或 OneBot flag、申请人标识、昵称、可选验证内容和通知引用标识。关闭验证展示后不再保存新申请的验证内容。已发出的群消息不会因此撤回。
- 平台确认后清除该记录的申请资料、原始凭据和引用标识，保留去重信息至过期。默认有效期 24 小时，可配置 1 至 168 小时。启动时及每小时清理过期记录。有效期只影响本地处理。
- 重启后可按编号处理仍待审的记录，QQ 提交前会重新登记申请映射。若进程在平台提交期间中断，为避免重复操作，处理中记录不会自动重放，请手动核对平台结果。
- `src/config.ts` 和 `src/usage.ts` 分别定义配置与控制台说明。`src/platform.ts` 处理适配器差异，`src/qq-markdown.ts` 负责 QQ 通知和按钮解析，`src/store.ts` 管理待审记录，`src/approval.ts` 和 `src/commands.ts` 处理通知、鉴权和审批。

## 🧪 开发与测试

在 Koishi Yarn 工作区根目录执行。测试依赖工作区已有的 `koishi` 和 `@koishijs/plugin-database-sqlite`，使用内存数据库，不连接真实账号。

```sh
yarn build qq-onebot-guild-request-approval-vincentzyu
yarn node --test external/qq-onebot-guild-request-approval-vincentzyu/test/approval.test.cjs
```

## 📚 参考仓库和文档

本插件从 Koishi 脚手架独立编写。以下仓库用于核对事件和适配器行为，或参考项目结构。

- [VincentZyuApps/koishi-plugin-onebot-info-image](https://github.com/VincentZyuApps/koishi-plugin-onebot-info-image) 提供配置、使用说明和指令拆分的结构参考。
- [VincentZyuApps/koishi-plugin-sky-renwu-weibo](https://github.com/VincentZyuApps/koishi-plugin-sky-renwu-weibo) 提供 Koishi 控制台 Usage 折叠卡片的样式参考。
- [VincentZyuApps/koishi-plugin-awa-quote-image](https://github.com/VincentZyuApps/koishi-plugin-awa-quote-image) 提供 README 和 Usage 的徽章样式参考。
- [VincentZyu233/koishi-plugin-welcome-message-qq](https://github.com/VincentZyu233/koishi-plugin-welcome-message-qq) 提供 QQ 原生键盘和互动回调的实现参考。
- [music-link](https://github.com/VincentZyuApps/koishi-plugin-music-link-vincentzyu-fork)、[test-broadcast](https://github.com/VincentZyuApps/koishi-plugin-test-broadcast) 与 [sky-shards](https://github.com/VincentZyuApps/koishi-plugin-sky-shards) 用于对照 QQ Markdown 排版、主动发送和键盘结构。
- [QQ Markdown 消息](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/type/markdown.html)、[发送群聊消息](https://bot.q.qq.com/wiki/develop/api-v2/autogen/api/v2_groups_group_openid_messages.post.html) 与 [互动事件](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/interaction_create.html)。
- [koishijs/koishi](https://github.com/koishijs/koishi) 与 [satorijs/satori](https://github.com/satorijs/satori) 提供 Koishi 会话、中间件、消息元素及审批接口。
- [koishijs/koishi-plugin-adapter-onebot](https://github.com/koishijs/koishi-plugin-adapter-onebot) 用于核对 OneBot 加群请求、引用和审批参数。
- [koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack) 与 [VincentZyu233 的 Fork](https://github.com/VincentZyu233/koishi-plugin-adapter-qq-crack-vincentzyu-fork) 用于核对 QQ 的入群事件、引用缓存、头像和审批映射。
- [QQ 用户申请加群事件](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_join_request.html)、[申请列表](https://bot.q.qq.com/wiki/develop/api-v2/autogen/api/v2_groups_group_openid_join_request_list.get.html)、[入群申请审批](https://bot.q.qq.com/wiki/develop/api-v2/autogen/api/v2_groups_group_openid_approval_join_request_member_openid.post.html) 与 [OneBot 11 请求事件](https://github.com/botuniverse/onebot-11/blob/master/event/request.md)。

