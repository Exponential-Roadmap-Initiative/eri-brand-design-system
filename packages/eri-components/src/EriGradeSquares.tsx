/**
 * EriGradeSquares — ERI Brand Design System v3.2.0
 *
 * Every action at a glance: one square per action with its code, in the colours of EriGradeMark, grouped by section, with a legend.
 *
 * USAGE:
 *   <EriGradeSquares linkComponent={RouterLink} sections={[
 *     { name: 'Section one', actions: [
 *       { code: 'A1:1', title: 'Example action', grade: 2, href: '/actions/a1-1' },
 *       { code: 'A1:2', title: 'Another action', grade: null, label: 'Missing data', href: '/actions/a1-2' } ] },
 *   ]} />
 *
 * RULES (do not override):
 *   - Short codes: up to five characters fit the square.
 *   - The grade's word is part of every square's name. On hover and on keyboard focus the word and the title stand on a line kept
 *     free under the section's squares, so they cover nothing and move nothing.
 *   - The legend counts what the squares show, one entry per word: Yes is never counted with Advancing, nor No with Not started.
 */

import React, { useId } from 'react';
import { EriGradeMark, gradeTone, gradeWord } from './EriGradeMark';
import type { EriGrade } from './EriGradeMark';
import type { EriLinkProps } from './EriNav';

export interface EriGradeSquare {
  /** What the square shows, e.g. "A1:10". */
  code: string;
  /** The action's name. */
  title: string;
  grade: EriGrade | null;
  /** Another word than the standard one, as on EriGradeMark. */
  label?: string;
  /** With `href` the square is a link; with only `onClick`, a button; with neither, plain text. */
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface EriGradeSquaresProps {
  /** `note` stands beside the section's name, e.g. "8 of 10 under way". */
  sections: { name: string; note?: React.ReactNode; actions: EriGradeSquare[] }[];
  /** The key to the colours, with the number of actions. Default true. */
  legend?: boolean;
  /** Your router's link; the default is a plain <a>. */
  linkComponent?: React.ComponentType<EriLinkProps>;
}

const ORDER = ['0', '1', '2', '3', '4', 'yes', 'no', 'not-relevant', 'none'];

function Square({ action, linkComponent }: { action: EriGradeSquare; linkComponent?: React.ComponentType<EriLinkProps> }) {
  const { code, title, grade, label, href, onClick } = action;
  const content = (
    <>
      <span className={`eri-squares__box eri-grade--${gradeTone(grade)}`}>{code}</span>{' '}
      <span className="eri-squares__detail"><EriGradeMark grade={grade} label={label} size="small" /> {title}</span>
    </>
  );
  if (href !== undefined) {
    const Link: React.ElementType = linkComponent ?? 'a';
    return <Link href={href} onClick={onClick} className="eri-squares__go">{content}</Link>;
  }
  if (onClick) return <button type="button" onClick={onClick} className="eri-squares__go">{content}</button>;
  return <span className="eri-squares__go">{content}</span>;
}

export function EriGradeSquares({ sections, legend = true, linkComponent }: EriGradeSquaresProps) {
  const id = useId();
  const entries = new Map<string, { grade: EriGrade | null; word: string; n: number }>();
  for (const { grade, label } of sections.flatMap(section => section.actions)) {
    const word = gradeWord(grade, label);
    const key = `${gradeTone(grade)} ${word}`;
    entries.set(key, { grade, word, n: (entries.get(key)?.n ?? 0) + 1 });
  }
  const place = (grade: EriGrade | null) => ORDER.indexOf(gradeTone(grade));

  return (
    <div className="eri-squares">
      {legend && entries.size > 0 && (
        <ul className="eri-squares__legend" role="list" aria-label="Grades, with the number of actions">
          {Array.from(entries, ([key, entry]) => ({ key, ...entry })).sort((a, b) => place(a.grade) - place(b.grade)).map(entry => (
            <li key={entry.key}><EriGradeMark grade={entry.grade} label={entry.word} size="small" /> {entry.n}</li>
          ))}
        </ul>
      )}
      {sections.map((section, index) => (
        <div key={index} className="eri-squares__section">
          <p className="eri-squares__head"><strong id={`${id}-${index}`}>{section.name}</strong>{section.note && <> <span>{section.note}</span></>}</p>
          <ul className="eri-squares__list" role="list" aria-labelledby={`${id}-${index}`}>
            {section.actions.map(action => <li key={action.code}><Square action={action} linkComponent={linkComponent} /></li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default EriGradeSquares;
