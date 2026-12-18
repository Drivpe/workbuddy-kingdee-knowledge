# workbuddy-kingdee-knowledge

## 让 AI 帮忙安装（复制下面提示词发给 WorkBuddy）

```text
请帮我在本机 WorkBuddy 安装「金蝶云社区检索」插件，来源仓库：https://github.com/Drivpe/workbuddy-kingdee-knowledge

请直接动手完成，不要只给我教程：
1. 先检查本机 Node.js 版本是否 >= 22、npx 是否可用；不满足就告诉我如何安装。
2. 读取仓库 README 的安装说明，结合当前 WorkBuddy 版本选择可行方式：
   - 如果本机有 WorkBuddy Code CLI（codebuddy 命令），执行：
     codebuddy plugin marketplace add Drivpe/workbuddy-kingdee-knowledge
     codebuddy plugin install kingdee-knowledge@workbuddy-kingdee-knowledge
     然后提醒我重启 WorkBuddy。
   - 否则按 README「方式一」安装：MCP 服务名 kingdee-knowledge，命令 npx，参数 -y github:Drivpe/dsh-kingdee-knowledge，环境变量 KINGDEE_DEFAULT_PRODUCT_ID=93、KINGDEE_CACHE_TTL_S=120、KINGDEE_READ_MAX_CHARS=16000；并安装技能 kingdee-knowledge（SKILL.md）。
3. 需要我手动点击界面时，请停下并明确告诉我点哪里、填什么；不要删除或修改我已有的其他插件、技能和连接器配置。
4. 安装完成后调用 kingdee_search 检索“凭证审核”验证（或运行 MCP 验证 tools/list 含 kingdee_search、kingdee_read），并告诉我启用了哪些工具和技能。
```

金蝶云社区检索 WorkBuddy 插件分享仓库，包含插件 `kingdee-knowledge`（展示名「金蝶云社区检索」）。

- 功能：提供 `kingdee_search`、`kingdee_read` 两个 MCP 工具，以及 `kingdee-knowledge` 检索规范技能。
- 授权：无需任何账号或 API Key。
- 运行前提：本机已安装 **Node.js >= 22**（自带 `npx`），首次启动会通过 `npx` 从 GitHub 拉取上游仓库 `Drivpe/dsh-kingdee-knowledge`。
- 上游仓库：<https://github.com/Drivpe/dsh-kingdee-knowledge>

> 注意：WorkBuddy 5.13.x 的新版「插件市场」界面里没有「添加市场」入口。桌面端同事请用下方「方式一」；有 WorkBuddy Code CLI 的同事可用「方式二」直接安装插件包。

## 方式一：新版 WorkBuddy 桌面端（自定义连接器 + 上传技能）

在插件页面右上角「添加」菜单中分两步安装：

### 1. 添加自定义连接器

点击「添加」→「自定义连接器」，新增一个 MCP 服务。若支持粘贴 JSON，使用：

```json
{
  "mcpServers": {
    "kingdee-knowledge": {
      "command": "npx",
      "args": ["-y", "github:Drivpe/dsh-kingdee-knowledge"],
      "env": {
        "KINGDEE_DEFAULT_PRODUCT_ID": "93",
        "KINGDEE_CACHE_TTL_S": "120",
        "KINGDEE_READ_MAX_CHARS": "16000"
      }
    }
  }
}
```

若是表单方式：名称 `kingdee-knowledge`，类型 `stdio`，命令 `npx`，参数依次为 `-y`、`github:Drivpe/dsh-kingdee-knowledge`，环境变量按上面三项填写。保存后在「MCP 服务管理」中确认 `kingdee-knowledge` 已启用且显示 2/2 个工具。

### 2. 上传技能

点击「添加」→「上传技能」，上传本仓库的技能文件：

<https://github.com/Drivpe/workbuddy-kingdee-knowledge/blob/main/plugins/kingdee-knowledge/skills/kingdee-knowledge/SKILL.md>

（按上传弹窗提示选择文件或包含 `SKILL.md` 的 `kingdee-knowledge` 文件夹/压缩包。）

完成后直接问金蝶产品问题即可，例如：“星空旗舰版凭证审核怎么配置？”

## 方式二：WorkBuddy Code CLI 安装插件包

已安装 WorkBuddy Code CLI（`codebuddy` 命令）的同事：

```bash
codebuddy plugin marketplace add Drivpe/workbuddy-kingdee-knowledge
codebuddy plugin install kingdee-knowledge@workbuddy-kingdee-knowledge
```

然后重启 WorkBuddy。交互式会话里也可以用：

```text
/plugin marketplace add Drivpe/workbuddy-kingdee-knowledge
/plugin install kingdee-knowledge@workbuddy-kingdee-knowledge
/reload-plugins
```

## 方式三：旧版插件管理界面（如有「+ 添加市场」入口）

在插件页右上角「+」的「市场源」中填 GitHub 简写（不要填普通网页 URL，会被当成 ZIP 地址）：

```text
Drivpe/workbuddy-kingdee-knowledge
```

添加后切换到 `workbuddy-kingdee-knowledge` 市场标签，安装「金蝶云社区检索」并启用。

## 离线压缩包

`kingdee-knowledge-market.zip` 可配合 WorkBuddy Code CLI 使用：解压后执行 `/plugin marketplace add <解压目录绝对路径>`，再执行上面的 `/plugin install` 命令。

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
