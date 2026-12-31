import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EriGradeMark } from "../packages/eri-components/src";
import type { EriGradeMarkProps } from "../packages/eri-components/src";

const css = readFileSync("packages/eri-components/dist/eri-components.css", "utf8");
const mark = (props: EriGradeMarkProps) => renderToStaticMarkup(createElement(EriGradeMark, props));
const rules = (name: string) =>
  Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g)).filter(m => m[1].split(",").includes(`.${name}`)).map(m => m[2]).join(";");

const STATES: [EriGradeMarkProps["grade"], string, string][] = [
  [0, "eri-grade--0", "Not started"],
  [1, "eri-grade--1", "Started planning"],
  [2, "eri-grade--2", "Taking action"],
  [3, "eri-grade--3", "Advancing"],
  [4, "eri-grade--4", "Leading"],
  ["yes", "eri-grade--yes", "Yes"],
  ["no", "eri-grade--no", "No"],
  ["not-relevant", "eri-grade--not-relevant", "Not relevant"],
  [null, "eri-grade--none", "No grade"],
];

describe("EriGradeMark", () => {
  it.each(STATES)("draws %s with its whole word at both sizes, as plain text only", (grade, name, word) => {
    expect(mark({ grade })).toBe(`<span class="eri-grade ${name}">${word}</span>`);
    expect(mark({ grade, size: "small" })).toBe(`<span class="eri-grade ${name} eri-grade--small">${word}</span>`);
  });

  it("takes another word without changing the look, and is never without a word", () => {
    expect(mark({ grade: null, label: "Missing data" })).toBe('<span class="eri-grade eri-grade--none">Missing data</span>');
    expect(mark({ grade: 2, label: "Under way" })).toBe('<span class="eri-grade eri-grade--2">Under way</span>');
    expect(mark({ grade: 2, label: " " })).toContain(">Taking action<");
  });

  it("draws a value outside the scale as no grade", () => {
    for (const grade of [5, "advancing", undefined]) {
      expect(mark({ grade } as unknown as EriGradeMarkProps)).toBe('<span class="eri-grade eri-grade--none">No grade</span>');
    }
  });

  it("has a solid edge for a grade and a dashed one for the rest, and pairs each fill with its own text", () => {
    expect(rules("eri-grade")).toContain("border:1px solid");
    expect(rules("eri-grade")).toContain("print-color-adjust:exact"); // else white words print pale on white paper
    for (const [grade, name] of STATES) {
      expect(rules(name).includes("border-style:dashed"), name).toBe(grade === null || grade === "not-relevant");
      const fill = rules(name).match(/background:var\(--eri-grade-(\d)-bg\)/)?.[1];
      expect(rules(name).match(/(?:^|;)color:var\(--eri-grade-(\d)-fg\)/)?.[1], name).toBe(fill);
      expect(fill, name).toBe(typeof grade === "number" ? String(grade) : { yes: "3", no: "0" }[grade as string]);
    }
  });
});
