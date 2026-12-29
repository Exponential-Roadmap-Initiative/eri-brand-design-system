/**
 * EriAppShell and EriStoryShell — ERI Brand Design System v3.0.0
 *
 * The two frames an ERI page can have. Both are EriPageLayout with its settings chosen, so header, menu panel, sidebar, breadcrumb and
 * footer are the same parts everywhere. Both load Archivo for headings and Open Sans for body text.
 *
 *   EriAppShell    a working page: light or dark header, menu, collapsible 224px sidebar, breadcrumb, optional workflow header, 1440px
 *                  workspace. No Contact Us button or column.
 *   EriStoryShell  a page to read: header with Contact Us, optional hero surface, one reading column, footer.
 *
 * USAGE:
 *   <EriAppShell appName="ERI Platform" version="V.2026.12.29" theme={theme} onThemeChange={setTheme}
 *     menu={{ platformLinks, appSections, sidebarFoot: <YourThemeSwitch /> }}
 *     breadcrumbs={[{ label: 'Applications', href: '/applications' }, { label: 'Assessments' }]}
 *     workflowHeader={<YourSteps />}>
 *     …the page…
 *   </EriAppShell>
 *
 *   <EriStoryShell appName="ERI Platform" version="V.2026.12.29" source="story" sourceLabel="Our story" returnUrl={location.href}
 *     hero={<><h1>How we assess</h1><p>One method, open to everyone.</p></>}>
 *     …the text…
 *   </EriStoryShell>
 *
 * RULES (do not override):
 *   - One theme switch per page: EriAppShell leaves the header's switch out only when the menu has both `sidebarFoot` and
 *     `appSections`, because the foot is drawn under the sections.
 *   - The hero surface always carries dark text (--eri-story-hero-fg). EriHeroSection is its own full-width hero and clears the header
 *     itself: use it through EriPageLayout, not in `hero`.
 */

import React from 'react';
import { EriPageLayout } from './EriPageLayout';
import type { EriMenu } from './EriNav';

type LayoutProps = React.ComponentProps<typeof EriPageLayout>;

/** EriPageLayout's own props; the shell sets the header's look and clears the header. */
export type EriAppShellProps = Omit<LayoutProps, 'headerTheme' | 'clearHeader' | 'showCTA' | 'showFooterContact' | 'onMenuClick' | 'collapsibleSidebar' | 'menu'> & {
  menu: EriMenu;
};

export function EriAppShell({ menu, showThemeToggle = !(menu.sidebarFoot && menu.appSections?.length), children, ...layout }: EriAppShellProps) {
  return (
    <div className="eri-app-shell">
      <EriPageLayout {...layout} menu={menu} showThemeToggle={showThemeToggle} headerTheme="auto" showCTA={false} showFooterContact={false} collapsibleSidebar>
        <div className="eri-app-shell__workspace">{children}</div>
      </EriPageLayout>
    </div>
  );
}

export type EriStoryShellProps = Omit<LayoutProps, 'headerTheme' | 'clearHeader' | 'collapsibleSidebar'> & {
  /** The page's title area, drawn full width on the story hero surface. */
  hero?: React.ReactNode;
};

export function EriStoryShell({ hero, showThemeToggle = true, children, ...layout }: EriStoryShellProps) {
  return (
    <div className="eri-story-shell">
      <EriPageLayout {...layout} showThemeToggle={showThemeToggle} headerTheme="auto" clearHeader>
        <div className="eri-story-shell__page">
          {hero && <div className="eri-story-shell__hero"><div className="eri-story-shell__column">{hero}</div></div>}
          <div className="eri-story-shell__column eri-story-shell__text">{children}</div>
        </div>
      </EriPageLayout>
    </div>
  );
}
