# QQ 与 OneBot 入群审批 · 按群识别群主和管理员

2026-12-23 · [需求 #1](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/issues/1) · [详细规划与交互演示](./index.html)（下载后用浏览器打开）

> **规划中，尚未实装。** 基线为 `0.2.2-beta.6+20261223`。建议先让群主和管理员在指定群用指令或引用回复审批。QQ 回调按钮暂时沿用现有权限。以下结论来自文档和源码，尚未用真实账号验证。

## 角色从哪里来

| 操作 | 平台提供的信息 | 首版建议 |
|---|---|---|
| QQ 发送 `@机器人 入群审批 同意 67` | [群 @ 事件](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_at_message_create.html)里的 `author.member_role` · [字段定义](https://github.com/YS-zdck/bot-docs/blob/037f0f182fde893644044b0bcf3c685093502865/docs/develop/api-v2/server-inter/message/send-receive/event.md?plain=1#L161-L170) · [群主示例](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E7%BE%A4@%E6%9C%BA%E5%99%A8%E4%BA%BA%E6%B6%88%E6%81%AF.md?plain=1#L268-L274) | 认当前发送者的 `owner` 或 `admin` |
| QQ 引用通知回复 `y/n` | [全量消息](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_message_create.html)也带角色 · [管理员示例](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E4%BA%8B%E4%BB%B6/%E7%BE%A4%E6%B6%88%E6%81%AF%EF%BC%88%E5%85%A8%E9%87%8F%E6%A8%A1%E5%BC%8F%EF%BC%89.md?plain=1#L271-L277) | 仅接收 @ 时需同时 @ 机器人。引用须匹配[本群唯一待审通知](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/store.ts#L92-L112) |
| QQ 点击 Markdown 按钮 | [互动事件](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/interaction_create.html)给出点击者 OpenID，[事件结构](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E6%B6%88%E6%81%AF%E4%BA%A4%E4%BA%92/%E6%8C%89%E9%92%AE%E4%BA%92%E5%8A%A8/%E4%BA%92%E5%8A%A8%E4%BA%8B%E4%BB%B6.md?plain=1#L14-L30)未列出角色 | 保留[原有审核人](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/commands.ts#L15-L21)的按钮权限。仅靠群身份时提示改用指令 |
| OneBot 11 群消息 | [`sender.role` 可能缺失或过期](https://github.com/botuniverse/onebot-11/blob/d4456ee706f9ada9c2dfde56a2bcfc69752600e4/event/message.md?plain=1#L70-L84) · [NapCat 上报](https://github.com/NapNeko/NapCatQQ/blob/98d781d19815d1625b24d717ce280ecf0a4f6d0c/packages/napcat-onebot/api/msg.ts#L1164-L1174) | 仅靠角色授权前用 [`get_group_member_info`](https://github.com/botuniverse/onebot-11/blob/d4456ee706f9ada9c2dfde56a2bcfc69752600e4/api/public.md?plain=1#L394-L418) 复核，失败或冲突不放行 |

- [腾讯「获取群成员信息」](https://bot.q.qq.com/wiki/develop/api-v2/autogen/api/v2_groups_group_openid_members_member_openid.get.html)仍需[内邀](https://github.com/YS-zdck/bot-docs/blob/037f0f182fde893644044b0bcf3c685093502865/docs/develop/api-v2/server-inter/group/manage/get-member.md?plain=1#L5-L15)，无权限可见 [`11253`](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E7%BE%A4%E8%81%8A%E7%AE%A1%E7%90%86/%E6%8E%A5%E5%8F%A3/%E7%BE%A4%E6%88%90%E5%91%98%E7%AE%A1%E7%90%86/%E8%8E%B7%E5%8F%96%E7%BE%A4%E6%88%90%E5%91%98%E4%BF%A1%E6%81%AF.md?plain=1#L78-L84)。读取当前群消息的角色无需调用该接口。
- [群成员角色变更](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/group_member_role_change.html)文档描述的是[机器人自身角色变化](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E7%BE%A4%E8%81%8A%E7%AE%A1%E7%90%86/%E4%BA%8B%E4%BB%B6/%E7%BE%A4%E6%88%90%E5%91%98%E8%A7%92%E8%89%B2%E5%8F%98%E6%9B%B4.md?plain=1#L1-L10)。不据此维护全群管理员名单。
- [QQ 1.0.37](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/d2f5a85eae27d7a4b5ded7e7debf9e70b536164a/src/utils.ts#L322-L335)、[QQ 1.0.38](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack/blob/90019b0053e1364ec74f63ff907b3067bf1cfb18/src/message/decode.ts#L340-L357) 和 [OneBot](https://github.com/koishijs/koishi-plugin-adapter-onebot/blob/4109eb95c34e53d5bdacfeb4970ce26a1e17b0de/src/utils.ts#L16-L20) 都会把角色映射到 [Satori `member.roles`](https://github.com/satorijs/satori/blob/551dbd328baf44746d9fc274d6eb49d219cfeba1/packages/protocol/src/index.ts#L277-L285)。只读本次消息的 `session.event.member?.roles`，忽略被 @ 者、引用作者和申请人的角色。
- [QQ 按钮权限](https://bot.q.qq.com/wiki/develop/api-v2/autogen/api/v2_groups_group_openid_messages.post.html)的 [`permission.type=1`](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E5%8F%91%E9%80%81%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF.md?plain=1#L101-L106) 会限制点击范围，可能挡住普通成员身份的指定审核人。保留[现有回调](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/qq-markdown.ts#L15-L27)，不把点击成功当作角色证明。

## 每个群单独配置

建议把[现有白名单](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/config.ts#L14-L39)改为 `groupScope` 和 `groupRules`。下表是设计示例，暂不能填入当前版本。

| `groupRules[].groupId` | `allowGroupAdmins` | 原有权限之外，谁可用消息审批 |
|---|---|---|
| `qq:GROUP_OPENID` | `true` | 本群群主、管理员 |
| `onebot:123456789` | `false` | 无 |

- `all` 默认接收所有群的申请，只有明确勾选的群增加授权。`listed` 仅启用表内群，空表全部停用。自动授权默认关闭。
- 升级保留原白名单范围，旧条目一律不自动授权。新增群标识从 `入群审批 状态` 复制，必须带平台前缀。
- 本群启用后，达到 `minAuthority`（默认 3）、命中 `extraReviewers` 或通过本群角色校验，任一成立即可。停用群仍可查状态。
- 授权仅对当前操作有效，覆盖列表、详情、同意、拒绝和 QQ 同步。不改 Koishi 全局等级，不缓存审批资格，不改变[申请隔离范围](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/store.ts#L27-L29)。

## 开发与验收顺序

1. 先在两个平台让群主、管理员、普通成员分别发 `入群审批 状态`，比对原始角色与 Satori 映射。
2. 统一[指令](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/commands.ts#L52-L93)、[引用回复](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/commands.ts#L96-L107)、[按钮](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/commands.ts#L23-L49)的权限判断，状态分别展示消息和按钮可用性。
3. 验证跨群、卸任、角色缺失、匿名、旧配置迁移与重复提交。保留原[并发保护](https://github.com/VincentZyuApps/koishi-plugin-qq-onebot-guild-request-approval-vincentzyu/blob/23b7b6566390e6a93e7d4b4d79cfdf26907076c7/src/approval.ts#L121-L144)，拒绝授权时不得提交平台审批。
4. 单独验证 QQ 按钮方案。若用[指令按钮](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/trans/msg-btn.html)，群聊需用户确认发送，[`enter` 自动发送仅限单聊](https://github.com/koishi-shangxue-plugins/koishi-plugin-adapter-qq-crack-qqwiki/blob/383796387dee681cf9e3dd7f32e288423cc54958/%E6%9C%8D%E5%8A%A1%E7%AB%AF%E6%8E%A5%E5%8F%A3/%E6%B6%88%E6%81%AF%E6%94%B6%E5%8F%91/%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF/%E5%8F%91%E9%80%81%E7%BE%A4%E8%81%8A%E6%B6%88%E6%81%AF.md?plain=1#L89-L97)。

[对照资料、配置模拟和测试清单 →](./index.html#demo)
