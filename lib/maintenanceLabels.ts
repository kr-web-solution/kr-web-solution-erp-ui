/** User-facing labels for monthly maintenance (never show "AMC"). */
export const MIN_SHORT = 'MIN';
export const MIN_LONG = 'Monthly maintenance';

export function minDueHint(amountInrLabel: string): string {
  return `${MIN_SHORT} ${amountInrLabel}`;
}

export function minWithProjectDueHint(
  projectInrLabel: string,
  minInrLabel: string
): string {
  return `project ${projectInrLabel} + ${MIN_SHORT} ${minInrLabel}`;
}
