// ERI Standard Components — canonical package
// Do not reconstruct these from BDS rules — use this package directly.
// Source of truth: https://github.com/Exponential-Roadmap-Initiative/eri-brand-design-system/tree/main/packages/eri-components

export { default as EriStatusBadge } from './EriStatusBadge';
export { default as EriContactUsButton } from './EriContactUsButton';
export { default as EriAppHeader } from './EriAppHeader';
export { default as EriAppFooter } from './EriAppFooter';
export { default as EriHeroSection, ERI_HERO_IMAGE_HANDS, ERI_HERO_IMAGE_DEFAULT, ERI_HERO_IMAGE_TRUST } from './EriHeroSection';
export { default as EriPageLayout } from './EriPageLayout';
export { EriAppShell, EriStoryShell } from './EriShells';
export type { EriAppShellProps, EriStoryShellProps } from './EriShells';
export { default as EriNavDrawer } from './EriNavDrawer';
export { default as EriAppSidebar } from './EriAppSidebar';
export { default as EriBreadcrumbBar } from './EriBreadcrumbBar';
export type { EriBreadcrumbItem } from './EriBreadcrumbBar';
export type { EriMenu, EriNavLink, EriNavSection, EriLinkProps } from './EriNav';

export { default as EriCrocodileChart } from './EriCrocodileChart';
export type { EriCrocodileChartProps, CrocodileDataPoint } from './EriCrocodileChart';

export { default as EriPartBar, EriPartSwatch } from './EriPartBar';
export type { EriPartSegment, EriPartTone, EriPartBarProps } from './EriPartBar';
export { default as EriBarChart } from './EriBarChart';
export type { EriBar, EriBarChartProps } from './EriBarChart';
export { default as EriFigureList } from './EriFigureList';
export type { EriFigureRow, EriFigureListProps } from './EriFigureList';
export { default as EriTabs } from './EriTabs';
export type { EriTabsProps } from './EriTabs';
export { default as EriStepBar } from './EriStepBar';
export type { EriStep, EriStepBarProps, EriStepPhase, EriStepState } from './EriStepBar';
export { default as EriInfoPopover } from './EriInfoPopover';
export type { EriInfoPopoverProps } from './EriInfoPopover';
export { default as EriGradeMark } from './EriGradeMark';
export type { EriGrade, EriGradeMarkProps } from './EriGradeMark';
export { default as EriGradeSquares } from './EriGradeSquares';
export type { EriGradeSquare, EriGradeSquaresProps } from './EriGradeSquares';

// Also export the status type
export type { EriStatusValue } from './EriStatusBadge';
