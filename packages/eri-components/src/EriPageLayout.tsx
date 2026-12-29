/**
 * EriPageLayout — ERI Brand Design System v3.0.0
 *
 * Canonical layout wrapper for all ERI applications.
 * Renders EriAppHeader and EriAppFooter ONCE, wrapping all page content.
 * Use this in App.tsx — never import header or footer directly in page files.
 *
 * USAGE in App.tsx:
 *   import { EriPageLayout } from '@eri/components';
 *
 *   function App() {
 *     const [menuOpen, setMenuOpen] = useState(false);
 *
 *     return (
 *       <EriPageLayout
 *         appName="Exponential Taxonomy"
 *         status="BETA"
 *         version="V.2026.04.21"
 *         showCTA={true}
 *         source="taxonomy"
 *         sourceLabel="Exponential Taxonomy"
 *         returnUrl="https://taxonomy.exponentialroadmap.org"
 *         footerTagline="The definitive framework for corporate climate action."
 *         showThemeToggle={true}
 *         headerTheme="auto"
 *         onMenuClick={() => setMenuOpen(true)}
 *       >
 *         <NavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
 *         <Router /> {/* your page router *\/}
 *       </EriPageLayout>
 *     );
 *   }
 *
 * RULES (do not override):
 *   - This component is the ONLY place EriAppHeader and EriAppFooter are rendered
 *   - Never import EriAppHeader or EriAppFooter directly in page files
 *   - showCTA: pass true on public pages. Pass showCTA={false} on the ERI Platform and CPR (Nicklas, 10 Nov 2026) and in
 *     internal admin tools. Never showCTA={!isAuthenticated}.
 *   - showCTA requires source + sourceLabel + returnUrl — all three must be provided for CTA to render
 *   - onMenuClick defaults to no-op — hamburger is always visible; wire to () => setMenuOpen(true)
 *   - Menu panel: pass `menu` (see EriMenu in EriNav.tsx) and EriPageLayout owns the panel — the hamburger opens it from the
 *     right, with your platform links, your app's own sections on narrow screens, and your account slot at the foot. Without
 *     `menu`, EriPageLayout draws no panel and your app owns the drawer as a child, as before.
 *   - App sidebar: `menu.appSections` also draws EriAppSidebar (224px, left, sticky) beside the page on desktop. At 800px and
 *     below it is hidden and the same sections are the first block of the panel.
 *   - clearHeader: adds padding-top: var(--eri-header-height) so the page starts under the fixed header. It defaults to true when
 *     `menu`, `breadcrumbs` or `workflowHeader` is given and to false otherwise (existing apps clear the header themselves).
 *   - mainId: sets the id of the <main> element EriPageLayout draws, for a skip link. A page inside the layout draws no <main> of its own.
 *   - The --eri-content-inset CSS variable must be defined in index.css (see below)
 *   - workflowHeader: an optional band above the page, beside the sidebar: the steps of a workflow and the job it is about (3.0.0).
 *     breadcrumbs draws EriBreadcrumbBar above it, so the order is the same on every page.
 *   - Each page's outermost div must set its own background (e.g. bg-[#F9FAFB]) — the layout wrapper
 *     sets var(--eri-header-bg) (default #232323) on the outer shell; pages must override this for their own content area
 *     (with `menu`, the layout paints the content area with var(--background))
 *   - Without `menu` or clearHeader, EriPageLayout does NOT add padding — pages must clear the fixed header themselves
 *
 * THEME TOGGLE (showThemeToggle):
 *   - Light mode is the default (3.0.0); set showThemeToggle={true} to draw the light/dark switch
 *   - An app that owns the mode passes `theme` and `onThemeChange`; the header then follows it without a remount
 *   - Add the FOLC-prevention script to index.html <head> to avoid a flash of light content for a reader who chose dark (not needed if the app sets the class itself):
 *
 *     <script>
 *       (function() {
 *         var t = localStorage.getItem('eri-theme');
 *         if (t === 'dark') document.documentElement.classList.add('dark');
 *       })();
 *     </script>
 *
 * HEADER THEMING (headerTheme):
 *   - 'dark' (default): header is always #232323 — the ERI standard.
 *   - 'auto': header responds to active theme. White background + full-colour logo in light mode.
 *
 * Required in index.css:
 *   :root {
 *     --eri-content-inset: clamp(1rem, 3vw, 2rem);
 *   }
 *
 * BDS reference: https://eri-brand-design-system.manus.space/#standard-components
 */

