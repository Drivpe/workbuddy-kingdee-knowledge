# 金蝶云社区检索 · WorkBuddy

输入 `/kingdee-knowledge 凭证审核怎么配置？`，让 WorkBuddy 先检索金蝶云社区，再读原文、附链接回答。需要 Node.js 22+，无需金蝶账号或 API Key。检索词会发往 `vip.kingdee.com`，请先脱敏。

提问或追问时无需提供版本。未明确指定产品线时，AI 省略 `product`，沿用连接器的 `KINGDEE_DEFAULT_PRODUCT_ID`（初始值 `93`，星空旗舰版），不猜测或追问产品线和版本。明确指定产品线只影响本次检索，不改设置。只有明确要求跨线检索才传 `product: 0`，设置为 `0` 时省略参数也会跨线检索。

检索范围以返回的 `product` 为准。结果不足时在同一范围内换词重搜，仍不足就如实说明。文章标了多个产品时，按原文核对适用范围。

## 让 WorkBuddy 帮你安装（桌面端）

```text
请为当前用户安装金蝶云社区检索：https://github.com/Drivpe/workbuddy-kingdee-knowledge 。
1. 检查 node -v（需 22+）。下载并解压仓库，在含 install.mjs 的目录运行 node install.mjs。不要用 codebuddy plugin install 代替桌面端安装。
2. 如有同名连接器冲突，先向我确认，保留其他配置；不要输出配置文件里的凭据。
3. 分别检查个人技能 kingdee-knowledge、命令 /kingdee-knowledge 和连接器的 kingdee_search、kingdee_read。能调用时搜索“凭证审核”，读取一条原文。
4. 分项报告：文件是否写入、技能是否启用、斜杠命令是否可见、工具是否可用。看不到新会话的菜单就注明待手动验证，不要仅凭搜索成功判断安装完成。
```

## 手动安装或修复桌面端

下载 [仓库 ZIP](https://github.com/Drivpe/workbuddy-kingdee-knowledge/archive/refs/heads/main.zip) 并解压，在仓库根目录执行：

```sh
node install.mjs
```

脚本把以下文件写到当前用户的 `~/.workbuddy/`（Windows 为 `%USERPROFILE%\.workbuddy\`）。安装后可以删除解压目录，不需要运行 `pnpm` 或 `npx`。

| 组件 | 相对路径 | 验收方法 |
| --- | --- | --- |
| 个人技能 | `skills/kingdee-knowledge/SKILL.md` | 在「技能 → 已安装」中搜索 `kingdee-knowledge` 并确认开启 |
| 用户命令 | `commands/kingdee-knowledge.md` | 新建**项目会话**，输入 `/kingdee`，选择 `/kingdee-knowledge` |
| 本地连接器 | `mcp.json` 的 `mcpServers.kingdee-knowledge` 和 `servers/kingdee-knowledge/` | 检查 `kingdee_search`、`kingdee_read`，用上面的示例查一条原文 |

- **以前只装过连接器**：先确认旧连接器的来源。若脚本报同名冲突，在连接器管理中备份并移除旧的 `kingdee-knowledge`，再运行脚本。装过旧市场插件的用户请先停用旧插件，避免重复加载。
- **只有工具、没有 `/`**：工具与命令分开加载。确认上述命令文件存在，重启后在新项目会话测试。若该版本只识别项目级命令，可把 [search.md](plugins/kingdee-knowledge/commands/search.md) 复制到目标项目的 `.codebuddy/commands/kingdee-knowledge.md`。不要覆盖项目已有的同名命令。
- **技能未显示**：将 [kingdee-knowledge 技能目录](plugins/kingdee-knowledge/skills/kingdee-knowledge) 单独压成 ZIP，从「技能 → 添加技能 → 上传技能」导入；不要上传整个仓库。仅上传技能不会安装命令或连接器。
- **更新和卸载**：更新时重新运行脚本。脚本在 `backups/` 下备份要改写的旧文件，保留其他连接器；备份可能包含凭据，请勿分享。卸载时移除表中的个人技能、命令、服务目录和该连接器条目，保留整个配置文件中的其他内容。

参考：[WorkBuddy 斜杠命令补全](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Task-Bar) · [技能管理](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market) · [MCP 配置](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/MCP-Guide)。

## 安装到 CodeBuddy CLI 插件市场

这是另一种安装方式，适用于 `codebuddy` 命令行。CLI 默认使用自己的配置目录，成功不代表 WorkBuddy 桌面端已安装。

```sh
codebuddy plugin marketplace add Drivpe/workbuddy-kingdee-knowledge
codebuddy plugin install kingdee-knowledge@workbuddy-kingdee-knowledge
```

新会话中使用 `/kingdee-knowledge:search 凭证审核`。市场版包含独立的 [命令、技能和本地 MCP 服务](plugins/kingdee-knowledge/README.md)，通过 `node` 直接启动，运行时无需从 GitHub 拉包。

## 开发验证

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
# 可选：传入腾讯 CLI 的可执行路径，在临时用户目录测试两种安装方式的命令发现
CODEBUDDY_CLI="$(command -v codebuddy)" pnpm test
```

修改 `src/` 后请一并提交 `plugins/kingdee-knowledge/server/` 的构建结果。命令发现测试使用 CLI 初始化协议，不代替桌面端界面验收。
