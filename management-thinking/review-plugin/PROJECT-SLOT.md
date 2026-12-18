# 项目规范插槽 · 使用说明

代码审查引擎已融合进本地 skill 仓库 `D:/工作空间/AI/skills/`，核心是 `code-review-orchestrator`（编排层），它调度已有 19 个专项 skill（`common-code-review` / `ai-go-code-review` / `static-analysis` 等）。

**引擎是项目无关的，项目规范差异靠插槽注入**——这是"每个项目不一样"的解法。

## 为什么这样设计

- 通用审查标准（正确性/安全/设计/可维护性/性能）是所有项目共享的底线，写死在 skill 仓库里，一处维护。
- 项目专属规范（架构约定、禁区、领域规则、团队偏好）每个项目都不同，硬写进通用引擎会越来越臃肿且互相冲突。
- dsh 的 skill 提供方会**自动扫描每个项目根的 `.dsh/skills/`**（rank 100，watch 模式免重启），所以项目规范天然按项目隔离，无需全局配置。

## 每个项目要做的事（一次性）

在目标项目根目录建 `.dsh/skills/`（若还没有），新增一个项目专属规则 skill：

```markdown
---
name: project-review-rules
description: <本项目的专属审查规范，审查本项目代码时必读。>
whenToUse: 审查本项目代码改动时，在 code-review-orchestrator 第 0 步加载本规则。
---

# <项目名> 审查规范

## 架构约定
- <例：handler 层禁止直接访问数据库，必须经 service 层>
- <例：所有对外 API 返回值必须包装成统一 Result 结构>

## 领域禁区
- <例：涉及金额的计算必须用 decimal，禁止 float>
- <例：禁止在循环中调用 remote 服务>

## 必查清单
- <例：新增的公开 API 必须带单元测试>
- <例：改配置结构必须同步更新 schema 与文档>
```

同时保持项目已有的 `AGENTS.md` / `CONTRIBUTING.md` / `docs/core-guidelines/` 更新——编排器第 0 步会自动读取它们。

## 两种部署方式

| 方式 | 做法 | 适用 |
|---|---|---|
| **全局 + 项目插槽**（推荐，已选） | 引擎放在 skill 仓库，通过 customSkillDirs 或用户级目录共享；各项目只放 `project-review-rules` | 引擎统一升级，项目只维护差异 |
| **项目自带** | 每个项目的 `.dsh/skills/` 各放一份引擎 + 项目规则 | 项目规范差异极大、团队各自维护 |

dsh 扫描优先级：`项目 .dsh`(100) > `项目 .agents`(200) > `custom`(300) > `用户 .dsh`(400) > `用户 .agents`(500)。同名 skill 按 rank 取先，因此项目级 `project-review-rules` 可以与全局引擎共存、互不覆盖。

## 引擎加载后的行为

`code-review-orchestrator` 第 0 步会：

1. 读取项目 `AGENTS.md` / `CONTRIBUTING.md` / 编码规范目录
2. 读取 `.dsh/skills/` 下的项目专属规则 skill
3. 汇总成「项目规范清单」，后续逐条审查

**一套通用引擎 + 每个项目一份规范 = 审查标准各异，零重复开发。**
