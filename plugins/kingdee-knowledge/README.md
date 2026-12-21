# 金蝶云社区检索

在插件市场安装并启用后，新开会话，输入 `/kingdee-knowledge:search 凭证审核`。也可以直接询问金蝶问题，由 `kingdee-knowledge` 技能指导模型检索和引用。

- `kingdee_search`：最多并发检索 7 个关键词，每词不超过 100 个字符。
- `kingdee_read`：读取知识、问答或文章；问答优先展示采纳答案，最多展开 5 条回答详情。

插件自带 stdio 服务。需要在宿主的 PATH 中提供 Node.js 22+，无需账号或 API Key。检索词会发送到 `vip.kingdee.com`，请先脱敏。

提问或追问时无需确认产品线或版本。AI 优先查你指定的产品线，未指定时省略 `product`，使用连接器的 `KINGDEE_DEFAULT_PRODUCT_ID`（初始值 `93`，星空旗舰版）。搜不到相关结果时，AI 可以自行换线或跨线检索（`product: 0`），不会改动默认设置。如果你说“只查苍穹”，AI 就只在苍穹内检索。

连接器还支持设置 `KINGDEE_CACHE_TTL_S`（默认 `120` 秒）和 `KINGDEE_READ_MAX_CHARS`（默认 `16000` 字符）。

若使用 WorkBuddy 桌面端，请按[桌面端安装说明](https://github.com/Drivpe/workbuddy-kingdee-knowledge#readme)配置个人技能、用户命令和本地连接器。
