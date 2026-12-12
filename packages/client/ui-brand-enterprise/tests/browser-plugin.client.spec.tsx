// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { apply, inject } from '../src/client/index.ts'
import { EnterpriseBrandMark, EnterpriseBrandName, EnterpriseHeroMark } from '../src/client/Brand.tsx'
import { BRAND_DISPLAY_NAME } from '../src/client/brand-identity.ts'
import { apply as hostApply } from '../src/index.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Every brand seat this package may register, plus the frame it leaves clear. */
const BRAND_HOLES = [
  'sidebar.brand.mark',
  'sidebar.brand.name',
  'conversation.hero.brand.mark',
] as const

const FRAME_HOLE = 'conversation.hero.frame'

async function bench(declare = true) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const slots = ctx.get('slots') as SlotRegistry
  const declareHoles = () => slots.register({
    name: 'root',
    children: Object.fromEntries([...BRAND_HOLES, FRAME_HOLE].map(name => [name, {
      kind: name === FRAME_HOLE ? 'hoc' : 'single',
      scope: 'root',
    }])),
  } as never, () => null)
  const disposeHoles = declare ? declareHoles() : undefined
  return { ctx, slots, declareHoles, disposeHoles }
}

describe('enterprise browser-brand plugin', () => {
  it('keeps the host Loader entry inert', () => {
    expect(hostApply).not.toThrow()
  })

  it('declares only the slot registry it reads', () => {
    expect(inject).toEqual(['slots'])
  })

  it('fills declarations before or after apply and removes every occupant on teardown', async () => {
    const before = await bench()
    const fiber = before.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(1)
    // The shipped whale frame is gone: this package never occupies it.
    expect(before.slots.entries('conversation.hero.frame')).toHaveLength(0)

    before.disposeHoles?.()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(0)
    before.declareHoles()
    await Promise.resolve()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(1)

    await fiber.dispose()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(0)

    const after = await bench(false)
    await after.ctx.plugin({ inject: [...inject], apply }).await()
    for (const hole of BRAND_HOLES) expect(after.slots.entries(hole)).toHaveLength(0)
    after.declareHoles()
    await Promise.resolve()
    for (const hole of BRAND_HOLES) expect(after.slots.entries(hole)).toHaveLength(1)
  })

  it('renders the neutral brand name and both requested mark sizes', () => {
    // The desensitized identity is pinned here so a name change cannot drift
    // from the localized copy and snapshots unnoticed.
    expect(BRAND_DISPLAY_NAME).toBe('Workspace')
    const name = render(<EnterpriseBrandName />)
    expect(name.container.textContent).toBe('Workspace')
    name.unmount()

    const mark = render(<EnterpriseBrandMark size={34} />)
    expect(mark.container.querySelector('svg')?.getAttribute('width')).toBe('34')
    expect(mark.container.querySelector('svg')?.getAttribute('aria-label')).toBe(BRAND_DISPLAY_NAME)
    mark.rerender(<EnterpriseBrandMark size={24} />)
    expect(mark.container.querySelector('svg')?.getAttribute('width')).toBe('24')
    mark.unmount()

    const hero = render(<EnterpriseHeroMark size={34} />)
    expect(hero.container.querySelector('svg')?.getAttribute('width')).toBe('34')
  })
})
