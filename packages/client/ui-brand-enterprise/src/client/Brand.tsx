import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { HeroBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import { BRAND_DISPLAY_NAME } from './brand-identity.ts'
import css from './Brand.module.css'

/**
 * Render the enterprise mark for a host surface at its requested square edge.
 *
 * TODO(branding): 用户提供正式 logo 后，把下面的占位 SVG 替换为正式素材。
 * 占位图形是一个中性圆角方块，仅用于在素材就位前验证 slot 组合。
 * @param props - Host-supplied mark presentation.
 * @returns the enterprise mark.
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
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
      <path d="M8 9.5 12 16l4-6.5" fill="none" stroke="var(--dsw-alias-surface-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Render the enterprise name for the sidebar brand-name seat. The shell owns
 * the row's font sizing, so this contributes only the wordmark content.
 * @returns the enterprise wordmark.
 */
export function EnterpriseBrandName() {
  return <span className={css.name}>{BRAND_DISPLAY_NAME}</span>
}

/**
 * Render the enterprise mark in the blank home's hero, before the headline.
 * @param props - Host-supplied mark presentation.
 * @returns the enterprise mark at the hero's requested size.
 */
export function EnterpriseHeroMark({ size }: HeroBrandMarkOwnerProps) {
  return <EnterpriseBrandMark size={size} />
}
