# Skill 可用性验证报告（多轮独立子 agent 迭代版）

> 日期：2026-12-13　方式：**独立子 agent（reasoning）真实执行 + 反复挑刺 + 逐轮修复**，共 6 轮
> 验证对象：`project-agent-bootstrap` / `agent-environment-audit`
> 真相源：`D:/工作空间/AI/skills/`（→ Junction 挂载 `C:/Users/00050/.agents/skills`）
> 验证方法：**每轮派与开发上下文隔离、互相独立的子 agent**，只给 skill 路径与最小任务，不给"已知问题清单"污染；让它真正加载 skill、在 `D:/deepseek-harness` 上执行、产出结果，并专门挑出 skill 的设计缺陷。

## 一、结论

两个 skill 经 **6 轮独立验证 + 5 轮修复**收敛。累计发现并修复约 **95 个缺陷**（含重复口径项），最终 round6 独立验证结论：**0 个真实缺陷，可收敛**。

核心方法论从"能用但粗糙"打磨到"经多视角实测、内部自洽、跨文件一致"。关键收获：**独立子 agent 确实能发现开发者自验证发现不了的问题**——这正是"必须派独立 agent"的价值所在。

| 轮次 | 独立 agent | 发现缺陷 | 严重度 | 处理 |
|---|---|---|---|---|
| round2 | 2 个（bootstrap / audit 各一） | 16 + 15 = 31 | 高6/中17/低8 | 全部修复 |
| round3 | 2 个 | 12 + 14 = 26 | 高4/中14/低8 | 全部修复 |
| round4 | 2 个 | 6 + 9 = 15 | 高3/中6/低6 | 全部修复 |
| round5 | 1 个（合并收敛验证） | 2 | 低2 | 全部修复 |
| round6 | 1 个（最终验证） | **0** | — | 可收敛 |

> round2 之前还有一轮（见旧版报告）已修 6 项设计缺陷；本轮迭代在此基础上继续。

## 二、独立子 agent 揭出的高价值问题（自验证难发现）

### 1. 源码断言错了一半：两个 agent 结论打架，靠真实 grep 裁决
- round2 说 `tools/pre-execute`"不存在、只在测试文件、应删除"，我照做写成"已废弃"。
- round3 反驳：它是 core/tools 在 ctx 上 emit 的核心拦截钩子（`events.ts:18` 定义、`pipeline.ts:315` emit、产品安全文档在用），写"废弃"是严重失实。
- **裁决**：亲自 grep 源码确认 round3 对、round2 错（后者只查了 bundle 目录没查 core/tools）。已改回正确描述，并规定"断言存在/不存在必须用真实 grep 核对，不照抄 skill 说法"。
- 教训：多轮独立验证会互相纠错，开发者不能盲信任一 agent，要用源码裁决。

### 2. 插件名张冠李戴（多轮反复）
- `dsh-command-plan` 不存在（实为 `plan-mode` + `command-goal`）；`dsh-todo` 错（实为 `tool-todo` / `dsh-tool-todo`）。
- `approval`（真审批，`config.policy`=ask/never）≠ `ui-approval`（客户端 UI）≠ `client-ui-action-cards`（动作卡片）；后者不能作为审批已挂载的证据。
- `guard` 不是 bundle 插件；`packages/guard/` 只有 `repeat-tool-reminder`、`timeout-policy`。
- 全部对齐 `packages/bundle/*/cordis.patch.yml` 的真实 id，并要求"插件名首次出现附 id + package name 双写"。

### 3. 平台分支与路径层级错误
- Windows 上 `tool-bash` 被 disabled、由 `tool-pwsh` 接管——"disabled ≠ 能力缺失"，照旧清单会误判 shell 缺失。
- WorkBuddy 的 skill 扫描路径是 `plugins/cache/<源>/<插件>/<版本>/skills`（四层），写成 `plugins/cache/*/skills` 命中 0 个。

### 4. 内部自洽缺陷（自验证最难发现）
- bootstrap：大仓库裁剪把 `skills/` 类别裁掉、与"四类必看"冲突；编排 skill 降级循环自引用；§8 新增要求无字段承载；"六个/八个认知"双口径。
- audit：四态总则的 ❔ 与"存在但未挂载→⚠️"冲突；判定公式除零；A1 把"已汇报"当成取证门槛导致恒 ❔；C3 的 ✅/⚠️ 判据重叠。
- 两 skill 交叉：日期字段口径（`>` 30 vs `<` 30、生成日 vs 最近更新日）不一致；"六/八类"漂移；内容字段互相复述导致漂移。

## 三、修复方式

所有改动直接落在真相源 `D:/工作空间/AI/skills/`，Junction 使 Cursor / Claude Code / dsh / WorkBuddy 全部即时生效。核心修复方向：
- **可操作**：每条检查点给 dsh + 非 dsh 双取证法；凡断言存在性都用真实 grep 核对；路径给可执行的 find/grep 命令。
- **自洽**：定义唯一真相源（bootstrap 的模板/完成标志为内容字段权威，audit 只查健康度不复述）；四态互斥总则；公式除零保护；新鲜度单一口径。
- **降级完整**：skill/工具/命令/LSP/编排 skill 找不到时都有明确降级，不卡住；跨工具不写死特定运行时术语。
- **一致**：八类认知↔模板 8 节↔完成标志对齐；检查点 20 点三文件一致；日期/边界/分母口径统一。

## 四、验证纪律（沉淀为方法）

1. **必须派独立子 agent**：开发者自验证有"我的修复是对的"先见，发现不了问题；每轮换新 agent、不给已知问题清单。
2. **让 agent 真实执行**，不是静态读一遍就下结论——卡点在执行中暴露。
3. **交叉验证会互相纠错**：两个 agent 结论冲突时，用真实源码/grep 裁决，不盲信。
4. **判定纪律**：只报会导致"执行不下去/产出错误/相反结论"的真实缺陷；不报风格偏好，否则陷入无止境修改。
5. **每类断言都要证据**：行号、原文、grep 真实结果、实际卡点。

## 五、最终状态

- ✅ `project-agent-bootstrap`：8 节地图模板、四类信息源 + 大仓库裁剪、5 类事项 SOP、完整降级链，内部自洽。
- ✅ `agent-environment-audit`：六域 20 检查点、四态互斥、dsh/非 dsh 双取证、除零保护、源码断言全部真实。
- ✅ 两 skill 边界清晰：bootstrap 定义内容（唯一真相源在模板），audit 只查健康度，不复述。
- ✅ round6 独立验证：0 真实缺陷，可收敛。

> 各轮产物保留在 `.workbuddy/verify-round2-*`、`verify-round3-*`、`verify-round4-*`、`verify-round5/`、`verify-round6/` 供复核。测试期间的 `.workbuddy/verify-*` 为临时目录，可清理；skill 改动是最终交付。
