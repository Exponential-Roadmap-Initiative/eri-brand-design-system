/**
 * EriInfoPopover — ERI Brand Design System v3.1.0
 *
 * "How it works": a small button that opens a titled box with structured text and links, without leaving the page.
 *
 * USAGE:
 *   <EriInfoPopover title="How the review works"
 *     points={[{ title: 'Choose', text: 'Pick one organisation.' }, { title: 'Check', text: 'See which sources are on file.' }]}
 *     links={[{ label: 'Read the full method', href: '/method' }]}>
 *     Four short steps, from sources to report.
 *   </EriInfoPopover>
 *   <EriInfoPopover iconOnly label="About the score" title="The score">…</EriInfoPopover>   // a round "i" button
 *
 * RULES (do not override):
 *   - Help text only: nothing the reader must see to finish the task, and no form.
 *   - It may stand anywhere except inside a <p>, a link or a button.
 *   - With `iconOnly`, `label` is the button's only name: say what it is about.
 *
 * BEHAVIOUR: the browser's own popover (popover="auto"), so it lies above everything, is never clipped by a scrolling parent,
 * and closes on Escape, on a click outside and when another one opens. Focus moves into the box when it opens and returns to the
 * button when it closes, unless the reader clicked another control. It is placed under the button, above it when there is no
 * room, and always inside the window; longer text scrolls inside the box. A click on a link closes it. There is no animation.
 */

import React, { useEffect, useId, useRef, useState } from 'react';
import type { EriLinkProps } from './EriNav';

/** Space kept between the box and the window's edge, and between the box and its button. */
const EDGE = 12;
const GAP = 8;

interface EriPopoverProps {
  /** Class, content and, if the content is not text, the name of the button that opens the box. */
  buttonClass: string;
  button: React.ReactNode;
  buttonLabel?: string;
  title: string;
  wide?: boolean;
  foot?: React.ReactNode;
  children?: React.ReactNode;
}

/** The button and its box. Shared by EriInfoPopover and EriStepBar; not exported from the package. */
export function EriPopover({ buttonClass, button, buttonLabel, title, wide = false, foot, children }: EriPopoverProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const opener = trigger.current;
    const box = panel.current;
    if (!opener || !box) return;
    // Set here, not as an attribute: React 18 does not know popoverTarget.
    opener.popoverTargetElement = box;

    const place = () => {
      // The button went away with its layout (the window was resized): nothing to stand beside.
      if (opener.getClientRects().length === 0) return box.hidePopover();
      const at = opener.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const { offsetWidth, offsetHeight } = box;
      const preferred = at.left + at.width / 2 > width / 2 ? at.right - offsetWidth : at.left;
      const below = at.bottom + GAP;
      const above = at.top - GAP - offsetHeight;
      const top = below + offsetHeight > height - EDGE && above >= EDGE ? above : below;
      const inside = (value: number, size: number, room: number) => Math.max(EDGE, Math.min(value, room - size - EDGE));
      box.style.left = `${inside(preferred, offsetWidth, width)}px`;
      box.style.top = `${inside(top, offsetHeight, height)}px`;
      box.dataset.placed = '';
    };
    const size = new ResizeObserver(place);
    const stop = () => {
      size.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
    const onToggle = (event: Event) => {
      const opened = (event as ToggleEvent).newState === 'open';
      setOpen(opened);
      if (opened) {
        place();
        box.focus({ preventScroll: true });
        size.observe(box);
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return;
      }
      stop();
      delete box.dataset.placed;
      const active = document.activeElement;
      if (!active || active === document.body || box.contains(active)) opener.focus({ preventScroll: true });
    };
    box.addEventListener('toggle', onToggle);
    return () => {
      stop();
      box.removeEventListener('toggle', onToggle);
    };
  }, []);

  const close = () => panel.current?.hidePopover();

  return (
    <>
      <button ref={trigger} type="button" className={buttonClass} aria-label={buttonLabel} aria-haspopup="dialog" aria-expanded={open} aria-controls={id}>
        {button}
      </button>
      <div
        ref={panel}
        id={id}
        {...{ popover: 'auto' }}
        className={`eri-popover${wide ? ' eri-popover--wide' : ''}`}
        role="dialog"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
        onClick={(event) => { if ((event.target as HTMLElement).closest('a[href]')) close(); }}
      >
        <div className="eri-popover__head">
          <span className="eri-popover__title" id={`${id}-title`}>{title}</span>
          <button type="button" className="eri-popover__close" aria-label="Close" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="eri-popover__body">{children}</div>
        {foot && <div className="eri-popover__foot">{foot}</div>}
      </div>
    </>
  );
}

export interface EriInfoPopoverProps {
  /** The box's heading and accessible name. */
  title: string;
  /** The button's text; with `iconOnly`, its accessible name. Default "How it works". */
  label?: string;
  /** Draw only a round "i". */
  iconOnly?: boolean;
  /** Free text, above the points. */
  children?: React.ReactNode;
  /** The structured part: numbered points, each with a short title. */
  points?: { title: string; text: React.ReactNode }[];
  /** Links at the foot of the box. */
  links?: { label: string; href: string }[];
  /** A line above the links, e.g. "Read more in the Library". */
  linksTitle?: string;
  /** 580px instead of 460px, for a table or longer text. Never wider than the window. */
  wide?: boolean;
  /** Your router's link; the default is a plain <a>. */
  linkComponent?: React.ComponentType<EriLinkProps>;
}

export function EriInfoPopover({
  title, label = 'How it works', iconOnly = false, children, points = [], links = [], linksTitle, wide, linkComponent,
}: EriInfoPopoverProps) {
  const Link: React.ElementType = linkComponent ?? 'a';
  return (
    <EriPopover
      buttonClass={`eri-info-button${iconOnly ? ' eri-info-button--icon' : ''}`}
      button={<><span className="eri-info-button__i" aria-hidden="true">i</span>{iconOnly ? null : <span>{label}</span>}</>}
      buttonLabel={iconOnly ? label : undefined}
      title={title}
      wide={wide}
      foot={links.length > 0 && (
        <>
          {linksTitle && <p className="eri-popover__links-title">{linksTitle}</p>}
          <ul className="eri-popover__links" role="list">
            {links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
          </ul>
        </>
      )}
    >
      {children && <div className="eri-popover__text">{children}</div>}
      {points.length > 0 && (
        <ol className="eri-popover__points" role="list">
          {points.map((point, index) => (
            <li key={point.title}><strong>{index + 1} · {point.title}:</strong> {point.text}</li>
          ))}
        </ol>
      )}
    </EriPopover>
  );
}

export default EriInfoPopover;
