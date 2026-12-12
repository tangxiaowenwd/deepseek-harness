import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { HeroBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import { BRAND_DISPLAY_NAME } from './brand-identity.ts'
import css from './Brand.module.css'

/**
 * Render the brand mark for a host surface at its requested square edge.
 *
 * The mark is an abstract nested-frame glyph: an outlined rounded square with
 * a smaller solid square offset inside it, reading as a workspace window at
 * both sidebar and hero sizes. It carries no upstream-product characteristics.
 * @param props - Host-supplied mark presentation.
 * @returns the brand mark.
 */
export function EnterpriseBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={BRAND_DISPLAY_NAME}
      className={css.mark}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="8" y="8" width="8" height="8" rx="2" fill="currentColor" />
    </svg>
  )
}

/**
 * Render the brand name for the sidebar brand-name seat. The shell owns the
 * row's font sizing, so this contributes only the wordmark content.
 * @returns the wordmark.
 */
export function EnterpriseBrandName() {
  return <span className={css.name}>{BRAND_DISPLAY_NAME}</span>
}

/**
 * Render the brand mark in the blank home's hero, before the headline.
 * @param props - Host-supplied mark presentation.
 * @returns the brand mark at the hero's requested size.
 */
export function EnterpriseHeroMark({ size }: HeroBrandMarkOwnerProps) {
  return <EnterpriseBrandMark size={size} />
}
