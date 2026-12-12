/**
 * Enterprise brand occupants: the sidebar brand seats and the blank-home hero mark.
 *
 * Unlike the official package, this one deliberately does NOT occupy
 * `conversation.hero.frame`: removing the shipped whale decoration is part of
 * the desensitization. With the official package out of the composition, that
 * frame layer has no occupant and the home stays clear.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { EnterpriseBrandMark, EnterpriseBrandName, EnterpriseHeroMark } from './Brand.tsx'

/** The only service this plugin reads: the UI slot registry. */
export const inject = ['slots']

/**
 * Fill every brand seat with the enterprise identity. The two sidebar seats
 * install as one declaration-aware set so they withdraw together on HMR and
 * work whether this row activates before or after the sidebar declarer. The
 * hero mark waits for the conversation's declaration through its own inject.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, EnterpriseBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, EnterpriseBrandName)
    }))
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, EnterpriseHeroMark))
}
