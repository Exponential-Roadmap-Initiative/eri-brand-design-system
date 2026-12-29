import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EriAppShell } from "../packages/eri-components/src/EriShells";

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
});
