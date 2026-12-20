---
description: 检索金蝶云社区，阅读匹配的知识、问答或文章并引用原文
argument-hint: "[产品版本和问题]"
---

按 `kingdee-knowledge` 技能处理下面的金蝶问题。没有问题时先询问用户。
调用 `kingdee_search` 检索，再用 `kingdee_read` 阅读相关结果，附上返回的原文链接。
如果找不到工具，提示检查金蝶云社区连接器；如果检索没有命中，如实说明。

用户问题：$ARGUMENTS
