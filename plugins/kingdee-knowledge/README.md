# 金蝶云社区检索（Kingdee Community Search）

将金蝶云社区检索能力打包为 WorkBuddy 本地插件：提供 `kingdee_search`、`kingdee_read` 两个 MCP 工具，以及 `kingdee-knowledge` 检索规范技能。

内容照搬自仓库 <https://github.com/Drivpe/dsh-kingdee-knowledge>。

## 组件

- **技能** `kingdee-knowledge`：产品线编号识别、高区分度拆词、先搜后读与原文链接引用规范。用户询问金蝶产品（星空旗舰版、苍穹、星空企业版/标准版、星空二开等）的配置、操作、报错、字段、接口问题时启用。
- **连接器** `kingdee-knowledge`（本地 stdio MCP 服务）：通过 `npx -y github:Drivpe/dsh-kingdee-knowledge` 启动仓库内置的零依赖 MCP 入口，无需授权。
  - `kingdee_search`：并发检索金蝶云社区（最多 7 路关键词），支持产品线过滤（默认 `93` 星空旗舰版）。
  - `kingdee_read`：读取 knowledge / question / article 全文（问答自动整理采纳答案与前 5 条回答详情）。

## 运行前提

- 本机已安装 **Node.js >= 22**，且 `npx` 可用（首次启动需从 GitHub 拉取包）。
- 环境变量默认值已在 `mcp.json` 中给出：`KINGDEE_DEFAULT_PRODUCT_ID=93`、`KINGDEE_CACHE_TTL_S=120`、`KINGDEE_READ_MAX_CHARS=16000`。

## 使用

在 WorkBuddy 中启用插件后，直接询问金蝶相关问题即可，例如：

- “星空旗舰版凭证审核怎么配置？”
- “BOM 分母 27000 MRP 运算变成平方是什么原因？”

模型会先调用 `kingdee_search`，再按标题调用 `kingdee_read` 读取全文，并附带原文链接作答。

## 来源

- 上游仓库：<https://github.com/Drivpe/dsh-kingdee-knowledge>
- 许可：MIT
