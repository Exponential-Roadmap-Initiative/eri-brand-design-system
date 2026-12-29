/**
 * EriAppSidebar — ERI Brand Design System v2.20.0
 *
 * An application's own sections, as a 224px sidebar on the left of the page. It stays under the fixed header while the page
 * scrolls. At 800px and below it is hidden, and the same sections appear at the top of EriNavDrawer instead of stacking above
 * the page. Pass them once, as `menu.appSections` on EriPageLayout; the layout draws both.
 *
 * Use it on its own only when you lay out the page yourself: put it first in a flex row (class `eri-app-body`) beside a
 * `eri-app-main` column.
 *
 * It holds navigation, and at its foot whatever the app passes as `foot` (its theme switch, for example). The account is at the
 * foot of EriNavDrawer. With `onCollapsedChange` it draws a switch that narrows it to a 53px strip (3.0.0).
 */

import React from 'react';
import { EriNavAnchor, EriNavSection, EriLinkProps } from './EriNav';

interface EriAppSidebarProps {
  /** The app's sections. */
  sections: EriNavSection[];
  /** Accessible name of the landmark, e.g. "CPR sections". */
  label: string;
  linkComponent?: React.ComponentType<EriLinkProps>;
  /** Drawn at the foot of the sidebar (3.0.0). */
  foot?: React.ReactNode;
  /** True while the sidebar is narrowed to its switch (3.0.0). */
  collapsed?: boolean;
  /** Give it to draw the switch that narrows it; called with the state the reader asks for (3.0.0). */
  onCollapsedChange?: (collapsed: boolean) => void;
}

export function EriAppSidebar({ sections, label, linkComponent, foot, collapsed = false, onCollapsedChange }: EriAppSidebarProps) {
  return (
    <nav
      className={`eri-app-sidebar${foot ? ' eri-app-sidebar--foot' : ''}${collapsed ? ' eri-app-sidebar--collapsed' : ''}`}
      aria-label={label}
    >
      {onCollapsedChange && (
        <button
          type="button"
          className="eri-app-sidebar__toggle"
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Show sections' : 'Hide sections'}
          onClick={() => onCollapsedChange(!collapsed)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={collapsed ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
          </svg>
        </button>
      )}
      {!collapsed && sections.map((section, index) => (
        <div className="eri-app-sidebar__group" key={`${section.title ?? 'section'}-${index}`}>
          {section.title && <p className="eri-app-sidebar__title">{section.title}</p>}
          {section.links.map((link) => (
            <EriNavAnchor key={link.href} link={link} className="eri-app-sidebar__link" linkComponent={linkComponent} />
          ))}
        </div>
      ))}
      {!collapsed && foot && <div className="eri-app-sidebar__foot">{foot}</div>}
    </nav>
  );
}

export default EriAppSidebar;
