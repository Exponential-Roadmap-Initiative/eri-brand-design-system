/**
 * EriAppHeader — ERI Brand Design System v3.0.0
 *
 * Canonical header for all ERI applications.
 * Renders once in EriPageLayout — never duplicated across page files.
 *
 * USAGE:
 *   <EriAppHeader
 *     appName="Exponential Taxonomy"
 *     status="BETA"
 *     version="V.2026.04.17"
 *     showCTA={true}
 *     source="taxonomy"
 *     sourceLabel="Exponential Taxonomy"
 *     returnUrl="https://taxonomy.exponentialroadmap.org"
 *     onMenuClick={() => setMenuOpen(true)}
 *   />
 *
 *   // With dark/light mode toggle and auto header theming (opt-in):
 *   <EriAppHeader
 *     appName="Exponential Taxonomy"
 *     showThemeToggle={true}
 *     headerTheme="auto"
 *     ...
 *   />
 *
 * RULES (do not override):
 *   - Background: var(--eri-header-bg) (default #232323) always in dark mode; var(--eri-header-bg-light) (default #FFFFFF) in light mode
 *     when headerTheme="auto". Ink and muted text use --eri-header-ink / --eri-header-muted (and the -light pair). Defaults are the
 *     ERI standard, so an app that defines none of them sees no change.
 *   - Desktop height: 64px (h-16) always — single row
 *   - Mobile height: 73px — two rows (logo+controls row 1 at 48px, app name row 2 at 25px)
 *   - The height is published as --eri-header-height (64px from 640px up, 73px below), so a page can clear the fixed header
 *     exactly: padding-top: var(--eri-header-height). EriPageLayout does it for you with clearHeader.
 *   - Left zone: ERI logo → pipe divider → app name
 *   - Right zone: status badge → version string → theme toggle (if showThemeToggle) → CTA (if showCTA) → hamburger
 *   - showCTA: pass true on public pages. Pass showCTA={false} on the ERI Platform and CPR (Nicklas, 10 Nov 2026) and in
 *     internal admin tools. Never showCTA={!isAuthenticated}.
 *   - CTA requires source + sourceLabel + returnUrl — all three must be provided
 *   - onMenuClick: provide () => setMenuOpen(true) — defaults to no-op (hamburger always visible)
 *   - Horizontal padding: var(--eri-content-inset) — aligns with hero text block
 *   - No navigation links in the header — use the hamburger drawer
 *
 * THEME TOGGLE (showThemeToggle):
 *   - Light mode is the default (3.0.0); dark is the reader's choice
 *   - Set showThemeToggle={true} to draw the light/dark switch
 *   - Host-controlled (3.0.0): pass `theme` and `onThemeChange` and the host owns the mode. The header then draws the mode it is given,
 *     asks for a change through onThemeChange, and touches neither <html> nor localStorage. A changed `theme` needs no remount.
 *   - On its own (no `theme`): reads/writes localStorage key "eri-theme" and sets the "dark" class on <html>
 *   - On its own, the consuming app must apply the "dark" class to <html> on load to prevent
 *     a flash of light content for a reader who chose dark. Add this to your index.html <head>:
 *
 *     <script>
 *       (function() {
 *         var t = localStorage.getItem('eri-theme');
 *         if (t === 'dark') document.documentElement.classList.add('dark');
 *       })();
 *     </script>
 *
 *   - On its own, the toggle applies/removes the "dark" class on <html> and persists to localStorage.
 *   - Tailwind dark: variants in the consuming app will respond automatically.
 *
 * HEADER THEMING (headerTheme):
 *   - 'dark' (default): header is always #232323 — the ERI standard. White logo, white text.
 *   - 'auto': header responds to the active theme.
 *       Dark mode → #232323 background, white logo (eri-logo-dark-mode.svg), white text
 *       Light mode → #FFFFFF background, full-colour logo (eri-logo-full-color.svg), #1A1A1A text
 *     Use 'auto' so the header visually matches the content area.
 *
 * MOBILE LAYOUT NOTE:
 *   The header uses a single <header> element with CSS media queries (via an inline <style>
 *   tag rendered in JSX, NOT via useEffect) rather than Tailwind responsive classes.
 *   This is intentional: @eri/components is a pre-compiled library — consuming projects'
 *   Tailwind compilers never scan its source, so sm:hidden / sm:flex classes would not be
 *   generated and both blocks would render simultaneously. All responsive behaviour is
 *   therefore handled via a scoped <style> block present on first render.
 *
 *   The Contact Us button is structurally absent from the mobile header (not just CSS-hidden; the menu panel carries it)
 *   to prevent any risk of it bleeding through if the scoped CSS fails to apply.
 *
 * COMMON MISTAKES:
 *   - Passing showCTA={!isAuthenticated}: incorrect — show it on public pages, hide it on the ERI Platform and CPR.
 *   - Omitting source/sourceLabel/returnUrl with showCTA=true: CTA will be hidden. All three required.
 *   - Omitting onMenuClick: hamburger renders but does nothing. Always wire to your drawer open handler.
 *   - Using headerTheme="auto" with neither showThemeToggle={true} nor `theme`: the reader has no way to switch.
 *
 * BDS reference: https://eri-brand-design-system.manus.space/#standard-components
 */

