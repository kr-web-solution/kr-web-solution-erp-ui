'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const FIELD_SELECTOR =
  'input:not([disabled]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea:not([disabled]), select:not([disabled])';

function isVisible(el: HTMLElement): boolean {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter(isVisible);
}

function pickInitialFocus(container: HTMLElement): HTMLElement | null {
  const preferred = container.querySelector<HTMLElement>('[data-autofocus]');
  if (preferred && isVisible(preferred)) return preferred;

  // Prefer the first real form field so close/header buttons are not focused.
  const field = container.querySelector<HTMLElement>(FIELD_SELECTOR);
  if (field && isVisible(field) && container.contains(field)) return field;

  const items = getFocusable(container);
  return items[0] ?? null;
}

/**
 * Trap Tab/Shift+Tab inside `containerRef` while `active`.
 * Restores focus to the previously focused element on cleanup.
 * Escape is handled by the caller via `onEscape`.
 *
 * Initial focus runs once when the trap becomes active — not on every
 * parent re-render (e.g. typing into a controlled input).
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  onEscape?: () => void
): void {
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusInitial = () => {
      const target = pickInitialFocus(container);
      if (target) {
        target.focus();
        return;
      }
      if (!container.hasAttribute('tabindex')) {
        container.tabIndex = -1;
      }
      container.focus();
    };

    // Defer so portal/content children are mounted
    const frame = requestAnimationFrame(focusInitial);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onEscapeRef.current?.();
        return;
      }
      if (e.key !== 'Tab') return;

      const items = getFocusable(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const activeEl = document.activeElement;

      if (e.shiftKey) {
        if (activeEl === first || !container.contains(activeEl)) {
          e.preventDefault();
          last.focus();
        }
      } else if (activeEl === last || !container.contains(activeEl)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown, true);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
    // Intentionally depend only on `active` (+ stable ref). `onEscape` is
    // read via ref so inline `onClose={() => ...}` parents do not re-trap
    // focus on every keystroke.
  }, [active, containerRef]);
}