import React, { useState } from 'react';
import { EriAppHeader } from './EriAppHeader';
import { EriAppFooter, AppLink } from './EriAppFooter';
import { EriStatusValue } from './EriStatusBadge';
import { EriContactUsButton } from './EriContactUsButton';
import { EriNavDrawer } from './EriNavDrawer';
import { EriAppSidebar } from './EriAppSidebar';
import { EriBreadcrumbBar, EriBreadcrumbItem } from './EriBreadcrumbBar';
import type { EriMenu } from './EriNav';

interface EriPageLayoutProps {
  /** App display name shown in header and footer copyright */
  appName: string;
  /** Status badge value — omit to hide the badge */
  status?: EriStatusValue;
  /** Version string — e.g. "V.2026.04.21" */
  version: string;
  /**
   * Show the Contact Us CTA.
   * Pass true on public pages. Pass false on the ERI Platform and CPR (Nicklas, 10 Nov 2026) and in internal admin tools.
   * Never !isAuthenticated. Defaults to true.
   * Also requires source + sourceLabel + returnUrl — all three must be provided.
   */
  showCTA?: boolean;
  /**
   * Show the "Contact us" column of the footer. Defaults to true; public pages keep it.
   * Pass false on the ERI Platform and CPR (Nicklas, 10 Nov 2026: "contact us - do not include this yet"),
   * together with showCTA={false}. It only affects the footer; showCTA only the header button and the menu panel's button.
   */
  showFooterContact?: boolean;
  /** Source ID for the contact service — required if showCTA is true (e.g. "taxonomy") */
  source?: string;
  /** Human-readable app name for the contact service — required if showCTA is true */
  sourceLabel?: string;
  /** Return URL for the contact service — required if showCTA is true */
  returnUrl?: string;
  /** Optional subject for the contact service */
  contactSubject?: string;
  /** Optional one-line tagline in the footer */
  footerTagline?: string;
  /** Optional right-aligned attribution in the footer bottom bar */
  footerAttribution?: string;
  /**
   * Optional single app-specific link shown in the About column of the footer,
   * below "Members and partners" and "Privacy policy".
   * Example: { label: 'Human-AI Lab', href: 'https://human-ai-lab.exponentialroadmap.org' }
   */
  footerAppLink?: AppLink;
  /**
   * Callback for hamburger menu open.
   * Defaults to no-op — hamburger is always visible regardless.
   * Wire to () => setMenuOpen(true) and render your own drawer as a child.
   */
  onMenuClick?: () => void;
  /** Logo href — defaults to "/" */
  logoHref?: string;
  /**
   * Show the dark/light mode toggle button in the header.
   * Light mode is the default. Defaults to false.
   */
  showThemeToggle?: boolean;
  /** The mode, owned by the host (3.0.0): the header follows it without a remount. Omit it and the header keeps the mode itself. */
  theme?: 'light' | 'dark';
  /** Called with the mode the reader asks for (3.0.0). */
  onThemeChange?: (theme: 'light' | 'dark') => void;
  /**
   * Header background theming mode.
   * - 'dark' (default): header is always #232323 regardless of active theme.
   * - 'auto': header responds to the active theme — white background in light mode.
   * Defaults to 'dark'.
   */
  headerTheme?: 'dark' | 'auto';
  /**
   * The menu panel and the app sidebar. When given, EriPageLayout draws EriNavDrawer (opened by the hamburger) and, if
   * `menu.appSections` is set, EriAppSidebar beside the page. See EriMenu.
   */
  menu?: EriMenu;
  /**
   * Start the page under the fixed header (padding-top: var(--eri-header-height)).
   * Defaults to true when `menu`, `breadcrumbs` or `workflowHeader` is given, false otherwise.
   */
  clearHeader?: boolean;
  /** The page's trail, drawn by EriBreadcrumbBar as the first line of the page (3.0.0). */
  breadcrumbs?: EriBreadcrumbItem[];
  /** A band between the breadcrumb and the page: a workflow's steps and the job they are about (3.0.0). Left out when empty. */
  workflowHeader?: React.ReactNode;
  /** Lets the reader narrow the app sidebar to a strip (3.0.0). Defaults to false. */
  collapsibleSidebar?: boolean;
  /** id for the <main> element EriPageLayout draws (a skip link's target). */
  mainId?: string;
  /** Page content — without `menu`, include your own drawer here as a sibling to Router */
  children: React.ReactNode;
}

