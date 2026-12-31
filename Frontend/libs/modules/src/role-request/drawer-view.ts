import type { MyRoleRequestsQuery } from '@rescue-frontend/data-access';

/** One application as `MyRoleRequests` returns it; the list is newest first. */
export type RoleRequestRow =
  MyRoleRequestsQuery['myRoleRequests']['requests'][number];

export type RoleRequestDrawerView =
  | { kind: 'pending'; pending: RoleRequestRow }
  | { kind: 'granted'; approved: RoleRequestRow | null }
  | { kind: 'form'; lastClosed: RoleRequestRow | null; paused: boolean };

/**
 * What the application drawer shows:
 * - an application waiting for review, alone — no form, since only one may wait;
 * - `granted` once the caller holds a back-office identity — approved while the drawer was open,
 *   say, which a failed withdrawal's reload reveals. Nothing is left to apply for, and `canApply`
 *   being false then does not mean paused;
 * - otherwise the form, under the last application if it was rejected, so its reply is read before
 *   the same thing is sent again, or withdrawn, as word that the withdrawal went
 *   through (the design's design);
 * - `paused` when a super admin has switched applying off (`canApply` with nothing waiting).
 */
export function roleRequestDrawerView({
  hasBackofficeIdentity,
  canApply,
  requests,
}: {
  hasBackofficeIdentity: boolean;
  canApply: boolean;
  requests: readonly RoleRequestRow[];
}): RoleRequestDrawerView {
  const pending = requests.find((request) => request.status === 'pending');

  // First even for someone who holds an identity: it is still theirs to withdraw.
  if (pending) {
    return { kind: 'pending', pending };
  }

  const newest = requests[0];

  if (hasBackofficeIdentity) {
    return {
      kind: 'granted',
      approved: newest?.status === 'approved' ? newest : null,
    };
  }

  return {
    kind: 'form',
    lastClosed:
      newest?.status === 'rejected' || newest?.status === 'withdrawn'
        ? newest
        : null,
    paused: !canApply,
  };
}
