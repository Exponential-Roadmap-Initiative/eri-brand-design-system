import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EriNavDrawer } from "../packages/eri-components/src/EriNavDrawer";
import { EriPageLayout } from "../packages/eri-components/src/EriPageLayout";
import { EriAppShell, EriStoryShell } from "../packages/eri-components/src/EriShells";

const css = readFileSync("packages/eri-components/dist/eri-components.css", "utf8");
const appSections = [{ links: [{ label: "Runs", href: "/runs" }] }];
const render = (menu: object) =>
  renderToStaticMarkup(
    createElement(EriAppShell, {
      appName: "App",
      version: "V.1",
      theme: "light",
      menu: { platformLinks: [], ...menu },
      children: "page",
    }),
  );

describe("EriAppShell theme switch", () => {
  const foot = "host switch";

  it.each([
    ["no foot", { appSections }, true, false],
    ["a foot under the sections", { appSections, sidebarFoot: foot }, false, true],
    ["a foot but no sections", { sidebarFoot: foot }, true, false],
    ["a foot and an empty list of sections", { appSections: [], sidebarFoot: foot }, true, false],
  ])("always leaves one place to switch: %s", (_name, menu, inHeader, inFoot) => {
    const html = render(menu);
    expect(html.includes("Switch to dark mode")).toBe(inHeader);
    expect(html.includes(foot)).toBe(inFoot);
  });

  it("moves the foot into the menu at every width while the sidebar is narrowed", () => {
    const drawer = (showSections: boolean) =>
      renderToStaticMarkup(
        createElement(EriNavDrawer, {
          open: true,
          onClose: () => {},
          showSections,
          menu: { platformLinks: [], appSections, sidebarFoot: foot },
        }),
      );
    expect(drawer(true)).toMatch(/eri-nav-app--shown.*host switch/);
    expect(drawer(false)).not.toContain("eri-nav-app--shown");
    expect(css).toMatch(/\.eri-nav-app--shown\{display:block\}/);
  });
});

describe("breadcrumbs and workflowHeader without a menu", () => {
  const crumbs = { breadcrumbs: [{ label: "Home", href: "/" }, { label: "Here" }] };
  const base = { appName: "App", version: "V.1", theme: "light" as const, children: "page" };
  const cleared = /<main[^>]*padding-top:var\(--eri-header-height/;

  it.each([
    ["breadcrumbs", crumbs],
    ["workflowHeader", { workflowHeader: "steps" }],
  ])("%s starts under the header, on the page's background", (_name, props) => {
    const html = renderToStaticMarkup(createElement(EriPageLayout, { ...base, ...props }));
    expect(html).toMatch(cleared);
    expect(html).toContain('<div class="eri-page-top">');
  });

  it("the story shell draws its breadcrumb on the page's background", () => {
    expect(renderToStaticMarkup(createElement(EriStoryShell, { ...base, showCTA: false, ...crumbs }))).toMatch(/eri-page-top"><nav class="eri-breadcrumb-bar"/);
    expect(css).toMatch(/\.eri-page-top\{[^}]*background:var\(--background\)/);
  });

  it("a layout that draws only the page leaves the header to the app, and clearHeader={false} is respected", () => {
    expect(renderToStaticMarkup(createElement(EriPageLayout, base))).not.toMatch(cleared);
    expect(renderToStaticMarkup(createElement(EriPageLayout, { ...base, ...crumbs, clearHeader: false }))).not.toMatch(cleared);
  });
});
