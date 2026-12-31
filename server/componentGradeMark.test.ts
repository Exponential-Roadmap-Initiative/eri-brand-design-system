import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EriGradeMark, EriGradeSquares } from "../packages/eri-components/src";
import type { EriGradeMarkProps, EriGradeSquare, EriGradeSquaresProps } from "../packages/eri-components/src";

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

describe("EriGradeSquares", () => {
  const squares = (actions: EriGradeSquare[], props: Partial<EriGradeSquaresProps> = {}) =>
    renderToStaticMarkup(createElement(EriGradeSquares, { sections: [{ name: "Section one", actions }], ...props }));
  const text = (html: string) => html.replace(/<[^>]+>/g, "");
  const legend = (html: string) => Array.from(html.slice(0, html.indexOf("</ul>")).matchAll(/<li>(.*?)<\/li>/g), m => text(m[1]));

  it.each(STATES)("draws %s in the mark's own colours and names the action and the word", (grade, name, word) => {
    const html = squares([{ code: "A1:10", title: "Example action", grade, href: "/a" }], { legend: false });
    expect(html).toContain(`<span class="eri-squares__box ${name}">A1:10</span>`);
    expect(text(html.match(/<a href="\/a" class="eri-squares__go">.*?<\/a>/)![0])).toBe(`A1:10 ${word} Example action`);
  });

  it("is a link, a button or plain text, and uses the app's own link", () => {
    const one = { code: "1", title: "Example", grade: 1 as const };
    expect(squares([{ ...one, onClick: () => {} }])).toContain('<button type="button" class="eri-squares__go">');
    expect(squares([one])).not.toMatch(/<a |<button/);
    const Link = (props: object) => createElement("a", { ...props, "data-router": "" });
    expect(squares([{ ...one, href: "/1" }], { linkComponent: Link })).toContain("data-router");
  });

  it("counts each word on its own in the legend, in the order of the scale", () => {
    const grades: [EriGradeSquare["grade"], string?][] = [[null, "Read again"], ["yes"], [3], ["no"], [0], [3], [null, "Missing data"], ["not-relevant"]];
    const html = squares(grades.map(([grade, label], i) => ({ code: `${i}`, title: "Example", grade, label })));
    expect(legend(html)).toEqual(["Not started 1", "Advancing 2", "Yes 1", "No 1", "Not relevant 1", "Read again 1", "Missing data 1"]);
  });

  it("names each list by its section, and draws no legend without actions", () => {
    const html = squares([]);
    const id = html.match(/<strong id="([^"]+)">Section one/)![1];
    expect(html).toContain(`aria-labelledby="${id}"`);
    expect(html).not.toContain("eri-squares__legend");
  });

  it("keeps the word's line free, so it covers no square", () => {
    expect(rules("eri-squares__detail")).toMatch(/(?=.*opacity:0)(?=.*position:absolute)(?=.*bottom:0)/);
    expect(css).toContain(".eri-squares ul.eri-squares__list{padding-bottom:24px}");
  });
});
