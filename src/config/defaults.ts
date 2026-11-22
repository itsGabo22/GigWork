/**
 * Business defaults — the ONLY place these numbers may live (AGENTS.md).
 * TODO(Phase 1/3): move to an admin-editable table (Supabase) and read them at runtime;
 * this file then becomes the offline fallback.
 *
 * Credits are NOT money (AGENTS.md rule 4): the app never computes balances itself.
 */
export const businessDefaults = {
  /** Minimum credit balance a Professional needs to stay visible in search (COP-denominated credits). */
  minVisibleBalanceCOP: 2000,
  /** Credits spent by a Professional when a Client selects them. */
  feePerSelectionCOP: 2000,
  /** One-time welcome credits for new Professionals. */
  welcomeBonusCOP: 5000,
  /** Initial (and for now only) city. Users only see counterparts in their own city. */
  defaultCity: 'Pasto',
  currency: 'COP',
} as const;

export type BusinessDefaults = typeof businessDefaults;
