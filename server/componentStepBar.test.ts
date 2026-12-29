import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EriInfoPopover, EriPageLayout, EriStepBar } from "../packages/eri-components/src";
import type { EriStep } from "../packages/eri-components/src";

const css = readFileSync("packages/eri-components/dist/eri-components.css", "utf8");
const phases: { label: string; steps: EriStep[] }[] = [
  { label: "Phase 1", steps: [{ label: "Scope", href: "/scope", state: "done" }, { label: "Sources", href: "/sources", state: "current" }] },
  { label: "Phase 2", steps: [{ label: "Review", href: "/review", state: "open" }, { label: "Report", href: "/report", state: "unavailable", reason: "Opens after the review." }] },
];
type BarProps = Parameters<typeof EriStepBar>[0];
const bar = (props: Partial<BarProps> = {}) => renderToStaticMarkup(createElement(EriStepBar, { label: "Review steps", phases, ...props }));
const row = (html: string) => html.slice(0, html.indexOf("eri-steps__narrow"));
const narrow = (html: string) => html.slice(html.indexOf("eri-steps__narrow"));
const stepsAt = (current: number): BarProps["phases"] => [{ label: "All", steps: ["A", "B", "C"].map((label, i) => ({ label, href: `/${label}`, state: i === current ? "current" : "open" })) }];

describe("EriStepBar", () => {
  it("numbers the steps across the phases and marks one as current", () => {
    const html = row(bar());
    expect(Array.from(html.matchAll(/eri-steps__badge">(\d)/g), m => m[1])).toEqual(["1", "2", "3", "4"]);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toMatch(/<a href="\/sources"[^>]*aria-current="step"/);
    expect(html).toMatch(/Scope<\/span><span class="eri-sr">\(done\)/);
  });

  it("never links a step that is not available, and says why in both forms", () => {
    const html = bar();
    expect(html).not.toContain('href="/report"');
    expect(row(html)).toMatch(/<button[^>]*eri-steps__step--unavailable[^>]*aria-haspopup="dialog".*Not available yet\.<\/strong> Opens after the review\./);
    expect(narrow(html)).toMatch(/eri-steps__item--unavailable.*Opens after the review\./);
  });

  it.each([
    [0, null, "/B"],
    [1, "/A", "/C"],
    [2, "/B", null],
  ])("on a phone at step %i, previous and next are its neighbours", (at, previous, next) => {
    const html = narrow(bar({ phases: stepsAt(at) }));
    const target = (word: string) => html.match(new RegExp(`<a href="([^"]+)"[^>]*aria-label="${word} step: `))?.[1] ?? null;
    expect(target("Previous")).toBe(previous);
    expect(target("Next")).toBe(next);
    expect(html).toContain(`Step ${at + 1} of 3 · `);
    expect(html.match(/<button[^>]*disabled=""/g) ?? []).toHaveLength(previous && next ? 0 : 1);
  });

  it("puts the home before step 1 without a number", () => {
    const home = { label: "Home", href: "/home", current: true };
    const html = bar({ phases: stepsAt(-1), home });
    expect(row(html)).toMatch(/<a href="\/home"[^>]*aria-current="step"/);
    expect(row(html)).toMatch(/eri-steps__badge">1</);
    expect(narrow(html)).toContain('aria-label="Next step: A"');
    expect(narrow(html)).toContain('<span class="eri-steps__pick-name">Home</span>');
  });

  it("keeps working with no current step, no steps, and more steps than a row can hold", () => {
    expect(narrow(bar({ phases: stepsAt(-1) }))).toContain('<span class="eri-steps__pick-name">Review steps</span>');
    expect(bar({ phases: [] })).toContain("eri-steps__narrow");
    const many = Array.from({ length: 15 }, (_, i): EriStep => ({ label: `S${i}`, href: `/${i}`, state: "open" }));
    expect(bar({ phases: [{ label: "All", steps: many }] })).toContain("eri-steps--list");
    expect(css).toContain(".eri-steps--list .eri-steps__row{display:none}");
  });

  it("uses the app's own link and stands in the layout's workflow header", () => {
    const Link = (props: object) => createElement("a", { ...props, "data-router": "" });
    expect(bar({ linkComponent: Link }).match(/<a (?![^>]*data-router)/g)).toBeNull();
    const html = renderToStaticMarkup(createElement(EriPageLayout, {
      appName: "App", version: "V.1", theme: "light", children: "page",
      workflowHeader: createElement(EriStepBar, { label: "Review steps", phases }),
    }));
    expect(html).toContain('<div class="eri-workflow-header"><nav class="eri-steps eri-steps--s" aria-label="Review steps">');
  });

  it("takes the current step's thicker border from its padding, so its size stays", () => {
    const paddings = (name: string) => Array.from(css.matchAll(new RegExp(`\\.eri-steps__step${name}\\{[^}]*padding:(\\d+)px (\\d+)px`, "g")), m => [+m[1], +m[2]]);
    expect(css).toMatch(/\.eri-steps__step\{[^}]*border:1px solid/);
    expect(css).toMatch(/\.eri-steps__step--current\{[^}]*border:2px solid/);
    expect(paddings("")).toHaveLength(3);
    expect(paddings("--current")).toEqual(paddings("").map(([y, x]) => [y - 1, x - 1]));
  });
});

describe("EriInfoPopover", () => {
  const pop = (props: object = {}) => renderToStaticMarkup(createElement(EriInfoPopover, { title: "How the review works", ...props }));

  it("is a named dialog, closed at first, opened by a real button", () => {
    const html = pop({ children: "Four steps." });
    const id = html.match(/aria-controls="([^"]+)"/)![1];
    expect(html).toMatch(/<button type="button" class="eri-info-button"[^>]*aria-haspopup="dialog" aria-expanded="false"/);
    expect(html).toContain(`<div id="${id}" popover="auto" class="eri-popover" role="dialog" aria-labelledby="${id}-title" tabindex="-1">`);
    expect(html).toContain(`id="${id}-title">How the review works<`);
    expect(html).toContain("<span>How it works</span>");
  });

  it("names the button when it is only an icon", () => {
    const html = pop({ iconOnly: true, label: "About the score" });
    expect(html).toContain('aria-label="About the score"');
    expect(html).not.toContain("<span>About the score</span>");
  });

  it("draws points and links only when given", () => {
    expect(pop()).not.toMatch(/eri-popover__(points|foot|text)/);
    const html = pop({ points: [{ title: "Choose", text: "Pick one." }], links: [{ label: "Method", href: "/method" }], linksTitle: "Read more" });
    expect(html).toContain("<strong>1 · Choose:</strong> Pick one.");
    expect(html).toMatch(/Read more<\/p>.*<a href="\/method">Method<\/a>/);
  });

  it("leaves hiding a closed box to the browser, and moves nothing", () => {
    expect(css.match(/\.eri-popover\{([^}]*)\}/)![1]).not.toContain("display");
    const own = readFileSync("packages/eri-components/src/styles.css", "utf8").split("---- 3.1.0:")[1];
    expect(own).not.toMatch(/transition\s*:|animation\s*:|\bscroll-behavior/);
  });
});
