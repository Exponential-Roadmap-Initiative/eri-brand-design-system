import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pkg = resolve(process.cwd(), "packages/eri-components");
const read = (file: string) => readFileSync(resolve(pkg, file), "utf8");
const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");

const tokens = withoutComments(read("src/tokens.css"));
type Scope = Record<string, string>;
const block = (selector: string): Scope => {
  const start = tokens.indexOf(`  ${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  const body = tokens.slice(tokens.indexOf("{", start) + 1, tokens.indexOf("\n  }", start));
  return Object.fromEntries(Array.from(body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g), m => [m[1], m[2].trim()]));
};
const light = block(":root");
const modes: [string, Scope][] = [["light", light], ["dark", { ...light, ...block(":root.dark") }]];

// ── WCAG 2.x contrast ────────────────────────────────────────────────────────
type Rgb = [number, number, number];
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => {
  const x = Math.min(1, Math.max(0, c));
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
};
function oklch(L: number, C: number, H: number): Rgb {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}
/** A colour value to sRGB 0..1, following var() and color-mix(in srgb, …). */
function rgb(value: string, scope: Scope): Rgb {
  let m = value.match(/^var\((--[\w-]+)\)$/);
  if (m) return rgb(scope[m[1]] ?? `undefined ${m[1]}`, scope);
  if ((m = value.match(/^#([0-9a-f]{6})$/i))) return [0, 2, 4].map(i => parseInt(m![1].slice(i, i + 2), 16) / 255) as Rgb;
  if ((m = value.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/))) return oklch(+m[1], +m[2], +m[3]);
  if ((m = value.match(/^color-mix\(in srgb, (\S+) (\d+)%, (\S+)\)$/))) {
    const [a, b, p] = [rgb(m[1], scope), rgb(m[3], scope), +m[2] / 100];
    return a.map((x, i) => x * p + b[i] * (1 - p)) as Rgb;
  }
  throw new Error(`cannot read the colour ${value}`);
}
const luminance = (c: Rgb) => 0.2126 * toLinear(c[0]) + 0.7152 * toLinear(c[1]) + 0.0722 * toLinear(c[2]);
function contrast(fg: string, bg: string, scope: Scope) {
  const [x, y] = [luminance(rgb(fg, scope)), luminance(rgb(bg, scope))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// ── Every pair the tokens and the components draw ────────────────────────────
const v = (name: string) => `var(--${name})`;
const surfaces = ["eri-canvas", "eri-surface", "eri-surface-soft", "eri-surface-muted"].map(v);
/** The tint the components put behind a hovered or current link and an attention tile. */
const mix = (name: string) => `color-mix(in srgb, ${v(name)} 8%, ${v("card")})`;
const status = ["ok", "warning", "danger", "info"];
const steps = [0, 1, 2, 3, 4];
const pillars = [1, 2, 3, 4, 5];

const TEXT: [string, string][] = [
  ...["eri-ink", "eri-muted"].flatMap(t => surfaces.map((s): [string, string] => [v(t), s])),
  ...["eri-canvas", "eri-surface", "eri-surface-soft", "eri-action-soft"].map((s): [string, string] => [v("eri-action"), v(s)]),
  [v("eri-ink"), v("eri-action-soft")],
  [v("eri-muted"), v("eri-action-soft")],
  [v("eri-action-fg"), v("eri-action")],
  [v("eri-action-fg"), v("eri-action-hover")],
  [v("primary"), mix("primary")],
  [v("foreground"), mix("primary")],
  [v("warning"), mix("warning")],
  [v("foreground"), mix("warning")],
  [v("muted-foreground"), mix("warning")],
  [v("destructive-foreground"), v("destructive")],
  ...status.flatMap((s): [string, string][] => [
    [v(`eri-${s}`), v(`eri-${s}-soft`)],
    [v("eri-ink"), v(`eri-${s}-soft`)],
    [v(`eri-${s}`), v("eri-surface")],
    [v(`eri-${s}`), v("eri-canvas")],
  ]),
  ...steps.map((n): [string, string] => [v(`eri-grade-${n}-fg`), v(`eri-grade-${n}-bg`)]),
  ...pillars.flatMap((n): [string, string][] => [
    [v("eri-pillar-fg"), v(`eri-pillar-${n}-swatch`)],
    [v(`eri-pillar-${n}-ink`), v(`eri-pillar-${n}-tint`)],
    [v(`eri-pillar-${n}-ink`), v("eri-surface")],
    [v(`eri-pillar-${n}-ink`), v("eri-canvas")],
  ]),
  [v("eri-header-ink"), v("eri-header-bg")],
  [v("eri-header-muted"), v("eri-header-bg")],
  [v("eri-header-ink-light"), v("eri-header-bg-light")],
  [v("eri-header-muted-light"), v("eri-header-bg-light")],
  ...["ink", "muted", "accent"].map((t): [string, string] => [v(`eri-inverse-${t}`), v("eri-inverse-bg")]),
  [v("eri-story-hero-fg"), v("eri-story-hero")],
  [v("eri-story-cta-fg"), v("eri-story-cta")],
];

/** What identifies a control or a state, and chart marks. --eri-border is left out: a decorative line for card edges, rows and dividers. */
const EDGES: [string, string][] = [
  ...["eri-control-border", "eri-focus"].flatMap(t => surfaces.map((s): [string, string] => [v(t), s])),
  ...status.flatMap((s): [string, string][] => [
    [v(`eri-${s}-border`), v(`eri-${s}-soft`)],
    [v(`eri-${s}-border`), v("eri-surface")],
    [v(`eri-${s}-border`), v("eri-canvas")],
  ]),
  ...pillars.flatMap((n): [string, string][] => [
    [v(`eri-chart-${n}`), v("eri-surface")],
    [v(`eri-chart-${n}`), v("eri-canvas")],
  ]),
  [v("eri-inverse-border"), v("eri-inverse-bg")],
  ...["linkedin", "x", "youtube"].map((s): [string, string] => [v("eri-inverse-ink"), v(`eri-social-${s}`)]),
];

const label = (value: string) => value.replace(/var\(--([\w-]+)\)/g, "$1");

describe("@eri/components design tokens", () => {
  it.each(modes)("every text pair is at least 4.5:1 and every control border, status border, focus and chart colour at least 3:1 in %s mode", (mode, scope) => {
    const failures: string[] = [];
    for (const [pairs, min] of [[TEXT, 4.5], [EDGES, 3]] as const) {
      for (const [fg, bg] of pairs) {
        const value = contrast(fg, bg, scope);
        const line = `${label(fg)} on ${label(bg)}: ${value.toFixed(2)}:1 (min ${min})`;
        if (process.env.ERI_CONTRAST_TABLE) console.log(`${mode} | ${line}`);
        if (value < min) failures.push(line);
      }
    }
    expect(failures).toEqual([]);
  });

  it("leaves no colour token unmeasured", () => {
    // Not a pair of their own: the decorative border, the shadow's ink and the chart colours with a fixed meaning.
    const exempt = /^--eri-(border|shadow-ink|croc-\w+)$/;
    const measured = new Set([...TEXT, ...EDGES].flat().flatMap(value => value.match(/--[\w-]+/g) ?? []));
    const colours = Object.keys(light).filter(name => /^(#|oklch)/.test(light[name]) && !exempt.test(name));
    expect(colours.filter(name => !measured.has(name))).toEqual([]);
  });
});

describe("@eri/components stylesheet", () => {
  const components = readdirSync(resolve(pkg, "src")).filter(f => f.endsWith(".tsx"));

  it.each([...components, "styles.css"])("%s writes no colour of its own", file => {
    const source = withoutComments(read(`src/${file}`)).replace(/href="#[^"]*"/g, "");
    expect(source.match(/#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|\b(?:text|bg|border)-(?:white|black|gray-\d+)|(?:fill|stroke|color|background)[=:]\s*["']?(?:white|black)\b/gi) ?? []).toEqual([]);
  });

  it("ships no global reset, the tokens in the lowest layer, and fonts from the package only", () => {
    const css = read("dist/eri-components.css");
    // Tailwind's `properties` layer only gives its own --tw-* variables a start value; every other rule must name a class (outside :where).
    const rules = css.replace(/@layer properties\{@supports[\s\S]*?\}\}\}/, "").replace(/:where\([^)]*\)/g, "");
    expect(rules).not.toMatch(/[{},]\s*(?:\*|html|body|h[1-6]|p|a|button|input|img|svg|ul|ol)\s*[,{]/);
    expect(css).toContain("@layer eri-tokens{");
    expect(css.indexOf("@layer eri-tokens{")).toBeLessThan(css.indexOf("@layer theme{"));
    const urls = Array.from(css.matchAll(/url\(\s*["']?([^"')]+)/g), m => m[1]);
    expect(urls.sort()).toEqual(["../fonts/Archivo.woff2", "../fonts/OpenSans.woff2"]);
    for (const url of urls) expect(readFileSync(resolve(pkg, "dist", url)).subarray(0, 4).toString()).toBe("wOF2");
    for (const file of components) expect(withoutComments(read(`src/${file}`))).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com|@import|@font-face/);
  });
});
