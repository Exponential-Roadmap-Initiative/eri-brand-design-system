/**
 * EriGradeMark — ERI Brand Design System v3.2.0
 *
 * The grade of one action, as a small box with its word: one of the five grades, Yes or No, "Not relevant", or no grade.
 * One shape for every assessment, in a table, a card or a sentence.
 *
 * USAGE:
 *   <EriGradeMark grade={2} />                               // Taking action
 *   <EriGradeMark grade="yes" size="small" />                // Yes
 *   <EriGradeMark grade={null} label="Missing data" />       // no grade, and why
 *
 * RULES (do not override):
 *   - The word is always written out, at both sizes: never a colour, a number or an abbreviation alone. It is plain text, so a
 *     screen reader reads the word and nothing about the colour.
 *   - A solid edge is a grade; a dashed edge is not a grade. It holds in black and white too.
 *   - `label` is for a scale with words of its own, and for why there is no grade. It never changes the colour.
 *   - It is not a control. To open something, put the mark inside your own link or button.
 */

export type EriGrade = 0 | 1 | 2 | 3 | 4 | 'yes' | 'no' | 'not-relevant';

export interface EriGradeMarkProps {
  /** 0 Not started, 1 Started planning, 2 Taking action, 3 Advancing, 4 Leading; `null` when there is no grade. */
  grade: EriGrade | null;
  /** Another word than the standard one. */
  label?: string;
  /** `small` is for a dense table. */
  size?: 'default' | 'small';
}

const WORDS: Record<EriGrade, string> = {
  0: 'Not started', 1: 'Started planning', 2: 'Taking action', 3: 'Advancing', 4: 'Leading',
  yes: 'Yes', no: 'No', 'not-relevant': 'Not relevant',
};

export function EriGradeMark({ grade, label, size = 'default' }: EriGradeMarkProps) {
  // A value outside the scale is drawn as no grade, never as a grade it does not have.
  const word = grade === null ? undefined : WORDS[grade];
  return (
    <span className={`eri-grade eri-grade--${word ? grade : 'none'}${size === 'small' ? ' eri-grade--small' : ''}`}>
      {label?.trim() || word || 'No grade'}
    </span>
  );
}

export default EriGradeMark;
