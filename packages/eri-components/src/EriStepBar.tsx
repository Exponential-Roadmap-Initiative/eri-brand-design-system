/**
 * EriStepBar — ERI Brand Design System v3.1.0
 *
 * The steps of a workflow, grouped in phases: one row that shows where the reader is, what is done and what cannot be opened yet.
 * Made for the `workflowHeader` place of EriPageLayout and EriAppShell; it works in any container.
 *
 * USAGE:
 *   <EriAppShell … workflowHeader={
 *     <EriStepBar label="Review steps" linkComponent={RouterLink}
 *       home={{ label: 'Home', heading: 'Overview', href: '/reviews' }}
 *       phases={[
 *         { label: 'Phase 1 · Setup', steps: [
 *           { label: 'Scope', href: '/reviews/7/scope', state: 'done' },
 *           { label: 'Sources', href: '/reviews/7/sources', state: 'current' } ] },
 *         { label: 'Phase 2 · Result', steps: [
 *           { label: 'Report', state: 'unavailable', reason: 'Opens when every source is checked.' } ] },
 *       ]} />}>
 *
 * RULES (do not override):
 *   - The caller owns every state; the bar works out only the numbers, 1 to n across the phases.
 *   - One step, or the home, is current. No second row of tabs under the bar: a view inside a step uses EriTabs in the page.
 *   - Short names: one or two words of up to nine letters stay whole at 1024px beside a sidebar.
 *   - A step that cannot be opened stays visible and says why: its button opens the reason, and the phone list writes it out.
 *
 * SIZE: nothing in the bar changes size with the state, so the page below does not move from step to step. It follows its own width,
 * not the window's (.eri-steps* in dist/eri-components.css). Where the names would no longer fit (below 430px for up to 6 places,
 * 700px for up to 10, 950px for up to 14; always for more) it becomes previous, a button that opens the list of all steps, and next.
 */

import React from 'react';
import { EriPopover } from './EriInfoPopover';
import type { EriLinkProps } from './EriNav';

export type EriStepState = 'done' | 'current' | 'open' | 'unavailable';

export type EriStep =
  | { label: string; state: 'done' | 'current' | 'open'; href: string }
  /** `reason` is one sentence: what has to happen first. A `href` is ignored. */
  | { label: string; state: 'unavailable'; reason: string; href?: string };

export interface EriStepPhase {
  /** E.g. "Phase 1 · Setup". */
  label: string;
  steps: EriStep[];
}

export interface EriStepBarProps {
  /** Accessible name of the landmark, e.g. "Review steps". */
  label: string;
  phases: EriStepPhase[];
  /** A place before step 1, without a number: the overview the workflow starts from. */
  home?: { label: string; href: string; heading?: string; current?: boolean };
  /** Your router's link; the default is a plain <a>. */
  linkComponent?: React.ComponentType<EriLinkProps>;
}

/** One place in the bar: a numbered step, or the home (no number). */
type Place = EriStep & { number?: number };

const icon = (path: string, size: number) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

function PlaceText({ place }: { place: Place }) {
  const said = place.state === 'done' ? '(done)' : place.state === 'unavailable' ? '(not available yet)' : '';
  return (
    <>
      {place.number !== undefined && <span className="eri-sr">Step </span>}
      <span className="eri-steps__badge">
        {place.number ?? icon('M3 11l9-8 9 8v10H3z', 13)}
        {place.state === 'done' && icon('M4 13l5 5L20 6', 10)}
      </span>{' '}
      <span className="eri-steps__name">{place.label}</span>
      {said && <span className="eri-sr">{said}</span>}
    </>
  );
}

/** The step's address, or for a step that cannot be opened, a button that says why. */
function PlaceControl({ place, className, linkComponent, children, name }: {
  place: Place; className: string; linkComponent?: React.ComponentType<EriLinkProps>; children: React.ReactNode; name?: string;
}) {
  if (place.state === 'unavailable') {
    return (
      <EriPopover buttonClass={className} button={children} buttonLabel={name && `${name}, not available yet`} title={`Step ${place.number}: ${place.label}`}>
        <strong>Not available yet.</strong> {place.reason}
      </EriPopover>
    );
  }
  const Link: React.ElementType = linkComponent ?? 'a';
  return <Link href={place.href} className={className} aria-label={name} aria-current={place.state === 'current' && !name ? 'step' : undefined}>{children}</Link>;
}

