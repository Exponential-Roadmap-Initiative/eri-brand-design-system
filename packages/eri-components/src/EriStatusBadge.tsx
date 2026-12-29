/**
 * EriStatusBadge — ERI Brand Design System v2.17.0
 *
 * Canonical status badge for all ERI applications.
 * Transparent outlined pill, all-caps, adapts to dark or light backgrounds.
 *
 * USAGE:
 *   <EriStatusBadge status="BETA" theme="dark" />
 *
 * RULES (do not override):
 *   - Always transparent background — never filled
 *   - Always rounded-full pill shape
 *   - Always uppercase tracking-widest
 *   - theme="dark"  → white border + white text (for dark/transparent headers)
 *   - theme="light" → muted text and border, following the page's mode (for light headers and cards)
 *
 * LIVE RULE: When a site goes live, remove the status prop entirely from EriAppHeader.
 *   Do NOT pass status="LIVE" — the convention is no badge = live.
 *   'LIVE' has been intentionally removed from EriStatusValue to enforce this rule.
 *
 * BDS reference: https://eri-brand-design-system.manus.space/#badges
 */

export type EriStatusValue = 'ALPHA' | 'BETA' | 'PREVIEW';

interface EriStatusBadgeProps {
  /** The status value to display */
  status: EriStatusValue;
  /** 'dark' for dark/transparent headers, 'light' for light headers and for the page's own cards */
  theme?: 'dark' | 'light';
  /** Optional additional className — use only for margin/spacing, never for colour or shape */
  className?: string;
}

export function EriStatusBadge({ status, theme = 'dark', className = '' }: EriStatusBadgeProps) {
  const colours =
    theme === 'dark'
      ? { color: 'var(--eri-inverse-ink)', borderColor: 'color-mix(in srgb, var(--eri-inverse-ink) 60%, transparent)' }
      : { color: 'var(--muted-foreground)', borderColor: 'var(--muted-foreground)' };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-widest uppercase ${className}`}
      style={colours}
    >
      {status}
    </span>
  );
}

export default EriStatusBadge;