import React, { useState, useEffect } from 'react';
import { EriStatusBadge, EriStatusValue } from './EriStatusBadge';
import { EriContactUsButton } from './EriContactUsButton';
import { ERI_LOGO_DARK_SRC, ERI_LOGO_LIGHT_SRC } from './eriLogoAssets';

const STORAGE_KEY = 'eri-theme';

/** Read the current theme from localStorage, defaulting to 'light' */
function readStoredTheme(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Apply the theme class to <html>, persist to localStorage, and notify same-tab listeners */
function applyTheme(theme: 'dark' | 'light') {
  try {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    localStorage.setItem(STORAGE_KEY, theme);
    // Dispatch a CustomEvent so same-tab listeners (e.g. ThemeContext) can sync.
    // The native `storage` event only fires in OTHER tabs — not the originating tab.
    window.dispatchEvent(new CustomEvent('eri-theme-change', { detail: { theme } }));
  } catch {
    // localStorage unavailable — apply class only
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}

interface EriAppHeaderProps {
  /** App display name shown after the pipe divider */
  appName: string;
  /** Status badge value — omit to hide the badge */
  status?: EriStatusValue;
  /** Version string — e.g. "V.2026.04.15" */
  version: string;
  /**
   * Show the Contact Us CTA.
   * Pass true on public pages. Pass false on the ERI Platform and CPR (Nicklas, 10 Nov 2026) and in internal admin tools.
   * Never !isAuthenticated. Defaults to true.
   * All three source props (source, sourceLabel, returnUrl) must be provided.
   */
  showCTA?: boolean;
  /** Source ID for the contact service — required if showCTA is true (e.g. "taxonomy") */
  source?: string;
  /** Human-readable app name for the contact service — required if showCTA is true */
  sourceLabel?: string;
  /** Return URL for the contact service — required if showCTA is true */
  returnUrl?: string;
  /** Optional subject for the contact service */
  contactSubject?: string;
  /**
   * Callback for the hamburger menu button.
   * Provide () => setMenuOpen(true) to open your drawer.
   * Defaults to a no-op — hamburger is always visible regardless.
   */
  onMenuClick?: () => void;
  /** True while the menu panel is open; sets aria-expanded on the hamburger. */
  menuOpen?: boolean;
  /** Logo href — defaults to "/" */
  logoHref?: string;
  /**
   * Show the dark/light mode toggle button.
   * Light mode is the default. Without `theme`, the toggle reads/writes localStorage key "eri-theme" and
   * applies the "dark" class to <html>; with `theme`, it only calls onThemeChange.
   * Defaults to false.
   */
  showThemeToggle?: boolean;
  /**
   * The mode, owned by the host (3.0.0). When given, the header follows it without a remount and never
   * reads or writes localStorage or <html>. Omit it and the header keeps the mode itself.
   */
  theme?: 'light' | 'dark';
  /** Called with the mode the reader asks for. Required for the toggle to work when `theme` is given. */
  onThemeChange?: (theme: 'light' | 'dark') => void;
  /**
   * Header background theming mode.
   * - 'dark' (default): header is always #232323 regardless of active theme.
   *   White logo, white text. The ERI standard for all apps.
   * - 'auto': header responds to the active theme.
   *   Dark mode → #232323 background, white logo, white text.
   *   Light mode → #FFFFFF background, full-colour logo, #1A1A1A text.
   * Defaults to 'dark'.
   */
  headerTheme?: 'dark' | 'auto';
}

export function EriAppHeader({
  appName,
  status,
  version,
  showCTA = true,
  source,
  sourceLabel,
  returnUrl,
  contactSubject,
  onMenuClick = () => {},
  menuOpen,
  logoHref = '/',
  showThemeToggle = false,
  headerTheme = 'dark',
  theme: hostTheme,
  onThemeChange,
}: EriAppHeaderProps) {
  // Dev-mode warning: CTA requested but missing required props
  if (process.env.NODE_ENV !== 'production' && showCTA && (!source || !sourceLabel || !returnUrl)) {
    console.warn(
      '[EriAppHeader] showCTA is true but source, sourceLabel, or returnUrl is missing. ' +
      'The Contact Us button will not render. Provide all three props to show the CTA.'
    );
  }

  // Dev-mode warning: headerTheme="auto" with no way to change the mode
  if (process.env.NODE_ENV !== 'production' && headerTheme === 'auto' && !showThemeToggle && !hostTheme) {
    console.warn(
      '[EriAppHeader] headerTheme="auto" is set without showThemeToggle or theme, so the reader cannot switch modes. ' +
      'Pass showThemeToggle={true}, or theme and onThemeChange if the app owns the mode.'
    );
  }

  // The header's own mode, used only when the host passes no `theme` — initialised from localStorage, defaults to light
  const [ownTheme, setOwnTheme] = useState<'dark' | 'light'>(() => readStoredTheme());

  // Sync to DOM on mount (in case the FOLC script wasn't present)
  useEffect(() => {
    if (!hostTheme) applyTheme(ownTheme);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isDark = (hostTheme ?? ownTheme) === 'dark';

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    if (!hostTheme) {
      setOwnTheme(next);
      applyTheme(next);
    }
    onThemeChange?.(next);
  };

  // Resolve header appearance based on headerTheme prop and active theme.
  // Colours come from the header tokens (see tokens.css).
  const isHeaderDark = headerTheme === 'dark' || isDark;
  const headerBg = isHeaderDark ? 'var(--eri-header-bg)' : 'var(--eri-header-bg-light)';
  const inkVar = isHeaderDark ? 'var(--eri-header-ink)' : 'var(--eri-header-ink-light)';
  const mutedVar = isHeaderDark ? 'var(--eri-header-muted)' : 'var(--eri-header-muted-light)';
  const logoSrc = isHeaderDark ? ERI_LOGO_DARK_SRC : ERI_LOGO_LIGHT_SRC;
  const appNameColor = inkVar;
  const pipeDividerColor = `color-mix(in srgb, ${inkVar} ${isHeaderDark ? 20 : 15}%, transparent)`;
  const versionColor = mutedVar;
  const hamburgerColor = inkVar;
  // Theme toggle icon colours
  const toggleIconColor = mutedVar;
  const toggleHoverColor = inkVar;
  const toggleHoverBg = `color-mix(in srgb, ${inkVar} ${isHeaderDark ? 8 : 6}%, transparent)`;
  // Bottom border in light mode to separate header from content
  const headerBorderBottom = isHeaderDark ? 'none' : '1px solid var(--border)';

  // Unique scope ID for scoped styles
  const scopeId = 'eri-app-header';

  const ThemeToggleIcon = () => isDark ? (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );

  // A function that returns the element, called as {hamburgerButton()} — not a component: a component declared inside this function
  // is a new type on every render, so React would replace the button each time the header renders and a closing menu panel could not
  // return focus to it.
  const hamburgerButton = (extraStyle: React.CSSProperties = {}) => (
    <button
      onClick={onMenuClick}
      style={{
        display: 'flex', flexDirection: 'column', gap: '5px',
        padding: '8px', background: 'transparent', border: 'none',
        cursor: 'pointer', color: hamburgerColor, ...extraStyle,
      }}
      aria-label="Open menu"
      aria-haspopup="dialog"
      aria-expanded={menuOpen === undefined ? undefined : menuOpen}
    >
      <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: 'currentColor' }} />
      <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: 'currentColor' }} />
      <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: 'currentColor' }} />
    </button>
  );

  // Determine whether to show the CTA (all required props present)
  const showCtaButton = showCTA && !!source && !!sourceLabel && !!returnUrl;

  return (
    <>
      {/*
        Scoped responsive styles — rendered inline in JSX (NOT via useEffect) so they are
        present on first render and suppress eri-header-desktop / eri-header-mobile correctly
        before the browser paints. This prevents any flash of the wrong layout.

        We use a <style> block rather than Tailwind responsive classes because @eri/components
        is a pre-compiled library — consuming projects' Tailwind compilers never scan this
        source, so sm:hidden / sm:flex classes would not be generated.
      */}
      <style>{`
        :root { --eri-header-height: 73px; }
        #${scopeId} .eri-header-desktop { display: none; }
        #${scopeId} .eri-header-mobile  { display: flex;  }
        @media (min-width: 640px) {
          :root { --eri-header-height: 64px; }
          #${scopeId} .eri-header-desktop { display: flex;  }
          #${scopeId} .eri-header-mobile  { display: none; }
        }
      `}</style>

      <header
        id={scopeId}
        className="eri-ui"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          backgroundColor: headerBg,
          borderBottom: headerBorderBottom,
          transition: 'background-color 0.2s ease, border-color 0.2s ease',
          paddingInline: 'var(--eri-content-inset, clamp(1rem, 3vw, 2rem))',
        }}
      >
        {/* ── Desktop (≥ 640px): single row, 64px tall ── */}
        <div
          className="eri-header-desktop"
          style={{ alignItems: 'center', height: '64px' }}
        >
          {/* Left zone */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
            <a href={logoHref} style={{ flexShrink: 0 }} aria-label="Exponential Roadmap Initiative home">
              <img
                src={logoSrc}
                alt="Exponential Roadmap Initiative"
                style={{ height: '32px', width: 'auto', transition: 'opacity 0.2s ease' }}
              />
            </a>
            <div
              style={{
                width: '1px', height: '24px', flexShrink: 0,
                backgroundColor: pipeDividerColor,
              }}
              aria-hidden="true"
            />
            <span
              style={{
                fontSize: '14px', fontWeight: 500,
                color: appNameColor, transition: 'color 0.2s ease',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}
            >
              {appName}
            </span>
          </div>
          {/* Right zone — desktop only: badge, version, theme toggle, CTA, hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {status && (
              <EriStatusBadge status={status} theme={isHeaderDark ? 'dark' : 'light'} />
            )}
            <span
              style={{
                fontSize: '12px', fontFamily: 'monospace',
                color: versionColor, transition: 'color 0.2s ease',
              }}
            >
              {version}
            </span>
            {showThemeToggle && (
              <button
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={
                  isDark
                    ? 'Switch to light mode — dark mode saves display energy on OLED screens'
                    : 'Switch to dark mode — saves display energy on OLED screens'
                }
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '6px',
                  border: 'none', background: 'transparent',
                  color: toggleIconColor, cursor: 'pointer',
                  transition: 'color 0.15s, background 0.15s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = toggleHoverColor;
                  (e.currentTarget as HTMLButtonElement).style.background = toggleHoverBg;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = toggleIconColor;
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }}
              >
                <ThemeToggleIcon />
              </button>
            )}
            {showCtaButton && (
              <EriContactUsButton
                source={source!}
                sourceLabel={sourceLabel!}
                returnUrl={returnUrl!}
                subject={contactSubject}
                size="sm"
              />
            )}
            {hamburgerButton()}
          </div>
        </div>

        {/* ── Mobile (< 640px): two-row layout ── */}
        {/*
          IMPORTANT: Contact Us, status badge, and version string are intentionally
          ABSENT from the mobile layout — they are not CSS-hidden, they are structurally
          not rendered. This prevents any risk of them bleeding through if the scoped
          CSS fails to apply (e.g. in SSR, slow hydration, or unusual browser contexts).
          Mobile Row 1: logo | [theme toggle] [hamburger]
          Mobile Row 2: app name
        */}
        <div
          className="eri-header-mobile"
          style={{ flexDirection: 'column' }}
        >
          {/* Row 1: logo + theme toggle + hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '48px' }}>
            <a href={logoHref} style={{ flexShrink: 0 }} aria-label="Exponential Roadmap Initiative home">
              <img
                src={logoSrc}
                alt="Exponential Roadmap Initiative"
                style={{ height: '24px', width: 'auto', transition: 'opacity 0.2s ease' }}
              />
            </a>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {showThemeToggle && (
                <button
                  onClick={toggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: '32px', height: '32px', borderRadius: '6px',
                    border: 'none', background: 'transparent',
                    color: toggleIconColor, cursor: 'pointer',
                  }}
                >
                  <ThemeToggleIcon />
                </button>
              )}
              {hamburgerButton()}
            </div>
          </div>
          {/* Row 2: app name only */}
          <div
            style={{
              paddingBottom: '8px', lineHeight: '17px',
              fontSize: '12px', fontWeight: 500,
              color: appNameColor, opacity: 0.85,
              transition: 'color 0.2s ease',
            }}
          >
            {appName}
          </div>
        </div>
      </header>
    </>
  );
}

export default EriAppHeader;