export function EriPageLayout({
  appName,
  status,
  version,
  showCTA = true,
  source,
  sourceLabel,
  returnUrl,
  contactSubject,
  footerTagline,
  footerAttribution,
  footerAppLink,
  showFooterContact,
  onMenuClick,
  logoHref = '/',
  showThemeToggle = false,
  headerTheme = 'dark',
  theme,
  onThemeChange,
  menu,
  breadcrumbs,
  workflowHeader,
  collapsibleSidebar = false,
  clearHeader,
  mainId,
  children,
}: EriPageLayoutProps) {
  // The panel's open state belongs to the layout only when it draws the panel (`menu`); otherwise the app owns it.
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const handleMenuClick = () => {
    onMenuClick?.();
    if (menu) setMenuOpen(true);
  };
  // The layout clears the header whenever it draws something itself at the top of the page.
  const clear = clearHeader ?? (!!menu || !!breadcrumbs || !!workflowHeader);
  const showCtaButton = showCTA && !!source && !!sourceLabel && !!returnUrl;
  const hasSidebar = !!menu?.appSections && menu.appSections.length > 0;
  const page = (
    <>
      {(breadcrumbs || workflowHeader) && (
        <div className="eri-page-top">
          {breadcrumbs && <EriBreadcrumbBar items={breadcrumbs} linkComponent={menu?.linkComponent} />}
          {workflowHeader && <div className="eri-workflow-header">{workflowHeader}</div>}
        </div>
      )}
      {children}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--eri-header-bg)' }}>
      <EriAppHeader
        appName={appName}
        status={status}
        version={version}
        showCTA={showCTA}
        source={source}
        sourceLabel={sourceLabel}
        returnUrl={returnUrl}
        contactSubject={contactSubject}
        onMenuClick={handleMenuClick}
        menuOpen={menu ? menuOpen : undefined}
        logoHref={logoHref}
        showThemeToggle={showThemeToggle}
        headerTheme={headerTheme}
        theme={theme}
        onThemeChange={onThemeChange}
      />

      {/* Page content — each page must add its own top padding to clear the fixed 64px header */}
      <main
        id={mainId}
        className={`flex-1${menu ? ' eri-page-body' : ''}`}
        style={clear ? { paddingTop: 'var(--eri-header-height, 64px)' } : undefined}
      >
        {hasSidebar ? (
          <div className="eri-app-body">
            <EriAppSidebar
              sections={menu!.appSections!}
              label={menu!.sidebarLabel ?? menu!.appTitle ?? 'Application sections'}
              linkComponent={menu!.linkComponent}
              foot={menu!.sidebarFoot}
              collapsed={sidebarCollapsed}
              onCollapsedChange={collapsibleSidebar ? setSidebarCollapsed : undefined}
            />
            <div className="eri-app-main">{page}</div>
          </div>
        ) : (
          page
        )}
      </main>

      {menu && (
        <EriNavDrawer
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          menu={menu}
          showSections={sidebarCollapsed}
          status={status}
          version={version}
          cta={showCtaButton ? (
            <EriContactUsButton
              source={source!}
              sourceLabel={sourceLabel!}
              returnUrl={returnUrl!}
              subject={contactSubject}
              size="sm"
            />
          ) : undefined}
        />
      )}

      <EriAppFooter
        appName={appName}
        tagline={footerTagline}
        attribution={footerAttribution}
        appLink={footerAppLink}
        showContact={showFooterContact}
      />
    </div>
  );
}

export default EriPageLayout;
