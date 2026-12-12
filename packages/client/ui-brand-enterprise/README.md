---
description: "Enterprise sidebar and blank-home brand artwork occupying the official brand slots."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-enterprise

English | [中文](README.zh.md)

## Summary

This package supplies an enterprise identity for the sidebar brand seats and the blank-home hero mark. It is the desensitization counterpart of `ui-brand-official`: a deployment leaves that package out of its composition and loads this one instead, which occupies the same slots with its own artwork. No official DeepSeek artwork is rendered by this package — notably the click-triggered home whale frame is left unoccupied, so the home stays clear.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Compose this package in place of `ui-brand-official`. Remove the official row from the bundle's plugin list and add this one; both occupy the same brand slots, so the two must never load together. The package has no build-profile gate: once composed, the enterprise brand always renders.

### Branding the package

The brand name and logo are centralized so a deployment can rebrand without touching the slot wiring. Set `BRAND_DISPLAY_NAME` in `src/client/brand-identity.ts` and replace the placeholder SVG in `EnterpriseBrandMark` in `src/client/Brand.tsx`. The sidebar name seat inherits the shell's font metrics and takes only the wordmark content; the mark seats receive the requested square edge from their host surface.

### Replacing the brand

Occupying a slot is the only composition route. A deployment with a different identity leaves this package out and composes another that occupies `sidebar.brand.mark`, `sidebar.brand.name`, and `conversation.hero.brand.mark`. The artwork identity is not configurable at runtime.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The two sidebar occupants install as one declaration-aware registration set: nested `ctx.slots.inject()` calls wait on the sidebar declaration, so the set works whether this row activates before or after the declarer, withdraws both occupants when the declaration collapses, and leaves no partial brand mix during HMR. The hero mark waits for the conversation's declaration through its own `ctx.slots.inject()`. Unlike `ui-brand-official`, this package injects no `theme` service and registers no `conversation.hero.frame` layer — the home whale decoration is removed rather than replaced. The browser half is `src/client/index.ts`; the node half is an empty Loader seat.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [ui-brand-official](../ui-brand-official/README.md) — the package this replaces and its slot contract.
- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name`.
- [ui-conversation](../ui-conversation/README.md) — declares `conversation.hero.brand.mark` and the `conversation.hero.frame` layer.
- [Web client architecture](../../../docs/subsystems/web-client.md) — how browser plugin rows load and register slots.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **Placeholder artwork** — the shipped mark and name are neutral stand-ins; a deployment must supply its real brand name and logo before release.
- **One occupant set** — alternative presentation belongs in another Cordis package occupying the same slots.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
