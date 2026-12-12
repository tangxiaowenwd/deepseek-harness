---
description: "占据官方品牌插槽的企业侧栏与首屏品牌展示。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-enterprise

[English](README.md) | 中文

## 概述

本包为侧栏品牌位与空白首屏的标志位提供企业身份。它是 `ui-brand-official` 的脱敏对应物：部署方从组合中去掉那个包，改为加载本包；本包占据相同的 slot，渲染自有图形。本包不渲染任何官方 DeepSeek 图形——尤其是点击触发的首屏鲸鱼帧层保持无占位者，首页因此保持干净。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [延伸阅读](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与待办工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

用本包替换 `ui-brand-official`。从 bundle 的插件列表移除官方条目，加入本条目；两者占据相同品牌 slot，绝不能同时加载。本包没有构建 profile 门控：一旦进入组合，企业品牌始终渲染。

### 配置品牌

品牌名与 logo 集中放置，部署方可在不改动 slot 接线的情况下换品牌。修改 `src/client/brand-identity.ts` 中的 `BRAND_DISPLAY_NAME`，并替换 `src/client/Brand.tsx` 中 `EnterpriseBrandMark` 的占位 SVG。侧栏名称位继承外壳的字体度量，只提供文字内容；标志位从宿主表面接收请求的方形边长。

### 替换品牌

占据 slot 是唯一的组合路径。需要使用其他身份的部署方去掉本包，另组一个占据 `sidebar.brand.mark`、`sidebar.brand.name` 与 `conversation.hero.brand.mark` 的包。图形身份不可在运行时配置。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节 — 点击展开</summary>

两个侧栏填充作为一组声明感知的注册安装：嵌套的 `ctx.slots.inject()` 调用等待侧栏声明，因此无论本行在声明者之前还是之后激活，这组注册都能工作；声明消失时两个填充一并撤回，HMR 期间也不会留下残缺的品牌混合。首屏标志通过自身的 `ctx.slots.inject()` 等待会话声明。与 `ui-brand-official` 不同，本包不 inject `theme` 服务，也不注册 `conversation.hero.frame` 层——首页鲸鱼装饰是被移除，而非替换。浏览器半部是 `src/client/index.ts`；node 半部是空的 Loader 席位。

</details>

-----

<a id="further-exploration"></a>
## 延伸阅读

- [ui-brand-official](../ui-brand-official/README.zh.md) —— 本包替换的对象及其 slot 契约。
- [ui-sidebar](../ui-sidebar/README.zh.md) —— 声明 `sidebar.brand.mark` 与 `sidebar.brand.name`。
- [ui-conversation](../ui-conversation/README.zh.md) —— 声明 `conversation.hero.brand.mark` 与 `conversation.hero.frame` 层。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md) —— 浏览器插件行如何加载与注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，本包只提供浏览器展示，任何内容都不会进入模型请求。

#### KV 缓存影响

无；本包既不组装也不发送提供方请求。

## 已知限制与待办工作

<a id="known-limitations-and-deferred-work"></a>

- **占位图形** —— 随包的标志与名称是中性占位；部署方在发布前必须提供真实品牌名与 logo。
- **单一占位者集合** —— 其他展示形式应放在另一个占据相同 slot 的 Cordis 包中。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作背景 — 点击展开</summary>

无。

</details>
