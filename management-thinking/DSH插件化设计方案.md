---
title: 研发流程 AI 化 · dsh 插件化设计方案
status: 设计稿
created: 2026-12-13
source: 基于《208个管理思维》整理的方法论 + dsh 本地源码能力调研
---

# 研发流程 AI 化 · dsh 插件化设计方案

## 0. 需求定位（用方法论反推）

> 用 NLP 逻辑层级诊断：真正的需求在「能力层」——让 agent 面对研发问题时自动选对框架、按流程协作、在关键节点找人确认。文档与插件只是载体，不是目的。

- **使用者**：研发工程师执行 + 团队协作 + 管理层视图，三者合一
- **首个落地**：编码 + 审查（dsh 工具最成熟，最快见效）
- **自主边界**：关键节点确认（计划、涉及代码/上线的动作要人拍板，其余自动）

三条设计原则：

1. **阶段即 Agent**：每个研发阶段一个专用 agent preset（自己的提示词/工具集/skill 集），不用一个通用 agent 包打天下。
2. **卡点即 UI**：需要人拍板的地方做成 UI 卡片/审批页，不让审批藏在聊天记录里。
3. **方法论即大脑**：68 篇管理思维框架按阶段注入对应 agent 的 skill 层，这是区别于普通 AI 编码工具的壁垒。

## 1. dsh 能力面（已核对本地源码）

| 能力 | 对应包 | 用途 |
|------|--------|------|
| skill 知识注入 | `dsh-skill` + `dsh-skill-filesystem` + `dsh-tool-skill` | 方法论按需加载，会话目录只渲染 name+description |
| 工具插件 | `ctx.tools.register` / defineTool | 确定性操作（需求结构化、构建、测试） |
| Service 插件 | `Service` 类 + `inject` | 跨插件共享能力（流程状态、审计） |
| subagent | `packages/subagent/*` | 编码/审查角色分离、任务委派 |
| workflow | `packages/workflow/*` | 脚本化扇出多个 subagent，测试编排 |
| agent preset | `packages/preset/*` | 声明式定义各阶段 agent 人设/工具/技能 |
| team | `packages/team/*` | 子代理树共享任务板与依赖 |
| UI 卡片 | `ui-action-cards` / Host `action-cards` | 回答下方的可选操作卡片 |
| 审批页 | `ui-approval` / `interaction/user-approval` | 允许/拒绝 + 记住选择 |
| 计划审批 | `packages/plan/plan-mode` | 执行前提交计划供人批准 |
| 跨轮目标 | `packages/goal` | 重启/恢复后保持完成目标 |
| 交付 | `packages/deliverables` | `present` 交付文件 + workspace diff |
| 权限守卫 | `tools/pre-execute` 钩子 | 拦截危险操作、审计 |

## 2. 总体架构

```
┌─ 研发主线：需求 → 设计 → 编码 → 测试 → 交付 ────────────┐
│   ↓        ↓        ↓        ↓        ↓                  │
│ skill   UI评审   subagent  workflow   action-card        │
└──────────────────────────────────────────────────────────┘
              ↑ 横贯：方法论 skill 层（大脑知识）
              ↑ 底座：统一工具 + 策略钩子 + 审计 + 验收标准
```

## 3. 五阶段插件清单

| 阶段 | 形态 | 具体插件 | 关键节点 UI |
|------|------|----------|-------------|
| 需求 | skill + 工具 + 卡片 | 需求澄清 skill（黄金圈/5W2H/NLP层级）；需求结构化工具→用户故事+验收标准 | 需求确认卡片 |
| 设计 | subagent + UI + skill | 方案设计 agent（读代码库出对比）；设计表达 skill（金字塔/SCQA） | 方案评审卡片（六顶帽多角度） |
| 编码 | preset + 工具 + 守卫 | 编码 agent + 审查 agent（角色分离）；LSP/构建/测试工具 | plan 审批 + 审查 diff 审批 |
| 测试 | workflow + 工具 | 测试编排脚本：扇出 subagent 写用例/跑回归/查边界 | 测试结果确认 |
| 交付 | 卡片 + skill | 上线审批卡片；复盘 skill（ORID/金字塔汇报） | 上线审批卡片 |

**横贯层**：68 篇方法论 skill 库 + 统一执行底座（权限门禁、审计日志、验收标准钩子）。

## 4. 第一步落地：编码 + 审查最小闭环

```
任务输入 → plan 审批① → 编码 agent → 审查 subagent → 审批卡片② → 测试 workflow → 交付卡片

横贯支撑：goal（跨轮目标）/ team（任务板）/ skill（审查清单）/ guard（危险操作拦截）/ deliverables（diff）
```

**两个关键确认节点**：
- ① plan-mode：编码前提交计划，人批准后才动手
- ② ui-approval：审查后展示 diff，允许/拒绝/记住选择

**为什么不从别的阶段开始**：
- 需求/设计依赖方法论 skill 的触发语打磨，见效慢
- 测试 workflow 依赖稳定的工具接口
- 编码/审查的 dsh 工具（LSP/shell/subagent/plan/approval）都现成，能最快跑通"AI 化+关键节点确认"的完整范式，再复制到其他阶段

## 5. 装配策略（架构决策）

**推荐：一个 bundle、内部按阶段分插件**

- 理由：研发流程是连贯的，阶段间上下文要传递；拆成五个 bundle 会引入大量交接协议。
- 代价：升级需整体发版。用插件级热加载（HMR）缓解——单个插件改动无需重启。
- 若未来某阶段独立演进到需要单独发版，再按 seam 拆出（Definition/Provider/Consumer 三包）。

## 6. 三者合一的支撑

| 角色 | 靠什么实现 |
|------|-----------|
| 工程师执行 | agent preset（编码/审查）+ 工具 + subagent |
| 团队协作 | team 共享任务板 + 子代理委派 + 审批卡片流转 |
| 管理视图 | deliverables（交付文件+diff）+ plan/goal 状态 + 后续可加看板 UI 卡片 |

## 7. 实施路线（分阶段，先竖后横）

1. **竖切第一刀**：编码+审查闭环 —— plan 审批、编码 agent、审查 subagent、diff 审批卡片、deliverables。跑通"人确认 + agent 自主"的范式。
2. **向上游延伸**：需求 skill + 结构化工具 + 需求确认卡片；设计 agent + 方案评审卡片。
3. **向下游延伸**：测试 workflow + 上线审批卡片 + 复盘 skill。
4. **方法论注入**：把 68 篇按阶段筛进各 agent 的 skill 目录，打磨触发语。
5. **管理视图**：汇总 plan/goal/deliverables 状态成看板卡片。

## 8. 待决问题

- 审批"记住选择"的持久化范围：按项目 / 按会话 / 全局？
- 审查 subagent 是否强制（关键节点②是否可跳过）？
- 方法论 skill 是按阶段预注入，还是全量懒加载由模型自选？（倾向：阶段 preset 预注入本阶段必需的 + 全量懒加载兜底）
