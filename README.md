# kingdee-knowledge-market

金蝶云社区检索 WorkBuddy 插件市场。仓库内包含一个插件：`kingdee-knowledge`（展示名「金蝶云社区检索」）。

- 功能：提供 `kingdee_search`、`kingdee_read` 两个 MCP 工具，以及 `kingdee-knowledge` 检索规范技能。
- 授权：无需任何账号或 API Key。
- 运行前提：本机已安装 **Node.js >= 22**（需自带 `npx`），首次启动会通过 `npx` 从 GitHub 拉取上游仓库 `Drivpe/dsh-kingdee-knowledge`。
- 上游仓库：<https://github.com/Drivpe/dsh-kingdee-knowledge>

## 方式一：通过 Git 仓库安装（推荐）

在 WorkBuddy 左侧打开 **插件** 页面，点右上角 **+**，在「市场源」输入框填写 GitHub 简写：

```text
Drivpe/workbuddy-kingdee-knowledge
```

（该输入框的 GitHub 格式是 `owner/repo` 简写；不要填成普通网页链接 `https://github.com/...`，那会被当成 ZIP 地址而失败。）

确认添加后，切换到新出现的 `workbuddy-kingdee-knowledge` 市场标签，找到「金蝶云社区检索」，点击 **安装** 并 **启用**。重启或刷新 WorkBuddy 后，直接问金蝶产品问题即可，例如：“星空旗舰版凭证审核怎么配置？”

使用 WorkBuddy Code CLI 的同事也可以：

```text
/plugin marketplace add Drivpe/workbuddy-kingdee-knowledge
/plugin install kingdee-knowledge@workbuddy-kingdee-knowledge
/reload-plugins
```

更新插件时修改 `plugins/kingdee-knowledge/.codebuddy-plugin/plugin.json` 里的 `version` 后提交，同事更新市场即可生效。

## 方式二：离线发送压缩包

1. 把 `kingdee-knowledge-market.zip` 发给同事。
2. 同事解压后，在 WorkBuddy 插件页点 **+** 添加该市场目录（部分版本支持本地目录；若只接受地址，可让同事把解压目录用 Git 建成本地仓库，或推到内网 Git 后填地址）。
3. 也可以在 WorkBuddy Code CLI 中执行 `/plugin marketplace add <解压后的绝对路径>`，再执行上面的 `/plugin install` 命令。

## 目录结构

```text
kingdee-knowledge-market/
├── .codebuddy-plugin/marketplace.json   市场清单
└── plugins/kingdee-knowledge/           插件本体
    ├── .codebuddy-plugin/plugin.json
    ├── mcp.json
    ├── ai.workbuddy/assets/icon.svg
    ├── skills/kingdee-knowledge/SKILL.md
    └── README.md
```