export function EriStepBar({ label, phases, home, linkComponent }: EriStepBarProps) {
  let number = 0;
  const groups: { label?: string; places: Place[] }[] = phases
    .filter(phase => phase.steps.length > 0)
    .map(phase => ({ label: phase.label, places: phase.steps.map(step => ({ ...step, number: ++number })) }));
  if (home) groups.unshift({ label: home.heading, places: [{ label: home.label, href: home.href, state: home.current ? 'current' : 'open' }] });

  const places = groups.flatMap(group => group.places);
  const at = places.findIndex(place => place.state === 'current');
  const here = places[at];
  const size = places.length <= 6 ? 's' : places.length <= 10 ? 'm' : places.length <= 14 ? 'l' : 'list';
  const isCurrent = (group: { places: Place[] }) => group.places.some(place => place.state === 'current');

  const neighbour = (place: Place | undefined, word: string, path: string) => place ? (
    <PlaceControl place={place} className={`eri-steps__arrow eri-steps__arrow--${place.state}`} linkComponent={linkComponent} name={`${word}: ${place.label}`}>
      {icon(path, 18)}
    </PlaceControl>
  ) : (
    <button type="button" className="eri-steps__arrow" aria-label={word} disabled>{icon(path, 18)}</button>
  );

  return (
    <nav className={`eri-steps eri-steps--${size}`} aria-label={label}>
      <ol className="eri-steps__row" role="list" style={{ gridTemplateColumns: groups.map(group => `minmax(0, ${group.places.length}fr)`).join(' ') }}>
        {groups.map((group, index) => (
          <li key={index} className={`eri-steps__phase${isCurrent(group) ? ' eri-steps__phase--current' : ''}`}>
            <span className="eri-steps__phase-name">{group.label}</span>
            <ol className="eri-steps__places" role="list">
              {group.places.map((place, i) => (
                <li key={i}>
                  <PlaceControl place={place} className={`eri-steps__step eri-steps__step--${place.state}`} linkComponent={linkComponent}>
                    <PlaceText place={place} />
                  </PlaceControl>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      <div className="eri-steps__narrow">
        <div className="eri-steps__controls">
          {neighbour(at > 0 ? places[at - 1] : undefined, 'Previous step', 'M15 5l-7 7 7 7')}
          <EriPopover
            buttonClass="eri-steps__pick"
            button={<>
              <span className="eri-steps__pick-name">{!here ? label : here.number ? `Step ${here.number} of ${number} · ${here.label}` : here.label}</span>
              <span className="eri-steps__pick-all">All steps</span>
            </>}
            title={label}
          >
            {groups.map((group, index) => (
              <div key={index} className="eri-steps__list">
                {group.label && <p>{group.label}</p>}
                <ol role="list">
                  {group.places.map((place, i) => (
                    <li key={i}>
                      {place.state === 'unavailable' ? (
                        <div className="eri-steps__item eri-steps__item--unavailable">
                          <PlaceText place={place} />
                          <span className="eri-steps__reason">{place.reason}</span>
                        </div>
                      ) : (
                        <PlaceControl place={place} className={`eri-steps__item eri-steps__item--${place.state}`} linkComponent={linkComponent}>
                          <PlaceText place={place} />
                        </PlaceControl>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </EriPopover>
          {neighbour(at >= 0 ? places[at + 1] : undefined, 'Next step', 'M9 5l7 7-7 7')}
        </div>
        <div className="eri-steps__track" aria-hidden="true">
          {groups.map((group, index) => (
            <span key={index} style={{ flexGrow: group.places.length }}>
              {group.places.map((place, i) => <i key={i} className={`eri-steps__mark eri-steps__mark--${place.state}`} />)}
            </span>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default EriStepBar;
